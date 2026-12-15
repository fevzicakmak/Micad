"""Conditional CQC truncation bound for an exact retained eigenspace."""
import numpy as np
from scipy.linalg import cholesky, solve_triangular


def estimate(K, B, f, V, cap):
    """Return absolute bounds in the units of each action row.

    The caller must establish spectral coverage and exact modal invariance.
    No missing eigenvalue or solver-error certificate is inferred here.
    """
    K, B, f, V = (np.asarray(x, dtype=float) for x in (K, B, f, V))
    n = f.size
    if (not n or f.shape != (n,) or K.shape != (n,n) or B.ndim != 2
            or B.shape[1] != n or not len(B) or V.ndim != 2 or V.shape[0] != n
            or V.shape[1] > n or np.ndim(cap) or not np.isfinite(cap) or cap <= 0
            or not all(np.isfinite(x).all() for x in (K,B,f,V))
            or not np.allclose(K,K.T,rtol=1e-12,atol=0)):
        raise ValueError("Invalid static operator, modal basis or spectrum cap")
    L = cholesky(K, lower=True)
    U = L.T @ V
    if not np.allclose(U.T @ U,np.eye(V.shape[1]),atol=1e-7,rtol=0):
        raise ValueError("Expected K-orthonormal retained modes")
    Q = np.linalg.qr(U,mode='reduced')[0]
    # Project whitened loads directly to avoid subtracting nearly equal energies.
    X = solve_triangular(L,np.vstack((f,B)).T,lower=True)
    residual = np.linalg.norm(X-Q@(Q.T@X),axis=0)
    bounds = cap*residual[0]*residual[1:]
    if not np.isfinite(bounds).all():
        raise ArithmeticError("Non-finite residual bound")
    return bounds
