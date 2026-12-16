import numpy as np
from unittest.mock import patch
from sparse_bands import assess, envelopes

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
    assert .5-1e-12 <= result["tail"][3] <= .8

for index,bad in [(1,M*4),(6,0),(7,np.ones(4)),(7,-np.ones(5)),(7,np.full(5,np.nan)),
                  (2,I[:,1:4]),(3,np.zeros(5))]:
    test = args.copy()
    test[index] = bad
    try:
        assess(*test)
    except ValueError:
        continue
    raise AssertionError(index)

for upper in (.005,.4/15,.04,.4/3,.6,2.99):
    for corner in (.4/15,upper/4,upper):
        r,scale,count = envelopes(upper,corner,9.81)
        assert count>=128
        for t in np.r_[np.linspace(0,upper,513),min(.4/15,upper),min(.4/3,upper)]:
            w = 1+(r-1)/(1+(t/corner)**2)
            sa = 9.81*np.interp(t,[0,.4/15,.4/3],[.32,.8,.8])*.4/3/max(.4/3,t)
            assert np.all(scale*np.sqrt(np.outer(w,w))>=sa-1e-12)
