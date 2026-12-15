const assert = require('node:assert/strict');
const fs = require('node:fs');
const api = require('node:vm').runInNewContext(
  fs.readFileSync(__dirname+'/module.js','utf8')+'\nverticalSubstructure69j');
const nodes = [0,1,2,3,4,5].map(i=>({
  id:i, xyzM:[i===4?1:i,0,i===4?1:i], dofs:Array.from({length:6},(_,j)=>6*i+j+1)
}));
const frame = (id,i,j)=>({id,element:id,kind:'frame',dofs:nodes[i].dofs.concat(nodes[j].dofs)});
const a = {m:{nodes,mass:{nodal:[1,2,3,4,5,6]},rows:[]},
  els:[frame('A',0,1),frame('B',1,2),frame('C',2,3),frame('D',4,5)]};
const rows = a.els.map(({id})=>({element:id,status:['A','C'].includes(id)?'LOCAL_CANDIDATE':'REVIEW_REQUIRED'}));
const result=api.extract(a,rows);
assert.equal(result.systems.length,2);
const [left,right]=result.systems;
assert.equal(left.elements.join(','),'A,B'); // coincident, unconnected D stays out
assert.equal(left.interfaces[0].nodeId,2);
assert.equal(left.massT,6);
assert.equal(right.massT,9);
assert.equal(result.unionMassT,10);
for (const x of [result,left,right]) {
  for (const key of ['designAllowed','realDesignAllowed','combinationTransferAllowed',
                     'impedanceConfirmed','rcDesignAllowed','localAdequacyConfirmed'])
    assert.equal(x[key],false);
}
const invalid = [
  x=>x.m.nodes[1].id=0, x=>x.m.nodes[1].dofs[0]=1,
  x=>x.m.nodes[1].xyzM[0]=NaN, x=>x.m.mass.nodal[2]=-1,
  x=>x.m.mass.nodal.pop(), x=>x.els[2].dofs[0]=999,
  x=>x.els[1].id='A', x=>x.els[2].element='?',
  x=>x.m.rows.push({terms:[{dof:1,coef:1}],rhs:1}),
  x=>x.m.rows.push({terms:[{dof:1,coef:1},{dof:1,coef:-1}]}),
  x=>x.m.rows.push({terms:[{dof:999,coef:1}]})
];
for(const mutate of invalid){
  const copy=structuredClone(a);
  mutate(copy);
  assert.throws(()=>api.extract(copy,rows),/Alt ağ/);
}
console.log('Overlap, disconnected nodes, locks and',invalid.length,'invalid inputs passed');
