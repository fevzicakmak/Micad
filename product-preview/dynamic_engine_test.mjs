import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic dynamic integration test',confirm:true,h:200,psi:casePsi,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),opts={modeCount:4,eccentric:true,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
let rejected=0;for(const v of [{...opts,SDS:''},{...opts,SD1:0},{...opts,source:''},{...opts,modeCount:17},{...opts,confirm:false}])try{miniCadDynamicProduct.options(v)}catch{rejected++}
const req=miniCadDynamicProduct.request(input,opts);
const doc=miniCadDynamicProduct.solve(input,opts);
const checks=[[.9,.04],[.96],[.98],[.5,.48]].map(v=>miniCadDynamicProduct.adequacy(v));
let invalidCoverage=false;try{miniCadDynamicProduct.adequacy([.8,.3])}catch{invalidCoverage=true}
const optionChanged=miniCadDynamicProduct.request(input,{...opts,eccentric:false});
const altered=miniCadDynamicProduct.request(input,{...opts,SDS:1.1});
let stale=false;try{miniCadDynamicProduct.request({...input,static:{...input.static,modelHash:'stale'}},opts)}catch{stale=true}
// Independent one-mode arithmetic checks: CQC of one term equals its magnitude.
// At T=0.2 s (plateau) Sa=1g with SDS=1; 2t and g=10 => 20kN.
const simple=miniCadDynamicProduct.spectrum({modes:[{mode:1,periodS:.2,effectiveMassT:[2,3,0]},{mode:2,periodS:.5,effectiveMassT:[0,0,0]}]}, {...opts,modeCount:2},10);
return {doc,checks,invalidCoverage,eccentricOptionChanged:!miniCadDynamicProduct.matches(req,optionChanged),rejected,stale,matches:miniCadDynamicProduct.matches(doc,req),alteredMatches:miniCadDynamicProduct.matches(doc,altered),simple};
`;
const name=process.argv[2]??'R1',psi=Number(process.argv[3]??.3);
const {doc,checks,invalidCoverage,eccentricOptionChanged,rejected,stale,matches,alteredMatches,simple}=new Function('self','postMessage','caseName','casePsi',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name,psi);
assert.equal(rejected,5);assert.equal(stale,true);assert.equal(matches,true);assert.equal(alteredMatches,false);
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(doc[k],false);
assert.equal(doc.modes.length,4);assert.ok(doc.contact.equilibriumError<1e-7);assert.ok(doc.contact.active>0);assert.ok(doc.modes.every(m=>m.residual<1e-6));
assert.ok(Math.abs(simple.directions[0].totalModelInertiaCqcKN-20)<1e-10);
assert.ok(Math.abs(simple.directions[1].totalModelInertiaCqcKN-30)<1e-10);
assert.equal(invalidCoverage,true);assert.equal(eccentricOptionChanged,true);
assert.deepEqual(checks.map(v=>v.status),['BELOW_95','OMITTED_3_PERCENT_UNRESOLVED','DIAGNOSTIC_THRESHOLDS_REACHED','DIAGNOSTIC_THRESHOLDS_REACHED']);
assert.deepEqual(checks[3].significantModes,[1,2]);
const coverage=doc.modalCoverage;
assert.equal(coverage.adequacyConfirmed,false);
assert.equal(coverage.status,'DIAGNOSTIC_ONLY');
assert.ok(coverage.whole.every(v=>v.threshold95Reached&&v.omittedAbove3Excluded));
assert.ok(coverage.upper.every(v=>!v.threshold95Reached&&!v.omittedAbove3Excluded));
const partition=doc.massPartition;
assert.equal(partition.status,'SOURCE_OWNER_PARTITION_DIAGNOSTIC',partition.reason);
assert.equal(partition.designAllowed,false);assert.equal(partition.normVerified,false);assert.equal(partition.adequacyConfirmed,false);
assert.ok(partition.raftMassT>0&&partition.upperMassT>0);
assert.ok(Math.abs(partition.raftMassT+partition.upperMassT-partition.wholeMassT)<1e-7);
assert.ok(partition.maxNodeErrorT<1e-7);assert.ok(partition.maxModeErrorKN<1e-4);
assert.equal(partition.rows.filter(r=>r.key==='raft').length,1);
// Independent hand-calculated rectangular raft: R1 5×5 m, W2-offset 9×5 m,
// thickness 0.5 m, gamma 25 kN/m³, additional G=1 and Q=2 kN/m².
// Do not infer the expected mass from the analytical mesh or its ledger.
const area=name==='R1'?25:45;
const raft=partition.rows.find(r=>r.key==='raft');
assert.ok(Math.abs(raft.GKN-area*(.5*25+1))<1e-7);
assert.ok(Math.abs(raft.QKN-area*2)<1e-7);
assert.ok(Math.abs(raft.massT-area*(.5*25+1+psi*2)/partition.gravity)<1e-7);
assert.equal(partition.psi,psi);
assert.deepEqual(partition.rows.filter(r=>r.key!=='raft').map(r=>r.floor),name==='R1'?[0]:[0,1]);
for(const [i,d] of partition.directions.entries()){
  assert.equal(d.axis,doc.spectrum.directions[i].axis);
  assert.ok(Math.abs(d.totalModelCqcKN-doc.spectrum.directions[i].totalModelInertiaCqcKN)<1e-4);
  // Independent CQC matrix multiplication over signed modal contributions.
  const cqc=values=>Math.sqrt(Math.max(0,values.reduce((sum,x,j)=>sum+values.reduce((t,y,k)=>t+x*y*doc.spectrum.correlation[j][k],0),0)));
  assert.ok(Math.abs(d.upperCqcKN-cqc(d.modes.map(m=>m.upperKN)))<1e-7);
  assert.ok(Math.abs(d.raftCqcKN-cqc(d.modes.map(m=>m.raftKN)))<1e-7);
  assert.ok(Math.abs(d.totalModelCqcKN-cqc(d.modes.map(m=>m.totalKN)))<1e-7);
  for(const row of d.ownerCqcKN)assert.ok(Math.abs(row.valueKN-cqc(d.modes.map(m=>m.contributions.find(v=>v.key===row.key).inertiaKN)))<1e-7);
  for(const m of d.modes){
    assert.ok(Math.abs(m.totalKN-m.upperKN-m.raftKN)<1e-7);
    assert.ok(Math.abs(m.contributions.reduce((t,v)=>t+v.inertiaKN,0)-m.totalKN)<1e-7);
  }
}
for(const [i,row] of coverage.upper.entries()){
  const expected=partition.directions[i].modes.reduce((s,m)=>s+m.contributions.filter(v=>v.key!=='raft').reduce((a,b)=>a+b.gammaPart,0)**2,0)/coverage.upperInfluenceNormT;
  assert.ok(Math.abs(row.cumulativeRatio-expected)<1e-10);
  assert.ok(Math.abs(row.omittedRatioUpper-(1-expected+1e-6))<1e-10);
}
const ex=doc.eccentric;
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','fullShiftAuthorized','adequacyConfirmed','normVerified'])assert.equal(ex[k],false);
if(name==='R1'){
  assert.equal(ex.status,'PARTIAL_RIGID_SLAB_ECCENTRIC_DIAGNOSTIC',ex.reason);
  assert.deepEqual(ex.cases.map(v=>v.id),['RIGID_ZERO','EX+','EX-','EY+','EY-']);
  assert.ok(ex.movedMassT>0&&ex.movedMassT<partition.upperMassT);
  assert.ok(ex.unshiftedMassT>partition.raftMassT);
  assert.ok(Math.abs(ex.movedMassT+ex.unshiftedMassT-partition.wholeMassT)<1e-7);
  assert.equal(ex.floorMass.length,1);
  assert.ok(Math.abs(ex.floorMass[0].widthXM-3.7)<1e-10&&Math.abs(ex.floorMass[0].widthYM-3.7)<1e-10);
  const actual=ex.cases.map(v=>[v.offsets[0].dxM,v.offsets[0].dyM]);
  const expected=[[0,0],[0,.185],[0,-.185],[.185,0],[-.185,0]];
  assert.ok(actual.every((v,i)=>v.every((x,k)=>Math.abs(x-expected[i][k])<1e-10)));
  for(const c of ex.cases){
    assert.ok(c.residuals.every(v=>v<1e-6));
    assert.ok(c.periodsS.every(v=>Number.isFinite(v)&&v>0));
    assert.ok(c.offsets.every(v=>v.shiftedCenterM.every((x,k)=>Math.abs(x-ex.floorMass[0].centerM[k]-[v.dxM,v.dyM][k])<1e-10)));
  }
  // Symmetric reference: +/− periods agree; either shift changes T1.
  for(const [i,j] of [[1,2],[3,4]])assert.ok(ex.cases[i].periodsS.every((v,k)=>Math.abs(v-ex.cases[j].periodsS[k])<1e-6));
  assert.ok(ex.cases.slice(1).every(c=>Math.abs(c.periodsS[0]-ex.cases[0].periodsS[0])>1e-4));
}else{
  assert.equal(ex.status,'BLOCKED');assert.match(ex.reason,/birden fazla döşeme/);assert.equal(ex.cases,undefined);
}
console.log(JSON.stringify({model:name,psi,coverage:doc.modalCoverage,eccentric:doc.eccentric,partition:{status:partition.status,raftMassT:partition.raftMassT,upperMassT:partition.upperMassT,wholeMassT:partition.wholeMassT,maxNodeErrorT:partition.maxNodeErrorT,maxModeErrorKN:partition.maxModeErrorKN,rows:partition.rows,directions:partition.directions.map(d=>({axis:d.axis,upperCqcKN:d.upperCqcKN,raftCqcKN:d.raftCqcKN,totalModelCqcKN:d.totalModelCqcKN}))},periods:doc.modes.map(m=>m.periodS),residuals:doc.modes.map(m=>m.residual),ratio:doc.cumulativeRatio,contact:doc.contact,forces:doc.spectrum.directions.map(x=>x.totalModelInertiaCqcKN),rejected,stale,matches,alteredMatches,designAllowed:doc.designAllowed},null,2));
