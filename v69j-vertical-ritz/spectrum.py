"""Offline modal census. This does not set a regulatory acceptance threshold."""
from test import HERE, ROOT, MODELS, RUN, os, shutil, json, np, symmetric, sync_playwright
from scipy.linalg import eigh
from scipy.sparse.linalg import spsolve

def census(d,mass,results):
    n=d['reducedDofs']
    K,M=(symmetric(d[key],n) for key in ('K','M'))
    f=np.zeros(n)
    for axis,m,row in zip(d['translationAxes'],mass,d['T'],strict=True):
        if axis==2:
            for j,c in row:
                f[j]+=m*c
    # M may be singular. K is positive definite on the reduced space.
    inv,V=eigh(M.toarray(),K.toarray(),driver='gvd')
    cutoff=np.finfo(float).eps*n*max(inv)
    assert min(inv)>-cutoff
    selected=np.flatnonzero(inv>cutoff)[::-1]
    mu=inv[selected]
    phi=V[:,selected]/np.sqrt(mu)
    hz=1/(2*np.pi*np.sqrt(mu))
    weights=(phi.T@f)**2
    total=sum(weights)
    assert np.isclose(total,results['estimateT'],rtol=1e-6,atol=1e-10)
    assert np.isclose(weights@mu,f@spsolve(K,f),rtol=1e-7,atol=1e-12)
    # Merge nearly coincident roots before reporting a dominant frequency.
    groups=np.split(np.arange(len(hz)),np.flatnonzero(np.diff(hz)>1e-7*hz[:-1])+1)
    bands=[dict(first=int(g[0]+1),last=int(g[-1]+1),Hz=float(hz[g[0]]),
                fraction=float(sum(weights[g])/total)) for g in groups]
    shares={str(k):float(sum(weights[:k])/total) for k in (8,16,32,64,128)}
    return dict(model=d['name'],positive=len(mu),constrainedMassT=total,
                firstModes=shares,dominant=sorted(bands,key=lambda b:-b['fraction'])[:8])

def main():
    rows=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=b.new_page()
        page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE/'index.html').read_text())
        script=RUN.replace('[8,16,32].map(count=>verticalRitz69j(d,local,count))','verticalMassBound69j(d,local)')
        assert script!=RUN
        for model in MODELS:
            obj=json.loads((ROOT/'v68t'/f'raw-{model}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{model}.json').read_text())
            row=census(**json.loads(page.evaluate(script,[obj['r'],obj['raw'],src])))
            print(model,row['firstModes']['32'],row['dominant'][0],flush=True)
            rows.append(row)
        b.close()
    (HERE/'spectrum.json').write_text(json.dumps(rows,indent=2,allow_nan=False))
if __name__=='__main__':
    main()
