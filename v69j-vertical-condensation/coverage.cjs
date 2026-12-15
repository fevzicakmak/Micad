const assert=require('node:assert/strict');
const coverage=Function(require('fs').readFileSync(__dirname+'/coverage.js','utf8')+'; return verticalCoverage69j')();
function z(a,b){const v=new Float64Array(12);v[2]=a;v[8]=b;return v}
const mode=(a,b)=>({fullVector:z(a,b)});
const local={mass:z(2,2)}, pair=[mode(.5,.5),mode(-.5,.5)];
const full=coverage(local,pair,z(2,2));
assert.equal(full.referenceRatio,1);
assert.equal(full.modes[1].gamma,0);
assert.equal(full.localAdequacyConfirmed,false);
assert.equal(full.realDesignAllowed,false);
assert.equal(full.combinationTransferAllowed,false);
assert.equal(coverage(local,[mode(-.5,-.5)]).modes[0].gamma,-2);
// One node shared, one fixed. Global Z diagonal [4,2], local [2,2].
const restricted=coverage(local,[mode(.5,0)],z(4,2));
assert.equal(restricted.upperBoundT,3);
assert.equal(restricted.referenceMassT,4);
assert.equal(restricted.capturedMassT,1);
assert.equal(restricted.referenceRatio,.25);
assert.equal(restricted.constrainedBoundT,null);
for(const args of [[local,[]],[local,[mode(1,1)]],[local,[mode(NaN,0)]],
 [{mass:z(-1,2)},pair],[{mass:z(0,0)},pair],[local,[{fullVector:[1]}]],
 [local,pair,z(1,2)],[local,[mode(.25,0)],z(2,2)],[local,[pair[1],pair[1]],z(2,2)]]){
  assert.throws(()=>coverage(...args),/Düşey katılım/);
}
console.log('Global modal projection checks passed');
