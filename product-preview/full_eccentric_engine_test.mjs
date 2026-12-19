// Independently reconstruct point-mass eccentric matrices and response
// envelope without calling the production mass projection/CQC/combiner.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic full eccentric test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),geometry=amBuild(),owners=geometry.elements;
const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:v.floor===M.floors.length-1?.6:0}));
const earth=owners.filter(v=>v.type==='Perde').map((v,i)=>{const ring=geometry.surfaces.find(x=>x.element===v.key).ring,dx=ring[1][0]-ring[0][0],dy=ring[1][1]-ring[0][1],len=Math.hypot(dx,dy),p=i===0?.05:0;return {element:v.key,hx:p*dy/len,hy:-p*dx/len}});
const profile={confirm:true,source:'Synthetic coefficients',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:{confirm:true,source:'Synthetic periods',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'Synthetic no basement'}}};
const effects={confirm:true,separateFromGravity:true,dts:'3',localExclusion:false,verticalSource:'Synthetic DTS 3',snowSource:'Synthetic uniform roof pressure',earthSource:'Synthetic signed normal pressure',snow,earth};
const driftInput={confirm:true,DD2Confirmed:true,sameSiteSoil:true,DD3:{SDS:.5,SD1:.10,source:'Synthetic DD3 same site'},material:'RC',materialSource:'Synthetic RC reference',connection:caseName==='R1'?'ATTACHED':'FLEXIBLE_DOCUMENTED',connectionSource:'Synthetic partition detail',flexibleTestConfirmed:caseName!=='R1'};
const opts={driftLimit:driftInput,modeCount:8,eccentric:true,fullEccentric:{confirm:true,source:'Synthetic floor footprint / mass relocation'},adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum',confirm:true,reduction:profile,effects};
const sum=a=>a.reduce((s,x)=>s+x,0),dot=(a,b)=>sum(a.map((x,i)=>x*b[i])),mv=(A,x)=>A.map(row=>dot(row,x)),norm=a=>Math.sqrt(sum(Array.from(a,x=>x*x)));
let checked=0,maxError=0,maxEigenResidual=0,maxPeriodError=0;const close=(a,b,t=1e-8,label='')=>{assert.ok(Number.isFinite(a)&&Number.isFinite(b),label+' nonfinite '+a+' / '+b);const er=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));maxError=Math.max(maxError,er);checked++;assert.ok(er<=t,label+' '+a+' != '+b+' relative '+er)};
const massRows=(T,diag,axes)=>T.map((row,i)=>({row,m:diag[i],axis:axes[i]}));
const rowDot=(a,q)=>sum(a.map(([j,c])=>q[j]*c));
function pointRow(a,rot,c){const r=new Map(a);for(const [j,v] of rot)r.set(j,(r.get(j)||0)+c*v);return [...r].filter(v=>v[1]!==0).sort((a,b)=>a[0]-b[0])}
function matrixFromRows(rows){const M=new Map();for(const {row,m} of rows)if(m>0)for(const [i,a] of row)for(const [j,b] of row)if(j>=i){const k=i+':'+j;M.set(k,(M.get(k)||0)+m*a*b)}return M}
function matvec(rows,q){const ret=new Float64Array(q.length);for(const [a,b,v] of rows){ret[a-1]+=v*q[b-1];if(a!==b)ret[b-1]+=v*q[a-1]}return ret}
const rowsFromMatrix=M=>[...M.entries()].filter(v=>v[1]!==0).map(([k,v])=>[...k.split(':').map(v=>Number(v)+1),v]);
function SaR(T,axis){const A=.2*opts.SD1/opts.SDS,B=opts.SD1/opts.SDS,L=6,{R,D}=profile[axis],Sa=T<A?opts.SDS*(.4+.6*T/A):T<=B?opts.SDS:T<=L?opts.SD1/T:opts.SD1*L/T**2,Ra=T<=B?D+(R/profile.I-D)*T/B:R/profile.I;return Sa/Ra}
function cqc(v,periods){let z=0;for(let i=0;i<v.length;i++)for(let j=0;j<v.length;j++){const r=Math.min(periods[i],periods[j])/Math.max(periods[i],periods[j]),rho=8*.05**2*(1+r)*r**1.5/((1-r*r)**2+4*.05**2*r*(1+r)**2);z+=v[i]*v[j]*rho}return Math.sqrt(Math.max(0,z))}
function directStation(f,q){
 const x=f.dofs.map(i=>q[i-1]);if(f.kind==='frame'){
  const force=mv(f.Kglobal,x),loc=Array.from({length:4},(_,i)=>mv(f.axes,force.slice(3*i,3*i+3))).flat();return [loc.slice(0,6).map(v=>-v),loc.slice(6)];
 }
 const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2)),{u,v,normal}=b.axes,uv=[],w=[];
 for(let i=0;i<3;i++){const q=x.slice(6*i,6*i+3),rot=x.slice(6*i+3,6*i+6);uv.push(dot(u,q),dot(v,q));w.push(dot(normal,q),-dot(v,rot),dot(u,rot))}
 const [[,],[L],[xx,yy]]=b.localXYM,ex=(uv[2]-uv[0])/L,ey=((uv[5]-uv[1])-xx*(uv[3]-uv[1])/L)/yy,gamma=((uv[4]-uv[0])-xx*(uv[2]-uv[0])/L)/yy+(uv[3]-uv[1])/L,E=f.E*1000/(1-f.nu*f.nu)*b.thicknessM,N=[E*f.effective[0]*(ex+f.nu*ey),E*f.effective[0]*(ey+f.nu*ex),E*(1-f.nu)/2*f.effective[1]*gamma];
 return [0,1,2].map(i=>[...N,...mv(t.bendingD,mv(t.curvatureBAtGauss[i],w)),...mv(t.shearBAtGauss[i],w).map(v=>v*t.shearS)]);
}
const observations=[],casesIndependent={};let storyChecks=0,observedGravity,ampContext;
function observe({basis,massModel,e,offsets,floorMass,levelBins,axis,sign,r,p,caseDirections}){
 const {m,n,groups,T,diag,axes,K,reducedDofs}=basis,g=r.mass.gravity;observedGravity=g;
 assert.ok(levelBins.length===M.floors.length+2&&groups.length===M.floors.length&&floorMass.length===groups.length);
 assert.equal(e.modes.length,opts.modeCount);
 // Raw independent point masses from audited floor ledger. Each floor's
 // horizontal mass rows are recreated at all original XY coordinates,
 // not at the production aggregate COM+rotational inertia rows.
 const residual=new Map(),rows=[],baseZ=profile.scale.base.baseZM,cutZ=(baseZ+Math.min(...m.nodes.filter(v=>v.xyzM[2]>baseZ+1e-7).map(v=>v.xyzM[2])))/2;for(const b of levelBins.slice(0,2))for(const [id,v] of b.byNode)residual.set(id,(residual.get(id)||0)+v.mass);
 for(const node of m.nodes){const residualMass=residual.get(node.dofs[2])||0;for(const [k,id] of node.dofs.entries())rows.push({row:T[id-1],m:k===2?diag[id-1]:k<2?residualMass:0,axis:k<3?k:-1,cut:node.xyzM[2]>cutZ})}
 const independentFloors=[];
 for(const [i,f] of groups.entries()){
  const points=[...levelBins.find(b=>b.floor===f.floor).byNode.values()],mt=sum(points.map(v=>v.mass)),cx=sum(points.map(v=>v.mass*v.node.xyzM[0]))/mt,cy=sum(points.map(v=>v.mass*v.node.xyzM[1]))/mt,J=sum(points.map(v=>v.mass*((v.node.xyzM[0]-cx)**2+(v.node.xyzM[1]-cy)**2)));
  const fc=floorMass.find(v=>v.floor===f.floor),offset=offsets.find(v=>v.floor===f.floor),src=owners.filter(o=>o.floor===f.floor&&['Döşeme','Kolon','Kiriş','Perde'].includes(o.type));
  assert.ok(src.length&&src.every(v=>Array.isArray(v.bounds)));
  const widthX=(Math.max(...src.map(v=>v.bounds[2]))-Math.min(...src.map(v=>v.bounds[0])))/100,widthY=(Math.max(...src.map(v=>v.bounds[3]))-Math.min(...src.map(v=>v.bounds[1])))/100;
  close(fc.massT,mt,1e-9,'floor mass');close(fc.centerM[0],cx);close(fc.centerM[1],cy);close(fc.JzTM2,J);close(fc.widthXM,widthX,1e-9,'source width X');close(fc.widthYM,widthY,1e-9,'source width Y');
  const dx=axis==='Y'?.05*sign*widthX:0,dy=axis==='X'?.05*sign*widthY:0;
  close(offset.dxM,dx);close(offset.dyM,dy);close(offset.shiftedCenterM[0],cx+dx);close(offset.shiftedCenterM[1],cy+dy);close(offset.centroidJzTM2,J);close(offset.polarAboutAnchorTM2,sum(points.map(v=>v.mass*((v.node.xyzM[0]+dx-f.xyz[0])**2+(v.node.xyzM[1]+dy-f.xyz[1])**2))));
  const R=T[f.rot],X=T[f.ix],Y=T[f.iy],origin=f.xyz;
  for(const {node,mass} of points){const [x,y]=node.xyzM;rows.push({row:pointRow(X,R,-y-dy+origin[1]),m:mass,axis:0,cut:true},{row:pointRow(Y,R,x+dx-origin[0]),m:mass,axis:1,cut:true})}
  independentFloors.push({floor:f.floor,massT:mt,centerM:[cx,cy],JzTM2:J,widthXM:widthX,widthYM:widthY,dxM:dx,dyM:dy});
 }
 const Mref=matrixFromRows(rows),Mactual=new Map(massModel.M.map(([a,b,v])=>[(a-1)+':'+(b-1),v])),mref=rowsFromMatrix(Mref);
 assert.equal(massModel.reducedDofs,reducedDofs);
 let maxMatrixError=0;for(const k of new Set([...Mref.keys(),...Mactual.keys()])){const a=Mref.get(k)||0,b=Mactual.get(k)||0;close(a,b,1e-8,'mass matrix '+k);maxMatrixError=Math.max(maxMatrixError,Math.abs(a-b))}
 const total=[0,1,2].map(k=>sum(rows.filter(v=>v.axis===k).map(v=>v.m)));total.forEach((v,k)=>{close(v,e.totalDirectionalMassT[k]);close(v,sum(m.nodes.map(node=>diag[node.dofs[k]-1])))});
 const periods=e.modes.map(v=>v.periodS),modeData=e.modes.map(v=>{
  const q=v.reducedVector,ku=matvec(K,q),mu=matvec(mref,q),er=norm(ku.map((x,i)=>x-v.lambda*mu[i]))/Math.max(1e-20,norm(ku)+v.lambda*norm(mu));assert.ok(er<1e-6,'independent eigen residual '+er);maxEigenResidual=Math.max(maxEigenResidual,er);close(dot(q,mu),1,1e-7,'independent M norm');
  const gamma=[0,1,2].map(k=>sum(rows.filter(z=>z.axis===k).map(z=>z.m*rowDot(z.row,q))));gamma.forEach((x,k)=>close(x,v.participation[k],1e-7,'independent participation'));
  return {q,physical:T.slice(0,n).map(row=>rowDot(row,q)),gamma,lambda:v.lambda,periodS:v.periodS};
 });
 // Second eigensolve of the independently assembled point-row mass matrix
 // on the smaller reference. W2 also checks every mode residual and norm
 // directly above, independent of the compact production representation.
 if(caseName==='R1'){
  const independent=sparse68tnSolve({...massModel,fullDofs:rows.length,T:rows.map(v=>v.row),fullMassDiagonal:rows.map(v=>v.m),translationAxes:rows.map(v=>v.axis),M:mref},opts.modeCount);
  independent.modes.forEach((v,i)=>{close(v.periodS,periods[i],1e-6,'independent eigensolve period');maxPeriodError=Math.max(maxPeriodError,Math.abs(v.periodS-periods[i]))});
 }
 const target=new Map(p.els.filter(v=>['column','wall'].includes(r.classes[v.element])).map(v=>[v.id,v]));
 for(const cd of caseDirections){
  const k=cd.axis==='X'?0:1;assert.equal(cd.id,'E'+cd.axis+(sign===0?'0':sign>0?'+':'-'));
  const Sa=modeData.map(v=>SaR(v.periodS,cd.axis));
  const u=modeData.map((mode,i)=>mode.physical.map(x=>x*mode.gamma[k]*Sa[i]*g/mode.lambda));
  const dirs=cd.parts;assert.equal(dirs.length,target.size);const independentParts={};
  for(const v of dirs){const el=target.get(v.id);assert.ok(el&&v.cls===r.classes[el.element]);const responses=u.map(v=>directStation(el,v)),stations=v.stations.map((s,i)=>s.cqc.map((a,j)=>{const want=cqc(responses.map(v=>v[i][j]),periods);close(a,want,1e-7,'direct '+cd.id+' '+el.id+' '+s.at+' '+j);return want}));independentParts[v.id]=stations}
  const scale=cd.scale,cutMass=sum(rows.filter(v=>v.axis===k&&v.cut).map(v=>v.m)),cutModal=modeData.map((v,i)=>sum(rows.filter(z=>z.axis===k&&z.cut).map(z=>z.m*rowDot(z.row,v.q)))*v.gamma[k]*Sa[i]*g),modalKN=cqc(cutModal,periods);
  close(scale.massT,cutMass,1e-8,'cut mass');close(scale.modalKN,modalKN,1e-7,'independent rigid cut modal CQC');
  const prof=profile.scale[cd.axis],eq=Math.max(scale.massT*g*SaR(Math.min(prof.Tp,1.4*prof.TpA),cd.axis),.04*scale.massT*g*profile.I*opts.SDS);
  close(scale.equivalentKN,eq);const beta={};for(const c of scale.candidates){beta[c.gammaE]=Math.max(1,c.gammaE*eq/modalKN);close(c.beta,beta[c.gammaE]);close(c.scaledModalKN,c.beta*modalKN)};
  const sc=cd.storyCase;assert.equal(sc.status,'CONDITIONAL_ECCENTRIC_STORY_CASE');
  const eqs=sc.eql,projected=sum(independentFloors.map(v=>v.massT)),levelZ=i=>levelBins.find(b=>b.floor===groups[i].floor).zM,weighted=sum(independentFloors.map((v,i)=>v.massT*(levelZ(i)-baseZ)));
  close(eqs.projectedMassT,projected);close(eqs.V,Math.max(projected*g*SaR(Math.min(prof.Tp,1.4*prof.TpA),cd.axis),.04*projected*g*profile.I*opts.SDS));
  close(eqs.roofKN,.0075*groups.length*eqs.V);
  for(const f of eqs.forces)close(f.forceKN,(eqs.V-eqs.roofKN)*independentFloors[f.floor].massT*(levelZ(f.floor)-baseZ)/weighted+(f.floor===groups.length-1?eqs.roofKN:0));
  const rhs=new Float64Array(reducedDofs);
  for(const f of eqs.forces){const fl=groups[f.floor],fc=independentFloors[f.floor],rot=T[fl.rot],row=k===0?pointRow(T[fl.ix],rot,-fc.centerM[1]-fc.dyM+fl.xyz[1]):pointRow(T[fl.iy],rot,fc.centerM[0]+fc.dxM-fl.xyz[0]);for(const [j,a] of row)rhs[j]+=a*f.forceKN;}
  // Independent RHS at translated COM; reconstruct physical displacement
  // using the existing sparse factor primitive, not the production case solve.
  const H=sparse63eRows(K,reducedDofs),D=Float64Array.from(H,(r,i)=>1/Math.sqrt(r.get(i))),A=H.map((r,i)=>new Map([...r].map(([j,v])=>[j,v*D[i]*D[j]]))),fac=contact61rFactor(A,0,{work:0,limit:240000000,stored:0,factors:0,peak:0});
  assert.ok(fac);const q=Array.from(contact61rBack(fac,Float64Array.from(rhs,(v,i)=>v*D[i])),(v,i)=>v*D[i]),staticU=T.slice(0,n).map(row=>rowDot(row,q));
  for(const br of sc.branches){close(br.driftBeta,Math.max(1,br.gammaE*scale.massT*g*SaR(prof.Tp,cd.axis)/modalKN));close(br.RI,profile[cd.axis].R/profile.I);}
  for(const [i,s] of sc.stories.entries()){
   const before=checked,above=m.nodes.filter(v=>v.xyzM[2]>s.cutZM).map(v=>v.dofs[k]-1),restoring=u.map(v=>{const ku=matvec(m.upper,v);return sum(above.map(j=>ku[j]))});
   close(s.shearCqcKN,cqc(restoring,periods),2e-5,'independent physical cut');close(s.restoringCqcKN,s.shearCqcKN,2e-5);
   const er=eqs.stories[i],sk=matvec(m.upper,staticU);
   close(er.appliedKN,sum(eqs.forces.filter(f=>groups[f.floor].z>s.cutZM).map(v=>v.forceKN)));close(er.restoringKN,sum(above.map(j=>sk[j])),1e-7);
   for(const [j,p] of s.pairs.entries()){
    close(p.deltaCqcM,cqc(u.map(v=>v[p.upperDofs[k]-1]-v[p.lowerDofs[k]-1]),periods),1e-7,'independent paired drift');
    close(er.pairs[j].deltaM,staticU[p.upperDofs[k]-1]-staticU[p.lowerDofs[k]-1],1e-7,'independent signed EQL drift');
   }
   const ar=eqs.irregularity.stories[i],vals=er.pairs.map(p=>Math.abs(p.deltaM)),avg=(Math.max(...vals)+Math.min(...vals))/2;
   close(ar.averageDeltaM,avg);if(ar.a1.status!=='BLOCKED')close(ar.a1.eta,Math.max(...vals)/avg);
   for(const b of ar.b2.comparisons)if(b.status!=='BLOCKED')close(b.eta,(avg/s.heightM)/eqs.irregularity.stories[b.floor].averageRatio);
   storyChecks+=checked-before;
  }
  casesIndependent[cd.id]={axis:cd.axis,parts:independentParts,beta,story:sc};
 }
 if(axis==='NONE')ampContext={basis,independentFloors,contacts:r.solutions[0].contacts};
 observations.push({axis,sign,periods,floorMass:independentFloors,total,maxMatrixError,independentModes:caseName==='R1'});
}
const doc=api.solve(input,opts,()=>{},observe),env=doc.eccentricEnvelope;
assert.equal(env?.status,'CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE', JSON.stringify({eccentric:doc.eccentric?.reason,env:env?.reason,observations:observations.length}));
assert.equal(doc.fullEccentric.status,'CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC');assert.equal(doc.fullEccentric.fullShiftAuthorized,false);assert.equal(observations.length,5);assert.deepEqual(Object.keys(casesIndependent).sort(),['EX0','EX+','EX-','EY0','EY+','EY-'].sort());
const se=doc.eccentricStory,ms=doc.modalSufficiency;assert.equal(se.status,'CONDITIONAL_ECCENTRIC_STORY_ENVELOPE',se.reason);assert.equal(se.driftLimitStatus,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC');assert.equal(se.normativeIrregularityVerified,false);assert.equal(se.irregularityCases.length,6);
assert.equal(ms.status,'DIAGNOSTIC_INCOMPLETE',ms.reason);assert.equal(ms.directions.length,8);assert.equal(ms.coverageScopeComplete,true);assert.equal(ms.allChecksReached,false);
for(const d of ms.directions){assert.equal(d.retainedCount,8);assert.ok(d.boundary);close(d.cumulativeRatio,sum(d.modalFractions));assert.equal(d.threshold95Reached,d.cumulativeRatio>=.95);}
for(const d of se.directions){const base=doc.reduction.directions.find(v=>v.axis===d.axis),fb=doc.physicalBase.directions.find(v=>v.axis===d.axis),prof=profile.scale[d.axis],alt=Object.values(casesIndependent).filter(v=>v.axis===d.axis);
 for(const [i,s] of d.stories.entries())for(const [j,b] of s.branches.entries()){
  const bs=base.stories[i],g=observedGravity;
  const driftBeta=Math.max(1,b.gammaE*fb.scale.massT*g*SaR(prof.Tp,d.axis)/fb.scale.modalKN),RI=profile[d.axis].R/profile.I;
  const f=fb.scale.candidates.find(v=>v.gammaE===b.gammaE);
  close(b.shearCqcKN,Math.max(bs.shear.cqcKN*f.beta,...alt.map(v=>v.story.stories[i].shearCqcKN*v.beta[b.gammaE])));
  for(const [k,p] of b.pairs.entries())close(p.effectiveDeltaM,Math.max(bs.drift.pairs[k].deltaCqcM*driftBeta*RI,...alt.map(v=>v.story.stories[i].pairs[k].deltaCqcM*v.story.branches[j].driftBeta*RI)),1e-6);
 }}
// Independent 4.34 arithmetic at the declared (unclipped) Tp and at the
// independently selected retained physical-cut dominant mode. The source
// envelope above was already reconstructed from station end displacements.
const dl=doc.driftLimit;
assert.equal(dl.status,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC',dl.reason);assert.equal(dl.directions.length,2);
const SaElastic=(t,sds,sd1)=>{const a=.2*sd1/sds,b=sd1/sds;return t<a?sds*(.4+.6*t/a):t<=b?sds:t<=6?sd1/t:6*sd1/t**2;};
let driftChecks=0,driftExceeded=0,maxUtilization=0;const expectedLimit=caseName==='R1'?.008:.016;
for(const d of dl.directions){
 const before=checked,fb=doc.physicalBase.directions.find(v=>v.axis===d.axis),source=se.directions.find(v=>v.axis===d.axis),tp=profile.scale[d.axis].Tp;
 const cut=fb.modes.reduce((a,b)=>b.gammaPart**2>a.gammaPart**2?b:a),cutLambda=SaElastic(cut.periodS,.5,.1)/SaElastic(cut.periodS,1,.4);
 const lambda=d.axis==='X'?.25:.5;
 close(d.declaredDominantPeriodS,tp);close(d.lambda,lambda);close(d.cutLambda,cutLambda);assert.equal(d.retainedCutDominant.mode,cut.mode);close(d.retainedCutDominant.periodS,cut.periodS);
 assert.equal(d.stories.length,source.stories.length);
 for(const [i,s] of d.stories.entries()){
  assert.equal(s.floor,source.stories[i].floor);assert.equal(s.branches.length,source.stories[i].branches.length);
  for(const [j,b] of s.branches.entries()){
   const ub=source.stories[i].branches[j],want=ub.maxEffectiveRatio*lambda,util=want/expectedLimit;
   close(b.gammaE,ub.gammaE);close(b.weightedRatio,want);close(b.limitRatio,expectedLimit);close(b.utilization,util);close(b.cutWeightedRatio,ub.maxEffectiveRatio*cutLambda);close(b.cutUtilization,ub.maxEffectiveRatio*cutLambda/expectedLimit);
   assert.equal(b.thresholdExceeded,want>expectedLimit);assert.equal(b.criticalCase,ub.criticalCase);assert.equal(b.criticalElement,ub.criticalElement);assert.deepEqual(b.criticalXYM,ub.criticalXYM);
   if(b.thresholdExceeded)driftExceeded++;maxUtilization=Math.max(maxUtilization,util);
  }
 }
 driftChecks+=checked-before;
}
assert.equal(dl.exceededCount,driftExceeded);assert.equal(dl.normVerified,false);assert.equal(dl.designAllowed,false);assert.equal(dl.adequacyConfirmed,false);
// Independently derive Dbi from the four initial static results, then
// rebuild each changed COM moment RHS and check physical K forces and signed
// endpoint drifts. This is not an eigensolve or modal amplification.
const aa=doc.fullEccentric.a1Amplification,b3=doc.b3;assert.equal(aa.status,'CONDITIONAL_AMPLIFIED_EQUIVALENT_STATIC_DIAGNOSTIC',aa.reason);assert.equal(aa.cases.length,4);assert.equal(aa.modalAmplificationApplied,false);assert.equal(aa.designAllowed,false);assert.equal(aa.normVerified,false);
assert.equal(b3.status,'CONDITIONAL_B3_GEOMETRY_DIAGNOSTIC',b3.reason);assert.equal(b3.candidateCount,0);assert.equal(b3.unresolvedCount,0);assert.equal(b3.checkedCount,caseName==='R1'?4:16);assert.equal(b3.normativeIrregularityVerified,false);
const pre=api.b3Preflight(input,api.request(input,opts));assert.deepEqual(pre,b3);
const cid=['EX+','EX-','EY+','EY-'],initial=cid.map(id=>doc.fullEccentric.caseDirections.find(v=>v.id===id).storyCase.eql);
assert.equal(aa.initialContactCompatible,initial.every(x=>x.conditionalContactCompatible));
const ampBefore=checked,ampFactors=[];
for(const [i,f] of aa.plan.rows.entries()){
 const rows=initial.map(e=>{const v=e.stories[i].pairs.map(p=>Math.abs(p.deltaM)),max=Math.max(...v),avg=(max+Math.min(...v))/2;return {eta:max/avg,avg:avg/e.stories[i].heightM}}),eta=Math.max(...rows.map(v=>v.eta)),fac=eta>1.2?(eta/1.2)**2:1;
 close(f.eta,eta);close(f.factor,fac);ampFactors.push(fac);assert.equal(f.sourceCase,cid[rows.findIndex(v=>v.eta===eta)]);
 const neighbors=[i-1,i+1].filter(j=>j>=0&&j<aa.plan.rows.length);
 if(neighbors.length){const ratios=neighbors.flatMap(j=>initial.map((e,k)=>{const x=e.stories[j].pairs.map(p=>Math.abs(p.deltaM));return rows[k].avg/((Math.max(...x)+Math.min(...x))/2/e.stories[j].heightM)}));close(f.b2.eta,Math.max(...ratios));}else assert.equal(f.b2.status,'NOT_APPLICABLE');
}
const {basis:ab,independentFloors:ifloors,contacts:acontacts}=ampContext,{m:am,n:an,groups:ag,T:at,K:ak,reducedDofs:ar}=ab;
const ah=sparse63eRows(ak,ar),ad=Float64Array.from(ah,(r,i)=>1/Math.sqrt(r.get(i))),aA=ah.map((r,i)=>new Map([...r].map(([j,v])=>[j,v*ad[i]*ad[j]]))),af=contact61rFactor(aA,0,{work:0,limit:240000000,stored:0,factors:0,peak:0});assert.ok(af);
for(const c of aa.cases){
 const ix=cid.indexOf(c.initialId),e=initial[ix],k=c.axis==='X'?0:1,sgn=c.initialId.endsWith('+')?1:-1,rhs=new Float64Array(ar);
 close(c.V,e.V);
 for(const [i,f] of c.forces.entries()){
  const fl=ag[i],fc=ifloors[i],dx=k===1?sgn*.05*fc.widthXM*ampFactors[i]:0,dy=k===0?sgn*.05*fc.widthYM*ampFactors[i]:0;
  close(f.dxM,dx);close(f.dyM,dy);close(f.shiftedCenterM[0],fc.centerM[0]+dx);close(f.shiftedCenterM[1],fc.centerM[1]+dy);close(f.forceKN,e.forces[i].forceKN);close(f.addedTorsionKNM,f.forceKN*(k===0?-dy:dx));
  const rot=at[fl.rot],row=k===0?pointRow(at[fl.ix],rot,-fc.centerM[1]-dy+fl.xyz[1]):pointRow(at[fl.iy],rot,fc.centerM[0]+dx-fl.xyz[0]);for(const [j,a] of row)rhs[j]+=a*f.forceKN;
 }
 const q=Array.from(contact61rBack(af,Float64Array.from(rhs,(v,i)=>v*ad[i])),(v,i)=>v*ad[i]),u=at.slice(0,an).map(row=>rowDot(row,q)),ku=matvec(am.upper,u);
 for(const st of c.stories){const above=am.nodes.filter(v=>v.xyzM[2]>st.cutZM).map(v=>v.dofs[k]-1);close(st.restoringKN,sum(above.map(j=>ku[j])),1e-7);close(st.appliedKN,sum(c.forces.filter(f=>ag[f.floor].z>st.cutZM).map(v=>v.forceKN)));
  for(const p of st.pairs)close(p.deltaM,u[p.upperDofs[k]-1]-u[p.lowerDofs[k]-1],1e-7);
 }
 const changed=acontacts.filter(c=>[c.downM-u[c.dof-1],c.downM+u[c.dof-1]].some(v=>Math.abs(v)<=1e-8||(v>0)!==(c.state==='COMPRESSION'))).map(c=>c.dof);
 assert.deepEqual(c.contactChangeDofs,changed);assert.equal(c.conditionalContactCompatible,changed.length===0);
}
const ampChecks=checked-ampBefore;if(caseName==='W2-offset')assert.ok(ampFactors.some(v=>v>1));else assert.ok(ampFactors.every(v=>v===1));
// 4.35: independently compute the arithmetic from the verified paired
// displacement and section results, taking one mean per source member.
// Never combine independently controlling displacement and shear cases.
const so=doc.secondOrder,vr=doc.verticalRequirement;
assert.equal(so.status,'CONDITIONAL_SECOND_ORDER_INDICATOR',so.reason);
assert.equal(so.designAllowed,false);assert.equal(so.normVerified,false);
assert.equal(vr.status,'DECLARED_DTS_OUTSIDE_4_4_3_1',vr.reason);assert.equal(vr.normVerified,false);
const highReq=api.request(input,{...opts,effects:{...effects,dts:'1',localExclusion:true}}),highB3=api.b3Preflight(input,highReq);
const highVr=verticalRequirementDiagnostic({locks:{designAllowed:false,normVerified:false},req:highReq,geometry:amBuild(),classes:input.classes,floors:M.floors,footprintCm:source=>shape(source),b3:highB3,dts:'1',declaredExclusion:true});
assert.equal(highVr.status,'SPECIAL_VERTICAL_SCOPE_UNRESOLVED',highVr.reason);assert.equal(highVr.candidateCount,0);assert.ok(highVr.unresolvedCount>0);assert.equal(highVr.approximationBlocked,true);assert.equal(highVr.canApplyApproximation,false);

const soBefore=checked,soMax=[];
for(const direction of so.directions){
 const axis=direction.axis,dp=profile[axis],fp=profile.scale[axis],limit=.12*dp.D/(.5*dp.R);
 const flex=doc.reduction.directions.find(v=>v.axis===axis),cut=doc.physicalBase.directions.find(v=>v.axis===axis);
 close(direction.limitTheta,limit);
 for(const branch of direction.branches){
  let maximum=-Infinity,criticalCase=null,criticalFloor=null;const gamma=branch.gammaE;
  assert.equal(branch.cases.length,4);assert.deepEqual(branch.cases.map(v=>v.id).sort(),['FLEX_'+axis,'E'+axis+'0','E'+axis+'+','E'+axis+'-'].sort());
  for(const c of branch.cases){
   const rigid=casesIndependent[c.id],isFlex=c.id.startsWith('FLEX_'),scale=isFlex?cut.scale:doc.fullEccentric.caseDirections.find(v=>v.id===c.id).scale;
   const betaV=Math.max(1,gamma*Math.max(scale.massT*observedGravity*SaR(Math.min(fp.Tp,1.4*fp.TpA),axis),.04*scale.massT*observedGravity*profile.I*opts.SDS)/scale.modalKN);
   const betaD=Math.max(1,gamma*scale.massT*observedGravity*SaR(fp.Tp,axis)/scale.modalKN);
   for(const row of c.stories){
    const i=row.floor,source=isFlex?flex.stories[i]:rigid.story.stories[i],pairs=isFlex?source.drift.pairs:source.pairs;
    const elements=new Map();for(const q of pairs){if(!elements.has(q.element))elements.set(q.element,[]);elements.get(q.element).push(q.deltaCqcM)}
    const avg=sum([...elements.values()].map(a=>sum(a)/a.length))/elements.size*betaD;
    const shear=(isFlex?source.shear.cqcKN:source.shearCqcKN)*betaV,W=sum(ifloors.slice(i).map(v=>v.massT))*observedGravity,theta=avg*W/(shear*source.heightM);
    close(row.levelWeightKN,ifloors[i].massT*observedGravity);close(row.cumulativeWeightKN,W);close(row.avgReducedDeltaM,avg);close(row.scaledShearKN,shear);close(row.forceBeta,betaV);close(row.driftBeta,betaD);close(row.theta,theta);assert.equal(row.elementCount,elements.size);assert.equal(row.sampleCount,pairs.length);
    if(theta>maximum){maximum=theta;criticalCase=c.id;criticalFloor=i;}
   }
  }
  close(branch.thetaMax,maximum);close(branch.betaII,maximum>limit?.88+.5*dp.R/dp.D*maximum:1);assert.equal(branch.thresholdExceeded,maximum>limit);
  close(branch.thetaMax,branch.cases.find(v=>v.id===branch.criticalCase).stories.find(v=>v.floor===branch.criticalFloor).theta);
  soMax.push({axis,gammaE:gamma,thetaMax:maximum,limitTheta:limit,betaII:branch.betaII,criticalCase:branch.criticalCase,criticalFloor:branch.criticalFloor});
 }
}
const secondOrderChecks=checked-soBefore;

assert.equal(env.basis,'EXTENDED_4_11_4_12');assert.equal(env.matchedCaseCount,2);
const statMap=new Map(doc.additionalEffects.cases.map(v=>[v.id,new Map([...v.staticResult.frames,...v.staticResult.shells].map(f=>[f.id,f]))])),flexMap=new Map(doc.reduction.elementActions.parts.map(v=>[v.id,v])),targets=doc.modalElementActions.parts.filter(v=>v.cls==='column'||v.cls==='wall');
assert.equal(env.records.length,targets.length);assert.deepEqual(env.records.map(v=>v.id).sort(),targets.map(v=>v.id).sort());
let count=0,recorded=0,components=0,criticalRigid=0;
for(const f of env.records){assert.ok(['column','wall'].includes(f.cls));const flex=flexMap.get(f.id);
 for(const [i,s] of f.stations.entries())for(const [j,c] of s.components.entries()){
  components++;assert.equal(c.baselines.length,2);
  for(const b of c.baselines){
   const row=statMap.get(b.caseId).get(f.id),stat=row.I?(i===0?row.I:row.J)[j]:row.stations[i].values[j];close(b.staticValue,stat);
   for(const v of b.branches){
    const br=env.branches.find(c=>c.id===v.branchId),gamma=br.gammaE;
    const X=[{id:'FLEX_X',value:flex.stations[i].directions[0].cqc[j]*br.betaX},...['EX0','EX+','EX-'].map(id=>({id,value:casesIndependent[id].parts[f.id][i][j]*casesIndependent[id].beta[gamma]}))],Y=[{id:'FLEX_Y',value:flex.stations[i].directions[1].cqc[j]*br.betaY},...['EY0','EY+','EY-'].map(id=>({id,value:casesIndependent[id].parts[f.id][i][j]*casesIndependent[id].beta[gamma]}))],values=[];
    for(const x of X)for(const y of Y)for(const [wx,wy] of [[1,.3],[.3,1]])for(const sx of [-1,1])for(const sy of [-1,1])values.push(stat+sx*wx*x.value+sy*wy*y.value);
    close(v.EX,Math.max(...X.map(v=>v.value)),1e-7);close(v.EY,Math.max(...Y.map(v=>v.value)),1e-7);close(X.find(q=>q.id===v.EXCase)?.value,v.EX,1e-7);close(Y.find(q=>q.id===v.EYCase)?.value,v.EY,1e-7);close(v.min,Math.min(...values),1e-7);close(v.max,Math.max(...values),1e-7);
    if(v.EXCase!=='FLEX_X'||v.EYCase!=='FLEX_Y')criticalRigid++;
    count+=values.length;recorded+=8;
   }
  }
 }
}
assert.equal(env.candidateCount,count);assert.equal(env.recordedEnvelopeCandidateCount,recorded);assert.equal(env.componentCount,components);assert.ok(criticalRigid>0,'no rigid case controlled any diagnostic component');
for(const v of [doc,doc.fullEccentric,env])for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false,k);
assert.equal(env.combinedContactVerified,false);assert.equal(env.simultaneousVector,false);
const req=api.request(input,opts),reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}},negatives=[reject('no eccentric opt in',()=>api.options({...opts,eccentric:false})),reject('no explicit full proof',()=>api.options({...opts,fullEccentric:{...opts.fullEccentric,confirm:false}})),reject('blank proof source',()=>api.options({...opts,fullEccentric:{...opts.fullEccentric,source:''}})),reject('missing base declaration',()=>api.options({...opts,reduction:{...profile,scale:{...profile.scale,base:null}}}))];
negatives.push(reject('missing DD2 identity',()=>api.options({...opts,driftLimit:{...driftInput,DD2Confirmed:false}})),reject('missing DD3 source',()=>api.options({...opts,driftLimit:{...driftInput,DD3:{...driftInput.DD3,source:''}}})),reject('missing flexible proof',()=>api.options({...opts,driftLimit:{...driftInput,connection:'FLEXIBLE_DOCUMENTED',flexibleTestConfirmed:false}})),reject('drift without full eccentricity',()=>api.options({...opts,fullEccentric:null})));
assert.ok(negatives.every(v=>v.rejected),JSON.stringify(negatives));assert.ok(!api.matches(req,api.request(input,{...opts,driftLimit:{...driftInput,DD3:{...driftInput.DD3,SD1:.11}}})));assert.equal(api.options({...opts,driftLimit:null}).driftLimit,null);assert.ok(!api.matches(req,api.request(input,{...opts,fullEccentric:{...opts.fullEccentric,source:'Changed source'}})));
console.log(JSON.stringify({model:caseName,checked,storyChecks,driftChecks,ampChecks,ampFactors,secondOrderChecks,secondOrderMax:soMax,verticalRequirementStatus:vr.status,highVerticalRequirement:{status:highVr.status,candidateCount:highVr.candidateCount,unresolvedCount:highVr.unresolvedCount,approximationBlocked:highVr.approximationBlocked},amplification:{plan:aa.plan.rows,initialContactCompatible:aa.initialContactCompatible,conditionalContactCompatible:aa.conditionalContactCompatible,cases:aa.cases.map(v=>({id:v.id,forces:v.forces,contactChangeDofs:v.contactChangeDofs,equilibriumError:v.equilibriumError}))},b3:{status:b3.status,checked:b3.checkedCount,candidate:b3.candidateCount,unresolved:b3.unresolvedCount,continuous:b3.continuousCount,foundation:b3.foundationCount},driftExceeded,maxUtilization,driftLimit:dl.directions.map(v=>({axis:v.axis,lambda:v.lambda,cutLambda:v.cutLambda,declaredTp:v.declaredDominantPeriodS,cut:v.retainedCutDominant,stories:v.stories})),modalCoverage:ms.directions.map(v=>({id:v.id,ratio:v.cumulativeRatio,gap:v.boundaryStatus})),maxError,maxEigenResidual,maxPeriodError,candidateCount:count,recordedEnvelopeCandidateCount:recorded,partCount:env.partCount,componentCount:components,criticalRigid,observations,negatives,documentBytes:JSON.stringify(doc).length},null,2));
}`;
const name=process.argv[2]??'R1';new Function('self','postMessage','caseName','assert',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name,assert);
