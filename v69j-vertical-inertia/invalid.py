from synthetic import rejects
from inertia import audit, count_above, estimate
import numpy as np

K = np.eye(4)
M = np.diag([4.,3.,2.,0.])
rejects(audit,K,M,K[:,1:3],K[:,3])
rejects(audit,K,M,K[:,:2],K[:,3])
rejects(audit,K,M,K[:,:2],np.zeros(4))
rejects(count_above,K,np.diag([1.,1.,1.,-1.]),.5)
rejects(count_above,K,M+np.triu(np.ones_like(K),1),.5)
rejects(count_above,K,M,np.nan)
rejects(estimate,K,M,K[:,:2],K[:,2],K,np.ones(4),1.,0)
for f in (np.ones(4),K[:,3],np.zeros(4)):
    b,info = estimate(K,M,K[:,:2],K[:,2],K,f,2.)
    assert not info['designAllowed']
    np.testing.assert_allclose(b,[0,0,2*abs(f[2]),0],atol=1e-12)
