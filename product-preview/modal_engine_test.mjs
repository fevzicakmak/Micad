/* Real active-form / global modal integration regression; no design approval.
 * The original worker solver is the parity reference. Independently recompute
 * the residual, modal mass normalization, participation and mass ratios from
 * its matrices/vectors; this does not prove mode completeness or code compliance.
 */
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
// Extract the same nested Blob payloads captured by the three real script tags.
// Node verifies the embedded Worker message contract; Chromium covers its actual lifecycle.
const verticalBlob=new Function('document',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}});
const liveScript=read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js'),
 modalScript=read('./modal_form.js');
const embed=(script,variable,baseVariable,baseBlob)=>{
 const begin=script.indexOf('const '+variable+'='),end=script.indexOf(';',begin);
 if(begin<0||end<0)throw Error('Worker source declaration: '+variable);
 return new Function('document',baseVariable,script.slice(begin,end+1)+';return '+variable)({currentScript:{textContent:script}},baseBlob);
};
const activeBlob=embed(liveScript,'activeGravityWorkerSource69j','verticalWorkerSource69j',verticalBlob),
 modalBlob=embed(modalScript,'miniCadModalWorkerSource','activeGravityWorkerSource69j',activeBlob),
 worker=await modalBlob.text();
if(worker!==await verticalBlob.text()+'\n'+liveScript+'\n'+modalScript)throw Error('Unexpected Worker payload');
const testBody=String.raw`
return (name=>{
 const check=(v,m)=>{if(!v)throw Error(name+': '+m)};
 const close=(a,b,tol=1e-9)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b));
 const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const norm=a=>Math.hypot(...a);
 // Independent upper-triangle multiplication, without engine sparse helpers.
 const mv=(a,v)=>{const out=Array(v.length).fill(0);for(const [i,j,w] of a){out[i-1]+=w*v[j-1];if(i!==j)out[j-1]+=w*v[i-1]}return out};
 const reject=(fn,label)=>{let caught=false;try{fn()}catch{caught=true}check(caught,label)};
 M=validateProject(name==='W2-offset'?reference68e.project(name):reference68a.project(name));fi=0;
 const before=center65a.canonical(M),s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),count=6;
 const form={modelHash:s.modelHash,source:'Synthetic active modal form regression',confirm:true,h:200,psi:.3,
  elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,
  connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
 const input=miniCadStaticProduct.input(form);
 const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),d=modal69e.prepare(a.r,p.m),e=sparse68tnSolve(d,count);
 check(e.modes.length===count&&e.massOrthError<1e-6&&e.stiffOrthError<1e-6,'eigenpair convergence');
 check(d.activeContacts===a.r.solutions.find(x=>x.name==='G+Q').contacts.filter(x=>x.state==='COMPRESSION').length,'fixed contact count');
 check(name!=='W2-offset'||a.r.connectionAudit?.scope==='SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC'&&a.r.connectionAudit.physicalJointCapacityVerified===false,'wall source profile retained');
 const directTotal=[0,0,0];for(let i=0;i<d.fullDofs;i++)if(d.translationAxes[i]>=0)directTotal[d.translationAxes[i]]+=d.fullMassDiagonal[i];
 check(e.totalDirectionalMassT.every((v,k)=>close(v,directTotal[k])&&close(v,a.r.mass.totalMassT)),'directional mass ledger');
 const directCumulative=[0,0,0];let maxIndependentResidual=0,maxDirectMassError=0;
 for(let i=0;i<count;i++){
  const m=e.modes[i],kv=mv(d.K,m.reducedVector),mm=mv(d.M,m.reducedVector),lv=m.lambda;
  check(lv>0&&m.periodS>0&&(i===0||lv>=e.modes[i-1].lambda*(1-1e-8)),'positive ordered eigenvalues');
  check(close(m.periodS,2*Math.PI/Math.sqrt(lv))&&close(m.frequencyHz,1/m.periodS),'period and frequency identity');
  const residual=norm(kv.map((v,j)=>v-lv*mm[j]))/(norm(kv)+lv*norm(mm));
  maxIndependentResidual=Math.max(maxIndependentResidual,residual);check(residual<1e-6,'independent eigenpair residual');
  const u=d.T.map(row=>row.reduce((sum,[j,c])=>sum+c*m.reducedVector[j],0));
  const directMass=dot(u.map((x,j)=>x*x),d.fullMassDiagonal);
  maxDirectMassError=Math.max(maxDirectMassError,Math.abs(directMass-1));
  check(close(directMass,1,1e-6)&&close(dot(m.reducedVector,mm),1,1e-6),'independent modal mass normalization');
  for(let j=0;j<i;j++)check(Math.abs(dot(e.modes[j].reducedVector,mm))<1e-6,'independent modal mass orthogonality');
  for(let k=0;k<3;k++){
   const gamma=u.reduce((sum,v,j)=>sum+(d.translationAxes[j]===k?v*d.fullMassDiagonal[j]:0),0),effective=gamma*gamma;
   directCumulative[k]+=effective/directTotal[k];
   check(close(effective,m.effectiveMassT[k])&&close(effective/directTotal[k],m.effectiveRatio[k])&&close(directCumulative[k],m.cumulativeRatio[k]),'independent effective directional mass');
  }
 }
 check(directCumulative.every((v,k)=>v>=0&&v<=1+1e-6&&close(v,e.cumulativeRatio[k])),'cumulative ratio');
 // Product tests run against the same active input but separate real solves.
 const req=miniCadModalProduct.request(input,count),result=miniCadModalProduct.solve(input,count);
 self.onmessage({data:{model:structuredClone(M),floor:fi,input:structuredClone(input),req:structuredClone(req)}});
 check(messages.length===1&&!messages[0].error,'embedded modal Worker receipt');const repeat=messages.pop();
 check(miniCadModalProduct.matches(result,req)&&miniCadModalProduct.valid(result,req),'valid current receipt');
 check(result.modelHash===a.modelHash&&result.inputHash===a.inputHash&&result.modeCount===count,'receipt provenance');
 check(result.model===a.r.id&&result.fullDofs===d.fullDofs&&result.reducedDofs===d.reducedDofs&&result.activeContacts===d.activeContacts&&result.totalContacts===a.r.vertical.length,'product model and contact parity');
 check(result.connectionProfile===(a.r.connectionAudit?.scope??null),'connection profile parity');
 check(same(result.totalDirectionalMassT,e.totalDirectionalMassT)&&same(result.cumulativeRatio,e.cumulativeRatio)&&result.massOrthError===e.massOrthError&&result.stiffOrthError===e.stiffOrthError,'product mass/residual parity');
 check(result.modes.every((m,i)=>same(m,{mode:i+1,lambda:e.modes[i].lambda,periodS:e.modes[i].periodS,residual:e.modes[i].residual,effectiveMassT:e.modes[i].effectiveMassT,cumulativeRatio:e.modes[i].cumulativeRatio})),'product eigenpair parity');
 check(same(result,repeat),'deterministic compact product result');
 for(const flag of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','modalAdequacyConfirmed'])check(result[flag]===false,'missing locked flag '+flag);
 reject(()=>miniCadModalProduct.request(input,0),'invalid mode count');
 reject(()=>miniCadModalProduct.request(input,2.5),'noninteger mode count');
 reject(()=>miniCadModalProduct.request({...input,static:{...input.static,modelHash:'stale'}},count),'stale model hash');
 reject(()=>miniCadModalProduct.request({...input,confirm:false},count),'missing confirmation');
  reject(()=>miniCadModalProduct.request({...input,static:{...input.static,confirm:false}},count),'missing static confirmation');
 if(name==='W2-offset')reject(()=>miniCadModalProduct.solve({...input,connectionConfirm:false},count),'unconfirmed wall connection');
 const wrongReqs=[{...req,modelHash:'stale'},{...req,inputHash:'stale'},{...req,modeCount:count+1},{...req,scope:'DESIGN'},{...req,connectionProfile:'bad'}];
 check(wrongReqs.every(v=>!miniCadModalProduct.matches(result,v)&&!miniCadModalProduct.valid(result,v)),'wrong receipt identity rejected');
 const corruptions=[
  r=>{r.designAllowed=true},r=>{delete r.modalAdequacyConfirmed},r=>{r.modes.pop()},r=>{r.modes[0].mode=2},
  r=>{r.modes[0].periodS*=2},r=>{r.modes[0].residual=1e-6},r=>{r.activeContacts=r.totalContacts+1},
  r=>{r.totalDirectionalMassT[0]=0},r=>{r.modes[0].effectiveMassT[0]=-1},r=>{r.modes[0].cumulativeRatio[0]=2},
  r=>{r.cumulativeRatio[0]=0},r=>{r.massOrthError=NaN},r=>{r.model='active:other'},r=>{r.note='Design approved'},r=>{r.connectionProfile='wrong'}
 ];
 for(const mutate of corruptions){const v=structuredClone(result);mutate(v);check(!miniCadModalProduct.valid(v,req),'corrupted receipt accepted: '+String(mutate))}

 self.onmessage({data:{model:structuredClone(M),floor:fi,input,req:{...req,inputHash:'wrong'}}});
 check(messages.length===1&&typeof messages.pop().error==='string','embedded modal Worker identity rejection');
 check(center65a.canonical(M)===before,'active model unchanged');
 return {name,modeCount:count,fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,activeContacts:d.activeContacts,
  wallProfile:a.r.connectionAudit?.scope??null,periodsS:e.modes.map(m=>m.periodS),totalDirectionalMassT:directTotal,
  cumulativeRatio:directCumulative,maxIndependentResidual,maxDirectMassError,massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,receiptNegativeChecks:wrongReqs.length+corruptions.length,designAllowed:false};
})(caseName);
`;
const test=new Function('self','postMessage','caseName','messages',worker+'\n'+read('./static_form.js')+'\n'+testBody);
for(const name of process.argv.slice(2).length?process.argv.slice(2):['R1','W2-offset']){const messages=[];console.log(JSON.stringify(test({},x=>messages.push(x),name,messages),null,2));}
