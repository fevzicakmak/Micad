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
    const v=verticalResponse69j(a,{SDS:1,SD1:.4},48);
    const result=verticalClusters69j(v);
    const expansion=verticalExpansion69j.evaluate(result,10);
    const review=verticalReview69j({rows,expansion,clusters:result,condensation:{systems:[]},
        realDesignAllowed:false,combinationTransferAllowed:false});
    if(review.designAllowed!==false || review.combinationTransferAllowed!==false)
        throw Error('Review lock');
    if(expansion.designAllowed!==false || result.designAllowed!==false) throw Error("Design lock");
    const frames=a.els.filter(e=>e.kind==='frame').map(({id,dofs,Kglobal,axes,element})=>
        ({id,dofs,Kglobal,axes,element}));
    return JSON.stringify({d,g:r.mass.gravity,seed:target.element,frames,result,expansion,review,
        modes:v.basis69j.map(({lambda,reducedVector})=>({lambda,reducedVector}))},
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


def check(d, g, seed, frames, result, expansion, review, modes):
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
    stations = {(x['id'],x['at']):x['values'] for x in result['stations']}
    assert len(stations)==len(keys)==len(result['stations']) and set(stations)==set(keys)
    values = np.asarray([stations[key] for key in keys])
    ends = [x['end'] for x in result['groups']]
    assert ends==sorted(set(ends)) and ends[0]>=1 and ends[-1]==len(modes)==48
    assert values.shape==(len(keys),len(ends),6)
    phi = np.array([m['reducedVector'] for m in modes]).T
    lam = np.array([m['lambda'] for m in modes])
    periods = 2*np.pi/np.sqrt(lam)
    actions = (B @ phi) * ((phi.T @ f)*g*ordinate(periods)/lam)
    history = {}
    for i, end in enumerate(ends):
        expected = cqc(periods[:end], actions[:,:end])
        history[end] = expected
        np.testing.assert_allclose(values[:,i,:].ravel(),expected,rtol=1e-6,atol=1e-8)
    closed = np.flatnonzero(periods[:-1] / periods[1:] > 1.01+1e-12)+1
    assert ends[:-1] == list(closed)
    start, end = min(x for x in closed if x>=10), closed[-1]
    assert expansion['end'] == end
    early = cqc(periods[:start], actions[:,:start])
    expanded = cqc(periods[:end], actions[:,:end])
    raw10 = cqc(periods[:10], actions[:,:10])
    owners = np.repeat([e['element'] for e in frames], 12)
    rows = expansion['rows']
    assert len(rows)==len(set(owners)) and {r['element'] for r in rows}==set(owners)
    for row in rows:
        idx = owners==row['element']
        peak = expanded[idx].reshape(-1,6).max(axis=0)
        change = np.abs(expanded[idx]-early[idx]).reshape(-1,6).max(axis=0)
        np.testing.assert_allclose(row['peak'],peak,rtol=1e-6,atol=1e-8)
        np.testing.assert_allclose(row['change'],change,rtol=1e-6,atol=1e-8)
    members = [m for m in review['members'] if m['metrics']]
    assert len(members)==len(set(owners)) and {m['element'] for m in members}==set(owners)
    cuts = [k for k in closed if k>=start][-4:]
    changes = np.abs(np.diff([history[k] for k in cuts],axis=0))
    ratios = []
    for member in members:
        idx = owners == member['element']
        metrics = member['metrics']
        assert len(metrics)==6
        peaks = expanded[idx].reshape(-1,6).max(axis=0)
        tails = changes[:,idx].reshape(-1,6).max(axis=0)
        for m,peak,tail in zip(metrics,peaks,tails):
            np.testing.assert_allclose([m['peak'],m['tailChange']], [peak,tail],
                                       rtol=1e-6,atol=1e-9)
            if peak>1e-8:
                np.testing.assert_allclose(m['relative'],tail/peak,rtol=1e-6,atol=1e-8)
                ratios.append(tail/peak)
            else:
                assert m['relative'] is None
    print(d['name'], 'members',len(members),'cuts',list(map(int,cuts)),
          'max tail ratio',max(ratios),flush=True)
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
    print(d['name'], 'stations',len(keys),'baseline',start,'end',end,'positive',len(keep),
          'raw10',errors(slice(None),raw10).max(), 'baseline max',errors(slice(None),early).max(),
          'expanded max',errors(slice(None),expanded).max(),
          'expanded last beam',errors(selected,expanded).tolist(),
          'expanded all',errors(slice(None),expanded).tolist(),flush=True)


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
