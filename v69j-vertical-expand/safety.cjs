const assert=require('node:assert/strict');
const api=Function(require('fs').readFileSync(__dirname+'/module.js','utf8')+';return verticalExpansion69j')();
const data={status:'TRUNCATED',designAllowed:false,
 groups:[{start:1,end:8,boundaryKnown:true},{start:9,end:11,boundaryKnown:true},
         {start:12,end:15,boundaryKnown:true},{start:16,end:18,boundaryKnown:false}],
 stations:['I','J'].map((at,i)=>({at,id:'x',element:'B',
  values:(i?[1,1,4,999]:[1,4,2,999]).map(x=>[x,0,0,0,0,0])}))};
const v=api.evaluate(data,10);
assert.equal(v.baseline,11);assert.equal(v.end,15);
assert.equal(v.rows[0].change[0],3);assert.equal(v.rows[0].peak[0],4);
assert.equal(v.rows[0].relative[1],null);
assert.equal(v.rows[0].atChange[0][1],'J');
assert.equal(v.rows[0].history.length,1);
assert.equal(api.evaluate(data,12).status,'INSUFFICIENT_CUTS');
assert.equal(api.evaluate(data,16).end,null);
assert.equal(api.run(null,{}).status,'OFF');
assert.equal(api.run(null,{expandModes:true}).status,'BLOCKED');
assert(!v.designAllowed&&!v.localAdequacyConfirmed);
for(const change of [x=>x.groups[3].boundaryKnown=true,x=>x.groups[1].start=10,
 x=>x.designAllowed=true,x=>x.stations[0].values[1][0]=NaN]){
 const b=structuredClone(data);change(b);assert.throws(()=>api.evaluate(b,10));
}
console.log('Cluster extension, open tail, station changes and locks passed');
