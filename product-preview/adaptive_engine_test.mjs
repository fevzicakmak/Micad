import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic adaptive modal test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),opts={modeCount:4,eccentric:false,adaptive:true,maxModeCount:cap,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
const doc=api.solve(input,opts);
const req=api.request(input,opts),distinct=!api.matches(req,api.request(input,{...opts,adaptive:false}))&&!api.matches(req,api.request(input,{...opts,maxModeCount:cap===32?31:cap+1}));
let rejected=0;for(const v of [3,33,'',4.2])try{api.options({...opts,maxModeCount:v})}catch{rejected++}
const d={fullDofs:10,reducedDofs:10},fake=(d,n,lambda)=>({fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,modes:lambda.slice(0,n).map((v,i)=>({mode:i+1,lambda:v,periodS:2*Math.PI/Math.sqrt(v),residual:1e-9,cumulativeRatio:[.5,.5,0]})),massOrthError:1e-9,stiffOrthError:1e-9,cumulativeRatio:[.5,.5,0],iterations:1});
const evaluate=pass=>e=>({e,missing:{thresholdsReached:pass,allAvailable:true,directions:[]}});
const near=(d,n)=>fake(d,n,[1,2,3,3.000001,5,6,7,9,10]),far=(d,n)=>fake(d,n,[1,2,3,4,5,6,7,8,9]);
const successful=api.adaptiveScan(d,{modeCount:3,maxModeCount:7},evaluate(true),()=>{},near).audit;
const open=api.adaptiveScan(d,{modeCount:3,maxModeCount:3},evaluate(true),()=>{},near).audit;
const failed=api.adaptiveScan(d,{modeCount:4,maxModeCount:8},evaluate(false),()=>{},(d,n)=>{if(n>5)throw Error('synthetic solver failure');return far(d,n)}).audit;
const fallback=api.adaptiveScan(d,{modeCount:4,maxModeCount:8},evaluate(false),()=>{},(d,n)=>{if(n!==4)throw Error('synthetic lookahead failure');return far(d,n)}).audit;
const missingScope=api.adaptiveScan(d,{modeCount:4,maxModeCount:8},e=>({e,missing:{thresholdsReached:false,allAvailable:false,directions:[]}}),()=>{},far).audit;
const omitted=api.omittedInertiaBound(10,{cumulativeRatio:.8},5,{cumulativeRatio:.6},1,10);
return {doc,distinct,rejected,successful,open,failed,fallback,missingScope,omitted,maxAllowed:api.options({...opts,maxModeCount:32}).maxModeCount};
`;
const name=process.argv[2]??'R1',cap=Number(process.argv[3]??16);
const out=new Function('self','postMessage','caseName','cap',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name,cap);
const {doc,successful,open,failed,fallback,missingScope,omitted}=out,a=doc.adaptiveModal,first=a.attempts[0],last=a.attempts.find(v=>v.retained===a.selectedCount&&v.boundary);
assert.equal(out.distinct,true);assert.equal(out.rejected,4);assert.equal(out.maxAllowed,32);
assert.equal(successful.status,'DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED');assert.equal(successful.selectedCount,7);assert.equal(successful.attempts[0].boundary.closed,false);
assert.equal(open.status,'MODE_LIMIT_OPEN_GROUP');assert.equal(open.selectedCount,3);
assert.equal(failed.status,'SOLVER_OR_REVIEW_BLOCKED');assert.equal(failed.selectedCount,4);assert.equal(failed.attempts[1].status,'BLOCKED');
assert.equal(fallback.selectedBoundary,null);assert.equal(fallback.attempts.at(-1).status,'FIXED_FALLBACK_NO_LOOKAHEAD');
assert.equal(missingScope.status,'MASS_SCOPE_BLOCKED');
assert.ok(Math.abs(omitted.absoluteOmittedInertiaUpperKN-10*Math.sqrt((2+1e-5)*(2+5e-6)))<1e-10);
assert.equal(first.retained,4);assert.ok(a.selectedCount>4&&a.selectedCount<=cap);assert.ok(last.boundary.closed);
assert.equal(doc.modes.length,a.selectedCount);assert.equal(doc.spectrum.correlation.length,a.selectedCount);
assert.ok(doc.combinationCandidates.matchedCaseCount>=1,doc.combinationCandidates.reason);assert.equal(doc.combinationCandidates.cases[0].status,'MATCHED_PARTIAL_ELASTIC_CANDIDATES');
assert.equal(doc.modalElementActions.status,'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',doc.modalElementActions.reason);assert.equal(doc.modalElementActions.modeCount,a.selectedCount);
assert.equal(doc.storyResponse.status,'ELASTIC_STORY_RESPONSE_DIAGNOSTIC');assert.equal(doc.storyResponse.modeCount,a.selectedCount);
assert.equal(doc.eccentric.status,'NOT_REQUESTED');assert.equal(doc.missingMode.allAvailable,true);
assert.equal(first.boundary.closed,name!=='R1');
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(doc[k],false);
for(const [i,v] of doc.missingMode.directions.entries()){
 for(const key of ['whole','upper','aboveLevel']){
  const q=v[key];assert.ok(q.absoluteOmittedInertiaUpperKN>=0);
  assert.ok(Math.abs(q.absoluteOmittedInertiaUpperKN-doc.spectrum.parameters.SDS*doc.massPartition.gravity*Math.sqrt(q.globalResidualT*q.sourceResidualT))<1e-8);
  assert.ok(q.coverage.cumulativeRatio+1e-6>=first.directions[i][key].coverage.cumulativeRatio);
 }
 assert.ok(v.aboveLevel.absoluteOmittedInertiaUpperKN<first.directions[i].aboveLevel.absoluteOmittedInertiaUpperKN);
}
if([16,24,32].includes(cap)){assert.equal(a.selectedCount,cap);assert.equal(a.status,'MODE_LIMIT_REACHED');assert.equal(doc.missingMode.thresholdsReached,false)}
assert.ok(doc.modes.every(m=>m.residual<1e-6));
const {doc:_,...synthetic}=out;
console.log(JSON.stringify({model:name,cap,adaptive:a,missing:doc.missingMode,modeCount:doc.modes.length,designAllowed:doc.designAllowed,synthetic},null,2));
