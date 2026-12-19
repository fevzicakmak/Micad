import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic modal action test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true};
const doc=api.solve(input,opts),report=doc.modalElementActions;
// Reassemble and independently recover modal component vectors using the
// original element matrix and local CST constant-strain / DKMT operators.
const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1);
const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},d=modal69e.prepare(r,p.m),e=sparse68tnSolve(d,8),sp=api.spectrum(e,opts,a.r.mass.gravity),owners=amBuild().elements;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(A,x)=>A.map(row=>dot(row,x)),byId=new Map(p.els.map(f=>[f.id,f]));
let maxIndependentError=0,checked=0,selected=[];
for(const part of report.parts){
 const f=byId.get(part.id);
 if(!f||f.dofs.join()!==part.dofs.join())throw Error('part identity');
 for(const [k,axis] of sp.directions.entries())for(const [j,m] of e.modes.entries()){
  const factor=m.participation[k]*axis.modes[j].SaG*a.r.mass.gravity/m.lambda,x=f.dofs.map(id=>m.fullVector[id-1]*factor);
  let expected;
  if(f.kind==='frame'){
   const q=mv(f.Kglobal,x),loc=Array.from({length:4},(_,i)=>mv(f.axes,q.slice(3*i,3*i+3))).flat();
   expected=[loc.slice(0,6).map(v=>-v),loc.slice(6)];
  }else{
   const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
   const {u,v,normal}=b.axes,uv=[],w=[];
   for(let i=0;i<3;i++){const q=x.slice(6*i,6*i+3),rot=x.slice(6*i+3,6*i+6);uv.push(dot(u,q),dot(v,q));w.push(dot(normal,q),-dot(v,rot),dot(u,rot))}
   // Direct strain from affine displacement gradients in the actual local triangle.
   const [[,],[L],[xx,yy]]=b.localXYM,ex=(uv[2]-uv[0])/L,ey=((uv[5]-uv[1])-xx*(uv[3]-uv[1])/L)/yy,
    gamma=((uv[4]-uv[0])-xx*(uv[2]-uv[0])/L)/yy+(uv[3]-uv[1])/L,
    E=f.E*1000/(1-f.nu*f.nu)*b.thicknessM;
   const N=[E*f.effective[0]*(ex+f.nu*ey),E*f.effective[0]*(ey+f.nu*ex),E*(1-f.nu)/2*f.effective[1]*gamma];
   expected=[0,1,2].map(i=>[...N,...mv(t.bendingD,mv(t.curvatureBAtGauss[i],w)),...mv(t.shearBAtGauss[i],w).map(v=>v*t.shearS)]);
  }
  for(const [i,v] of expected.entries())for(const [c,q] of v.entries()){
   const actual=part.stations[i].directions[k].vectors[j][c],err=Math.abs(q-actual)/Math.max(1,Math.abs(q),Math.abs(actual));
   maxIndependentError=Math.max(maxIndependentError,err);checked++;
  }
 }
 if(!selected.some(v=>v.cls===part.cls))selected.push(part);
}
const fr={kind:'frame',...frame48([0,0,0],[200,0,0],30,40,[0,1,0],30000,.2,'euler'),from:[0,0,0],to:[2,0,0]};
const frOp=api.modalElementOperator(fr),axial=Array(12).fill(0),bend=Array(12).fill(0);axial[6]=.001;bend[7]=.001;
const axialResult=frOp.evaluate(axial),bendResult=frOp.evaluate(bend);
const xyz=[[0,0,0],[200,0,0],[0,100,0]],sh=api.modalElementOperator({kind:'shell',xyz,tCm:20,E:30000,nu:.2,effective:[1,1,1,1]});
const membrane=xyz.flatMap(([X,Y])=>[.001*X/100+.0004*Y/100,-.0002*Y/100,0,0,0,0]),
 curvature=xyz.flatMap(([X])=>[0,0,.5*.002*(X/100)**2,0,-.002*X/100,0]);
