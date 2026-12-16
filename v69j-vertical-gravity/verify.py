"""Solve each case directly. Reference the archived cases and a reduced SPD solve."""
from pathlib import Path
import hashlib,json,sys
import numpy as np
from scipy.linalg import null_space,cho_factor,cho_solve
from gravity import operators,solve,require
from actions import recover

ROOT=Path(__file__).resolve().parents[1]
MODELS=('R1','L1','R5','W2-equal','W2-centered','W2-offset')


def check(name):
    paths=[ROOT/'v68t'/f'raw-{name}.json',ROOT/'v68tc'/f'load-{name}.json']
    raw=[p.read_bytes() for p in paths]
    obj,src=map(json.loads,raw)
    r=obj['r']
    require(r['id']==name and all(r[k] is False for k in
            ('realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed')),'archive scope')
    system=operators(r)
    K,C,springs=system
    max_u=max_constraint=0.
    opened=[]
    for s in r['solutions']:
        a=solve(system,s['F'])
        np.testing.assert_allclose(a['u'],s['displacements'],rtol=1e-7,atol=1e-9)
        max_u=max(max_u,float(np.max(abs(a['u']-s['displacements']))))
        max_constraint=max(max_constraint,float(np.max(abs(a['constraint']-s['constraintReaction']))))
        require(a['open']==s['open'] and a['active']==s['active'],'contact count')
        opened.append(a['open'])
        for c in s['contacts']:
            d=c['dof']-1
            require((a['u'][d]<0)==(c['state']=='COMPRESSION'),'contact state')
            np.testing.assert_allclose(a['reaction'][d],c['reactionKN'],rtol=1e-6,atol=1e-7)
    require(len(opened)==5 and max_constraint<1e-4,'archived reactions')
    # Independent null-space projection, with a bilateral trial for gravity loads.
    # It is admissible only if every vertical support is compressed.
    P=null_space(C.toarray())
    reduced=cho_factor(P.T@(K@P+springs[:,None]*P))
    cases={}
    for label in ('G','Q','G+Q'):
        F=sum(np.asarray(src[k]) for k in label.split('+'))
        a=solve(system,F)
        test=P@cho_solve(reduced,P.T@F)
        require(np.all(test[springs>0]<0),'bilateral reference inapplicable')
        np.testing.assert_allclose(a['u'],test,atol=1e-9,rtol=1e-7)
        frames=recover(obj,src,label,a['u'])
        cases[label]=dict(**{k:v for k,v in a.items() if k not in ('u','reaction','constraint','multipliers')},
            frames=frames,contacts=[dict(dof=int(i+1),downM=-float(a['u'][i]),
            reactionKN=float(a['reaction'][i])) for i in np.flatnonzero(springs)])
    # Reject non-serializable report data before publishing.
    json.dumps(cases,allow_nan=False)
    print(name,len(frames),'frames','archive displacement delta',max_u,
          'constraint delta',max_constraint,'open',opened,'gravity residual',
          max(c['residual'] for c in cases.values()),flush=True)
    return dict(model=name,mesh='v68t',cases=cases,components=['N','Vy','Vz','T','My','Mz'],
                units=['kN']*3+['kNm']*3,sourceSHA256=[hashlib.sha256(b).hexdigest() for b in raw],
                designAllowed=False,realDesignAllowed=False,combinationTransferAllowed=False,
                combinationRows=[],scope='ORIGINAL_MESH_DIAGNOSTIC')


if __name__=='__main__':
    results=[check(name) for name in MODELS]
    if len(sys.argv)>1:
        data=json.dumps(results,allow_nan=False,separators=(',',':'))
        with Path(sys.argv[1]).open('x') as out:
            out.write(data)
