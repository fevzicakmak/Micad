import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic combination candidate test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
const doc=api.solve(input,opts),comb=doc.combinationCandidates,actions=doc.modalElementActions,req=api.request(input,opts);
// Independently solve the two gravity cases from the current project,
// not G+Q minus G, not scaled G+Q, and compare every signed component.
const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),batch=liveGravity69j.prepareBatch(a.r,a.source,p),
 tag=x=>({...x,modelHash:req.modelHash,inputHash:req.inputHash}),base=tag(batch.solve(1,1)),alt=tag(batch.solve(.9,0)),r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]};
const rows=new Map([['GQ',new Map([...base.frames,...base.shells].map(v=>[v.id,v]))],['G09',new Map([...alt.frames,...alt.shells].map(v=>[v.id,v]))]]);
const byId=new Map(actions.parts.map(v=>[v.id,v]));
let checked=0,maxIndependentError=0,staticDifferenceCount=0,samples=[];
for(const record of comb.records){
 const p=byId.get(record.id);
 for(const [i,st] of record.stations.entries())for(const [j,c] of st.components.entries()){
  const [EX,EY]=p.stations[i].directions.map(v=>v.cqc[j]);if(c.key!==p.order[j]||c.unit!==p.units[j]||st.at!==p.stations[i].at)throw Error('station identity');
  let staticValues=[];
  for(const ca of c.baselines){
   const f=rows.get(ca.caseId).get(record.id);if(f.element!==record.element)throw Error('owner identity');
   const value=record.kind==='frame'?(i?f.J:f.I)[j]:f.stations[i].values[j];staticValues.push(value);
   const expected=[value-EX-.3*EY,value-EX+.3*EY,value+EX-.3*EY,value+EX+.3*EY,value-.3*EX-EY,value-.3*EX+EY,value+.3*EX-EY,value+.3*EX+EY];
   const compare=(v,q)=>{const err=Math.abs(v-q)/Math.max(1,Math.abs(v),Math.abs(q));maxIndependentError=Math.max(maxIndependentError,err);checked++};
   compare(ca.staticValue,value);compare(ca.EX,EX);compare(ca.EY,EY);for(const [k,v] of expected.entries())compare(ca.values[k],v);
   compare(ca.min,Math.min(...expected));compare(ca.max,Math.max(...expected));
  }
  if(Math.abs(staticValues[0]-staticValues[1])>1e-7)staticDifferenceCount++;
 }
 if(!samples.some(x=>x.cls===record.cls))samples.push(record);
}
const reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}};
const modifyFirst=fn=>({...actions,parts:actions.parts.map((v,i)=>i===0?fn(v):v)});
const stale=reject('stale request',()=>api.combinationCandidates(r,p,actions,base,{result:alt},{...req,inputHash:'stale'}));
const wrongAxes=reject('wrong local axis',()=>api.combinationCandidates(r,p,modifyFirst(v=>({...v,axes:v.axes.map((q,i)=>i===0?q.map(x=>-x):q)})),base,{result:alt},req));
const wrongUnit=reject('wrong units',()=>api.combinationCandidates(r,p,modifyFirst(v=>({...v,units:v.units.map((q,i)=>i===0?'wrong':q)})),base,{result:alt},req));
const wrongStation=reject('moved station',()=>api.combinationCandidates(r,p,modifyFirst(v=>({...v,stations:v.stations.map((z,i)=>i===0?{...z,xyzM:z.xyzM.map((x,k)=>k===0?x+.02:x)}:z)})),base,{result:alt},req));
const negatives=[stale,wrongAxes,wrongUnit,wrongStation,reject('negative CQC',()=>api.componentCandidates(2,-1,1))];
const badStatic=api.combinationCandidates(r,p,actions,base,{result:{...alt,frames:alt.frames.slice(1)}},req);
const badIdentity=api.combinationCandidates(r,p,actions,base,{result:{...alt,inputHash:'bad-static'}},req);
const first=alt.contacts.find(c=>c.state==='COMPRESSION');
const changed={...alt,contacts:alt.contacts.map(c=>c===first?{...c,state:'OPEN',downM:-Math.abs(c.downM)}:c),contactActiveDofs:alt.contactActiveDofs.filter(id=>id!==first.dof)};
const badContact=api.combinationCandidates(r,p,actions,base,{result:changed},req);
const summarize=q=>({status:q.status,cases:q.cases,matchedCaseCount:q.matchedCaseCount,allNoAlternate:q.records.every(p=>p.stations.every(s=>s.components.every(c=>c.baselines.every(b=>b.caseId==='GQ'))))});
return {doc,checked,maxIndependentError,staticDifferenceCount,samples,negatives,badStatic:summarize(badStatic),badIdentity:summarize(badIdentity),badContact:summarize(badContact),synthetic:[api.componentCandidates(-20,10,5),api.componentCandidates(5,0,0),api.componentCandidates(2,1,10)]};
}`;
const name=process.argv[2]??'R1';
const out=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const {doc,checked,maxIndependentError,staticDifferenceCount,samples,negatives,badStatic,badIdentity,badContact,synthetic}=out,r=doc.combinationCandidates;
assert.equal(r.status,'MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES',r.reason);
assert.equal(r.matchedCaseCount,2);assert.equal(r.partCount,name==='R1'?176:396);
assert.equal(r.componentCount,name==='R1'?4032:8880);assert.equal(r.candidateCount,r.componentCount*16);
assert.equal(checked,r.componentCount*26);assert.ok(maxIndependentError<1e-8&&staticDifferenceCount>0);
assert.equal(r.contactHash,doc.modalElementActions.contactHash);assert.equal(r.modelHash,doc.modelHash);assert.equal(r.inputHash,doc.inputHash);assert.equal(r.optionHash,doc.optionHash);
assert.deepEqual(r.cases.map(c=>c.missingTerms),[['0.2S','+0.3E_Z'],['H','-0.3E_Z']]);
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified','combinedContactVerified','verticalEarthquakeVerified','missingLoadEffectsVerified','designSpectrumVerified','simultaneousVector'])assert.equal(r[k],false);
for(const v of [badStatic,badIdentity,badContact]){assert.equal(v.status,'PARTIAL_CASES_AVAILABLE');assert.equal(v.matchedCaseCount,1);assert.equal(v.cases[1].status,'BLOCKED');assert.equal(v.allNoAlternate,true)}
assert.ok(negatives.every(v=>v.rejected),JSON.stringify(negatives));
assert.deepEqual(synthetic[0].values,[-31.5,-28.5,-11.5,-8.5,-28,-18,-22,-12]);
assert.equal(synthetic[0].min,-31.5);assert.equal(synthetic[0].max,-8.5);assert.equal(synthetic[0].minCase,'X--');assert.equal(synthetic[0].maxCase,'X++');
assert.ok(synthetic[1].values.every(v=>v===5));assert.equal(synthetic[2].min,-8.3);assert.equal(synthetic[2].max,12.3);
const {records,...report}=r;
console.log(JSON.stringify({model:name,report,checked,maxIndependentError,staticDifferenceCount,samples,negatives,badStatic,badIdentity,badContact,synthetic,documentBytes:Buffer.byteLength(JSON.stringify(doc))},null,2));
