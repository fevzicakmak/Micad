from pathlib import Path
import json, os, shutil, sys
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.goto('about:blank');page.evaluate("()=>{let store=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}})}");id=sys.argv[1] if len(sys.argv)>1 else 'R1'
 html=(p/'index.html').read_text()
 if id=='Long':
  # Change only the synthetic fixture geometry in the isolated test page.
  key="id:'R1',title:'Tek katlı dikdörtgen',x:[0,400]"
  assert html.count(key)==1
  html=html.replace(key,key.replace('400','2000'))
 page.set_content(html)
 live=page.evaluate('''id=>{let old=M,oldFi=fi;try{M=validateProject(reference68a.project(id));fi=0;let t=verticalIntegration69j.template();t.static=reference68a.inputs();t.classes={};for(let e of t.static.elements){let key=e.key.split(':').slice(2).join(':'),el=M.floors.flatMap(f=>f.e).find(v=>v.id===key);if(!el)throw Error('fixture key '+e.key);t.classes[e.key]=({Kolon:'column',Kiriş:'beam',Döşeme:'slab',Perde:'wall',Temel:'raft'})[el.type]}Object.assign(t,{confirm:true,source:'Synthetic active-project regression',dts:'1',SDS:1,SD1:.4,modeCount:10});let before=center65a.canonical(M),host=document.createElement('div');panelVerticalIntegration69j(host);host.querySelector('textarea').value=JSON.stringify(t);[...host.querySelectorAll('button')][1].click();let o=host.querySelector('pre').textContent;if(o.startsWith('RED:'))throw Error(o);let v=JSON.parse(o),enabled=![...host.querySelectorAll('button')].at(-1).disabled;host.querySelector('textarea').dispatchEvent(new Event('input'));if(!v.substructure||v.substructure.designAllowed!==false)throw Error("Alt sistem kilidi");return {clusters:v.clusters,condensation:v.condensation,partition:v.partition,impedance:v.impedance,systems:v.substructure.count,model:v.model,physical:v.rows.length,parts:v.rows.reduce((s,r)=>s+r.parts,0),massT:v.totalMassT,ratio:v.referenceMassRatio,locked:!v.realDesignAllowed&&!v.combinationTransferAllowed,unchanged:before===center65a.canonical(M),downloadEnabled:enabled,panelInvalidation:[...host.querySelectorAll('button')].at(-1).disabled}}finally{M=old;fi=oldFi}}''','R1' if id=='Long' else id);print(live,flush=True);assert id!='Long' or live['systems']==2;assert live['locked'] and live['unchanged'] and live['downloadEnabled'] and live['panelInvalidation'];(p/f'active-{id}.json').write_text(json.dumps(live,indent=2));b.close()
