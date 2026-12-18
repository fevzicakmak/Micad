/* Product integration candidate. No new calculation formula or design permission. */
const miniCadStaticProduct=(()=>{
 const need=(x,m)=>{if(!x)throw Error(m)},classes={Kolon:['column','equivalentWall'],Kiriş:['beam','couplingBeam'],Döşeme:['slab'],Perde:['wall','basementWall'],Temel:['raft']},
  number=(v,label)=>{need((typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(Number(v)),label+' gerekli');return Number(v)},
  source=(v,label)=>{need(typeof v==='string'&&v.trim()&&v.trim().length<=300,label+' gerekli (1–300 karakter)');return v.trim()};
 function schema(){
  const t=staticGravityAssembly69j.template(),d=amBuild(),by=new Map(d.elements.map(e=>[e.key,e]));
  need(t.static.elements.length>0&&t.static.foundations.length>0,'Önce taşıyıcı sistem ve radye oluşturun.');
  return {modelHash:t.static.modelHash,elements:t.static.elements.map(e=>{const x=by.get(e.key);need(x&&classes[x.type],'Desteklenmeyen eleman: '+e.label);return {...e,type:x.type,allowedClasses:classes[x.type].slice()}}),foundations:t.static.foundations};
 }
 function input(form){
  const s=schema(),t=staticGravityAssembly69j.template(),src=source(form.source,'Veri kaynağı');
  need(form.modelHash===s.modelHash,'Proje değişti; formu yeniden oluşturun.');
  need(form.confirm===true,'Deney kapsamını açıkça onaylayın.');
  need(Array.isArray(form.elements)&&form.elements.length===s.elements.length&&Array.isArray(form.foundations)&&form.foundations.length===s.foundations.length,'Eleman/temel girdi kapsamı eksik.');
  const lookup=(rows,expected)=>{const m=new Map(rows.map(x=>[x.key,x]));need(m.size===rows.length&&expected.every(e=>m.has(e.key)),'Girdi kimliği eksik veya tekrarlı.');return m};
  const e=lookup(form.elements,s.elements),f=lookup(form.foundations,s.foundations);
  Object.assign(t,{confirm:true,source:src,classes:{}});
  Object.assign(t.static,{confirm:true,source:src,h:number(form.h,'Ağ boyu'),psi:number(form.psi,'Kütle Q katsayısı')});
  t.static.elements=s.elements.map(x=>{const y=e.get(x.key);need(x.allowedClasses.includes(y.cls),'Etkin kesit sınıfı: '+x.label);t.classes[x.key]=y.cls;
   need(y.massG===true&&y.massQ===true,'Bu sürüm G ve Q kütle kapsamının ikisini de açıkça gerektirir: '+x.label);
   return {key:x.key,kind:x.kind,E:number(y.E,x.label+' E'),nu:number(y.nu,x.label+' ν'),gamma:number(y.gamma,x.label+' γ'),g:number(y.g,x.label+' G'),q:number(y.q,x.label+' Q'),massG:true,massQ:true,source:source(y.source||src,x.label+' kaynak')};});
  t.static.foundations=s.foundations.map(x=>{const y=f.get(x.key);return {key:x.key,ks:number(y.ks,'ks'),kx:number(y.kx,'kx'),ky:number(y.ky,'ky'),source:source(y.source||src,'Zemin kaynağı')};});
  if(s.elements.some(x=>x.type==='Perde')){
   need(form.connectionConfirm===true,'Perdeli model için kaynak eşleşmeli monolitik bağlantı beyanı gerekli.');
   Object.assign(t,{connectionProfile:'SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC',connectionConfirm:true,connectionSource:source(form.connectionSource,'Bağlantı kaynağı')});
  }
  live65d.input(t.static);return t;
 }
 // Keep the preset inside the existing activeGravity69j positive-G domain.
 function presetCases(){return [{id:'G',G:1,Q:0},{id:'GQ',G:1,Q:1}]}
 function resultSummary(raw,mode){
  let d;try{d=JSON.parse(raw)}catch{return null}
  if(!d||d.designAllowed!==false||!['single','batch'].includes(mode))return null;
  const rows=mode==='batch'?d.cases:[{...d,id:'Tekil'}];
  const finite=x=>typeof x==='number'&&Number.isFinite(x),count=x=>Number.isSafeInteger(x)&&x>=0;
  if(!Array.isArray(rows)||!rows.length||rows.length>8||new Set(rows.map(r=>r?.id)).size!==rows.length)return null;
  if(!rows.every(r=>r&&typeof r.id==='string'&&r.id.trim()&&finite(r.weights?.G)&&finite(r.weights?.Q)&&count(r.frames)&&count(r.shells)&&finite(r.equilibriumError)&&r.equilibriumError>=0&&r.equilibriumError<1e-7))return null;
  if(mode==='single'&&(!finite(d.maxAbsUZM)||d.maxAbsUZM<0))return null;
  return {rows:rows.map(r=>({id:r.id,G:r.weights.G,Q:r.weights.Q,frames:r.frames,shells:r.shells,error:r.equilibriumError})),maxAbsUZM:mode==='single'?d.maxAbsUZM:null};
 }
 function mount(){
  const el=(tag,txt,parent)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;parent.append(x);return x},
   head=document.querySelector('header'),open=el('button','Canlı statik',head);open.id='miniProductStaticOpen';
  const overlay=el('section','',document.body);overlay.id='miniProductStatic';overlay.hidden=true;overlay.setAttribute('aria-label','Canlı statik hesap');
  Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'100',background:'#162738',overflow:'auto',padding:'12px'});
  let inner=null,disposeForm=()=>{};open.onclick=()=>{
   disposeForm();overlay.hidden=false;overlay.replaceChildren();const bar=el('div','',overlay);el('h2','Canlı statik hesap · önizleme',bar);
   const close=el('button','Modele dön',bar);close.onclick=()=>{disposeForm();overlay.replaceChildren();overlay.hidden=true;inner=null};
   el('p','Yalnız düşey G/Q elastik tanısı; ayrık tek yönlü radye teması. Mühendis onayı olmadan kullanılamaz. Deprem, kesin betonarme ve donatı hesabı değildir.',overlay);
   const refresh=el('button','Güncel projeden form oluştur',overlay),status=el('p','',overlay);status.setAttribute('role','status');
   inner=el('div','',overlay);
   const renderForm=()=>{
    disposeForm();inner.replaceChildren();status.textContent='';
    try{
     const s=schema(),form=el('section','',inner);form.id='miniStaticInputForm';
     const field=(p,label,key,type='number')=>{const l=el('label',label+' ',p);l.style.cssText='display:block;margin:6px 0';const i=el('input','',l);i.type=type;i.dataset.field=key;i.setAttribute('aria-label',label);i.style.cssText='width:min(100%,260px);margin-left:4px';if(type==='number')i.step='any';return i},
      check=(p,label,key)=>{const l=el('label','',p),i=el('input','',l);i.type='checkbox';i.dataset.field=key;i.style.width='auto';l.append(document.createTextNode(' '+label));return i},
      src=field(form,'Malzeme, yük ve zemin veri kaynağı','source','text'),h=field(form,'Hedef ağ kenarı (60–200 cm)','h'),psi=field(form,'Kütle Q katsayısı (0–1)','psi');
     const bulk=el('fieldset','',form);el('legend','Ortak malzeme / yük değerlerini uygula (isteğe bağlı)',bulk);
     const bulkFields={E:field(bulk,'E (MPa)','bulkE'),nu:field(bulk,'Poisson ν','bulkNu'),gamma:field(bulk,'Birim hacim ağırlığı (kN/m³)','bulkGamma'),lineG:field(bulk,'Çubuk ek G (kN/m)','bulkLineG'),lineQ:field(bulk,'Çubuk Q (kN/m)','bulkLineQ'),surfaceG:field(bulk,'Kabuk ek G (kN/m²)','bulkSurfaceG'),surfaceQ:field(bulk,'Kabuk Q (kN/m²)','bulkSurfaceQ')};
     const apply=el('button','Dolu ortak değerleri elemanlara uygula',bulk);
     const mass=check(form,'G ve Q kütle kapsamı bütün elemanlarda dahil','mass');
     el('p','Öz ağırlık motor tarafından hesaplanır; G alanı ek yük içindir. Değerleri proje bazında girin. Sıfır yük için 0 yazın.',form);
     const cards=s.elements.map(x=>{const d=el('details','',form);d.dataset.element=x.key;el('summary',x.label+' · '+x.type,d);const cl=el('select','',d);cl.dataset.field='cls';cl.setAttribute('aria-label',x.label+' etkin sınıf');for(const v of x.allowedClasses)cl.add(new Option(v,v));const fields={};for(const [k,label] of [['E','E (MPa)'],['nu','ν'],['gamma','γ (kN/m³)'],['g','Ek G ('+(x.kind==='line'?'kN/m':'kN/m²')+')'],['q','Q ('+(x.kind==='line'?'kN/m':'kN/m²')+')']])fields[k]=field(d,label,k);
      return {x,d,cl,fields};});
     apply.onclick=()=>{for(const {x,fields} of cards)for(const k of ['E','nu','gamma','g','q']){const i=bulkFields[k]||bulkFields[(x.kind==='line'?'line':'surface')+k.toUpperCase()];if(i?.value.trim())fields[k].value=i.value;} invalidate();};
     const foundations=s.foundations.map(x=>{const p=el('fieldset','',form);p.dataset.foundation=x.key;el('legend','Radye · '+x.key,p);return {x,ks:field(p,'ks (kN/m³)','ks'),kx:field(p,'kx toplam (kN/m)','kx'),ky:field(p,'ky toplam (kN/m)','ky'),source:field(p,'Zemin kaynağı (boşsa ortak kaynak)','source','text')};});
     let wall=null,wallSrc=null;if(s.elements.some(x=>x.type==='Perde')){wall=check(form,'Kaynak eşleşmeli monolitik bağlantı beyanı','connectionConfirm');wallSrc=field(form,'Bağlantı kaynağı','connectionSource','text');}
     const confirm=check(form,'Girdileri kontrol ettim; yalnız deneysel analiz','confirm'),prepare=el('button','Analiz girdilerini hazırla',form);
     const resultArea=el('div','',inner),panel=activeGravity69j.mount(resultArea),ta=panel.querySelector('textarea[aria-label="Aktif proje analiz girdileri"]');
     const observers=[];let modal=null,spectrum=null;
     // Explicitly invalidate the engine before detaching its DOM, not on the next timer tick.
     disposeForm=()=>{
      disposeForm=()=>{};
      for(const observer of observers)observer.disconnect();
      modal?.dispose();spectrum?.dispose();
      if(ta){ta.value='';ta.dispatchEvent(new Event('input'));}
     };
     // The separately mounted external-input punching candidate is not part of live static product scope.
     resultArea.querySelector('#punching-report-69j')?.remove();
     // The product form is the sole input authority. The raw expert panel stays in the engine.
     const reset=Array.from(panel.querySelectorAll('button')).find(b=>b.textContent==='Aktif proje girdi şablonu');
     const batch=panel.querySelector('textarea[aria-label="Aktif statik yük durumları JSON"]');
     need(reset&&batch,'Analiz paneli yük durumu alanı bulunamadı');
     ta.hidden=true;reset.hidden=true;ta.style.display=reset.style.display='none';
     // Render only the current worker receipt, never infer a design pass from equilibrium.
     const outputs=Array.from(panel.children).filter(x=>x.tagName==='PRE'&&x.getAttribute('role')==='status');
     const names=['Aktif statik tanı JSON indir','Yük durumları tanı JSON indir'];
     need(outputs.length===2,'Statik sonuç özeti alanı bulunamadı');
     outputs.forEach((out,i)=>{
      const dl=Array.from(panel.querySelectorAll('button')).find(b=>b.textContent===names[i]);
      need(dl,'Statik sonuç indirme kontrolü bulunamadı');
      const summary=el('section','',panel);summary.dataset.productSummary=i?'batch':'single';summary.hidden=true;
      panel.insertBefore(summary,out);
      const update=()=>{
       summary.replaceChildren();summary.hidden=true;out.hidden=false;
       if(dl.disabled)return;
       const v=resultSummary(out.textContent,i?'batch':'single');if(!v)return;
       el('h4','Statik sonuç özeti',summary);
       el('p','Deneysel sonuç · Kesin tasarım kapalı',summary);
       for(const r of v.rows){
        const item=el('section','',summary);item.style.cssText='border:1px solid #9aa4ae;border-radius:8px;padding:8px;margin:6px 0';
        el('strong',r.id+' · G='+r.G+' / Q='+r.Q,item);
        el('p','Çubuk sonuç kaydı: '+r.frames+' · Kabuk sonuç kaydı: '+r.shells,item);
        el('p','Sayısal denge artığı (göreli): '+r.error.toExponential(3),item);
       }
       if(v.maxAbsUZM!==null)el('p','En büyük mutlak düşey deplasman: '+(v.maxAbsUZM*1000).toPrecision(6)+' mm',summary);
       el('p','İç kuvvetler ve elemanlar için sonuç inceleme düğmesini kullanın. Bu özet yönetmelik uygunluğu veya taşıma kapasitesi göstermez.',summary);
       const details=el('details','',summary);el('summary','Teknik JSON özetini göster',details);const pre=el('pre',out.textContent,details);pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
       out.hidden=true;summary.hidden=false;
      };
      const observer=new MutationObserver(()=>{if(!panel.isConnected){observer.disconnect();return}update()});
      observer.observe(out,{childList:true,characterData:true,subtree:true});observer.observe(dl,{attributes:true,attributeFilter:['disabled']});
      observers.push(observer);
      update();
     });
     const presets=el('button','G / G+Q deney durumlarını hazırla',panel);
     panel.insertBefore(presets,batch);
     presets.onclick=()=>{batch.value=JSON.stringify(presetCases(),null,2);batch.dispatchEvent(new Event('input'));};
     el('p','G ve G+Q ayrı elastik deneylerdir; yönetmelik tasarım birleşimi değildir. Mevcut temas çözümü G > 0 gerektirir; yalnız Q (G=0) desteklenmez. G+Q ile G farkı, doğrusal olmayan temas nedeniyle bağımsız Q çözümü sayılmaz.',form);
     need(ta,'Analiz paneli girdi alanı bulunamadı');panel.hidden=true;resultArea.hidden=true;
     modal=miniCadModalProduct.mount(resultArea);spectrum=miniCadSpectrumProduct.mount(resultArea);
     const goModal=el('button','Dinamik analize geç',panel);panel.insertBefore(goModal,panel.children[1]);goModal.onclick=()=>resultArea.querySelector('#miniProductModal').scrollIntoView({block:'start'});
     const goSpectrum=el('button','Spektrum tanısına geç',panel);panel.insertBefore(goSpectrum,panel.children[2]);goSpectrum.onclick=()=>resultArea.querySelector('#miniProductSpectrum').scrollIntoView({block:'start'});
     function invalidate(){modal.setInput(null);spectrum.setInput(null);ta.value='';ta.dispatchEvent(new Event('input'));panel.hidden=true;resultArea.hidden=true;status.textContent='Girdi değişti. Yeniden hazırlayın.'}
     form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
     prepare.onclick=()=>{invalidate();try{
      const v=input({modelHash:s.modelHash,source:src.value,h:h.value,psi:psi.value,confirm:confirm.checked,connectionConfirm:wall?.checked,connectionSource:wallSrc?.value,
       elements:cards.map(({x,cl,fields})=>({key:x.key,cls:cl.value,...Object.fromEntries(Object.entries(fields).map(([k,i])=>[k,i.value])),massG:mass.checked,massQ:mass.checked})),
       foundations:foundations.map(({x,ks,kx,ky,source})=>({key:x.key,ks:ks.value,kx:kx.value,ky:ky.value,source:source.value}))});
      modal.setInput(v);spectrum.setInput(v);ta.value=JSON.stringify(v,null,2);ta.dispatchEvent(new Event('input'));panel.hidden=false;resultArea.hidden=false;status.textContent=s.elements.length+' eleman hazır. Statik, doğal titreşim veya spektrum tanısını başlatın.';panel.scrollIntoView({block:'start'});
     }catch(e){status.textContent='Eksik/geçersiz girdi: '+e.message;}};
    }catch(e){disposeForm();status.textContent=e.message}
   };refresh.onclick=renderForm;renderForm();
  };
  return open;
 }
 return {schema,input,presetCases,resultSummary,mount};
})();
if(typeof document!=='undefined')miniCadStaticProduct.mount();
