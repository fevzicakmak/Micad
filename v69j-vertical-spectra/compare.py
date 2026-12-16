"""Compare exact modal cuts and browser responses on the MASTER fixtures."""
from pathlib import Path
from spectra import assess
import sys
import runpy
import numpy as np
from scipy.linalg import eigh
HERE = Path(__file__).resolve().parent
ref = runpy.run_path(str(HERE.parent/'v69j-vertical-review/test.py'))
cqc = ref['cqc']
CASES = [(1.,.4),(1.5,.15),(.5,1.2)]


def ordinate(T):
    assert np.all((T>0)&(T<=3))
    x = 3*T*sds/sd1
    return sds*np.where(x<.2,.32+2.4*x,np.where(x<=1,.8,.8/x))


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
    for cut in (expansion['baseline'],expansion['end']):
        assert periods[cut-1]/periods[cut]>1.01
        prefix = cqc(periods[:cut],actions[:,:cut])
        tail = cqc(periods[cut:],actions[:,cut:])
        browser = np.array([stations[k][ends.index(cut)] for k in keys]).ravel()
        report = assess(K,M,approx[:,:cut],approx[:,cut],B,f,g,browser,sds=sds,sd1=sd1)
        assert report["spectrum"]["SD1"]==sd1 and report["spectrum"]["SDS"]==sds
        assert not report['designAllowed'] and not report['combinationTransferAllowed']
        eps = 1e-8*(1+abs(full))
        assert np.all(tail<=report['tail']+eps)
        assert np.all(report["tail"]<=report["oldTail"])
        report["oldTotal"] = report["retained"]+report["oldTail"]
        mask = report["oldTail"]>1e-8
        ratio = np.median(report["tail"][mask]/report["oldTail"][mask])
        assert np.all(abs(prefix-report['ritz'])<=report['uncertainty']+eps)
        assert np.all(abs(prefix-browser)<=report['retained']+eps)
        assert np.all(abs(full-browser)<=report['total']+eps)
        def within(key):
            return int(np.sum((browser>1e-8)&(report[key]<=.01*browser)))
        print(sds,sd1,d['name'],cut,len(browser),'median ratio',float(ratio),'old within 1%',within('oldTotal'),
              'total within 1%',within('total'),flush=True)


if __name__=='__main__':
    ref['main'].__globals__['check']=check
    for idx in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(len(CASES))):
        sds,sd1 = CASES[idx]
        key = '{SDS:1,SD1:.4}'
        assert ref['RUN'].count(key)==1
        ref['main'].__globals__['RUN'] = ref['RUN'].replace(key,'{SDS:%s,SD1:%s}'%(sds,sd1))
        ref['main']()
