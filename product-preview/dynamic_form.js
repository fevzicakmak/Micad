/* Product modal/elastic-spectrum diagnostic. Reuse the existing assembly,
   remeshed G+Q contact solve, sparse eigensolver and elastic spectrum helpers.
   No normative design, force transfer or implicit site parameters. */
const miniCadDynamicProduct=(()=>{
 const need=(x,m)=>{if(!x)throw Error(m)},finite=Number.isFinite;
 const locks=Object.freeze({...vertical69j.locks,designAllowed:false,normVerified:false});
 const hash=x=>hash65a(center65a.canonical(x));
 function options(raw){
  const num=(v,label)=>{need((typeof v==='number'||typeof v==='string'&&v.trim())&&finite(Number(v)),label+' gerekli');return Number(v)};
  const modeCount=num(raw?.modeCount,'Mod sayısı'),SDS=num(raw?.SDS,'SDS'),SD1=num(raw?.SD1,'SD1');
  need(Number.isInteger(modeCount)&&modeCount>=2&&modeCount<=16,'Mod sayısı 2–16 olmalı');
  vertical69j.parameters(SDS,SD1);
  need(typeof raw.source==='string'&&raw.source.trim()&&raw.source.trim().length<=300,'Spektrum veri kaynağı gerekli');
  need(raw.confirm===true,'Deneysel kapsam onayı gerekli');
  return {modeCount,SDS,SD1,source:raw.source.trim(),confirm:true};
 }
 function request(input,raw){
  need(input?.confirm===true,'Hazırlanmış proje girdileri gerekli');
  live65d.input(input.static);
  return {modelHash:hash(M),inputHash:hash(input),optionHash:hash(options(raw))};
 }
 function matches(a,b){return !!a&&!!b&&['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k])}
 function spectrum(e,raw,g){
  const o=options(raw),p={SDS:o.SDS,SD1:o.SD1,TA:.2*o.SD1/o.SDS,TB:o.SD1/o.SDS,TL:6,damping:.05};
  need(finite(g)&&g>0&&e.modes.length===o.modeCount&&e.modes.every((m,i)=>m.mode===i+1&&finite(m.periodS)&&m.periodS>0&&m.effectiveMassT.length===3&&m.effectiveMassT.every(x=>finite(x)&&x>=0)),'Modal spektrum girdisi');
  const C=e.modes.map(a=>e.modes.map(b=>spectrum63gRho(a.periodS,b.periodS)));
  const directions=['X','Y'].map((axis,k)=>{
   const modes=e.modes.map(m=>{const SaG=spectrum63gSa(p,m.periodS,k),inertiaKN=m.effectiveMassT[k]*SaG*g;need(finite(SaG)&&finite(inertiaKN),'Spektrum taşması');return {mode:m.mode,SaG,inertiaKN}});
   return {axis,modes,totalModelInertiaCqcKN:spectrum63gCombine(modes.map(m=>m.inertiaKN),C).cqc};
  });
  return {parameters:p,source:o.source,directions,correlation:C,scope:'UNREDUCED_ELASTIC_WHOLE_MODEL_INERTIA_ONLY'};
 }
 // Group the existing remeshed equivalent load ledger by source element owner.
 // No shift of physical masses, no diaphragm or code-level story assignment.
 function massPartition(r,p,source,d,e,sp,owners,floors){
  const m=p.m,n=d.fullDofs,psi=m.mass.psi,g=r.mass.gravity,sum=a=>a.reduce((t,x)=>t+x,0),
   close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
  need(m.n===n&&d.fullMassDiagonal.length===n&&m.nodes.length*6===n&&finite(psi)&&psi>=0&&psi<=1&&finite(g)&&g>0,'Kütle defteri kapsamı');
  const ledger=sections68tc.ledger({...r,n},p.els,{...source,G:m.F.G,Q:m.F.Q});
  need(!ledger.points.length&&source.records.every(v=>v.mass===true),'Atanmamış nokta kütlesi veya yük kapsamı');
  const owner=new Map(owners.map(v=>[v.key,v])),nodeByZ=new Map(),groups=new Map(),totals=new Float64Array(n);
  need(owner.size===owners.length&&Object.keys(r.classes).every(k=>owner.has(k)),'Kaynak eleman sahipliği eksik');
  for(const node of m.nodes){
   need(node.dofs.length===6&&node.dofs.every((v,i)=>Number.isInteger(v)&&v>=1&&v<=n&&d.translationAxes[v-1]===(i<3?i:-1))&&!nodeByZ.has(node.dofs[2]),'Kütle düğüm DOF kapsamı');
   nodeByZ.set(node.dofs[2],node);
  }
  for(const row of [...ledger.frames,...ledger.shells]){
   const cls=r.classes[row.element],o=owner.get(row.element);
   need(o&&typeof cls==='string'&&row.dofs.length%6===0&&row.G.length===row.dofs.length&&row.Q.length===row.dofs.length,'Yük elemanı sahibi');
   const isRaft=cls==='raft';
   need(isRaft?o.type==='Temel':Number.isInteger(o.floor)&&o.floor>=0&&o.floor<floors.length&&o.type!=='Temel','Radye veya kat kaynak eşleşmesi');
   const key=isRaft?'raft':'floor:'+o.floor;
   if(!groups.has(key))groups.set(key,{key,floor:isRaft?null:o.floor,name:isRaft?'Radye':floors[o.floor].name,mass:0,G:0,Q:0,byNode:new Map()});
   const group=groups.get(key);
   for(let j=2;j<row.dofs.length;j+=6){
    const node=nodeByZ.get(row.dofs[j]);need(node&&node.dofs.every((v,i)=>v===row.dofs[j-2+i]),'Yük düğüm kimliği');
    const G=-row.G[j],Q=-row.Q[j];need(finite(G)&&finite(Q)&&G>=-1e-9&&Q>=-1e-9,'Negatif kütle katkısı');
    const weight=Math.max(0,G)+psi*Math.max(0,Q),mass=weight/g;
    need(finite(mass)&&mass>=0,'Kütle katkısı');
    group.G+=Math.max(0,G);group.Q+=Math.max(0,Q);group.mass+=mass;
    if(!group.byNode.has(node.dofs[2]))group.byNode.set(node.dofs[2],{node,mass:0});
    group.byNode.get(node.dofs[2]).mass+=mass;
    for(const dof of node.dofs.slice(0,3))totals[dof-1]+=mass;
   }
  }
  need(groups.has('raft')&&groups.size>1,'Radye ve üstyapı kütlesi gerekli');
  const rows=[...groups.values()].sort((a,b)=>(a.floor??-1)-(b.floor??-1));
  const maxNodeError=totals.reduce((v,x,i)=>Math.max(v,Math.abs(x-d.fullMassDiagonal[i])),0);
  need(totals.every((x,i)=>close(x,d.fullMassDiagonal[i])),'Düğüm kütle defteri uyuşmazlığı');
  const whole=sum(rows.map(v=>v.mass)),raft=rows.find(v=>v.key==='raft').mass,upper=sum(rows.filter(v=>v.key!=='raft').map(v=>v.mass));
  need(upper>0&&raft>0&&e.totalDirectionalMassT.every(v=>close(v,whole))&&rows.every(v=>close(v.mass,(v.G+psi*v.Q)/g)),'Toplam kütle defteri uyuşmazlığı');
  const report=rows.map(v=>({key:v.key,floor:v.floor,name:v.name,massT:v.mass,GKN:v.G,QKN:v.Q,weightKN:v.mass*g,
   centerM:[0,1,2].map(k=>v.mass?sum([...v.byNode.values()].map(x=>x.mass*x.node.xyzM[k]))/v.mass:null)}));
  let maxModeErrorKN=0,maxParticipationError=0;
  const directions=sp.directions.map((axis,k)=>{
   const modes=e.modes.map((mode,i)=>{
    need(mode.fullVector.length===n&&mode.fullVector.every(finite)&&mode.participation.length===3&&mode.participation.every(finite),'Modal kütle vektörü kapsamı');
    const gamma=mode.participation[k],Sa=axis.modes[i].SaG;
    const contributions=rows.map(row=>{const beta=sum([...row.byNode.values()].map(x=>x.mass*mode.fullVector[x.node.dofs[k]-1]));return {key:row.key,gammaPart:beta,inertiaKN:beta*gamma*Sa*g}});
    const gammaTotal=sum(contributions.map(v=>v.gammaPart)),totalKN=sum(contributions.map(v=>v.inertiaKN)),upperKN=sum(contributions.filter(v=>v.key!=='raft').map(v=>v.inertiaKN)),raftKN=contributions.find(v=>v.key==='raft').inertiaKN;
    const ge=Math.abs(gamma-gammaTotal),fe=Math.abs(totalKN-axis.modes[i].inertiaKN);maxModeErrorKN=Math.max(maxModeErrorKN,fe);maxParticipationError=Math.max(maxParticipationError,ge);
    need(close(gamma,gammaTotal,1e-6)&&close(totalKN,axis.modes[i].inertiaKN,2e-6)&&close(totalKN,raftKN+upperKN),'İşaretli modal atalet ayrımı');
    return {mode:mode.mode,contributions,upperKN,raftKN,totalKN};
   });
   const C=sp.correlation,cqc=vs=>spectrum63gCombine(vs,C).cqc;
   const totalModelCqcKN=cqc(modes.map(v=>v.totalKN));need(close(totalModelCqcKN,axis.totalModelInertiaCqcKN,2e-6),'CQC toplamı uyuşmuyor');
   return {axis:axis.axis,modes,upperCqcKN:cqc(modes.map(v=>v.upperKN)),raftCqcKN:cqc(modes.map(v=>v.raftKN)),totalModelCqcKN,
    ownerCqcKN:rows.map(row=>({key:row.key,valueKN:cqc(modes.map(v=>v.contributions.find(x=>x.key===row.key).inertiaKN))}))};
  });
  return {status:'SOURCE_OWNER_PARTITION_DIAGNOSTIC',...locks,psi,gravity:g,wholeMassT:whole,raftMassT:raft,upperMassT:upper,maxNodeErrorT:maxNodeError,maxModeErrorKN,maxParticipationError,rows:report,directions,
   scope:'Kütle kaynak elemanın sahibi kata göre ayrılır. Kütle yeri ve diyafram değiştirilmez. Kat atalet bileşkesi kat kesmesi değildir; CQC ayrı işaretli mod toplamlarından hesaplanır, CQC büyüklükleri toplanmaz/çıkarılmaz. Normatif taban, modal yeterlilik ve dışmerkezlik doğrulanmadı.'};
 }
 function solve(input,raw,progress=()=>{}){
  const o=options(raw),req=request(input,o);
  progress('Analitik montaj');
  const a=staticGravityAssembly69j.assemble(input);
  need(a.modelHash===req.modelHash&&a.inputHash===req.inputHash,'Montaj kimliği uyuşmuyor');
  const p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
  progress('G+Q temas durumu yeniden çözülüyor');
  const base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1);
  need(base.realDesignAllowed===false&&base.equilibriumError>=0&&base.equilibriumError<1e-7,'Kilitli ve dengeli G+Q tabanı gerekli');
  // Only the contact state from the exact remeshed static baseline is used.
  const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]};
  progress('Doğal titreşim modları hesaplanıyor');
  const d=modal69e.prepare(r,p.m),e=sparse68tnSolve(d,o.modeCount);
  need(e.modes.length===o.modeCount&&e.modes.every((m,i)=>m.mode===i+1&&finite(m.periodS)&&m.periodS>0&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6&&(!i||m.lambda>=e.modes[i-1].lambda*(1-1e-9)))&&e.massOrthError<1e-6&&e.stiffOrthError<1e-6,'Modal çözüm denetimi');
  need(e.cumulativeRatio.length===3&&e.cumulativeRatio.every(x=>finite(x)&&x>=0&&x<=1.000001),'Yönsel kütle kapsamı');
  need(d.activeContacts===base.contactActiveDofs.length&&matches(req,request(input,o)),'Proje, girdi veya temas değişti');
  const sp=spectrum(e,o,a.r.mass.gravity);
  let partition;
  try{partition=massPartition(r,p,a.source,d,e,sp,amBuild().elements,M.floors)}
  catch(err){partition={...locks,status:'BLOCKED',reason:err.message}}
  need(matches(req,request(input,o)),'Proje veya girdi değişti');
  return {...locks,...req,scope:'ACTIVE_PROJECT_MODAL_ELASTIC_DIAGNOSTIC',options:o,
   contact:{baseline:'G+Q',active:d.activeContacts,open:base.open,equilibriumError:base.equilibriumError,fixedTangent:true},
   fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,
   totalDirectionalMassT:e.totalDirectionalMassT,cumulativeRatio:e.cumulativeRatio,
   modes:e.modes.map(({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})=>({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})),
   spectrum:sp,massPartition:partition,limitations:['Kısıtlı brüt toplam model kütlesi (radye dahil); yönetmelik üstyapı kütlesi değildir.','G+Q ayrık temas teğeti sabittir; temas değiştirme ve ikinci mertebe yok.','Yatay elastik toplam atalet, tasarım taban kesmesi değildir; azaltma, dışmerkezlik, kat kesmesi ve işaretli birleşim yok.','Mod yeterliliği ve eksik mod etkisi doğrulanmadı; kesin tasarım ve betonarme aktarımı kapalı.']};
 }
 function mount(parent,getInput){
  const el=(tag,txt,p=parent)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;p.append(x);return x};
  const root=el('section','');root.id='miniProductDynamic';root.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Dinamik ve deprem · deneysel önizleme',root);
  el('p','Güncel statik formdan doğal titreşim ve %5 sönümlü azaltılmamış X/Y elastik spektrum tanısı. AFAD değerlerini kaynağıyla kendiniz girin; sahaya özel spektrum otomatik alınmaz.',root);
  const field=(label,key,type='number')=>{const l=el('label',label+' ',root);l.style.display='block';const i=el('input','',l);i.type=type;i.step='any';i.dataset.dynamic=key;i.setAttribute('aria-label',label);return i};
  const count=field('İstenen mod sayısı (2–16)','modeCount'),sds=field('SDS','SDS'),sd1=field('SD1','SD1'),source=field('Spektrum veri kaynağı','source','text'),confirm=field('Yalnız deneysel kapsamı onaylıyorum','confirm','checkbox');
  const run=el('button','Dinamik tanıyı çalıştır',root),cancel=el('button','Dinamik hesabı iptal et',root),download=el('button','Dinamik tanı JSON indir',root),status=el('p','',root),summary=el('section','',root);
  status.setAttribute('role','status');summary.dataset.dynamicSummary='true';cancel.disabled=download.disabled=true;
  let job=null,last=null;
  const read=()=>({modeCount:count.value,SDS:sds.value,SD1:sd1.value,source:source.value,confirm:confirm.checked});
  const current=()=>request(getInput(),read());
  function stop(){if(job){clearTimeout(job.timer);job.worker.terminate();URL.revokeObjectURL(job.url);job=null}cancel.disabled=true;run.disabled=false}
  function invalidate(msg='Girdi değişti; yeniden çözün.'){stop();last=null;download.disabled=true;summary.replaceChildren();summary.hidden=true;status.textContent=msg}
  invalidate('');
  function show(d){
   el('h4','Doğal titreşim ve elastik atalet tanısı',summary);
   el('p','Kesin tasarım kapalı · mod yeterliliği doğrulanmadı',summary);
   el('p','Yönsel toplam kütle katılımı (radye dahil): '+d.cumulativeRatio.map((v,i)=>['X','Y','Z'][i]+' %'+(100*v).toFixed(2)).join(' · '),summary);
   for(const m of d.modes)el('p',m.mode+'. mod · T = '+m.periodS.toFixed(5)+' s · f = '+m.frequencyHz.toFixed(3)+' Hz',summary);
   for(const r of d.spectrum.directions)el('p',r.axis+' · toplam model elastik atalet CQC: '+r.totalModelInertiaCqcKN.toFixed(3)+' kN',summary);
   const part=d.massPartition;
   if(part?.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC'){
    el('h4','Kaynak eleman kütle dökümü',summary);
    el('p','Radye '+part.raftMassT.toFixed(3)+' t · üstyapı '+part.upperMassT.toFixed(3)+' t',summary);
    for(const row of part.rows)el('p',row.name+' · '+row.massT.toFixed(3)+' t · ağırlık '+row.weightKN.toFixed(3)+' kN',summary);
    for(const dir of part.directions)el('p',dir.axis+' · üstyapı elastik atalet CQC '+dir.upperCqcKN.toFixed(3)+' kN',summary);
    el('p','Sahip kata göre muhasebe; fiziksel kat kesmesi, diyafram kütlesi veya yönetmelik modal yeterliliği değildir.',summary);
   }else el('p','Kütle ayrımı doğrulanamadı: '+(part?.reason??'Kapsam eksik'),summary);
   el('p','Bu değerler yönetmelik taban kesmesi veya eleman tasarım kuvveti değildir.',summary);
   summary.hidden=false;
  }
  // Capture field events even when programmatic updates do not bubble.
  root.addEventListener('input',()=>invalidate(),true);root.addEventListener('change',()=>invalidate(),true);cancel.onclick=()=>invalidate('Hesap iptal edildi.');
  run.onclick=()=>{invalidate('');let url=null;try{
   const input=getInput(),o=options(read()),req=request(input,o);
   url=URL.createObjectURL(dynamicProductWorkerSource);
   const worker=new Worker(url),fail=msg=>{if(job?.worker===worker)invalidate('RED: '+msg)};
   job={worker,url,req,timer:setTimeout(()=>fail('Dinamik hesap süre sınırı'),120000)};
   run.disabled=true;cancel.disabled=false;status.textContent='Hesap başlatıldı.';
   worker.onerror=e=>fail(e.message||'Worker hatası');worker.onmessageerror=()=>fail('Sonuç okunamadı');
   worker.onmessage=({data:m})=>{if(job?.worker!==worker)return;try{
    need(matches(req,current()),'Proje/girdi değişti');if(m.error)return fail(m.error);
    need(matches(m,req),'Dinamik sonuç kimliği');
    if(m.progress){status.textContent=m.progress;return}
    need(m.result?.scope==='ACTIVE_PROJECT_MODAL_ELASTIC_DIAGNOSTIC'&&matches(m.result,req)&&Object.keys(locks).every(k=>m.result[k]===false),'Dinamik sonuç kilidi');
    stop();last=m.result;show(last);download.disabled=false;status.textContent='Deneysel dinamik çözüm tamamlandı.';
   }catch(e){fail(e.message);if(!job)invalidate('RED: '+e.message)}};
   worker.postMessage({model:M,floor:fi,input,options:o,req});
  }catch(e){if(!job&&url)URL.revokeObjectURL(url);invalidate('RED: '+e.message)}};
  download.onclick=()=>{try{need(matches(last,current()),'Eski sonuç');const url=URL.createObjectURL(package69j(last)),a=document.createElement('a');a.href=url;a.download='minicad-dynamic-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}catch(e){invalidate('RED: '+e.message)}};
  const timer=setInterval(()=>{if(!root.isConnected){dispose();return}if(job||last)try{need(matches(job?.req??last,current()),'Proje/girdi değişti')}catch(e){invalidate(e.message)}},250);
  function dispose(){invalidate('');clearInterval(timer)}
  return {invalidate,dispose};
 }
 return {options,request,matches,spectrum,massPartition,solve,mount};
})();
const dynamicProductWorkerSource=typeof document==='undefined'?null:
 new Blob([activeGravityWorkerSource69j,'\n',document.currentScript.textContent],{type:'text/javascript'});
if(typeof document==='undefined'&&typeof self!=='undefined'){
 self.onmessage=({data})=>{try{
  M=data.model;fi=data.floor;const req=miniCadDynamicProduct.request(data.input,data.options);
  if(!miniCadDynamicProduct.matches(req,data.req))throw Error('Dinamik iş kimliği');
  const result=miniCadDynamicProduct.solve(data.input,data.options,progress=>postMessage({...req,progress}));
  postMessage({...req,result});
 }catch(e){postMessage({error:e.message||String(e)})}};
}
