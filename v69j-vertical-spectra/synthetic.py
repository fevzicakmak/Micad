"""Spectral oracle for CQC error bounds, independent of the inferred eigenspace."""
import numpy as np
from spectra import assess


def exact(U, periods, B, f, g, sds, sd1):
    ratio = sd1/sds
    sa = sds*np.where(periods <= ratio/15, .32+.48*periods/(ratio/15),
                  np.where(periods <= ratio/3, .8, .8*ratio/(3*periods)))
    # K-orthonormal modes absorb the inverse eigenvalue in the modal product.
    signed = (B @ U) * (g*sa*(f @ U))
    x = periods[:,None]/periods[None,:]
    z = .05
    rho = 8*z*z*(1+x)*x**1.5/((1-x*x)**2+4*z*z*x*(1+x)**2)
    return np.sqrt(np.maximum(0., np.einsum('ij,jk,ik->i',signed,rho,signed)))


def run():
    rng = np.random.default_rng(69053)
    count = 0
    worst = {'retained':0., 'tail':0., 'total':0.}
    tighter = 0
    for sds, sd1 in [(.3,.03),(1.,.4),(1.8,1.62),(.5,3.)]:
        ratio = sd1/sds
        for n in [8, 15, 24]:
            for rank in [n, n-2, n//2+1]:
                A = rng.normal(size=(n,n))
                K = A.T @ A + np.eye(n)
                L = np.linalg.cholesky(K)
                Q, _ = np.linalg.qr(rng.normal(size=(n,n)))
                U = np.linalg.solve(L.T,Q[:,:rank])
                periods = np.geomspace(2.65,.007,rank)
                periods[1] = periods[0]
                # Probe below, at and above both vertical spectrum corners.
                offset = 1. if rank==n else (1.00001 if rank==n-2 else .99999)
                periods[-3:-1] = offset*np.array([ratio/3, ratio/15])
                periods.sort()
                periods = periods[::-1].copy()
                mass = (K @ U)*(periods/(2*np.pi))
                M = mass @ mass.T
                assert np.linalg.matrix_rank(M)==rank
                B = rng.normal(size=(7,n))
                B[0] = 0
                loads = [rng.normal(size=n), M @ rng.normal(size=n), K @ U[:,-1]]
                for k in (2, rank-2):
                    for angle in (0., 1e-7, 1e-4):
                        V = U[:,:k].copy()
                        rot, _ = np.linalg.qr(rng.normal(size=(2,2)))
                        V[:,:2] = V[:,:2] @ rot
                        V[:,-1] = np.cos(angle)*V[:,-1]+np.sin(angle)*U[:,k+1]
                        for f in loads:
                            g = 9.80665
                            prefix = exact(U[:,:k],periods[:k],B,f,g,sds,sd1)
                            full = exact(U,periods,B,f,g,sds,sd1)
                            browser = np.abs(prefix + rng.normal(scale=.02,size=len(B)))
                            report = assess(K,M,V,U[:,k],B,f,g,browser,sds=sds,sd1=sd1)
                            assert report['designAllowed'] is False
                            assert report['combinationTransferAllowed'] is False
                            if angle == 0:
                                np.testing.assert_allclose(report['ritz'],prefix,rtol=1e-7,atol=1e-9)
                            tail = exact(U[:,k:],periods[k:],B,f,g,sds,sd1)
                            new = np.asarray(report['tail'])
                            old = np.asarray(report['oldTail'])
                            assert old.shape == tail.shape and np.isfinite(old).all()
                            assert np.all(new <= old+1e-10)
                            tighter += np.count_nonzero(new < old-1e-9)
                            for name,ref in [('retained',prefix),('total',full),('tail',tail)]:
                                bound = np.asarray(report[name])
                                assert bound.shape == ref.shape and np.isfinite(bound).all()
                                assert np.all(bound >= 0)
                                err = ref if name == "tail" else np.abs(browser-ref)
                                assert np.all(err <= bound+1e-9), (n,rank,k,angle,name,err,bound)
                                worst[name] = max(worst[name],float(np.max(err-bound)))
                            count += 1
    print('Cases', count, 'max absolute excess',worst,'tighter',tighter)


if __name__ == '__main__':
    run()
