/* Static-only assembly candidate derived from verticalIntegration69j.assemble.
   Only the three dynamic-input guards are removed. Keep all physical, mass,
   load, effective stiffness, contact and model checks. Regression must compare
   both assemblies; no fabricated DTS/spectrum values. Original worker intact. */
const staticGravityAssembly69j=(()=>{
 const need=(ok,msg)=>{if(!ok)throw Error(msg)},locks=vertical69j.locks;
 function assemble(input){need(input?.confirm===true&&typeof input.source==='string'&&input.source.trim(),'Etkin rijitlik ve kaynak beyanı gerekli');need(!common68fEnabled&&!wallContinuity68eEnabled&&!wallContinuity68bEnabled&&!wallContinuity68cEnabled,'İç içe referans deneyi');let s=live65d.input(input.static),before=center65a.canonical(M),raw=[],x=live65dMesh(s.h,s),v=x.b61,G=v.loads.loadVectors.G,Q=v.loads.loadVectors.Q,n=x.j62.trial.dofCount,F0=G.map((a,i)=>a+Q[i]);need(s.elements.every(e=>e.massG&&e.massQ),'Bu sürüm yalnız G ve Q kütle kapsamı açıkça dahil edilmiş modelleri çözer');let classes=input.classes;need(classes&&Object.keys(classes).length===s.elements.length&&s.elements.every(e=>Object.hasOwn(classes,e.key)&&classes[e.key]),'Tüm eleman sınıfları açıkça girilmeli');let a=effective68mBuild(x,{confirm:true,source:input.source,classes,psi:s.psi,excludeRaft:false},f=>raw.push(f));let k=gauge63z.clean(a.effective,v.loads.massDiagonalT,[F0]).k,continuity=column68h(k,x.d61,false);k=continuity.k;let nodes=[...k.stations,...k.shellNodes],mass=massAudit68i(nodes,v.loads),contact=contact61rSolve(k,F0,x.i62.vertical);need(contact.contacts.length===x.i62.vertical.length,'Temel temas kapsamı');need(center65a.canonical(M)===before,'Aktif proje değişti');let r={...locks,id:'active:'+s.modelHash,version:'0.69j-vertical-review',variant:'effective',classes,counts:a.counts,assemblyError:a.assemblyError,columnAudit:continuity.audit,repair:false,mass,geometry63f:modes63fGeometry(k),n,upper:k.upper,rows:k.constraints,nodes,vertical:x.i62.vertical,horizontal:k.springs,solutions:[{name:'G+Q',contacts:contact.contacts,F:F0,displacements:contact.displacements,equilibriumError:contact.equilibriumError}]};let source={G,Q,records:v.loads.records,materials:v.stiffness.material.byElement,stations:v.loads.stations,shellNodes:v.loads.shellNodes};return {r,raw,source,modelHash:s.modelHash,inputHash:hash65a(center65a.canonical(input))}}
 return {assemble,template:()=>template66b()};
})();
/* Active project gravity diagnostic, shares the validated assembly path.
   Existing explicit static/material/spring and mass inputs are retained.
   No production design approval, no silent defaults. */
