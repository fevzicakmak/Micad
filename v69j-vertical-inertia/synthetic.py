"""Known eigenspaces for generalized inertia and principal-angle checks."""
import numpy as np
from inertia import audit, count_above


def rejects(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError('Expected an ambiguous spectral cut to be rejected')


def run():
    rng = np.random.default_rng(691)
    counts = audits = 0
    largest = 0.
    # Exact zero pivot and an indefinite 2x2 block with zero diagonal.
    rejects(count_above, np.eye(3), np.diag([2., 1., 0.]), 1.)
    assert count_above(np.eye(2), np.array([[2., 1.], [1., 2.]]), 2.) == 1
    for n in [7, 15, 32]:
        for rank in [n, n-1, n//2+1]:
            A = rng.normal(size=(n,n))
            K = A.T @ A + np.eye(n)
            L = np.linalg.cholesky(K)
            Q, _ = np.linalg.qr(rng.normal(size=(n,n)))
            U = np.linalg.solve(L.T, Q)
            mu = np.zeros(n)
            mu[:rank] = np.geomspace(1., .01, rank)
            mu[1] = mu[0]
            M = ((L @ Q) * mu) @ (L @ Q).T
            assert np.linalg.matrix_rank(M) == rank
            np.testing.assert_allclose(M @ U, (K @ U)*mu, atol=1e-12)
            for shift in [1.5, *(.5*(mu[1:rank]+np.r_[mu[2:rank],0.]))]:
                assert count_above(K, M, shift) == np.count_nonzero(mu>shift)
                counts += 1
            rejects(audit, K, M, U[:,:1], U[:,1])
            for k in (2,3):
                for angle in (0., 1e-7, 1e-4):
                    W = U[:,:k].copy()
                    rot, _ = np.linalg.qr(rng.normal(size=(2,2)))
                    W[:,:2] = W[:,:2] @ rot
                    W[:,-1] = np.cos(angle)*W[:,-1] + np.sin(angle)*U[:,k+1]
                    result = audit(K, M, W, U[:,k])
                    # Measure leakage using the known orthogonal complement.
                    leakage = np.linalg.norm(Q[:,k:].T @ (L.T @ W), 'fro')
                    np.testing.assert_allclose(leakage, np.sin(angle), atol=1e-12)
                    limit = result['limit']
                    assert np.isfinite(limit) and limit >= 0 and leakage <= limit+1e-12
                    largest = max(largest, limit)
                    audits += 1
    print('Inertia shifts', counts, 'angle checks', audits, 'largest limit', largest)


if __name__ == '__main__':
    run()
