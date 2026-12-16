"""Check factor lifetime and actual decomposition counts."""
from contextlib import ExitStack
from unittest.mock import patch
import numpy as np
import reuse
import bands, response, inertia

K = np.eye(6)
M = np.diag([.1,.08,.05,.01,.005,0.])
I = np.eye(6)


def measure(method):
    calls = []
    original = inertia.cholesky

    def record(matrix,**kwargs):
        if matrix is K:
            calls.append('stiffness')
        return original(matrix,**kwargs)

    with ExitStack() as stack:
        for mod in (inertia,response,bands,reuse):
            stack.enter_context(patch.object(mod,'cholesky',record))
        count = stack.enter_context(patch.object(inertia,'ldl',wraps=inertia.ldl))
        out = method(K,M,I[:,:3],I[:,3],I,np.ones(6),9.81,np.zeros(6))
    return (len(calls),count.call_count),out['total']


old,ref = measure(bands.assess)
new,value = measure(reuse.assess)
assert old==(6,3) and new==(1,2)
np.testing.assert_allclose(value,ref)
K[0,0] = 1.1
again,changed = measure(reuse.assess)
assert again==new and not np.allclose(value,changed)
np.testing.assert_allclose(changed,measure(bands.assess)[1])
print('K Cholesky and shifted LDL counts',old,new)
