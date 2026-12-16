"""Centered modal station diagnostics. No simultaneous signed design actions."""
import hashlib,json,math

LOCKS = dict(designAllowed=False,realDesignAllowed=False,rcDesignAllowed=False,
             dynamicDesignAllowed=False,combinationTransferAllowed=False)
LAYOUT = {
    'frame': (['I','J'],['N','Vy','Vz','T','My','Mz'],['kN']*3+['kNm']*3),
    'shell': ([1,2,3],['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy'],
              ['kN/m']*3+['kNm/m']*3+['kN/m']*2)
}


def require(ok,msg):
    if not ok:
        raise ValueError(msg)


def digest(x):
    raw = json.dumps(x,sort_keys=True,allow_nan=False,separators=(',',':'))
    return hashlib.sha256(raw.encode()).hexdigest()


def fingerprint(packet):
    """Store separately at trusted capture. Reordering records is harmless."""
    def canonical(v):
        return dict(v,records=sorted((dict(r,stations=sorted(r['stations'],key=lambda s:s['at']))
                                     for r in v['records']),key=lambda r:r['id']))
    return digest([packet['sourceSHA256'],packet['inputs'],{k:canonical(v) for k,v in packet['axes'].items()}])


def _index(v):
    ops = {x['id']:x for x in v['audit']['operators']}
    require(len(ops)==len(v['audit']['operators'])==len(v['records'])>0,'operator coverage')
    rows = {}
    for r in v['records']:
        op = ops.pop(r['id'])
        points,components,units = LAYOUT[r['kind']]
        require(r['dofs']==op['dofs'] and r['order']==components and r['units']==units,'local layout')
        require(digest(sorted(s['at'] for s in r['stations']))==digest(points),'station coverage')
        identity = tuple(r[k] for k in ('id','parent','element','cls','kind'))
        for s in r['stations']:
            key = identity+(s['at'],)
            require(key not in rows,'duplicate station')
            rows[key] = s
    return rows


def _validate(packet,model):
    inp,axes = packet['inputs'],packet['axes']
    require(set(axes)==set('XYZ'),'axis coverage')
    s,d = inp['SDS'],inp['SD1']
    require(all(type(x) in (float,int) and math.isfinite(x) and x>0 for x in (s,d))
            and 0<d/s<=6,'spectrum')
    ref = axes['X']
    periods = [(q['periodS'],q['lambda']) for q in ref['modal']]
    require(len(periods)==10 and all(0<t<=3 and l>0 for t,l in periods),'modal cut')
    indices = {}
    for axis,v in axes.items():
        require(v['model']==model and v['axis']==axis and v['method']=='SEMI_CENTER'
                and v['sign']==0 and v['scaleApplied'] is False,'case mismatch')
        require(all(v[k] is False for k in LOCKS if k!='designAllowed')
                and v.get('designAllowed',False) is False,'unlocked input')
        require(v['audit']==ref['audit'] and all(v['audit'][k] for k in
                ('K','T','diagonal','axes','operators','motion')),'model or basis mismatch')
        require([(q['periodS'],q['lambda']) for q in v['modal']]==periods,'mode order')
        p = v['profile']
        require(p['SDS']==s and p['SD1']==d,'spectrum mismatch')
        if axis=='Z':
            require((p['TAD'],p['TBD'],p['TLD'],p['damping'],p['RoverI'],p['D'])==
                    (d/s/15,d/s/3,3,.05,1,1),'vertical profile')
        else:
            require(p==ref['profile'] and p['BKS']==inp['BKS'] and
                    all(p[k]['system']==inp['system'+k] for k in 'XY'),'horizontal profile')
        indices[axis] = _index(v)
        require(indices[axis].keys()==indices['X'].keys(),'station identity')
    return indices,periods


def match(packet,model,expected):
    result = dict(LOCKS,status='BLOCKED',stations=[],combinationRows=[],
                  simultaneousSignedActions=False)
    try:
        indices,periods = _validate(packet,model)
        require(fingerprint(packet)==expected,'capture mismatch')
        stations = []
        for key in sorted(indices['X']):
            _,order,units = LAYOUT[key[4]]
            channels = {}
            for axis,index in indices.items():
                row = index[key]
                modes,amps = row['vectors'],row['cqc']
                require(len(modes)==len(periods) and len(amps)==len(order)
                        and all(len(q)==len(order) for q in modes),'component count')
                require(all(type(x) in (int,float) and math.isfinite(x) for q in modes for x in q)
                        and all(type(x) in (int,float) and math.isfinite(x) and x>=0 for x in amps),
                        'invalid force')
                channels[axis] = dict(signedModal=[q[:] for q in modes],cqc=amps[:])
            stations.append(dict(key=key,order=order[:],units=units[:],channels=channels))
        return dict(result,status='MATCHED_DIAGNOSTIC',stations=stations,model=model,
                    captureSHA256=expected,spectrum=packet['inputs'].copy(),modes=periods)
    except (KeyError,TypeError,ValueError,IndexError,OverflowError,AttributeError) as e:
        return dict(result,reason=str(e))
