"""Conditional retained-response bounds for the MASTER vertical test spectrum."""
from pathlib import Path
import sys
import numpy as np
from scipy.linalg import cholesky, orth, solve_triangular

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-inertia'))
from inertia import estimate, count_above


def _ritz(K,M,approx):
    L = cholesky(K,lower=True)
    Q = orth(L.T@approx)
    Z = solve_triangular(L.T,Q,lower=False)
    AQ = solve_triangular(L,M@Z,lower=True)
    R = Q.T@AQ
    mu,U = np.linalg.eigh((R+R.T)/2)
    residual = np.linalg.norm(AQ-Q@R)
    return L,Z@U,mu,residual


def assess(K,M,approx,next_vector,B,f,g,browser):
    browser = np.asarray(browser,dtype=float)
    if (browser.shape!=(len(B),) or not np.isfinite(browser).all()
            or np.any(browser<0) or not 0<g<np.inf):
        raise ValueError('Invalid station response or gravity')
    cap = .8*g
    tail,info = estimate(K,M,approx,next_vector,B,f,cap)
    if count_above(K,M,(3/(2*np.pi))**2):
        raise ValueError('Period outside validated spectrum')
    L,Z,mu,residual = _ritz(K,M,approx)
    if mu[0]<=info['shift']:
        raise ValueError('Unresolved Ritz interval')
    periods = 2*np.pi*np.sqrt(mu)
    scale = g*np.interp(periods,[0,.4/15,.4/3],[.32,.8,.8])*np.minimum(1,.4/3/periods)
    z = .05
    x = np.log(periods[:,None]/periods[None,:])/2
    rho = 1/(np.cosh(x)*(1+(np.sinh(x)/z)**2))
    # Frobenius bound on the mixed exact/Ritz divided differences.
    lipschitz = cap*(1+np.sqrt(.25+.5/z**2))/(2*mu[0])
    factor = min(2*cap,2*cap*info['limit']+lipschitz*residual)
    load = np.linalg.norm(solve_triangular(L,f,lower=True))
    ritz = np.empty(len(B))
    uncertainty = np.empty_like(ritz)
    excitation = (f@Z)*scale
    for j in range(0,len(B),32):
        rows = B[j:j+32]
        a = (rows@Z)*excitation
        ritz[j:j+32] = np.sqrt(np.maximum(0,np.sum((a@rho)*a,axis=1)))
        dual = solve_triangular(L,rows.T,lower=True)
        uncertainty[j:j+32] = factor*load*np.linalg.norm(dual,axis=0)
    retained = abs(browser-ritz)+uncertainty
    total = retained+tail
    if not np.isfinite(total).all():
        raise ValueError('Nonfinite response bound')
    return dict(retained=retained,total=total,tail=tail,ritz=ritz,
                uncertainty=uncertainty,designAllowed=False,combinationTransferAllowed=False)
