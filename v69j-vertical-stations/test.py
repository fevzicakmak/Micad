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
from scipy.linalg import eigh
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
    const modes=sparse68tnSolve(d,10).modes;
    const result=verticalStations69j(a,d,sys,local,modes);
    if(result.designAllowed!==false) throw Error("Design lock");
    const frames=a.els.filter(e=>e.element===sys.seed).map(({id,dofs,Kglobal,axes})=>
        ({id,dofs,Kglobal,axes}));
    return JSON.stringify({d,mass:Array.from(local.mass),frames,parts:result.parts,
        modes:modes.map(({lambda,reducedVector})=>({lambda,reducedVector}))},
        (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def check(d, mass, frames, parts, modes):
    n = d['reducedDofs']
    K, M = (symmetric(d[key], n) for key in ('K', 'M'))
    T = np.zeros((d['fullDofs'], n))
    for i, row in enumerate(d['T']):
        for j, coef in row:
            T[i, j] = coef
    f = T.T @ np.where(np.array(d['translationAxes']) == 2, mass, 0.)
    assert len(frames) == len(parts) > 0 and len(modes) == 10
    by_id = {p['id']: p for p in parts}
    assert set(by_id) == {e['id'] for e in frames}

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

    direct = recover(splu(K).solve(f))
    phi = np.array([m['reducedVector'] for m in modes]).T
    lam = np.array([m['lambda'] for m in modes])
    modal = recover(phi @ ((phi.T @ f) / lam))
    for key, ref in [('direct', direct), ('modal', modal)]:
        actual = np.array([by_id[e['id']][key] for e in frames])
        np.testing.assert_allclose(actual, ref, rtol=1e-6, atol=1e-8)

    # M can be singular. Solve M v = mu K v, with K-normalized eigenvectors:
    # static contribution v (v.T f) for each strictly positive mu = 1/lambda.
    mu, vectors = eigh(M.toarray(), K.toarray())
    cutoff = np.finfo(float).eps * n * mu[-1]
    assert mu[0] >= -cutoff
    V = vectors[:, mu > cutoff][:, ::-1]
    assert V.shape[1] >= 128
    amplitudes = V.T @ f
    scale = np.maximum(1e-8, np.abs(direct).reshape(-1, 6).max(axis=0))

    def errors(forces):
        return np.abs(forces - direct).reshape(-1, 6).max(axis=0) / scale

    print(d['name'], 'JS 10', errors(modal).tolist(), flush=True)
    for count in [8, 16, 32, 64, 128, V.shape[1]]:
        result = recover(V[:, :count] @ amplitudes[:count])
        print(d['name'], count, errors(result).tolist(), flush=True)
        assert np.isfinite(result).all()
    np.testing.assert_allclose(result, direct, rtol=1e-6, atol=1e-8)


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
