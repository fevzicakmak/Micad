import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic additional effects test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),geometry=amBuild(),owners=geometry.elements;
const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:v.floor===M.floors.length-1?.6:0}));
const earth=owners.filter(v=>v.type==='Perde').map((v,i)=>{
 const ring=geometry.surfaces.find(x=>x.element===v.key).ring,dx=ring[1][0]-ring[0][0],dy=ring[1][1]-ring[0][1],len=Math.hypot(dx,dy),p=i===0?.05:0;
 return {element:v.key,hx:p*dy/len,hy:-p*dx/len};
});
const profile={confirm:true,source:'Synthetic coefficients',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:{confirm:true,source:'Synthetic periods',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'Synthetic no basement'}}};
const effects={confirm:true,separateFromGravity:true,dts:'3',localExclusion:false,verticalSource:'Synthetic DTS 3',snowSource:'Synthetic uniform roof pressure',earthSource:'Synthetic signed normal pressure (none if no wall)',snow,earth};
const opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum',confirm:true,reduction:profile,effects};
const doc=api.solve(input,opts),a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),base={...liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1),modelHash:doc.modelHash,inputHash:doc.inputHash},r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},req=api.request(input,opts);
const S=Array(p.m.n).fill(0),H=Array(p.m.n).fill(0),Sdirect=[0,0,0,0,0,0],Hdirect=[0,0,0,0,0,0],cross=(v,w)=>[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
for(const e of p.els.filter(f=>f.kind==='shell')){
 const s=snow.find(v=>v.element===e.element),h=earth.find(v=>v.element===e.element);if(!s&&!h)continue;
 const xyz=e.xyz.map(v=>v.map(x=>x/100)),u=xyz[1].map((v,i)=>v-xyz[0][i]),v=xyz[2].map((v,i)=>v-xyz[0][i]),area=Math.hypot(...cross(u,v))/2;
 const q=s?[0,0,-s.pressureKNm2]:[h.hx,h.hy,0],F=s?S:H,summary=s?Sdirect:Hdirect,center=[0,1,2].map(k=>(xyz[0][k]+xyz[1][k]+xyz[2][k])/3),force=q.map(x=>x*area),moment=cross(center,force);
 for(let k=0;k<3;k++){summary[k]+=force[k];summary[k+3]+=moment[k];for(let j=0;j<3;j++)F[e.dofs[6*j+k]-1]+=force[k]/3}
}
const g=a.r.mass.gravity,massDiagonal=p.m.mass.diagonal.slice();for(const n of p.m.nodes){const add=-.3*S[n.dofs[2]-1]/g;for(const id of n.dofs.slice(0,3))massDiagonal[id-1]+=add}
const dm=modal69e.prepare(r,{...p.m,mass:{...p.m.mass,diagonal:massDiagonal}}),em=sparse68tnSolve(dm,8),independentMass={addedMassT:-.3*Sdirect[2]/g,wholeMassT:em.totalDirectionalMassT,periods:em.modes.map(v=>v.periodS)};
const independent=[{G:1+.2*opts.SDS,Q:1,S:.2,H:0},{G:.9-.2*opts.SDS,Q:0,S:0,H:1}].map(w=>{
 const force=p.m.F.G.map((v,i)=>w.G*v+w.Q*p.m.F.Q[i]+w.S*S[i]+w.H*H[i]);
 const sol=contact61rSolve({dofCount:p.m.n,upper:p.m.upper,constraints:p.m.rows},force,r.vertical);
 return {force,displacements:sol.displacements,active:sol.contacts.filter(v=>v.state==='COMPRESSION').map(v=>v.dof).sort((a,b)=>a-b)};
});
const reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}};
const normalized=api.options(opts),negatives=[
 reject('missing S entry',()=>api.additionalEffectCases(r,p,a.raw,a.source,{...normalized,effects:{...normalized.effects,snow:normalized.effects.snow.slice(1)}},base,owners,req)),
 reject('blank snow',()=>api.options({...opts,effects:{...effects,snow:snow.map((v,j)=>j?v:{...v,pressureKNm2:''})}})),
 reject('negative snow',()=>api.options({...opts,effects:{...effects,snow:snow.map((v,j)=>j?v:{...v,pressureKNm2:-1})}})),
 reject('missing provenance',()=>api.options({...opts,effects:{...effects,earthSource:''}})),
 reject('high DTS missing provenance',()=>api.options({...opts,effects:{...effects,dts:'1',verticalSource:''}})),
 reject('stale G+Q base',()=>api.additionalEffectCases(r,p,a.raw,a.source,normalized,{...base,inputHash:'stale'},owners,req)),
 reject('tampered extra contact',()=>api.extendedEffectCandidates({...doc.additionalEffects,cases:doc.additionalEffects.cases.map((c,i)=>i?c:{...c,staticResult:{...c.staticResult,contactHash:'bad'}})},doc.scaledCombinationCandidates,doc.modalElementActions,req)),
 reject('stale source',()=>api.extendedEffectCandidates({...doc.additionalEffects,optionHash:'old'},doc.scaledCombinationCandidates,doc.modalElementActions,req)),
 reject('wrong surface kind',()=>liveGravity69j.prepareEffectBatch(r,a.source,p,[{element:snow[0].element,kind:'H',q:[0,1,0]}]))
];
if(earth.length){
 negatives.push(reject('missing H entry',()=>api.additionalEffectCases(r,p,a.raw,a.source,{...normalized,effects:{...normalized.effects,earth:[]}},base,owners,req)));
 const h=earth[0];negatives.push(reject('tangential earth force',()=>liveGravity69j.prepareEffectBatch(r,a.source,p,[{element:h.element,kind:'H',q:[h.hy,-h.hx,0]}])));
}
// An explicit high-DTS long beam is not eligible for the approximate method.
let special=null;
const beam=a.raw.find(f=>f.kind==='frame'&&r.classes[f.element]==='beam');
try{const high={...normalized,effects:{...normalized.effects,dts:'1',localExclusion:true}},long=a.raw.map(v=>v===beam?{...v,to:[v.from[0]+25,v.from[1],v.from[2]]}:v);special=api.additionalEffectCases(r,p,long,a.source,high,base,owners,req)}catch(err){special={status:'BLOCKED',reason:err.message}}
const highRaw={...opts,effects:{...effects,dts:'1',localExclusion:true}},highNorm=api.options(highRaw),highReq=api.request(input,highNorm),highB3=api.b3Preflight(input,highReq);
const highScope=verticalRequirementDiagnostic({locks:{designAllowed:false,normVerified:false},req:highReq,geometry:amBuild(),classes:input.classes,floors:M.floors,footprintCm:source=>shape(source),b3:highB3,dts:'1',declaredExclusion:true});
// Reuse current real static tangent safely for this direct gate test;
// same model/input, high DTS options identity, no extra static solve.
const highBlocked=api.additionalEffectCases(r,p,a.raw,a.source,highNorm,base,owners,highReq,highScope);
const highNoClaim=api.options({...opts,effects:{...effects,dts:'1',localExclusion:false}}),highNoClaimReq=api.request(input,highNoClaim);
const noClaimScope=verticalRequirementDiagnostic({locks:{designAllowed:false,normVerified:false},req:highNoClaimReq,geometry:amBuild(),classes:input.classes,floors:M.floors,footprintCm:source=>shape(source),b3:api.b3Preflight(input,highNoClaimReq),dts:'1',declaredExclusion:false});
const noClaimBlocked=api.additionalEffectCases(r,p,a.raw,a.source,highNoClaim,base,owners,highNoClaimReq,noClaimScope);

