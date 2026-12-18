import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const solve=new Function(readFileSync(new URL('./eccentric_candidates.js',import.meta.url),'utf8')+';return eccentricComponentEnvelope')();
const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,adequacyConfirmed:false,normVerified:false};
const req={modelHash:'m',inputHash:'i',optionHash:'o'},contactHash='t',geometryHash='g',id={...locks,...req,contactHash,geometryHash};
const matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k]);
const horizontal=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
const componentCandidates=(staticValue,EX,EY)=>{
 const values=horizontal.map(v=>staticValue+v.cx*EX+v.cy*EY),min=Math.min(...values),max=Math.max(...values);
 return {staticValue,EX,EY,values,min,max,minCase:horizontal[values.indexOf(min)].id,maxCase:horizontal[values.indexOf(max)].id};
};
const ps=['column','wall','beam','slab','raft'].map((cls,i)=>({id:'part'+i,element:'owner'+i,cls,order:['N','M'],units:['kN','kNm'],stations:[{at:'I'},{at:'J'}]}));
const scale=(axis,modalKN,equivalentKN,massT=9)=>({axis,massT,modalKN,equivalentKN,candidates:[.8,.9].map(gammaE=>{
 const beta=Math.max(1,gammaE*equivalentKN/modalKN);return {gammaE,beta,scaledModalKN:modalKN*beta};
})});
const axes=[scale('X',2,9),scale('Y',3,6)];
const branches=axes[0].candidates.map((v,i)=>({id:'gamma-'+v.gammaE,gammaE:v.gammaE,betaX:v.beta,betaY:axes[1].candidates[i].beta}));
const actions={...id,status:'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',scaleApplied:false,parts:ps};
const physicalBase={...id,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',massT:9,upperPartIds:ps.slice(0,-1).map(v=>v.id),directions:axes.map(s=>({axis:s.axis,modalKN:s.modalKN,scale:s}))};
const statics=(extended=false,onlyFirst=false)=>{
 const status=extended?'STATIC_EFFECTS_CONTACT_MATCHED':'MATCHED_PARTIAL_ELASTIC_CANDIDATES';
 const cases=[{id:'GQ',status,contactHash,equation:'4.11'},{id:'G09',status:onlyFirst?'BLOCKED':status,contactHash,equation:'4.12'}];
 return {...id,status:extended?'CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES':'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',cases,branches,scaleApplied:true,combinedContactVerified:false,simultaneousVector:false,
  records:ps.slice(0,-1).map((p,f)=>({id:p.id,element:p.element,cls:p.cls,stations:p.stations.map(({at},i)=>({at,components:p.order.map((key,j)=>({key,unit:p.units[j],baselines:cases.filter(v=>v.status===status).map((c,si)=>{
   const staticValue=(extended?-12:-5)+4*si+f+i-j;
   return {caseId:c.id,staticValue,branches:branches.map(v=>{
    const z=componentCandidates(staticValue,(2+i+f-j)*v.betaX,(3-i+f+j)*v.betaY);
    return {branchId:v.id,EX:z.EX,EY:z.EY,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase};
   })};
  })}))}))}))};
};
const scaled=statics(),extended=statics(true);
const ids=['EX0','EX+','EX-','EY0','EY+','EY-'];
const cases=ids.map((caseId,n)=>{
 const axis=caseId[1],s=scale(axis,3+n,4+(n%3)*4,7+n);
 return {...id,id:caseId,axis,scale:s,parts:ps.slice(0,2).map((p,f)=>({id:p.id,element:p.element,cls:p.cls,stations:p.stations.map(({at},i)=>({at,cqc:p.order.map((_,j)=>(f+i+j+n)%5+1+(n===i+j?5:0))}))}))};
});
const args={locks,req,physicalBase,scaled,extended,cases,actions,componentCandidates,matches};
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
function check(input){
 const result=solve(input),basis=input.extended.status==='NOT_REQUESTED'?input.scaled:input.extended;
 assert.equal(result.status,'CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE');
 assert.equal(result.basis,basis===input.scaled?'PARTIAL_GQ_G09':'EXTENDED_4_11_4_12');
 assert.deepEqual(result.records.map(v=>v.id),['part0','part1']);
 assert.equal(result.simultaneousVector,false);assert.equal(result.combinedContactVerified,false);
 for(const k of Object.keys(locks))assert.equal(result[k],false);
 let count=0,comparisons=0;
 for(const f of result.records)for(const [i,s] of f.stations.entries())for(const [j,c] of s.components.entries())for(const b of c.baselines)for(const v of b.branches){
  const old=basis.records.find(p=>p.id===f.id).stations[i].components[j].baselines.find(p=>p.caseId===b.caseId),branch=branches.find(p=>p.id===v.branchId),zero=old.branches.find(p=>p.branchId===v.branchId);
  close(b.staticValue,old.staticValue);
  const xx=[{id:'FLEX_X',value:zero.EX}],yy=[{id:'FLEX_Y',value:zero.EY}];
  for(const d of input.cases){
   const val=d.parts.find(p=>p.id===f.id).stations[i].cqc[j]*d.scale.candidates.find(p=>p.gammaE===branch.gammaE).beta;
   (d.axis==='X'?xx:yy).push({id:d.id,value:val});
  }
  const candidate=[];
  for(const x of xx)for(const y of yy)for(const wx of [1,.3])for(const sx of [-1,1])for(const sy of [-1,1])candidate.push(b.staticValue+sx*wx*x.value+sy*(wx===1?.3:1)*y.value);
  close(v.min,Math.min(...candidate));close(v.max,Math.max(...candidate));
  close(v.EX,Math.max(...xx.map(q=>q.value)));close(v.EY,Math.max(...yy.map(q=>q.value)));
  close(v.EX,xx.find(q=>q.id===v.EXCase).value);close(v.EY,yy.find(q=>q.id===v.EYCase).value);
  count+=candidate.length;comparisons+=7;
 }
 assert.equal(result.candidateCount,count);assert.equal(result.recordedEnvelopeCandidateCount*16,count);assert.equal(result.evaluatedDirectionPairs*128,count);
 return {candidateCount:count,comparisons,matchedCaseCount:result.matchedCaseCount};
}
const positives=[check(args),check({...args,extended:statics(true,true)}),check({...args,extended:{...locks,status:'NOT_REQUESTED'}})];
const negatives=[
 ['missing rigid case',a=>a.cases.pop()],
 ['duplicate rigid case',a=>a.cases[1].id='EX0'],
 ['wrong direction',a=>a.cases[0].axis='Y'],
 ['stale case',a=>a.cases[0].optionHash='bad'],
 ['wrong mesh',a=>a.cases[0].geometryHash='bad'],
 ['wrong contact',a=>a.cases[0].contactHash='bad'],
 ['case lock',a=>a.cases[0].designAllowed=true],
 ['case reused scale',a=>a.cases[2].scale.candidates[0].beta+=1],
 ['nonfinite scale',a=>a.cases[0].scale.modalKN=0],
 ['gamma mismatch',a=>a.cases[0].scale.candidates[0].gammaE=.7],
 ['missing wall',a=>a.cases[0].parts.pop()],
 ['extra beam',a=>a.cases[0].parts.push({...a.cases[0].parts[0],id:'part2',element:'owner2',cls:'beam'})],
 ['wrong owner',a=>a.cases[0].parts[0].element='wrong'],
 ['wrong station',a=>a.cases[0].parts[0].stations[0].at='J'],
 ['wrong component count',a=>a.cases[0].parts[0].stations[0].cqc.pop()],
 ['negative CQC',a=>a.cases[0].parts[0].stations[0].cqc[0]=-1],
 ['nonfinite CQC',a=>a.cases[0].parts[0].stations[0].cqc[0]=NaN],
 ['blocked requested extended',a=>a.extended.status='BLOCKED'],
 ['stale extended',a=>a.extended.inputHash='wrong'],
 ['wrong extended contact',a=>a.extended.cases[0].contactHash='wrong'],
 ['bad extended equation',a=>a.extended.cases[0].equation='4.12'],
 ['invalid prior envelope',a=>a.extended.records[0].stations[0].components[0].baselines[0].branches[0].min+=.1],
 ['changed extended horizontal',a=>{
  const b=a.extended.records[0].stations[0].components[0].baselines[0],v=b.branches[0];
  const z=componentCandidates(b.staticValue,v.EX+1,v.EY);
  Object.assign(v,{EX:z.EX,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase});
 }],
 ['extra raft in upper scope',a=>a.physicalBase.upperPartIds.push('part4')],
 ['static accepted case absent from one component',a=>a.extended.records[0].stations[0].components[0].baselines.pop()]
];
for(const [name,modify] of negatives){
 const {componentCandidates,matches,...rest}=args,a={...structuredClone(rest),componentCandidates,matches};
 modify(a);assert.throws(()=>solve(a),undefined,name);
}
console.log(JSON.stringify({status:'OK',positives,negativeCases:negatives.length,totalComparisons:positives.reduce((n,v)=>n+v.comparisons,0),representedCandidates:positives.reduce((n,v)=>n+v.candidateCount,0)}));
