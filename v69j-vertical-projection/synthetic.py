"""Validate the omitted-response bound using known complete K-orthonormal bases."""
import numpy as np
from projection import estimate


def run():
    rng = np.random.default_rng(69049)
    cases = 0
    worst = 0.
    deviation = 0.
    for n in (5, 12, 23):
        for nullity in (0, 1, n//2):
            rank = n-nullity
            A = rng.standard_normal((n, n))
            K = A.T @ A + np.eye(n)
            L = np.linalg.cholesky(K)
            Q, _ = np.linalg.qr(rng.standard_normal((n, n)))
            basis = np.linalg.solve(L.T, Q)
            periods = np.geomspace(2., .01, rank)
            periods[1] = periods[0]
            inv = (periods/(2*np.pi))**2
            M = (K @ basis[:, :rank]*inv) @ (K @ basis[:, :rank]).T
            assert np.linalg.matrix_rank(M) == rank
            B = rng.standard_normal((9, n))
            B[0] = 0
            ratio = np.minimum.outer(periods, periods)/np.maximum.outer(periods, periods)
            z = .05
            C = 8*z*z*(1+ratio)*ratio**1.5/((1-ratio**2)**2+4*z*z*ratio*(1+ratio)**2)
            loads = [rng.normal(size=n), M @ rng.normal(size=n), np.zeros(n)]
            if nullity:
                # These dual vectors only excite or measure the massless subspace.
                loads.append(K @ basis[:, -1])
                B[1] = K @ basis[:, -1]
            for f in loads:
                for cap in (.4, 7.848):
                    spectrum = cap*np.minimum(1., .2/periods)
                    baseline = None
                    for angle in (0., .73):
                        U = basis.copy()
                        c, s = np.cos(angle), np.sin(angle)
                        U[:, :2] = U[:, :2] @ np.array([[c,-s],[s,c]])
                        np.testing.assert_allclose(M @ U[:,:rank], (K @ U[:,:rank])*inv,
                                                   atol=1e-12)
                        response = (B @ U[:, :rank])*((f @ U[:, :rank])*spectrum)
                        full = np.sqrt(np.maximum(0., np.sum((response @ C)*response, axis=1)))
                        if baseline is None:
                            baseline = full
                        np.testing.assert_allclose(full, baseline, atol=1e-11)
                        for k in sorted({0,1,2,rank-1,rank}):
                            limit = np.asarray(estimate(K, M, B, f, U[:, :k], cap, rank=rank))
                            omitted = U[:, k:rank]
                            expected = cap*np.linalg.norm(B @ omitted, axis=1)*np.linalg.norm(f @ omitted)
                            assert limit.shape == expected.shape and np.all(limit>=0)
                            np.testing.assert_allclose(limit, expected, rtol=1e-7, atol=1e-6)
                            deviation = max(deviation, np.max(np.abs(limit-expected)))
                            R = response[:, k:]
                            tail = np.sqrt(np.maximum(0., np.sum((R @ C[k:, k:])*R, axis=1)))
                            assert np.all(tail <= limit+1e-9)
                            significant = limit > 1e-8
                            if significant.any():
                                worst = max(worst, np.max(tail[significant]/limit[significant]))
                            cases += 1
    print('Max absolute error vs positive spectrum', deviation)
    print('Synthetic cases', cases, 'maximum CQC tail / bound for bounds > 1e-8', worst)


if __name__ == '__main__':
    run()
