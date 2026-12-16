"""Measure Python/NumPy allocations after input construction, not device RSS."""
import tracemalloc
import numpy as np
from inertia import estimate

rng = np.random.default_rng(72)
n,k = 256,12
K = np.eye(n)
M = np.diag(np.r_[np.arange(n,0,-1)[:192],np.zeros(64)])
Q = K[:,:k].copy()
Q[-1,-1] += 1e-5
B = rng.normal(size=(2048,n))
f = rng.normal(size=n)
expected = np.linalg.norm(B[:,k:192],axis=1)*np.linalg.norm(f[k:192])
peaks = []
for size in (len(B),32):
    tracemalloc.start()
    bound,info = estimate(K,M,Q,K[:,k],B,f,1.,size)
    peaks.append(tracemalloc.get_traced_memory()[1])
    tracemalloc.stop()
    assert np.all(bound+1e-10>=expected)
    if size==len(B):
        reference = bound
    else:
        np.testing.assert_allclose(reference,bound,rtol=1e-12)
    print('block',size,'peak bytes',peaks[-1])
assert peaks[1]<peaks[0]
