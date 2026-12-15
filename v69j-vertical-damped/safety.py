from test import HERE, os, shutil, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page()
    p.evaluate("""()=>{const m=new Map(); Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    p.set_content((HERE/'index.html').read_text())
    print(p.evaluate("""()=>{
      const run=(w,alpha,beta,left=100)=>dampedSolve69j([new Map([[0,8]])],[new Map([[0,2]])],[0],[1/Math.sqrt(8)],[2],w,alpha,beta,{left});
      for(const w of [0,1,2,2.01,4]){
        const z=run(w,.08,.02),a=8-2*w*w,b=.32*w;
        if(Math.hypot(z.real[0]-2*a/(a*a+b*b),z.imag[0]+2*b/(a*a+b*b))>1e-10)throw Error('analitik');
      }
      for(const args of [[2,0,0],[2,.08,.02,0]]){
        let failed=false;try{run(...args)}catch(e){failed=true}if(!failed)throw Error('kilit')
      }
      return '5 analytical cases, resonance and work guards passed'
    }"""))
    b.close()
