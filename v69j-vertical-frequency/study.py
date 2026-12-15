"""Offline sensitivity study. Undamped harmonic excitation, no design output."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'v69j-vertical-stations'))
from test import MODELS, ROOT, HERE, RUN, symmetric, sync_playwright, np, json, eigh, splu, shutil, os

def sweep(d,mass,frames,**unused):
    n=d['reducedDofs']
    K,M=(symmetric(d[key],n) for key in ('K','M'))
    T=np.zeros((d['fullDofs'],n))
    for i,row in enumerate(d['T']):
        for j,c in row:
            T[i,j]=c
    f=T.T@np.where(np.array(d['translationAxes'])==2,mass,0.)
    rows=[]
    for frame in frames:
        axes=np.kron(np.eye(4),np.array(frame['axes']))
        axes[:6]*=-1
        rows.append(axes@frame['Kglobal']@T[np.array(frame['dofs'])-1])
    B=np.vstack(rows)
    mu,V=eigh(M.toarray(),K.toarray())
    mask=mu>np.finfo(float).eps*n*mu[-1]
    mu,V=mu[mask][::-1],V[:,mask][:,::-1]
    hz=1/(2*np.pi*np.sqrt(mu))
    # Never split a cluster of close frequencies.
    ends=np.r_[np.flatnonzero(np.diff(hz)>1e-7*hz[:-1])+1,len(hz)]
    static=B@splu(K).solve(f)
    modal=(B@V)*(V.T@f)
    np.testing.assert_allclose(modal.sum(axis=1),static,rtol=1e-6,atol=1e-8)
    records=[]
    for frequency in (0.5,1.0,2.0):
        shift=(2*np.pi*frequency)**2
        denom=1-shift*mu
        if np.min(abs(denom))<1e-6:
            raise ValueError('near resonance')
        direct=B@splu((K-shift*M).tocsc()).solve(f)
        scale=np.maximum(1e-8,np.abs(direct.reshape(-1,6)).max(axis=0))
        def err(F):
            return np.abs((F-direct[:,None]).reshape(-1,6,len(ends))).max(axis=0)/scale[:,None]
        truncated=np.cumsum(modal/denom,axis=1)[:,ends-1]
        # Static residual is a numerical experiment, not a seismic combination.
        corrected=truncated+(static[:,None]-np.cumsum(modal,axis=1)[:,ends-1])
        raw,adjusted=err(truncated),err(corrected)
        assert np.isfinite(raw).all() and np.isfinite(adjusted).all()
        np.testing.assert_allclose(truncated[:,-1],direct,rtol=1e-6,atol=1e-8)
        row=dict(model=d['name'],hz=frequency,full_modes=len(mu),full_error=float(raw[:,-1].max()),designAllowed=False)
        for label,A in [('raw',raw),('experiment',adjusted)]:
            peak=A.max(axis=0)
            stable=np.maximum.accumulate(peak[::-1])[::-1]
            row[label]=dict(first_stable_1pct=int(ends[np.flatnonzero(stable<=.01)[0]]),
                peaks={str(int(ends[j])):float(peak[j]) for j in np.searchsorted(ends,[10,32,64,128])})
        records.append(row)
    return records

def main():
    results=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=b.new_page()
        page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE/'index.html').read_text())
        for model in MODELS:
            obj=json.loads((ROOT/'v68t'/f'raw-{model}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{model}.json').read_text())
            results.extend(sweep(**json.loads(page.evaluate(RUN,[obj['r'],obj['raw'],src]))))
            print(model,results[-1],flush=True)
        b.close()
    assert len(results)==18
    Path(__file__).with_name('results.json').write_text(json.dumps(results,indent=2,allow_nan=False))
if __name__=='__main__':
    main()
