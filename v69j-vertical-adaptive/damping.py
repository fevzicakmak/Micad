"""Offline Rayleigh damping benchmark. No design or spectrum output."""
from test import HERE, ROOT, MODELS, RUN, symmetric, np, json, sync_playwright, os, shutil, splu
from scipy.linalg import eigh

def compare(d,mass,frames,**unused):
    n=d['reducedDofs']
    K,M=(symmetric(d[k],n) for k in ('K','M'))
    T=np.zeros((d['fullDofs'],n))
    for i,row in enumerate(d['T']):
        for j,c in row:
            T[i,j]=c
    f=T.T@np.where(np.asarray(d['translationAxes'])==2,mass,0.)
    B=[]
    for e in frames:
        axes=np.kron(np.eye(4),e['axes'])
        axes[:6]*=-1
        B.append(axes@e['Kglobal']@T[np.array(e['dofs'])-1])
    B=np.vstack(B)
    inv,V=eigh(M.toarray(),K.toarray())
    tol=np.finfo(float).eps*n*max(inv)
    assert min(inv)>-tol
    keep=np.flatnonzero(inv>tol)[::-1]
    mu=inv[keep]
    V=V[:,keep]
    omega=1/np.sqrt(mu)
    gamma=(V.T@f)/np.sqrt(mu)
    # Equal damping at first and highest-participation frequency.
    first=omega[0]
    dominant=omega[np.argmax(gamma**2)]
    rows=[]
    for ratio in (.02,.05):
        beta=2*ratio/(first+dominant)
        alpha=beta*first*dominant
        C=alpha*M+beta*K
        for w in (first,.99*dominant,dominant,1.01*dominant):
            D=(K-w**2*M+1j*w*C).tocsc()
            u=splu(D).solve(f)
            residual=np.linalg.norm(D@u-f)/np.linalg.norm(f)
            factors=(V.T@f)/(1-mu*w*w+1j*w*(alpha*mu+beta))
            exact=B@u
            scale=np.maximum(1e-8,abs(exact.reshape(-1,6)).max(axis=0))
            def error(count):
                delta=B@(V[:,:count]@factors[:count])-exact
                return float(np.max(abs(delta.reshape(-1,6))/scale))
            full=error(len(mu))
            assert max(full,residual)<1e-6,(d['name'],full,residual)
            rows.append(dict(model=d['name'],ratio=ratio,hz=w/(2*np.pi),alpha=alpha,beta=beta,
                             fullError=full,residual=residual,designAllowed=False))
    return rows

if __name__=='__main__':
    output=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=b.new_page()
        page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE/'index.html').read_text())
        for model in MODELS:
            obj=json.loads((ROOT/'v68t'/f'raw-{model}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{model}.json').read_text())
            output.extend(compare(**json.loads(page.evaluate(RUN,[obj['r'],obj['raw'],src]))))
            print(model,len(output),flush=True)
        b.close()
    (HERE/'damping.json').write_text(json.dumps(output,indent=2,allow_nan=False))