const membraneResult=sh.evaluate(membrane),curvatureResult=sh.evaluate(curvature);
const reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}};
const badStatic={...base,frames:base.frames.slice(1)};
const badPart={...p,els:p.els.map((f,i)=>i===1?{...f,id:p.els[0].id}:f)};
const firstFrame=p.els.find(x=>x.kind==='frame'),badK={...p,els:p.els.map(x=>x!==firstFrame?x:{...x,Kglobal:x.Kglobal.map((row,i)=>row.map((v,j)=>i===j?v+1e6:v))})};
const negatives=[reject('missing static part',()=>api.modalElementActions(r,p,d,e,sp,owners,badStatic,a.r.mass.gravity)),reject('duplicate part',()=>api.modalElementActions(r,badPart,d,e,sp,owners,base,a.r.mass.gravity)),reject('corrupted local/global stiffness',()=>api.modalElementActions(r,badK,d,e,sp,owners,base,a.r.mass.gravity))];
return {doc,maxIndependentError,checked,selected,axialResult,bendResult,membraneResult,curvatureResult,negatives};
}`;
const name=process.argv[2]??'R1';
const out=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const {doc,maxIndependentError,checked,selected,axialResult,bendResult,membraneResult,curvatureResult,negatives}=out,r=doc.modalElementActions;
const close=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
assert.equal(r.status,'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',r.reason);assert.equal(r.modeCount,8);
assert.equal(r.partCount,name==='R1'?176:396);assert.equal(r.elementCount,name==='R1'?10:35);
assert.ok(maxIndependentError<1e-7&&checked>10000);assert.ok(negatives.every(v=>v.rejected),JSON.stringify(negatives));
assert.ok(r.audit.every(v=>v.assemblyError<1e-7&&v.tangentError<1e-7&&v.equilibriumError<2e-5));
assert.equal(r.directionCombinationApplied,false);assert.equal(r.scaleApplied,false);
for(const v of [doc,r])for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false);
for(const p of r.parts)for(const s of p.stations)for(const v of s.directions){
 const V=v.vectors,C=doc.spectrum.correlation;
 for(let i=0;i<p.order.length;i++)for(let j=0;j<p.order.length;j++){
  let expected=0;for(let a=0;a<V.length;a++)for(let b=0;b<V.length;b++)expected+=V[a][i]*C[a][b]*V[b][j];
  close(v.covariance[i][j],expected,1e-7);if(i===j){close(v.cqc[i],Math.sqrt(Math.max(0,expected)));close(v.srss[i],Math.hypot(...V.map(x=>x[i])))}
 }
}
const E=30000*1000,area=.3*.4,L=2,I=.4*.3**3/12,delta=.001;
for(const v of axialResult.values){close(v[0],E*area*delta/L);v.slice(1).forEach(x=>close(x,0))}
close(bendResult.values[0][1],12*E*I/L**3*delta);close(bendResult.values[1][1],12*E*I/L**3*delta);
close(bendResult.values[0][5],6*E*I/L**2*delta);close(bendResult.values[1][5],-6*E*I/L**2*delta);
const Em=E*.2/(1-.2**2),D=E*.2**3/(12*(1-.2**2));
for(const v of membraneResult.values){[Em*(.001-.2*.0002),Em*(-.0002+.2*.001),Em*(1-.2)/2*.0004,0,0,0,0,0].forEach((x,i)=>close(v[i],x))}
for(const v of curvatureResult.values){[0,0,0,D*.002,D*.2*.002,0,0,0].forEach((x,i)=>close(v[i],x))}
const classes=[...new Set(r.elements.map(v=>v.cls))];assert.ok(['column','beam','slab','raft'].every(v=>classes.includes(v)));if(name==='W2-offset')assert.ok(classes.includes('wall'));
const {parts,...audit}=r;
console.log(JSON.stringify({model:name,report:audit,maxIndependentError,checked,selected,analytical:{axialResult,bendResult,membraneResult,curvatureResult},negatives,documentBytes:Buffer.byteLength(JSON.stringify(doc))},null,2));
