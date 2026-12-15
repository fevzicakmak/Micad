"""Independent sparse local Ritz compliance checks for six synthetic 3D models."""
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
    const d=modal69e.prepare(r,a.m);
    const {local}=verticalPartition69j.assemble(a,partitionLoads69j(a,src),sys);
    const results=[8,16,32].map(count=>verticalRitz69j(d,local,count));
    return JSON.stringify({d,mass:Array.from(local.mass),results},
        (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""


def symmetric(triples, n):
    i, j, x = np.asarray(triples).T
    upper = coo_matrix((x, (i.astype(int)-1, j.astype(int)-1)), shape=(n, n)).tocsc()
    return upper + upper.T - diags(upper.diagonal())


def check(d, mass, results):
    n = d['reducedDofs']
    K, M = (symmetric(d[key], n) for key in ('K', 'M'))
    # Unit acceleration restricted to the local members. Apply MPCs after loading.
    force = np.zeros(n)
    weight = 0.
    for row, axis, value in zip(d['T'], d['translationAxes'], mass, strict=True):
        if axis == 2:
            weight += value
            for j, coef in row:
                force[j] += coef * value
    assert weight > 0
    frequencies = [0., .5]
    shifts = (2*np.pi*np.array(frequencies))**2
    exact = np.array([force @ splu((K - shift*M).tocsc()).solve(force)
                      for shift in shifts])
    assert np.isfinite(exact).all() and np.all(exact != 0)
    # Reverse the eigenproblem to avoid artificial masses at rotational DOFs.
    from scipy.linalg import eigvalsh
    inv = eigvalsh(M.toarray(), K.toarray())
    periods_all = 2*np.pi*np.sqrt(inv[inv>0])
    previous = 0.
    for count, result in zip((8, 16, 32), results, strict=True):
        assert result['designAllowed'] is False
        modes = result['modes']
        assert 0 < len(modes) <= count
        periods = np.array([m['periodS'] for m in modes])
        gamma = np.array([m['gamma'] for m in modes])
        residuals = np.array([m['residual'] for m in modes])
        assert np.all(periods > 0) and np.all(np.isfinite(periods))
        assert np.all(residuals >= 0) and np.all(np.isfinite(residuals))
        captured = gamma @ gamma
        assert np.isclose(captured, result['capturedMassT'], rtol=1e-8)
        assert previous - 1e-7*weight <= captured <= weight*(1+1e-7)
        previous = captured
        eigenvalues = (2*np.pi / periods)**2
        compliance = np.array([np.sum(gamma**2 / (eigenvalues - shift))
                               for shift in shifts])
        errors = np.abs(compliance/exact - 1)
        valid = periods[residuals<1e-6]
        nearest = max((min(abs(periods_all/t-1)) for t in valid),default=0.)
        assert nearest < 1e-5
        resolved = sum(gamma[residuals<1e-6]**2)/weight
        print(d['name'], 'requested', count, 'returned', len(modes),
              'mass fraction', captured/weight, 'max residual', residuals.max(),
              'residuals > 1e-6', np.count_nonzero(residuals > 1e-6),
              'static / 0.5 Hz relative errors', *errors, "resolved fraction", resolved, "nearest period error", nearest, flush=True)
        # Only the two scalar compliance checks are acceptance tests. Vector
        # residuals are separately reported, never evidence of code adequacy.
        assert errors[0] < 1e-7 and errors[1] < 1e-5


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
