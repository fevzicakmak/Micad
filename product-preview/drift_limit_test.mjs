import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {driftLimitOptions:norm,driftLimitDiagnostic:diag}=new Function(readFileSync(new URL('./drift_limit.js',import.meta.url),'utf8')+'\nreturn {driftLimitOptions,driftLimitDiagnostic};')();
const locks={designAllowed:false,normVerified:false,adequacyConfirmed:false,realDesignAllowed:false},req={modelHash:'m',inputHash:'i',optionHash:'o'},id={...locks,...req};
const matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-11,a+' != '+b);
const declaration={confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'synthetic base'},
 options={confirm:true,SDS:1,SD1:.4,source:'synthetic DD2',reduction:{confirm:true,source:'synthetic reduction',I:1,X:{R:4,D:2},Y:{R:4,D:2},
 scale:{confirm:true,source:'synthetic dominant periods',irregularity:'UNKNOWN',base:declaration,X:{Tp:.04,TpA:.02},Y:{Tp:1,TpA:.4}}},
 driftLimit:{confirm:true,DD2Confirmed:true,sameSiteSoil:true,DD3:{SDS:.5,SD1:.1,source:'synthetic DD3'},material:'RC',materialSource:'synthetic RC',connection:'ATTACHED',connectionSource:'synthetic attached',flexibleTestConfirmed:false}};
const parameters={SDS:1,SD1:.4,TA:.08,TB:.4,TL:6,damping:.05,I:1,X:{R:4,D:2},Y:{R:4,D:2}};
const gamma=[.8,.9],baseStory=(i,j)=>({floor:i,name:'K'+i,heightM:3,shear:{status:'CONDITIONAL_SCALED_SECTION',zM:1.5+i*3},drift:{status:'CONDITIONAL_SCALED_ENDPOINT',pairs:[{element:'p'+i,xyM:[0,0]},{element:'q'+i,xyM:[1,2]}]}}),
 physicalBase={...id,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',declaration,baseZ:0,massT:100,buildingHeightM:6,directions:['X','Y'].map((axis,k)=>{
 const ratios=k?[.02,.96]:[.96,.02],modes=ratios.map((v,i)=>({mode:i+1,periodS:i?.06:1,gammaPart:Math.sqrt(v*100)})),
 dominant=k?modes[1]:modes[0];
 return {axis,modes,retainedDominant:{mode:1,periodS:1},retainedCutDominant:{mode:dominant.mode,periodS:dominant.periodS},coverage:{cumulativeRatio:.98,omittedRatioUpper:.020001,threshold95Reached:true,omittedAbove3Excluded:true},
 scale:{status:'CONDITIONAL_PHYSICAL_BASE_SCALE',axis,...options.reduction.scale[axis],irregularity:'UNKNOWN',candidates:gamma.map(gammaE=>({gammaE,beta:1}))},
 scaledStories:gamma.map((gammaE,j)=>({gammaE,stories:[baseStory(0,j),baseStory(1,j)]}))};
 })};
