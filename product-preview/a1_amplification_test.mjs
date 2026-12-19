import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const {a1AmplificationPlan:run,storyIrregularityDiagnostic:story}=new Function(read('./story_irregularity.js')+'\n'+read('./a1_amplification.js')+'\nreturn {a1AmplificationPlan,storyIrregularityDiagnostic}')();
const locks={designAllowed:false,normVerified:false,adequacyConfirmed:false},req={modelHash:'m',inputHash:'i',optionHash:'o'},matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k]);
const floorMass=[0,1].map(i=>({floor:i,name:'Kat '+i,boundsM:[0,0,4,5],widthXM:4,widthYM:5,centerM:[2,2.5]}));
function fixture(){
 const caseDirections=['EX+','EX-','EY+','EY-'].map(id=>{
  const axis=id[1],sign=id[2]==='+'?1:-1;
  const offsets=floorMass.map(f=>{const dxM=axis==='Y'?sign*.2:0,dyM=axis==='X'?sign*.25:0;return {floor:f.floor,dxM,dyM,shiftedCenterM:[2+dxM,2.5+dyM]}});
  const stories=floorMass.map((f,i)=>{const vals=i===0?(id==='EX+'?[1,3]:[2,2]):(id==='EY-'?[1,1.5]:[1,1]);const pairs=vals.map((v,j)=>({element:'c'+j,xyM:j?[3,4]:[1,1],lowerDofs:[1+j],upperDofs:[3+j],deltaM:v*.001}));return {floor:i,name:f.name,heightM:3,coverageVerified:true,expectedPairCount:2,pairs}});
  const irregularity=story({locks,caseId:id,axis,modelKind:'RIGID_EQUIVALENT_STATIC_CONDITIONAL',stories});
  return {...locks,...req,id,axis,contactHash:'t',geometryHash:'g',storyCase:{status:'CONDITIONAL_ECCENTRIC_STORY_CASE',id,axis,eql:{status:'CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY',equilibriumError:1e-12,conditionalContactCompatible:true,contactChangeDofs:[],offsets,stories,irregularity}}};
 });
 return {locks:{...locks},req:{...req},caseDirections,floorMass:structuredClone(floorMass),matches};
}
const calc=(fn=()=>{})=>{const a=fixture();fn(a);return run(a)},near=(a,b)=>assert.ok(Math.abs(a-b)<1e-11);
const p=calc();assert.equal(p.status,'CONDITIONAL_A1_AMPLIFICATION_PLAN',p.reason);assert.equal(p.amplifiedFloorCount,1);near(p.rows[0].eta,1.5);near(p.rows[0].factor,1.5625);near(p.rows[0].amplifiedEccentricityXM,.3125);near(p.rows[0].amplifiedEccentricityYM,.390625);near(p.rows[1].eta,1.2);near(p.rows[1].factor,1);near(p.rows[0].b2.eta,2);assert.equal(p.rows[0].b2.thresholdExceeded,false);
const update=(a,id,floor,delta)=>{const c=a.caseDirections.find(v=>v.id===id),e=c.storyCase.eql;e.stories[floor].pairs.forEach((v,j)=>v.deltaM=delta[j]);e.irregularity=story({locks,caseId:id,axis:c.axis,modelKind:'RIGID_EQUIVALENT_STATIC_CONDITIONAL',stories:e.stories})};
const extreme=calc(a=>{update(a,'EX+',0,[0,.0041]);update(a,'EX+',1,[.001,.001])});assert.equal(extreme.status,'CONDITIONAL_A1_AMPLIFICATION_PLAN',extreme.reason);near(extreme.rows[0].eta,2);near(extreme.rows[0].factor,(2/1.2)**2);assert.equal(extreme.rows[0].b2.thresholdExceeded,true);
const contact=calc(a=>{const e=a.caseDirections[0].storyCase.eql;e.conditionalContactCompatible=false;e.contactChangeDofs=[7]});assert.equal(contact.status,p.status);assert.equal(contact.conditionalContactCompatible,false);
const tests=[a=>a.caseDirections.pop(),a=>a.caseDirections[1].id='EX+',a=>a.caseDirections[0].inputHash='stale',a=>a.caseDirections[1].geometryHash='bad',a=>a.caseDirections[1].contactHash='bad',a=>a.caseDirections[0].storyCase.eql.offsets[0].dyM=.35,a=>a.caseDirections[0].storyCase.eql.offsets[0].shiftedCenterM=[2,2],a=>a.caseDirections[0].storyCase.eql.stories[0].pairs.pop(),a=>a.caseDirections[0].storyCase.eql.irregularity.stories[0].a1.eta=1,a=>update(a,'EX+',0,[-.001,.003]),a=>a.floorMass[0].widthYM=0,a=>a.caseDirections[0].storyCase.eql.equilibriumError=1,a=>a.locks.designAllowed=true];
for(const fn of tests){const r=calc(fn);assert.equal(r.status,'BLOCKED',JSON.stringify(r));assert.equal(r.designAllowed,false)}
console.log(JSON.stringify({status:'OK',positiveScenarios:3,negativeScenarios:tests.length,exactThresholds:3,amplifiedFactor:p.rows[0].factor,maximumSupportedFactor:extreme.rows[0].factor}));
