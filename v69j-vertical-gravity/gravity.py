"""Compression-only support equilibrium on the original v68t mesh."""
import numpy as np
from scipy.sparse import coo_matrix, bmat, diags
from scipy.sparse.linalg import splu


def require(ok,msg):
    if not ok:
        raise ValueError(msg)


def operators(r):
    n=r['n']
    i,j,v=np.asarray(r['upper'],float).T
    require(np.isfinite(v).all() and np.all((i>=1)&(j<=n)&(i<=j)&(i==i.astype(int))&(j==j.astype(int))),
            'invalid upper triangle')
    upper=coo_matrix((v,(i.astype(int)-1,j.astype(int)-1)),shape=(n,n)).tocsc()
    # Archived upper already includes bilateral horizontal springs.
    K=upper+upper.T-diags(upper.diagonal())
    terms=[]
    for row,c in enumerate(r['rows']):
        require(c['rhs']==0 and c['terms'],'expected homogeneous constraints')
        for t in c['terms']:
            require(type(t['dof']) is int and 1<=t['dof']<=n and np.isfinite(t['coef']),'constraint')
            terms.append((row,t['dof']-1,t['coef']))
    C=coo_matrix(([x for _,_,x in terms],([a for a,_,_ in terms],[b for _,b,_ in terms])),
                 shape=(len(r['rows']),n)).tocsc()
    springs=np.zeros(n)
    for s in r['vertical']:
        k=s['k']
        require(type(s['dof']) is int and 1<=s['dof']<=n and np.isfinite(k) and k>0,'spring')
        d=s['dof']-1
        require(springs[d]==0,'duplicate support')
        springs[d]=k
    require(np.any(springs),'missing supports')
    return K,C,springs


def solve(system,load):
    K,C,springs=system
    n=len(springs)
    F=np.asarray(load,float)
    require(F.shape==(n,) and np.isfinite(F).all(),'load vector')
    active=springs>0
    seen=set()
    for iteration in range(1,65):
        key=active.tobytes()
        require(key not in seen,'contact cycle')
        seen.add(key)
        A=bmat([[K+diags(springs*active),C.T],[C,None]],format='csc')
        try:
            lu=splu(A)
        except RuntimeError as exc:
            raise ValueError('singular contact system') from exc
        x=lu.solve(np.r_[F,np.zeros(C.shape[0])])
        require(np.isfinite(x).all(),'nonfinite solution')
        u=x[:n]
        updated=(springs>0)&(u<0)
        if not np.array_equal(updated,active):
            active=updated
            continue
        reaction=springs*np.maximum(-u,0)
        constraint=-(C.T@x[n:])
        residual=K@u-F-reaction-constraint
        error=np.max(abs(residual))/max(1,np.max(abs(F)))
        compatibility=np.max(abs(C@u),initial=0)
        require(error<1e-7 and compatibility<1e-8,'equilibrium or compatibility')
        return dict(u=u,reaction=reaction,constraint=constraint,multipliers=x[n:].copy(),iterations=iteration,
                    active=int(active.sum()),open=int(np.count_nonzero(springs)-active.sum()),
                    residual=float(error),compatibility=float(compatibility))
    raise ValueError('contact iteration limit')
