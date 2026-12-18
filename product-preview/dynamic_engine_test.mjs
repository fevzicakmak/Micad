import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic dynamic integration test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),opts={modeCount:4,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
let rejected=0;for(const v of [{...opts,SDS:''},{...opts,SD1:0},{...opts,source:''},{...opts,modeCount:17},{...opts,confirm:false}])try{miniCadDynamicProduct.options(v)}catch{rejected++}
const req=miniCadDynamicProduct.request(input,opts);
const doc=miniCadDynamicProduct.solve(input,opts);
const altered=miniCadDynamicProduct.request(input,{...opts,SDS:1.1});
let stale=false;try{miniCadDynamicProduct.request({...input,static:{...input.static,modelHash:'stale'}},opts)}catch{stale=true}
// Independent one-mode arithmetic checks: CQC of one term equals its magnitude.
// At T=0.2 s (plateau) Sa=1g with SDS=1; 2t and g=10 => 20kN.
const simple=miniCadDynamicProduct.spectrum({modes:[{mode:1,periodS:.2,effectiveMassT:[2,3,0]},{mode:2,periodS:.5,effectiveMassT:[0,0,0]}]}, {...opts,modeCount:2},10);
return {doc,rejected,stale,matches:miniCadDynamicProduct.matches(doc,req),alteredMatches:miniCadDynamicProduct.matches(doc,altered),simple};
`;
const name=process.argv[2]??'R1';
const {doc,rejected,stale,matches,alteredMatches,simple}=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
assert.equal(rejected,5);assert.equal(stale,true);assert.equal(matches,true);assert.equal(alteredMatches,false);
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(doc[k],false);
assert.equal(doc.modes.length,4);assert.ok(doc.contact.equilibriumError<1e-7);assert.ok(doc.contact.active>0);assert.ok(doc.modes.every(m=>m.residual<1e-6));
assert.ok(Math.abs(simple.directions[0].totalModelInertiaCqcKN-20)<1e-10);
assert.ok(Math.abs(simple.directions[1].totalModelInertiaCqcKN-30)<1e-10);
console.log(JSON.stringify({model:name,periods:doc.modes.map(m=>m.periodS),residuals:doc.modes.map(m=>m.residual),ratio:doc.cumulativeRatio,contact:doc.contact,forces:doc.spectrum.directions.map(x=>x.totalModelInertiaCqcKN),rejected,stale,matches,alteredMatches,designAllowed:doc.designAllowed},null,2));
