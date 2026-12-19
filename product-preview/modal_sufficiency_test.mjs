import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const code=readFileSync(new URL('./modal_sufficiency.js',import.meta.url),'utf8'),
 diagnostic=new Function(code+'\nreturn modalSufficiencyDiagnostic;')();
const locks=Object.freeze({realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,fullShiftAuthorized:false,adequacyConfirmed:false,designAllowed:false,normVerified:false}),
 req={modelHash:'model',inputHash:'input',optionHash:'options'},matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k]);
const axes=[['EX0','X'],['EX+','X'],['EX-','X'],['EY0','Y'],['EY+','Y'],['EY-','Y']],
 periods=[2,1],lambda=periods.map(v=>(2*Math.PI/v)**2),massT=10;
const needClose=(a,b,t=1e-12)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const makeBoundary=(rel=.01)=>({retained:2,lookaheadMode:3,lastLambda:lambda[1],nextLambda:lambda[1]/(1-rel),relativeGap:rel,tolerance:1e-5,groupFirst:2,closed:rel>1e-5});
const makeRow=(axis,ratios=[.65,.33])=>{
 const modes=ratios.map((r,i)=>({mode:i+1,periodS:periods[i],gammaPart:Math.sqrt(r*massT)}));
 const normalized=modes.map(m=>m.gammaPart**2/massT),cumulativeRatio=normalized.reduce((a,b)=>a+b,0),omittedRatioUpper=Math.max(0,1-cumulativeRatio)+1e-6;
 return {axis,modes,coverage:{cumulativeRatio,omittedRatioUpper,threshold95Reached:cumulativeRatio>=.95,omittedAbove3Excluded:omittedRatioUpper<=.03,significantModes:normalized.flatMap((x,i)=>x>.03?[i+1]:[])}};
};
function make({ratios=[.65,.33],rigRatios=ratios,flexGap=.01,rigGap=.01,adaptive=true}={}){
 const b=makeBoundary(flexGap),rb=makeBoundary(rigGap),physicalBase={...locks,...req,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',massT,directions:['X','Y'].map(axis=>makeRow(axis,ratios))},
  flexModes=periods.map((periodS,i)=>({mode:i+1,periodS,lambda:lambda[i],residual:1e-8})),scan={...locks,status:adaptive?'DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED':'NOT_REQUESTED',selectedCount:2,selectedBoundary:adaptive?b:null},
  fullEccentric={...locks,...req,status:'CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC',modeCount:2,caseSummaries:['RIGID_ZERO','EX+','EX-','EY+','EY-'].map(id=>({id,periodsS:periods.slice(),residuals:[1e-8,1e-8],massOrthError:1e-8,stiffOrthError:1e-8,boundary:{...rb}})),
   caseDirections:axes.map(([id,axis])=>({...locks,...req,id,...makeRow(axis,rigRatios),geometryHash:'mesh',contactHash:'pattern',scale:{axis,massT},boundary:{...rb}}))};
 return {locks,req,matches,physicalBase,flexModes,adaptive:scan,fullEccentric,fullEccentricRequested:true};
}
let count=0;
const check=(name,setup,verify)=>{
 const result=diagnostic(setup);
 assert.ok(['DIAGNOSTIC_THRESHOLDS_AND_GAPS_REACHED','DIAGNOSTIC_INCOMPLETE','BLOCKED','NOT_REQUESTED'].includes(result.status),name);
 for(const k of Object.keys(locks))assert.equal(result[k],false,`${name}: lock ${k}`);
 verify(result);count++;return result;
};
let good=check('clean 8 directions',make(),r=>{
 assert.equal(r.status,'DIAGNOSTIC_THRESHOLDS_AND_GAPS_REACHED');assert.equal(r.allChecksReached,true);assert.equal(r.coverageScopeComplete,true);assert.equal(r.directions.length,8);assert.deepEqual(r.missingDirections,[]);
 for(const row of r.directions){needClose(row.cumulativeRatio,.98);needClose(row.omittedRatioUpper,.020001);assert.deepEqual(row.gaps,[]);assert.deepEqual(row.significantModes,[1,2]);assert.equal(row.boundaryClosed,true)}
});
for(const [name,ratios,expected] of [['below 95',[.5,.44],false],['95 not sufficient',[.62,.330000001],true],['97 exactly still no >3 exclusion',[.65,.32],true],['just below conservative boundary',[.65,.3200009],true]]){
 check(name,make({ratios}),r=>{assert.equal(r.status,'DIAGNOSTIC_INCOMPLETE');assert.equal(r.allChecksReached,false);assert.equal(r.directions[0].threshold95Reached,expected);assert.equal(r.directions[0].omittedAbove3Excluded,false);assert.ok(r.directions[0].gaps.includes('OMITTED_INDIVIDUAL_OVER_3_NOT_EXCLUDED'))});
}
check('above conservative boundary',make({ratios:[.65,.3200011]}),r=>assert.equal(r.allChecksReached,true));
check('rigid X/Y lack coverage',make({rigRatios:[.65,.31]}),r=>{assert.equal(r.allChecksReached,false);assert.equal(r.directions[0].allChecksReached,true);assert.equal(r.directions[2].threshold95Reached,true);assert.equal(r.directions[2].omittedAbove3Excluded,false)});
check('flex cluster open',make({flexGap:1e-6}),r=>{assert.equal(r.allChecksReached,false);assert.ok(r.directions[0].gaps.includes('RETAINED_CLUSTER_OPEN'))});
check('rigid cluster open',make({rigGap:1e-6}),r=>{assert.equal(r.allChecksReached,false);assert.ok(r.directions[2].gaps.includes('RETAINED_CLUSTER_OPEN'))});
check('no lookahead available',make({adaptive:false}),r=>{assert.equal(r.status,'DIAGNOSTIC_INCOMPLETE');assert.ok(r.directions[1].gaps.includes('LOOKAHEAD_UNAVAILABLE'));assert.equal(r.allChecksReached,false)});
check('explicit fixed count lookahead', {...make({adaptive:false}),flexBoundary:makeBoundary()},r=>assert.equal(r.allChecksReached,true));
let partial=make();partial.fullEccentric.caseDirections.pop();
check('missing direction',partial,r=>{assert.equal(r.status,'DIAGNOSTIC_INCOMPLETE');assert.equal(r.coverageScopeComplete,false);assert.deepEqual(r.missingDirections,['EY-']);assert.equal(r.directions.length,7)});
let flexOnly=make();flexOnly.fullEccentricRequested=false;flexOnly.fullEccentric={...locks,status:'NOT_REQUESTED'};
check('only flexible requested',flexOnly,r=>{assert.equal(r.status,'DIAGNOSTIC_INCOMPLETE');assert.equal(r.allChecksReached,false);assert.equal(r.directions.length,2)});
check('not requested', {...flexOnly,physicalBase:{...locks,status:'NOT_REQUESTED'}},r=>assert.equal(r.status,'NOT_REQUESTED'));
const negatives=[
 ['wrong axis',x=>x.fullEccentric.caseDirections[2].axis='Y'],
 ['wrong direction id',x=>x.fullEccentric.caseDirections[2].id='unknown'],
 ['duplicate direction',x=>x.fullEccentric.caseDirections[2].id='EX+'],
 ['stale flexible model',x=>x.physicalBase.optionHash='stale'],
 ['stale rigid root',x=>x.fullEccentric.inputHash='stale'],
 ['stale rigid direction',x=>x.fullEccentric.caseDirections[2].modelHash='stale'],
 ['stale contact',x=>x.fullEccentric.caseDirections[2].contactHash='stale'],
 ['stale geometry',x=>x.fullEccentric.caseDirections[2].geometryHash='stale'],
 ['inconsistent coverage',x=>x.physicalBase.directions[0].coverage.cumulativeRatio=.99],
 ['inconsistent modal gamma',x=>x.fullEccentric.caseDirections[0].modes[0].gammaPart=10],
 ['nonfinite gamma',x=>x.fullEccentric.caseDirections[0].modes[0].gammaPart=NaN],
 ['stale flexible mode',x=>x.flexModes[0].periodS=99],
 ['stale rigid period',x=>x.fullEccentric.caseDirections[0].modes[0].periodS=99],
 ['invalid eigen residual',x=>x.fullEccentric.caseSummaries[0].residuals[0]=.001],
 ['invalid mass orthogonality',x=>x.fullEccentric.caseSummaries[0].massOrthError=.01],
 ['claimed closed gap',x=>x.adaptive.selectedBoundary.closed=false],
 ['stale neighboring eigen',x=>x.adaptive.selectedBoundary.lastLambda*=2],
 ['stale count',x=>x.adaptive.selectedCount=3],
 ['stale rigid mass',x=>x.fullEccentric.caseDirections[4].scale.massT=20],
 ['contradictory flex lookahead',x=>x.flexBoundary=makeBoundary(.02)],
 ['unlocked rigid record',x=>x.fullEccentric.caseDirections[1].rcDesignAllowed=true],
 ['missing model summary',x=>x.fullEccentric.caseSummaries.pop()],
 ['inconsistent rigid boundary',x=>x.fullEccentric.caseDirections[0].boundary.nextLambda*=1.1],
 ['unavailable requested rigid model',x=>x.fullEccentric.status='BLOCKED']
];
for(const [name,change] of negatives){let x=make();change(x);check(name,x,r=>{assert.equal(r.status,'BLOCKED',`${name}: ${r.status}`);assert.equal(r.allChecksReached,false)})}
console.log(JSON.stringify({status:'OK',scenarios:count,negativeCases:negatives.length,goodDirections:good.directions.length,thresholds:good.thresholds}));
