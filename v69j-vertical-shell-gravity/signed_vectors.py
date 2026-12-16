"""Traceable, same-station, same-case vector ledger, never a design envelope.

Each extremum references the original complete simultaneous STATIC vector.
No independent component maxima are combined; no modal peak is assigned a sign.
"""
import hashlib,json,sys
from pathlib import Path
import numpy as np
from shell import arr,require,close,ORDER,UNITS,GAUSS
from common import basis

LOCKS=('designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed')
FRAME_ORDER=['N','Vy','Vz','T','My','Mz']
FRAME_UNITS=['kN']*3+['kNm']*3
WEIGHTS=((1.,1.),(1.2,.8),(.9,0.),(1.,-.25))

def digest(obj):
    return hashlib.sha256(json.dumps(obj,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()

def sha(s):
    require(isinstance(s,str) and len(s)==64 and all(c in '0123456789abcdef' for c in s),'SHA256')
    return s

def frame_stations(row):
    x=arr([row['fromM'],row['toM']],(2,3))
    A=arr(row['axes'],(3,3)); d=x[1]-x[0]; L=np.linalg.norm(d)
    require(L>1e-9,'Frame length')
    close(A@A.T,np.eye(3),'Frame orthogonality')
    close(np.linalg.det(A),1.,'Frame handedness')
    close(A[0],d/L,'Frame direction')
    return [('I',x[0].tolist(),row['I']),('J',x[1].tolist(),row['J'])],A.tolist()

def shell_stations(row):
    A=basis(row['axes']); x=arr(row['verticesM'],(3,3))
    require(row['order']==ORDER and row['units']==UNITS,'Shell schema')
    require([s['at'] for s in row['stations']]==[1,2,3],'Gauss station identity')
    close([s['xyzM'] for s in row['stations']],GAUSS@x,'Gauss coordinates')
    close(np.cross(x[1]-x[0],x[2]-x[0])/(2*row['areaM2']),A[2],'Shell normal')
    return [(s['at'],s['xyzM'],s['values']) for s in row['stations']],A.tolist()

def station_rows(case,n):
    out={}
    for kind,key,fn,order,units,kdof in (
        ('frame','frames',frame_stations,FRAME_ORDER,FRAME_UNITS,12),
        ('shell','shells',shell_stations,ORDER,UNITS,18)):
        ids=set()
        for row in case[key]:
            ident=row['id']; require(isinstance(ident,str) and ident and ident not in ids,'Duplicate part')
            ids.add(ident)
            dofs=row['dofs']
            require(len(dofs)==kdof and len(set(dofs))==kdof and
                    all(type(d) is int and 1<=d<=n for d in dofs),'Part DOFs')
            require(all(isinstance(row[k],str) and row[k] for k in ('parent','element','cls')),'Part metadata')
            stations,A=fn(row)
            for at,xyz,v in stations:
                x=arr(xyz,(3,)); values=arr(v,(len(order),))
                meta=dict(kind=kind,id=ident,parent=row['parent'],element=row['element'],cls=row['cls'],
                          at=at,xyzM=x.tolist(),axes=A,dofs=dofs,order=order,units=units)
                k=(kind,ident,str(at))
                require(k not in out,'Duplicate station')
                out[k]=(meta,values.tolist())
        require(ids,'Missing part type')
    return out

def build(model,engine):
    require(all(model[k] is False for k in LOCKS),'Design lock')
    require(model['normativeCombinationVerified'] is False and model['simultaneousDynamicActions'] is False
            and model['combinationRows']==[],'Non-diagnostic source')
    require(model['frameOrder']==FRAME_ORDER and model['frameUnits']==FRAME_UNITS
            and model['shellOrder']==ORDER and model['shellUnits']==UNITS,'Component schema')
    sources=model['sourceSHA256']; require(len(sources)==2,'Source identity')
    for x in sources: sha(x)
    require(len(model['cases'])==len(WEIGHTS),'Case coverage')
    n=len(model['cases'][0]['displacements']); require(n>0,'DOFs')
    provenance=dict(model=model['model'],engineSHA256=sha(engine),sourceSHA256=sources,
                    inputModelSHA256=digest(model))
    table={}; cases=[]; masks=[]
    for i,c in enumerate(model['cases']):
        require(c['designAllowed'] is False and c['scope']=='DIAGNOSTIC_DIRECT_SIGNED_GRAVITY_NOT_CODE_COMBINATION',
                'Case scope')
        require(set(c['weights'])=={'G','Q'} and (c['weights']['G'],c['weights']['Q'])==WEIGHTS[i],'Case weights')
        for k in ('displacements','verticalReactions','constraintReactions'): arr(c[k],(n,))
        active=c['contactActiveDofs']
        require(active==sorted(set(active)) and all(type(d) is int and 1<=d<=n for d in active),'Contact identity')
        require(type(c['open']) is int and c['open']>=0,'Contact count')
        require(np.isfinite(c['assemblyResidual']) and 0<=c['assemblyResidual']<1e-7,'Assembly')
        caseid='SG'+str(i+1)
        cases.append(dict(id=caseid,weights=c['weights'],sourceCaseSHA256=digest(c),
                          contactActiveDofs=active,open=c['open']))
        masks.append(active)
        rows=station_rows(c,n)
        if i: require(set(rows)==set(table),'Station coverage changed')
        for k,(meta,v) in rows.items():
            if not i: table[k]=dict(metadata=meta,vectors=[])
            require(table[k]['metadata']==meta,'Station metadata changed')
            table[k]['vectors'].append(dict(caseId=caseid,values=v))
    result=[]
    for rec in table.values():
        V=np.array([v['values'] for v in rec['vectors']])
        extrema=[]
        for j,name in enumerate(rec['metadata']['order']):
            lo=int(np.argmin(V[:,j])); hi=int(np.argmax(V[:,j]))
            extrema.append(dict(component=name,min=dict(caseId=cases[lo]['id'],value=float(V[lo,j])),
                               max=dict(caseId=cases[hi]['id'],value=float(V[hi,j]))))
        result.append(dict(rec,componentExtrema=extrema,syntheticEnvelopeVector=None))
    return dict(provenance=provenance,cases=cases,stations=result,allContactMasksEqual=all(x==masks[0] for x in masks),
                **{k:False for k in LOCKS},normativeCombinationVerified=False,
                scope='SIMULTANEOUS_STATIC_DIAGNOSTIC_VECTORS_ONLY')

def main(src,dst):
    raw=Path(src).read_bytes(); doc=json.loads(raw)
    require(doc['designAllowed'] is False and doc['normativeCombinationVerified'] is False,'Source scope')
    require(len(doc['models'])==6 and len({m['model'] for m in doc['models']})==6,'Model coverage')
    models=[build(m,doc['engineSHA256']) for m in doc['models']]
    for m in models:
        print(m['provenance']['model'],len(m['stations']),'station vectors',len(m['cases']),'cases',
              'same contact masks',m['allContactMasksEqual'],flush=True)
    with Path(dst).open('x') as f:
        json.dump(dict(inputSHA256=hashlib.sha256(raw).hexdigest(),models=models,
                       designAllowed=False,normativeCombinationVerified=False),f,allow_nan=False,separators=(',',':'))

if __name__=='__main__': main(*sys.argv[1:])
