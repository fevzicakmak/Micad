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
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const minus=(a,b)=>a.map((v,i)=>v-b[i]),zero6=()=>Array(6).fill(0);
 function addAt(out,xyz,force,moment=[0,0,0]){
  const m=add(cross(xyz,force),moment);
  for(let j=0;j<3;j++){out[j]+=force[j];out[j+3]+=m[j]}
 }
 function resultants(nodes,vec){
  const out=zero6(),seen=new Set();
  need(Array.isArray(vec)&&vec.length>0&&vec.length<=30000&&vec.every(Number.isFinite),'Global vektör');
  for(const n of nodes){
   need(Array.isArray(n.xyzM)&&n.xyzM.length===3&&n.xyzM.every(Number.isFinite)&&Array.isArray(n.dofs)&&n.dofs.length===6,'Global düğüm');
   for(const d of n.dofs){need(Number.isSafeInteger(d)&&d>=1&&d<=vec.length&&!seen.has(d),'Global DOF');seen.add(d)}
   const v=n.dofs.map(d=>vec[d-1]);addAt(out,n.xyzM,v.slice(0,3),v.slice(3));
  }
  need(seen.size===vec.length&&out.every(Number.isFinite),'Global kapsam');return out;
 }
 function sourceResultants(nodes,els,ledger,g,q){
  const byId=new Map([...ledger.frames,...ledger.shells].map(x=>[x.id,x])),byDof=new Map(nodes.map(n=>[n.dofs[0],n]));
  const line=zero6(),surface=zero6(),point=zero6();
  for(const e of els){
   const l=byId.get(e.id);need(l&&l.dofs.join()===e.dofs.join(),'Global yük kimliği');
   const density=add(scale(l.qG,g),scale(l.qQ,q));
   if(e.kind==='frame'){
    const d=minus(e.to,e.from),L=Math.hypot(...d);
    need(L>0,'Global çizgi uzunluğu');addAt(line,scale(add(e.from,e.to),.5),scale(density,L));
   }else{
    const xyz=e.xyz.map(v=>scale(v,.01)),area=Math.hypot(...cross(minus(xyz[1],xyz[0]),minus(xyz[2],xyz[0])))/2;
    need(area>0,'Global kabuk alanı');addAt(surface,scale(add(add(xyz[0],xyz[1]),xyz[2]),1/3),scale(density,area));
   }
  }
  for(const p of ledger.points){const n=byDof.get(p.dofs[0]);need(n&&n.dofs.join()===p.dofs.join(),'Global nokta yükü');const v=scale(p.v,p.case==='G'?g:q);addAt(point,n.xyzM,v.slice(0,3),v.slice(3))}
  return {line,surface,point};
 }
 function globalBalance(nodes,F,a,contacts,source){
  const finite6=v=>Array.isArray(v)&&v.length===6&&v.every(Number.isFinite);
  need(source&&['line','surface','point'].every(k=>finite6(source[k])),'Global kaynak bileşkesi');
  const applied=resultants(nodes,F),integrated=add(add(source.line,source.surface),source.point),
   horizontal=scale(resultants(nodes,a.horizontal),-1),vertical=resultants(nodes,a.contact),constraint=resultants(nodes,a.constraint);
  const support=add(add(horizontal,vertical),constraint),residual=add(applied,support),sourceResidual=minus(applied,integrated);
  const rel=(r,terms)=>r.map((x,i)=>Math.abs(x)/Math.max(1,terms.reduce((z,t)=>z+Math.abs(t[i]),0)));
  const relative=rel(residual,[applied,horizontal,vertical,constraint]),sourceRelative=rel(sourceResidual,[applied,source.line,source.surface,source.point]);
  need(Math.max(...relative,...sourceRelative)<1e-7,'Global kuvvet/moment dengesi '+Math.max(...relative,...sourceRelative));
  const byDof=new Map(nodes.map(n=>[n.dofs[2],n])),groups=new Map(),seen=new Set();
  for(const c of contacts){
   const n=byDof.get(c.dof);need(n&&!seen.has(c.dof)&&Number.isFinite(c.area)&&c.area>0&&Number.isFinite(c.reactionKN)&&c.reactionKN>=0&&Number.isFinite(c.pressureKPa)&&c.pressureKPa>=0&&['COMPRESSION','OPEN'].includes(c.state),'Global temel teması');
   seen.add(c.dof);const id=typeof c.element==='string'&&c.element?c.element:'UNASSIGNED';
   if(!groups.has(id))groups.set(id,{id,nodeCount:0,openCount:0,areaM2:0,compressedAreaM2:0,reactionKN:0,peakNodalPressureKPa:0,weightedXYZ:[0,0,0],resultant:zero6()});
   const t=groups.get(id);t.nodeCount++;t.openCount+=c.state==='OPEN'?1:0;t.areaM2+=c.area;t.compressedAreaM2+=c.state==='COMPRESSION'?c.area:0;
   t.reactionKN+=c.reactionKN;t.peakNodalPressureKPa=Math.max(t.peakNodalPressureKPa,c.pressureKPa);
   t.weightedXYZ=add(t.weightedXYZ,scale(n.xyzM,c.reactionKN));addAt(t.resultant,n.xyzM,[0,0,c.reactionKN]);
  }
  const foundation=[...groups.values()].map(({weightedXYZ,...t})=>({...t,
   centerOfPressureM:t.reactionKN>0?scale(weightedXYZ,1/t.reactionKN):null,
   meanOverTributaryAreaKPa:t.reactionKN/t.areaM2,meanOverCompressedAreaKPa:t.compressedAreaM2>0?t.reactionKN/t.compressedAreaM2:null}));
  const total=foundation.reduce((z,t)=>add(z,t.resultant),zero6());
  need(Math.max(...rel(minus(total,vertical),[total,vertical]))<1e-7,'Temel bileşke kapsamı');
  return {scope:'GLOBAL_ORIGINAL_GEOMETRY_EQUILIBRIUM_DIAGNOSTIC',originM:[0,0,0],order:['Fx','Fy','Fz','Mx','My','Mz'],units:['kN','kN','kN','kNm','kNm','kNm'],
   source,applied,horizontal,vertical,constraint,support,residual,relative,sourceResidual,sourceRelative,foundation,
   maxRelativeResidual:Math.max(...relative),maxSourceRelativeResidual:Math.max(...sourceRelative),
   designAllowed:false,geotechnicalCapacityVerified:false,constraintIndividualForcesVerified:false};
 }
 // Independent row-reaction candidate. The sign is R=C^T mu (not KKT lambda).
 // No force allocation for dependent/ill-conditioned rows; no joint capacity.
 function constraintRowsAudit(rows,u,reaction){
  const n=u?.length,m=rows?.length;
  need(Number.isSafeInteger(n)&&n>0&&n<=30000&&Number.isSafeInteger(m)&&m>0&&m<=12000&&
   Array.isArray(u)&&u.every(Number.isFinite)&&Array.isArray(reaction)&&reaction.length===n&&reaction.every(Number.isFinite),'MPC tepki girdisi');
  const rank=mpc58gTransform(n,rows);
  need(rank.rank===m&&rank.redundant===0,'MPC tepki dağıtımı tekil değil: bağımlı satır');
  const byDof=Array.from({length:n},()=>[]),scales=[],normalized=[],rhs=new Float64Array(m);
  const uScale=Math.max(1e-12,max(u));let maxCompatibility=0;
  for(let i=0;i<m;i++){
   const row=rows[i],scale=Math.hypot(...row.terms.map(t=>t.coef));
   need(Number.isFinite(scale)&&scale>0,'MPC satır ölçeği');scales.push(scale);
   const terms=row.terms.map(t=>[t.dof-1,t.coef/scale]);normalized.push(terms);
   let cu=0,den=0;
   for(const [d,c] of terms){byDof[d].push([i,c]);rhs[i]+=c*reaction[d];cu+=c*u[d];den+=Math.abs(c*u[d])}
   maxCompatibility=Math.max(maxCompatibility,Math.abs(cu)/Math.max(1e-12,den,1e-6*uScale));
  }
  need(maxCompatibility<1e-7,'MPC yer değiştirme uyumu');
  const gram=Array.from({length:m},()=>new Map()),budget={work:0,limit:20000000,stored:0,factors:0,peak:0};
  let entries=0;
  for(const group of byDof){
   budget.work+=group.length**2;need(budget.work<=budget.limit,'MPC tepki işlem bütçesi');
   for(const [i,a] of group)for(const [j,b] of group){
    if(!gram[i].has(j))need(++entries<=1000000,'MPC tepki matris sınırı');
    gram[i].set(j,(gram[i].get(j)||0)+a*b);
   }
  }
  const factor=contact61rFactor(gram,0,budget);
  need(factor&&factor.min>1e-10,'MPC tepki rank/koşulluluk belirsiz');
  const y=contact61rBack(factor,rhs);need(y&&y.every(Number.isFinite),'MPC tepki çözümü');
  const reconstructed=Array(n).fill(0),den=Array(n).fill(0);
  const records=rows.map((row,i)=>{
   const multiplier=y[i]/scales[i];
   need(Number.isFinite(multiplier),'MPC çarpan sonluluğu');
   const terms=row.terms.map(t=>{
    const value=t.coef*multiplier;need(Number.isFinite(value),'MPC kuvvet sonluluğu');
    reconstructed[t.dof-1]+=value;den[t.dof-1]+=Math.abs(value);
    return {dof:t.dof,coef:t.coef,reaction:value};
   });
   return {rowIndex:i,kind:row.kind??null,source:row.source??null,unit:row.unit??null,multiplier,terms};
  });
  const residual=reconstructed.map((v,i)=>v-reaction[i]),scale=Math.max(1,max(reaction));
  const maxRelativeResidual=Math.max(...residual.map((v,i)=>Math.abs(v)/Math.max(1,den[i],Math.abs(reaction[i]),1e-6*scale)));
  const maxGlobalResidual=max(residual)/scale;
  need(Number.isFinite(maxRelativeResidual)&&maxRelativeResidual<1e-7&&maxGlobalResidual<1e-7,'MPC özgün tepki yeniden montajı');
  return {scope:'ORIGINAL_MPC_ROW_REACTION_DIAGNOSTIC',rowCount:m,rank:rank.rank,minNormalizedGramPivot:factor.min,
   maxCompatibility,maxRelativeResidual,maxGlobalResidual,rows:records,designAllowed:false,physicalJointCapacityVerified:false};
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
  // Retain uniform physical shell density, not equivalent nodal loads.
  const surfaceLoads=ledger.shells.map(l=>({id:l.id,element:l.element,qG:l.qG.slice(),qQ:l.qQ.slice()}));
  return Object.freeze({surfaceLoads,solve:(g,q)=>solveCase(r,m,els,ledger,elasticRows,fl,g,q)});
 }
 // Additional uniform shell surface loads on the SAME remeshed model.
 // Keep the mass ledger and existing G/Q case solver unchanged. Each static
 // weighted effect case is independently assembled and contact-solved.
 function prepareEffectBatch(r,source,a,loads){
  const {m,els}=a,finite=Number.isFinite;
  need(['realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed'].every(k=>r[k]===false&&m[k]===false),'Kilitli ağ gerekli');
  need(Array.isArray(loads)&&loads.length<=600&&new Set(loads.map(v=>v.element)).size===loads.length&&loads.every(v=>typeof v.element==='string'&&['S','H'].includes(v.kind)&&v.q?.length===3&&v.q.every(finite)),'Ek yüzey yükü kimliği');
  const base=sections68tc.ledger({...r,n:m.n},els,{...source,G:m.F.G,Q:m.F.Q}),elasticRows=sparse63eRows(m.upper,m.n),byId=new Map(loads.map(v=>[v.element,v])),used=new Set(),surface=new Map(),S=Array(m.n).fill(0),H=Array(m.n).fill(0),manifest=new Map();
  const scatter=(v,dofs,f)=>{need(dofs.length===f.length&&f.every(finite),'Ek yük DOF boyutu');dofs.forEach((id,i)=>{need(Number.isInteger(id)&&id>=1&&id<=m.n,'Ek yük DOF');v[id-1]+=f[i]})};
  for(const f of els){
   const l=byId.get(f.element);if(!l)continue;
   need(f.kind==='shell'&&((l.kind==='S'&&r.classes[f.element]==='slab')||(l.kind==='H'&&['wall','basementWall'].includes(r.classes[f.element]))),'Ek yük yalnız ilgili döşeme/perde kabuğunda');
   const xyz=f.xyz.map(v=>v.map(x=>x/100)),n=cross(minus(xyz[1],xyz[0]),minus(xyz[2],xyz[0])),len=Math.hypot(...n);need(finite(len)&&len>0,'Ek yük kabuk alanı');
   const unit=n.map(v=>v/len),q=l.q;
   if(l.kind==='S')need(Math.abs(unit[2])>1-1e-9&&q[0]===0&&q[1]===0&&q[2]<=0,'Kar yükü yatay döşeme ve aşağı yönlü olmalı');
   else{
    const mag=Math.hypot(...q);
    need(Math.abs(unit[2])<1e-9&&q[2]===0&&Math.hypot(...cross(unit,q))<=1e-8*Math.max(1,mag),'Yatay zemin itkisi düşey perdeye normal olmalı');
   }
   const eq=load52Tri(xyz,q),v=eq.nodal.flat();need(Math.abs(eq.area-len/2)<=1e-9*Math.max(1,eq.area),'Ek yük alanı uyuşmuyor');
   scatter(l.kind==='S'?S:H,f.dofs,v);surface.set(f.id,{kind:l.kind,q:q.slice(),v});used.add(l.element);
   if(!manifest.has(l.element))manifest.set(l.element,{element:l.element,kind:l.kind,q:q.slice(),areaM2:0,parts:0,resultant:[0,0,0,0,0,0]});
   const row=manifest.get(l.element);row.areaM2+=eq.area;row.parts++;addAt(row.resultant,scale(add(add(xyz[0],xyz[1]),xyz[2]),1/3),scale(q,eq.area));
  }
  need(used.size===byId.size,'Atanmamış ek yüzey yükü');
  const frameIds=new Set(base.frames.map(v=>v.id));
  const entries=[...manifest.values()],resultS=resultants(m.nodes,S),resultH=resultants(m.nodes,H);
  for(const [kind,result] of [['S',resultS],['H',resultH]]){
   const integrated=entries.filter(v=>v.kind===kind).reduce((a,b)=>add(a,b.resultant),zero6());
   need(max(minus(integrated,result))<=1e-8*Math.max(1,max(integrated),max(result)),'Ek yük kaynak kuvvet/moment kapanışı');
  }
  const audit={entries,resultS,resultH,G:resultants(m.nodes,base.G),Q:resultants(m.nodes,base.Q)};
  function solve(weights){
   const {G,Q,S:s,H:h}=weights;
   need([G,Q,s,h].every(v=>finite(v)&&Math.abs(v)<=10)&&Q>=0&&s>=0&&h>=0,'Ek yük birleşim katsayı sınırı');
   const combine=(x,y,z,k)=>add(add(scale(x,G),scale(y,Q)),z?scale(z,k):Array(x.length).fill(0));
   const ledger={frames:[],shells:[],points:[],G:Array(m.n).fill(0),Q:Array(m.n).fill(0)};
   for(const row of [...base.frames,...base.shells]){
    const extra=surface.get(row.id),k=extra?.kind==='S'?s:h;
    const v=combine(row.G,row.Q,extra?.v,k),density=combine(row.qG,row.qQ,extra?.q,k);
    const t={...row,G:v,Q:Array(v.length).fill(0),qG:density,qQ:[0,0,0]};
    (frameIds.has(row.id)?ledger.frames:ledger.shells).push(t);scatter(ledger.G,row.dofs,v);
   }
   for(const row of base.points){const v=scale(row.v,row.case==='G'?G:Q);ledger.points.push({...row,case:'G',v});scatter(ledger.G,row.dofs,v)}
   const expected=base.G.map((v,i)=>G*v+Q*base.Q[i]+s*S[i]+h*H[i]);
   need(max(minus(ledger.G,expected))<=1e-9*Math.max(1,max(expected)),'Ek yük birleşik montaj farkı');
   const fl=new Map([...ledger.frames,...ledger.shells].map(v=>[v.id,v]));
   const result=solveCase(r,m,els,ledger,elasticRows,fl,1,0);
   return {...result,scope:'LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC',weights:{G,Q,S:s,H:h},sourceAudit:audit};
  }
  return Object.freeze({audit,solve});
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
  const contactReaction=Array(m.n).fill(0);for(const c of sol.contacts)contactReaction[c.dof-1]+=c.reactionKN;
  const {frames,shells,nodalAudit,assemblyResidual:err,source}=recoverElasticActions(r,m,els,ledger,elasticRows,fl,g,q,sol.displacements,contactReaction,sol.constraintReaction);
  const u=sol.displacements,globalAudit=globalBalance(m.nodes,F,nodalAudit,sol.contacts,source);
  const {work,limit,peak,factors,baseEntries}=sol.stats;
  need([work,limit,peak,factors,baseEntries,sol.reducedDofs,sol.iterations].every(v=>Number.isSafeInteger(v)&&v>=0)&&work<=limit,'Çözücü kaynak sayaçları');
  return {...locks,model:r.id,weights:{G:g,Q:q},displacements:u,constraintReactions:sol.constraintReaction,
    solverStats:{work,limit,peakFactorEntries:peak,factorizations:factors,baseEntries,reducedDofs:sol.reducedDofs,iterations:sol.iterations},
    contactActiveDofs:sol.contacts.filter(c=>c.state==='COMPRESSION').map(c=>c.dof).sort((a,b)=>a-b),
    contacts:sol.contacts,open:sol.openNodeCount,assemblyResidual:err,frames,shells,nodalAudit,globalAudit,appliedLoadVector:F,
    equilibriumError:sol.equilibriumError,normativeCombinationVerified:false,scope:'LIVE_REFERENCE_GRAVITY_DIAGNOSTIC'};
 }
 function recoverElasticActions(r,m,els,ledger,elasticRows,fl,g,q,displacements,contactReaction,constraintReaction){
  const u=displacements,frames=[],shells=[],assembled=Array(m.n).fill(0);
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
  need(Array.isArray(contactReaction)&&contactReaction.length===m.n&&contactReaction.every(Number.isFinite),'Temas kuvvet vektörü');
  nodal.contact=contactReaction.slice();
  const nodalAudit=auditNodal({...nodal,constraint:constraintReaction.slice()});
  const ku=Array.from(sparse63eMV(elasticRows,u));
  const err=max(assembled.map((v,i)=>v-ku[i]))/Math.max(1,max(ku));
  need(err<1e-7,'Eleman montaj dengesi');
  return {frames,shells,nodalAudit,assemblyResidual:err,source:sourceResultants(m.nodes,els,ledger,g,q)};
 }
 // Continuous contact has consistent nodal forces, not discrete pressure
 // springs. Keep the two result schemas disjoint and project the net
 // reaction onto the actual MPC row space before auditing equilibrium.
 function recoverContinuous(r,source,a,g,q,sol){
  const {m,els}=a;
  need(sol?.scope==='CONSISTENT_P1_CONTACT_SOLUTION_DIAGNOSTIC'&&sol.continuousContactSolved===true&&sol.designAllowed===false&&
   ['realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed'].every(k=>r[k]===false&&m[k]===false),'Sürekli çözüm kapsamı');
  const ledger=sections68tc.ledger({...r,n:m.n},els,{...source,G:m.F.G,Q:m.F.Q}),elasticRows=sparse63eRows(m.upper,m.n),
   fl=new Map([...ledger.frames,...ledger.shells].map(f=>[f.id,f])),F=add(scale(ledger.G,g),scale(ledger.Q,q));
  const projection=constraintRowsAudit(m.rows,sol.displacements,sol.constraintReaction),constraint=Array(m.n).fill(0);
  for(const row of projection.rows)for(const t of row.terms)constraint[t.dof-1]+=t.reaction;
  const out=recoverElasticActions(r,m,els,ledger,elasticRows,fl,g,q,sol.displacements,sol.contactReaction,constraint);
  const applied=resultants(m.nodes,F),integrated=add(add(out.source.line,out.source.surface),out.source.point),
   vertical=resultants(m.nodes,sol.contactReaction),horizontal=scale(resultants(m.nodes,out.nodalAudit.horizontal),-1),support=resultants(m.nodes,constraint),
   residual=add(add(add(applied,vertical),horizontal),support),sourceResidual=minus(applied,integrated),
   rel=(v,terms)=>Math.max(...v.map((x,i)=>Math.abs(x)/Math.max(1,terms.reduce((s,t)=>s+Math.abs(t[i]),0)))),
   maxRelativeResidual=rel(residual,[applied,vertical,horizontal,support]),maxSourceRelativeResidual=rel(sourceResidual,[applied,out.source.line,out.source.surface,out.source.point]);
  need(maxRelativeResidual<1e-7&&maxSourceRelativeResidual<1e-7,'Sürekli kaynak/global denge');
  return {...locks,scope:'CONTINUOUS_CONTACT_ELASTIC_ACTIONS_DIAGNOSTIC',...out,constraintReactions:constraint,
   constraintProjection:{rowCount:projection.rowCount,rank:projection.rank,maxRelativeResidual:projection.maxRelativeResidual,maxGlobalResidual:projection.maxGlobalResidual},
   globalAudit:{applied,vertical,horizontal,constraint:support,residual,sourceResidual,maxRelativeResidual,maxSourceRelativeResidual},
   surfaceLoads:ledger.shells.map(s=>({id:s.id,element:s.element,qG:s.qG.slice(),qQ:s.qQ.slice()})),
   appliedLoadVector:F,discreteContactLawUsed:false,normativeCombinationVerified:false,punchingTransferAllowed:false};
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
 return {run,prepared,prepareBatch,prepareEffectBatch,recoverContinuous,sectionDiagram,auditNodal,globalBalance,constraintRowsAudit,mount};
})();
