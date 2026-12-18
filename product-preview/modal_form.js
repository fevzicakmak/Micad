/* Product gate: active-model free-vibration diagnostic, using the same explicit
   material/load/contact assembly as the static product. No new design formula. */
const miniCadModalProduct=(()=>{
 const need=(ok,msg)=>{if(!ok)throw Error(msg)},finite=Number.isFinite,
  locks=Object.freeze({designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,modalAdequacyConfirmed:false}),
  scope='ACTIVE_PROJECT_FREE_VIBRATION_DIAGNOSTIC',note='Yarı rijit 3B ağ, bağımsız G+Q ön çözümünün temas durumu sabit, radye dahil brüt kütle. Serbest titreşim; spektrum, deprem kuvveti, mod yeterliliği, yerel düşey deprem veya tasarım sonucu değildir.',hash=v=>hash65a(center65a.canonical(v));
 function request(input,modeCount){
  need(input?.confirm===true&&input.static?.confirm===true&&input.static.modelHash===hash(M),'Aktif proje veya onaylı girdi değişti.');
  need(Number.isInteger(modeCount)&&modeCount>=2&&modeCount<=18,'Mod sayısı 2–18 arasında tam sayı olmalı.');
  return {modelHash:hash(M),inputHash:hash(input),modeCount,scope,connectionProfile:input.connectionProfile??null};
 }
 function matches(rec,req){return !!rec&&!!req&&['modelHash','inputHash','modeCount','scope','connectionProfile'].every(k=>rec[k]===req[k]);}
 function solve(input,modeCount){
  const req=request(input,modeCount),a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),d=modal69e.prepare(a.r,p.m),e=sparse68tnSolve(d,modeCount);
  need(matches(req,request(input,modeCount))&&e.realDesignAllowed===false&&e.dynamicDesignAllowed===false,'Modal çözüm kökeni veya kilidi.');
  const result={...req,...locks,model:a.r.id,fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,activeContacts:d.activeContacts,totalContacts:a.r.vertical.length,
   totalDirectionalMassT:e.totalDirectionalMassT,cumulativeRatio:e.cumulativeRatio,massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,
   modes:e.modes.map((m,i)=>({mode:i+1,lambda:m.lambda,periodS:m.periodS,residual:m.residual,effectiveMassT:m.effectiveMassT,cumulativeRatio:m.cumulativeRatio})),
   note};
  need(valid(result,req),'Sonuç kapsamı veya sayısal denetim başarısız.');return result;
 }
 function valid(r,req){
  const trip=(v,p)=>Array.isArray(v)&&v.length===3&&v.every(x=>finite(x)&&p(x)),ratio=v=>trip(v,x=>x>=0&&x<=1+1e-6),
    close=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b));
  if(!matches(r,req)||!Object.keys(locks).every(k=>r[k]===false)||r.note!==note||r.model!=='active:'+req.modelHash||!Number.isInteger(r.fullDofs)||!Number.isInteger(r.reducedDofs)||r.reducedDofs<r.modeCount||r.fullDofs<r.reducedDofs||
     !Number.isInteger(r.activeContacts)||!Number.isInteger(r.totalContacts)||r.activeContacts<0||r.activeContacts>r.totalContacts||!trip(r.totalDirectionalMassT,x=>x>0)||!ratio(r.cumulativeRatio)||
     ![r.massOrthError,r.stiffOrthError].every(x=>finite(x)&&x>=0&&x<1e-6)||!Array.isArray(r.modes)||r.modes.length!==req.modeCount)return false;
  let cumulative=[0,0,0];
  for(let i=0;i<r.modes.length;i++){
   const m=r.modes[i];if(!m||m.mode!==i+1||!finite(m.lambda)||m.lambda<=0||(i&&m.lambda<r.modes[i-1].lambda*(1-1e-8))||!finite(m.periodS)||m.periodS<=0||!close(m.periodS,2*Math.PI/Math.sqrt(m.lambda))||!finite(m.residual)||m.residual<0||m.residual>=1e-6||!trip(m.effectiveMassT,x=>x>=0)||!ratio(m.cumulativeRatio))return false;
   cumulative=cumulative.map((v,k)=>v+m.effectiveMassT[k]);if(!m.cumulativeRatio.every((v,k)=>close(v,cumulative[k]/r.totalDirectionalMassT[k])))return false;
  }
  return r.cumulativeRatio.every((x,k)=>close(x,cumulative[k]/r.totalDirectionalMassT[k]));
 }
 function mount(parent){
  const el=(tag,txt,p)=>{let x=document.createElement(tag);if(txt)x.textContent=txt;p.append(x);return x},section=el('section','',parent);section.id='miniProductModal';
  section.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Dinamik analiz · doğal titreşim',section);
  el('p','Aynı aktif model, malzeme, kütle ve temel girdileri. Bağımsız G+Q ön çözümünün temas durumu sabitlenir. X/Y/Z etkin kütle ve doğal periyotlar; deprem spektrumu ve kesin tasarım henüz kapalı.',section);
  const label=el('label','Hesaplanacak mod sayısı (2–18) ',section),count=el('input','',label);count.type='number';count.min='2';count.max='18';count.step='1';count.setAttribute('aria-label','Hesaplanacak mod sayısı');
  const run=el('button','Aktif projeyi modal çöz',section),cancel=el('button','Modal hesabı iptal et',section),download=el('button','Modal tanı JSON indir',section),status=el('p','',section),summary=el('div','',section);status.setAttribute('role','status');summary.id='miniModalResults';
  let input=null,job=null,receipt=null;
  function stop(){if(job){job.worker.terminate();URL.revokeObjectURL(job.url);job=null;}cancel.disabled=true;run.disabled=!input;}
  function clear(msg){stop();receipt=null;download.disabled=true;summary.replaceChildren();summary.hidden=true;status.textContent=msg;}
  const current=()=>request(input,count.value.trim()?Number(count.value):NaN);
  function setInput(v){input=v;clear(v?'Mod sayısını girin.':'Statik girdileri yeniden hazırlayın.');}
  count.oninput=()=>clear('Mod sayısı değişti; sonuç iptal.');
  cancel.onclick=()=>clear('Modal hesap iptal edildi.');
  function show(r){summary.replaceChildren();el('strong','Deneysel modal sonuç · Kesin tasarım kapalı',summary);el('p',r.reducedDofs+' indirgenmiş serbestlik · '+r.activeContacts+'/'+r.totalContacts+' basınç teması',summary);
   el('p','Hesaplanan etkin kütle oranı (radye dahil brüt kütle): '+['X','Y','Z'].map((v,k)=>v+' %'+(100*r.cumulativeRatio[k]).toFixed(2)).join(' · '),summary);
   const wrap=el('div','',summary);wrap.style.overflowX='auto';const table=el('table','',wrap);table.style.cssText='width:100%;font-size:13px;text-align:right';
   const head=el('tr','',el('thead','',table));for(const name of ['Mod','T (s)','X (t)','Y (t)','Z (t)'])el('th',name,head);
   const body=el('tbody','',table);for(const m of r.modes){const row=el('tr','',body);for(const x of [m.mode,m.periodS.toPrecision(5),...m.effectiveMassT.map(v=>v.toPrecision(4))])el('td',String(x),row)}
   el('p',note,summary);summary.hidden=false;
  }
  run.onclick=()=>{clear('Modal hesap hazırlanıyor…');let url=null;
   try{const req=current();need(typeof Worker==='function'&&miniCadModalWorkerSource instanceof Blob,'Web Worker desteği gerekli');
    need(new Blob([JSON.stringify({model:M,input})]).size<=8*1024*1024,'Girdi boyut sınırı (8 MiB)');url=URL.createObjectURL(miniCadModalWorkerSource);const worker=new Worker(url);job={worker,url,req,started:performance.now()};run.disabled=true;cancel.disabled=false;
    const fail=msg=>{if(job?.worker===worker)clear('RED: '+msg)};
    worker.onerror=e=>fail(e.message||'Modal Worker hatası');worker.onmessageerror=()=>fail('Modal işçi sonucu okunamadı');
    worker.onmessage=({data})=>{if(job?.worker!==worker)return;try{need(section.isConnected&&matches(req,current())&&performance.now()-job.started<limits69j.timeMs,'Proje, girdi veya zaman sınırı değişti');if(data.error)throw Error(data.error);need(valid(data,req),'Eksik veya uyumsuz modal sonuç');show(data);stop();receipt=data;download.disabled=false;status.textContent='Modal çözüm tamamlandı.'}catch(e){fail(e.message);}};
    worker.postMessage({model:M,floor:fi,input,req});
   }catch(e){if(!job&&url)URL.revokeObjectURL(url);clear('RED: '+e.message);}
  };
  download.onclick=()=>{try{need(valid(receipt,current()),'Sonuç eski veya geçersiz.');const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='active-modal-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){clear('RED: '+e.message);}};
  const timer=setInterval(()=>{if(!section.isConnected){dispose();return;}if(job||receipt){try{need(matches(job?.req??receipt,current()),'Proje veya girdi değişti.');if(job)need(performance.now()-job.started<limits69j.timeMs,'Modal zaman sınırı aşıldı.');}catch(e){clear('RED: '+e.message);}}},250);
  function dispose(){clearInterval(timer);setInput(null);}
  setInput(null);return {setInput,dispose};
 }
 return {request,matches,solve,valid,mount};
})();
/* Append to the existing worker blob: preserve all engine extraction offsets. */
const miniCadModalWorkerSource=typeof document==='undefined'?null:new Blob([activeGravityWorkerSource69j,'\n',document.currentScript.textContent],{type:'text/javascript'});
if(typeof document==='undefined'&&typeof self!=='undefined')self.onmessage=({data})=>{
 try{M=data.model;fi=data.floor;const req=miniCadModalProduct.request(data.input,data.req.modeCount);if(!miniCadModalProduct.matches(req,data.req))throw Error('Modal istek kimliği uyuşmadı');postMessage(miniCadModalProduct.solve(data.input,req.modeCount));}
 catch(e){postMessage({error:e.message||String(e)})}
};
