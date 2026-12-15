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
from scipy.linalg import cholesky, solve_triangular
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
    const result=verticalAdaptive69j(a,d,sys,local);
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

    # Krylov projection in Euclidean coordinates after factoring K=L L.T.
    # No modal eigensolve is needed for the independent reduced response.
    L = cholesky(K.toarray(), lower=True)
    def solve(b, trans='N'):
        return solve_triangular(L, b, lower=True, trans=trans)
    basis = np.empty((n, 32))
    v = solve(f)
    for j in range(32):
        Q = basis[:, :j]
        for _ in range(2):
            v -= Q @ (Q.T @ v)
        basis[:, j] = v / np.linalg.norm(v)
        v = solve(M @ solve(basis[:, j], 'T'))
    V = solve(basis, 'T')
    data = {}
    for hz in [.5, 1, 2]:
        D = (K - (2*np.pi*hz)**2 * M).tocsc()
        try:
            cholesky(D.toarray())
        except np.linalg.LinAlgError:
            data[hz] = None
            continue
        data[hz] = D, recover(splu(D).solve(f))
    selected = None
    previous = False
    steps = result['steps']
    for step, count in zip(steps, [8,16,32]):
        assert selected is None and step['count'] == count
        assert sorted(c['hz'] for c in step['cases']) == [.5, 1, 2]
        W = V[:, :count]
        worst = 0.
        for case in step['cases']:
            hz = case['hz']
            if data[hz] is None:
                assert case['status'] == 'BLOCKED'
                print(d['name'], count, hz, 'indefinite', flush=True)
                worst = np.inf
                continue
            D, direct = data[hz]
            ritz = recover(W @ np.linalg.solve(W.T @ (D @ W), W.T @ f))
            by_id = {p['id']:p for p in case['parts']}
            assert len(case['parts']) == len(by_id) == len(frames)
            def read(key):
                return np.array([by_id[e['id']][key] for e in frames])
            js_direct, js_ritz = read('direct'), read('ritz')
            np.testing.assert_allclose(js_direct, direct, rtol=1e-6, atol=1e-8)
            np.testing.assert_allclose(js_ritz, ritz, rtol=1e-6, atol=1e-8)
            def error(a, b):
                peak = np.maximum(1e-8, np.abs(a).reshape(-1,6).max(axis=0))
                return np.max(np.abs(a-b).reshape(-1,6)/peak)
            ref = error(direct, ritz)
            reported = error(js_direct, js_ritz)
            print(d['name'], count, hz, ref, reported, flush=True)
            assert np.isclose(case['error'], reported, rtol=1e-7, atol=1e-12)
            worst = max(worst, ref)
        if previous and worst <= .01:
            selected = count
        previous = worst <= .01
    if any(v is None for v in data.values()):
        assert len(steps)==1 and result["status"]=="BLOCKED"
        assert result["selectedCount"] is None and not steps[0]["pass"]
        return
    assert result["status"]==("RESPONSE_ONLY" if selected else "UNRESOLVED")
    assert len(steps) == (2 if selected == 16 else 3)
    assert result['selectedCount'] == selected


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
