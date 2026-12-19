import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic reduction test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const api=miniCadDynamicProduct,input=miniCadStaticProduct.input(f),profile={confirm:true,source:'Declared test coefficients',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:{confirm:true,source:'Synthetic periods only',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4}}};
const opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true,reduction:profile};
const doc=api.solve(input,opts),original=api.solve(input,{...opts,reduction:null});
const reject=(name,fn)=>{try{fn();return {name,rejected:false}}catch(err){return {name,rejected:true,reason:err.message}}};
const negatives=[reject('missing source',()=>api.options({...opts,reduction:{...profile,source:''}})),reject('missing D',()=>api.options({...opts,reduction:{...profile,X:{R:8}}})),reject('unrecognized importance',()=>api.options({...opts,reduction:{...profile,I:1.1}})),reject('missing period',()=>api.options({...opts,reduction:{...profile,scale:{...profile.scale,X:{Tp:1}}}})),reject('invalid irregularity',()=>api.options({...opts,reduction:{...profile,scale:{...profile.scale,irregularity:'INVALID'}}})),reject('zero modal shear',()=>api.scaleCandidate(doc.reduction.parameters,'X',profile.scale,100,9.81,0))];
const hashChanged=[{...profile,X:{R:9,D:3}},{...profile,scale:{...profile.scale,X:{Tp:.8,TpA:.25}}},{...profile,scale:{...profile.scale,irregularity:'NONE_TABLE36_DECLARED'}}].map(p=>!api.matches(api.request(input,opts),api.request(input,{...opts,reduction:p})));
const p=doc.reduction.parameters;
const synthetic=['UNKNOWN','NONE_TABLE36_DECLARED','A1_B2_B3_DECLARED'].map(irregularity=>api.scaleCandidate(p,'X',{...profile.scale,irregularity,X:{Tp:20,TpA:20}},100,9.81,500));
const blocked=api.reducedResponse(doc,doc.spectrum,profile,{status:'BLOCKED'},doc.storyResponse,doc.modalElementActions,doc,9.81);
const boundaries=['X','Y'].map(axis=>[0,p.TA,p.TB,p.TL,10,20].map(T=>spectrum68uh.ordinate(p,T,axis)));
return {doc,original,negatives,hashChanged,synthetic,blocked:blocked.directions.map(v=>v.scale),boundaries,g:staticGravityAssembly69j.assemble(input).r.mass.gravity};
}`;
const name=process.argv[2]??'R1',out=new Function('self','postMessage','caseName',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./eccentric_candidates.js')+'\n'+read('./story_irregularity.js')+'\n'+read('./modal_sufficiency.js')+'\n'+read('./story_cases.js')+'\n'+read('./drift_limit.js')+'\n'+read('./a1_amplification.js')+'\n'+read('./b3_geometry.js')+'\n'+read('./second_order.js')+'\n'+read('./vertical_requirement.js')+'\n'+read('./dynamic_form.js')+'\n'+read('./static_form.js')+'\n'+main)({},()=>{},name);
const {doc,original,negatives,hashChanged,synthetic,blocked,boundaries,g}=out,r=doc.reduction,p=r.parameters,C=doc.spectrum.correlation;
const close=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const analytical=(T,axis)=>{const {R,D}=p[axis],sa=T<p.TA?p.SDS*(.4+.6*T/p.TA):T<=p.TB?p.SDS:T<=p.TL?p.SD1/T:p.SD1*p.TL/T**2,ra=T<=p.TB?D+(R/p.I-D)*T/p.TB:R/p.I;return {sa,ra,red:sa/ra}};
const cov=(a,b)=>a.reduce((sum,x,i)=>sum+x*b.reduce((q,y,j)=>q+C[i][j]*y,0),0);
const cqc=a=>Math.sqrt(Math.max(0,cov(a,a)));
assert.equal(r.status,'DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC',r.reason);
assert.equal(r.elementActions.status,'REDUCED_MODAL_ELEMENT_STATISTICS',r.elementActions.reason);
assert.ok(negatives.every(x=>x.rejected),JSON.stringify(negatives));assert.ok(hashChanged.every(Boolean));
assert.ok(blocked.every(v=>v.status==='BLOCKED'));
for(const k of ['spectrum','modes','storyResponse','massPartition'])assert.deepEqual(doc[k],original[k],k);
// Physical mass numbers remain identical; the new explicit provenance
// tracks each option set instead of treating a stale report as current.
const {optionHash:phNew,...phData}=doc.physicalLevels,{optionHash:phOld,...phOriginal}=original.physicalLevels;
assert.equal(phNew,doc.optionHash);assert.equal(phOld,original.optionHash);assert.notEqual(phNew,phOld);assert.deepEqual(phData,phOriginal,'physicalLevels');
assert.deepEqual(doc.modalElementActions.parts,original.modalElementActions.parts);
assert.deepEqual(doc.combinationCandidates.records,original.combinationCandidates.records);
assert.equal(original.reduction.status,'NOT_REQUESTED');
for(const [k,a] of r.directions.entries()){
 const axis=a.axis,elastic=doc.spectrum.directions[k],ph=doc.physicalLevels.directions[k],factors=a.modes.map((m,j)=>{
  const b=analytical(m.periodS,axis);close(m.Sae,b.sa);close(m.Ra,b.ra);close(m.SaR,b.red);close(m.factor,1/b.ra);
  close(m.reducedInertiaKN,doc.modes[j].effectiveMassT[k]*b.red*g);return 1/b.ra;
 });
 boundaries[k].forEach(x=>{const b=analytical(x.T,axis);close(x.Sae,b.sa);close(x.Ra,b.ra);close(x.SaR,b.red)});
 close(a.totalModelInertiaCqcKN,cqc(elastic.modes.map((m,j)=>m.inertiaKN*factors[j])));
 const level=ph.modes.map((m,j)=>m.aboveKN*factors[j]);level.forEach((x,j)=>close(a.level.signedKN[j],x));
 close(a.level.cqcKN,cqc(level));const b=a.scale;assert.equal(b.status,'CONDITIONAL_GEOMETRIC_BASE_SCALE',b.reason);
 close(b.massT,doc.physicalLevels.levelMassT);close(b.modalKN,cqc(level));close(b.periodS,Math.min(b.Tp,1.4*b.TpA));assert.equal(b.periodClipped,k===0);
 close(b.equivalentKN,Math.max(b.massT*g*analytical(b.periodS,axis).red,.04*b.massT*g*p.I*p.SDS));close(b.minKN,.04*b.massT*g*p.I*p.SDS);
 assert.deepEqual(b.candidates.map(x=>x.gammaE),[.8,.9]);b.candidates.forEach(x=>{close(x.beta,Math.max(1,x.gammaE*b.equivalentKN/b.modalKN));close(x.scaledModalKN,x.beta*b.modalKN)});
 for(const [i,st] of a.stories.entries()){
  const q=doc.storyResponse.directions[k].stories[i];close(st.shear.cqcKN,cqc(q.shear.modes.map((m,j)=>m.inertiaKN*factors[j])));close(st.shear.restoringCqcKN,st.shear.cqcKN,2e-5);
  st.drift.pairs.forEach((pair,l)=>{close(pair.deltaCqcM,cqc(q.drift.pairs[l].modes.map((m,j)=>m.deltaM*factors[j])));close(pair.ratio,pair.deltaCqcM/st.heightM)});close(st.drift.maxDeltaM,Math.max(...st.drift.pairs.map(v=>v.deltaCqcM)));
 }
}
let checked=0;
for(const [i,f] of r.elementActions.parts.entries()){
 const elastic=doc.modalElementActions.parts[i];assert.equal(f.id,elastic.id);
 for(const [j,s] of f.stations.entries())for(const [k,v] of s.directions.entries()){
  const V=elastic.stations[j].directions[k].vectors.map((row,l)=>row.map(x=>x*r.directions[k].modes[l].factor));
  for(let a=0;a<elastic.order.length;a++)for(let b=0;b<elastic.order.length;b++){
   const x=V.map(row=>row[a]),y=V.map(row=>row[b]);close(v.covariance[a][b],cov(x,y),1e-7);checked++;
   if(a===b){close(v.cqc[a],cqc(x));close(v.srss[a],Math.hypot(...x));checked+=2}
  }
 }
}
for(const v of [doc,r,r.elementActions,...r.directions.map(a=>a.scale)])for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false,k);
assert.equal(r.scaleApplied,false);assert.equal(r.elementActions.scaleApplied,false);
for(const v of synthetic){close(v.equivalentKN,v.minKN);assert.ok(v.candidates.every(c=>c.beta===1))}
assert.deepEqual(synthetic.map(v=>v.candidates.map(c=>c.gammaE)),[[.8,.9],[.8],[.9]]);
console.log(JSON.stringify({model:name,checked,partCount:r.elementActions.parts.length,modeCount:doc.modes.length,gravity:g,directions:r.directions.map(({stories,...a})=>({...a,stories:stories.map(v=>({name:v.name,shearKN:v.shear.cqcKN,maxDeltaM:v.drift.maxDeltaM}))})),negatives,hashChanged,synthetic,documentBytes:Buffer.byteLength(JSON.stringify(doc))},null,2));
