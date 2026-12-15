"""Independent sparse global Z CQC checks for six synthetic 3D models."""
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MODELS = ['R1', 'L1', 'R5', 'W2-equal', 'W2-centered', 'W2-offset']
os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from scipy.linalg import eigh
from scipy.sparse import coo_matrix, diags


RUN = """([r,raw,src])=>{
    const api=verticalIntegration69j, a=api.prepare(r,raw,src);
    const rows=api.inventory(r,raw,'1').rows;
    const target=rows.filter(x=>x.cls==='beam').at(-1);
    if(!target) throw Error('Missing beam');
    const d=modal69e.prepare(r,a.m);
    const frames=a.els.filter(e=>e.kind==='frame').map(({id,dofs,Kglobal,axes,element})=>
        ({id,dofs,Kglobal,axes,element}));
    return JSON.stringify({d,g:r.mass.gravity,seed:target.element,frames},
        (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def cqc(periods, actions):
    ratio = np.minimum.outer(periods,periods)/np.maximum.outer(periods,periods)
    z = .05
    rho = 8*z*z*(1+ratio)*ratio**1.5 / ((1-ratio**2)**2+4*z*z*ratio*(1+ratio)**2)
    return np.sqrt(np.maximum(0, np.sum(actions*(actions @ rho), axis=1)))


def ordinate(periods):
    assert np.all((periods > 0) & (periods <= 3))
    return np.interp(periods, [0,.4/15,.4/3], [.32,.8,.8]) * np.minimum(1,.4/3/periods)


def check(d, g, seed, frames):
    n = d['reducedDofs']
    K, M = (symmetric(d[key], n) for key in ('K', 'M'))
    T = np.zeros((d['fullDofs'], n))
    for i, row in enumerate(d['T']):
        for j, coef in row:
            T[i, j] = coef
    f = T.T @ np.where(np.array(d['translationAxes']) == 2, d['fullMassDiagonal'], 0.)
    operators, keys, selected = [], [], []
    for frame in frames:
        ids = np.array(frame['dofs']) - 1
        rotation = np.kron(np.eye(4), frame['axes'])
        rotation[:6] *= -1
        operators.append(rotation @ frame['Kglobal'] @ T[ids])
        keys.extend((frame['id'], end) for end in ['I','J'])
        selected.extend([frame['element']==seed]*12)
    B = np.vstack(operators)
    # K-normalized modes contribute v(v.T f) before spectrum scaling.
    mu, V = eigh(M.toarray(), K.toarray())
    tol = np.finfo(float).eps*n*mu[-1]
    assert mu[0] >= -tol
    keep = np.flatnonzero(mu>tol)[::-1]
    periods = 2*np.pi*np.sqrt(mu[keep])
    V = V[:,keep]
    full = cqc(periods, (B @ V) * ((V.T @ f)*g*ordinate(periods)))
    assert np.isfinite(full).all() and any(selected)
    def errors(mask, value):
        scale = np.maximum(1e-8, full[mask].reshape(-1,6).max(axis=0))
        return np.abs(full[mask]-value[mask]).reshape(-1,6).max(axis=0)/scale

    A=(B@V)*((V.T@f)*g*ordinate(periods))
    r=np.minimum.outer(periods,periods)/np.maximum.outer(periods,periods)
    C=.02*(1+r)*r**1.5/((1-r*r)**2+.01*r*(1+r)**2)
    # Each off-diagonal term enters once, doubled at its later index.
    total=np.cumsum(A*(A@(2*np.triu(C,1)+np.eye(len(r)))),axis=1)
    curve=np.sqrt(np.maximum(0,total))
    np.testing.assert_allclose(curve[:,-1],full,rtol=1e-7,atol=1e-8)
    ends=np.r_[np.flatnonzero(periods[:-1]/periods[1:]>1.01+1e-12)+1,len(periods)]
    E=np.array([errors(slice(None),curve[:,i-1]) for i in ends])
    worst=E.max(axis=1)
    stable=np.maximum.accumulate(worst[::-1])[::-1]
    target=int(ends[np.flatnonzero(stable<=.01)[0]])
    i=np.searchsorted(ends,42)-1
    print(d["name"],int(ends[i]),worst[i],target,flush=True)
    return dict(model=d["name"],designAllowed=False,stable1pct=target,
        components=["N","Vy","Vz","T","My","Mz"],cuts=ends.tolist(),errors=E.tolist())
def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((ROOT / 'v69j-vertical-expand/index.html').read_text())
        results=[]
        for model in MODELS:
            obj = json.loads((ROOT / 'v68t' / f'raw-{model}.json').read_text())
            src = json.loads((ROOT / 'v68tc' / f'load-{model}.json').read_text())
            results.append(check(**json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src]))))
        browser.close()
        (HERE/'results.json').write_text(json.dumps(results,indent=2,allow_nan=False))


if __name__ == '__main__':
    main()
