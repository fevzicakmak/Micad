from test import HERE, ROOT, json, sync_playwright, os, shutil

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page()
    page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    page.set_content((HERE/'index.html').read_text())
    obj=json.loads((ROOT/'v68t/raw-R1.json').read_text())
    src=json.loads((ROOT/'v68tc/load-R1.json').read_text())
    print(page.evaluate("""([r,raw,src])=>{
      const api=verticalIntegration69j,a=api.prepare(r,raw,src);
      const rows=api.inventory(r,raw,'1').rows;
      rows.find(x=>x.cls==='beam').status='LOCAL_CANDIDATE';
      const sub=verticalSubstructure69j.extract(a,rows);
      const run=(a,s)=>verticalPartition69j.run(a,src,s);
      if(run(a,sub).status!=='CHECKED') throw Error('Baseline');
      const faults=[
        x=>x.m.upper[0][2]*=2,
        x=>x.m.mass.diagonal[0]+=1,
        x=>x.m.F.G[0]+=1,
        x=>x.m.F.Q[0]+=1,
        x=>x.r.horizontal[0].element='missing',
        x=>x.r.realDesignAllowed=true,
        (_,s)=>s.systems[0].parts.pop()
      ];
      for(const fault of faults){
        const x=structuredClone(a),s=structuredClone(sub);
        fault(x,s);
        const v=run(x,s);
        if(v.status!=='BLOCKED'||v.systems.length||v.designAllowed!==false)throw Error(String(fault));
      }
      return faults.length+' invalid partitions rejected';
    }""",[obj['r'],obj['raw'],src]))
    b.close()
