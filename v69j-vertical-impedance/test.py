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
from scipy.sparse.linalg import spsolve

RUN = """([r,raw,src])=>{
    const api=verticalIntegration69j, a=api.prepare(r,raw,src);
    const rows=api.inventory(r,raw,'1').rows;
    const target=rows.filter(x=>x.cls==='beam').at(-1);
    if(!target) throw Error('Missing beam');
    target.status='LOCAL_CANDIDATE';
    const sys=verticalSubstructure69j.extract(a,rows).systems.find(s=>s.seed===target.element);
    const ids=new Set(sys.nodeIds);
    const dofs=a.m.nodes.filter(n=>ids.has(n.id)).flatMap(n=>n.dofs);
    const d=modal69e.prepare(r,a.m);
    const probes=[0,0.5].map(hz=>verticalImpedance69j.probe(d,dofs,hz));
    return JSON.stringify({d,dofs,probes});
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def check(d, dofs, probes):
    n = d['reducedDofs']
    expected = {i for dof in dofs for i, c in d['T'][dof-1] if c}
    K = symmetric(d['K'], n)
    M = symmetric(d['M'], n)
    assert len(probes) == 2
    for hz, p in zip([0, .5], probes):
        assert p['designAllowed'] is False
        retained = np.array(p['retained'])
        assert len(retained) == len(expected) and set(retained) == expected
        exterior = np.setdiff1d(np.arange(n), retained)
        assert len(exterior) == p['exteriorCount'] > 0
        D = (K - (2*np.pi*hz)**2 * M).tocsc()
        u = np.zeros(n)
        u[retained] = p['u']
        assert np.linalg.norm(u) > 0
        u[exterior] = spsolve(D[exterior][:, exterior], -(D @ u)[exterior])
        force = D @ u
        assert np.isfinite(force).all()
        scale = np.linalg.norm(force[retained], np.inf)
        assert scale > 0
        error = np.linalg.norm(force[retained] - p['reaction'], np.inf) / scale
        residual = np.linalg.norm(force[exterior], np.inf) / scale
        applied = np.zeros(n)
        applied[retained] = p["reaction"]
        recovered = spsolve(D, applied)
        delta = np.linalg.norm(recovered-u, np.inf)/np.linalg.norm(u, np.inf)
        assert delta < 1e-6, delta
        print(d['name'], hz, 'Hz', len(retained), len(exterior), error, residual, delta, flush=True)
        assert max(error, residual) < 1e-7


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
