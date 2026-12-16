"""Match physical records across different modal bases without mixing their modes."""
from pathlib import Path
import math,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'v69j-vertical-match'))
from matching import LOCKS,LAYOUT,_index,require,fingerprint,digest

CASES=('X+','X-','Y+','Y-','Z')


def shifted(v,axis,sign):
    floors,items=v['floors'],v['items']
    offsets={o['index']:o for o in v['offsets']}
    require(len(offsets)==len(floors)==len(v['offsets'])>0 and
            set(offsets)=={f['index'] for f in floors},'floor coverage')
    require(sorted(n['i'] for n in items)==list(range(len(items))) and
            all(n['floor'] is None or n['floor'] in offsets for n in items),'node coverage')
    expected=v['baseT'].copy()
    require(len(expected)==len(v['physicalT'])==len(v['audit']['T'])==6*len(items)+len(floors),
            'transform dimension')
    for floor in floors:
        idx=floor['index']
        nodes=[n for n in items if n['floor']==idx]
        slab=[n for n in nodes if n['cls']=='slab']
        require(len(slab)>=3 and 6*len(items)<=floor['rot']<len(expected),'floor geometry')
        wx,wy=[max(n[k] for n in slab)-min(n[k] for n in slab) for k in ('x','y')]
        dx=sign*.05*wx if axis=='Y' else 0
        dy=sign*.05*wy if axis=='X' else 0
        o=offsets[idx]
        require(wx>0 and wy>0 and floor['mass']>0 and floor['J']>0 and
                (o['dx'],o['dy'],o['wX'],o['wY'],o['mass'],o['J'])==
                (dx,dy,wx,wy,floor['mass'],floor['J']) and
                o['center']==[floor['center'][0]+dx,floor['center'][1]+dy],'offset geometry')
        rotation=v['physicalT'][floor['rot']]
        require(rotation,'missing rotation')
        for n in nodes:
            i=6*n['i']+int(axis=='Y')
            row=dict(expected[i])
            for j,c in rotation:
                row[j]=row.get(j,0)+(dx-dy)*c
            expected[i]=[[j,c] for j,c in sorted(row.items()) if c!=0]
    require(expected==v['audit']['T'],'shifted mass transform')


def _validate(packet,model):
    inp,axes=packet['inputs'],packet['axes']
    require(set(axes)==set(CASES),'case coverage')
    s,d=inp['SDS'],inp['SD1']
    require(all(type(x) in (float,int) and math.isfinite(x) and x>0 for x in (s,d))
            and 0<d/s<=6,'spectrum')
    ref=axes['X+']
    indices,periods={},{}
    for case in CASES:
        v=axes[case]
        axis=case[0]
        sign=0 if axis=='Z' else (1 if case[1]=='+' else -1)
        require(v['model']==model and v['axis']==axis and v['sign']==sign and
                v['method']==('RIGID_SHIFT' if sign else 'SEMI_CENTER') and
                v['scaleApplied'] is False,'case identity')
        require(all(v[k] is False for k in LOCKS if k!='designAllowed')
                and v.get('designAllowed',False) is False and not v['fullShiftAuthorized'],'locks')
        audit=v['audit']
        require(audit['operators']==ref['audit']['operators'] and
                all(audit[k] for k in ('K','T','diagonal','axes','motion')),'physical operators')
        periods[case]=[(q['periodS'],q['lambda']) for q in v['modal']]
        require(len(periods[case])==len(audit['motion'])==10 and all(
            t>0 and (sign or t<=3) and math.isclose(l,(2*math.pi/t)**2,rel_tol=1e-9)
            for t,l in periods[case]),'modal basis')
        p=v['profile']
        require((p['SDS'],p['SD1'])==(s,d),'spectrum mismatch')
        if sign:
            require(p==ref['profile'] and p['BKS']==inp['BKS'] and
                    all(p[k]['system']==inp['system'+k] for k in 'XY'),'horizontal profile')
            require(all(v[k]==ref[k] for k in ('items','floors','physicalT','baseT')) and
                    all(audit[k]==ref['audit'][k] for k in ('K','axes','diagonal')),'rigid model')
            shifted(v,axis,sign)
        else:
            require((p['TAD'],p['TBD'],p['TLD'],p['damping'],p['RoverI'],p['D'])==
                    (d/s/15,d/s/3,3,.05,1,1),'vertical profile')
        indices[case]=_index(v)
        require(indices[case].keys()==indices['X+'].keys(),'station identity')
    return indices,periods
def match(packet,model,expected):
    result = dict(LOCKS,status='BLOCKED',stations=[],combinationRows=[],
                  simultaneousSignedActions=False)
    try:
        indices,periods = _validate(packet,model)
        require(fingerprint(packet)==expected,'capture mismatch')
        stations = []
        for key in sorted(indices['X+']):
            _,order,units = LAYOUT[key[4]]
            channels = {}
            for axis,index in indices.items():
                row = index[key]
                modes,amps = row['vectors'],row['cqc']
                require(len(modes)==len(periods[axis]) and len(amps)==len(order)
                        and all(len(q)==len(order) for q in modes),'component count')
                require(all(type(x) in (int,float) and math.isfinite(x) for q in modes for x in q)
                        and all(type(x) in (int,float) and math.isfinite(x) and x>=0 for x in amps),
                        'invalid force')
                channels[axis] = dict(signedModal=[q[:] for q in modes],cqc=amps[:])
            stations.append(dict(key=key,order=order[:],units=units[:],channels=channels))
        return dict(result,status='MATCHED_DIAGNOSTIC',stations=stations,model=model,
                    captureSHA256=expected,spectrum=packet['inputs'].copy(),modes=periods,offsets={k:packet['axes'][k]['offsets'] for k in CASES[:-1]})
    except (KeyError,TypeError,ValueError,IndexError,OverflowError,AttributeError) as e:
        return dict(result,reason=str(e))
