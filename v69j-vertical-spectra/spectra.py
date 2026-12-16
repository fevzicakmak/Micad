"""One analysis-local set of dense factors. No state survives assess()."""
from pathlib import Path
import sys
import numpy as np
from scipy.linalg import cholesky, solve_triangular, orth

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-reuse'))
from reuse import _prepare
from numbers import Real



def parameters(sds,sd1,g):
    if any(isinstance(x,bool) or not isinstance(x,Real) or not 0<x<float('inf')
           for x in (sds,sd1,g)):
        raise ValueError('Expected positive finite SDS, SD1 and gravity')
    ratio = float(sd1)/float(sds)
    a,b = ratio/15,ratio/3
    peak = .8*float(sds)*float(g)
    if not (0<a<b<=2 and np.finfo(float).tiny<=peak<np.inf
            and a>2*np.pi/np.sqrt(np.finfo(float).max)):
        raise ValueError('Unsupported spectrum or numerical range')
    return a,b,peak


def envelopes(upper,corner,g,*,sds=1.,sd1=.4):
    # Partition period at both spectrum breaks, then refine by logarithmic spacing.
    a,b,peak = parameters(sds,sd1,g)
    edges = np.unique(np.minimum(upper,np.r_[0,a,b,np.geomspace(upper/1024,upper,129)]))
    left,right = edges[:-1],edges[1:]
    cap = peak*np.minimum(1,.4+.6*right/a)*np.minimum(1,b/np.maximum(left,b))
    h = 1/(1+(edges/corner)**2)
    # Both positive affine weights vary with h. The minimum of their
    # product on each interval occurs at an endpoint (log concavity).
    ratios = 2.**np.arange(-5,5.1,.5)
    w = 1+(ratios[:,None]-1)*h
    products = w[:,None,:]*w[None,:,:]
    floor = np.minimum(products[:,:,1:],products[:,:,:-1])
    scale = np.max(cap/np.sqrt(floor),axis=2)
    return ratios,scale,len(cap)


def assess(K,M,approx,next_vector,B,f,g,browser,*,sds=1.,sd1=.4):
    a0,b0,cap = parameters(sds,sd1,g)
    browser = np.asarray(browser,dtype=float)
    if (browser.shape!=(len(B),) or not np.isfinite(browser).all()
            or np.any(browser<0) or not 0<g<np.inf):
        raise ValueError('Invalid station response or gravity')
    if B.ndim!=2 or not len(B) or B.shape[1]!=len(K) or f.shape!=(len(K),):
        raise ValueError('Invalid response inputs')
    L,Q,N,Z,mu,residual,limit,shift = _prepare(K,M,approx,next_vector)
    upper = 2*np.pi*np.sqrt(shift)
    periods = 2*np.pi*np.sqrt(mu)
    scale = cap*np.interp(periods,[0,a0,b0],[.4,1,1])*np.minimum(1,b0/periods)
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
    for corner in (a0,upper/4,upper):
        ratios,scale,count = envelopes(upper,corner,g,sds=sds,sd1=sd1)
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
                bands=count,upperPeriod=upper,
                spectrum=dict(SDS=float(sds),SD1=float(sd1),TAD=a0,TBD=b0,TLD=3.,damping=.05))
