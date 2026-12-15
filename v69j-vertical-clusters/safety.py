from test import HERE, os, shutil, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page()
    p.evaluate("""()=>{const m=new Map(); Object.defineProperty(window,'localStorage',
        {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
    p.set_content((HERE/'index.html').read_text())
    print(p.evaluate("""()=>{
      const check=v=>{if(!v)throw Error('Küme testi')};
      const input=(freq,values)=>{
        const periods=freq.map(x=>1/x);
        const C=periods.map(t=>periods.map(u=>spectrum68uh.rho(t,u)));
        const station=at=>({at,vectors:values.map(x=>Array(6).fill(x)),cqc:Array(6).fill(spectrum68uh.cqc(values,C))});
        return {axis:'Z',profile:{damping:.05},realDesignAllowed:false,
          modal:periods.map(periodS=>({periodS})),records:[{kind:'frame',id:'f',stations:[station('I'),station('J')]}]};
      };
      const a=input([1,1,1.01,2],[2,-2,3,-1]);
      const r=verticalClusters69j(a);
      check(r.groups.length===2&&r.groups[0].end===3&&!r.groups[1].boundaryKnown);
      check(Math.abs(r.stations[0].values[0][0]-3)<1e-10);
      check(!r.designAllowed&&!r.localAdequacyConfirmed);
      const b=verticalClusters69j(input([1,1],[1,-1]));
      check(b.groups.length===1&&b.groups[0].peak[0]<1e-7);
      check(verticalClusters69j(input([1,1.01001],[1,1])).groups.length===2);
      for(const mutate of [v=>v.axis='X',v=>v.realDesignAllowed=true,v=>v.profile.damping=.02,
        v=>v.modal[0].periodS=.2,v=>v.records.push(v.records[0]),
        v=>v.records[0].stations[0].vectors.pop(),v=>v.records[0].stations[0].cqc[0]+=1]){
        const v=structuredClone(a);mutate(v);
        const z=verticalClusters69j(v);check(z.status==='BLOCKED'&&!z.stations.length);
      }
      return 'Grouping, cancellation, boundary, locks and 7 invalid inputs passed';
    }"""))
    b.close()