const blockedEvery=api.extendedEffectCandidates({...doc.additionalEffects,cases:doc.additionalEffects.cases.map(c=>({...c,status:'STATIC_EFFECTS_CONTACT_UNMATCHED'}))},doc.scaledCombinationCandidates,doc.modalElementActions,req);
return {doc,independent,independentMass,Sdirect,Hdirect,negatives,highBlocked:highBlocked.status,highScope:highScope.status,noClaimBlocked:noClaimBlocked.status,special:{status:special.status,reason:special.reason},blockedEvery:blockedEvery.status,changedHash:!api.matches(req,api.request(input,{...opts,effects:{...effects,snow:snow.map((v,i)=>i?v:{...v,pressureKNm2:v.pressureKNm2+.1})}}))};
}`;
const name=process.argv[2]??'R1',out=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const {doc,independent,independentMass,Sdirect,Hdirect,negatives,special,highBlocked,highScope,noClaimBlocked,blockedEvery,changedHash}=out,e=doc.additionalEffects,x=doc.extendedEffectCandidates;
const close=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
assert.equal(e.status,'DECLARED_ADDITIONAL_STATIC_EFFECTS',e.reason);
assert.equal(e.verticalMethod,'APPROXIMATE_4_10_DECLARED_SCOPE');close(e.verticalFactor,2/3);
assert.equal(doc.snowMass.status,'DECLARED_SNOW_MASS_DIAGNOSTIC');close(doc.snowMass.factor,.3);close(doc.snowMass.addedMassT,independentMass.addedMassT);close(doc.massPartition.snowMassT,independentMass.addedMassT);close(e.snowMassT,independentMass.addedMassT);
doc.totalDirectionalMassT.forEach((v,i)=>close(v,independentMass.wholeMassT[i]));doc.modes.forEach((v,i)=>close(v.periodS,independentMass.periods[i],1e-7));
close(doc.physicalLevels.rows.reduce((a,b)=>a+b.SKN,0),-Sdirect[2]);close(doc.massPartition.rows.reduce((a,b)=>a+b.SKN,0),-Sdirect[2]);
assert.equal(e.cases.length,2);assert.ok(Sdirect[2]<0);if(name==='W2-offset')assert.ok(Math.hypot(Hdirect[0],Hdirect[1])>0);else Hdirect.forEach(v=>close(v,0));
Sdirect.forEach((v,i)=>close(e.sourceAudit.resultS[i],v));Hdirect.forEach((v,i)=>close(e.sourceAudit.resultH[i],v));
let checked=0,maxUError=0;
for(const [i,c] of e.cases.entries()){
 assert.ok(c.staticResult,c.reason);
 const v=c.staticResult,z=independent[i];
 assert.deepEqual(v.contactActiveDofs,z.active);
 for(let j=0;j<z.force.length;j++){close(v.appliedLoadVector[j],z.force[j],1e-8);close(v.displacements[j],z.displacements[j],1e-7);maxUError=Math.max(maxUError,Math.abs(v.displacements[j]-z.displacements[j]));checked+=2}
 assert.ok(v.globalAudit.maxRelativeResidual<1e-7&&v.globalAudit.maxSourceRelativeResidual<1e-7&&v.nodalError<1e-7);
}
assert.ok(changedHash&&negatives.every(v=>v.rejected),JSON.stringify(negatives));
assert.equal(special.status,'BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED',JSON.stringify(special));assert.equal(highScope,'SPECIAL_VERTICAL_SCOPE_UNRESOLVED');assert.equal(highBlocked,'BLOCKED_SPECIAL_VERTICAL_SCOPE_UNRESOLVED');assert.equal(noClaimBlocked,highBlocked);assert.equal(blockedEvery,'BLOCKED');
assert.equal(x.status,'CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES',x.reason);
assert.ok(x.matchedCaseCount>0);
const staticMaps=new Map(e.cases.filter(v=>v.staticResult).map(c=>[c.id,new Map([...c.staticResult.frames,...c.staticResult.shells].map(f=>[f.id,f]))]));
const scaled=new Map(doc.scaledCombinationCandidates.records.map(v=>[v.id,v]));let candidateCount=0;
for(const f of x.records){
 assert.notEqual(f.cls,'raft');
 for(const [i,s] of f.stations.entries())for(const [j,c] of s.components.entries())for(const v of c.baselines){
  const orig=staticMaps.get(v.caseId).get(f.id),stat=orig.I?(i===0?orig.I:orig.J)[j]:orig.stations[i].values[j];
  close(v.staticValue,stat);
  for(const a of v.branches){
   const old=scaled.get(f.id).stations[i].components[j].baselines[0].branches.find(v=>v.branchId===a.branchId);close(a.EX,old.EX);close(a.EY,old.EY);
   const vals=[];for(const [wx,wy] of [[1,.3],[.3,1]])for(const sx of [-1,1])for(const sy of [-1,1])vals.push(stat+sx*wx*a.EX+sy*wy*a.EY);
   close(a.min,Math.min(...vals));close(a.max,Math.max(...vals));checked+=5;candidateCount+=8;
  }
 }
}
assert.equal(x.candidateCount,candidateCount);
for(const v of [doc,e,x])for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false,k);
assert.equal(x.combinedContactVerified,false);assert.equal(x.simultaneousVector,false);
console.log(JSON.stringify({model:name,checked,candidateCount,partCount:x.partCount,matchedCaseCount:x.matchedCaseCount,maxUError,sourceAudit:e.sourceAudit,verticalFactor:e.verticalFactor,snowMass:doc.snowMass,independentMass,cases:e.cases.map(({staticResult,...v})=>({...v,equilibriumError:staticResult?.equilibriumError,globalError:staticResult?.globalAudit.maxRelativeResidual})),negatives,special,blockedEvery,changedHash,documentBytes:Buffer.byteLength(JSON.stringify(doc))},null,2));
