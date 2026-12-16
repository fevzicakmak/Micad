import numpy as np
from projection import estimate, audit


def reject(fn,*args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError("Expected rejection")


I = np.eye(3)
v = I[:,:1]
f = np.ones(3)
for mass in (-1.,1e-20,2e-15):
    reject(estimate,I,np.diag([2.,1.,mass]),I,f,v,1.)
M = np.diag([2.,1.,0.])
np.testing.assert_allclose(estimate(I,M,I,f,v,1.),[0,1,0])
reject(estimate,I,M,I,f,I[:,2:],1.)
reject(audit,I,M,I[:,1:2],v,1.)
reject(audit,I,M,np.zeros_like(v),v,1.)
for theta in (.001,.1,.5):
    q = v*np.cos(theta)+I[:,1:2]*np.sin(theta)
    measured,limit = audit(I,M,q,v,1.)
    np.testing.assert_allclose(measured,np.sin(theta))
    np.testing.assert_allclose(limit,np.tan(theta))
