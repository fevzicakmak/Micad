from test import HERE, os, shutil, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page()
    p.evaluate("""()=>{const m=new Map(); Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    p.set_content((HERE/'index.html').read_text())
    print(p.evaluate("""()=>{
      const d={reducedDofs:2,fullDofs:12,realDesignAllowed:false,dynamicDesignAllowed:false,
        K:[[1,1,4],[2,2,9]],T:Array.from({length:12},(_,i)=>i===2?[[0,1]]:i===8?[[1,1]]:[]),
        translationAxes:Array.from({length:12},(_,i)=>i%6===2?2:-1),
        fullMassDiagonal:Array.from({length:12},(_,i)=>i%6===2?1:0)};
      const e={id:'p',element:'b',kind:'frame',dofs:Array.from({length:12},(_,i)=>i+1),
        axes:[[1,0,0],[0,0,1],[0,-1,0]],Klocal:Array.from({length:12},(_,i)=>
          Array.from({length:12},(_,j)=>i===j?(i===1?4:9):0))};
      const a={r:{rcDesignAllowed:false},els:[e]},sys={seed:'b',parts:['p']},local={mass:d.fullMassDiagonal};
      const modes=[2,8].map((axis,i)=>({lambda:[4,9][i],fullVector:Array.from({length:12},(_,j)=>+(j===axis))}));
      const run=(model=d,ms=modes)=>verticalStations69j(a,model,sys,local,ms);
      const check=v=>{if(!v)throw Error('Uç denetimi')};
      const full=run(),truncated=run(d,modes.slice(0,1));
      check(full.parts[0].direct[1]===-1&&Math.abs(full.parts[0].direct[7]-1)<1e-12);
      check(full.components.every(c=>c.maxDifference<1e-12));
      check(truncated.components[1].normalized===1&&truncated.components[0].normalized===null);
      for(const value of [run({...d,realDesignAllowed:true}),run(d,[]),run({...d,K:[[1,1,1]]}),run(d,[{...modes[0],lambda:0}])])
        check(value.status==='BLOCKED'&&!value.designAllowed);
      return 'Rotated axes, I/J signs, truncation and four invalid cases passed'
    }"""))
    b.close()
