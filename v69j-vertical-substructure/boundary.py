"""Diagnostic only. Linear undamped exterior in independent, compatible DOFs."""
import numpy as np


def condense(K, M, f, boundary, omega):
    """Exterior interface reaction Z u - p, in consistent units, omega in rad/s."""
    K, M, f = [np.asarray(x, dtype=float) for x in (K, M, f)]
    n = len(K)
    if (K.shape != (n,n) or M.shape != K.shape or f.shape != (n,) or
        not all(np.isfinite(x).all() for x in (K,M,f)) or
        not np.isfinite(omega) or omega < 0):
        raise ValueError('invalid exterior data')
    b = list(boundary)
    if not 0 < len(b) < n or len(set(b)) != len(b) or any(
            type(i) is not int or not 0 <= i < n for i in b):
        raise ValueError('boundary partition')
    for x in (K,M):
        if not np.allclose(x,x.T,atol=1e-12,rtol=1e-12) or np.linalg.eigvalsh(x)[0] < -1e-10:
            raise ValueError('invalid stiffness or mass')
    i = sorted(set(range(n))-set(b))
    D = K - omega**2*M
    A, B = D[np.ix_(i,i)], D[np.ix_(b,i)]
    sv = np.linalg.svd(A,compute_uv=False)
    if sv[-1] <= 1e-11*np.linalg.norm(D,np.inf):
        raise ValueError('singular or near-resonant interior')
    response = np.linalg.solve(A,np.column_stack((B.T,f[i])))
    return dict(Z=D[np.ix_(b,b)]-B@response[:,:-1],
                p=f[b]-B@response[:,-1], designAllowed=False)


if __name__ == '__main__':
    count = 0
    for k,h,m in [(3.,7.,2.),(1000.,5.,4.),(8.,8.,1.)]:
        K = np.array([[k,-k],[-k,k+h]])
        M = np.diag([0.,m])
        for w in (0.,0.4,5.):
            for f in ([1.,0.],[0.,-2.],[3.,1.]):
                x = condense(K,M,f,[0],w)
                assert not x['designAllowed']
                np.testing.assert_allclose(x['Z'][0,0],k-k*k/(k+h-w*w*m))
                if not w:
                    np.testing.assert_allclose(x['Z'][0,0],1/(1/k+1/h))
                # Add a local mass and spring once, compare full assembly displacement.
                u = np.linalg.solve(x['Z']+12-w*w,x['p'])
                full = np.linalg.solve(K+np.diag([12.,0.])-w*w*(M+np.diag([1.,0.])),f)
                np.testing.assert_allclose(u,full[:1],rtol=1e-10)
                count += 1
        try:
            condense(K,M,[1.,0.],[0],np.sqrt((k+h)/m))
        except ValueError as exc:
            assert 'resonant' in str(exc)
        else:
            raise AssertionError('pole accepted')
    print(count,'full-system comparisons, 3 resonance rejections passed')
