from test import HERE, os, shutil, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page()
    p.evaluate("""()=>{const m=new Map(); Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    p.set_content((HERE/'index.html').read_text())
    print(p.evaluate("""()=>{
      const matrix=(a,b,c)=>[new Map([[0,a],[1,b]]),new Map([[0,b],[1,c]])];
      const local={K:matrix(4,0,0),M:matrix(2,0,0),G:[-2,0],Q:[1,0]};
      const external={K:matrix(3,-3,7),M:matrix(0,0,1),G:[-1,-7],Q:[0,2]};
      const check=v=>{if(!v)throw Error('Two DOF check')};
      const probe=(w,u,r=[0])=>verticalCondensation69j.probe({local,external},r,u,w/(2*Math.PI));
      for(const w of [0,1,2])for(const u of [-1,0.01,2]){
        const v=probe(w,[u]),a=7-w*w;
        check(!v.designAllowed&&!v.localAdequacyConfirmed);
        check(Math.abs(v.externalAction[0]-(3-9/a)*u)<1e-10);
        check(Math.abs(v.localAction[0]-(4-2*w*w)*u)<1e-10);
        check(Math.abs(v.externalG[0]+1+21/a)<1e-10);
        check(Math.abs(v.externalQ[0]-6/a)<1e-10);
        check(v.localG[0]===-2&&v.localQ[0]===1);
      }
      for(const args of [[Math.sqrt(7),[1]],[4,[1]],[-1,[1]],[NaN,[1]],[0,[0]],[0,[1,1],[0,0]],[0,[1,1],[0,1]]]){
        let blocked=false;try{probe(...args)}catch(e){blocked=true}check(blocked)
      }
      return '9 analytical cases and 7 rejections passed'
    }"""))
    b.close()
