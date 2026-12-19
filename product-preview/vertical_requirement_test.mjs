import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const run=new Function(readFileSync(new URL('./vertical_requirement.js',import.meta.url),'utf8')+'\nreturn verticalRequirementDiagnostic')();
const locks={designAllowed:false,normVerified:false,adequacyConfirmed:false},req={modelHash:'m',inputHash:'i',optionHash:'o'};
const rect=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],strip=(a,b,w)=>[[a,-w/2],[b,-w/2],[b,w/2],[a,w/2]];
function fixture({length=400,free=false,transfer=false,inclined=false,unknown=false,slab=false,split=false}={}){
 const floors=[{name:'Z',ground:true,h:300,e:[]},{name:'1',ground:false,h:300,e:[]}],geometry={status:'NOT_SOLVED',units:{coordinate:'cm'},elements:[],contacts:[],issues:[],nodes:[],members:[],surfaces:[]},classes={};
 function add(f,type,cls,poly,z){const i=floors[f].e.length,id='e'+f+'-'+i,key=f+':'+i+':'+id,src={id,type,poly},o={floor:f,sourceIndex:i,id,type,key,name:id,z,bounds:[Math.min(...poly.map(v=>v[0])),Math.min(...poly.map(v=>v[1])),Math.max(...poly.map(v=>v[0])),Math.max(...poly.map(v=>v[1]))]};floors[f].e.push(src);geometry.elements.push(o);classes[key]=cls;return o}
 function node(xyz){let old=geometry.nodes.find(n=>n.xyz.every((v,j)=>v===xyz[j]));if(old)return old.id;const n={id:'n'+geometry.nodes.length,xyz};geometry.nodes.push(n);return n.id}
 function part(o,kind,a,b){geometry.members.push({element:o.key,kind,from:node(a),to:node(b)})}
 function column(f,x,y,delta=0){const o=add(f,'Kolon','column',rect(x,y,40,40),[f*300,(f+1)*300]);part(o,'column-line',[x,y,f*300],[x+delta,y,(f+1)*300]);return o}
 const link=(a,b,kind)=>geometry.contacts.push({a:a.key,b:b.key,kind,confirmed:false});
 const raft=add(0,'Temel','raft',rect(length/2,0,length+100,300),[-50,0]);
 const c0=column(0,0,0);link(c0,raft,'foundation-contact');
 const c1=free?null:column(0,length,0);if(c1)link(c1,raft,'foundation-contact');
 const beam=add(0,'Kiriş','beam',strip(0,length,30),[250,300]);beam.endContactCandidates=unknown?[[],[]]:[[c0.key],c1?[c1.key]:[]];link(beam,c0,'beam-vertical-contact');if(c1)link(beam,c1,'beam-vertical-contact');
 if(split){part(beam,'beam-line',[0,0,275],[length/2,0,275]);part(beam,'beam-line',[length/2,0,275],[length,0,275])}else part(beam,'beam-line',[0,0,275],[length,0,275]);
 let up=column(1,transfer?length/2:0,0,inclined?75:0);if(transfer)link(up,beam,'transfer-candidate');else{link(up,c0,'vertical-continuity');link(up,beam,'transfer-candidate')}
 if(slab)add(0,'Döşeme','slab',rect(length/2,0,length,300),[280,300]);
 const b3={...req,status:'CONDITIONAL_B3_GEOMETRY_DIAGNOSTIC',records:[{element:up.key,status:transfer?'B3_GEOMETRY_CANDIDATE':'DIRECT_ALIGNED_VERTICAL_GEOMETRY',clauses:transfer?['b']:[]}]};
 return {locks:{...locks},req:{...req},geometry,classes,floors,footprintCm:x=>x.poly,up,beam,b3,dts:'1',declaredExclusion:true}
}
const expect=(opts,clause,kind)=>{const x=fixture(opts),r=run(x);assert.equal(r.status,'SPECIAL_VERTICAL_MODAL_CANDIDATES',JSON.stringify(r));const c=r.candidates.find(v=>v.clause===clause&&v.kind===kind);assert.ok(c,JSON.stringify(r));assert.equal(r.approximationBlocked,true);assert.equal(r.approximationAuthorized,false);assert.equal(r.verticalSpecialModalVerified,false);assert.equal(r.declaredExclusionConflict,true);return c};
const long=expect({length:2000,split:true},'a','SOURCE_BEAM_AXIS_AT_LEAST_20M');assert.equal(long.axisProjectedLengthM,20);
const cantilever=expect({length:500,free:true},'b','CANTILEVER_LIKE_ONE_END_GEOMETRY_AT_LEAST_5M');assert.equal(cantilever.axisProjectedLengthM,5);
const transfer=expect({transfer:true},'c','COLUMN_ON_BEAM_TRANSFER_CONTACT');assert.equal(transfer.beamKeys.length,1);
const inclined=expect({inclined:true},'d','INCLINED_COLUMN_AXIS_GEOMETRY');assert.equal(inclined.columnHorizontalOffsetM,.75);
for(const opt of [{length:1999.5},{length:499.5,free:true},{length:600,unknown:true},{slab:true},{}]){
 const r=run(fixture(opt));assert.equal(r.status,'SPECIAL_VERTICAL_SCOPE_UNRESOLVED',JSON.stringify(r));assert.equal(r.candidateCount,0);assert.ok(r.unresolvedCount>0&&r.approximationBlocked&&!r.allSpecialElementsExcluded);
 if(opt.slab)assert.ok(r.unresolved.some(v=>v.kind==='SLAB_CANTILEVER_NOT_EVALUATED'));
}
for(const dts of ['1a','2','2a']){const r=run({...fixture({length:2000}),dts});assert.equal(r.status,'SPECIAL_VERTICAL_MODAL_CANDIDATES')}
for(const dts of ['3','3a','4','4a']){const r=run({...fixture({length:2000}),dts});assert.equal(r.status,'DECLARED_DTS_OUTSIDE_4_4_3_1');assert.equal(r.approximationBlocked,false);assert.equal(r.approximationAuthorized,false);assert.equal(r.dtsVerified,false)}
assert.equal(run({...fixture(),dts:null}).status,'NOT_REQUESTED');
const stale=fixture();stale.b3.modelHash='OLD';assert.ok(run(stale).unresolved.some(v=>v.kind==='BEAM_AND_VERTICAL_TRANSFER_AMBIGUOUS'));
const bad=[x=>x.geometry.status='INCOMPLETE',x=>x.classes[x.beam.key]='column',x=>x.geometry.contacts.push(x.geometry.contacts[0]),x=>x.geometry.members.pop(),x=>x.geometry.elements[0].sourceIndex=21,x=>x.beam.bounds[0]-=10,x=>x.beam.endContactCandidates[0].push('missing'),x=>x.locks.normVerified=true,x=>x.req.modelHash='',x=>x.dts='9'];
for(const change of bad){const x=fixture();change(x);const r=run(x);assert.equal(r.status,'BLOCKED',JSON.stringify(r));assert.equal(r.approximationBlocked,true);assert.equal(r.designAllowed,false)}
console.log(JSON.stringify({status:'OK',positiveCandidates:4,unresolvedCases:5,highDtsVariants:3,lowDtsVariants:4,notRequested:1,staleIdentity:1,negativeScenarios:bad.length,beamThresholdM:long.axisProjectedLengthM,cantileverThresholdM:cantilever.axisProjectedLengthM,tiltOffsetM:inclined.columnHorizontalOffsetM}));
