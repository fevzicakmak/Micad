const assert=require('node:assert/strict');
const pack=Function(require('node:fs').readFileSync(__dirname+'/budget.js','utf8')+';return package69j')();
(async()=>{
 const data={a:Array.from({length:40000},(_,i)=>({id:i,label:'İstanbul 🏠',v:[null,undefined,i/3]})),
   skip:undefined,extra:'"\n\\',typed:new Float64Array([1,2])};
 const expected=JSON.stringify(data),bytes=Buffer.byteLength(expected);
 const b=pack(data,bytes);
 assert.equal(b.size,bytes);
 assert.equal(await b.text(),expected);
 assert.throws(()=>pack(data,bytes-1),/boyut/);
 const loop={};loop.self=loop;
 assert.throws(()=>pack(loop),/ağacı/);
 console.log('UTF-8 parity, byte cap and cycle guard passed',bytes);
})().catch(e=>{console.error(e);process.exitCode=1});
