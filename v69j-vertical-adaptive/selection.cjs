// Isolate the stopping rule from eigensolver roundoff.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/module.js','utf8');
function exercise(errors,blocked=false,repeat=false){
  const direct=(d,l,hz)=>{
    if(blocked&&hz===2)throw Error('test pole');
    return {x:[1],residual:0};
  };
  const solve=(d,l,count)=>{
    const size=repeat?1:count;
    // lambda is much larger than all three shifts in this fixture.
    return {vectors:Array.from({length:size},()=>[1]),
      modes:Array.from({length:size},()=>({gamma:(1+errors[count])*1e20/size,lambda:1e20}))};
  };
  const run=Function('directAdaptive69j','verticalRitz69j','sparse63eDot',
    source+'\nreturn verticalAdaptive69j')(direct,solve,(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0));
  const I=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  const e={element:'a',id:'b',kind:'frame',axes:I(3),Klocal:I(12),dofs:Array.from({length:12},(_,i)=>i+1)};
  const d={realDesignAllowed:false,dynamicDesignAllowed:false,reducedDofs:1,T:e.dofs.map(()=>[[0,1]])};
  const out=run({els:[e],r:{rcDesignAllowed:false}},d,{seed:'a',parts:['b']},{});
  for(const k of ['designAllowed','realDesignAllowed','localAdequacyConfirmed','combinationTransferAllowed'])assert.equal(out[k],false);
  return out;
}
const good={8:0,16:.005,32:0};
assert.equal(exercise(good).selectedCount,16);
assert.equal(exercise({...good,8:.03}).selectedCount,32);
assert.equal(exercise({...good,16:.03}).status,'UNRESOLVED');
assert.equal(exercise(good,false,true).selectedCount,null);
assert.equal(exercise(good,true).status,'BLOCKED');
assert.equal(exercise(good,true).selectedCount,null);
console.log('Adaptive stopping, progress, pole and locks passed');
