"""Closed-form static and harmonic checks on the positive-definite branch."""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright

p = Path(__file__).resolve().parent
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'), args=['--no-sandbox'])
    page = b.new_page()
    page.evaluate("()=>{Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{}}})}")
    page.set_content((p/'index.html').read_text())
    print(page.evaluate("""()=>{
      const d={fullDofs:2,reducedDofs:2,T:[[[0,1]],[[1,1]]],fullMassDiagonal:[2,1],
        translationAxes:[2,2],K:[[1,1,8],[1,2,-2],[2,2,5]],M:[[1,1,2],[2,2,1]],
        realDesignAllowed:false,dynamicDesignAllowed:false};
      const solve=(w,a=d)=>directAdaptive69j(a,{mass:[1,0]},w/(2*Math.PI));
      function check(ok){if(!ok)throw Error('Analitik doğrulama')}
      function reject(fn){try{fn()}catch(e){return}throw Error('Beklenen ret yok')}
      for(const w of [0,0.1,1,1.5]){
        const {x,residual}=solve(w),a=8-2*w*w,b=5-w*w,det=a*b-4;
        check(x instanceof Float64Array&&Math.abs(x[0]-b/det)<1e-11&&
          Math.abs(x[1]-2/det)<1e-11&&residual<1e-11);
      }
      // det = 2 (w²-3)(w²-6). First resonance has positive diagonal entries.
      for(const w of [Math.sqrt(3),Math.sqrt(3-1e-11),1.9,3,-1,NaN,Infinity])reject(()=>solve(w));
      reject(()=>solve(1,{...d,M:[[1,1,3],[2,2,1]]}));
      const tied={...d,reducedDofs:1,T:[[[0,1]],[[0,-2]]],M:[[1,1,6]],K:[[1,1,36]]};
      check(Math.abs(solve(1,tied).x[0]-1/30)<1e-12);
      return '4 harmonic/static, 1 constrained, 8 rejection checks passed';
    }"""))
    b.close()
