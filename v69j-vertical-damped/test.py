"""Independent sparse frame-end recovery checks for six synthetic 3D models."""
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
    const d=modal69e.prepare(r,a.m);
    const {local}=verticalPartition69j.assemble(a,partitionLoads69j(a,src),sys);
    const result=verticalDamped69j(a,d,sys,local);
    if(result.designAllowed!==false) throw Error("Design lock");
    const frames=a.els.filter(e=>e.element===sys.seed).map(({id,dofs,Kglobal,axes})=>
        ({id,dofs,Kglobal,axes}));
    return JSON.stringify({d,mass:Array.from(local.mass),frames,result},
        (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def check(d, mass, frames, result):
    n = d['reducedDofs']
    K, M = (symmetric(d[key], n) for key in ('K', 'M'))
    T = np.zeros((d['fullDofs'], n))
    for i, row in enumerate(d['T']):
        for j, coef in row:
            T[i, j] = coef
    f = T.T @ np.where(np.array(d['translationAxes']) == 2, mass, 0.)
    assert frames
    def recover(u):
        displacements = T @ u
        forces = []
        for frame in frames:
            ids = np.array(frame['dofs']) - 1
            global_force = np.asarray(frame['Kglobal']) @ displacements[ids]
            local = global_force.reshape(4, 3) @ np.asarray(frame['axes']).T
            local[:2] *= -1
            forces.append(local.ravel())
        return np.array(forces)

    cases = result['cases']
    assert sorted(x['ratio'] for x in cases) == [.02]*4 + [.05]*4, result.get('reason')
    for ratio in [.02, .05]:
        group = [c for c in cases if c['ratio'] == ratio]
        w = np.array([c['hz'] for c in group])*2*np.pi
        first, peak = w[0], w[2]
        np.testing.assert_allclose(w, [first, .99*peak, peak, 1.01*peak])
        for c in group:
            for anchor in [first, peak]:
                np.testing.assert_allclose((c['alpha']/anchor + c['beta']*anchor)/2, ratio)
    errors = []
    unresolved = 0
    for case in cases:
        w = 2*np.pi*case['hz']
        a, b = case['alpha'], case['beta']
        assert w > 0 and a >= 0 and b >= 0 and np.isfinite([w, a, b]).all()
        D = ((1+1j*w*b)*K + (-w*w+1j*w*a)*M).tocsc()
        u = splu(D).solve(f.astype(complex))
        direct = recover(u)
        assert np.isfinite(direct).all()
        status = case['status']
        assert status in ('CHECKED', 'UNRESOLVED')
        checked = status == 'CHECKED'
        unresolved += int(not checked)
        parts = case.get('parts') or []
        diff = None
        if checked or parts:
            by_id = {p['id']:p for p in parts}
            assert len(parts) == len(by_id) == len(frames)
            actual = np.array([np.array(by_id[e['id']]['real']) +
                               1j*np.array(by_id[e['id']]['imag']) for e in frames])
            assert actual.shape == direct.shape and np.isfinite(actual).all()
            peak = np.maximum(1e-8, np.abs(direct).reshape(-1, 6).max(axis=0))
            diff = np.max(np.abs(actual-direct).reshape(-1, 6) / peak)
            if checked and not np.allclose(actual, direct, rtol=1e-6, atol=1e-8):
                errors.append((case['ratio'], case['hz'], diff))
        print(d['name'], case['ratio'], case['hz'], status, 'residual', case.get('residual'),
              'force error', diff, 'peak', np.abs(direct).max(), flush=True)
    return unresolved, errors


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE / 'index.html').read_text())
        total = 0
        failures = {}
        for model in MODELS:
            obj = json.loads((ROOT / 'v68t' / f'raw-{model}.json').read_text())
            src = json.loads((ROOT / 'v68tc' / f'load-{model}.json').read_text())
            unresolved, errors = check(**json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src])))
            total += unresolved
            if errors:
                failures[model] = errors
        browser.close()
        print('UNRESOLVED', total, 'of', len(MODELS)*8, 'CHECKED errors', failures)
        assert not failures and total == 0


if __name__ == '__main__':
    main()
