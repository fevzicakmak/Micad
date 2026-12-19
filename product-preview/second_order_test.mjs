import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const run=new Function(readFileSync(new URL('./second_order.js',import.meta.url),'utf8')+'\nreturn secondOrderDiagnostic')();
const locks={designAllowed:false,normVerified:false,adequacyConfirmed:false},req={modelHash:'m',inputHash:'i',optionHash:'o'},matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a?.[k]===b?.[k]),ident={...locks,...req};
const axes=['X','Y'],g=10,parameters={SDS:1,SD1:.4,TA:.08,TB:.4,TL:6,damping:.05,I:1,X:{R:8,D:3},Y:{R:5,D:2}},profile={confirm:true,source:'synthetic RDI',I:1,X:parameters.X,Y:parameters.Y,scale:{confirm:true,source:'synthetic periods',irregularity:'UNKNOWN',X:{Tp:1,TpA:.25},Y:{Tp:.2,TpA:.2},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'synthetic foundation'}}};
const sum=a=>a.reduce((s,v)=>s+v,0),near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const levels=[0,3,7],w=[100,50],mass=w.map(v=>v/g),name=i=>'Kat '+i;
const floors=mass.map((massT,i)=>({floor:i,name:name(i),levelZM:levels[i+1],massT}));
const id=(f,j)=>'F'+f+(j?'W':'C'),manifest=mass.flatMap((_,i)=>[{element:id(i,0),cls:'column',sourceFloor:i},{element:id(i,1),cls:'wall',sourceFloor:i}]);
const srows=[{key:'raft',floor:null,massT:20},{key:'base',zM:0,floor:null,massT:2},...floors.map(v=>({...v,key:'level:'+v.floor,zM:v.levelZM}))];
function sa(T,a){let A=parameters.TA,B=parameters.TB;const elastic=T<A?.4+.6*T/A:T<=B?1:T<=6?.4/T:2.4/T**2,rd=parameters[a];return elastic/(T<=B?rd.D+(rd.R-rd.D)*T/B:rd.R)}
function scale(axis,massT,modalKN,status){
 const {Tp,TpA}=profile.scale[axis],limitS=1.4*TpA,periodS=Math.min(Tp,limitS),spectralKN=massT*g*sa(periodS,axis),minKN=.04*massT*g,equivalentKN=Math.max(spectralKN,minKN);
 return {...locks,status,scaleApplied:false,axis,massT,modalKN,Tp,TpA,limitS,periodS,periodClipped:Tp>limitS,spectralKN,minKN,equivalentKN,irregularity:'UNKNOWN',candidates:[.8,.9].map(gammaE=>{const beta=Math.max(1,gammaE*equivalentKN/modalKN);return {gammaE,beta,scaledModalKN:beta*modalKN}})};
}
const driftScales=(s,p,a,G)=>s.candidates.map(({gammaE,beta})=>{const driftEquivalentKN=s.massT*G*sa(s.Tp,a);return {gammaE,forceBeta:beta,driftBeta:Math.max(1,gammaE*driftEquivalentKN/s.modalKN),RI:p[a].R/p.I,unclippedPeriodS:s.Tp,driftEquivalentKN}});
function fixture(){
 const m=structuredClone(manifest),rows=structuredClone(srows),physicalLevels={...ident,status:'PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC',baseZ:0,levelsM:levels.slice(),rows,manifest:m,raftMassT:20,baseUpperMassT:2,levelMassT:15,wholeMassT:37};
 function story(axis,i,factor=1,shearFactor=1){
  const heightM=levels[i+1]-levels[i],cutZM=(levels[i+1]+levels[i])/2;
  // Two wall endpoints vs one column. Equal-element mean is deliberately
  // different from raw endpoint mean: [0.01, 0.05, 0.09] -> .04 vs .05.
  const delta=[.01,.05,.09].map(x=>x*factor*(i===1?.5:1)),pairs=delta.map((deltaCqcM,j)=>({element:id(i,j>0),cls:j?'wall':'column',xyM:[j,1],lowerDofs:[20*i+2*j+1,20*i+2*j+2],upperDofs:[20*i+2*j+9,20*i+2*j+10],deltaCqcM,ratio:deltaCqcM/heightM}));
  const shearCqcKN=([30,15][i])*shearFactor;
  return {floor:i,name:name(i),heightM,cutZM,elementKeys:[id(i,0),id(i,1)],pairs,maxDeltaM:Math.max(...delta),maxRatio:Math.max(...delta)/heightM,shearCqcKN,restoringCqcKN:shearCqcKN,maxModalEquilibriumError:0};
 }
 const reduction={...ident,status:'DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC',scaleApplied:false,parameters:structuredClone(parameters),profile:structuredClone(profile),directions:axes.map(axis=>({axis,stories:mass.map((_,i)=>{const s=story(axis,i,axis==='X'?1:.25);return {floor:i,name:s.name,heightM:s.heightM,shear:{status:'REDUCED_SECTION_DIAGNOSTIC',zM:s.cutZM,cqcKN:s.shearCqcKN,restoringCqcKN:s.restoringCqcKN},drift:{status:'REDUCED_ENDPOINT_DIAGNOSTIC',pairs:s.pairs,maxDeltaM:s.maxDeltaM,maxRatio:s.maxRatio}}})}))};
 const physicalBase={...ident,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',baseZ:0,declaration:structuredClone(profile.scale.base),scaleApplied:false,massT:16,baseUpperMassT:1,raftMassT:20,wholeMassT:37,buildingHeightM:7,directions:axes.map((axis,k)=>{
  const sc=scale(axis,16,10,'CONDITIONAL_PHYSICAL_BASE_SCALE');
  return {axis,scale:sc,modalKN:10,restoringCqcKN:10,projectedLevelMassT:15,scaledStories:sc.candidates.map(b=>({gammaE:b.gammaE,beta:b.beta,stories:reduction.directions[k].stories.map(s=>({...s,shear:{...s.shear,status:'CONDITIONAL_SCALED_SECTION',cqcKN:s.shear.cqcKN*b.beta,restoringCqcKN:s.shear.restoringCqcKN*b.beta},drift:{...s.drift,status:'CONDITIONAL_SCALED_ENDPOINT',pairs:s.drift.pairs.map(p=>({...p,deltaCqcM:p.deltaCqcM*b.beta,ratio:p.ratio*b.beta}))}}))}))};
 })};
 const fullEccentric={...ident,status:'CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC',fullShiftAuthorized:false,profile:{confirm:true,source:'synthetic mass'},floorMass:structuredClone(floors),levelMassT:15,wholeMassT:37,remainingMassT:22,baseShareMassT:2,raftMassT:20,caseDirections:axes.flatMap(axis=>['0','+','-'].map(suffix=>{
  const id='E'+axis+suffix,s=scale(axis,16,12,'CONDITIONAL_GEOMETRIC_BASE_SCALE'),d=(axis==='X'?1:.25)*(suffix==='+'?3:suffix==='-'?2:1),shear=suffix==='+'?2:1;
  return {...ident,id,axis,geometryHash:'geom',contactHash:'contact',scale:s,restoringCqcKN:s.modalKN,storyCase:{id,axis,status:'CONDITIONAL_ECCENTRIC_STORY_CASE',branches:driftScales(s,parameters,axis,g),stories:mass.map((_,i)=>story(axis,i,d,shear)),eql:{status:'CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY',conditionalContactCompatible:suffix!=='-',contactChangeDofs:suffix==='-'?[1]:[]}}};
 }))};
 return {locks:{...locks},req:{...req},physicalBase,fullEccentric,reduction,physicalLevels,parameters:structuredClone(parameters),g,matches,driftScales};
}
const r=run(fixture());assert.equal(r.status,'CONDITIONAL_SECOND_ORDER_INDICATOR',r.reason);assert.equal(r.material.status,'RC_ONLY_CONDITIONAL_APPLICABILITY');assert.equal(r.designAllowed,false);assert.equal(r.initialStaticContactCompatibleAll,false);assert.equal(r.stabilityVerified,false);assert.equal(r.actionMagnificationApplied,false);
near(r.weights[0].cumulativeWeightKN,150);near(r.weights[1].cumulativeWeightKN,50);near(r.directions[0].limitTheta,.09);near(r.directions[1].limitTheta,.096);
let checks=0;
for(const a of r.directions)for(const b of a.branches){
 assert.equal(b.cases.length,4);assert.equal(b.cases[0].id,'FLEX_'+a.axis);let tmax=0;
 for(const c of b.cases)for(const row of c.stories){
  const scale=(a.axis==='X'?1:.25)*(c.id.endsWith('+')?3:c.id.endsWith('-')?2:1)*(row.floor?.5:1),delta=.04*scale,expected=delta*row.driftBeta*row.cumulativeWeightKN/(row.scaledShearKN*row.heightM);
  near(row.avgUnscaledDeltaM,delta);near(row.avgSampleUnscaledDeltaM,.05*scale);near(row.avgReducedDeltaM,delta*row.driftBeta);near(row.theta,expected);near(row.thetaUnscaled,expected*row.forceBeta/row.driftBeta);near(row.thetaEqualSample,expected*1.25);assert.equal(row.elementCount,2);assert.equal(row.sampleCount,3);tmax=Math.max(tmax,expected);checks+=6;
 }
 near(b.thetaMax,tmax);near(b.betaII,Math.max(1,.88+.5*a.R/a.D*tmax));assert.equal(b.thresholdExceeded,tmax>a.limitTheta);checks+=2;
}
assert.ok(r.directions[0].branches[0].cases[0].stories[0].driftBeta<r.directions[0].branches[0].cases[0].stories[0].forceBeta);
const y=r.directions[1];assert.ok(y.branches.every(b=>b.cases.every(c=>c.stories.every(s=>s.forceBeta===s.driftBeta))));
const declared=fixture();declared.materialDeclaration={material:'RC',materialSource:'synthetic concrete'};assert.equal(run(declared).material.status,'DECLARED_RC_UNVERIFIED');
const changes=[
 a=>a.fullEccentric.caseDirections.pop(),a=>a.fullEccentric.caseDirections[0].id='EX+',a=>a.fullEccentric.caseDirections[0].geometryHash='other',a=>a.fullEccentric.caseDirections[0].contactHash='other',a=>a.fullEccentric.caseDirections[0].inputHash='stale',
 a=>a.fullEccentric.caseDirections[0].storyCase.stories[0].pairs[0].upperDofs=[100,101],a=>a.fullEccentric.caseDirections[0].storyCase.stories[0].pairs[0].deltaCqcM=-1,a=>a.fullEccentric.caseDirections[0].storyCase.stories[0].pairs.pop(),
 a=>a.fullEccentric.caseDirections[0].storyCase.branches[0].driftBeta=3,a=>a.fullEccentric.caseDirections[0].storyCase.branches[1].gammaE=.8,a=>a.fullEccentric.caseDirections[0].storyCase.stories[0].shearCqcKN=0,a=>a.fullEccentric.caseDirections[0].storyCase.stories[0].cutZM+=.1,
 a=>a.physicalLevels.rows[2].massT+=2,a=>a.physicalLevels.rows[0].massT+=2,a=>a.physicalLevels.inputHash='old',a=>a.physicalLevels.manifest.pop(),a=>a.physicalLevels.levelsM[1]=0,a=>a.physicalBase.declaration.kind='BASEMENT',
 a=>a.physicalBase.directions[0].scaledStories[0].stories[0].shear.cqcKN*=2,a=>a.reduction.directions[0].stories[0].drift.pairs[0].cls='wall',a=>a.reduction.directions[0].stories[0].drift.pairs[1]=a.reduction.directions[0].stories[0].drift.pairs[0],
 a=>a.parameters.X.R=0,a=>a.parameters.SD1=0,a=>a.g=0,a=>a.locks.designAllowed=true,a=>a.materialDeclaration={material:'STEEL',materialSource:'bad'},a=>a.fullEccentric.caseDirections[0].storyCase.eql.contactChangeDofs=[5]
];
for(const [i,fn] of changes.entries()){const a=fixture();fn(a);const b=run(a);assert.equal(b.status,'BLOCKED','negative '+i+' '+JSON.stringify(b));assert.equal(b.designAllowed,false);}
console.log(JSON.stringify({status:'OK',independentNumericChecks:checks,negativeScenarios:changes.length,conditionalThetaMax:r.directions.map(a=>a.branches.map(b=>b.thetaMax)),candidateBetaII:r.directions.map(a=>a.branches.map(b=>b.betaII)),weights:r.weights.map(x=>x.cumulativeWeightKN)}));
