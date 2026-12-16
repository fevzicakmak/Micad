"""Frequency envelopes for omitted vertical actions, MASTER spectrum only."""
from pathlib import Path
import sys
import numpy as np
from scipy.sparse import csc_matrix
from scipy.sparse.linalg import splu
from scipy.linalg import cholesky, solve_triangular, orth

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-response'))
from response import assess as baseline
from inertia import audit


sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-bands'))
from bands import envelopes


class Shifted:
    def __init__(self,K,M,corner):
        self.A = (K+((2*np.pi/corner)**2)*M).tocsc()
        self.solver = splu(self.A,permc_spec='MMD_AT_PLUS_A')

    def energy(self,L,Y):
        rhs = L@Y
        x = self.solver.solve(rhs)
        residual = rhs-self.A@x
        # Since A >= K, the shifted inverse energy error is controlled
        # by the K-dual residual times the K-dual right-hand side.
        err = np.linalg.norm(solve_triangular(L,residual,lower=True),axis=0)
        value = np.sum(rhs*x,axis=0)
        return value,err*np.linalg.norm(Y,axis=0)


def assess(K,M,approx,next_vector,B,f,g,browser):
    report = baseline(K,M,approx,next_vector,B,f,g,browser)
    info = audit(K,M,approx,next_vector)
    upper = 2*np.pi*np.sqrt(info['shift'])
    L = cholesky(K,lower=True)
    Q = orth(L.T@approx)
    N = orth(L.T[:,~np.any(M,axis=0)])
    old = report['tail']
    best = old.copy()
    Ks,Ms = csc_matrix(K),csc_matrix(M)
    for corner in (.4/15,upper/4,upper):
        ratios,scale,count = envelopes(upper,corner,g)
        C = Shifted(Ks,Ms,corner)

        def norms(rows):
            X = solve_triangular(L,rows.T,lower=True)
            X -= N@(N.T@X)
            allowance = info['limit']*np.linalg.norm(X,axis=0)
            Y = X-Q@(Q.T@X)
            # h(A) = L.T (K + M/t)^-1 L, t=(corner/2pi)^2.
            low,error = C.energy(L,Y)
            total = np.sum(Y*Y,axis=0)
            r = ratios[:,None]-1
            weighted = total+r*low+abs(r)*error
            if np.any(weighted<0):
                raise ValueError('Invalid shifted inverse energy')
            return (np.sqrt(weighted)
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
