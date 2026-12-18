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
  return {...locks,...req,scope:'ACTIVE_PROJECT_MODAL_ELASTIC_DIAGNOSTIC',options:o,
   contact:{baseline:'G+Q',active:d.activeContacts,open:base.open,equilibriumError:base.equilibriumError,fixedTangent:true},
   fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,
   totalDirectionalMassT:e.totalDirectionalMassT,cumulativeRatio:e.cumulativeRatio,
   modes:e.modes.map(({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})=>({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})),
   spectrum:sp,limitations:['Kısıtlı brüt toplam model kütlesi (radye dahil); yönetmelik üstyapı kütlesi değildir.','G+Q ayrık temas teğeti sabittir; temas değiştirme ve ikinci mertebe yok.','Yatay elastik toplam atalet, tasarım taban kesmesi değildir; azaltma, dışmerkezlik, kat kesmesi ve işaretli birleşim yok.','Mod yeterliliği ve eksik mod etkisi doğrulanmadı; kesin tasarım ve betonarme aktarımı kapalı.']};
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
 return {options,request,matches,spectrum,solve,mount};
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
