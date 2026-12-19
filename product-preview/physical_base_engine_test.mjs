import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic base test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),profile={confirm:true,source:'Declared synthetic coefficients',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:{confirm:true,source:'Synthetic periods only',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'Synthetic no basement model'}}};
const opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true,reduction:profile},doc=api.solve(input,opts);
const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),g=a.r.mass.gravity,base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1),r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},d=modal69e.prepare(r,p.m),e=sparse68tnSolve(d,8),owners=amBuild().elements,sp=api.spectrum(e,opts,g),internal={},partition=api.massPartition(r,p,a.source,d,e,sp,owners,M.floors,internal),ph=api.physicalLevelMass(r,p,d,e,sp,owners,M.floors,internal,partition),req=api.request(input,opts);
const cut=doc.physicalBase.cutZ;
const independent=[0,1].map(k=>{
 const ids=p.m.nodes.filter(n=>n.xyzM[2]>cut).map(n=>n.dofs[k]-1),above=new Set(ids),massT=ids.reduce((s,i)=>s+d.fullMassDiagonal[i],0);
 const modes=e.modes.map((v,j)=>{
  const Sa=doc.reduction.directions[k].modes[j].SaR,amp=v.participation[k]*Sa*g,force=ids.reduce((s,i)=>s+d.fullMassDiagonal[i]*v.fullVector[i],0)*amp;
  // Direct matrix sum of all upper-node horizontal force components;
  // independent of the engine's virtual-work vector multiplication.
  let restoring=0;for(const [I,J,K] of p.m.upper){const i=I-1,l=J-1;if(above.has(i))restoring+=K*v.fullVector[l];if(i!==l&&above.has(l))restoring+=K*v.fullVector[i]}
  return {force,restoring:restoring*amp/v.lambda};
 });
 return {massT,modes};
});
const reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}};
const args=[r,p,d,e,sp,ph,partition,internal,owners,M.floors,doc.reduction,req,g],adjust=(i,x)=>args.map((v,j)=>i===j?x:v);
const negatives=[
 reject('wrong base level',()=>api.physicalBaseScope(...adjust(10,{...doc.reduction,profile:{...profile,scale:{...profile.scale,base:{...profile.scale.base,baseZM:.5}}}}))),
 reject('ground not first',()=>api.physicalBaseScope(...adjust(9,M.floors.map((f,i)=>({...f,ground:i===1}))))),
 reject('missing mass',()=>api.physicalBaseScope(...adjust(7,{}))),
 reject('wrong source identity',()=>api.physicalBaseScope(...adjust(11,{...req,optionHash:'stale'}))),
 reject('unknown basement declaration',()=>api.options({...opts,reduction:{...profile,scale:{...profile.scale,base:{...profile.scale.base,kind:'BASEMENT'}}}})),
 reject('empty base source',()=>api.options({...opts,reduction:{...profile,scale:{...profile.scale,base:{...profile.scale.base,source:''}}}})),
 reject('stale reduced transfer',()=>api.scaledCombinationCandidates(doc.physicalBase,{...doc.reduction,optionHash:'stale'},doc.combinationCandidates,doc.modalElementActions,req)),
 reject('tampered beta',()=>api.scaledCombinationCandidates({...doc.physicalBase,directions:doc.physicalBase.directions.map((v,k)=>k?v:{...v,scale:{...v.scale,candidates:v.scale.candidates.map(c=>({...c,beta:c.beta+1}))}})},doc.reduction,doc.combinationCandidates,doc.modalElementActions,req)),
 reject('wrong contact',()=>api.scaledCombinationCandidates(doc.physicalBase,doc.reduction,{...doc.combinationCandidates,contactHash:'wrong'},doc.modalElementActions,req)),
 reject('raft in upper scope',()=>api.scaledCombinationCandidates({...doc.physicalBase,upperPartIds:[...doc.physicalBase.upperPartIds,doc.modalElementActions.parts.find(v=>v.cls==='raft').id]},doc.reduction,doc.combinationCandidates,doc.modalElementActions,req)),
 reject('unmatched static case',()=>api.scaledCombinationCandidates(doc.physicalBase,doc.reduction,{...doc.combinationCandidates,cases:doc.combinationCandidates.cases.map(c=>({...c,status:'BLOCKED'}))},doc.modalElementActions,req))
];
return {doc,independent,negatives,g,changedHash:!api.matches(req,api.request(input,{...opts,reduction:{...profile,scale:{...profile.scale,base:{...profile.scale.base,baseZM:.1}}}}))};
}`;
const name=process.argv[2]??'R1',out=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const {doc,independent,negatives,g,changedHash}=out,b=doc.physicalBase,q=doc.scaledCombinationCandidates,p=doc.reduction.parameters,C=doc.spectrum.correlation;
const close=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const cqc=v=>Math.sqrt(Math.max(0,v.reduce((s,x,i)=>s+x*v.reduce((t,y,j)=>t+C[i][j]*y,0),0)));
assert.equal(b.status,'DECLARED_NO_BASEMENT_PHYSICAL_CUT',b.reason);
assert.equal(q.status,'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',q.reason);
assert.equal(b.baseZ,0);assert.ok(b.cutZ>0);assert.equal(b.buildingHeightM,name==='R1'?3:6.2);
assert.ok(changedHash&&negatives.every(x=>x.rejected),JSON.stringify(negatives));
close(b.massT+b.baseUpperMassT+b.raftMassT,b.wholeMassT);
close(b.massT+b.baseUpperMassT,b.upperMassT);
for(const [k,a] of b.directions.entries()){
 const v=independent[k];close(v.massT,b.massT);
 a.modes.forEach((m,i)=>{close(m.inertiaKN,v.modes[i].force,1e-7);close(m.restoringKN,v.modes[i].restoring,2e-5)});
 close(a.modalKN,cqc(v.modes.map(x=>x.force)),1e-7);close(a.restoringCqcKN,a.modalKN,2e-5);
 const s=a.scale,T=Math.min(s.Tp,1.4*s.TpA),{R,D}=p[a.axis],sa=T<p.TA?p.SDS*(.4+.6*T/p.TA):T<=p.TB?p.SDS:T<=p.TL?p.SD1/T:p.SD1*p.TL/T**2,ra=T<=p.TB?D+(R/p.I-D)*T/p.TB:R/p.I;
 close(s.equivalentKN,Math.max(b.massT*g*sa/ra,.04*b.massT*g*p.I*p.SDS));
 s.candidates.forEach(c=>close(c.beta,Math.max(1,c.gammaE*s.equivalentKN/a.modalKN)));
 assert.ok(a.coverage.cumulativeRatio<=1.000001&&a.coverage.cumulativeRatio>0);
 for(const br of a.scaledStories)for(const [j,v] of br.stories.entries()){
  const orig=doc.reduction.directions[k].stories[j];
  close(v.shear.cqcKN,orig.shear.cqcKN*br.beta);close(v.shear.restoringCqcKN,orig.shear.restoringCqcKN*br.beta);
  close(v.drift.maxDeltaM,orig.drift.maxDeltaM*br.beta);close(v.drift.maxRatio,orig.drift.maxRatio*br.beta);
  v.drift.pairs.forEach((q,i)=>close(q.deltaCqcM,orig.drift.pairs[i].deltaCqcM*br.beta));
 }
}
assert.deepEqual(q.branches.map(v=>v.gammaE),[.8,.9]);assert.equal(q.scaleApplied,true);
const reduced=new Map(doc.reduction.elementActions.parts.map(v=>[v.id,v])),elastic=new Map(doc.combinationCandidates.records.map(v=>[v.id,v])),upper=new Set(b.upperPartIds);let checked=0,caseCount=0;
assert.equal(q.partCount,upper.size);
for(const f of q.records){
 assert.ok(upper.has(f.id)&&f.cls!=='raft');
 for(const [i,s] of f.stations.entries())for(const [j,c] of s.components.entries()){
  const rr=reduced.get(f.id).stations[i],original=elastic.get(f.id).stations[i].components[j];
  for(const v of c.baselines){
   const old=original.baselines.find(x=>x.caseId===v.caseId);close(v.staticValue,old.staticValue);
   for(const a of v.branches){
    const br=q.branches.find(x=>x.id===a.branchId),X=rr.directions[0].cqc[j]*br.betaX,Y=rr.directions[1].cqc[j]*br.betaY;
    close(a.EX,X);close(a.EY,Y);const vals=[];
    for(const [wx,wy] of [[1,.3],[.3,1]])for(const sx of [-1,1])for(const sy of [-1,1])vals.push(v.staticValue+sx*wx*X+sy*wy*Y);
    close(a.min,Math.min(...vals));close(a.max,Math.max(...vals));checked+=5;caseCount+=8;
   }
  }
 }
}
assert.equal(q.candidateCount,caseCount);
for(const v of [doc,b,q])for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false,k);
assert.equal(doc.reduction.scaleApplied,false);
console.log(JSON.stringify({model:name,checked,caseCount,partCount:q.partCount,componentCount:q.componentCount,base:{...b,upperPartIds:undefined},branches:q.branches,negatives,changedHash,documentBytes:Buffer.byteLength(JSON.stringify(doc))},null,2));
