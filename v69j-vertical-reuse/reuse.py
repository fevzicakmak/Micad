"""One analysis-local set of dense factors. No state survives assess()."""
from pathlib import Path
import sys
import numpy as np
from scipy.linalg import cholesky, solve_triangular, orth

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-bands'))
from bands import envelopes
from inertia import _validate, _count


def _prepare(K,M,approx,next_vector):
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
    residual = np.linalg.norm(AQ-Q@R)
    limit = residual/(low-shift)
    if not np.isfinite(limit) or limit>=1:
        raise ValueError('Unresolved subspace')
    if _count(K,M,(3/(2*np.pi))**2):
        raise ValueError('Period outside validated spectrum')
    mu,U = np.linalg.eigh((R+R.T)/2)
    if mu[0]<=shift:
        raise ValueError('Unresolved Ritz interval')
    N = orth(L.T[:,~np.any(M,axis=0)])
    return L,Q,N,Z@U,mu,residual,limit,shift


def assess(K,M,approx,next_vector,B,f,g,browser):
    browser = np.asarray(browser,dtype=float)
    if (browser.shape!=(len(B),) or not np.isfinite(browser).all()
            or np.any(browser<0) or not 0<g<np.inf):
        raise ValueError('Invalid station response or gravity')
    cap = .8*g
    if B.ndim!=2 or not len(B) or B.shape[1]!=len(K) or f.shape!=(len(K),):
        raise ValueError('Invalid response inputs')
    L,Q,N,Z,mu,residual,limit,shift = _prepare(K,M,approx,next_vector)
    upper = 2*np.pi*np.sqrt(shift)
    periods = 2*np.pi*np.sqrt(mu)
    scale = g*np.interp(periods,[0,.4/15,.4/3],[.32,.8,.8])*np.minimum(1,.4/3/periods)
    z = .05
    x = np.log(periods[:,None]/periods[None,:])/2
    rho = 1/(np.cosh(x)*(1+(np.sinh(x)/z)**2))
    # Frobenius bound on the mixed exact/Ritz divided differences.
    lipschitz = cap*(1+np.sqrt(.25+.5/z**2))/(2*mu[0])
    factor = min(2*cap,2*cap*limit+lipschitz*residual)
    def project(dual):
        X = dual-N@(N.T@dual)
        total = np.linalg.norm(X,axis=0)
        return X-Q@(Q.T@X),total

    def remainder(dual):
        Y,total = project(dual)
        return np.minimum(total,np.linalg.norm(Y,axis=0)+limit*total)

    load_vector = solve_triangular(L,f[:,None],lower=True)
    load = np.linalg.norm(load_vector)
    tail_factor = cap*remainder(load_vector)[0]
    old = np.empty(len(B))
    ritz = np.empty(len(B))
    uncertainty = np.empty_like(ritz)
    excitation = (f@Z)*scale
    for j in range(0,len(B),32):
        rows = B[j:j+32]
        a = (rows@Z)*excitation
        ritz[j:j+32] = np.sqrt(np.maximum(0,np.sum((a@rho)*a,axis=1)))
        dual = solve_triangular(L,rows.T,lower=True)
        uncertainty[j:j+32] = factor*load*np.linalg.norm(dual,axis=0)
        old[j:j+32] = tail_factor*remainder(dual)
    retained = abs(browser-ritz)+uncertainty
    best = old.copy()
    for corner in (.4/15,upper/4,upper):
        ratios,scale,count = envelopes(upper,corner,g)
        C = cholesky(K+((2*np.pi/corner)**2)*M,lower=True)

        def norms(rows):
            Y,total = project(solve_triangular(L,rows.T,lower=True))
            allowance = limit*total
            # h(A) = L.T (K + M/t)^-1 L, t=(corner/2pi)^2.
            Z = solve_triangular(C,L@Y,lower=True)
            low = np.sum(Z*Z,axis=0)
            high = np.maximum(0,np.sum(Y*Y,axis=0)-low)
            return (np.sqrt(high+ratios[:,None]*low)
                    +np.sqrt(np.maximum(1,ratios))[:,None]*allowance)

        load = norms(f[None,:])[:,0]
        cost = np.min(scale*load,axis=1)
        for i in range(0,len(B),32):
            trial = np.min(cost[:,None]*norms(B[i:i+32]),axis=0)
            best[i:i+32] = np.minimum(best[i:i+32],trial)
        del C
    total = retained+best
    if not np.isfinite(total).all() or not np.isfinite(old).all():
        raise ValueError('Nonfinite response bound')
    return dict(retained=retained,total=total,tail=best,oldTail=old,ritz=ritz,
                uncertainty=uncertainty,designAllowed=False,combinationTransferAllowed=False,
                bands=count,upperPeriod=upper)
