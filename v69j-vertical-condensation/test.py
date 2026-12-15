"""Independent sparse dynamic condensation checks for six synthetic 3D models."""
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MODELS = ['R1', 'L1', 'R5', 'W2-equal', 'W2-centered', 'W2-offset']
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu

RUN = """([r,raw,src])=>{
    const api=verticalIntegration69j, a=api.prepare(r,raw,src);
    const rows=api.inventory(r,raw,'1').rows;
    const target=rows.filter(x=>x.cls==='beam').at(-1);
    if(!target) throw Error('Missing beam');
    target.status='LOCAL_CANDIDATE';
    const sub=verticalSubstructure69j.extract(a,rows);
    const sys=sub.systems.find(s=>s.seed===target.element);
    const ids=new Set(sys.nodeIds);
    const dofs=a.m.nodes.filter(n=>ids.has(n.id)).flatMap(n=>n.dofs);
    const d=modal69e.prepare(r,a.m);
    const result=verticalCondensation69j.run(a,src,sub);
    if(result.designAllowed!==false) throw Error('Design lock');
    if(!result.systems.length) throw Error(result.reason);
    const {retained,cases}=result.systems.find(s=>s.seed===target.element);
    return JSON.stringify({d,dofs,retained,cases,loads:[Array.from(a.m.F.G),Array.from(a.m.F.Q)]},
        (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def relative(observed, expected):
    assert observed.shape == expected.shape
    scale = np.max(np.abs(expected), axis=0)
    assert np.all(scale > 0)
    return np.max(np.max(np.abs(observed - expected), axis=0) / scale)


def check(d, dofs, retained, cases, loads):
    n = d['reducedDofs']
    expected = {i for dof in dofs for i, c in d['T'][dof-1] if c}
    assert len(retained) == len(expected) and set(retained) == expected
    r = np.array(retained)
    x = np.setdiff1d(np.arange(n), r)
    assert len(x) > 0
    K, M = (symmetric(d[key], n) for key in ('K', 'M'))
    F = np.zeros((n, 2))
    for row, load in zip(d['T'], np.array(loads).T, strict=True):
        for i, coef in row:
            F[i] += coef * load
    assert sorted(p['hz'] for p in cases) == [0, .5]
    for p in cases:
        assert p['status'] == 'CHECKED'
        hz = p['hz']
        D = (K - (2*np.pi*hz)**2 * M).tocsc()
        outer = splu(D[x][:, x])
        cross = D[x][:, r].toarray()
        influence = outer.solve(cross)
        fixed = outer.solve(F[x])
        schur = D[r][:, r].toarray() - cross.T @ influence
        condensed = F[r] - cross.T @ fixed
        action = np.add(p['localAction'], p['externalAction'])
        actual = np.column_stack([np.add(p['local'+key], p['external'+key])
                                  for key in ('G', 'Q')])
        force_error = relative(action, schur @ p['u'])
        load_error = relative(actual, condensed)
        # Recover both full displacement vectors using the application's loads.
        u = np.empty_like(F)
        u[r] = np.linalg.solve(schur, actual)
        u[x] = fixed - influence @ u[r]
        delta = relative(u, splu(D).solve(F))
        residual = relative(D @ u, F)
        print(d['name'], hz, 'Hz', force_error, load_error, delta, residual, flush=True)
        assert max(force_error, load_error) < 1e-7
        assert max(delta, residual) < 1e-6


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE / 'index.html').read_text())
        for model in MODELS:
            obj = json.loads((ROOT / 'v68t' / f'raw-{model}.json').read_text())
            src = json.loads((ROOT / 'v68tc' / f'load-{model}.json').read_text())
            check(**json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src])))
        browser.close()


if __name__ == '__main__':
    main()
