"""Offline positive-mass subspace diagnostics. No design authorization."""
import numpy as np
from scipy.linalg import cholesky, eigh, solve_triangular, orth


def estimate(K,M,B,f,V,cap,*,rank=None):
    K,M,B,f,V = [np.asarray(a,dtype=float) for a in (K,M,B,f,V)]
    n = f.size
    if (not n or f.shape!=(n,) or K.shape!=(n,n) or M.shape!=K.shape
            or B.ndim!=2 or not len(B) or B.shape[1]!=n
            or V.ndim!=2 or V.shape[0]!=n or np.ndim(cap) or not 0<cap<np.inf
            or not all(np.isfinite(a).all() for a in (K,M,B,f,V))
            or not all(np.allclose(a,a.T,rtol=1e-12,atol=1e-14) for a in (K,M))):
        raise ValueError('Invalid operators')
    L = cholesky(K,lower=True)
    m,D = eigh(M)
    tol = n*np.finfo(float).eps*m[-1]
    if m[-1]<=0 or m[0]<-tol or np.any((m>tol)&(m<10*tol)):
        raise ValueError('Indefinite or ambiguous mass spectrum')
    positive = int(np.count_nonzero(m>tol))
    if rank is None:
        rank = int(np.count_nonzero(np.any(M!=0,axis=1)))
    if positive!=rank:
        raise ValueError("Mass rank needs independent confirmation")
    # range(L^-1 M L^-T) = range(L^-1 D_positive)
    P = orth(solve_triangular(L,D[:,m>tol],lower=True))
    if P.shape[1]!=np.count_nonzero(m>tol):
        raise ValueError('Lost dynamic rank')
    U = L.T@V
    H = P.T@U
    if (not np.allclose(H.T@H,np.eye(V.shape[1]),rtol=0,atol=1e-7)
            or np.linalg.norm(U-P@H)>1e-6):
        raise ValueError('Expected K-orthonormal dynamic basis')
    Q = np.linalg.qr(H,mode='reduced')[0]
    X = P.T@solve_triangular(L,np.vstack((f,B)).T,lower=True)
    norms = np.linalg.norm(X-Q@(Q.T@X),axis=0)
    limit = cap*norms[0]*norms[1:]
    if not np.isfinite(limit).all():
        raise ArithmeticError('Nonfinite projected bound')
    return limit


def audit(K,M,approx,exact,next_mu):
    """Compare subspaces using an independently known first omitted eigenvalue."""
    L = cholesky(K,lower=True)
    Q = orth(L.T@approx)
    if Q.shape!=exact.shape or not Q.shape[1]:
        raise ValueError('Modal rank mismatch')
    Z = solve_triangular(L.T,Q,lower=False)
    AQ = solve_triangular(L,M@Z,lower=True)
    R = Q.T@AQ
    gap = np.linalg.eigvalsh((R+R.T)/2)[0]-next_mu
    if not gap>0:
        raise ValueError('No separation from omitted modes')
    residual = np.linalg.norm(AQ-Q@R)
    E = L.T@exact
    leakage = np.linalg.norm(Q-E@(E.T@Q))
    return float(leakage),float(residual/gap)
