from test import HERE, os, shutil, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page()
    p.evaluate("""()=>{const m=new Map(); Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    p.set_content((HERE/'index.html').read_text())
    print(p.evaluate("""()=>{
      const run=verticalRitz69j, check=x=>{if(!x)throw Error('Analitik Ritz kontrolü')};
      const d={realDesignAllowed:false,dynamicDesignAllowed:false,reducedDofs:2,fullDofs:2,
        K:[[1,1,2],[2,2,16]],M:[[1,1,2],[2,2,4]],T:[[[0,1]],[[1,1]]],
        translationAxes:[2,2],fullMassDiagonal:[2,4]};
      const local={mass:[2,4]},result=run(d,local,2);
      check(result.modes.length===2&&!result.designAllowed&&!result.localAdequacyConfirmed);
      const m=result.modes.slice().sort((a,b)=>a.lambda-b.lambda);
      for(let i=0;i<2;i++){
        check(Math.abs(m[i].lambda-[1,4][i])<1e-9);
        check(Math.abs(m[i].effectiveMassT-local.mass[i])<1e-9);
        check(m[i].residual<1e-9);
      }
      const one=run(d,{mass:[2,0]},2);
      check(one.breakdown&&one.modes.length===1&&Math.abs(one.capturedMassT-2)<1e-9);
      const repeated=run({...d,K:[[1,1,2],[2,2,4]]},local,2);
      check(repeated.breakdown&&repeated.modes.length===1);
      const bad=[[d,local,43],[d,local,0],[d,{mass:[3,4]},2],[d,{mass:[0,0]},2],
        [{...d,realDesignAllowed:true},local,2],[{...d,M:[[1,1,1]]},local,2],
        [{...d,K:[[1,1,-1],[2,2,1]]},local,2],[{...d,T:[[[0,NaN]],[[1,1]]]},local,2]];
      for(const a of bad){let blocked=false;try{run(...a)}catch(e){blocked=true}check(blocked)}
      return 'Two modes, isolated direction, repeated eigenvalue and 8 rejections passed'
    }"""))
    b.close()
