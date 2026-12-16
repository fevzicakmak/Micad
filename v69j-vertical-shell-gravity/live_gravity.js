/* Live reference gravity diagnostic, not actual project design. */
const liveGravity69j=(()=>{
 const need=(b,m)=>{if(!b)throw Error(m)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),
 mv=(a,x)=>a.map(r=>dot(r,x)),scale=(a,k)=>a.map(x=>x*k),
 add=(a,b)=>a.map((x,i)=>x+b[i]),max=a=>a.reduce((m,x)=>Math.max(m,Math.abs(x)),0),
 locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false};
 // Linear original-chord equilibrium with the live signed cut convention:
 // F'=-q, M'=-ex cross F. Uniform force only, no distributed couples.
 const sectionKeys=['N','Vy','Vz','T','My','Mz'];
 function sectionDiagram(I,J,L,q,details=true){
  need([I,J].every(v=>Array.isArray(v)&&v.length===6&&v.every(Number.isFinite))&&
   Array.isArray(q)&&q.length===3&&q.every(Number.isFinite)&&Number.isFinite(L)&&L>1e-9,'Kesit diyagramı girdisi');
  const [qx,qy,qz]=q;
  const p=[[I[0],-qx*L],[I[1],-qy*L],[I[2],-qz*L],[I[3]],
   [I[4],I[2]*L,-qz*L*L/2],[I[5],-I[1]*L,qy*L*L/2]];
  const at=t=>p.map(a=>a.reduceRight((v,c)=>v*t+c,0));
  const end=at(1),errors=end.map((v,i)=>Math.abs(v-J[i])/Math.max(1,Math.abs(I[i]),Math.abs(J[i]),...p[i].map(Math.abs)));
  const err=Math.max(...errors);
  need(Number.isFinite(err)&&err<1e-7,'Birinci mertebe kesit uç dengesi: '+err);
  if(!details)return {lengthM:L,qLocalKNm:q.slice(),endError:err};
  const extrema={},ts=Array.from({length:21},(_,i)=>i/20);
  p.forEach((a,i)=>{
   const candidates=[0,1],b=a[1]??0,c=a[2]??0;
   if(c!==0){const t=-b/(2*c);if(Number.isFinite(t)&&t>0&&t<1){candidates.push(t);ts.push(t)}}
   const v=candidates.map(t=>({s:t,xM:t*L,value:at(t)[i],vector:at(t)})).sort((a,b)=>a.value-b.value);
   extrema[sectionKeys[i]]={min:v[0],max:v[v.length-1]};
  });
  const stations=[...new Set(ts)].sort((a,b)=>a-b).map(t=>({s:t,xM:t*L,v:at(t)}));
  return {scope:'LINEAR_UNIFORM_LOAD_SECTION_DIAGNOSTIC',lengthM:L,qLocalKNm:q.slice(),polynomials:p,stations,extrema,endError:err,designAllowed:false};
 }
 // Algebraic equilibrium at original analytical DOFs. Element actions are
 // K_e u_e - f_e (consistent distributed load removed); constraint reaction
 // is the signed net C^T reaction, not an independently identified support.
 function auditNodal(a){
  const names=['frame','shell','point','horizontal','contact','constraint'],n=a?.frame?.length;
  need(Number.isSafeInteger(n)&&n>0&&n<=30000&&names.every(k=>Array.isArray(a[k])&&a[k].length===n&&a[k].every(Number.isFinite)),'Düğüm denge vektörleri');
  const residual=[],relative=[];let worst=0,worstDof=1;
  for(let i=0;i<n;i++){
   const v=a.frame[i]+a.shell[i]-a.point[i]+a.horizontal[i]-a.contact[i]-a.constraint[i],
    den=Math.max(1,names.reduce((z,k)=>z+Math.abs(a[k][i]),0)),e=Math.abs(v)/den;
   need(Number.isFinite(v)&&Number.isFinite(e),'Düğüm denge sonluluğu');
   residual.push(v);relative.push(e);if(e>worst){worst=e;worstDof=i+1}
  }
  need(worst<1e-7,'Düğüm kuvvet/moment dengesi: '+worst+' DOF '+worstDof);
  return {scope:'ALGEBRAIC_NODAL_EQUILIBRIUM_DIAGNOSTIC',...a,residual,relative,maxRelativeResidual:worst,worstDof,
   designAllowed:false,constraintIndividualForcesVerified:false,physicalJointDesignVerified:false};
 }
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
  const fl=new Map([...ledger.frames,...ledger.shells].map(f=>[f.id,f]));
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
  const nodal=Object.fromEntries(['frame','shell','point','horizontal','contact'].map(k=>[k,Array(m.n).fill(0)]));
  const scatter=(dest,dofs,v)=>{need(dofs.length===v.length&&v.every(Number.isFinite),'Düğüm katkısı');dofs.forEach((d,i)=>{need(Number.isSafeInteger(d)&&d>=1&&d<=m.n,'Düğüm katkı DOF');dest[d-1]+=v[i]})};
  for(const f of els){
   const x=f.dofs.map(d=>u[d-1]); let K,global;
   const l=fl.get(f.id);need(l&&l.dofs.join()===f.dofs.join(),'Eleman yük kimliği');
   if(f.kind==='frame'){
    K=f.Kglobal;
    global=mv(K,x).map((v,i)=>v-g*l.G[i]-q*l.Q[i]);
    const local=Array.from({length:4},(_,i)=>mv(f.axes,global.slice(3*i,3*i+3))).flat();
    const I=scale(local.slice(0,6),-1),J=local.slice(6),qLocal=mv(f.axes,add(scale(l.qG,g),scale(l.qQ,q)));
    const sectionLoad=sectionDiagram(I,J,f.lengthM,qLocal,false);
    frames.push({id:f.id,element:f.element,I,J,sectionLoad});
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
   const elastic=mv(K,x);
   if(f.kind==='shell')global=elastic.map((v,i)=>v-g*l.G[i]-q*l.Q[i]);
   scatter(nodal[f.kind],f.dofs,global);
   scatter(assembled,f.dofs,elastic);
  }
  for(const p of ledger.points)scatter(nodal.point,p.dofs,scale(p.v,p.case==='G'?g:q));
  for(const s of r.horizontal){const v=(s.kKNperM??s.k)*u[s.dof-1];scatter(nodal.horizontal,[s.dof],[v]);scatter(assembled,[s.dof],[v])}
  for(const c of sol.contacts)scatter(nodal.contact,[c.dof],[c.reactionKN]);
  const nodalAudit=auditNodal({...nodal,constraint:sol.constraintReaction.slice()});
  const ku=Array.from(sparse63eMV(elasticRows,u));
  const err=max(assembled.map((v,i)=>v-ku[i]))/Math.max(1,max(ku));
  need(err<1e-7,'Eleman montaj dengesi');
  const {work,limit,peak,factors,baseEntries}=sol.stats;
  need([work,limit,peak,factors,baseEntries,sol.reducedDofs,sol.iterations].every(v=>Number.isSafeInteger(v)&&v>=0)&&work<=limit,'Çözücü kaynak sayaçları');
  return {...locks,model:r.id,weights:{G:g,Q:q},displacements:u,constraintReactions:sol.constraintReaction,
    solverStats:{work,limit,peakFactorEntries:peak,factorizations:factors,baseEntries,reducedDofs:sol.reducedDofs,iterations:sol.iterations},
    contactActiveDofs:sol.contacts.filter(c=>c.state==='COMPRESSION').map(c=>c.dof).sort((a,b)=>a-b),
    contacts:sol.contacts,open:sol.openNodeCount,assemblyResidual:err,frames,shells,nodalAudit,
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
 return {run,prepared,prepareBatch,sectionDiagram,auditNodal,mount};
})();
