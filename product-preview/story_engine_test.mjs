import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic story response test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
const doc=api.solve(input,opts);
// Reassemble independently and directly evaluate each reported physical cut
// and node pair from the solver eigenvectors, not from the response report.
const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1);
const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},d=modal69e.prepare(r,p.m),e=sparse68tnSolve(d,8);
const independent=doc.storyResponse.directions.map((axis,k)=>axis.stories.map(q=>{
 const c=q.shear.zM,ids=p.m.nodes.filter(n=>n.xyzM[2]>c).map(n=>n.dofs[k]-1);
 const shear=e.modes.map((m,j)=>ids.reduce((v,id)=>v+d.fullMassDiagonal[id]*m.fullVector[id],0)*m.participation[k]*doc.spectrum.directions[k].modes[j].SaG*a.r.mass.gravity);
 const pairs=q.drift.pairs.map(pair=>e.modes.map((m,j)=>(m.fullVector[pair.upperDofs[k]-1]-m.fullVector[pair.lowerDofs[k]-1])*m.participation[k]*doc.spectrum.directions[k].modes[j].SaG*a.r.mass.gravity/m.lambda));
 return {shear,pairs};
}));
// Independent 2-story shear frame: two 1t masses, two 1 kN/m springs,
// exact eigenvalues (3 +/- sqrt(5))/2, eigenvector [1-lambda, 1].
const nodes=[0,3,6].map((z,i)=>({xyzM:[0,0,z],dofs:Array.from({length:6},(_,j)=>i*6+j+1)}));
const owners=[{key:'c0',floor:0},{key:'c1',floor:1}],classes={c0:'column',c1:'column'},floors=[{name:'1'},{name:'2'}],ph={status:'PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC',levelsM:[0,3,6]};
const elem=owners.map((v,i)=>({element:v.key,kind:'frame',dofs:[...nodes[i].dofs,...nodes[i+1].dofs]}));
const upper=[];for(let k of [0,1])for(let i of [0,1]){const x=nodes[i].dofs[k],y=nodes[i+1].dofs[k];upper.push([x,x,1],[x,y,-1],[y,y,1])}
const rows=[0,1].map(k=>({rhs:0,terms:[{dof:nodes[0].dofs[k],coef:1}]}));
const mesh={m:{n:18,nodes,rows,upper},els:elem};
const dim={fullDofs:18,fullMassDiagonal:Array.from({length:18},(_,i)=>i>=6&&i%6<2?1:0),translationAxes:Array.from({length:18},(_,i)=>i%6<3?i%6:-1)};
const ee={modes:[(3-Math.sqrt(5))/2,(3+Math.sqrt(5))/2].map((lambda,i)=>{
 const norm=Math.hypot(1-lambda,1),q=[(1-lambda)/norm,1/norm],v=Array(18).fill(0);v[6]=q[0];v[12]=q[1];
 return {mode:i+1,lambda,fullVector:v,participation:[q[0]+q[1],0,0]};
})};
const sp={directions:['X','Y'].map(axis=>({axis,modes:[{SaG:1},{SaG:.5}]})),correlation:[[1,0],[0,1]]};
const simple=api.storyResponse({classes},mesh,dim,ee,sp,owners,floors,ph,10);
const badConstraint=api.storyResponse({classes},{...mesh,m:{...mesh.m,rows:[...rows,{rhs:0,terms:[{dof:1,coef:1},{dof:7,coef:-1}]}]}},dim,ee,sp,owners,floors,ph,10);
// Invalid station pairing: same FE labels but a displaced endpoint.
const badNodes=structuredClone(nodes);badNodes[1].xyzM[0]=.1;
const badPair=api.storyResponse({classes},{...mesh,m:{...mesh.m,nodes:badNodes}},dim,ee,sp,owners,floors,ph,10);
const badK=api.storyResponse({classes},{...mesh,m:{...mesh.m,upper:upper.map(([i,j,v])=>[i,j,2*v])}},dim,ee,sp,owners,floors,ph,10);
return {doc,independent,simple,badConstraint,badPair,badK};}
`;
const name=process.argv[2]??'R1';
const {doc,independent,simple,badConstraint,badPair,badK}=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const report=doc.storyResponse;
assert.equal(report.status,'ELASTIC_STORY_RESPONSE_DIAGNOSTIC',JSON.stringify(report));
assert.equal(report.modeCount,8);assert.ok(report.maxEquilibriumError<2e-5);
const cqc=(v,C)=>Math.sqrt(Math.max(0,v.reduce((s,x,i)=>s+v.reduce((t,y,j)=>t+x*y*C[i][j],0),0)));
const close=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
for(const [k,axis] of report.directions.entries()){
 assert.equal(axis.stories.length,name==='R1'?1:2);
 for(const [i,q] of axis.stories.entries()){
  assert.equal(q.drift.pairs.length,name==='R1'?4:12);assert.ok(q.shear.zM>q.lowerZ&&q.shear.zM<q.upperZ);
  assert.ok(q.shear.maxConstraintError<1e-9);assert.ok(q.shear.cqcKN>0);
  for(const [j,m] of q.shear.modes.entries()){
   close(m.inertiaKN,independent[k][i].shear[j]);close(m.inertiaKN,m.restoringKN,2e-5);
  }
  close(q.shear.cqcKN,cqc(independent[k][i].shear,doc.spectrum.correlation));
  for(const [j,p] of q.drift.pairs.entries()){
   for(const [l,m] of p.modes.entries()){close(m.deltaM,m.upperM-m.lowerM);close(m.deltaM,independent[k][i].pairs[j][l]);}
   close(p.deltaCqcM,cqc(independent[k][i].pairs[j],doc.spectrum.correlation));
  }
  close(q.drift.maxDeltaM,Math.max(...q.drift.pairs.map(p=>p.deltaCqcM)));close(q.drift.maxRatio,q.drift.maxDeltaM/q.heightM);
  if(name==='W2-offset')assert.ok(q.drift.pairs.some(p=>p.cls==='wall'));
 }
}
assert.equal(simple.status,'ELASTIC_STORY_RESPONSE_DIAGNOSTIC');
for(const i of [0,1]){
 const expected=[(3-Math.sqrt(5))/2,(3+Math.sqrt(5))/2].map((l,j)=>{
  const q=[1-l,1],gamma=(q[0]+q[1])/(q[0]**2+q[1]**2),a=10*(j?.5:1);
  return {V:a*gamma*(i?q[1]:q[0]+q[1]),delta:a*gamma/l*(i?q[1]-q[0]:q[0])};
 });
 const q=simple.directions[0].stories[i];
 close(q.shear.cqcKN,Math.hypot(...expected.map(x=>x.V)));close(q.drift.maxDeltaM,Math.hypot(...expected.map(x=>x.delta)));
 for(const [j,m] of q.shear.modes.entries())close(m.inertiaKN,expected[j].V);
 for(const [j,m] of q.drift.pairs[0].modes.entries())close(m.deltaM,expected[j].delta);
}
assert.equal(badConstraint.directions[0].stories[0].shear.status,'BLOCKED');
assert.equal(badPair.directions[0].stories[0].drift.status,'BLOCKED');
assert.equal(badK.directions[0].stories[0].shear.status,'BLOCKED');
for(const out of [doc,report,simple,badConstraint,badPair,badK])for(const key of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(out[key],false);
console.log(JSON.stringify({model:name,report,independent,simple,negatives:{crossingConstraint:badConstraint.directions[0].stories[0].shear,unmatchedEndpoint:badPair.directions[0].stories[0].drift,badStiffness:badK.directions[0].stories[0].shear}},null,2));