const branch=(axis,i,j,ratio)=>{
 const pair=(element,xyM,criticalCase,r)=>({element,xyM,criticalCase,effectiveRatio:r,effectiveDeltaM:r*3,reducedDeltaM:r*3/4}),
 p=pair('p'+i,[0,0],'FLEX_'+axis,ratio/2),q=pair('q'+i,[1,2],'E'+axis+'+',ratio);
 return {gammaE:gamma[j],maxEffectiveDeltaM:q.effectiveDeltaM,maxEffectiveRatio:q.effectiveRatio,criticalCase:q.criticalCase,criticalElement:q.element,criticalXYM:q.xyM,pairs:[p,q]};
};
const eccentricStory={...id,status:'CONDITIONAL_ECCENTRIC_STORY_ENVELOPE',directions:['X','Y'].map((axis,k)=>({axis,stories:[0,1].map(i=>({floor:i,name:'K'+i,heightM:3,cutZM:1.5+i*3,branches:gamma.map((g,j)=>branch(axis,i,j,k?.024+i*.004+j*.004:.008+i*.004+j*.004))}))}))};
const fixture={locks,req,options,parameters,eccentricStory,physicalBase,matches};
const fresh=()=>structuredClone({...fixture,matches:null});
const run=(mutate=()=>{})=>{const x=fresh();x.matches=matches;mutate(x);return diag(x)};
const a=run();
assert.equal(a.status,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC',JSON.stringify(a));assert.equal(a.branchCount,8);assert.equal(a.governing.axis,'X');assert.equal(a.governing.floor,1);assert.equal(a.governing.gammaE,.9);
near(a.kappa,1);near(a.limitRatio,.008);
const X=a.directions[0],Y=a.directions[1];
near(X.dd2SaeG,.7);near(X.dd3SaeG,.5);near(X.lambda,5/7);near(X.cutLambda,.25);
near(Y.dd2SaeG,.4);near(Y.dd3SaeG,.1);near(Y.lambda,.25);near(Y.cutLambda,.5/.85);
assert.equal(Y.retainedWholeModelDominant.periodS,1);assert.equal(Y.retainedCutDominant.periodS,.06);
assert.equal(X.declaredDominantPeriodS,.04);assert.equal(X.periodMatchesRetainedCut,false);assert.equal(Y.periodMatchesRetainedCut,false);
for(const d of a.directions)for(const s of d.stories)for(const b of s.branches){
 near(b.weightedRatio,d.lambda*b.effectiveRatio);near(b.utilization,b.weightedRatio/.008);near(b.cutWeightedRatio,d.cutLambda*b.effectiveRatio);near(b.cutUtilization,b.cutWeightedRatio/.008);
 assert.equal(b.criticalElement,'q'+s.floor);assert.equal(b.thresholdExceeded,b.utilization>1);
}
assert.equal(a.exceededCount,3);assert.equal(a.sourceDeclarations.DD3.source,'synthetic DD3');
const flexible=run(x=>{x.options.driftLimit.connection='FLEXIBLE_DOCUMENTED';x.options.driftLimit.flexibleTestConfirmed=true});
assert.equal(flexible.status,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC');near(flexible.limitRatio,.016);assert.equal(flexible.exceededCount,0);
const equal=run(x=>{x.eccentricStory.directions[1].stories[0].branches[0]=branch('Y',0,0,.032)});
near(equal.directions[1].stories[0].branches[0].utilization,1);assert.equal(equal.directions[1].stories[0].branches[0].thresholdExceeded,false);
const justOver=run(x=>{x.eccentricStory.directions[1].stories[0].branches[0]=branch('Y',0,0,.032+1e-12)});
assert.equal(justOver.directions[1].stories[0].branches[0].thresholdExceeded,true);
const zero=run(x=>{x.eccentricStory.directions[0].stories[0].branches[0]=branch('X',0,0,0);const b=x.eccentricStory.directions[0].stories[0].branches[0];b.criticalCase=b.pairs[0].criticalCase;b.criticalElement=b.pairs[0].element;b.criticalXYM=b.pairs[0].xyM});
assert.equal(zero.status,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC');near(zero.directions[0].stories[0].branches[0].utilization,0);
const longT=run(x=>{x.options.reduction.scale.X.Tp=12;x.physicalBase.directions[0].scale.Tp=12});
near(longT.directions[0].dd2SaeG,.4*6/(12*12));near(longT.directions[0].dd3SaeG,.1*6/(12*12));
const reversed=run(x=>{x.options.driftLimit.DD3.SDS=2;x.options.driftLimit.DD3.SD1=.8});
assert.equal(reversed.status,'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC');assert.ok(reversed.warnings.includes('DD3_CORNER_ACCELERATION_EXCEEDS_DD2_RECHECK_DECLARATION'));
const exact=run(x=>{x.options.reduction.scale.X.Tp=1;x.physicalBase.directions[0].scale.Tp=1});
assert.equal(exact.directions[0].periodMatchesRetainedCut,true);
assert.equal(run(x=>{x.options.driftLimit=null}).status,'NOT_REQUESTED');
const invalid=[
 x=>{x.options.driftLimit.material='STEEL'},
 x=>{x.options.driftLimit.DD2Confirmed=false},
 x=>{x.options.driftLimit.sameSiteSoil=false},
 x=>{x.options.driftLimit.DD3.SD1=0},
 x=>{x.options.driftLimit.DD3.SD1=4},
 x=>{x.options.driftLimit.DD3.SDS=Number.MIN_VALUE;x.options.driftLimit.DD3.SD1=Number.MAX_VALUE},
 x=>{x.options.driftLimit.DD3.source=' '},
 x=>{x.options.driftLimit.connection='FLEXIBLE_DOCUMENTED'},
 x=>{x.options.driftLimit.materialSource=''},
 x=>{x.options.driftLimit.connectionSource=''},
 x=>{x.parameters.SDS=2},
 x=>{x.parameters.I=1.2},
 x=>{x.options.reduction.scale.X.Tp=.5},
 x=>{x.options.reduction.scale.irregularity='NONE_TABLE36_DECLARED'},
 x=>{x.eccentricStory.optionHash='other'},
 x=>{x.locks.normVerified=true},
 x=>{x.physicalBase.directions[0].retainedCutDominant.mode=2},
 x=>{x.physicalBase.directions[0].coverage.cumulativeRatio=.7},
 x=>{x.eccentricStory.directions[1].stories.pop()},
 x=>{x.eccentricStory.directions[0].stories[0].branches.pop()},
 x=>{x.eccentricStory.directions[0].stories[0].branches[0].pairs.pop()},
 x=>{x.eccentricStory.directions[0].stories[0].branches[0].pairs[0].criticalCase='EY-'},
 x=>{x.eccentricStory.directions[0].stories[0].branches[0].pairs[0].effectiveDeltaM=1},
 x=>{x.eccentricStory.directions[0].stories[0].branches[0].pairs[0].xyM=[7,2]},
 x=>{x.eccentricStory.directions[0].stories[0].branches[0].maxEffectiveRatio=.9},
 x=>{x.physicalBase.buildingHeightM=9},
 x=>{x.eccentricStory.directions[1].stories[0].name='wrong'}
];
for(const bad of invalid){const x=run(bad);assert.equal(x.status,'BLOCKED',JSON.stringify(x));assert.equal(x.governing,null);for(const k of Object.keys(locks))assert.equal(x[k],false);}
for(const r of [a,flexible,equal,justOver,zero,longT,reversed,exact])for(const k of [...Object.keys(locks),'normativeDriftVerified'])assert.equal(r[k],false);
assert.equal(norm(options.driftLimit).DD3.SDS,.5);assert.throws(()=>norm({...options.driftLimit,material:'STEEL'}));assert.equal(norm(null),null);assert.throws(()=>norm({...options.driftLimit,DD3:{SDS:1,SD1:7,source:'synthetic'}}));
console.log(JSON.stringify({status:'OK',positiveScenarios:8,negativeScenarios:invalid.length,notRequested:1,testedBranches:a.branchCount,thresholdEquality:true,governing:a.governing,cutGoverning:a.cutGoverning,exceededCount:a.exceededCount}));