const activeGravity69j=(()=>{
 const need=(ok,msg)=>{if(!ok)throw Error(msg)};
 const hash=()=>hash65a(center65a.canonical(M));
 const inputHash=input=>hash65a(center65a.canonical(input));
 function validWeights(g,q){
  return [g,q].every(Number.isFinite)&&g>0&&g<=10&&Math.abs(q)<=10;
 }
 function validateCases(cases){
  need(Array.isArray(cases)&&cases.length>=1&&cases.length<=8,'1–8 açık yük durumu gerekli');
  const ids=new Set();
  return cases.map(c=>{
   need(c&&typeof c.id==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(c.id)&&!ids.has(c.id),'Benzersiz yük durumu kimliği gerekli');
   need(validWeights(c.G,c.Q),'G/Q katsayı sınırı');
   ids.add(c.id);return {id:c.id,G:c.G,Q:c.Q};
  });
 }
 const vector=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite);
 const norm=x=>Math.hypot(...x),sub=(a,b)=>a.map((x,i)=>x-b[i]),
  dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const samePoint=(a,b)=>vector(a,3)&&vector(b,3)&&norm(sub(a,b))<=1e-8;
 const frameOrder=['N','Vy','Vz','T','My','Mz'],frameUnits=['kN','kN','kN','kNm','kNm','kNm'];
 const shellOrder=['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy'],
  shellUnits=['kN/m','kN/m','kN/m','kNm/m','kNm/m','kNm/m','kN/m','kN/m'];
 function axesCheck(A){
  need(Array.isArray(A)&&A.length===3&&A.every(v=>vector(v,3)),'Yerel eksen boyutu');
  need(A.every((v,i)=>A.every((w,j)=>Math.abs(dot(v,w)-(i===j?1:0))<1e-8))&&
   norm(sub(cross(A[0],A[1]),A[2]))<1e-8,'Yerel eksen ortogonalliği/yönü');
 }
 function inventory(r,p){
  const {m,els}=p,n=m.n,byDof=new Map(),nodeIds=new Set(),rawIds=new Set(),owners=new Set();
  need(Number.isSafeInteger(n)&&n>0&&n<=30000&&Array.isArray(m.nodes)&&Array.isArray(els),'Analitik ağ boyutu');
  for(const node of m.nodes){
   need(typeof node.id==='string'&&node.id&&!nodeIds.has(node.id)&&vector(node.xyzM,3)&&
    Array.isArray(node.dofs)&&node.dofs.length===6,'Düğüm kimliği/geometri');
   nodeIds.add(node.id);
   for(const d of node.dofs){
    need(Number.isSafeInteger(d)&&d>=1&&d<=n&&!byDof.has(d),'Tekil DOF kapsamı');
    byDof.set(d,node);
   }
  }
  need(byDof.size===n,'Eksik DOF kapsamı');
  const parts=els.map(e=>{
   need(['frame','shell'].includes(e.kind)&&typeof e.id==='string'&&e.id&&!rawIds.has(e.id)&&
    typeof e.element==='string'&&Object.hasOwn(r.classes,e.element),'Fiziksel eleman kimliği');
   rawIds.add(e.id);owners.add(e.element);
   const count=e.kind==='frame'?2:3;
   need(Array.isArray(e.dofs)&&e.dofs.length===count*6&&new Set(e.dofs).size===count*6,'Parça DOF boyutu');
   const nodes=Array.from({length:count},(_,i)=>{
    const d=e.dofs.slice(6*i,6*i+6),node=byDof.get(d[0]);
    need(node&&d.every((v,j)=>v===node.dofs[j]),'Parça/düğüm DOF eşleşmesi');
    return node;
   });
   let xyz,axes,stations,order,units;
   if(e.kind==='frame'){
    xyz=[e.from,e.to];axes=e.axes;order=frameOrder;units=frameUnits;
    stations=xyz.map((v,i)=>({at:i?'J':'I',xyzM:v}));
   }else{
    need(Array.isArray(e.xyz)&&e.xyz.length===3&&e.xyz.every(v=>vector(v,3)),'Kabuk koordinatı');
    xyz=e.xyz.map(v=>v.map(x=>x/100));
    const b=memTri(e.xyz,e.tCm,e.E,e.nu,e.effective.slice(0,2));
    axes=[b.axes.u,b.axes.v,b.axes.normal];order=shellOrder;units=shellUnits;
    stations=xyz.map((v,i)=>({at:i+1,xyzM:v.map((x,j)=>xyz.reduce((sum,w,k)=>sum+w[j]*(i===k?2/3:1/6),0))}));
   }
   need(xyz.every((v,i)=>samePoint(v,nodes[i].xyzM)),'Parça fiziksel koordinatı');
   axesCheck(axes);
   const d=sub(xyz[1],xyz[0]),L=norm(d);
   need(L>1e-9&&norm(sub(axes[0],d.map(x=>x/L)))<1e-8,'Yerel I yönü');
   if(e.kind==='shell'){
    const c=cross(d,sub(xyz[2],xyz[0])),a=norm(c);
    need(a>1e-12&&norm(sub(axes[2],c.map(x=>x/a)))<1e-8,'Kabuk alan/normal');
   }
   return {id:e.id,parent:e.parent??e.id,element:e.element,cls:r.classes[e.element],kind:e.kind,
    dofs:e.dofs.slice(),nodeIds:nodes.map(v=>v.id),axes:axes.map(v=>v.slice()),order:order.slice(),units:units.slice(),stations};
  });
  need(parts.length>0&&Object.keys(r.classes).every(k=>owners.has(k)),'Eksik fiziksel eleman');
  need(Array.isArray(m.rows)&&m.rows.every(row=>Array.isArray(row.terms)&&row.terms.length&&
   row.terms.every(t=>byDof.has(t.dof)&&Number.isFinite(t.coef))),'MPC bağı kapsamı');
  return {dofCount:n,nodeCount:nodeIds.size,partCount:parts.length,physicalElementCount:owners.size,
   nodes:m.nodes.map(v=>({id:v.id,xyzM:v.xyzM.slice(),dofs:v.dofs.slice()})),parts,
   scope:'ANALYTICAL_IDENTITY_CHECK_ONLY',designAllowed:false};
 }
 function resultCoverage(result,inv){
  need(vector(result.displacements,inv.dofCount)&&vector(result.constraintReactions,inv.dofCount),'Sonuç DOF boyutu/sonluluk');
  const rows=[...result.frames.map(v=>({...v,kind:'frame'})),...result.shells.map(v=>({...v,kind:'shell'}))];
  const map=new Map(rows.map(v=>[v.id,v]));
  need(rows.length===inv.parts.length&&map.size===rows.length,'Sonuç parça kapsamı');
  for(const p of inv.parts){
   const v=map.get(p.id);
   need(v&&v.kind===p.kind&&v.element===p.element,'Sonuç fiziksel kimliği');
   if(p.kind==='frame')need(vector(v.I,6)&&vector(v.J,6),'Çubuk uç vektörü');
   else need(Array.isArray(v.stations)&&v.stations.length===3&&
    v.stations.every((s,i)=>s.at===p.stations[i].at&&vector(s.values,8)),'Kabuk Gauss vektörü');
  }
  const mask=result.contactActiveDofs;
  need(Array.isArray(mask)&&mask.every((d,i)=>Number.isSafeInteger(d)&&d>=1&&d<=inv.dofCount&&(!i||mask[i-1]<d)),'Temas maskesi');
  need(Number.isFinite(result.assemblyResidual)&&result.assemblyResidual>=0&&result.assemblyResidual<1e-7&&
   Number.isFinite(result.equilibriumError),'Sonuç denge/sonluluk');
  return true;
 }
 function solveCases(input,cases){
  const selected=validateCases(cases),before=hash(),ih=inputHash(input);
  const a=staticGravityAssembly69j.assemble(input);
  need(a.modelHash===before&&a.inputHash===ih,'Proje/girdi kimliği');
  const p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
  const meshInventory=inventory(a.r,p);
  const results=selected.map(c=>{
   need(hash()===before&&inputHash(input)===ih,'Proje veya girdi değişti');
   // Each case re-solves unilateral contact; no superposition or synthetic vector.
   const result=liveGravity69j.prepared(a.r,a.source,p,c.G,c.Q);
   resultCoverage(result,meshInventory);
   need(hash()===before&&inputHash(input)===ih,'Proje veya girdi değişti');
   return {...result,caseId:c.id,modelHash:before,inputHash:ih,
    scope:'ACTIVE_PROJECT_STATIC_DIAGNOSTIC',seismicInputsUsed:false,designAllowed:false,
    normVerified:false,combinationTransferAllowed:false};
  });
  return {scope:'ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC',modelHash:before,inputHash:ih,
   cases:selected,results,meshInventory,seismicInputsUsed:false,designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
   dynamicDesignAllowed:false,normVerified:false,combinationTransferAllowed:false};
 }
 function solve(input,g,q){
  need(validWeights(g,q),'G/Q katsayı sınırı');
  const batch=solveCases(input,[{id:'single',G:g,Q:q}]);
  const {caseId,...result}=batch.results[0];
  return {...result,meshInventory:batch.meshInventory};
 }
 function current(last,input,g,q){
  return !!last&&last.modelHash===hash()&&last.inputHash===inputHash(input)&&last.weights.G===g&&last.weights.Q===q;
 }
 function currentCases(last,input,cases){
  try{return !!last&&last.scope==='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC'&&
   last.modelHash===hash()&&last.inputHash===inputHash(input)&&
   inputHash(last.cases)===inputHash(validateCases(cases));}catch{return false}
 }
 function mount(parent){
  const el=(tag,text,par=parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.append(e);return e};
  const p=el('section');p.id='active-gravity-69j';p.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Aktif proje · canlı statik tanı',p);
  el('p','Açık proje, belgeli G/Q, malzeme, temel yayları ve etkin rijitlik girdileri. Kütle kapsamı ve psi açıkça beyan edilir; DTS, spektrum ve mod sayısı gerekmez. Deprem yükü uygulanmaz. Tasarım kilitli.',p);
  const ta=el('textarea','',p);ta.rows=12;ta.style.width='100%';ta.setAttribute('aria-label','Aktif proje analiz girdileri');
  const reset=el('button','Aktif proje girdi şablonu',p);
  const inputs=['G','Q'].map(k=>{const l=el('label',k+' katsayısı ',p),i=el('input','',l);i.type='number';i.step='any';i.value=1;i.setAttribute('aria-label','Aktif '+k+' katsayısı');return i});
  const b=el('button','Aktif projeyi statik çöz',p),dl=el('button','Aktif statik tanı JSON indir',p),out=el('pre','',p);
  out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';out.setAttribute('role','status');
  let last=null;
  const clear=()=>{last=null;dl.disabled=true;out.textContent='Girdi veya proje değişti; sonuç yok.'};
  const args=()=>{need(inputs.every(e=>e.value.trim()),'Katsayı gerekli');return [JSON.parse(ta.value),...inputs.map(e=>Number(e.value))]};
  clear();ta.oninput=clear;for(const i of inputs)i.oninput=clear;
  reset.onclick=()=>{clear();try{ta.value=JSON.stringify(staticGravityAssembly69j.template(),null,2)}catch(e){out.textContent='RED: '+e.message}};
  b.onclick=()=>{clear();try{
    last=solve(...args());
    out.textContent=JSON.stringify({model:last.model,modelHash:last.modelHash,weights:last.weights,
      frames:last.frames.length,shells:last.shells.length,maxAbsUZM:last.displacements.filter((_,i)=>i%6===2).reduce((m,x)=>Math.max(m,Math.abs(x)),0),
      open:last.open,equilibriumError:last.equilibriumError,designAllowed:false},null,2);
    dl.disabled=false;
   }catch(e){clear();out.textContent='RED: '+e.message}};
  dl.onclick=()=>{try{
    need(current(last,...args()),'Proje veya girdi değişti');
    const url=URL.createObjectURL(new Blob([JSON.stringify(last)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='active-gravity-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
   }catch(e){clear();out.textContent='RED: '+e.message}};
  el('h4','Aktif proje · ayrı statik yük durumları',p);
  el('p','1–8 durum; her durumda temel teması yeniden çözülür. Katsayılar kullanıcı beyanıdır, yönetmelik birleşimi değildir.',p);
  const batchInput=el('textarea','',p);batchInput.rows=5;batchInput.style.width='100%';
  batchInput.setAttribute('aria-label','Aktif statik yük durumları JSON');
  batchInput.placeholder='[{"id":"G","G":1,"Q":0},{"id":"GQ","G":1,"Q":1}]';
  const batchButton=el('button','Yük durumlarını ayrı ayrı çöz',p),
    batchDl=el('button','Yük durumları tanı JSON indir',p),batchOut=el('pre','',p);
  batchOut.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';batchOut.setAttribute('role','status');
  let lastBatch=null;
  const clearBatch=()=>{lastBatch=null;batchDl.disabled=true;batchOut.textContent='Girdi veya proje değişti; yük durumu sonucu yok.'};
  const batchArgs=()=>[JSON.parse(ta.value),JSON.parse(batchInput.value)];
  clearBatch();
  batchInput.oninput=clearBatch;ta.addEventListener('input',clearBatch);reset.addEventListener('click',clearBatch);
  batchButton.onclick=()=>{clearBatch();try{
   lastBatch=solveCases(...batchArgs());
   batchOut.textContent=JSON.stringify({modelHash:lastBatch.modelHash,inputHash:lastBatch.inputHash,
    cases:lastBatch.results.map(r=>({id:r.caseId,weights:r.weights,frames:r.frames.length,shells:r.shells.length,
     open:r.open,equilibriumError:r.equilibriumError})),designAllowed:false},null,2);
   batchDl.disabled=false;
  }catch(e){clearBatch();batchOut.textContent='RED: '+e.message}};
  batchDl.onclick=()=>{try{
   need(currentCases(lastBatch,...batchArgs()),'Proje, girdi veya yük durumları değişti');
   const url=URL.createObjectURL(new Blob([JSON.stringify(lastBatch)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='active-gravity-case-set-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(e){clearBatch();batchOut.textContent='RED: '+e.message}};
  // External model edits invalidate the display as well as the export.
  const timer=setInterval(()=>{if(!p.isConnected){clearInterval(timer);return}if(last){try{if(!current(last,...args()))clear()}catch{clear()}}if(lastBatch){try{if(!currentCases(lastBatch,...batchArgs()))clearBatch()}catch{clearBatch()}}},500);
  return p;
 }
 return {solve,current,solveCases,currentCases,inventory,resultCoverage,mount};
})();
