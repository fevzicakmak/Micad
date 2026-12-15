"""Closed form series springs with a moving junction and a retained mass."""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page()
    page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    page.set_content((Path(__file__).parent / 'index.html').read_text())
    print(page.evaluate("""()=>{
      const probe=verticalImpedance69j.probe;
      let count=0, blocked=0;
      function check(ok){if(!ok)throw Error('Analitik karşılaştırma')}
      function reject(fn){let caught=false;try{fn()}catch(e){caught=true}check(caught);blocked++}
      for(const [k,h,m] of [[3,7,2],[1000,5,4],[8,8,1]]){
        const d={realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,
          K:[[1,1,k],[1,2,-k],[2,2,k+h]],M:[[1,1,1],[2,2,m]],
          reducedDofs:2,fullDofs:2,T:[[[0,1]],[[1,1]]],translationAxes:[2,2]};
        for(const w of [0,0.4,1])for(const x of [1,-2,0.003]){
          const p=probe(d,[1],w/(2*Math.PI),[x]);
          const corr=-k*k*x/(k+h-w*w*m);
          check(Math.abs(p.reaction[0]-((k-w*w)*x+corr))<1e-9);
          check(Math.abs(p.correction[0]-corr)<1e-9);
          check(!p.designAllowed&&!p.impedanceConfirmed&&p.status==='CONDENSED');
          count++;
        }
        reject(()=>probe(d,[1],Math.sqrt((k+h)/m)/(2*Math.PI)));
        reject(()=>probe(d,[1],100));
        reject(()=>probe(d,[1,1],0));
        reject(()=>probe(d,[0],0));
        reject(()=>probe(d,[1],NaN));
        reject(()=>probe({...d,realDesignAllowed:true},[1],0));
        check(probe(d,[1,2],0).status==='NO_EXTERIOR');
      }
      return {count,blocked}
    }"""))
    b.close()
