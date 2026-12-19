import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const run=new Function(readFileSync(new URL('./b3_geometry.js',import.meta.url),'utf8')+'\nreturn b3GeometryDiagnostic')();
const locks={designAllowed:false,normVerified:false,adequacyConfirmed:false},req={modelHash:'m',inputHash:'i',optionHash:'o'};
const rect=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],strip=(a,b,w)=>[[a,-w/2],[b,-w/2],[b,w/2],[a,w/2]];
function fixture(kind){
 const floors=[{name:'Z',ground:true,h:300,e:[]},{name:'1',ground:false,h:300,e:[]}],g={status:'NOT_SOLVED',units:{coordinate:'cm'},elements:[],contacts:[],issues:[],nodes:[],members:[],surfaces:[]},classes={};
 function add(f,type,cls,poly,z){const i=floors[f].e.length,id='e'+f+'-'+i,key=f+':'+i+':'+id,src={id,type,poly},o={floor:f,sourceIndex:i,id,type,key,name:id,z,bounds:[Math.min(...poly.map(v=>v[0])),Math.min(...poly.map(v=>v[1])),Math.max(...poly.map(v=>v[0])),Math.max(...poly.map(v=>v[1]))]};floors[f].e.push(src);g.elements.push(o);classes[key]=cls;return o}
 const link=(a,b,kind)=>g.contacts.push({a:a.key,b:b.key,kind,confirmed:false});
 const raft=add(0,'Temel','raft',rect(200,0,600,300),[-50,0]);
 const c0=add(0,'Kolon','column',rect(0,0,40,40),[0,300]);link(c0,raft,'foundation-contact');
 const c1=kind==='a'||kind==='unknown'?null:add(0,'Kolon','column',rect(400,0,40,40),[0,300]);if(c1)link(c1,raft,'foundation-contact');
 const beam=add(0,'Kiriş','beam',strip(0,400,30),[250,300]);beam.endContactCandidates=[[c0.key],c1?[c1.key]:[]];link(beam,c0,'beam-vertical-contact');if(c1)link(beam,c1,'beam-vertical-contact');g.nodes.push({id:'n0',xyz:[0,0,275]},{id:'n1',xyz:[400,0,275]});g.members.push({element:beam.key,kind:'beam-line',from:'n0',to:'n1'});
 let up;
 if(kind==='c'||kind==='d'){const p=kind==='c'?strip(-15,415,15):strip(100,300,15);up=add(1,'Perde','wall',p,[300,600]);g.surfaces.push({element:up.key,kind:'wall-midplane',ring:[[p[0][0],0,300],[p[1][0],0,300],[p[1][0],0,600],[p[0][0],0,600]]});if(kind==='c'){link(up,c0,'vertical-continuity');link(up,c1,'vertical-continuity')}link(up,beam,'transfer-candidate')}
 else {up=add(1,'Kolon','column',rect(kind==='direct'?0:200,kind==='unknown'?60:0,20,20),[300,600]);if(kind==='direct')link(up,c0,'vertical-continuity');if(kind!=='unknown')link(up,beam,'transfer-candidate')}
 return {locks:{...locks},req:{...req},geometry:g,classes,floors,footprintCm:x=>x.poly,up};
}
const diag=kind=>{const x=fixture(kind);return [run(x),x.up.key]};
const cases={};
for(const kind of ['a','b','c','d','direct','unknown']){const [r,key]=diag(kind);assert.ok(r.records.length,JSON.stringify(r));const u=r.records.find(v=>v.element===key);cases[kind]={status:u.status,clauses:u.clauses};if(['a','b','c','d'].includes(kind)){assert.equal(u.status,'B3_GEOMETRY_CANDIDATE',JSON.stringify(u));assert.ok(u.clauses.includes(kind));assert.equal(u.supportProven,false)}else if(kind==='direct')assert.equal(u.status,'DIRECT_ALIGNED_VERTICAL_GEOMETRY');else assert.equal(u.status,'BLOCKED')}
const bad=[x=>x.geometry.status='INCOMPLETE',x=>x.classes[x.up.key]='beam',x=>x.geometry.contacts.push(x.geometry.contacts[0]),x=>x.floors[0].ground=false,x=>x.geometry.elements[0].bounds[0]-=10,x=>x.locks.normVerified=true];
for(const f of bad){const x=fixture('b');f(x);const r=run(x);assert.equal(r.status,'BLOCKED',JSON.stringify(r));assert.equal(r.designAllowed,false)}
console.log(JSON.stringify({status:'OK',positiveScenarios:6,negativeScenarios:bad.length,cases}));
