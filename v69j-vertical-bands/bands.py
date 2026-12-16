"""Frequency envelopes for omitted vertical actions, MASTER spectrum only."""
from pathlib import Path
import sys
import numpy as np
from scipy.linalg import cholesky, solve_triangular, orth

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-response'))
from response import assess as baseline
from inertia import audit


def envelopes(upper,corner,g):
    # Partition period at both spectrum breaks, then refine by logarithmic spacing.
    a,b = .4/15,.4/3
    edges = np.unique(np.minimum(upper,np.r_[0,a,b,np.geomspace(upper/1024,upper,129)]))
    left,right = edges[:-1],edges[1:]
    cap = g*np.minimum(.8,.32+.48*right/a)*np.minimum(1,b/np.maximum(left,b))
    h = 1/(1+(edges/corner)**2)
    # Both positive affine weights vary with h. The minimum of their
    # product on each interval occurs at an endpoint (log concavity).
    ratios = 2.**np.arange(-5,5.1,.5)
    w = 1+(ratios[:,None]-1)*h
    products = w[:,None,:]*w[None,:,:]
    floor = np.minimum(products[:,:,1:],products[:,:,:-1])
    scale = np.max(cap/np.sqrt(floor),axis=2)
    return ratios,scale,len(cap)


def assess(K,M,approx,next_vector,B,f,g,browser):
    report = baseline(K,M,approx,next_vector,B,f,g,browser)
    info = audit(K,M,approx,next_vector)
    upper = 2*np.pi*np.sqrt(info['shift'])
    L = cholesky(K,lower=True)
    Q = orth(L.T@approx)
    N = orth(L.T[:,~np.any(M,axis=0)])
    old = report['tail']
    best = old.copy()
    for corner in (.4/15,upper/4,upper):
        ratios,scale,count = envelopes(upper,corner,g)
        C = cholesky(K+((2*np.pi/corner)**2)*M,lower=True)

        def norms(rows):
            X = solve_triangular(L,rows.T,lower=True)
            X -= N@(N.T@X)
            allowance = info['limit']*np.linalg.norm(X,axis=0)
            Y = X-Q@(Q.T@X)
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
    if not np.isfinite(best).all():
        raise ValueError('Invalid frequency envelope')
    return dict(report,oldTail=old,tail=best,total=report['retained']+best,
                bands=count,upperPeriod=upper)
