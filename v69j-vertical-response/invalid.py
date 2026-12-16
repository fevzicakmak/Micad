import numpy as np
from unittest.mock import patch
from response import assess

I = np.eye(5)
T = np.array([2.,.4/3,.4/15,.01,0.])
M = np.diag((T/(2*np.pi))**2)
args = [I,M,I[:,:3],I[:,3],I,np.ones(5),1.,np.array([.8*.4/6,.8,.8,0.,0.])]
original = np.linalg.eigh


def small(a):
    assert a.shape==(3,3)
    return original(a)


with patch('numpy.linalg.eigh',small), patch('scipy.linalg.eigh',side_effect=AssertionError):
    result = assess(*args)
    np.testing.assert_allclose(result['retained'],0,atol=1e-12)
    assert not result['combinationTransferAllowed']
    np.testing.assert_allclose(result['tail'],[0,0,0,.8,0],atol=1e-12)

for index,bad in [(1,M*4),(6,0),(7,np.ones(4)),(7,-np.ones(5)),(7,np.full(5,np.nan)),
                  (2,I[:,1:4]),(3,np.zeros(5))]:
    test = args.copy()
    test[index] = bad
    try:
        assess(*test)
    except ValueError:
        continue
    raise AssertionError(index)
