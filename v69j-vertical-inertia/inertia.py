"""Conditional subspace and omitted-action estimates without full modal analysis."""
import numpy as np
from scipy.linalg import cholesky, solve_triangular, ldl, orth


def _validate(K,M):
    if (K.ndim!=2 or not len(K) or K.shape[0]!=K.shape[1] or M.shape!=K.shape
            or not all(np.isfinite(a).all() and np.linalg.norm(a-a.T,np.inf)<=64*np.finfo(float).eps*np.linalg.norm(a,np.inf) for a in (K,M))):
        raise ValueError('Expected symmetric finite operators')
    try:
        tol = 64*len(M)*np.finfo(float).eps*np.linalg.norm(M,np.inf)
        cholesky(M+tol*np.eye(len(M)),lower=True)
        return cholesky(K,lower=True)
    except np.linalg.LinAlgError as exc:
        raise ValueError('Invalid stiffness or mass') from exc


def _count(K,M,shift):
    if not np.isfinite(shift):
        raise ValueError('Invalid shift')
    scale = np.linalg.norm(M,np.inf)+abs(shift)*np.linalg.norm(K,np.inf)
    tol = 64*len(K)*np.finfo(float).eps*scale
    _,D,_ = ldl(M-shift*K)
    i = count = 0
    while i<len(K):
        size = 2 if i+1<len(K) and D[i,i+1]!=0 else 1
        pivots = np.linalg.eigvalsh(D[i:i+2,i:i+2]) if size==2 else D[i:i+1,i]
        if not np.all(np.abs(pivots)>tol):
            raise ValueError('Inconclusive shifted inertia')
        count += int(np.sum(pivots>0))
        i += size
    return count


def count_above(K,M,shift):
    _validate(K,M)
    return _count(K,M,shift)


def audit(K,M,approx,next_vector):
    L = _validate(K,M)
    Q = orth(L.T@approx)
    if Q.shape!=approx.shape or not 0<Q.shape[1]<len(K):
        raise ValueError('Invalid modal rank')
    Z = solve_triangular(L.T,Q,lower=False)
    AQ = solve_triangular(L,M@Z,lower=True)
    R = Q.T@AQ
    low = np.linalg.eigvalsh((R+R.T)/2)[0]
    v = np.asarray(next_vector).reshape(-1)
    if not np.isfinite(v).all() or not np.any(v):
        raise ValueError('Missing guard mode')
    guard = (v@M@v)/(v@K@v)
    shift = (low+guard)/2
    if not 0<shift<low or _count(K,M,shift)!=Q.shape[1]:
        raise ValueError('Unverified modal cut')
    limit = np.linalg.norm(AQ-Q@R)/(low-shift)
    if not np.isfinite(limit) or limit>=1:
        raise ValueError('Unresolved subspace')
    return dict(limit=float(limit),shift=float(shift),designAllowed=False)


def estimate(K,M,approx,next_vector,B,f,cap,block=32):
    info = audit(K,M,approx,next_vector)
    if (not isinstance(block,int) or block<1 or not 0<cap<np.inf
            or B.ndim!=2 or not len(B) or B.shape[1]!=len(K) or f.shape!=(len(K),)):
        raise ValueError('Invalid response inputs')
    L = cholesky(K,lower=True)
    Q = orth(L.T@approx)
    # Only remove directions known to have identically zero mass.
    N = orth(L.T[:,~np.any(M,axis=0)])

    def remainder(rows):
        X = solve_triangular(L,rows.T,lower=True)
        X -= N@(N.T@X)
        total = np.linalg.norm(X,axis=0)
        residual = np.linalg.norm(X-Q@(Q.T@X),axis=0)
        return np.minimum(total,residual+info['limit']*total)

    factor = cap*remainder(f[None,:])[0]
    bounds = np.empty(len(B))
    for j in range(0,len(B),block):
        bounds[j:j+block] = factor*remainder(B[j:j+block])
    if not np.isfinite(bounds).all():
        raise ValueError('Invalid bound')
    return bounds,info
