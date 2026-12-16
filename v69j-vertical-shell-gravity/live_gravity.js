/* Live reference gravity diagnostic, not actual project design. */
const liveGravity69j=(()=>{
 const need=(b,m)=>{if(!b)throw Error(m)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),
 mv=(a,x)=>a.map(r=>dot(r,x)),scale=(a,k)=>a.map(x=>x*k),
 add=(a,b)=>a.map((x,i)=>x+b[i]),max=a=>a.reduce((m,x)=>Math.max(m,Math.abs(x)),0),
 locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false};
 function run(r,raw,source,g,q){
  need([g,q].every(Number.isFinite)&&g>0&&g<=10&&Math.abs(q)<=10,'G/Q katsayı sınırı');
  need(['realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed'].every(k=>r[k]===false),'Yalnız kilitli referans model');
  return prepared(r,source,response69i.prepare(r,raw,source),g,q);
 }
 // A job-local immutable-by-ownership context: reuse only load ledger and
 // sparse elastic rows, never contact masks, factors or displacement vectors.
 function prepareBatch(r,source,a){
  const {m,els}=a;
  need(['realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed'].every(k=>r[k]===false&&m[k]===false),'Kilitli ağ gerekli');
  const ledger=sections68tc.ledger({...r,n:m.n},els,{...source,G:m.F.G,Q:m.F.Q});
  const elasticRows=sparse63eRows(m.upper,m.n);
  const fl=new Map(ledger.frames.map(f=>[f.id,f]));
  return Object.freeze({solve:(g,q)=>solveCase(r,m,els,ledger,elasticRows,fl,g,q)});
 }
 function prepared(r,source,a,g,q){
  need([g,q].every(Number.isFinite)&&g>0&&g<=10&&Math.abs(q)<=10,'G/Q katsayı sınırı');
  return prepareBatch(r,source,a).solve(g,q);
 }
 function solveCase(r,m,els,ledger,elasticRows,fl,g,q){
  need([g,q].every(Number.isFinite)&&g>0&&g<=10&&Math.abs(q)<=10,'G/Q katsayı sınırı');
  const F=add(scale(ledger.G,g),scale(ledger.Q,q));
  const sol=contact61rSolve({dofCount:m.n,upper:m.upper,constraints:m.rows},F,r.vertical);
  need(sol.realDesignAllowed===false&&sol.solveAllowed===false,'Temas kapsamı');
  const u=sol.displacements,frames=[],shells=[],assembled=Array(m.n).fill(0);
  for(const f of els){
   const x=f.dofs.map(d=>u[d-1]); let K;
   if(f.kind==='frame'){
    K=f.Kglobal; const l=fl.get(f.id);
    need(l&&l.dofs.join()===f.dofs.join(),'Çubuk yük kimliği');
    const global=mv(K,x).map((v,i)=>v-g*l.G[i]-q*l.Q[i]);
    const local=Array.from({length:4},(_,i)=>mv(f.axes,global.slice(3*i,3*i+3))).flat();
    frames.push({id:f.id,element:f.element,I:scale(local.slice(0,6),-1),J:local.slice(6)});
   }else{
    const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
    K=dkmtShellTri(f.xyz,f.tCm,f.E,f.nu,f.effective).Kglobal;
    const {u:ex,v:ey,normal:n}=b.axes;let tr=[],rot=[];
    for(let i=0;i<3;i++){
     const d=x.slice(6*i,6*i+3),rr=x.slice(6*i+3,6*i+6);
     tr.push(dot(ex,d),dot(ey,d));rot.push(dot(n,d),-dot(ey,rr),dot(ex,rr));
    }
    const N=scale(mv(b.D,mv(b.B,tr)),b.thicknessM);
    shells.push({id:f.id,element:f.element,stations:[0,1,2].map(j=>({at:j+1,values:[...N,...mv(t.bendingD,mv(t.curvatureBAtGauss[j],rot)),...scale(mv(t.shearBAtGauss[j],rot),t.shearS)]}))});
   }
   mv(K,x).forEach((v,i)=>assembled[f.dofs[i]-1]+=v);
  }
  for(const s of r.horizontal)assembled[s.dof-1]+=(s.kKNperM??s.k)*u[s.dof-1];
  const ku=Array.from(sparse63eMV(elasticRows,u));
  const err=max(assembled.map((v,i)=>v-ku[i]))/Math.max(1,max(ku));
  need(err<1e-7,'Eleman montaj dengesi');
  const {work,limit,peak,factors,baseEntries}=sol.stats;
  need([work,limit,peak,factors,baseEntries,sol.reducedDofs,sol.iterations].every(v=>Number.isSafeInteger(v)&&v>=0)&&work<=limit,'Çözücü kaynak sayaçları');
  return {...locks,model:r.id,weights:{G:g,Q:q},displacements:u,constraintReactions:sol.constraintReaction,
    solverStats:{work,limit,peakFactorEntries:peak,factorizations:factors,baseEntries,reducedDofs:sol.reducedDofs,iterations:sol.iterations},
    contactActiveDofs:sol.contacts.filter(c=>c.state==='COMPRESSION').map(c=>c.dof).sort((a,b)=>a-b),
    contacts:sol.contacts,open:sol.openNodeCount,assemblyResidual:err,frames,shells,
    equilibriumError:sol.equilibriumError,normativeCombinationVerified:false,scope:'LIVE_REFERENCE_GRAVITY_DIAGNOSTIC'};
 }
 function mount(parent){
  const el=(tag,text,par=parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.append(e);return e};
  const p=el('section');p.id='live-gravity-69j';p.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Canlı statik analiz · referans tanısı',p);
  el('p','Yalnız referans modeller. G/Q deney katsayıları yönetmelik birleşimi değildir. Kesin tasarım kilitli.',p);
  const sel=el('select','',p);sel.setAttribute('aria-label','Referans model');
  for(const id of reference68m.cases)sel.add(new Option(id,id));
  const inputs=[['G',1],['Q',1]].map(([k,v])=>{const l=el('label',k+' katsayısı ',p),i=el('input','',l);i.type='number';i.step='any';i.value=v;i.setAttribute('aria-label',k+' katsayısı');return i});
  const b=el('button','Canlı statik çöz',p),download=el('button','Tanı JSON indir',p),out=el('pre','',p);
  out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';let last=null;
  const clear=()=>{last=null;download.disabled=true;out.textContent='Girdi değişti; sonuç yok.'};
  clear();for(const e of [sel,...inputs])e.oninput=clear;
  b.onclick=()=>{clear();try{
   need(inputs.every(e=>e.value.trim()),'Katsayı gerekli');
   const {r,raw,source}=sections68tc.setup(sel.value);
   last=run(r,raw,source,...inputs.map(e=>Number(e.value)));
   out.textContent=JSON.stringify({model:last.model,weights:last.weights,frames:last.frames.length,shells:last.shells.length,
     maxAbsUZM:Math.max(...last.displacements.filter((_,i)=>i%6===2).map(Math.abs)),
     open:last.open,equilibriumError:last.equilibriumError,...locks},null,2);
   download.disabled=false;
  }catch(e){clear();out.textContent='RED: '+e.message}};
  download.onclick=()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='live-gravity-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)};
  return p;
 }
 return {run,prepared,prepareBatch,mount};
})();
