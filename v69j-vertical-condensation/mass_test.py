"""Project local excitation into range(sqrt(M) T) with rectangular SciPy LSMR."""
from test import HERE, ROOT, MODELS, np, json, os, shutil, sync_playwright, coo_matrix
from scipy.sparse.linalg import lsmr

RUN="""([r,raw,src])=>{
 const a=verticalIntegration69j.prepare(r,raw,src),d=modal69e.prepare(r,a.m);
 const rows=verticalIntegration69j.inventory(r,raw,'1').rows;
 const targets=['beam','column','slab'].map(c=>rows.find(x=>x.cls===c)).filter(Boolean);
 for(const row of targets)row.status='LOCAL_CANDIDATE';
 const systems=verticalSubstructure69j.extract(a,rows).systems;
 const loads=partitionLoads69j(a,src);
 const probes=systems.map(sys=>{
   const {local}=verticalPartition69j.assemble(a,loads,sys);
   return {seed:sys.seed,mass:Array.from(local.mass),bound:verticalMassBound69j(d,local)};
 });
 return JSON.stringify({T:d.T,g:d.fullMassDiagonal,n:d.reducedDofs,probes})
}"""
def check(model,T,g,n,probes):
    g=np.array(g)
    i,j,v=zip(*[(i,j,c) for i,row in enumerate(T) for j,c in row])
    A=coo_matrix((np.sqrt(g[list(i)])*v,(i,j)),shape=(len(g),n)).tocsr()
    assert len(probes)>=2
    for p in probes:
        f=np.zeros_like(g)
        f[2::6]=p['mass'][2::6]
        b=np.divide(f,np.sqrt(g),out=np.zeros_like(f),where=g>0)
        x,code,*_=lsmr(A,b,atol=1e-13,btol=1e-13,maxiter=10000)
        assert code in (1,2,4,5),code
        z=A@x
        bound=p['bound']
        assert bound['designAllowed'] is False and bound['residual']<=1e-8
        err=abs(bound['estimateT']-z@z)/max(1,z@z)
        print(model,p['seed'],bound['estimateT'],err,flush=True)
        assert err<1e-7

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
            check(model,**json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src])))
        browser.close()


if __name__ == '__main__':
    main()
