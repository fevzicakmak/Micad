"""Collect centered response diagnostics from the archived MiniCad engine."""
from pathlib import Path
import json,os,shutil,sys
from matching import fingerprint,digest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
RUN = """([r,raw,src,input])=>{
 const a=verticalIntegration69j.prepare(r,raw,src);
 const out={};
 for(const axis of ['X','Y','Z']){
   const v=axis==='Z'?verticalResponse69j(a,input,10):response69i.run(a,axis,0,input,10,'SEMI_CENTER');
   const {K,T,diagonal,axes,operators,motion}=v.audit;
   const records=v.records.map(({stations,...row})=>({...row,stations:stations.map(({at,vectors,cqc})=>({at,vectors,cqc}))}));
   out[axis]={...v,records,audit:{K,T,diagonal,axes,operators,motion},basis69j:undefined,drifts:undefined};
 }
 return JSON.stringify(out,(_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""
if __name__=='__main__':
    dest = Path(sys.argv[1])
    dest.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page = browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content((ROOT/'v69j-vertical-review/index.html').read_text())
        manifest = {}
        for i,name in enumerate(('R1','L1','R5','W2-equal','W2-centered','W2-offset')):
            obj=json.loads((ROOT/'v68t'/f'raw-{name}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{name}.json').read_text())
            s,d=[(1,.4),(1.5,.15),(.5,1.2)][i%3]
            inputs=dict(SDS=s,SD1=d,systemX='A11',systemY='A15',BKS='BKS3')
            data=page.evaluate(RUN,[obj['r'],obj['raw'],src,inputs])
            packet=dict(inputs=inputs,axes=json.loads(data),
                        sourceSHA256=digest([obj,src]))
            manifest[name]=fingerprint(packet)
            (dest/f'{name}.json').write_text(json.dumps(packet,allow_nan=False))
            print(name,len(data),flush=True)
        browser.close()
        (dest/'manifest.json').write_text(json.dumps(manifest,indent=2))
