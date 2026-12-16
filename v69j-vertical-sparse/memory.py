"""Compare explicit factor storage only. No claim about peak RSS."""
import numpy as np
from scipy.sparse import diags, kronsum
from scipy.linalg import cholesky, solve_triangular
from sparse_bands import Shifted


def storage(a):
    return a.data.nbytes+a.indices.nbytes+a.indptr.nbytes


rng = np.random.default_rng(87)
for side in (8,16,32):
    n = side**2
    line = diags([-1.,2.,-1.],[-1,0,1],shape=(side,side))
    K = kronsum(line,line,format='csc')
    M = diags(rng.uniform(.01,.2,n),format='csc')
    M.data[::5] = 0
    L = cholesky(K.toarray(),lower=True)
    Y = rng.normal(size=(n,32))
    for corner in (.005,.04,.2):
        obj = Shifted(K,M,corner)
        solver = obj.solver
        size = (storage(solver.L)+storage(solver.U)
                +solver.perm_r.nbytes+solver.perm_c.nbytes)
        dense = cholesky(obj.A.toarray(),lower=True)
        target = np.sum(solve_triangular(dense,L@Y,lower=True)**2,axis=0)
        value,error = obj.energy(L,Y)
        assert np.all(abs(value-target)<=error+1e-10*(1+target))
        print(n,corner,dense.nbytes,size,round(100*(1-size/dense.nbytes),2))
        assert size<dense.nbytes
