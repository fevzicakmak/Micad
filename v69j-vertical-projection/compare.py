"""Compare exact modal cuts and browser responses on the MASTER fixtures."""
from pathlib import Path
import sys
from projection import estimate,audit
import runpy
import numpy as np
from scipy.linalg import eigh
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/"v69j-vertical-bound"))
from bound import estimate as old

HERE = Path(__file__).resolve().parent
ref = runpy.run_path(str(HERE.parent/'v69j-vertical-review/test.py'))
cqc, ordinate = ref['cqc'], ref['ordinate']


def check(d,g,frames,expansion,result,modes,**kwargs):
    n = d['reducedDofs']
    K,M = (ref['symmetric'](d[k],n).toarray() for k in ('K','M'))
    T = np.zeros((d['fullDofs'],n))
    for i,row in enumerate(d['T']):
        for j,v in row:
            T[i,j] = v
    f = T.T @ np.where(np.array(d['translationAxes'])==2,d['fullMassDiagonal'],0.)
    rows,keys = [],[]
    for frame in frames:
        R = np.kron(np.eye(4),frame['axes'])
        R[:6] *= -1
        rows.append(R @ frame['Kglobal'] @ T[np.array(frame['dofs'])-1])
        keys.extend((frame['id'],at) for at in ('I','J'))
    B = np.vstack(rows)
    mu,V = eigh(M,K)
    tol = np.finfo(float).eps*n*mu[-1]
    assert mu[0]>=-tol
    keep = np.flatnonzero(mu>tol)[::-1]
    V = V[:,keep]
    periods = 2*np.pi*np.sqrt(mu[keep])
    actions = (B@V)*((V.T@f)*g*ordinate(periods))
    full = cqc(periods,actions)
    stations = {(x['id'],x['at']):x['values'] for x in result['stations']}
    ends = [x['end'] for x in result['groups']]
    approx = np.array([m["reducedVector"] for m in modes]).T
    previous = None
    for cut in (expansion['baseline'],expansion['end']):
        assert periods[cut-1]/periods[cut]>1.01
        original = old(K,B,f,V[:,:cut],.8*g)
        bound = estimate(K,M,B,f,V[:,:cut],.8*g,rank=len(keep))
        leakage,limit = audit(K,M,approx[:,:cut],V[:,:cut],mu[keep[cut]])
        assert leakage<=limit+1e-8
        assert np.all(bound<=original+1e-8*(1+original))
        if previous is not None:
            assert np.all(bound<=previous+1e-9)
        previous = bound
        prefix = cqc(periods[:cut],actions[:,:cut])
        tail = cqc(periods[cut:],actions[:,cut:])
        browser = np.array([stations[k][ends.index(cut)] for k in keys]).ravel()
        delta = abs(full-prefix)
        eps = 1e-8+1e-8*abs(full)
        assert np.all(delta<=tail+eps) and np.all(tail<=bound+eps)
        assert np.all(abs(full-browser)<=bound+abs(browser-prefix)+eps)
        error = abs(browser-prefix)
        combined = bound+error
        print(d['name'],cut,len(bound),'leakage',leakage,'limit',limit,
              'median ratio',float(np.median(bound[original>1e-8]/original[original>1e-8])),
              'max prefix discrepancy by component',
              (error.reshape(-1,6).max(axis=0)/np.maximum(1e-8,prefix.reshape(-1,6).max(axis=0))).tolist(),
              'within 1%',int(np.sum((browser>1e-8)&(combined<=.01*browser))),flush=True)


if __name__=='__main__':
    ref['main'].__globals__['check']=check
    ref['main']()
