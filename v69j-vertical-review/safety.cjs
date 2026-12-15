const assert=require('node:assert/strict');
const review=Function(require('fs').readFileSync(__dirname+'/review.js','utf8')+';return verticalReview69j')();
function sample(n=3){
 const history=Array.from({length:n},(_,i)=>({end:i+11,delta:Array(6).fill(.01)}));
 return {realDesignAllowed:false,combinationTransferAllowed:false,rows:[{element:'A'}],
 clusters:{stations:[{element:'A'}]},condensation:{systems:[]},
 expansion:{status:'LIMIT_REACHED',computed:48,end:10+n,openFrom:11+n,baseline:10,
 components:'abcdef'.split(''),units:Array(6).fill('kN'),designAllowed:false,
 rows:[{element:'A',history,peak:Array(6).fill(1)}]}};
}
function check(x,status){
 const r=review(x);
 assert.equal(r.members[0]?.status??r.status,status);
 assert.equal(r.combinationTransferAllowed,false);
 assert.equal(r.designAllowed,false);
 assert.equal(r.combination.status,'BLOCKED');
 assert.deepEqual(r.combination.rows,[]);
}
check(sample(2),'SHORT_HISTORY');
check(sample(),'LOW_OBSERVED_CHANGE');
let x=sample(4),row=x.expansion.rows[0];
row.history[0].delta[0]=10;
check(x,'LOW_OBSERVED_CHANGE');
row.peak[0]=0;
check(x,'SMALL_REFERENCE');
row.history[1].delta[1]=.011;
check(x,'CHANGE_ABOVE_1PCT');
for(const mutate of [a=>a.rows.push(a.rows[0]),a=>a.expansion.rows.pop(),
 a=>a.expansion.openFrom++,a=>a.realDesignAllowed=true,
 a=>a.expansion.rows[0].history[0].delta[0]=NaN]){
 const a=sample(); mutate(a); check(a,'BLOCKED');
}
