import numpy as np
from bound import estimate

K = np.eye(2)
B = np.eye(2)
f = np.ones(2)
V = K[:,:1]
for i,value in enumerate((np.diag([1.,-1.]),B*np.nan,np.zeros(3),2*V,0.)):
    args = [K,B,f,V,1.]
    args[i] = value
    try:
        estimate(*args)
    except (ValueError,np.linalg.LinAlgError):
        continue
    raise AssertionError(i)
# If the omitted mode has all the excitation, the bound can be attained.
np.testing.assert_allclose(estimate(K,B,f,V,2.),[0.,2.])
