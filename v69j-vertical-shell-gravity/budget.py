"""Separate physical cut residual into element-level contributions, not a correction."""
import numpy as np
from shell import require,close
from freebody import resultant

COMPONENTS=('Fx','Fy','Fz','Mx','My','Mz')

def equivalent(part,q):
    """Consistent uniform element load, identical mathematical convention to archived ledger."""
    q=np.asarray(q,float)
    if part['kind']=='frame':
        x=np.asarray([part['from'],part['to']],float)
        d=x[1]-x[0]; L=np.linalg.norm(d)
        f=L*q/2; m=L*np.cross(d,q)/12
        return x,np.array([np.r_[f,m],np.r_[f,-m]])
    x=np.asarray(part['xyz'],float)/100
    area=np.linalg.norm(np.cross(x[1]-x[0],x[2]-x[0]))/2
    return x,np.tile(np.r_[q*area/3,np.zeros(3)],(3,1))

def entry(part,q,z,origin,physical_load,stress,discrete):
    x,w=equivalent(part,q)
    selected=x[:,2]>z
    eq=resultant(x[selected],w[selected],origin)
    ld=physical_load-eq
    sd=stress-discrete
    return dict(id=part['id'],element=part['element'],kind=part['kind'],
                physicalLoad=physical_load.tolist(),equivalentLoad=eq.tolist(),
                loadDelta=ld.tolist(),stressDelta=sd.tolist(),net=(sd-ld).tolist())

def summarize(entries,classes,residual,discrete_residual):
    groups={}
    total=np.zeros(6)
    for r in entries:
        k=r['kind']+':'+classes[r['element']]
        g=groups.setdefault(k,dict(load=np.zeros(6),stress=np.zeros(6),net=np.zeros(6),absolute=np.zeros(6)))
        for field,key in [('load','loadDelta'),('stress','stressDelta'),('net','net')]:
            g[field]+=np.asarray(r[key])
        g['absolute']+=abs(np.asarray(r['net']))
        total+=np.asarray(r['net'])
    close(total+discrete_residual,residual,'Element residual budget closure',rtol=1e-8,atol=1e-7)
    # Rank by absolute value independently per component, never mix force and moment units.
    worst={}
    for i,k in enumerate(COMPONENTS):
        rows=sorted(entries,key=lambda r:abs(r['net'][i]),reverse=True)[:5]
        worst[k]=[dict(id=r['id'],element=r['element'],value=r['net'][i],
                       kind=r['kind']) for r in rows if abs(r['net'][i])>1e-9]
    return dict(byClass={k:{j:v.tolist() for j,v in g.items()} for k,g in groups.items()},
                total=total.tolist(),topContributors=worst,
                components=list(COMPONENTS),units=['kN']*3+['kNm']*3,
                equilibriumCorrectionApplied=False)
