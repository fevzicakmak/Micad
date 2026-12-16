"""Compare isolated dense and sparse assessment processes on browser inputs."""
from pathlib import Path
import subprocess,sys,tempfile,json
import runpy
import numpy as np
HERE = Path(__file__).resolve().parent
ref = runpy.run_path(str(HERE.parent/'v69j-vertical-review/test.py'))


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
    stations = {(x['id'],x['at']):x['values'] for x in result['stations']}
    ends = [x['end'] for x in result['groups']]
    approx = np.array([m["reducedVector"] for m in modes]).T
    cut = expansion['end']
    browser = np.array([stations[k][ends.index(cut)] for k in keys]).ravel()
    results = {'dense':[], 'sparse':[]}
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'inputs.npz'
        np.savez(path,K=K,M=M,B=B,f=f,g=g,browser=browser,V=approx[:,:cut],guard=approx[:,cut])
        for method in ('dense','sparse','sparse','dense','dense','sparse'):
            output = subprocess.check_output([sys.executable,'-B',str(HERE/'measure.py'),method,str(path)])
            sample = json.loads(output)
            values = np.array(sample.pop('tail'))
            if not results['dense']:
                reference = values
            np.testing.assert_allclose(values,reference,rtol=1e-7,atol=1e-9)
            results[method].append(sample)
    print(json.dumps(dict(model=d['name'],n=n,cut=cut,rows=len(B),runs=results)),flush=True)


if __name__=='__main__':
    ref['main'].__globals__['check']=check
    ref['main']()
