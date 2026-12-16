"""Numerical equivalence of reused factors and the original band calculation."""
import numpy as np
from spectra import assess
from reuse import assess as prior


def run():
    rng = np.random.default_rng(69052)
    count = 0
    worst = {}
    for n in (8, 16, 25):
        for rank in (n, n-2, n//2+1):
            A = rng.normal(size=(n,n))
            K = A.T @ A + np.eye(n)
            Q, _ = np.linalg.qr(rng.normal(size=(n,n)))
            V = np.linalg.solve(np.linalg.cholesky(K).T, Q)
            periods = np.geomspace(1.8, .009, rank)
            periods[1] = periods[0]
            D = (K @ V[:,:rank]) * (periods/(2*np.pi))
            M = D @ D.T
            assert np.linalg.matrix_rank(M) == rank
            B = rng.normal(size=(35,n))
            B[0] = 0
            B[-1] = B[1]
            loads = [rng.normal(size=n), M @ rng.normal(size=n), K @ V[:,rank-1]]
            for k in (2,rank-2):
                for angle in (0.,1.e-7,1.e-4):
                    W = V[:,:k].copy()
                    W[:,:2] = W[:,:2] @ np.linalg.qr(rng.normal(size=(2,2)))[0]
                    W[:,-1] = np.cos(angle)*W[:,-1]+np.sin(angle)*V[:,k+1]
                    for f in loads:
                        browser = np.abs(rng.normal(size=len(B)))
                        inputs = K,M,W,V[:,k],B,f,9.80665,browser
                        ref = prior(*inputs)
                        out = assess(*inputs)
                        assert out.keys() == ref.keys() | {"spectrum"}
                        for key, value in ref.items():
                            if isinstance(value, (bool, int, np.integer)):
                                assert value == out[key], key
                                continue
                            x, y = np.asarray(value), np.asarray(out[key])
                            assert x.shape == y.shape and np.isfinite(y).all()
                            np.testing.assert_allclose(x,y,atol=1e-9,rtol=1e-8,err_msg=key)
                            worst[key] = max(worst.get(key,0.),float(np.max(abs(x-y))))
                        assert out['designAllowed'] is False
                        assert out['combinationTransferAllowed'] is False
                        count += 1
    print('Cases',count,'maximum absolute differences',worst)


if __name__ == '__main__':
    run()
