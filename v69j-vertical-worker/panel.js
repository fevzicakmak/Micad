const cancel=make('button','İptal',p),progress=make('progress',undefined,p);
p.insertBefore(cancel,download);
cancel.disabled=true;progress.hidden=true;progress.max=6;
progress.setAttribute('aria-label','Düşey hesap aşaması');
o.setAttribute('role','status');
let job=null;
function stop(){
  if(job){
    job.worker.terminate();
    URL.revokeObjectURL(job.url);
    job=null;
  }
  cancel.disabled=true;b.disabled=false;progress.hidden=true;
}
cancel.onclick=()=>{invalidate();o.textContent='Hesap iptal edildi.'};
b.onclick=()=>{
  invalidate();
  let url;
  try{
    const input=JSON.parse(ta.value);
    if(typeof Worker!=='function')throw Error('Web Worker desteği gerekli');
    const modelHash=hash65a(center65a.canonical(M)),inputHash=hash65a(center65a.canonical(input));
    url=URL.createObjectURL(verticalWorkerSource69j);
    const worker=new Worker(url);
    job={worker,url};
    b.disabled=true;cancel.disabled=false;progress.value=0;progress.hidden=false;
    o.textContent='Hesap hazırlanıyor…';
    const fail=msg=>{if(job?.worker===worker){invalidate();o.textContent='RED: '+msg}};
    worker.onerror=e=>fail(e.message||'Arka plan işlemi başlatılamadı');
    worker.onmessageerror=()=>fail('Sonuç okunamadı');
    worker.onmessage=({data})=>{
      if(job?.worker!==worker)return;
      if(data.error)return fail(data.error);
      if(data.stage){progress.value=Math.max(progress.value,data.stage);o.textContent=data.label;return}
      try{
        if(modelHash!==data.modelHash||inputHash!==data.inputHash||
           modelHash!==hash65a(center65a.canonical(M))||
           inputHash!==hash65a(center65a.canonical(JSON.parse(ta.value))))
          return fail('Proje veya girdi değişti');
        if(!(data.blob instanceof Blob))return fail('Sonuç paketi eksik');
        stop();last=data;o.textContent=data.summary;download.disabled=false;
      }catch(e){fail(e.message)}
    };
    worker.postMessage({model:M,floor:fi,input});
  }catch(e){
    if(url&&!job)URL.revokeObjectURL(url);
    invalidate();o.textContent='RED: '+e.message;
  }
};
