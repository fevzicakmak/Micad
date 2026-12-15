from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-tail/index.html').read_text()
src=html.split('<script>')[-1].split('</script>')[0]
assert hashlib.sha256(src.encode()).hexdigest()=='aa68a1c5b65554237e440b6b55bc673f9a33242d2b94bde2b066fd4a79fd05d2'
raw=src.encode('utf-16-le')
engine="'use strict';\n"+'\n'.join(raw[2*i:2*j].decode('utf-16-le') for i,j in json.loads((p.parent/'v69j-vertical-worker/ranges.json').read_text()))
def version(s):
    key='return {...result,modelHash:a.modelHash,inputHash:a.inputHash}'
    assert s.count(key)==1
    s=s.replace(key,'return {...result,review:verticalReview69j(result),modelHash:a.modelHash,inputHash:a.inputHash}')
    return s.replace("version:'0.69j-vertical-tail'","version:'0.69j-vertical-review'")
budget=(p.parent/'v69j-vertical-budget/budget.js').read_text()+'\n'+(p/'review.js').read_text()
engine=version(engine)+'\n'+budget
def stage(key,k,label):
    global engine
    assert engine.count(key)==1,key
    engine=engine.replace(key,key+f"postMessage({{stage:{k},label:'{label}'}});")
stage('function active(input){',1,'Proje ve yükler')
stage('function run(r,raw,source,input){',2,'Analitik ağ')
stage('function verticalResponse69j(a,input,count=10){',3,'Düşey modlar')
stage('const substructure=verticalSubstructure69j.extract(a,rows);',4,'Yerel ağlar ve ek modlar')
stage('function run(a,source,sub,modes){',5,'Yerel sistem denetimleri')
start=html.index('b.onclick=()=>{invalidate();try{last=verticalIntegration69j')
end=html.index('download.onclick=',start)
summary=html[start:end].split('o.textContent=')[1].split(';download.disabled')[0]
summary=summary.replace('model:last.model,','model:last.model,review:last.review,')
engine+="""
self.onmessage=({data})=>{
 try{
  M=data.model;fi=data.floor;
  const last=verticalIntegration69j.active(data.input);
  postMessage({stage:6,label:'Sonuç paketi'});
  const summary="""+summary+""";
  const blob=package69j(last);
  postMessage({modelHash:last.modelHash,inputHash:last.inputHash,summary,blob});
 }catch(e){postMessage({error:e.message||String(e)})}
};
"""
html=version(html[:start]+(p.parent/'v69j-vertical-budget/panel.js').read_text()+html[end:])
html=html.replace('function invalidate(){last=null;download.disabled=true;', 'function invalidate(){stop();stats.textContent="";last=null;download.disabled=true;')
html=html.replace("new Blob([JSON.stringify(last)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='vertical-tail-diagnostic.json'", "last.blob),a=document.createElement('a');a.href=u;a.download='vertical-review-diagnostic.json'")
html=html.replace('v0.69j-tail','v0.69j-review')
i=html.rindex('</script>')
html=html[:i]+budget+html[i:]
i=html.rindex('</script>')
# Reuse immutable script slices. Only worker-specific lines are stored twice.
from difflib import SequenceMatcher
from itertools import accumulate
main=html[:i].split('<script>')[-1]
a,b=main.splitlines(True),engine.splitlines(True)
pos=list(accumulate((len(x.encode('utf-16-le'))//2 for x in a),initial=0))
pieces=[]
for op,l,r,u,v in SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
    if op=='equal':
        pieces.append([pos[l],pos[r]])
    elif u<v:
        pieces.append(''.join(b[u:v]))
raw=main.encode('utf-16-le')
assert ''.join(x if isinstance(x,str) else raw[2*x[0]:2*x[1]].decode('utf-16-le') for x in pieces)==engine
data=json.dumps(pieces,ensure_ascii=False).replace('<','\\u003c')
code="""const verticalWorkerSource69j=(()=>{
 const source=document.currentScript.textContent;
 return new Blob(PARTS.map(x=>typeof x==='string'?x:source.slice(x[0],x[1])),{type:'text/javascript'});
})();"""
(p/'index.html').write_text(html[:i]+'\n'+code.replace('PARTS',data)+'\n'+html[i:])
