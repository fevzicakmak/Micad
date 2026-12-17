/* Static-only assembly candidate derived from verticalIntegration69j.assemble.
   Only the three dynamic-input guards are removed. Keep all physical, mass,
   load, effective stiffness, contact and model checks. Regression must compare
   both assemblies; no fabricated DTS/spectrum values. Original worker intact. */
const staticGravityAssembly69j=(()=>{
 const need=(ok,msg)=>{if(!ok)throw Error(msg)},locks=vertical69j.locks;
 // Separate marked wall neighborhood from the exact column-conforming grid.
 // This does NOT claim that wall section edges coincide with mesh edges.
 function wallRefinementRegions(data,foundation){
  const ids=new Set((data.contacts||[]).filter(c=>c.kind==='foundation-contact'&&(c.a===foundation||c.b===foundation)).map(c=>c.a===foundation?c.b:c.a)),
   f=data.foundations.find(f=>f.element===foundation),walls=data.elements.filter(e=>ids.has(e.key)&&e.type==='Perde').map(e=>{
    const source=M.floors[e.floor]?.e[e.sourceIndex];
    need(source?.id===e.id&&source.type==='Perde'&&Number.isFinite(source.w)&&source.w>0&&f&&Math.abs(e.z[0]-f.ring[0][2])<=1e-6,'Perde ayak izi kaynak kimliği/kotu');
    const p=shape(source),b=bounds2(p),w=b[2]-b[0],h=b[3]-b[1];
    need(p.length===4&&polygonWorldValid(p)&&Math.abs(Math.min(w,h)-source.w)<=1e-5&&Math.abs(areaOf(p)-w*h)<=1e-5&&
     p.every(v=>[b[0],b[2]].some(x=>Math.abs(x-v[0])<1e-6)&&[b[1],b[3]].some(y=>Math.abs(y-v[1])<1e-6)),'Yalnız eksen paralel dikdörtgen perde ayak izi');
    return {element:e.key,name:e.name,polygon:p};
   });
  need(walls.length>0&&new Set(walls.map(f=>f.element)).size===walls.length,'Perde-temel bölge kapsamı');
  return walls;
 }
 function withRefinementRegions(input,run){
  if(input?.meshRefinement?.scope!=='COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC')return run();
  need(input.connectionProfile==='SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC'&&input.connectionConfirm===true,'Perde temel ağında açık monolitik bağlantı beyanı');
  const originalProvider=refine62rFootprints,originalRefine=refine62rMesh,regions=new WeakMap();
  refine62rFootprints=(data,foundation)=>{
   const columns=originalProvider(data,foundation);regions.set(columns,wallRefinementRegions(data,foundation));return columns;
  };
  refine62rMesh=(pts,tri,footprints,levels,padding,budget,optimize,protectedEdge)=>{
   const walls=regions.get(footprints);
   if(!walls)return originalRefine(pts,tri,footprints,levels,padding,budget,optimize,protectedEdge);
   return originalRefine(pts,tri,[...footprints,...walls],levels,padding,budget,optimize,protectedEdge);
  };
  try{return run()}finally{refine62rFootprints=originalProvider;refine62rMesh=originalRefine}
 }
 // Explicit wall shell refinement experiment, separate from raft regions.
 function withWallShellRefinement(input,run){
  if(input?.wallShellRefinement===undefined)return run();
  const p=input.wallShellRefinement;
  need(p?.scope==='WALL_SHELL_LOCAL_REFINEMENT_DIAGNOSTIC'&&p.confirm===true&&[0,1,2].includes(p.levels)&&
   input.connectionProfile==='SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC'&&input.connectionConfirm===true&&
   Array.isArray(p.regions)&&p.regions.length>0&&p.regions.length<=8&&typeof p.optimize==='boolean'&&wallRefinement67q===null,'Açık perde kabuk ağ profili gerekli');
  const data=amBuild(),regions=p.regions.map(r=>{
   need(data.surfaces.some(s=>s.kind==='wall-midplane'&&s.element===r.element)&&Array.isArray(r.box)&&r.box.length===4&&
    r.box.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&r.box[0]<r.box[2]&&r.box[1]<r.box[3],'Perde kabuk bölgesi kaynağı');
   return {element:r.element,box:r.box.slice()};
  });
  const ids=new Set(regions.map(r=>r.element));need(ids.size===regions.length,'Tek perde başına tek bölge');
  const oldBuild=meshBuild,oldLocal=integrate67q.local,oldQuality=qualityMode67r;let capture=null;
  try{
   qualityMode67r=p.optimize;wallRefinement67q=p.levels?regions:null;
   integrate67q.local=s=>{const x=oldLocal(s);return x?{...x,levels:p.levels}:x};
   meshBuild=(...args)=>{const m=oldBuild(...args);need(!capture,'Tek kaynak ağ gerekli');capture=m;return m};
   const out=run();need(capture&&capture.status!=='INCOMPLETE','Perde kabuk ağı tamamlanmadı');
   const surfaces=capture.surfaces.map(s=>{
    need(s.status==='GEOMETRY_ONLY'&&s.stats.areaErrorCm2<=Math.max(.001,s.stats.expectedAreaCm2*1e-8),'Perde kabuk alan denetimi');
    const selected=ids.has(s.element);if(selected&&p.levels)need(s.refinement?.levels===p.levels&&s.refinement.passStats?.length===p.levels&&s.refinement.passStats.every(t=>t.selected>0&&t.addedNodes>0),'Perde kabuk sıklaştırması gerçekleşmedi');
    const geometry=s.triangles.map(t=>t.map(i=>capture.nodes[i-1].xyz).map(v=>v.join(',')).sort().join('|')).sort();
    return {element:s.element,kind:s.kind,selected,triangles:s.triangles.length,areaCm2:s.stats.meshAreaCm2,maxEdgeCm:s.stats.maxEdgeCm,
     minAngleDeg:s.stats.minAngleDeg,geometryHash:hash65a(center65a.canonical(geometry)),refinement:selected?s.refinement:null};
   });
   need(surfaces.filter(s=>s.selected).length===ids.size,'Perde kabuk kapsamı');
   out.r.wallShellRefinementAudit={scope:p.scope,levels:p.levels,regions,surfaces,designAllowed:false};
   return out;
  }finally{meshBuild=oldBuild;integrate67q.local=oldLocal;wallRefinement67q=null;qualityMode67r=oldQuality}
 }
 function refinement(input,s){
  if(input.meshRefinement===undefined)return s;
  const p=input.meshRefinement;
  need(['COLUMN_FOOTPRINT_LOCAL_REFINEMENT_DIAGNOSTIC','COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC'].includes(p?.scope)&&p.confirm===true&&
   Number.isInteger(p.levels)&&p.levels>=0&&p.levels<=2&&Number.isFinite(p.paddingCm)&&p.paddingCm>=0&&p.paddingCm<=200&&
   typeof p.optimize==='boolean','Açık yerel ağ ayarı gerekli');
  return {...s,localLevels:p.levels,localPadding:p.paddingCm,optimize:p.optimize,conform:true};
 }
 function refinementAudit(input,x){
  if(input.meshRefinement===undefined)return null;
  const p=input.meshRefinement,rows=x.m61.surfaces.filter(s=>s.kind==='foundation-midplane').map(s=>{
   const f=s.refinement;
   need(s.status==='GEOMETRY_ONLY'&&f?.conforming?.footprintConforming===true&&f.postAlignment?.footprintConforming===true&&
    f.levels===p.levels&&s.triangles.length>0&&s.stats.areaErrorCm2<=Math.max(1e-4,s.stats.expectedAreaCm2*1e-8)&&
    f.postAlignment.records.every(c=>c.crossingTriangles===0),'Yerel ağ alan/kesit uyumu');
   if(p.levels>0)need(f.passStats?.length===p.levels&&f.passStats.every(t=>t.selected>0&&t.addedNodes>0),'Yerel ağ sıklaştırma gerçekleşmedi');
   const walls=p.scope==='COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC'?wallRefinementRegions(x.d61,s.element):[];
   const pts=x.m61.nodes.map(n=>n.xyz.slice(0,2)),wallRegions=walls.map(w=>{
    const b=bounds2(w.polygon),box=[b[0]-p.paddingCm,b[1]-p.paddingCm,b[2]+p.paddingCm,b[3]+p.paddingCm];
    let covered=0,nearCount=0,nearMaxEdgeCm=0;
    for(const ids of s.triangles){const t=ids.map(i=>pts[i-1]);covered+=Math.abs(r62pArea(r62pClip(t,w.polygon)));
     if(boxIntersects(box,bounds2(t))){nearCount++;nearMaxEdgeCm=Math.max(nearMaxEdgeCm,...t.map((a,i)=>Math.hypot(...sub2(a,t[(i+1)%3]))))}}
    const expected=areaOf(w.polygon);need(Math.abs(covered-expected)<=Math.max(1e-4,expected*1e-8)&&nearCount>0,'Perde bölge alanı');
    if(p.levels>0)need(f.footprints.some(q=>q.element===w.element),'Perde bölgesi işaretlenmedi');
    return {element:w.element,expectedAreaCm2:expected,coveredAreaCm2:covered,nearCount,nearMaxEdgeCm,wallFootprintConforming:false};
   });
   return {element:s.element,triangles:s.triangles.length,stats:s.stats,refinement:f,wallRegions};
  });
  need(rows.length>0,'Yerel radye ağ kapsamı');
  return {scope:p.scope,levels:p.levels,paddingCm:p.paddingCm,optimize:p.optimize,rows,designAllowed:false};
 }
 function assembleLegacy(input,preSolve=true){need(input?.confirm===true&&typeof input.source==='string'&&input.source.trim(),'Etkin rijitlik ve kaynak beyanı gerekli');need(!common68fEnabled&&!wallContinuity68eEnabled&&!wallContinuity68bEnabled&&!wallContinuity68cEnabled,'İç içe referans deneyi');let s=refinement(input,live65d.input(input.static)),before=center65a.canonical(M),raw=[],x=live65dMesh(s.h,s),v=x.b61,G=v.loads.loadVectors.G,Q=v.loads.loadVectors.Q,n=x.j62.trial.dofCount,F0=G.map((a,i)=>a+Q[i]);need(s.elements.every(e=>e.massG&&e.massQ),'Bu sürüm yalnız G ve Q kütle kapsamı açıkça dahil edilmiş modelleri çözer');let classes=input.classes;need(classes&&Object.keys(classes).length===s.elements.length&&s.elements.every(e=>Object.hasOwn(classes,e.key)&&classes[e.key]),'Tüm eleman sınıfları açıkça girilmeli');let a=effective68mBuild(x,{confirm:true,source:input.source,classes,psi:s.psi,excludeRaft:false},f=>raw.push(f));let k=gauge63z.clean(a.effective,v.loads.massDiagonalT,[F0]).k,continuity=column68h(k,x.d61,false);k=continuity.k;let nodes=[...k.stations,...k.shellNodes],mass=massAudit68i(nodes,v.loads),contact=preSolve?contact61rSolve(k,F0,x.i62.vertical):null;need(!preSolve||contact.contacts.length===x.i62.vertical.length,'Temel temas kapsamı');need(center65a.canonical(M)===before,'Aktif proje değişti');let r={...locks,id:'active:'+s.modelHash,version:'0.69j-vertical-review',variant:'effective',classes,counts:a.counts,assemblyError:a.assemblyError,columnAudit:continuity.audit,repair:false,mass,geometry63f:modes63fGeometry(k),n,upper:k.upper,rows:k.constraints,nodes,vertical:x.i62.vertical,horizontal:k.springs,solutions:preSolve?[{name:'G+Q',contacts:contact.contacts,F:F0,displacements:contact.displacements,equilibriumError:contact.equilibriumError}]:[]};let source={G,Q,records:v.loads.records,materials:v.stiffness.material.byElement,stations:v.loads.stations,shellNodes:v.loads.shellNodes};if(!preSolve)r.assemblyOnlyContinuous=true;if(input.meshRefinement!==undefined)r.refinementAudit=refinementAudit(input,x);return {r,raw,source,modelHash:s.modelHash,inputHash:hash65a(center65a.canonical(input))}}
 function assembleBase(input,profile,preSolve=true){need(input?.confirm===true&&typeof input.source==='string'&&input.source.trim(),'Etkin rijitlik ve kaynak beyanı gerekli');let s=refinement(input,live65d.input(input.static)),before=center65a.canonical(M),raw=[],x=live65dMesh(s.h,s),v=x.b61,G=v.loads.loadVectors.G,Q=v.loads.loadVectors.Q,n=x.j62.trial.dofCount,F0=G.map((a,i)=>a+Q[i]);need(s.elements.every(e=>e.massG&&e.massQ),'Bu sürüm yalnız G ve Q kütle kapsamı açıkça dahil edilmiş modelleri çözer');let classes=input.classes;need(classes&&Object.keys(classes).length===s.elements.length&&s.elements.every(e=>Object.hasOwn(classes,e.key)&&classes[e.key]),'Tüm eleman sınıfları açıkça girilmeli');let a=effective68mBuild(x,{confirm:true,source:input.source,classes,psi:s.psi,excludeRaft:false},f=>raw.push(f));let k=gauge63z.clean(a.effective,v.loads.massDiagonalT,[F0]).k,continuity=column68h(k,x.d61,profile);k=continuity.k;let nodes=[...k.stations,...k.shellNodes],mass=massAudit68i(nodes,v.loads),contact=preSolve?contact61rSolve(k,F0,x.i62.vertical):null;need(!preSolve||contact.contacts.length===x.i62.vertical.length,'Temel temas kapsamı');need(center65a.canonical(M)===before,'Aktif proje değişti');let r={...locks,id:'active:'+s.modelHash,version:'0.69j-vertical-review',variant:'effective',classes,counts:a.counts,assemblyError:a.assemblyError,columnAudit:continuity.audit,repair:profile,mass,geometry63f:modes63fGeometry(k),n,upper:k.upper,rows:k.constraints,nodes,vertical:x.i62.vertical,horizontal:k.springs,solutions:preSolve?[{name:'G+Q',contacts:contact.contacts,F:F0,displacements:contact.displacements,equilibriumError:contact.equilibriumError}]:[]};let source={G,Q,records:v.loads.records,materials:v.stiffness.material.byElement,stations:v.loads.stations,shellNodes:v.loads.shellNodes};if(!preSolve)r.assemblyOnlyContinuous=true;if(input.meshRefinement!==undefined)r.refinementAudit=refinementAudit(input,x);return {r,raw,source,modelHash:s.modelHash,inputHash:hash65a(center65a.canonical(input))}}
 function assemble(input,preSolve=true){
  need(!common68fEnabled&&!wallContinuity68eEnabled&&!wallContinuity68bEnabled&&!wallContinuity68cEnabled,'İç içe referans deneyi');
  if(input?.connectionProfile===undefined)return assembleLegacy(input,preSolve);
  need(input.connectionProfile==='SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC'&&input.connectionConfirm===true&&
   typeof input.connectionSource==='string'&&input.connectionSource.trim().length>0&&input.connectionSource.trim().length<=300,'Açık monolitik süreklilik beyanı gerekli');
  const oldAudit=wallContinuity68eAudit,oldCommon=common68fAudit;
  try{
   wallContinuity68eEnabled=true;wallContinuity68eAudit=null;common68fEnabled=true;common68fAudit=[];
   const out=assembleBase(input,true,preSolve),wall=wallContinuity68eAudit;
   need(wall&&wall.addedRows>0&&wall.pairs.length>0&&wall.rankAfter-wall.rankBefore===wall.addedRows&&wall.rigidMotionMaxError<=1e-7,'Perde arayüz kapsamı');
   out.r.connectionAudit={scope:'SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC',source:input.connectionSource.trim(),
    wall:structuredClone(wall),commonNodes:structuredClone(common68fAudit),column:out.r.columnAudit,designAllowed:false,physicalJointCapacityVerified:false};
   return out;
  }finally{wallContinuity68eEnabled=false;wallContinuity68eAudit=oldAudit;common68fEnabled=false;common68fAudit=oldCommon}
 }

 return {assemble:input=>{need(input?.wallShellRefinement===undefined&&input?.meshRefinement?.scope!=='COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC','Perde bölgesi yalnız sürekli deney');return assemble(input,true)},assembleContinuous:input=>withWallShellRefinement(input,()=>withRefinementRegions(input,()=>assemble(input,false))),template:()=>template66b()};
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
   const columnSection=r.classes[e.element]==='column'&&e.kind==='frame'?{widthM:e.section.widthM,depthM:e.section.depthM}:null;
   if(columnSection)need(vector([columnSection.widthM,columnSection.depthM],2)&&columnSection.widthM>0&&columnSection.depthM>0,'Kolon kesit boyutu');
   return {id:e.id,parent:e.parent??e.id,element:e.element,cls:r.classes[e.element],kind:e.kind,columnSection,shellThicknessM:e.kind==='shell'?e.tCm/100:null,
    dofs:e.dofs.slice(),nodeIds:nodes.map(v=>v.id),axes:axes.map(v=>v.slice()),order:order.slice(),units:units.slice(),stations};
  });
  need(parts.length>0&&Object.keys(r.classes).every(k=>owners.has(k)),'Eksik fiziksel eleman');
  need(Array.isArray(m.rows)&&m.rows.every(row=>Array.isArray(row.terms)&&row.terms.length&&
   row.terms.every(t=>byDof.has(t.dof)&&Number.isFinite(t.coef))),'MPC bağı kapsamı');
  // Keep one bounded original row inventory per result package, not per case.
  const rowTerms=m.rows.reduce((v,row)=>v+row.terms.length,0);
  const constraintRows=m.rows.length<=12000&&rowTerms<=100000?m.rows.map(row=>({
   rhs:row.rhs,kind:row.kind??null,source:row.source??null,unit:row.unit??null,
   terms:row.terms.map(t=>({dof:t.dof,coef:t.coef}))
  })):null;
  const constraintInventory=constraintRows?{rows:constraintRows,rowTerms,hash:inputHash(constraintRows)}:null;
  const springIds=new Set(),contactInventory=r.vertical.map(c=>{
   const node=byDof.get(c.dof);
   need(node&&node.dofs[2]===c.dof&&!springIds.has(c.dof)&&Number.isFinite(c.k)&&c.k>0&&
    Number.isFinite(c.area)&&c.area>0&&typeof c.element==='string'&&r.classes[c.element]==='raft','Özgün düşey yay kimliği');
   springIds.add(c.dof);return {dof:c.dof,k:c.k,area:c.area,element:c.element};
  });
  return {constraintInventory,contactInventory,dofCount:n,nodeCount:nodeIds.size,partCount:parts.length,physicalElementCount:owners.size,
   nodes:m.nodes.map(v=>({id:v.id,xyzM:v.xyzM.slice(),dofs:v.dofs.slice()})),parts,
   scope:'ANALYTICAL_IDENTITY_CHECK_ONLY',designAllowed:false};
 }
 // Original zero-gap Winkler law, exact discrete contact masks; never infer
 // a continuous separation boundary from nodal tributary areas.
 function contactAudit(result,inv){
  const expected=inv.contactInventory;
  need(Array.isArray(expected)&&expected.length>0&&Array.isArray(result.contacts)&&
   expected.length===result.contacts.length&&vector(result.displacements,inv.dofCount),'Özgün temas yay kapsamı');
  const byDof=new Map(expected.map(c=>[c.dof,c])),seen=new Set(),active=[],groups=new Map();
  need(byDof.size===expected.length,'Tekrarlı özgün yay');
  for(const c of result.contacts){
   const e=byDof.get(c.dof);
   need(e&&!seen.has(c.dof)&&Number.isSafeInteger(c.dof)&&c.dof>=1&&c.dof<=inv.dofCount&&
    Number.isFinite(e.k)&&e.k>0&&Number.isFinite(e.area)&&e.area>0&&
    c.k===e.k&&c.area===e.area&&c.element===e.element,'Temas yay kaynak uyuşmazlığı');seen.add(c.dof);
   const uz=result.displacements[c.dof-1],down=Math.max(0,-uz),gap=Math.max(0,uz),R=e.k*down,
    state=uz<0?'COMPRESSION':'OPEN',near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b));
   need(c.state===state&&near(c.downM,-uz)&&near(c.reactionKN,R)&&near(c.pressureKPa,R/e.area)&&
    (state!=='OPEN'||(c.reactionKN===0&&c.pressureKPa===0)),'Tek yönlü temas yasası');
   if(state==='COMPRESSION')active.push(c.dof);
   if(!groups.has(c.element))groups.set(c.element,{element:c.element,nodeCount:0,openCount:0,positiveGapCount:0,areaM2:0,openTributaryAreaM2:0,maxGapM:0,springWorkKNm:0});
   const g=groups.get(c.element);g.nodeCount++;g.openCount+=state==='OPEN'?1:0;g.positiveGapCount+=gap>0?1:0;
   g.areaM2+=e.area;g.openTributaryAreaM2+=state==='OPEN'?e.area:0;g.maxGapM=Math.max(g.maxGapM,gap);g.springWorkKNm+=R*down;
  }
  active.sort((a,b)=>a-b);
  need(Array.isArray(result.contactActiveDofs)&&active.length===result.contactActiveDofs.length&&
   active.every((d,i)=>d===result.contactActiveDofs[i])&&result.open===expected.length-active.length,'Temas maskesi ve açık düğüm sayısı');
  return {scope:'DISCRETE_ZERO_GAP_CONTACT_DIAGNOSTIC',activeCount:active.length,openCount:result.open,
   groups:[...groups.values()].map(g=>({...g,openTributaryFraction:g.openTributaryAreaM2/g.areaM2})),
   designAllowed:false,continuousContactAreaVerified:false,geotechnicalCapacityVerified:false};
 }
 function surfaceLoadAudit(r,inv){
  need(Array.isArray(inv.surfaceLoads)&&inv.surfaceLoadHash===inputHash(inv.surfaceLoads),'Kabuk kaynak yük kaydı');
  const loads=new Map(inv.surfaceLoads.map(l=>[l.id,l])),nodes=new Map(inv.nodes.map(n=>[n.id,n.xyzM])),total=Array(6).fill(0),abs=Array(6).fill(0);
  const parts=inv.parts.filter(p=>p.kind==='shell');
  need(loads.size===parts.length&&inv.surfaceLoads.length===parts.length,'Kabuk yük kapsamı');
  for(const p of parts){
   const l=loads.get(p.id);need(l&&l.element===p.element&&vector(l.qG,3)&&vector(l.qQ,3),'Kabuk kaynak yük kimliği');
   const x=p.nodeIds.map(id=>nodes.get(id));need(x.every(v=>vector(v,3)),'Kabuk yük koordinatı');
   const area=norm(cross(sub(x[1],x[0]),sub(x[2],x[0])))/2;
   const center=x[0].map((_,i)=>(x[0][i]+x[1][i]+x[2][i])/3);
   const f=l.qG.map((v,i)=>area*(r.weights.G*v+r.weights.Q*l.qQ[i]));
   const z=[...f,...cross(center,f)];z.forEach((v,i)=>{total[i]+=v;abs[i]+=Math.abs(v)});
  }
  const expected=r.globalAudit.source.surface;
  need(total.every((v,i)=>Number.isFinite(v)&&Math.abs(v-expected[i])<=1e-7*Math.max(1,abs[i],Math.abs(expected[i]))),'Kabuk kaynak yük bileşkesi');
  return loads;
 }
 function resultCoverage(result,inv){
  need(vector(result.displacements,inv.dofCount)&&vector(result.constraintReactions,inv.dofCount),'Sonuç DOF boyutu/sonluluk');
  const rows=[...result.frames.map(v=>({...v,kind:'frame'})),...result.shells.map(v=>({...v,kind:'shell'}))];
  const map=new Map(rows.map(v=>[v.id,v]));
  need(rows.length===inv.parts.length&&map.size===rows.length,'Sonuç parça kapsamı');
  for(const p of inv.parts){
   const v=map.get(p.id);
   need(v&&v.kind===p.kind&&v.element===p.element,'Sonuç fiziksel kimliği');
   if(p.kind==='frame'){
    need(vector(v.I,6)&&vector(v.J,6),'Çubuk uç vektörü');
    const L=norm(sub(p.stations[1].xyzM,p.stations[0].xyzM)),load=v.sectionLoad;
    need(load&&Math.abs(load.lengthM-L)<=1e-8*Math.max(1,L),'Kesit yükü/uzunluk');
    const cut=liveGravity69j.sectionDiagram(v.I,v.J,L,load.qLocalKNm,false);
    need(Number.isFinite(load.endError)&&Math.abs(cut.endError-load.endError)<1e-7,'Kesit denge kaydı');
   }
   else need(Array.isArray(v.stations)&&v.stations.length===3&&
    v.stations.every((s,i)=>s.at===p.stations[i].at&&vector(s.values,8)),'Kabuk Gauss vektörü');
  }
  const a=result.nodalAudit;
  need(a?.scope==='ALGEBRAIC_NODAL_EQUILIBRIUM_DIAGNOSTIC'&&a.designAllowed===false&&a.constraintIndividualForcesVerified===false&&a.physicalJointDesignVerified===false,'Düğüm denge kapsamı');
  const checked=liveGravity69j.auditNodal(Object.fromEntries(['frame','shell','point','horizontal','contact','constraint'].map(k=>[k,a[k]])));
  need(vector(a.residual,inv.dofCount)&&vector(a.relative,inv.dofCount)&&a.residual.every((v,i)=>v===checked.residual[i])&&
   a.relative.every((v,i)=>v===checked.relative[i])&&a.maxRelativeResidual===checked.maxRelativeResidual&&a.worstDof===checked.worstDof&&
   a.constraint.every((v,i)=>v===result.constraintReactions[i]),'Düğüm denge kayıt uyuşmazlığı');
  const expectedContact=Array(inv.dofCount).fill(0),contactIds=new Set();
  need(Array.isArray(result.contacts)&&result.contacts.every(c=>Number.isSafeInteger(c.dof)&&c.dof>=1&&c.dof<=inv.dofCount&&!contactIds.has(c.dof)&&
   (contactIds.add(c.dof),true)&&Number.isFinite(c.reactionKN)&&c.reactionKN>=0&&Number.isFinite(c.k)&&c.k>0&&
   Number.isFinite(c.area)&&c.area>0&&Math.abs(c.downM+result.displacements[c.dof-1])<1e-9&&
   Math.abs(c.reactionKN-c.k*Math.max(0,c.downM))<1e-8*Math.max(1,c.reactionKN)&&
   Math.abs(c.pressureKPa-c.reactionKN/c.area)<1e-8*Math.max(1,c.pressureKPa)&&c.state===(c.downM>0?'COMPRESSION':'OPEN')),'Temas tepki kaydı');
  for(const c of result.contacts)expectedContact[c.dof-1]=c.reactionKN;
  need(expectedContact.every((v,i)=>v===a.contact[i]),'Düğüm temas tepkisi');
  need(vector(result.appliedLoadVector,inv.dofCount),'Global yük vektörü');
  const ga=result.globalAudit;
  need(ga?.scope==='GLOBAL_ORIGINAL_GEOMETRY_EQUILIBRIUM_DIAGNOSTIC'&&ga.designAllowed===false&&
   ga.geotechnicalCapacityVerified===false&&ga.constraintIndividualForcesVerified===false,'Global denge kapsamı');
  const globalChecked=liveGravity69j.globalBalance(inv.nodes,result.appliedLoadVector,a,result.contacts,ga.source);
  need(center65a.canonical(ga)===center65a.canonical(globalChecked),'Global denge kayıt uyuşmazlığı');
  contactAudit(result,inv);
  surfaceLoadAudit(result,inv);
  const mask=result.contactActiveDofs;
  need(Array.isArray(mask)&&mask.every((d,i)=>Number.isSafeInteger(d)&&d>=1&&d<=inv.dofCount&&(!i||mask[i-1]<d)),'Temas maskesi');
  need(Number.isFinite(result.assemblyResidual)&&result.assemblyResidual>=0&&result.assemblyResidual<1e-7&&
   Number.isFinite(result.equilibriumError),'Sonuç denge/sonluluk');
  return true;
 }
 // Candidate mobile resource guards, not a device RAM estimate or a design criterion.
 const budgetLimits=Object.freeze({resultNumericValues:2000000,requestedSolverWork:480000000});
 const now=()=>typeof performance==='undefined'?Date.now():performance.now();
 function budgetPlan(inv,count,contacts){
  need(Number.isSafeInteger(count)&&count>=1&&count<=8&&Number.isSafeInteger(contacts)&&contacts>=0&&
   Number.isSafeInteger(inv.dofCount)&&inv.dofCount>0&&inv.dofCount<=30000&&Array.isArray(inv.parts),'Statik kaynak bütçesi girdisi');
  let frames=0,shells=0;
  for(const p of inv.parts){need(p.kind==='frame'||p.kind==='shell','Parça türü');if(p.kind==='frame')frames++;else shells++}
  const valuesPerCase=11*inv.dofCount+17*frames+24*shells+8*contacts;
  const requestedNumericValues=count*valuesPerCase;
  need(Number.isSafeInteger(requestedNumericValues)&&requestedNumericValues<=budgetLimits.resultNumericValues,
   'Statik sonuç sayısal değer bütçesi; daha az yük durumu seçin');
  return {dofs:inv.dofCount,frames,shells,contacts,caseCount:count,valuesPerCase,requestedNumericValues,
   limits:{...budgetLimits},requestedSolverWork:0,peakFactorEntries:0,caseStats:[],
   ledgerBuilds:0,elasticAuditBuilds:0,deviceMemoryMeasured:false,scope:'REQUESTED_CASE_RESOURCE_DIAGNOSTIC'};
 }
 function accountBudget(audit,id,stats,elapsedMs){
  need(stats&&[stats.work,stats.peakFactorEntries,stats.factorizations].every(v=>Number.isSafeInteger(v)&&v>=0)&&
   Number.isFinite(elapsedMs)&&elapsedMs>=0,'Kaynak sayaçları');
  const total=audit.requestedSolverWork+stats.work;
  need(Number.isSafeInteger(total)&&total<=budgetLimits.requestedSolverWork,
   'Toplam statik temas işlem bütçesi; daha az yük durumu seçin');
  audit.requestedSolverWork=total;audit.peakFactorEntries=Math.max(audit.peakFactorEntries,stats.peakFactorEntries);
  audit.caseStats.push({id,elapsedMs,work:stats.work,peakFactorEntries:stats.peakFactorEntries,factorizations:stats.factorizations});
  return audit;
 }
 function solveCases(input,cases,progress=()=>{}){
  const started=now(),selected=validateCases(cases),before=hash(),ih=inputHash(input);
  progress(1,'Analitik montaj');
  const a=staticGravityAssembly69j.assemble(input);
  need(a.modelHash===before&&a.inputHash===ih,'Proje/girdi kimliği');
  progress(2,'Analitik ağ hazırlanıyor');
  const p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
  progress(3,'Eleman ve sonuç kapsamı');
  const meshInventory=inventory(a.r,p),resourceAudit=budgetPlan(meshInventory,selected.length,a.r.vertical.length);
  const ctx=liveGravity69j.prepareBatch(a.r,a.source,p);
  meshInventory.surfaceLoads=ctx.surfaceLoads;
  meshInventory.surfaceLoadHash=inputHash(ctx.surfaceLoads);
  resourceAudit.ledgerBuilds=1;resourceAudit.elasticAuditBuilds=1;
  const results=selected.map((c,i)=>{
   need(hash()===before&&inputHash(input)===ih,'Proje veya girdi değişti');
   // Each case re-solves unilateral contact; no superposition or synthetic vector.
   need(resourceAudit.requestedSolverWork<budgetLimits.requestedSolverWork,'Toplam statik temas işlem bütçesi');
   const caseStarted=now(),result=ctx.solve(c.G,c.Q);
   resultCoverage(result,meshInventory);
   accountBudget(resourceAudit,c.id,result.solverStats,Math.max(0,now()-caseStarted));
   progress(4+i,'Tamamlanan yük durumu: '+c.id);
   need(hash()===before&&inputHash(input)===ih,'Proje veya girdi değişti');
   return {...result,caseId:c.id,modelHash:before,inputHash:ih,
    scope:'ACTIVE_PROJECT_STATIC_DIAGNOSTIC',seismicInputsUsed:false,designAllowed:false,
    normVerified:false,combinationTransferAllowed:false};
  });
  resourceAudit.elapsedMs=Math.max(0,now()-started);
  return {scope:'ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC',modelHash:before,inputHash:ih,
   cases:selected,results,meshInventory,resourceAudit,connectionAudit:a.r.connectionAudit??null,seismicInputsUsed:false,designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
   dynamicDesignAllowed:false,normVerified:false,combinationTransferAllowed:false};
 }
 function solve(input,g,q){
  need(validWeights(g,q),'G/Q katsayı sınırı');
  const batch=solveCases(input,[{id:'single',G:g,Q:q}]);
  const {caseId,...result}=batch.results[0];
  return {...result,meshInventory:batch.meshInventory,resourceAudit:batch.resourceAudit,connectionAudit:batch.connectionAudit};
 }
 function current(last,input,g,q){
  return !!last&&last.modelHash===hash()&&last.inputHash===inputHash(input)&&last.weights.G===g&&last.weights.Q===q;
 }
 function currentCases(last,input,cases){
  try{return !!last&&last.scope==='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC'&&
   last.modelHash===hash()&&last.inputHash===inputHash(input)&&
   inputHash(last.cases)===inputHash(validateCases(cases));}catch{return false}
 }
 function request(input,cases,mode){
  const selected=validateCases(cases);
  need(mode==='single'||mode==='batch','İşlem türü');
  need(mode!=='single'||(selected.length===1&&selected[0].id==='single'),'Tekil durum kimliği');
  return {modelHash:hash(),inputHash:inputHash(input),caseHash:inputHash(selected),mode,cases:selected};
 }
 function receiptMatches(receipt,req){
  return !!receipt&&['modelHash','inputHash','caseHash','mode'].every(k=>receipt[k]===req[k]);
 }
 // Read-only result inspection. No interpolation between I/J or Gauss points,
 // no averaging across local axes, and no new design or combination permission.
 // A physical member is a single connected, straight chain. Do not
 // join separate nodes by proximity, smooth nodal jumps or average local axes.
 // The canonical start is the lexicographically smaller terminal (x,y,z);
 // it is not claimed to be the user's original member I end.
 function memberDiagram(parts){
  const needChain=(ok,msg)=>need(ok,'Bütün eleman: '+msg);
  needChain(Array.isArray(parts)&&parts.length>0&&parts.length<=4000,'parça sınırı');
  const graph=new Map(),points=new Map(),ids=new Set();
  for(const p of parts){
   needChain(typeof p.id==='string'&&!ids.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===2&&p.nodeIds[0]!==p.nodeIds[1]&&
    Array.isArray(p.stations)&&p.stations.length===2&&p.stations[0].at==='I'&&p.stations[1].at==='J','parça kimliği');
   ids.add(p.id);axesCheck(p.axes);
   for(let i=0;i<2;i++){
    const id=p.nodeIds[i],v=p.stations[i].xyzM;
    needChain(typeof id==='string'&&vector(v,3)&&(!points.has(id)||samePoint(points.get(id),v)),'düğüm konumu');
    points.set(id,v);if(!graph.has(id))graph.set(id,[]);graph.get(id).push(p);
   }
   const chord=sub(p.stations[1].xyzM,p.stations[0].xyzM),L=norm(chord);
   needChain(L>1e-9&&norm(sub(p.axes[0],chord.map(x=>x/L)))<1e-8,'I-J yönü');
   needChain(p.sectionDiagram&&Math.abs(p.sectionDiagram.lengthM-L)<=1e-8*Math.max(1,L),'kesit uzunluğu');
  }
  const terminals=[...graph.keys()].filter(id=>graph.get(id).length===1);
  needChain(terminals.length===2&&[...graph.values()].every(a=>a.length===1||a.length===2),'açık, dalsız zincir gerekli');
  const cmp=(a,b)=>{const x=points.get(a),y=points.get(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]-y[i];return a.localeCompare(b)};
  terminals.sort(cmp);
  const start=terminals[0],end=terminals[1],origin=points.get(start),target=points.get(end),
   chord=sub(target,origin),lengthM=norm(chord);
  needChain(lengthM>1e-9,'uç mesafesi');
  const ex=chord.map(x=>x/lengthM),first=graph.get(start)[0],ey0=first.axes[1];
  needChain(Math.abs(dot(ex,ey0))<1e-8,'doğrusal eksen gerekli');
  const ey=sub(ey0,ex.map(x=>x*dot(ex,ey0))),eyLen=norm(ey),eyUnit=ey.map(x=>x/eyLen),
   axes=[ex,eyUnit,cross(ex,eyUnit)];
  axesCheck(axes);
  const visited=new Set(),segments=[],joints=[],extrema={};let cursor=start,offset=0;
  const tol=1e-8*Math.max(1,lengthM);
  function transform(v,A,sign=1){
   const R=axes.map(a=>A.map(b=>dot(a,b)));
   return Array.from({length:v.length/3},(_,i)=>R.map(a=>sign*dot(a,v.slice(i*3,i*3+3)))).flat();
  }
  while(cursor!==end){
   const choices=graph.get(cursor).filter(p=>!visited.has(p.id));needChain(choices.length===1,'kopuk veya döngülü zincir');
   const p=choices[0],reverse=p.nodeIds[1]===cursor,next=p.nodeIds[reverse?0:1],L=p.sectionDiagram.lengthM;
   const a=points.get(cursor),b=points.get(next),pa=dot(sub(a,origin),ex),pb=dot(sub(b,origin),ex);
   needChain(Math.abs(pa-offset)<=tol&&Math.abs(pb-offset-L)<=tol&&
    norm(sub(sub(a,origin),ex.map(x=>x*pa)))<=tol&&norm(sub(sub(b,origin),ex.map(x=>x*pb)))<=tol,'doğrusal ve artan istasyon gerekli');
   const sign=reverse?-1:1,I=transform(p.stations[reverse?1:0].values,p.axes,sign),
    J=transform(p.stations[reverse?0:1].values,p.axes,sign),q=transform(p.sectionDiagram.qLocalKNm,p.axes);
   const d=liveGravity69j.sectionDiagram(I,J,L,q);
   if(segments.length){
    const prev=segments[segments.length-1],left=prev.J,right=I;
    joints.push({nodeId:cursor,xM:offset,left:{partId:prev.partId,vector:left},right:{partId:p.id,vector:right},
     jump:right.map((v,i)=>v-left[i]),scope:'UNAVERAGED_NODAL_JUMP_NOT_LOAD_AUDIT'});
   }
   segments.push({partId:p.id,reverse,nodeIds:[cursor,next],x0M:offset,x1M:offset+L,I,J,diagram:d});
   for(const k of frameOrder){
    const e=d.extrema[k];for(const side of ['min','max']){
     const v=e[side],candidate={partId:p.id,partSM:reverse?1-v.s:v.s,memberXM:offset+v.xM,value:v.value,
      vector:v.vector,xyzM:origin.map((x,i)=>x+ex[i]*(offset+v.xM)),sideAtJoint:v.s===0?'RIGHT':v.s===1?'LEFT':'INTERIOR'};
     if(!extrema[k])extrema[k]={};
     const old=extrema[k][side];if(!old||(side==='min'?candidate.value<old.value:candidate.value>old.value))extrema[k][side]=candidate;
    }
   }
   visited.add(p.id);cursor=next;offset+=L;
  }
  needChain(visited.size===parts.length&&Math.abs(offset-lengthM)<=tol,'tam parça kapsamı');
  return {scope:'STRAIGHT_MEMBER_PIECEWISE_DIAGNOSTIC',startNode:start,endNode:end,originM:origin,endM:target,axes,lengthM,
   order:frameOrder.slice(),units:frameUnits.slice(),segments,joints,extrema,designAllowed:false,
   combinationTransferAllowed:false,jointEquilibriumVerified:false};
 }
 function nodeBalance(r,n){
  const a=r.nodalAudit,keys=['frame','shell','point','horizontal','contact','constraint','residual','relative'];
  need(n&&Array.isArray(n.dofs)&&n.dofs.length===6,'Düğüm denge kimliği');
  return {nodeId:n.id,xyzM:n.xyzM,dofs:n.dofs.slice(),order:['Fx','Fy','Fz','Mx','My','Mz'],units:['kN','kN','kN','kNm','kNm','kNm'],
   ...Object.fromEntries(keys.map(k=>[k,n.dofs.map(d=>a[k][d-1])])),scope:'ALGEBRAIC_NODAL_EQUILIBRIUM_DIAGNOSTIC',
   designAllowed:false,physicalJointDesignVerified:false,constraintIndividualForcesVerified:false};
 }
 // Selected raft: exact nodal spring records and Gauss stations, never
 // extrapolate pressure or shell resultants into a continuous contour field.
 // Same-normal, coplanar shell resultants. N and M are symmetric
 // tensors, Q is an in-plane vector. Opposite normals are deliberately
 // rejected until face/rotation sign conventions are independently verified.
 function rotateShell(v,from,to){
  need(vector(v,8),'Kabuk kuvvet vektörü');axesCheck(from);axesCheck(to);
  need(norm(sub(from[2],to[2]))<1e-8,'Kabuk normal yönü farklı');
  const R=to.slice(0,2).map(a=>from.slice(0,2).map(b=>dot(a,b)));
  const tensor=(a,b,c)=>{
   const T=[[a,c],[c,b]],m=R.map(x=>R.map(y=>x.reduce((z,w,i)=>z+w*dot(T[i],y),0)));
   return [m[0][0],m[1][1],(m[0][1]+m[1][0])/2];
  };
  const out=[...tensor(...v.slice(0,3)),...tensor(...v.slice(3,6)),...R.map(row=>dot(row,v.slice(6)))];
  need(vector(out,8),'Kabuk dönüşüm sonluluğu');return out;
 }
 function shellCommonAxes(parts,byNode){
  need(Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'Kabuk parça sınırı');
  const ordered=parts.slice().sort((a,b)=>a.id.localeCompare(b.id)),first=ordered[0];
  axesCheck(first.axes);
  const n=first.axes[2].slice(),origin=byNode.get(first.nodeIds[0])?.xyzM;
  need(vector(origin,3),'Kabuk ortak eksen başlangıcı');
  // Project global X unless nearly parallel to the normal, then global Y.
  const ref=Math.abs(n[0])>.95?[0,1,0]:[1,0,0],x=sub(ref,n.map(v=>v*dot(ref,n))),L=norm(x),u=x.map(v=>v/L);
  const A=[u,cross(n,u),n];axesCheck(A);
  const ids=new Set(),stations=[],extrema={},edges=new Map(),partNeighbors=new Map();let maxRoundTrip=0,maxInvariantError=0;
  for(const p of ordered){
   need(typeof p.id==='string'&&!ids.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Kabuk parça kimliği');
   ids.add(p.id);partNeighbors.set(p.id,new Set());axesCheck(p.axes);
   need(norm(sub(p.axes[2],n))<1e-8,'Kabuk normal yönü veya düzlemi farklı');
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM);
   need(xyz.every(v=>vector(v,3)&&Math.abs(dot(sub(v,origin),n))<=1e-8*Math.max(1,norm(sub(v,origin)))),'Kabuk ortak düzlem');
   const c=cross(sub(xyz[1],xyz[0]),sub(xyz[2],xyz[0])),area=norm(c)/2;
   need(area>1e-12&&norm(sub(c.map(v=>v/(2*area)),n))<1e-8,'Kabuk üçgen yönü');
   for(const [a,b] of [[0,1],[1,2],[2,0]]){
    const key=JSON.stringify([p.nodeIds[a],p.nodeIds[b]].sort());
    if(!edges.has(key))edges.set(key,[]);const e=edges.get(key);e.push(p.id);need(e.length<=2,'Kabuk ağ kenarı çoklu bağlantı');
   }
   need(Array.isArray(p.stations)&&p.stations.length===3,'Kabuk Gauss kapsamı');
   for(const [i,st] of p.stations.entries()){
    const expected=xyz[0].map((v,j)=>xyz.reduce((z,w,k)=>z+w[j]*(i===k?2/3:1/6),0));
    need(st.at===i+1&&samePoint(st.xyzM,expected),'Kabuk Gauss konumu');
    const values=rotateShell(st.values,p.axes,A),back=rotateShell(values,A,p.axes);
    const scale=Math.max(1,...st.values.map(Math.abs));
    maxRoundTrip=Math.max(maxRoundTrip,...back.map((v,j)=>Math.abs(v-st.values[j])/scale));
    // Scale each invariant by the magnitude of the tensor, not by a
    // nearly cancelling trace/determinant or by another physical unit.
    for(const j of [0,3]){
     const v=st.values.slice(j,j+3),w=values.slice(j,j+3),d=Math.max(1,...v.map(Math.abs),...w.map(Math.abs));
     maxInvariantError=Math.max(maxInvariantError,Math.abs(v[0]+v[1]-w[0]-w[1])/d,
      Math.abs(v[0]*v[1]-v[2]**2-w[0]*w[1]+w[2]**2)/(d*d));
    }
    maxInvariantError=Math.max(maxInvariantError,Math.abs(norm(st.values.slice(6))-norm(values.slice(6)))/Math.max(1,norm(st.values.slice(6))));
    const row={partId:p.id,at:st.at,xyzM:st.xyzM,uvM:A.slice(0,2).map(a=>dot(a,sub(st.xyzM,origin))),values};
    stations.push(row);
    shellOrder.forEach((k,j)=>{const candidate={...row,value:values[j]};if(!extrema[k])extrema[k]={min:candidate,max:candidate};
     else{if(candidate.value<extrema[k].min.value)extrema[k].min=candidate;if(candidate.value>extrema[k].max.value)extrema[k].max=candidate}});
   }
  }
  for(const e of edges.values())if(e.length===2){partNeighbors.get(e[0]).add(e[1]);partNeighbors.get(e[1]).add(e[0])}
  const seen=new Set([first.id]),stack=[first.id];while(stack.length){for(const id of partNeighbors.get(stack.pop()))if(!seen.has(id)){seen.add(id);stack.push(id)}}
  need(seen.size===parts.length,'Kabuk kenar bağlantısı kopuk');
  need(maxRoundTrip<1e-8&&maxInvariantError<1e-8,'Kabuk dönüşüm invariantı');
  return {scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',axes:A,originM:origin,referenceAxis:ref,stations,extrema,
   order:shellOrder.slice(),units:shellUnits.slice(),partCount:parts.length,maxRoundTrip,maxInvariantError,
   designAllowed:false,commonAxisShellDemandVerified:false,continuousFieldVerified:false,punchingTransferAllowed:false};
 }
 // Shell-only straight cut, same-normal common axes. Piecewise affine
 // recovery from three Gauss stations; no cross-element smoothing.
 // Source: common.py traction (physical rotation beta=(-theta_v,theta_u)).
 function shellCut(common,parts,byNode,axis,offsetM,originShiftM=0,interval=null){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   ['u','v'].includes(axis)&&Number.isFinite(offsetM)&&Number.isFinite(originShiftM)&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'Kabuk kesit girdisi');
  need(interval===null||(vector(interval,2)&&interval[1]>interval[0]),'Kesit aralığı');
  const A=common.axes;axesCheck(A);const origin=common.originM;
  const d=axis==='u'?0:1,t=1-d,m=A[d],tangent=A[t],n=A[2],
   o=origin.map((v,i)=>v+m[i]*offsetM+tangent[i]*originShiftM);
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,origin)));
  const groups=new Map();for(const st of common.stations){
   if(!groups.has(st.partId))groups.set(st.partId,[]);groups.get(st.partId).push(st);
  }
  const zero=()=>[0,0,0],add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,k)=>a.map(x=>x*k),
   F=zero(),M=zero(),segments=[],seen=new Set();
  let maxIntegralError=0;
  function traction(v){
   const nf=d===0?[v[0],v[2]]:[v[2],v[1]],mf=d===0?[v[3],v[5]]:[v[5],v[4]];
   const force=add(add(scale(A[0],nf[0]),scale(A[1],nf[1])),scale(n,v[6+d]));
   const couple=scale(cross(n,add(scale(A[0],mf[0]),scale(A[1],mf[1]))),-1);
   return {force,couple};
  }
  for(const p of parts){
   need(!seen.has(p.id)&&p.nodeIds.length===3,'Kesit parça kimliği');seen.add(p.id);
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM);need(xyz.every(v=>vector(v,3)),'Kesit düğüm kaydı');
   const coords=xyz.map(uv),h=coords.map(v=>v[d]-offsetM);
   const tol=1e-8*Math.max(1,...coords.flat().map(Math.abs),Math.abs(offsetM));
   need(h.every(v=>Math.abs(v)>tol),'Kesit ağ düğümünden geçiyor; küçük bir ofset seçin');
   if(h.every(v=>v>0)||h.every(v=>v<0))continue;
   const hits=[];
   for(const [i,j] of [[0,1],[1,2],[2,0]])if(h[i]*h[j]<0){
    const q=h[i]/(h[i]-h[j]),L=[0,0,0];L[i]=1-q;L[j]=q;
    hits.push({L,xyz:add(scale(xyz[i],1-q),scale(xyz[j],q))});
   }
   need(hits.length===2,'Kesit üçgen kesişimi');
   hits.sort((a,b)=>uv(a.xyz)[t]-uv(b.xyz)[t]);
   let [a,b]=hits;
   if(interval!==null){
    const lo=uv(a.xyz)[t],hi=uv(b.xyz)[t],l=Math.max(lo,interval[0]),h=Math.min(hi,interval[1]);
    if(h-l<=tol)continue;
    const at=q=>({xyz:add(scale(a.xyz,1-q),scale(b.xyz,q)),L:add(scale(a.L,1-q),scale(b.L,q))});
    const aa=at((l-lo)/(hi-lo)),bb=at((h-lo)/(hi-lo));a=aa;b=bb;
   }
   const length=norm(sub(b.xyz,a.xyz));need(length>tol,'Kesit sıfır uzunluk');
   const st=groups.get(p.id)?.slice().sort((a,b)=>a.at-b.at);
   need(st?.length===3&&st.every((v,i)=>v.at===i+1&&vector(v.values,8)),'Kesit Gauss kaydı');
   // Inverse of barycentric Gauss matrix: nodal_i=2*g_i-mean(g).
   const avg=st[0].values.map((_,i)=>st.reduce((z,v)=>z+v.values[i],0)/3);
   const nodal=st.map(v=>v.values.map((x,i)=>2*x-avg[i]));
   const at=L=>avg.map((_,i)=>L.reduce((z,v,j)=>z+v*nodal[j][i],0));
   const f=zero(),mm=zero();
   for(const q of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
    const P=add(scale(a.xyz,1-q),scale(b.xyz,q)),L=add(scale(a.L,1-q),scale(b.L,q));
    const {force,couple}=traction(at(L)),moment=add(cross(sub(P,o),force),couple);
    for(let i=0;i<3;i++){f[i]+=length/2*force[i];mm[i]+=length/2*moment[i]}
   }
   const fa=traction(at(a.L)),fb=traction(at(b.L)),fm=scale(add(fa.force,fb.force),.5),
    midpoint=scale(add(a.xyz,b.xyz),.5),ef=scale(fm,length),
    em=scale(add(add(cross(sub(midpoint,o),fm),scale(cross(sub(b.xyz,a.xyz),sub(fb.force,fa.force)),1/12)),scale(add(fa.couple,fb.couple),.5)),length);
   for(const [actual,exact] of [[f,ef],[mm,em]])for(let i=0;i<3;i++)
    maxIntegralError=Math.max(maxIntegralError,Math.abs(actual[i]-exact[i])/Math.max(1,norm(actual),norm(exact)));
   for(let i=0;i<3;i++){F[i]+=f[i];M[i]+=mm[i]}
   segments.push({partId:p.id,startM:a.xyz,endM:b.xyz,intervalM:[uv(a.xyz)[t],uv(b.xyz)[t]],lengthM:length,Fglobal:f,Mglobal:mm,tractionEnds:[fa,fb]});
  }
  need(seen.size===groups.size&&segments.length>0,'Boş veya eksik kabuk kesiti');
  segments.sort((a,b)=>a.intervalM[0]-b.intervalM[0]);const gaps=[];
  for(let i=1;i<segments.length;i++){
   const gap=segments[i].intervalM[0]-segments[i-1].intervalM[1];
   need(gap>=-1e-7,'Çakışan kesit parçaları');if(gap>1e-7)gaps.push(gap);
  }
  need(maxIntegralError<1e-8&&F.every(Number.isFinite)&&M.every(Number.isFinite),'Kesit integral denetimi');
  return {scope:'SHELL_ONLY_AFFINE_CUT_DIAGNOSTIC',axis,offsetM,originM:o,positiveNormal:m,
   lengthM:segments.reduce((v,s)=>v+s.lengthM,0),segments,gapsM:gaps,Fglobal:F,Mglobal:M,
   Flocal:A.map(a=>dot(a,F)),Mlocal:A.map(a=>dot(a,M)),maxIntegralError,
   designAllowed:false,physicalFreebodyVerified:false,punchingTransferAllowed:false,continuousFieldVerified:false};
 }
 // Closed interior rectangle in the common plane, outward normals.
 // Boundary coverage + interior clipped area; reject mesh boundaries/holes
 // within the rectangle rather than pretending edge/corner punching is solved.
 function shellPerimeter(common,parts,byNode,bounds,foundation=null){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&vector(bounds,4),'Kapalı çevre girdisi');
  const [u0,u1,v0,v1]=bounds,du=u1-u0,dv=v1-v0,tol=1e-7*Math.max(1,du,dv);
  need(du>tol&&dv>tol&&Number.isFinite(du*dv),'Pozitif çevre boyutları');
  const A=common.axes;axesCheck(A);const origin=common.originM,uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,origin)));
  const center=origin.map((x,i)=>x+(u0+du/2)*A[0][i]+(v0+dv/2)*A[1][i]);
  const edges=new Map();
  for(const p of parts)for(const [i,j] of [[0,1],[1,2],[2,0]]){
   const ids=[p.nodeIds[i],p.nodeIds[j]].sort(),key=JSON.stringify(ids);
   if(!edges.has(key))edges.set(key,{ids,count:0});edges.get(key).count++;
  }
  // Clip segment against closed rectangle by parametric slabs.
  function hitsBox(a,b){
   let lo=0,hi=1;
   for(const [d,l,h] of [[0,u0-tol,u1+tol],[1,v0-tol,v1+tol]]){
    const delta=b[d]-a[d];
    if(Math.abs(delta)<1e-14){if(a[d]<l||a[d]>h)return false;continue}
    const [x,y]=[(l-a[d])/delta,(h-a[d])/delta].sort((x,y)=>x-y);
    lo=Math.max(lo,x);hi=Math.min(hi,y);if(lo>hi)return false;
   }
   return true;
  }
  for(const e of edges.values()){
   need(e.count<=2,'Çevre ağ kenarı');
   if(e.count===1)need(!hitsBox(...e.ids.map(id=>uv(byNode.get(id).xyzM))),'Çevre kabuk sınırı veya boşluğuna temas ediyor');
  }
  function clip(poly,d,limit,sign){
   const out=[];
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],ha=sign*(a[d]-limit),hb=sign*(b[d]-limit);
    if(ha>=0)out.push(a);
    if((ha>=0)!==(hb>=0)){const q=ha/(ha-hb);out.push(a.map((x,j)=>x+q*(b[j]-x)))}
   }
   return out;
  }
  let area=0;const clipped=[];
  for(const p of parts){
   let poly=p.nodeIds.map(id=>uv(byNode.get(id).xyzM));
   for(const [d,l,sign] of [[0,u0,1],[0,u1,-1],[1,v0,1],[1,v1,-1]])poly=clip(poly,d,l,sign);
   if(poly.length>=3){
    const a=poly[0],firstMoment=[0,0];let partArea=0;
    for(let j=1;j+1<poly.length;j++){
     const b=poly[j],c=poly[j+1],w=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
     partArea+=w;for(let i=0;i<2;i++)firstMoment[i]+=w*(a[i]+b[i]+c[i])/3;
    }
    area+=partArea;if(partArea>0){const uvC=firstMoment.map(v=>v/partArea);
     clipped.push({partId:p.id,areaM2:partArea,centroidM:origin.map((v,i)=>v+uvC[0]*A[0][i]+uvC[1]*A[1][i])});
    }
   }
  }
  need(Math.abs(area-du*dv)<=1e-7*du*dv,'Çevre içi ağ alanı eksik veya çakışıyor');
  const F=[0,0,0],M=[0,0,0],sides=[];
  for(const [axis,offset,range,sign,shift] of [['u',u0,[v0,v1],-1,v0+dv/2],['u',u1,[v0,v1],1,v0+dv/2],['v',v0,[u0,u1],-1,u0+du/2],['v',v1,[u0,u1],1,u0+du/2]]){
   const a=shellCut(common,parts,byNode,axis,offset,shift,range),first=a.segments[0].intervalM[0],last=a.segments.at(-1).intervalM[1];
   need(!a.gapsM.length&&Math.abs(first-range[0])<=tol&&Math.abs(last-range[1])<=tol&&Math.abs(a.lengthM-(range[1]-range[0]))<=tol,'Çevre kenarı eksik');
   const f=a.Fglobal.map(v=>v*sign),momentShift=cross(sub(a.originM,center),f),m=a.Mglobal.map((v,i)=>sign*v+momentShift[i]);
   f.forEach((v,i)=>{F[i]+=v;M[i]+=m[i]});
   sides.push({axis,offsetM:offset,normal:a.positiveNormal.map(v=>v*sign),lengthM:a.lengthM,segmentCount:a.segments.length,Fglobal:f,Mglobal:m,maxIntegralError:a.maxIntegralError});
  }
  let discreteContact=null;
  if(foundation!==null){
   need(foundation.scope==='RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC'&&foundation.designAllowed===false&&Math.abs(Math.abs(A[2][2])-1)<1e-8,'Yalnız yatay radye temas muhasebesi');
   let force=0,moment=[0,0,0],count=0,open=0;
   for(const p of foundation.points){
    const [u,v]=uv(p.xyzM);
    const inBox=u>=u0-tol&&u<=u1+tol&&v>=v0-tol&&v<=v1+tol;
    if(!inBox)continue;
    need(Math.min(u-u0,u1-u,v-v0,v1-v)>tol,'Çevre temas düğümünden geçiyor');
    need(Number.isFinite(p.reactionKN)&&p.reactionKN>=0,'Temas kuvveti');
    force+=p.reactionKN;count++;if(p.state==='OPEN')open++;
    const mm=cross(sub(p.xyzM,center),[0,0,p.reactionKN]);moment=moment.map((x,i)=>x+mm[i]);
   }
   discreteContact={nodeCount:count,openCount:open,Fglobal:[0,0,force],Mglobal:moment,scope:'INTERIOR_LUMPED_NODE_REACTIONS_ONLY',continuousPressureIntegralVerified:false};
  }
  need(F.every(Number.isFinite)&&M.every(Number.isFinite),'Çevre bileşkesi');
  return {scope:'INTERIOR_RECTANGULAR_SHELL_PERIMETER_DIAGNOSTIC',boundsM:bounds.slice(),centerM:center,
   lengthM:2*(du+dv),areaM2:area,clipped,sides,Fglobal:F,Mglobal:M,Flocal:A.map(a=>dot(a,F)),Mlocal:A.map(a=>dot(a,M)),
   discreteContact,designAllowed:false,physicalFreebodyVerified:false,punchingTransferAllowed:false,codePerimeterVerified:false};
 }
 // Physical surface loads + algebraic nodal interface actions, kept distinct.
 // No other shell may share an interior node: otherwise its share is unknown.
 // Raw residual is diagnostic only; no stress recovery or code approval.
 function perimeterBalance(perimeter,common,ctx){
  need(perimeter?.scope==='INTERIOR_RECTANGULAR_SHELL_PERIMETER_DIAGNOSTIC'&&
   ctx?.scope==='SELECTED_SHELL_LOAD_CONTEXT'&&ctx.designAllowed===false&&
   Math.abs(Math.abs(common.axes[2][2])-1)<1e-8,'Yalnız yatay kabuk çevre denetimi');
  const [u0,u1,v0,v1]=perimeter.boundsM,A=common.axes,origin=common.originM,center=perimeter.centerM,
   tol=1e-7*Math.max(1,u1-u0,v1-v0),zero=()=>Array(6).fill(0);
  const loadMap=new Map(ctx.surfaceLoads.map(l=>[l.id,l]));
  need(loadMap.size===ctx.surfaceLoads.length&&vector([ctx.weights.G,ctx.weights.Q],2),'Çevre yük kaydı');
  const names=['shellCut','surface','frame','point','horizontal','contact','constraint'],groups=Object.fromEntries(names.map(k=>[k,zero()]));
  groups.shellCut=[...perimeter.Fglobal,...perimeter.Mglobal];
  const accumulate=(key,xyz,v,sign=1)=>{
   need(vector(xyz,3)&&vector(v,6),'Çevre kuvvet kaydı');
   const f=v.slice(0,3),m=cross(sub(xyz,center),f);
   for(let i=0;i<3;i++){groups[key][i]+=sign*f[i];groups[key][i+3]+=sign*(v[i+3]+m[i])}
  };
  for(const p of perimeter.clipped){
   const l=loadMap.get(p.partId);need(l&&vector(l.qG,3)&&vector(l.qQ,3),'Çevre yüzey yükü eksik');
   accumulate('surface',p.centroidM,[...l.qG.map((v,i)=>p.areaM2*(ctx.weights.G*v+ctx.weights.Q*l.qQ[i])),0,0,0]);
  }
  const shared=new Set(ctx.sharedShellNodes),seen=new Set(),interior=[];
  for(const n of ctx.nodalBalances){
   need(!seen.has(n.nodeId)&&vector(n.xyzM,3),'Çevre düğüm kaydı');seen.add(n.nodeId);
   const [u,v]=A.slice(0,2).map(a=>dot(a,sub(n.xyzM,origin)));
   if(u<u0-tol||u>u1+tol||v<v0-tol||v>v1+tol)continue;
   need(Math.min(u-u0,u1-u,v-v0,v1-v)>tol,'Çevre düğümünden geçiyor');
   need(!shared.has(n.nodeId),'İç düğüm başka fiziksel kabukla ortak; katkı ayrıştırılmadı');
   for(const [key,sign] of [['frame',-1],['point',1],['horizontal',-1],['contact',1],['constraint',1]])accumulate(key,n.xyzM,n[key],sign);
   interior.push(n.nodeId);
  }
  const expected=perimeter.discreteContact;
  if(ctx.cls==='raft'){
   need(expected&&groups.contact.every((v,i)=>Math.abs(v-[...expected.Fglobal,...expected.Mglobal][i])<=1e-7*Math.max(1,Math.abs(v))),'Çevre temas toplamı');
  }else need(ctx.cls==='slab'&&groups.contact.every(v=>v===0),'Kabuk sınıfı veya temas aidiyeti');
  const residual=zero(),relative=zero();
  for(let i=0;i<6;i++){
   residual[i]=names.reduce((v,k)=>v+groups[k][i],0);
   relative[i]=Math.abs(residual[i])/Math.max(1,names.reduce((v,k)=>v+Math.abs(groups[k][i]),0));
  }
  need(residual.every(Number.isFinite)&&relative.every(Number.isFinite),'Çevre denge sonluluğu');
  return {scope:'MIXED_CONTINUUM_DISCRETE_PERIMETER_BALANCE_DIAGNOSTIC',groups,residual,relative,
   maxRelativeResidual:Math.max(...relative),interiorNodes:interior,designAllowed:false,
   physicalFreebodyVerified:false,punchingTransferAllowed:false,continuousContactVerified:false};
 }
 // Independent local divergence and internal-edge jump integration.
 // A small net contour residual can hide incompatible element tractions.
 // Moment arm derivative and intrinsic shell couples are kept separate.
 function localShellBalance(common,parts,byNode,bounds,foundation=null){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000&&vector(bounds,4),'Yerel kabuk denge kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3),'Yerel denge başlangıcı');
  const [u0,u1,v0,v1]=bounds,center=o.map((v,i)=>v+(u0+u1)/2*A[0][i]+(v0+v1)/2*A[1][i]),
   uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),xyz=p=>o.map((v,i)=>v+p[0]*A[0][i]+p[1]*A[1][i]),
   add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,s)=>a.map(v=>v*s),zero=()=>Array(6).fill(0),
   groups=new Map(),edges=new Map(),seen=new Set();
  const cut=shellPerimeter(common,parts,byNode,bounds,foundation);
  for(const g of common.stations){need(vector(g.xyzM,3)&&vector(g.values,8),'Yerel Gauss kaydı');
   if(!groups.has(g.partId))groups.set(g.partId,[]);groups.get(g.partId).push(g)}
  const tr=(v,m)=>{
   const [a,b]=A.slice(0,2).map(x=>dot(x,m)),plane=(x,y)=>add(scale(A[0],x),scale(A[1],y));
   return [...add(plane(v[0]*a+v[2]*b,v[2]*a+v[1]*b),scale(A[2],v[6]*a+v[7]*b)),
    ...scale(cross(A[2],plane(v[3]*a+v[5]*b,v[5]*a+v[4]*b)),-1)];
  };
  function clip(poly,fn){const out=[];for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],ha=fn(a),hb=fn(b);
   if(ha>=0)out.push(a);if((ha>=0)!==(hb>=0)){const t=ha/(ha-hb);out.push(a.map((v,j)=>v+t*(b[j]-v)))}
  }return out}
  const at=(v,p)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(p,center),v.slice(0,3)))];
  let area=0,forceDivergence=zero(),coupleDivergence=zero(),armGradient=zero(),jump=zero(),jumpLengthM=0,jumpForceSq=0,jumpCoupleSq=0,internalCount=0;
  for(const p of parts){
   need(typeof p.id==='string'&&!seen.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Yerel üçgen kimliği');seen.add(p.id);
   const pts=p.nodeIds.map(id=>byNode.get(id)?.xyzM),st=groups.get(p.id)?.slice().sort((a,b)=>a.at-b.at);
   need(pts.every(v=>vector(v,3)&&Math.abs(dot(sub(v,o),A[2]))<1e-7)&&st?.length===3&&
    st.every((s,i)=>s.at===i+1&&samePoint(s.xyzM,pts[0].map((_,j)=>pts.reduce((v,x,k)=>v+x[j]*(i===k?2/3:1/6),0)))),'Yerel üçgen Gauss aidiyeti');
   const xy=pts.map(uv),d=sub(xy[1],xy[0]),e=sub(xy[2],xy[0]),det=d[0]*e[1]-d[1]*e[0];
   need(det>2e-12,'Yerel üçgen alanı/yönü');
   const mean=st[0].values.map((_,j)=>st.reduce((v,g)=>v+g.values[j]/3,0)),nodal=st.map(g=>g.values.map((v,j)=>2*v-mean[j])),
    d1=sub(nodal[1],nodal[0]),d2=sub(nodal[2],nodal[0]),
    gu=d1.map((v,j)=>(v*e[1]-d2[j]*d[1])/det),gv=d1.map((v,j)=>(d[0]*d2[j]-e[0]*v)/det),
    div=add(tr(gu,A[0]),tr(gv,A[1])),value=p=>nodal[0].map((v,j)=>v+gu[j]*(p[0]-xy[0][0])+gv[j]*(p[1]-xy[0][1]));
   let poly=xy;
   for(const fn of [p=>p[0]-u0,p=>u1-p[0],p=>p[1]-v0,p=>v1-p[1]])poly=clip(poly,fn);
   for(let i=1;i+1<poly.length;i++){
    const q=[poly[0],poly[i],poly[i+1]],a=sub(q[1],q[0]),b=sub(q[2],q[0]),ar=Math.abs(a[0]*b[1]-a[1]*b[0])/2;
    if(ar<=0)continue;area+=ar;
    const uvC=q[0].map((_,j)=>q.reduce((v,p)=>v+p[j]/3,0)),pos=xyz(uvC),v=value(uvC),
     arm=add(cross(A[0],tr(v,A[0]).slice(0,3)),cross(A[1],tr(v,A[1]).slice(0,3)));
    forceDivergence=add(forceDivergence,scale(at([...div.slice(0,3),0,0,0],pos),ar));
    coupleDivergence=add(coupleDivergence,scale([0,0,0,...div.slice(3)],ar));
    armGradient=add(armGradient,scale([0,0,0,...arm],ar));
   }
   for(const [i,j] of [[0,1],[1,2],[2,0]]){
    const ids=[p.nodeIds[i],p.nodeIds[j]],key=JSON.stringify(ids.slice().sort()),forward=ids[0]<ids[1],t=sub(pts[j],pts[i]),L=norm(t);
    need(L>1e-10,'Yerel kenar boyu');const n=scale(cross(t,A[2]),1/L);
    if(!edges.has(key))edges.set(key,[]);const a=edges.get(key);
    a.push({forward,n,L,xy:forward?[xy[i],xy[j]]:[xy[j],xy[i]],ends:forward?[tr(nodal[i],n),tr(nodal[j],n)]:[tr(nodal[j],n),tr(nodal[i],n)]});
    need(a.length<=2,'Yerel çoklu kenar');
   }
  }
  need(groups.size===seen.size&&Math.abs(area-cut.areaM2)<=1e-7*cut.areaM2,'Yerel alan kapsamı');
  for(const rows of edges.values()){
   if(rows.length!==2)continue;
   const [a,b]=rows;need(a.forward!==b.forward&&norm(add(a.n,b.n))<1e-8&&Math.abs(a.L-b.L)<1e-8,'Yerel ortak kenar yönü');
   let lo=0,hi=1;
   for(const [j,l,h] of [[0,u0,u1],[1,v0,v1]]){
    const d=a.xy[1][j]-a.xy[0][j];if(Math.abs(d)<1e-14){if(a.xy[0][j]<l||a.xy[0][j]>h){lo=1;hi=0;break}continue}
    const [x,y]=[(l-a.xy[0][j])/d,(h-a.xy[0][j])/d].sort((x,y)=>x-y);lo=Math.max(lo,x);hi=Math.min(hi,y);
   }
   if(hi<=lo)continue;
   const L=a.L*(hi-lo);internalCount++;jumpLengthM+=L;
   for(const s of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
    const t=lo+(hi-lo)*s,pos=xyz(add(scale(a.xy[0],1-t),scale(a.xy[1],t))),
     v=rows.map(r=>add(scale(r.ends[0],1-t),scale(r.ends[1],t))).reduce(add,zero());
    jump=add(jump,scale(at(v,pos),L/2));jumpForceSq+=L/2*norm(v.slice(0,3))**2;jumpCoupleSq+=L/2*norm(v.slice(3))**2;
   }
  }
  const boundary=[...cut.Fglobal,...cut.Mglobal],divergence=add(add(forceDivergence,coupleDivergence),armGradient),
   identity=divergence.map((v,i)=>v-boundary[i]-jump[i]),
   maxIdentityError=Math.max(...identity.map((v,i)=>Math.abs(v)/Math.max(1,Math.abs(divergence[i]),Math.abs(boundary[i])+Math.abs(jump[i]))));
  need([boundary,divergence,jump,identity].every(v=>vector(v,6))&&Number.isFinite(maxIdentityError)&&maxIdentityError<1e-7,'Yerel diverjans/kenar özdeşliği');
  return {scope:'CLIPPED_SHELL_LOCAL_FORCE_MOMENT_DIAGNOSTIC',originM:center,boundsM:bounds.slice(),areaM2:area,
   boundary,forceDivergence,coupleDivergence,armGradient,divergence,internalJump:jump,identity,maxIdentityError,
   internalCount,jumpLengthM,forceJumpRmsKNm:jumpLengthM?Math.sqrt(jumpForceSq/jumpLengthM):0,
   coupleJumpRmsKNmPerM:jumpLengthM?Math.sqrt(jumpCoupleSq/jumpLengthM):0,
   designAllowed:false,physicalEquilibriumVerified:false,punchingTransferAllowed:false};
 }
 // Compare independent local source representations on the same physical
 // rectangle. No residual is redistributed, and no alternative is a
 // certified physical load field. The selected column is isolated by its
 // original MPC row actions before the P1 projection.
 function localColumnLoadBalance(common,parts,byNode,ctx,foundation,candidate,transfer,bounds){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&vector(bounds,4)&&
   ctx?.scope==='SELECTED_SHELL_LOAD_CONTEXT'&&ctx.designAllowed===false&&ctx.cls==='raft'&&
   candidate?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&candidate.designAllowed===false&&
   transfer?.scope==='SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC'&&transfer.designAllowed===false&&
   candidate.element===transfer.element&&candidate.endpoint===transfer.endpoint&&samePoint(candidate.projectedM,transfer.originM)&&
   vector(transfer.raftAction,6)&&transfer.maxRelativeResidual<=1e-7,'Yerel kolon kaynak kapsamı');
  const A=common.axes,o=common.originM,center=candidate.projectedM;axesCheck(A);need(vector(o,3)&&vector(center,3),'Yerel kaynak merkezi');
  const [u0,u1,v0,v1]=bounds,uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),xyz=p=>o.map((v,i)=>v+p[0]*A[0][i]+p[1]*A[1][i]),
   zero=()=>Array(6).fill(0),add=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),
   shift=(v,old)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(old,center),v.slice(0,3)))],
   near=(a,b)=>vector(a,6)&&vector(b,6)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-7*Math.max(1,Math.abs(v),Math.abs(b[i]))),
   names=['surface','frame','point','horizontal','contact','constraint'];
  const rawCut=shellPerimeter(common,parts,byNode,bounds,foundation),raw=perimeterBalance(rawCut,common,ctx),
   discrete=punchingDemandBalance(candidate,transfer,rawCut,raw,A);
  const actionMap=new Map(transfer.masterActions.map(t=>[t.nodeId,t]));
  need(actionMap.size===transfer.masterActions.length&&actionMap.size>0,'Yerel kolon düğüm kimliği');
  const contactMap=new Map(foundation.points.map(p=>[p.id,p]));
  need(contactMap.size===foundation.points.length&&ctx.nodalBalances.length===contactMap.size,'Yerel temas düğüm kapsamı');
  for(const n of ctx.nodalBalances){
   const p=contactMap.get(n.nodeId),t=actionMap.get(n.nodeId);
   need(p&&samePoint(p.xyzM,n.xyzM)&&near(n.contact,[0,0,p.reactionKN,0,0,0]),'Yerel özgün temas aidiyeti');
   if(t)need(samePoint(t.xyzM,n.xyzM)&&vector(t.action,6),'Yerel özgün kolon aidiyeti');
  }
  const ledger=shellAffineLoadLedger(common,parts,byNode,ctx),
   columnCtx={...ctx,surfaceLoads:ctx.surfaceLoads.map(l=>({...l,qG:[0,0,0],qQ:[0,0,0]})),
    nodalBalances:ctx.nodalBalances.map(n=>({...n,frame:zero(),point:zero(),horizontal:zero(),contact:zero(),constraint:actionMap.get(n.nodeId)?.action??zero()}))},
   columnLedger=shellAffineLoadLedger(common,parts,byNode,columnCtx);
  need(near(shift(columnLedger.original.constraint,o),transfer.raftAction),'Yerel kolon toplamı');
  const map=new Map(ledger.rows.map(r=>[r.partId,r])),cm=new Map(columnLedger.rows.map(r=>[r.partId,r])),
   integrated=Object.fromEntries([...names,'column'].map(k=>[k,zero()]));
  function clip(poly,f){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ha=f(a),hb=f(b);
   if(ha>=0)out.push(a);if((ha>=0)!==(hb>=0)){const t=ha/(ha-hb);out.push(a.map((v,j)=>v+t*(b[j]-v)))}
  }return out}
  let area=0;
  for(const p of parts){
   const row=map.get(p.id),col=cm.get(p.id);need(row&&col,'Yerel afin parça kimliği');
   let poly=p.nodeIds.map((id,i)=>[...uv(byNode.get(id).xyzM),...Array.from({length:3},(_,j)=>i===j?1:0)]);
   for(const f of [p=>p[0]-u0,p=>u1-p[0],p=>p[1]-v0,p=>v1-p[1]])poly=clip(poly,f);
   for(let i=1;i+1<poly.length;i++){
    const t=[poly[0],poly[i],poly[i+1]],a=sub(t[1].slice(0,2),t[0].slice(0,2)),b=sub(t[2].slice(0,2),t[0].slice(0,2)),ar=Math.abs(a[0]*b[1]-a[1]*b[0])/2;
    if(ar<=0)continue;area+=ar;
    for(let q=0;q<3;q++){
     const z=t[0].map((_,j)=>t.reduce((s,v,k)=>s+v[j]*(q===k?2/3:1/6),0)),pos=xyz(z);
     for(const k of [...names,'column']){
      const field=k==='column'?col.vertexDensityBySource.constraint:row.vertexDensityBySource[k],
       density=zero().map((_,j)=>field.reduce((s,v,h)=>s+v[j]*z[h+2],0));
      integrated[k]=add(integrated[k],shift(density,pos).map(v=>v*ar/3));
     }
    }
   }
  }
  need(Math.abs(area-rawCut.areaM2)<=1e-7*rawCut.areaM2&&near(integrated.surface,discrete.groupsGlobal.surface),'Yerel afin alan/yüzey yükü');
  const front=raftContactFront(foundation,common,bounds),pressure=recoveredRaftPressure(foundation,common,bounds);
  need(front.inside&&near(shift(front.inside.nodalPressureInterpolation,o),shift(pressure.insideRecovered,pressure.centerM)),'Yerel temas bağımsız integral');
  const patch=recoverShellPatch(common,parts,byNode),patchCut=shellPerimeter(patch.common,parts,byNode,bounds,foundation),
   rawBoundary=discrete.groupsGlobal.shellCut,patchBoundary=shift([...patchCut.Fglobal,...patchCut.Mglobal],patchCut.centerM);
  const lumped={column:discrete.columnGlobal,otherConstraint:discrete.otherConstraintGlobal,
   ...Object.fromEntries(names.filter(k=>k!=='constraint').map(k=>[k,discrete.groupsGlobal[k]]))},
   affine={column:integrated.column,otherConstraint:minus(integrated.constraint,integrated.column),
    ...Object.fromEntries(names.filter(k=>k!=='constraint').map(k=>[k,integrated[k]]))},
   nodalPressure={...lumped,contact:shift(pressure.insideRecovered,pressure.centerM)},
   clippedPressure={...lumped,contact:shift(front.inside.pressureResultant,o)};
  const scenarios={};
  for(const [label,groups] of Object.entries({lumped,affine,nodalPressure,clippedPressure})){
   const external=Object.values(groups).reduce(add,zero()),rawResidual=add(external,rawBoundary),patchResidual=add(external,patchBoundary);
   need([external,rawResidual,patchResidual].every(v=>vector(v,6)),'Yerel kaynak senaryosu sonluluğu');
   scenarios[label]={groups,external,rawResidual,patchResidual};
  }
  need(near(scenarios.lumped.rawResidual,discrete.residualGlobal),'Yerel ayrık denge özdeşliği');
  return {scope:'LOCAL_COLUMN_RAFT_SOURCE_BALANCE_DIAGNOSTIC',originM:center,boundsM:bounds.slice(),areaM2:area,
   rawBoundary,patchBoundary,scenarios,columnAffineOutside:minus(transfer.raftAction,affine.column),
   affineMinusLumped:minus(scenarios.affine.external,scenarios.lumped.external),
   clippedMinusNodalPressure:minus(clippedPressure.contact,nodalPressure.contact),
   compressionAreaM2:front.inside.compressionAreaM2,gapAreaM2:front.inside.gapAreaM2,zeroAreaM2:front.inside.zeroAreaM2,
   designAllowed:false,physicalEquilibriumVerified:false,physicalLoadDistributionVerified:false,continuousContactSolved:false,punchingTransferAllowed:false};
 }
 // Strict first scope: direct source finite-area column/base MPCs only.
 // No inference from proximity, no transfer of code punching demand.
 function columnPerimeterCandidates(inv,selected,common){
  need(selected?.cls==='raft'&&common&&Math.abs(Math.abs(common.axes[2][2])-1)<1e-8,'Yalnız yatay radye kolon adayı');
  const ci=inv.constraintInventory;
  need(ci&&Array.isArray(ci.rows)&&ci.hash===inputHash(ci.rows),'Özgün MPC satır kaydı gerekli');
  const A=common.axes,o=common.originM,byNode=new Map(inv.nodes.map(n=>[n.id,n])),byDof=new Map();
  for(const n of inv.nodes)n.dofs.forEach((d,i)=>byDof.set(d,{n,i}));
  const shellNodes=new Set(selected.parts.flatMap(p=>p.nodeIds)),groups=new Map(),candidates=[],held=[];
  for(const p of inv.parts)if(p.cls==='column'&&p.kind==='frame'){
   if(!groups.has(p.element))groups.set(p.element,[]);groups.get(p.element).push(p);
  }
  const rowsByDof=new Map();for(const [i,row] of ci.rows.entries())for(const t of row.terms){
   if(!rowsByDof.has(t.dof))rowsByDof.set(t.dof,[]);rowsByDof.get(t.dof).push(i);
  }
  for(const [element,parts] of groups){
   const counts=new Map();for(const p of parts)for(const id of p.nodeIds)counts.set(id,(counts.get(id)||0)+1);
   for(const [id,count] of counts){
    if(count!==1)continue;
    const endpoint=byNode.get(id),ids=[...new Set(endpoint.dofs.flatMap(d=>rowsByDof.get(d)||[]))];
    const links=ids.filter(i=>['finite-area-column-translation','finite-area-column-tangent-rotation'].includes(ci.rows[i].kind)&&
     ci.rows[i].terms.some(t=>shellNodes.has(byDof.get(t.dof)?.n.id)));
    if(!links.length)continue;
    try{
     const p=parts.find(p=>p.nodeIds.includes(id)),other=byNode.get(p.nodeIds.find(n=>n!==id));
     need(counts.size===parts.length+1&&[...counts.values()].every(v=>v===1||v===2)&&Math.abs(Math.abs(p.axes[0][2])-1)<1e-8&&
      parts.every(v=>Math.abs(Math.abs(v.axes[0][2])-1)<1e-8&&v.columnSection?.widthM===p.columnSection.widthM&&v.columnSection?.depthM===p.columnSection.depthM),'Düşey sabit kesitli kolon gerekli');
     const section=p.columnSection;need(section&&section.widthM>0&&section.depthM>0,'Kolon kesiti');
     const a=p.axes[1],b=p.axes[2],align=x=>A.slice(0,2).map(v=>Math.abs(dot(v,x)));
     const aa=align(a),bb=align(b);
     need(Math.max(...aa)>1-1e-8&&Math.max(...bb)>1-1e-8&&aa.indexOf(Math.max(...aa))!==bb.indexOf(Math.max(...bb)),'Dönük kolon kesiti kapsam dışı');
     const widths=aa[0]>aa[1]?[section.widthM,section.depthM]:[section.depthM,section.widthM];
     need(links.length===5&&links.filter(i=>ci.rows[i].kind==='finite-area-column-translation').length===3,'Beş kaynak alan bağı gerekli');
     const masters=new Set(),components=new Set(),weightMaps=[],rowColumns=[];
     for(const i of links){
      const row=ci.rows[i],col=row.terms.filter(t=>endpoint.dofs.includes(t.dof)),master=row.terms.filter(t=>!endpoint.dofs.includes(t.dof));
      need(col.length>0&&master.length>0&&master.every(t=>shellNodes.has(byDof.get(t.dof)?.n.id)),'Bağ başka elemanla ortak');
      const component=endpoint.dofs.indexOf(row.terms[0].dof);
      need(component>=0&&component<5&&!components.has(component)&&row.terms[0].coef===1&&
       (component<3)===(row.kind==='finite-area-column-translation'),'Kolon bağ bileşeni');
      components.add(component);
      const sum=master.reduce((v,t)=>v+t.coef,0);
      need(Math.abs(sum+1)<1e-8&&master.every(t=>t.coef<0&&byDof.get(t.dof).i===component),'Alan ağırlığı');
      const weights=new Map();
      for(const t of master){const node=byDof.get(t.dof).n.id;need(!weights.has(node),'Tekrarlı alan düğümü');weights.set(node,-t.coef);masters.add(node)}
      weightMaps.push(weights);rowColumns.push({component,col});

     }
     const w=weightMaps[0];
     need(weightMaps.every(a=>a.size===w.size&&[...w].every(([id,v])=>Math.abs((a.get(id)??-1)-v)<1e-9)),'Alan bağlarında farklı düğüm ağırlıkları');
     const centroid=[0,1,2].map(j=>[...w].reduce((v,[id,k])=>v+k*byNode.get(id).xyzM[j],0));
     const planeDistance=dot(sub(endpoint.xyzM,o),A[2]),projected=endpoint.xyzM.map((v,i)=>v-planeDistance*A[2][i]);
     need(norm(sub(centroid,projected))<1e-7,'Alan ağırlık merkezi kolon izdüşümünde değil');
     const offset=sub(endpoint.xyzM,centroid);
     for(const {component,col} of rowColumns){
      const actual=new Map(col.map(t=>[t.dof,t.coef]));
      need(actual.size===col.length,'Tekrarlı kolon DOF');
      for(let j=0;j<6;j++){
       let expected=j===component?1:0;
       if(component<3&&j>=3){const basis=[0,0,0];basis[j-3]=1;expected-=cross(basis,offset)[component]}
       need(Math.abs((actual.get(endpoint.dofs[j])??0)-expected)<1e-8,'Kolon rijit ofset katsayısı');
      }
     }
     const centerUV=A.slice(0,2).map(v=>dot(v,sub(projected,o)));
     candidates.push({id:element+'|'+id,element,endpoint:id,endpointM:endpoint.xyzM,projectedM:projected,centerUV,widthsM:widths,
      columnDirection:Math.sign(other.xyzM[2]-endpoint.xyzM[2]),rowIndices:links,masterNodes:[...masters].map(id=>({id,xyzM:byNode.get(id).xyzM,weight:w.get(id)})),
      scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',designAllowed:false});
    }catch(e){held.push({element,endpoint:id,reason:e.message})}
   }
  }
  return {candidates,held,designAllowed:false};
 }
 function columnPerimeterBounds(candidate,common,offsetM){
  need(candidate?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&candidate.designAllowed===false&&Number.isFinite(offsetM)&&offsetM>0&&offsetM<=5,'Açık pozitif çevre ofseti gerekli (m)');
  const [u,v]=candidate.centerUV,[w,h]=candidate.widthsM,b=[u-w/2-offsetM,u+w/2+offsetM,v-h/2-offsetM,v+h/2+offsetM];
  const tol=1e-7*Math.max(1,w,h,offsetM);
  for(const n of candidate.masterNodes){
   const [x,y]=common.axes.slice(0,2).map(a=>dot(a,sub(n.xyzM,common.originM)));
   need(x>b[0]+tol&&x<b[1]-tol&&y>b[2]+tol&&y<b[3]-tol,'Kaynak alan bağı düğümü çevre dışında veya üzerinde');
  }
  return b;
 }
 // Exact force attribution to the five original finite-area MPC rows.
 // Compare the column-end action independently, without interpreting net
 // constraint forces on shell nodes as a single column's reaction.
 function columnTransfer(r,inv,c,audit){
  need(c?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&c.designAllowed===false&&
   audit?.scope==='ORIGINAL_MPC_ROW_REACTION_DIAGNOSTIC'&&audit.designAllowed===false&&audit.rank===audit.rowCount&&
   audit.maxRelativeResidual<1e-7,'Kolon kaynak kuvvet kaydı');
  const byNode=new Map(inv.nodes.map(n=>[n.id,n])),byDof=new Map();
  for(const n of inv.nodes)n.dofs.forEach((d,i)=>byDof.set(d,{n,i}));
  const endpoint=byNode.get(c.endpoint),ids=new Set(c.rowIndices),masterIds=new Set(c.masterNodes.map(n=>n.id)),zero=()=>Array(6).fill(0);
  need(endpoint&&ids.size===5&&audit.rows.length===audit.rowCount,'Beş özgün kuvvet satırı');
  const col=zero(),shell=zero(),other=zero(),terms=new Map(),sideAbs=zero(),center=c.projectedM;
  const at=(v,node,x)=>{
   const m=cross(sub(node.xyzM,center),x.slice(0,3));
   for(let j=0;j<6;j++)v[j]+=x[j]+(j>=3?m[j-3]:0);
  };
  let count=0;
  for(const row of audit.rows){
   if(!ids.has(row.rowIndex)){
    for(const t of row.terms)if(endpoint.dofs.includes(t.dof))other[endpoint.dofs.indexOf(t.dof)]+=Math.abs(t.reaction);
    continue;
   }
   count++;need(['finite-area-column-translation','finite-area-column-tangent-rotation'].includes(row.kind),'Kolon kuvvet satırı türü');
   const rowCol=zero(),rowShell=zero();
   for(const t of row.terms){
    const d=byDof.get(t.dof);need(d&&Number.isFinite(t.reaction),'Kolon kuvvet DOF');
    const x=zero();x[d.i]=t.reaction;
    if(d.n.id===endpoint.id){col[d.i]+=t.reaction;at(rowCol,d.n,x)}
    else{
     need(masterIds.has(d.n.id),'Kolon kuvveti başka düğümde');
     if(!terms.has(d.n.id))terms.set(d.n.id,{nodeId:d.n.id,xyzM:d.n.xyzM,action:zero()});
     terms.get(d.n.id).action[d.i]+=t.reaction;at(rowShell,d.n,x);
    }
   }
   for(let j=0;j<6;j++){
    sideAbs[j]+=Math.abs(rowCol[j])+Math.abs(rowShell[j]);
    need(Math.abs(rowCol[j]+rowShell[j])<=1e-7*Math.max(1,Math.abs(rowCol[j])+Math.abs(rowShell[j])),'MPC satır fiziksel etki-tepki dengesi');
   }
  }
  need(count===5&&terms.size===masterIds.size,'Kolon kuvvet satırı/düğüm kapsamı');
  for(const t of terms.values())at(shell,byNode.get(t.nodeId),t.action);
  const colAtCenter=zero();at(colAtCenter,endpoint,col);
  const near=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=1e-7*Math.max(1,Math.abs(v),Math.abs(b[i])));
  need(near(colAtCenter,shell.map(v=>-v)),'Kolon-radye kuvvet/moment etki-tepki');
  const adjacent=inv.parts.filter(p=>p.nodeIds.includes(endpoint.id));
  need(adjacent.length===1&&adjacent[0].kind==='frame'&&adjacent[0].element===c.element,'Kolon uç düğümünde başka eleman');
  const p=adjacent[0],fr=r.frames.find(x=>x.id===p.id);need(fr&&fr.element===c.element,'Kolon uç kuvveti kaydı');
  axesCheck(p.axes);const isI=p.nodeIds[0]===endpoint.id,local=(isI?fr.I:fr.J).map(v=>isI?-v:v);
  need(vector(local,6),'Kolon uç vektörü');
  const global=[0,3].flatMap(k=>[0,1,2].map(j=>p.axes.reduce((v,a,i)=>v+a[j]*local[k+i],0)));
  const n=nodeBalance(r,endpoint);
  need(near(global,n.frame)&&near(col,global)&&near(col,n.constraint),'Kolon uç kuvveti ile özgün alan bağı uyuşmuyor');
  need(['shell','point','horizontal','contact'].every(k=>n[k].every((v,i)=>Math.abs(v)<=1e-7*Math.max(1,Math.abs(global[i]))))&&
   other.every((v,i)=>v<=1e-7*Math.max(1,Math.abs(global[i]))),'Kolon ucunda başka yük, mesnet veya kısıt katkısı');
  const residual=colAtCenter.map((v,i)=>v+shell[i]);
  return {scope:'SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC',element:c.element,endpoint:c.endpoint,originM:center,
   framePartId:p.id,frameEnd:isI?'I':'J',rowIndices:c.rowIndices.slice(),columnEndAction:global,columnConstraintAction:col,
   columnAtProjection:colAtCenter,raftAction:shell,masterActions:[...terms.values()],residual,
   maxRelativeResidual:Math.max(...residual.map((v,i)=>Math.abs(v)/Math.max(1,sideAbs[i]))),
   designAllowed:false,physicalJointCapacityVerified:false,punchingTransferAllowed:false};
 }
 // Independent exact integration of a rectangular column footprint
 // against shell P1 shape functions. Compare the original MPC weights
 // and actions; never replace them or infer local bearing capacity.
 function columnFootprintAudit(candidate,transfer,common,parts,byNode){
  need(candidate?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&candidate.designAllowed===false&&
   transfer?.scope==='SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC'&&transfer.designAllowed===false&&
   candidate.element===transfer.element&&candidate.endpoint===transfer.endpoint&&
   vector(candidate.projectedM,3)&&samePoint(candidate.projectedM,transfer.originM)&&vector(candidate.centerUV,2)&&
   vector(candidate.widthsM,2)&&candidate.widthsM.every(v=>v>0)&&vector(transfer.raftAction,6)&&
   common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000&&Array.isArray(candidate.masterNodes)&&
   Array.isArray(transfer.masterActions),'Kolon ayak izi kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3)&&Math.abs(Math.abs(A[2][2])-1)<1e-8,'Yatay kolon ayak izi');
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),xyz=p=>o.map((v,i)=>v+p[0]*A[0][i]+p[1]*A[1][i]),
   [u,v]=candidate.centerUV,[w,h]=candidate.widthsM,b=[u-w/2,u+w/2,v-h/2,v+h/2],expectedArea=w*h,
   weights=new Map(),source=new Map(),actions=new Map(),ids=new Set(),triKeys=new Set();
  need(Number.isFinite(expectedArea)&&expectedArea>1e-12&&samePoint(xyz([u,v]),candidate.projectedM),'Ayak izi merkezi/alanı');
  for(const n of candidate.masterNodes){
   need(typeof n.id==='string'&&!source.has(n.id)&&Number.isFinite(n.weight)&&n.weight>0&&
    vector(n.xyzM,3)&&samePoint(n.xyzM,byNode.get(n.id)?.xyzM),'Ayak izi özgün ağırlık aidiyeti');
   source.set(n.id,n.weight);
  }
  for(const t of transfer.masterActions){
   need(source.has(t.nodeId)&&!actions.has(t.nodeId)&&vector(t.xyzM,3)&&samePoint(t.xyzM,byNode.get(t.nodeId)?.xyzM)&&
    vector(t.action,6),'Ayak izi özgün düğüm kuvveti');actions.set(t.nodeId,t.action);
  }
  need(source.size>0&&source.size===actions.size&&Math.abs([...source.values()].reduce((s,v)=>s+v,0)-1)<1e-8,'Ayak izi özgün düğüm kapsamı');
  function clip(poly,value){
   const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],a=value(p),b=value(q);
    if(a>=0)out.push(p);if((a>=0)!==(b>=0)){const t=a/(a-b);out.push(p.map((v,j)=>v+t*(q[j]-v)))}
   }return out;
  }
  let area=0,first=[0,0],intersected=0;
  for(const p of parts){
   need(typeof p.id==='string'&&!ids.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Ayak izi üçgen kimliği');
   ids.add(p.id);const key=JSON.stringify(p.nodeIds.slice().sort());need(!triKeys.has(key),'Tekrarlı ayak izi üçgeni');triKeys.add(key);
   const coords=p.nodeIds.map(id=>byNode.get(id)?.xyzM);
   need(coords.every(x=>vector(x,3)&&Math.abs(dot(sub(x,o),A[2]))<1e-7),'Ayak izi üçgen düzlemi');
   let poly=coords.map((x,i)=>[...uv(x),...Array.from({length:3},(_,j)=>i===j?1:0)]);
   const det=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   need(det(...poly)>2e-12,'Ayak izi üçgen yönü/alanı');
   for(const f of [x=>x[0]-b[0],x=>b[1]-x[0],x=>x[1]-b[2],x=>b[3]-x[1]])poly=clip(poly,f);
   let localArea=0;
   for(let i=1;i+1<poly.length;i++){
    const t=[poly[0],poly[i],poly[i+1]],ar=Math.abs(det(...t))/2;if(ar<=0)continue;
    area+=ar;localArea+=ar;
    for(let j=0;j<2;j++)first[j]+=ar*t.reduce((s,x)=>s+x[j]/3,0);
    for(let j=0;j<3;j++){const id=p.nodeIds[j],z=ar*t.reduce((s,x)=>s+x[j+2]/3,0);weights.set(id,(weights.get(id)||0)+z)}
   }
   if(localArea>1e-14*expectedArea)intersected++;
  }
  need(Math.abs(area-expectedArea)<=1e-7*expectedArea&&area>0,'Kolon ayak izi radye dışında veya ağ örtüşmesi');
  const center=first.map(x=>x/area);
  need(norm(sub(center,[u,v]))<=1e-7*Math.max(1,w,h),'Ayak izi ağırlık merkezi');
  const zero=()=>Array(6).fill(0),sum=(out,pos,f)=>{
   const m=cross(sub(pos,candidate.projectedM),f.slice(0,3));
   for(let j=0;j<6;j++)out[j]+=f[j]+(j>=3?m[j-3]:0)
  };
  const actual=zero(),uniform=zero(),rows=[];let sumWeight=0,sourceWeightL1=0,maxWeightDifference=0,maxSourceActionRelative=0;
  // Uniform generalized action density retains total force and moment
  // about the footprint centroid, but is not a local stress solution.
  for(const id of new Set([...source.keys(),...weights.keys()])){
   const pos=byNode.get(id)?.xyzM;need(vector(pos,3),'Ayak izi düğümü');
   const sw=source.get(id)||0,ew=(weights.get(id)||0)/area;
   need(Number.isFinite(ew)&&ew>=-1e-12,'Ayak izi integral ağırlığı');
   sumWeight+=ew;const a=actions.get(id)||zero(),pred=transfer.raftAction.map(x=>x*ew),fromSource=transfer.raftAction.map(x=>x*sw);
   sum(actual,pos,a);sum(uniform,pos,pred);
   sourceWeightL1+=Math.abs(sw-ew);maxWeightDifference=Math.max(maxWeightDifference,Math.abs(sw-ew));
   for(let j=0;j<6;j++)maxSourceActionRelative=Math.max(maxSourceActionRelative,Math.abs(a[j]-fromSource[j])/Math.max(1,Math.abs(a[j]),Math.abs(fromSource[j])));
   rows.push({nodeId:id,sourceWeight:sw,integratedWeight:ew,sourceAction:a,uniformAction:pred});
  }
  const rel=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])/Math.max(1,Math.abs(v),Math.abs(b[i]))));
  const sourceResultantError=rel(actual,transfer.raftAction),uniformResultantError=rel(uniform,transfer.raftAction);
  need(Math.abs(sumWeight-1)<1e-8&&sourceResultantError<1e-7&&uniformResultantError<1e-7&&
   [sourceWeightL1,maxWeightDifference,maxSourceActionRelative].every(Number.isFinite),'Ayak izi kuvvet/moment veya ağırlık toplamı');
  return {scope:'COLUMN_RECTANGULAR_FOOTPRINT_WEIGHT_DIAGNOSTIC',element:candidate.element,originM:candidate.projectedM,boundsM:b,
   areaM2:area,intersectedTriangles:intersected,nodeCount:rows.length,sourceNodeCount:source.size,
   integratedNodeCount:rows.filter(x=>x.integratedWeight>1e-12).length,sourceWeightL1,maxWeightDifference,maxSourceActionRelative,
   actualResultant:actual,uniformResultant:uniform,sourceResultantError,uniformResultantError,
   sourceWeightsMatchUniformFootprint:sourceWeightL1<=1e-7,rows,designAllowed:false,physicalBearingVerified:false,
   physicalJointCapacityVerified:false,punchingTransferAllowed:false};
 }
 // Compare signed resultants at identical physical points, never at matching
 // triangle IDs. These are numerical sensitivity indicators, not design gates.
 function comparePunchingMeshes(rows,tolerances){
  need(Array.isArray(rows)&&rows.length===3&&tolerances&&
   Number.isFinite(tolerances.relative)&&tolerances.relative>0&&tolerances.relative<=.2&&
   Number.isFinite(tolerances.forceFloorKN)&&tolerances.forceFloorKN>0&&
   Number.isFinite(tolerances.momentFloorKNm)&&tolerances.momentFloorKNm>0,'Üç ağ ve açık toleranslar gerekli');
  const first=rows[0],keys=['column','cut','surface','contact','balance'];
  const equal=(a,b,n)=>vector(a,n)&&vector(b,n)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-8*Math.max(1,Math.abs(v),Math.abs(b[i])));
  for(const [i,r] of rows.entries()){
   need(r.scope==='FIXED_COLUMN_PERIMETER_MESH_SAMPLE'&&r.designAllowed===false&&
    typeof r.modelHash==='string'&&typeof r.physicalInputHash==='string'&&typeof r.raft==='string'&&typeof r.columnId==='string'&&
    r.modelHash===first.modelHash&&r.physicalInputHash===first.physicalInputHash&&r.raft===first.raft&&r.columnId===first.columnId&&
    equal(r.weights,first.weights,2)&&equal(r.widthsM,first.widthsM,2)&&equal(r.originM,first.originM,3)&&
    equal(r.normal,first.normal,3)&&equal(r.cornersGlobalM,first.cornersGlobalM,12)&&equal(r.applied,first.applied,6)&&
    Number.isFinite(r.areaM2)&&r.areaM2>0&&Math.abs(r.areaM2-first.areaM2)<=1e-8*Math.max(1,first.areaM2)&&
    Number.isFinite(r.hCm)&&r.hCm>=60&&r.hCm<=200&&Number.isSafeInteger(r.triangles)&&r.triangles>0&&
    keys.every(k=>vector(r[k],6)),'Ağlar arası fiziksel kapsam veya yük değişti');
   if(i)need(r.hCm<rows[i-1].hCm&&r.triangles>rows[i-1].triangles,'İstenen sıklaştırma gerçek radye ağında artmadı');
  }
  const pairs=[];
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],components={};
   for(const k of keys)components[k]=a[k].map((v,j)=>{
    const delta=b[k][j]-v,den=Math.max(j<3?tolerances.forceFloorKN:tolerances.momentFloorKNm,Math.abs(v),Math.abs(b[k][j]));
    return {delta,relative:Math.abs(delta)/den};
   });
   const maxRelative=Math.max(...Object.values(components).flatMap(v=>v.map(x=>x.relative)));
   pairs.push({fromHCm:a.hCm,toHCm:b.hCm,components,maxRelative,withinTolerance:maxRelative<=tolerances.relative});
  }
  let recoveryPairs=null;
  if(rows.some(r=>r.recoveredCut!==undefined)){
   need(rows.every(r=>vector(r.recoveredCut,6)&&vector(r.recoveredContact,6)),'Geri kazanılmış üç ağ kapsamı');
   recoveryPairs=rows.slice(1).map((b,i)=>{
    const a=rows[i],components={};
    for(const k of ['recoveredCut','recoveredContact'])components[k]=a[k].map((v,j)=>{
     const delta=b[k][j]-v,relative=Math.abs(delta)/Math.max(j<3?tolerances.forceFloorKN:tolerances.momentFloorKNm,Math.abs(v),Math.abs(b[k][j]));
     return {delta,relative};
    });
    return {fromHCm:a.hCm,toHCm:b.hCm,components,maxRelative:Math.max(...Object.values(components).flatMap(x=>x.map(v=>v.relative)))};
   });
  }
  return {scope:'FIXED_PHYSICAL_PERIMETER_MESH_SENSITIVITY_DIAGNOSTIC',rows,pairs,recoveryPairs,tolerances:{...tolerances},
   lastPairWithinTolerance:pairs[1].withinTolerance,allPairsWithinTolerance:pairs.every(p=>p.withinTolerance),
   designAllowed:false,meshConvergenceProven:false,physicalFreebodyVerified:false,punchingTransferAllowed:false};
 }
 function punchingMeshSample(input,hCm,raft,columnId,offsetM,g,q){
  const trial=JSON.parse(JSON.stringify(input));trial.static.h=hCm;
  const doc=solve(trial,g,q),view=inspectResult(doc,'single',raft,true);
  need(view.foundation&&view.shellCommon&&view.columnCandidates&&view.columnTransfers,'Radye kaynak kolon incelemesi yok');
  const matches=view.columnCandidates.candidates.filter(c=>c.element===columnId);
  need(matches.length===1,'Tek fiziksel kolon adayı gerekli');
  const c=matches[0],t=view.columnTransfers.results.find(t=>t.id===c.id);
  need(t,'Kolon kuvveti aidiyeti doğrulanamadı: '+(view.columnTransfers.held.find(x=>x.id===c.id)?.reason??'kayıt yok'));
  const b=columnPerimeterBounds(c,view.shellCommon,offsetM),nodes=new Map(view.nodes.map(n=>[n.id,n]));
  let footprintAudit=null,footprintBlockedReason=null;
  try{const {rows,...summary}=columnFootprintAudit(c,t,view.shellCommon,view.parts,nodes);footprintAudit=summary}catch(e){footprintBlockedReason=e.message}
  const p=shellPerimeter(view.shellCommon,view.parts,nodes,b,view.foundation),a=perimeterBalance(p,view.shellCommon,view.loadContext);
  // Shift all moment vectors to the physical column projection (same point on every mesh).
  const shift=(v,old)=>[...v.slice(0,3),...v.slice(3).map((x,i)=>x+cross(sub(old,c.projectedM),v.slice(0,3))[i])];
  const [u0,u1,v0,v1]=b,A=view.shellCommon.axes,o=view.shellCommon.originM;
  const corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>o.map((x,i)=>x+u*A[0][i]+v*A[1][i]));
  corners.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
  const pressure=recoveredRaftPressure(view.foundation,view.shellCommon,b);
  let contactFront=null,contactFrontBlockedReason=null;
  try{const {fronts,...summary}=raftContactFront(view.foundation,view.shellCommon,b);contactFront=summary}catch(e){contactFrontBlockedReason=e.message}
  const patch=recoverShellPatch(view.shellCommon,view.parts,nodes),patchCut=shellPerimeter(patch.common,view.parts,nodes,b,view.foundation);
  const patchVector=shift([...patchCut.Fglobal,...patchCut.Mglobal],patchCut.centerM);
  let localEquilibrium=null,localEquilibriumBlockedReason=null;
  try{localEquilibrium={raw:localShellBalance(view.shellCommon,view.parts,nodes,b,view.foundation),patch:localShellBalance(patch.common,view.parts,nodes,b,view.foundation)}}catch(e){localEquilibriumBlockedReason=e.message}
  let localSourceBalance=null,localSourceBlockedReason=null;
  try{localSourceBalance=localColumnLoadBalance(view.shellCommon,view.parts,nodes,view.loadContext,view.foundation,c,t,b)}catch(e){localSourceBlockedReason=e.message}
  const rawEdge=shellEdgeEquilibrium(view.shellCommon,view.parts,nodes),patchEdge=shellEdgeEquilibrium(patch.common,view.parts,nodes);
  let externalBalance=null,externalBalanceBlockedReason=null;
  try{externalBalance={raw:shellExternalBalance(view.shellCommon,view.parts,nodes,view.loadContext,rawEdge),patch:shellExternalBalance(patch.common,view.parts,nodes,view.loadContext,patchEdge)}}catch(e){externalBalanceBlockedReason=e.message}
  let affineLoadLedger=null,affineLoadBlockedReason=null;
  try{const {rows,...summary}=shellAffineLoadLedger(view.shellCommon,view.parts,nodes,view.loadContext);affineLoadLedger=summary}catch(e){affineLoadBlockedReason=e.message}
  const edgeSummary=e=>({internalCount:e.internalCount,boundaryCount:e.boundaryCount,forceJumpRmsKNm:e.forceJumpRmsKNm,
   coupleJumpRmsKNmPerM:e.coupleJumpRmsKNmPerM,relativeForceJump:e.relativeForceJump,relativeCoupleJump:e.relativeCoupleJump,
   boundaryResultant:shift(e.boundaryResultant,e.originM),internalJumpResultant:shift(e.internalJumpResultant,e.originM),
   maxElementIntegrationError:e.maxElementIntegrationError,maxIdentityError:e.maxIdentityError,designAllowed:false});
  // Do not subtract the imbalance or redistribute it into the cut.
  // The two alternative reconstructions are tested against the SAME
  // remaining interface/load terms, and each residual stays visible.
  const rawCutVector=shift(a.groups.shellCut,p.centerM),lumpedBalance=shift(a.residual,p.centerM),
   pressureDelta=shift(pressure.insideDifference,pressure.centerM);
  const reconstructedResidual=lumpedBalance.map((v,i)=>v+pressureDelta[i]+patchVector[i]-rawCutVector[i]);
  const physical=JSON.parse(JSON.stringify(trial));delete physical.static.h;
  return {scope:'FIXED_COLUMN_PERIMETER_MESH_SAMPLE',modelHash:doc.modelHash,physicalInputHash:inputHash(physical),
   raft,columnId,hCm,weights:[g,q],widthsM:c.widthsM,originM:c.projectedM,normal:A[2],cornersGlobalM:corners.flat(),
   areaM2:p.areaM2,triangles:view.parts.length,dofs:doc.meshInventory.dofCount,applied:doc.globalAudit.applied,
   column:t.raftAction,footprintAudit,footprintBlockedReason,cut:shift(a.groups.shellCut,p.centerM),surface:shift(a.groups.surface,p.centerM),
   contact:shift(a.groups.contact,p.centerM),balance:shift(a.residual,p.centerM),
   recoveredContact:shift(pressure.insideRecovered,pressure.centerM),pressureRecovery:pressure,contactFront,contactFrontBlockedReason,
   recoveredCut:patchVector,patchRecovery:{nodeCount:patch.nodeCount,maxNormalResidual:patch.maxNormalResidual,maxPatchRms:patch.maxPatchRms,designAllowed:false},
   edgeEquilibrium:{raw:edgeSummary(rawEdge),patch:edgeSummary(patchEdge),externalLoadsBalanced:false,physicalEquilibriumVerified:false},
   externalBalance,externalBalanceBlockedReason,localEquilibrium,localEquilibriumBlockedReason,localSourceBalance,localSourceBlockedReason,affineLoadLedger,affineLoadBlockedReason,reconstructedResidual,
   interiorNodeCount:a.interiorNodes.length,
   contactNodeCount:p.discreteContact.nodeCount,solverWork:doc.resourceAudit.requestedSolverWork,designAllowed:false};
 }
 function punchingConvergence(input,settings,progress=()=>{}){
  need(input?.static&&settings&&Array.isArray(settings.meshCm)&&settings.meshCm.length===3&&
   settings.meshCm.every((v,i)=>Number.isFinite(v)&&v>=60&&v<=200&&(!i||v<settings.meshCm[i-1]))&&
   typeof settings.raft==='string'&&settings.raft&&typeof settings.column==='string'&&settings.column&&
   Number.isFinite(settings.offsetM)&&settings.offsetM>0&&settings.offsetM<=5&&validWeights(settings.G,settings.Q),'Ağ deneyi girdisi');
  const before=hash(),original=inputHash(input),rows=[];let totalWork=0;
  // Only bounded summary records retained; each mesh is independently solved.
  for(const h of settings.meshCm){
   try{
    need(hash()===before&&inputHash(input)===original,'Proje/girdi değişti');
    need(totalWork<budgetLimits.requestedSolverWork,'Toplam ağ deneyi işlem bütçesi');
    progress(rows.length+1,'Ağ: '+h+' cm');
    const row=punchingMeshSample(input,h,settings.raft,settings.column,settings.offsetM,settings.G,settings.Q);
    totalWork+=row.solverWork;need(totalWork<=budgetLimits.requestedSolverWork,'Toplam ağ deneyi işlem bütçesi');
    need(hash()===before&&inputHash(input)===original,'Proje/girdi değişti');rows.push(row);
   }catch(e){return {scope:'FIXED_PHYSICAL_PERIMETER_MESH_SENSITIVITY_INCOMPLETE',rows,failedHCm:h,reason:e.message,totalWork,designAllowed:false,punchingTransferAllowed:false}}
  }
  try{return {...comparePunchingMeshes(rows,settings.tolerances),totalWork}}
  catch(e){return {scope:'FIXED_PHYSICAL_PERIMETER_MESH_SENSITIVITY_INCOMPLETE',rows,failedHCm:null,reason:e.message,totalWork,designAllowed:false,punchingTransferAllowed:false}}
 }
 // TS 500 §8.3.1 restricted conditional check. External design inputs ONLY;
 // no mesh sensitivity result, lumped reaction or experimental G/Q case
 // can supply the design demand automatically.
 function conditionalPunchingDesign(candidate,common,parts,byNode,input){
  need(candidate?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&candidate.designAllowed===false&&
   common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&Math.abs(Math.abs(common.axes[2][2])-1)<1e-8&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'İç radye kolon geometrisi gerekli');
  need(input?.scope==='EXTERNAL_UNIFORM_AXIAL_DESIGN_INPUT'&&input.confirm===true&&
   typeof input.source==='string'&&input.source.trim()&&input.source.length<=500&&
   input.axialOnly===true&&input.uniformOpposingDesignPressure===true&&input.singleCriticalSection===true&&
   input.noSeismicDesignClaim===true,'Harici eksenel tasarım yükü ve kapsam beyanı gerekli');
  const [cx,cy]=candidate.widthsM,h=parts[0].shellThicknessM,d=input.dM;
  need(vector([cx,cy,h,d,input.NkN,input.qKPa,input.fctdMPa],7)&&
   cx>=.15&&cy>=.15&&cx<=3&&cy<=3&&Math.max(cx,cy)<=3*Math.min(cx,cy)&&
   h>=.1&&h<=1.5&&d>h/2&&d<h&&input.NkN>0&&input.NkN<=100000&&
   input.qKPa>=0&&input.qKPa<=3000&&input.fctdMPa>=.1&&input.fctdMPa<=4&&
   parts.every(p=>Number.isFinite(p.shellThicknessM)&&Math.abs(p.shellThicknessM-h)<1e-9),'Kesit, faydalı yükseklik veya malzeme kapsamı');
  const [u,v]=candidate.centerUV,A=common.axes,o=common.originM;
  const uv=x=>A.slice(0,2).map(a=>dot(a,sub(x,o)));
  const bounds=[u-cx/2-d/2,u+cx/2+d/2,v-cy/2-d/2,v+cy/2+d/2];
  // Conservative restricted scope: no free edge or opening within a 5d
  // rectangular clearance envelope about the loaded footprint.
  const clearance=[u-cx/2-5*d,u+cx/2+5*d,v-cy/2-5*d,v+cy/2+5*d],edges=new Map(),tol=1e-8;
  for(const p of parts)for(const [i,j] of [[0,1],[1,2],[2,0]]){
   const ids=[p.nodeIds[i],p.nodeIds[j]].sort(),key=JSON.stringify(ids);
   if(!edges.has(key))edges.set(key,{ids,count:0});edges.get(key).count++;
  }
  function intersects(a,b){
   let lo=0,hi=1;
   for(let j=0;j<2;j++){
    const delta=b[j]-a[j],l=clearance[j*2]-tol,h=clearance[j*2+1]+tol;
    if(Math.abs(delta)<1e-14){if(a[j]<l||a[j]>h)return false;continue}
    const t=[(l-a[j])/delta,(h-a[j])/delta].sort((a,b)=>a-b);lo=Math.max(lo,t[0]);hi=Math.min(hi,t[1]);if(lo>hi)return false;
   }return true;
  }
  for(const e of edges.values()){
   need(e.count<=2,'Kabuk ağ bağlantısı');
   if(e.count===1)need(!intersects(...e.ids.map(id=>uv(byNode.get(id).xyzM))),'5d güvenli kapsam içinde serbest kenar veya boşluk; özel hesap gerekli');
  }
  // Confirm footprint center belongs to a physical triangle, rather than
  // allowing a rectangle outside a disconnected surface.
  const inside=parts.some(p=>{
   const a=p.nodeIds.map(id=>uv(byNode.get(id).xyzM)),sg=a.map((x,i)=>{const y=a[(i+1)%3];return (y[0]-x[0])*(v-x[1])-(y[1]-x[1])*(u-x[0])});
   return sg.every(x=>x>=-tol)||sg.every(x=>x<=tol);
  });
  need(inside,'Kolon izdüşümü kabuk dışında');
  const up=2*(cx+cy+2*d),area=(cx+d)*(cy+d),opposing=input.qKPa*area,Vpd=input.NkN-opposing;
  need(Vpd>=0,'Ters yönlü zımbalama bu kapsam dışında');
  const capacity=input.fctdMPa*1000*up*d,stress=Vpd/(1000*up*d),ratio=Vpd/capacity;
  need([up,area,opposing,Vpd,capacity,stress,ratio].every(Number.isFinite),'Zımbalama sayısal sınırı');
  // Cross-check the existing independent units path (mm, MPa, kN).
  const legacy=rc57ePunch({cx:cx*1000,cy:cy*1000,h:h*1000,d:d*1000,N:input.NkN,q:input.qKPa,fctd:input.fctdMPa,gamma:1,position:'inner'});
  need([[up,legacy.up/1000],[area,legacy.area],[Vpd,legacy.Vpd],[capacity,legacy.Vpr],[stress,legacy.stress]].every(([a,b])=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b))),'Bağımsız birim yolu uyuşmazlığı');
  return {scope:'TS500_CONDITIONAL_EXTERNAL_AXIAL_INTERIOR_RAFT_CHECK',column:candidate.element,source:input.source,
   hM:h,dM:d,boundsM:bounds,clearanceBoundsM:clearance,perimeterM:up,areaM2:area,opposingKN:opposing,VpdKN:Vpd,VprKN:capacity,
   stressMPa:stress,ratio,axialCapacityExceeded:ratio>1,gamma:1,
   designAllowed:false,codeCompliance:null,normativeCombinationVerified:false,seismicVerified:false,reinforcementDesignAllowed:false,punchingTransferAllowed:false};
 }
 // TS500 Eq.8.24 and Fig.8.3: external plate-face moment sums and
 // axial force difference, NOT raw frame moments or net punching shear.
 function eccentricPunchingDesign(candidate,common,parts,byNode,input){
  need(input?.scope==='EXTERNAL_TS500_ECCENTRIC_INPUT'&&input.confirm===true&&input.noSeismicDesignClaim===true&&
   input.momentConvention==='FIG_8_3_PLATE_FACE_SUM_MAGNITUDES'&&vector(input.plateMomentSumsKNm,2)&&
   input.plateMomentSumsKNm.every(v=>v>=0&&v<=1000000)&&Number.isFinite(input.axialDifferenceKN)&&input.axialDifferenceKN>0&&input.axialDifferenceKN<=100000,
   'TS500 Şekil 8.3 harici moment toplamları ve eksenel kuvvet farkı gerekli');
  // Same geometry validation and externally supplied net gravity pressure.
  const a=conditionalPunchingDesign(candidate,common,parts,byNode,{...input,scope:'EXTERNAL_UNIFORM_AXIAL_DESIGN_INPUT',axialOnly:true});
  const [bx,by]=candidate.widthsM.map(v=>v+a.dM);
  const [ex,ey]=input.plateMomentSumsKNm.map(v=>.4*v/input.axialDifferenceKN);
  const gamma=1/(1+1.5*(ex+ey)/Math.sqrt(bx*by)),Vpr=a.VprKN*gamma;
  need(Number.isFinite(gamma)&&gamma>=.01&&gamma<=1,'Dışmerkezlik katsayısı laboratuvar sınırı');
  const legacy=rc57ePunch({cx:candidate.widthsM[0]*1000,cy:candidate.widthsM[1]*1000,h:a.hM*1000,d:a.dM*1000,N:input.NkN,q:input.qKPa,fctd:input.fctdMPa,gamma,position:'inner'});
  need(Math.abs(Vpr-legacy.Vpr)<=1e-9*Math.max(1,Vpr),'Dışmerkezli dayanım birim denetimi');
  const {axialCapacityExceeded,...base}=a;
  return {...base,scope:'TS500_CONDITIONAL_EXTERNAL_ECCENTRIC_INTERIOR_CHECK',gamma,exM:ex,eyM:ey,criticalWidthsM:[bx,by],
   axialDifferenceKN:input.axialDifferenceKN,plateMomentSumsKNm:input.plateMomentSumsKNm.slice(),VprKN:Vpr,
   ratio:a.VpdKN/Vpr,eccentricCapacityExceeded:a.VpdKN>Vpr,codeCompliance:null};
 }
 // TBDY 7.11.8-9, Eq.7.28 only: partition externally obtained
 // simultaneous design moments (D effects already included by engineer).
 // No J assumption or stress envelope until separately verified.
 function seismicMomentPartition(input){
  need(input?.scope==='EXTERNAL_TBDY7118_MOMENT_INPUT'&&input.confirm===true&&
   typeof input.source==='string'&&input.source.trim()&&input.source.length<=500&&
   input.DAlreadyIncluded===true&&input.simultaneousSignedMoments===true&&
   input.section==='INTERIOR_RECTANGULAR'&&vector(input.criticalWidthsM,2)&&input.criticalWidthsM.every(v=>v>0&&v<=5)&&
   vector(input.momentsKNm,2)&&input.momentsKNm.every(v=>Math.abs(v)<=1000000),'TBDY harici eşzamanlı moment ve D kapsamı');
  const [bx,by]=input.criticalWidthsM;
  // Moments about x vary along y, and moments about y along x.
  const gammaF=[1/(1+2/3*Math.sqrt(by/bx)),1/(1+2/3*Math.sqrt(bx/by))],gammaV=gammaF.map(v=>1-v);
  const flexure=input.momentsKNm.map((v,i)=>v*gammaF[i]),shear=input.momentsKNm.map((v,i)=>v*gammaV[i]);
  need(flexure.every((v,i)=>Math.abs(v+shear[i]-input.momentsKNm[i])<=1e-12*Math.max(1,Math.abs(input.momentsKNm[i]))),'Moment paylaşımı dengesi');
  return {scope:'TBDY7119_EXTERNAL_MOMENT_PARTITION_DIAGNOSTIC',source:input.source,order:['Mx','My'],gammaF,gammaV,flexureKNm:flexure,shearKNm:shear,
   designAllowed:false,stressDistributionVerified:false,normativeCombinationVerified:false,seismicVerified:false,punchingTransferAllowed:false};
 }
 // Interior rectangular critical perimeter, ideCAD documented J convention:
 // parallel-axis + in-plane strip polar inertia. J is NOT simply the
 // second moment of a scalar line traction; the d^3 term is retained.
 function seismicPunchingStress(input){
  need(input?.scope==='EXTERNAL_TBDY7118_STRESS_INPUT'&&input.confirm===true&&
   input.fullInteriorPerimeterVerified===true&&input.singleCriticalSection===true&&input.uniformEffectiveDepth===true&&
   input.noTorsionTransfer===true&&input.netDesignShearVerified===true&&
   input.JConvention==='RECTANGULAR_STRIP_POLAR_PLUS_SECOND_MOMENT'&&
   vector(input.columnWidthsM,2)&&input.columnWidthsM.every(v=>v>=.15&&v<=3)&&
   vector([input.hM,input.dM,input.VdKN,input.fctdMPa],4)&&input.hM>=.1&&input.hM<=1.5&&
   input.dM>input.hM/2&&input.dM<input.hM&&Math.abs(input.VdKN)<=100000&&
   input.fctdMPa>=.1&&input.fctdMPa<=4,'Harici kritik kesit, net tasarım kesmesi ve J kapsamı');
  const d=input.dM,[bx,by]=input.columnWidthsM.map(v=>v+d);
  const partition=seismicMomentPartition({...input,scope:'EXTERNAL_TBDY7118_MOMENT_INPUT',criticalWidthsM:[bx,by]});
  const up=2*(bx+by),Az=up*d;
  // Mx varies along y; My varies along x.
  const J=(b1,b2)=>2*(b1*d**3/12+b1**3*d/12)+2*b2*d*(b1/2)**2;
  const Jx=J(by,bx),Jy=J(bx,by);
  // Independent sum of individual rectangle inertias and offsets.
  const faces=[{L:bx,x:0,y:-by/2,alongX:true},{L:bx,x:0,y:by/2,alongX:true},
   {L:by,x:-bx/2,y:0,alongX:false},{L:by,x:bx/2,y:0,alongX:false}];
  const audit=[0,0];for(const f of faces){
   const own=f.L*d*(f.L*f.L+d*d)/12;
   audit[0]+=(f.alongX?0:own)+f.L*d*f.y*f.y;
   audit[1]+=(f.alongX?own:0)+f.L*d*f.x*f.x;
  }
  need([Jx,Jy].every((v,i)=>Number.isFinite(v)&&v>0&&Math.abs(v-audit[i])<1e-10*Math.max(1,v)),'J kesit özellikleri denetimi');
  const base=input.VdKN/Az,[Mx,My]=partition.shearKNm;
  // Signed vertical traction +z: Mx = integral y*tau, My = -integral x*tau.
  const tau=(x,y)=>base+Mx*y/Jx-My*x/Jy;
  const corners=[[-bx/2,-by/2],[bx/2,-by/2],[bx/2,by/2],[-bx/2,by/2]].map(([x,y])=>({xM:x,yM:y,tauKPa:tau(x,y)}));
  const values=corners.map(c=>c.tauKPa),min=Math.min(...values),max=Math.max(...values),peak=Math.max(Math.abs(min),Math.abs(max));
  // Exact scalar vertical resultant by midpoint integration over each face.
  // Polar additions are NOT represented by a scalar vertical traction alone:
  // do not claim full physical moment equilibrium from this audit.
  const integrated=faces.reduce((v,f)=>v+f.L*d*tau(f.x,f.y),0);
  need(Math.abs(integrated-input.VdKN)<=1e-9*Math.max(1,Math.abs(input.VdKN))&&
   Math.abs(peak-(Math.abs(base)+Math.abs(Mx)*by/(2*Jx)+Math.abs(My)*bx/(2*Jy)))<=1e-9*Math.max(1,peak),'Gerilme zarfı/eksenel denge');
  const ratio=peak/(1000*input.fctdMPa);
  return {scope:'TBDY7118_EXTERNAL_RECTANGULAR_PUNCHING_STRESS_DIAGNOSTIC',source:input.source,
   hM:input.hM,dM:d,criticalWidthsM:[bx,by],perimeterM:up,shearAreaM2:Az,JxM4:Jx,JyM4:Jy,partition,
   uniformStressKPa:base,corners,minStressKPa:min,maxStressKPa:max,peakAbsStressKPa:peak,
   VdKN:input.VdKN,integratedVerticalKN:integrated,fctdMPa:input.fctdMPa,ratio,concreteStressExceeded:ratio>1,
   reinforcementThicknessEligible:input.hM>=.25,reinforcementDesignAllowed:false,
   designAllowed:false,physicalMomentEquilibriumVerified:false,codeCompliance:null,
   normativeCombinationVerified:false,seismicVerified:false,punchingTransferAllowed:false};
 }
 // TBDY 7.11.10–13, conditional reinforcement quantity and declared
 // detailing checks. No automatic layout, anchorage or FEM demand transfer.
 function punchingReinforcement(input){
  need(input?.scope==='EXTERNAL_TBDY711_REINFORCEMENT_INPUT'&&input.confirm===true&&
   typeof input.source==='string'&&input.source.trim()&&input.source.length<=500&&
   input.externalDesignStressVerified===true&&input.DAlreadyIncluded===true&&
   ['distributed-ties','distributed-studs','closed-stirrup-strips','stud-rails'].includes(input.type)&&
   vector([input.hM,input.dM,input.perimeterM,input.tauPDMPa,input.fctdMPa,input.fydMPa],6)&&
   input.hM>=.1&&input.hM<=1.5&&input.dM>input.hM/2&&input.dM<input.hM&&
   input.perimeterM>0&&input.perimeterM<=30&&input.tauPDMPa>=0&&input.tauPDMPa<=100&&
   input.fctdMPa>=.1&&input.fctdMPa<=4&&input.fydMPa>0&&input.fydMPa<=600,'Harici zımbalama donatısı tasarım girdisi');
  const h=input.hM,d=input.dM,fc=input.fctdMPa,fy=input.fydMPa,tau=input.tauPDMPa,up=input.perimeterM,
   studs=input.type.includes('stud'),distributed=input.type.startsWith('distributed'),
   concrete=(studs?.75:.5)*fc,upper=(studs?1.75:1.5)*fc,
   requiredSteelMPa=Math.max(fc,tau-concrete),requiredRho=requiredSteelMPa/fy;
  const base={scope:'TBDY711_CONDITIONAL_PUNCHING_REINFORCEMENT_DIAGNOSTIC',source:input.source,type:input.type,
   equation:distributed?(studs?'7.29b':'7.29a'):(studs?'7.30b':'7.30a'),
   tauPDMPa:tau,concreteMPa:concrete,capacityLimitMPa:upper,designAllowed:false,codeCompliance:null,
   punchingTransferAllowed:false,anchorageVerified:false,physicalLayoutVerified:false};
  if(tau<=fc)return {...base,status:'CONCRETE_ONLY_STRESS_CHECK',requiredRho:0};
  if(h<.25||tau>upper)return {...base,status:h<.25?'THICKNESS_BELOW_250_MM':'CAPACITY_LIMIT_EXCEEDED',requiredRho:null};
  // Check declared arrangement dimensions, without asserting actual bar positions.
  const a=input.arrangement;
  need(a&&Number.isFinite(a.firstOffsetM)&&a.firstOffsetM>0&&
   Number.isFinite(a.radialSpacingM)&&a.radialSpacingM>0&&
   Number.isFinite(a.parallelSpacingM)&&a.parallelSpacingM>0&&
   Number.isFinite(a.extensionM)&&a.extensionM>0,'Açık donatı yerleşimi gerekli');
  const s=a.radialSpacingM,t=a.parallelSpacingM,checks={
   firstOffset:a.firstOffsetM<=d/4+1e-12,radial:s<=d/2+1e-12,
   parallel:t<=(distributed?d/2:2*d)+1e-12,
   minimumExtension:a.extensionM>=4*h-1e-12
  };
  let providedRho,requiredAreaMM2,providedAreaMM2,densityPerM2=null;
  if(distributed){
   need(Number.isFinite(a.verticalAreaPerPositionMM2)&&a.verticalAreaPerPositionMM2>0&&a.verticalAreaPerPositionMM2<=10000,'Birim konum düşey kesit alanı');
   densityPerM2=1/(s*t);checks.minimumDensity=densityPerM2>=4-1e-12;
   requiredAreaMM2=requiredRho*s*t*1e6;providedAreaMM2=a.verticalAreaPerPositionMM2;
   providedRho=providedAreaMM2/(s*t*1e6);
  }else{
   need(a.twoOrthogonalDirections===true&&Number.isFinite(a.totalVerticalAreaPerPerimeterMM2)&&a.totalVerticalAreaPerPerimeterMM2>0&&a.totalVerticalAreaPerPerimeterMM2<=1e6,'İki dik doğrultu ve çevre üzerindeki toplam A_wp gerekli');
   requiredAreaMM2=requiredRho*up*s*1e6;providedAreaMM2=a.totalVerticalAreaPerPerimeterMM2;
   providedRho=providedAreaMM2/(up*s*1e6);
  }
  const steelMPa=providedRho*fy,capacityMPa=Math.min(upper,concrete+steelMPa);
  checks.minimumSteel=steelMPa>=fc-1e-12;checks.stress=tau<=capacityMPa+1e-12;
  // Outer shear must be supplied independently at the actual termination
  // +d/2 contour, not extrapolated from the inner stress.
  const outer=input.outerCheck;
  let outerStatus='MISSING_EXTERNAL_OUTER_STRESS';
  if(outer){
   need(outer.independentDesignStressVerified===true&&outer.sameDesignCase===true&&
    typeof outer.source==='string'&&outer.source.trim()&&outer.source.length<=500&&
    Number.isFinite(outer.offsetFromColumnFaceM)&&Number.isFinite(outer.tauPDMPa)&&outer.tauPDMPa>=0,
    'Harici dış çevre gerilmesi kaydı');
   checks.outerLocation=Math.abs(outer.offsetFromColumnFaceM-(a.extensionM+d/2))<=1e-8;
   checks.outerStress=outer.tauPDMPa<=fc/2+1e-12;
   outerStatus=checks.outerLocation&&checks.outerStress?'DECLARED_OUTER_CHECK_WITHIN_LIMIT':'DECLARED_OUTER_CHECK_FAILED';
  }
  const passed=Object.values(checks).every(Boolean)&&outerStatus==='DECLARED_OUTER_CHECK_WITHIN_LIMIT';
  return {...base,status:passed?'DECLARED_NUMERICAL_CHECKS_WITHIN_LIMIT':'DETAIL_OR_OUTER_CHECK_INCOMPLETE',
   requiredSteelMPa,requiredRho,requiredAreaMM2,providedAreaMM2,providedRho,steelMPa,capacityMPa,densityPerM2,
   limits:{firstOffsetM:d/4,radialSpacingM:d/2,parallelSpacingM:distributed?d/2:2*d,extensionM:4*h,outerTauMPa:fc/2},
   outerStatus,checks,allDeclaredNumericalChecksWithinLimit:passed};
 }
 // Candidate Cartesian annulus of distributed vertical stems only.
 // Explicit external unobstructed rectangle; no physical anchorage claim.
 function distributedPunchingLayout(input){
  need(input?.scope==='EXTERNAL_DISTRIBUTED_PUNCHING_LAYOUT_INPUT'&&input.confirm===true&&
   ['distributed-ties','distributed-studs'].includes(input.type)&&
   input.geometrySourceVerified===true&&typeof input.geometrySource==='string'&&input.geometrySource.trim()&&
   vector(input.columnWidthsM,2)&&input.columnWidthsM.every(v=>v>=.15&&v<=3)&&
   vector(input.clearBoundsM,4)&&Array.isArray(input.obstacles)&&input.obstacles.length<=1000&&
   vector([input.hM,input.dM,input.extensionM,input.coverTopM,input.coverBottomM,input.minimumClearM],6)&&
   input.hM>=.25&&input.hM<=1.5&&input.dM>input.hM/2&&input.dM<input.hM&&
   input.extensionM>=4*input.hM&&input.extensionM<=8&&
   input.coverTopM>0&&input.coverBottomM>0&&input.minimumClearM>=.02&&input.minimumClearM<=.2,
   'Düzgün yayılı donatı geometrisi ve açık kaynak gerekli');
  const [cx,cy]=input.columnWidthsM,h=input.hM,d=input.dM,E=input.extensionM;
  const up=2*(cx+cy+2*d),outer=[-cx/2-E-d/2,cx/2+E+d/2,-cy/2-E-d/2,cy/2+E+d/2];
  const box=input.clearBoundsM,validBox=b=>vector(b,4)&&b[0]<b[1]&&b[2]<b[3];
  need(validBox(box)&&outer[0]>box[0]&&outer[1]<box[1]&&outer[2]>box[2]&&outer[3]<box[3],'Dış çevre belgeli engelsiz alan dışında');
  for(const ob of input.obstacles){
   need(validBox(ob.boundsM)&&typeof ob.id==='string'&&ob.id,'Engel geometrisi');
   const b=ob.boundsM;need(b[1]<outer[0]||b[0]>outer[1]||b[3]<outer[2]||b[2]>outer[3],'Dış çevre içinde engel: '+ob.id);
  }
  const diameters=input.diametersMM,spacings=input.spacingsM;
  need(Array.isArray(diameters)&&diameters.length>0&&diameters.length<=12&&diameters.every(v=>Number.isInteger(v)&&v>=8&&v<=32)&&
   new Set(diameters).size===diameters.length&&Array.isArray(spacings)&&spacings.length>0&&spacings.length<=12&&
   spacings.every(v=>Number.isFinite(v)&&v>=.05&&v<=d/2)&&new Set(spacings).size===spacings.length,'Açık çap ve aralık seçenekleri');
  const checkInput={...input,scope:'EXTERNAL_TBDY711_REINFORCEMENT_INPUT',perimeterM:up};
  // Initial check without a layout may return a blocked or concrete-only status.
  const initial=punchingReinforcement({...checkInput,arrangement:{firstOffsetM:d/8,radialSpacingM:d/2,parallelSpacingM:d/2,extensionM:E,verticalAreaPerPositionMM2:1}});
  const base={scope:'DISTRIBUTED_PUNCHING_LAYOUT_CANDIDATE',geometrySource:input.geometrySource,type:input.type,
   columnWidthsM:[cx,cy],outerBoundsM:outer,outerOffsetM:E+d/2,designAllowed:false,codeCompliance:null,
   anchorageVerified:false,physicalLayoutVerified:false,fullBarClashVerified:false,metrageIncludesHooks:false};
  if(['CONCRETE_ONLY_STRESS_CHECK','CAPACITY_LIMIT_EXCEEDED','THICKNESS_BELOW_250_MM'].includes(initial.status))return {...base,status:initial.status,positions:[]};
  let best=null,examined=0,rejected=0;
  for(const dia of diameters)for(const target of spacings){
   examined++;const radius=dia/2000,clear=dia/1000+input.minimumClearM,first=Math.min(d/(4*Math.SQRT2),target/2);
   if(first<radius||first+1e-12<clear/2){rejected++;continue}
   const n=Math.ceil((E-first)/target),step=(E-first)/n;
   if(n<1||step<clear){rejected++;continue}
   // Inside-axis coordinates cover the entire column face width;
   // exterior positions use identical offsets on both axes.
   function axis(w){
    const count=Math.max(1,Math.ceil((w+2*first)/target));
    const gap=(w+2*first)/count;
    if(gap<clear)return null;
    const mid=Array.from({length:count+1},(_,i)=>-w/2-first+i*gap);
    const ext=Array.from({length:n},(_,i)=>first+(i+1)*step);
    return {v:[...ext.slice().reverse().map(x=>-w/2-x),...mid,...ext.map(x=>w/2+x)],gap};
   }
   const X=axis(cx),Y=axis(cy);if(!X||!Y||X.v.length*Y.v.length>50000){rejected++;continue}
   const gap=Math.max(step,X.gap,Y.gap);
   if(gap>d/2+1e-12){rejected++;continue}
   const area=Math.PI*dia*dia/4,z0=-h/2+input.coverBottomM+radius,z1=h/2-input.coverTopM-radius;
   if(z1<=z0){rejected++;continue}
   const calc=punchingReinforcement({...checkInput,arrangement:{firstOffsetM:Math.SQRT2*first,radialSpacingM:gap,parallelSpacingM:gap,extensionM:E,verticalAreaPerPositionMM2:area}});
   const {checks}=calc;
   if(!checks||!['firstOffset','radial','parallel','minimumExtension','minimumDensity','minimumSteel','stress'].every(k=>checks[k])){rejected++;continue}
   const positions=[];
   for(const x of X.v)for(const y of Y.v){
    // No stems inside the column or its minimum-clearance envelope.
    const distance=Math.hypot(Math.max(0,Math.abs(x)-cx/2),Math.max(0,Math.abs(y)-cy/2));
    if(distance<radius+input.minimumClearM-1e-12)continue;
    positions.push({xM:x,yM:y,z0M:z0,z1M:z1,diameterMM:dia});
   }
   // Do not silently delete near-column grid points: this could open gaps.
   const expected=X.v.reduce((sum,x)=>sum+Y.v.filter(y=>Math.abs(x)>cx/2+1e-10||Math.abs(y)>cy/2+1e-10).length,0);
   if(positions.length!==expected||!positions.length||positions.length>12000){rejected++;continue}
   const annulusArea=(cx+2*E)*(cy+2*E)-cx*cy;
   if(positions.length/annulusArea<4){rejected++;continue}
   const lengthM=positions.length*(z1-z0),massKG=lengthM*area*0.00785;
   const result={...base,status:'GEOMETRIC_CANDIDATE_ONLY',diameterMM:dia,positions,count:positions.length,
    actualMaxSpacingM:gap,actualMinSpacingM:Math.min(step,X.gap,Y.gap),firstCornerOffsetM:Math.SQRT2*first,
    extensionM:E,annulusAreaM2:annulusArea,actualDensityPerM2:positions.length/annulusArea,
    straightStemLengthM:lengthM,straightStemMassKG:massKG,calculation:calc,
    outerStressVerified:false,requiresExternalOuterStress:!checks.outerStress,requiresAnchorageDetail:true};
   if(!best||massKG<best.straightStemMassKG-1e-9||(Math.abs(massKG-best.straightStemMassKG)<1e-9&&positions.length<best.count))best=result;
  }
  return best?{...best,examined,rejected}:{...base,status:'NO_FEASIBLE_GEOMETRIC_CANDIDATE',examined,rejected,positions:[]};
 }
 // Orthogonal cross strips/rails, with actual stems ON the d/2 critical
 // perimeter. Outside polygon is a geometric miter-offset candidate only.
 function stripPunchingLayout(input){
  need(input?.scope==='EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT'&&input.confirm===true&&
   ['closed-stirrup-strips','stud-rails'].includes(input.type)&&input.geometrySourceVerified===true&&
   typeof input.geometrySource==='string'&&input.geometrySource.trim()&&
   vector(input.columnWidthsM,2)&&input.columnWidthsM.every(v=>v>=.15&&v<=3)&&
   vector(input.clearBoundsM,4)&&Array.isArray(input.obstacles)&&input.obstacles.length<=1000&&
   vector([input.hM,input.dM,input.extensionM,input.coverTopM,input.coverBottomM,input.minimumClearM],6)&&
   input.hM>=.25&&input.hM<=1.5&&input.dM>input.hM/2&&input.dM<input.hM&&
   input.extensionM>=4*input.hM&&input.extensionM<=8&&input.coverTopM>0&&input.coverBottomM>0&&
   input.minimumClearM>=.02&&input.minimumClearM<=.2,'Şerit/ray geometrisi ve açık kaynak gerekli');
  const [cx,cy]=input.columnWidthsM,h=input.hM,d=input.dM,E=input.extensionM,up=2*(cx+cy+2*d);
  const bound=[-cx/2-E-d/2,cx/2+E+d/2,-cy/2-E-d/2,cy/2+E+d/2],box=input.clearBoundsM;
  const validBox=b=>vector(b,4)&&b[0]<b[1]&&b[2]<b[3];
  need(validBox(box)&&bound[0]>box[0]&&bound[1]<box[1]&&bound[2]>box[2]&&bound[3]<box[3],'Dış çevre belgeli engelsiz alan dışında');
  for(const ob of input.obstacles){need(validBox(ob.boundsM)&&typeof ob.id==='string'&&ob.id,'Engel geometrisi');
   const b=ob.boundsM;need(b[1]<bound[0]||b[0]>bound[1]||b[3]<bound[2]||b[2]>bound[3],'Dış çevre içinde engel: '+ob.id)}
  const ds=input.diametersMM,ss=input.spacingsM,ns=input.legsPerFace;
  need(Array.isArray(ds)&&ds.length>0&&ds.length<=12&&ds.every(v=>Number.isInteger(v)&&v>=8&&v<=32)&&
   Array.isArray(ss)&&ss.length>0&&ss.length<=12&&ss.every(v=>Number.isFinite(v)&&v>=.05&&v<=d/2)&&
   Array.isArray(ns)&&ns.length>0&&ns.length<=12&&ns.every(v=>Number.isInteger(v)&&v>=2&&v<=24&&v%2===0)&&
   [ds,ss,ns].every(a=>new Set(a).size===a.length),'Çap/aralık/çift kol seçenekleri');
  const check={...input,scope:'EXTERNAL_TBDY711_REINFORCEMENT_INPUT',perimeterM:up};
  const initial=punchingReinforcement({...check,arrangement:{firstOffsetM:d/4,radialSpacingM:d/2,parallelSpacingM:2*d,extensionM:E,twoOrthogonalDirections:true,totalVerticalAreaPerPerimeterMM2:1}});
  const base={scope:'ORTHOGONAL_PUNCHING_STRIP_LAYOUT_CANDIDATE',type:input.type,geometrySource:input.geometrySource,
   columnWidthsM:[cx,cy],outerBoundsM:bound,outerOffsetM:E+d/2,designAllowed:false,codeCompliance:null,
   anchorageVerified:false,physicalLayoutVerified:false,fullBarClashVerified:false,outerStressVerified:false,
   metrageIncludesBendsHooksHeadsOrRails:false};
  if(['CONCRETE_ONLY_STRESS_CHECK','CAPACITY_LIMIT_EXCEEDED','THICKNESS_BELOW_250_MM'].includes(initial.status))return {...base,status:initial.status,positions:[]};
  let best=null,examined=0,rejected=0;
  const ties=input.type==='closed-stirrup-strips';
  for(const dia of ds)for(const target of ss)for(const nx of ns)for(const ny of ns){
   examined++;
   const radius=dia/2000,clear=dia/1000+input.minimumClearM,first=d/4,critical=d/2;
   const n0=Math.ceil((critical-first)/target),n1=Math.ceil((E-critical)/target),
    step0=(critical-first)/n0,step1=(E-critical)/n1;
   if(first<radius+input.minimumClearM||Math.min(step0,step1)<clear){rejected++;continue}
   const offsets=[...Array.from({length:n0},(_,i)=>first+i*step0),...Array.from({length:n1+1},(_,i)=>critical+i*step1)];
   // Symmetric stems, paired at each cross-section for closed stirrup strips.
   const tang=(w,n)=>Array.from({length:n},(_,i)=>-w/2+(i+.5)*w/n);
   const X=tang(cx,nx),Y=tang(cy,ny),sx=cx/nx,sy=cy/ny,
    // Include the gap around each corner of the critical rectangular contour.
    cornerGap=d+(sx+sy)/2,parallel=Math.max(sx,sy,cornerGap),radial=Math.max(step0,step1);
   if(Math.min(sx,sy)<clear||parallel>2*d+1e-12){rejected++;continue}
   const area=Math.PI*dia*dia/4,criticalLegCount=2*(nx+ny),Awp=criticalLegCount*area,
    z0=-h/2+input.coverBottomM+radius,z1=h/2-input.coverTopM-radius;
   if(z1<=z0||offsets.length*criticalLegCount>12000){rejected++;continue}
   const calc=punchingReinforcement({...check,arrangement:{firstOffsetM:first,radialSpacingM:radial,parallelSpacingM:parallel,
    extensionM:E,twoOrthogonalDirections:true,totalVerticalAreaPerPerimeterMM2:Awp}});
   if(!calc.checks||!['firstOffset','radial','parallel','minimumExtension','minimumSteel','stress'].every(k=>calc.checks[k])){rejected++;continue}
   const positions=[],sections=[],rails=[];
   for(const side of ['X-','X+','Y-','Y+']){
    const isX=side[0]==='X',sign=side[1]==='-'?-1:1,ts=isX?Y:X,w=isX?cx:cy;
    const point=(t,o)=>isX?[sign*(w/2+o),t]:[t,sign*(w/2+o)];
    for(const [j,t] of ts.entries())rails.push({id:side+'-'+j,side,startM:point(t,first),endM:point(t,E)});
    for(const [i,o] of offsets.entries()){
     const ids=[];
     for(const [j,t] of ts.entries()){
      const [x,y]=point(t,o),id=side+'-'+i+'-'+j;
      ids.push(id);positions.push({id,side,row:i,railId:side+'-'+j,xM:x,yM:y,z0M:z0,z1M:z1,diameterMM:dia});
     }
     if(ties)for(let j=0;j<ids.length;j+=2)sections.push({side,row:i,legIds:[ids[j],ids[j+1]],nominalCenterlineWidthM:ts[j+1]-ts[j],heightM:z1-z0});
    }
   }
   // Within a face min gaps are radial/tangential; across orthogonal
   // adjacent faces nearest stems are separated by at least sqrt(2)*first.
   if(Math.min(step0,step1,sx,sy,Math.SQRT2*first)<clear){rejected++;continue}
   const onCritical=positions.filter(p=>Math.abs(Math.max(Math.abs(p.xM)-cx/2,Math.abs(p.yM)-cy/2)-critical)<1e-10);
   need(onCritical.length===criticalLegCount,'Kritik çevre gerçek kol sayısı');
   const length=positions.length*(z1-z0),mass=length*area*.00785;
   const result={...base,status:'GEOMETRIC_CANDIDATE_ONLY',diameterMM:dia,positions,sections,rails,
    criticalLegCount,criticalAreaMM2:Awp,criticalLegIds:onCritical.map(p=>p.id),rowOffsetsM:offsets,
    legsPerFace:{x:nx,y:ny},count:positions.length,actualRadialSpacingM:radial,actualParallelSpacingM:parallel,
    straightStemLengthM:length,straightStemMassKG:mass,calculation:calc,requiresExternalOuterStress:true,
    outerContourScope:'CONSERVATIVE_RECTANGULAR_ENVELOPE_ONLY_NOT_FIG716_DIAGONAL_CODE_PERIMETER'};
   if(!best||mass<best.straightStemMassKG-1e-9||(Math.abs(mass-best.straightStemMassKG)<1e-9&&positions.length<best.count))best=result;
  }
  return best?{...best,examined,rejected}:{...base,status:'NO_FEASIBLE_GEOMETRIC_CANDIDATE',examined,rejected,positions:[]};
 }
 // Figure 7.16(d)-inspired symmetric convex outer contour candidate.
 // Explicit convention: hull of stem centers, offset every face d/2
 // by intersecting its offset support lines. Not a normative perimeter claim.
 function outerPunchingContour(input){
  const layout=stripPunchingLayout(input);
  need(layout.status==='GEOMETRIC_CANDIDATE_ONLY','Geçerli şerit/ray yerleşim adayı gerekli');
  const pts=layout.positions.map(p=>[p.xM,p.yM]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),eps=1e-10;
  const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const chain=ps=>{const q=[];for(const p of ps){while(q.length>1&&turn(q.at(-2),q.at(-1),p)<=eps)q.pop();q.push(p)}return q};
  const hull=[...chain(pts).slice(0,-1),...chain(pts.slice().reverse()).slice(0,-1)];
  need(hull.length===8,'Simetrik sekiz kenarlı şerit dış sınırı gerekli');
  const rho=input.dM/2,normals=hull.map((p,i)=>{const q=hull[(i+1)%hull.length],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy);need(L>eps,'Dış kenar');return [dy/L,-dx/L]});
  const polygon=hull.map((p,i)=>{const a=normals[(i+hull.length-1)%hull.length],b=normals[i],den=1+dot(a,b);need(den>eps,'Dış çevre köşe ofseti');return p.map((v,j)=>v+rho*(a[j]+b[j])/den)});
  const supports=hull.map((p,i)=>dot(p,normals[i])+rho);
  const [x0,x1,y0,y1]=layout.outerBoundsM;
  need(polygon.every(p=>p[0]>=x0-eps&&p[0]<=x1+eps&&p[1]>=y0-eps&&p[1]<=y1+eps&&normals.every((n,i)=>dot(n,p)<=supports[i]+eps)),
   'Eğik çevre dış engel zarfı veya konvekslik');
  // Every generated stem must lie at least d/2 behind all outer supports.
  need(pts.every(p=>normals.every((n,i)=>supports[i]-dot(n,p)>=rho-eps)),'Donatı gövdeleri dış çevreye fazla yakın');
  const edges=polygon.map((p,i)=>{const q=polygon[(i+1)%polygon.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   need(L>eps&&Math.abs(dot(p,normals[i])-supports[i])<eps&&Math.abs(dot(q,normals[i])-supports[i])<eps,'Dış çevre ofset denetimi');
   return {fromM:p,toM:q,lengthM:L,normal:normals[i]}});
  const length=edges.reduce((v,e)=>v+e.lengthM,0),area=polygon.reduce((v,p,i)=>{const q=polygon[(i+1)%polygon.length];return v+(p[0]*q[1]-p[1]*q[0])/2},0);
  const hullLength=hull.reduce((v,p,i)=>v+norm(sub(hull[(i+1)%hull.length],p)),0),
   hullArea=hull.reduce((v,p,i)=>{const q=hull[(i+1)%hull.length];return v+(p[0]*q[1]-p[1]*q[0])/2},0);
  const tanHalf=normals.reduce((v,n,i)=>{const m=normals[(i+1)%normals.length];return v+Math.abs(n[0]*m[1]-n[1]*m[0])/(1+dot(n,m))},0);
  need(area>0&&Math.abs(length-(hullLength+2*rho*tanHalf))<=1e-8*Math.max(1,length)&&
   Math.abs(area-(hullArea+rho*hullLength+rho*rho*tanHalf))<=1e-8*Math.max(1,area),'Bağımsız ofset alan/çevre denetimi');
  const geometry={columnWidthsM:layout.columnWidthsM,dM:input.dM,hM:input.hM,extensionM:input.extensionM,polygon};
  return {scope:'FIG716_CONVEX_OFFSET_OUTER_CONTOUR_CANDIDATE',geometryHash:inputHash(geometry),geometry,polygon,edges,
   lengthM:length,areaM2:area,stemHullM:hull,offsetM:rho,layout,
   designAllowed:false,codePerimeterVerified:false,outerStressVerified:false};
 }
 // Equilibrated linear scalar shear on a polygonal line section. Uses
 // line inertia, not the rectangular strip-polar J model. All loads
 // must be external, signed, simultaneous, at this very contour.
 function outerPunchingStress(input,external){
  const c=outerPunchingContour(input),d=input.dM;
  need(external?.scope==='EXTERNAL_OUTER_CONTOUR_SIGNED_RESULTANTS'&&external.confirm===true&&
   external.geometryHash===c.geometryHash&&external.DAlreadyIncluded===true&&external.sameDesignCase===true&&
   external.netResultantsVerified===true&&typeof external.source==='string'&&external.source.trim()&&
   typeof external.caseId==='string'&&external.caseId.trim()&&
   external.momentConvention==='SIGNED_SHEAR_MOMENTS_AT_CONTOUR_LINE_CENTROID'&&
   vector(external.resultants,3)&&external.resultants.every(v=>Math.abs(v)<=1000000),
   'Aynı dış çevre ve yük durumuna ait harici işaretli bileşkeler gerekli');
  const A=c.lengthM*d,center=[0,1].map(j=>c.edges.reduce((v,e)=>v+d*e.lengthM*(e.fromM[j]+e.toM[j])/2,0)/A);
  let Ix=0,Iy=0,Ixy=0;
  for(const e of c.edges){
   const a=sub(e.fromM,center),b=sub(e.toM,center),k=d*e.lengthM/3;
   Ix+=k*(a[1]**2+a[1]*b[1]+b[1]**2);Iy+=k*(a[0]**2+a[0]*b[0]+b[0]**2);
   Ixy+=k*(a[0]*a[1]+b[0]*b[1]+(a[0]*b[1]+b[0]*a[1])/2);
  }
  const det=Ix*Iy-Ixy**2;need(Ix>0&&Iy>0&&det>1e-12*Ix*Iy,'Dış çevre atalet matrisi');
  const [V,Mx,My]=external.resultants,ky=(Iy*Mx+Ixy*My)/det,kx=(-Ixy*Mx-Ix*My)/det;
  const tau=p=>V/A+kx*(p[0]-center[0])+ky*(p[1]-center[1]);
  // Independent two-point Gauss integration: exact for linear field
  // and moment arms; compare all signed resultants, not only V.
  const recovered=[0,0,0];
  for(const e of c.edges)for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
   const p=e.fromM.map((v,i)=>v+t*(e.toM[i]-v)),F=tau(p)*d*e.lengthM/2;
   recovered[0]+=F;recovered[1]+=(p[1]-center[1])*F;recovered[2]-=(p[0]-center[0])*F;
  }
  need(recovered.every((v,i)=>Math.abs(v-external.resultants[i])<=1e-8*Math.max(1,Math.abs(v),Math.abs(external.resultants[i]))),'Dış çevre işaretli denge');
  const vertices=c.polygon.map(p=>({pointM:p,tauKPa:tau(p)})),peak=Math.max(...vertices.map(p=>Math.abs(p.tauKPa))),limit=500*input.fctdMPa;
  return {scope:'OUTER_CONTOUR_EQUILIBRATED_LINE_STRESS_DIAGNOSTIC',geometryHash:c.geometryHash,caseId:external.caseId,
   source:external.source,perimeterM:c.lengthM,shearAreaM2:A,centroidM:center,IxM4:Ix,IyM4:Iy,IxyM4:Ixy,
   vertices,peakAbsKPa:peak,limitKPa:limit,ratio:peak/limit,withinDeclaredLineStressLimit:peak<=limit+1e-9,
   recovered,resultants:external.resultants.slice(),designAllowed:false,codePerimeterVerified:false,
   normativeStressVerified:false,physicalFEMVerified:false,punchingTransferAllowed:false};
 }
 // Standalone report, based on external design inputs only. No live
 // gravity receipt is accepted as a normative design load case.
 function punchingVisualReport(input){
  need(input?.scope==='EXTERNAL_PUNCHING_VISUAL_REPORT_INPUT'&&input.confirm===true&&
   typeof input.caseId==='string'&&input.caseId.trim()&&input.caseId.length<=80&&
   input.inner?.scope==='EXTERNAL_TBDY7118_STRESS_INPUT'&&input.inner.caseId===input.caseId&&
   input.layout&&input.layout.caseId===input.caseId&&input.layout.externalDesignStressVerified===true&&
   ['EXTERNAL_DISTRIBUTED_PUNCHING_LAYOUT_INPUT','EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT'].includes(input.layout.scope),
   'Harici eşzamanlı tasarım durumu ve yerleşim gerekli');
  const inner=seismicPunchingStress(input.inner),l=input.layout;
  const same=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
  need(vector(l.columnWidthsM,2)&&l.columnWidthsM.every((v,i)=>same(v,input.inner.columnWidthsM[i]))&&
   ['hM','dM','fctdMPa'].every(k=>same(l[k],input.inner[k]))&&same(l.tauPDMPa,inner.peakAbsStressKPa/1000)&&
   l.DAlreadyIncluded===true,'İç gerilme, kolon ve donatı girdisi aynı olmalı; MPa/kPa kontrolü');
  const strip=l.scope==='EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT';
  // Do not accept the older scalar outer check in a combined report.
  const clean={...l};delete clean.outerCheck;
  let contour=null,outer=null;
  const layout=strip?stripPunchingLayout(clean):distributedPunchingLayout(clean);
  if(strip&&layout.status==='GEOMETRIC_CANDIDATE_ONLY'){
   const c=outerPunchingContour(clean);
   contour={geometryHash:c.geometryHash,polygon:c.polygon,lengthM:c.lengthM,areaM2:c.areaM2,offsetM:c.offsetM,codePerimeterVerified:false};
   if(input.outer){
    need(input.outer.caseId===input.caseId,'Dış çevre yük durumu değişti');
    outer=outerPunchingStress(clean,input.outer);
   }
  }else need(!input.outer,'Bu yerleşim için dış eğik çevre hesabı yok');
  const {positions=[],sections=[],rails=[],...summary}=layout;
  return {scope:'EXTERNAL_PUNCHING_VISUAL_REPORT_DIAGNOSTIC',inputHash:inputHash(input),caseId:input.caseId,
   inputs:JSON.parse(JSON.stringify(input)),inner,layout:{...summary,positions,sections,rails},contour,outer,
   limits:['Harici eşzamanlı tasarım girdileri; canlı FEM yük aktarımı yok.',
    'İç çevre şerit polar J; dış çevre ayrı çizgisel gerilme adayı, normatif doğrulama yok.',
    'Düz gövde metrajı; kanca, yatay kol, başlık, ray, ankraj ve tüm çakışmalar dahil değil.',
    'Kesin betonarme tasarım, imalat ve ruhsat çıktısı değildir.'],
   designAllowed:false,codeCompliance:null,normativeCombinationVerified:false,punchingTransferAllowed:false};
 }
 // Report plot data is independent of DOM; preserve actual positions and
 // provide a stable common-scale plan and axonometric representation.
 function punchingPlotData(report){
  need(report?.scope==='EXTERNAL_PUNCHING_VISUAL_REPORT_DIAGNOSTIC'&&report.designAllowed===false,'Kilitli rapor gerekli');
  const [cx,cy]=report.inputs.inner.columnWidthsM,h=report.inner.hM,d=report.inner.dM;
  const rect=(x,y)=>[[-x/2,-y/2],[x/2,-y/2],[x/2,y/2],[-x/2,y/2]];
  const l=report.layout,stems=l.positions.map(p=>{
   need(vector([p.xM,p.yM,p.z0M,p.z1M,p.diameterMM],5)&&p.z1M>p.z0M,'Donatı çizim kaydı');
   return {id:p.id??null,a:[p.xM,p.yM,p.z0M],b:[p.xM,p.yM,p.z1M],diameterMM:p.diameterMM};
  });
  need(stems.length<=12000,'Çizim sınırı');
  return {column:rect(cx,cy),critical:rect(cx+d,cy+d),outer:report.contour?.polygon??null,
   hM:h,stems,rails:l.rails,cornerStresses:report.inner.corners,outerStresses:report.outer?.vertices??[],
   boundsM:l.outerBoundsM,designAllowed:false};
 }
 // Reconcile the actual source-column action against the clipped shell
 // free body. Do not silently equate its net constraint force with one column.
 function punchingDemandBalance(candidate,transfer,perimeter,balance,axes){
  need(candidate?.scope==='SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE'&&candidate.designAllowed===false&&
   transfer?.scope==='SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC'&&transfer.designAllowed===false&&
   transfer.element===candidate.element&&transfer.endpoint===candidate.endpoint&&samePoint(transfer.originM,candidate.projectedM)&&
   transfer.maxRelativeResidual<=1e-7&&vector(transfer.raftAction,6)&&
   perimeter?.scope==='INTERIOR_RECTANGULAR_SHELL_PERIMETER_DIAGNOSTIC'&&perimeter.designAllowed===false&&
   balance?.scope==='MIXED_CONTINUUM_DISCRETE_PERIMETER_BALANCE_DIAGNOSTIC'&&balance.designAllowed===false,
   'Özgün kolon ve çevre dengesi gerekli');
  axesCheck(axes);need(Math.abs(Math.abs(axes[2][2])-1)<1e-8,'Yatay radye gerekli');
  const interior=new Set(balance.interiorNodes),master=new Set(candidate.masterNodes.map(n=>n.id));
  need(master.size>0&&[...master].every(id=>interior.has(id))&&
   Array.isArray(transfer.masterActions)&&transfer.masterActions.length===master.size&&
   new Set(transfer.masterActions.map(t=>t.nodeId)).size===master.size&&transfer.masterActions.every(t=>master.has(t.nodeId)),
   'Kolon MPC alanı bütünüyle çevre içinde olmalı');
  const zero=()=>Array(6).fill(0),sum=(a,b)=>a.map((v,i)=>v+b[i]),
   neg=a=>a.map(v=>-v),center=candidate.projectedM,
   shift=(v,old)=>[...v.slice(0,3),...sum3(v.slice(3),cross(sub(old,center),v.slice(0,3)))],
   sum3=(a,b)=>a.map((v,i)=>v+b[i]);
  let column=zero();
  for(const t of transfer.masterActions){
   need(vector(t.xyzM,3)&&vector(t.action,6)&&samePoint(t.xyzM,candidate.masterNodes.find(n=>n.id===t.nodeId)?.xyzM),'Kolon düğümü kaynak kaydı');
   column=sum(column,shift(t.action,t.xyzM));
  }
  const near=(a,b)=>vector(a,6)&&vector(b,6)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-7*Math.max(1,Math.abs(v),Math.abs(b[i])));
  need(near(column,transfer.raftAction),'Kolon alan kuvveti toplamı');
  const groups={};
  for(const k of ['shellCut','surface','frame','point','horizontal','contact','constraint']){
   need(vector(balance.groups[k],6),'Eksik çevre katkısı: '+k);
   groups[k]=shift(balance.groups[k],perimeter.centerM);
  }
  const otherConstraint=sum(groups.constraint,neg(column));
  const applied=[column,otherConstraint,groups.surface,groups.frame,groups.point,groups.horizontal,groups.contact].reduce(sum,zero());
  const cutOpposite=neg(groups.shellCut),residual=sum(applied,groups.shellCut);
  need(near(residual,shift(balance.residual,perimeter.centerM)),'Ayrıştırılmış denge kaydı');
  const local=v=>[...axes.map(a=>dot(a,v.slice(0,3))),...axes.map(a=>dot(a,v.slice(3)))];
  const relative=residual.map((v,i)=>Math.abs(v)/Math.max(1,Math.abs(column[i])+Math.abs(otherConstraint[i])+['shellCut','surface','frame','point','horizontal','contact'].reduce((z,k)=>z+Math.abs(groups[k][i]),0)));
  return {scope:'LIVE_FEM_COLUMN_FREE_BODY_DEMAND_DIAGNOSTIC',originM:center,order:['Fx','Fy','Fz','Mx','My','Mz'],
   units:['kN','kN','kN','kNm','kNm','kNm'],columnGlobal:column,otherConstraintGlobal:otherConstraint,
   groupsGlobal:groups,appliedGlobal:applied,cutOppositeGlobal:cutOpposite,residualGlobal:residual,
   appliedLocal:local(applied),cutOppositeLocal:local(cutOpposite),maxRelativeResidual:Math.max(...relative),
   designAllowed:false,punchingTransferAllowed:false,normativeCombinationVerified:false,continuousContactVerified:false,physicalFreebodyVerified:false};
 }
 function livePunchingDemand(doc,input,caseId,raft,columnId,dM){
  need(doc?.modelHash===hash()&&doc?.inputHash===inputHash(input)&&
   typeof raft==='string'&&raft&&typeof columnId==='string'&&columnId&&typeof caseId==='string'&&caseId&&Number.isFinite(dM)&&dM>0,
   'Güncel aktif proje, girdi, durum ve kolon gerekli');
  const view=inspectResult(doc,caseId,raft,true);
  need(view.foundation&&view.shellCommon&&view.columnCandidates&&view.columnTransfers,'Radye/kolon kaynak incelemesi eksik');
  const h=view.parts[0].shellThicknessM;
  need(Number.isFinite(h)&&dM>h/2&&dM<h&&view.parts.every(p=>Math.abs(p.shellThicknessM-h)<1e-9),'Faydalı yükseklik ve sabit radye kalınlığı');
  const found=view.columnCandidates.candidates.filter(c=>c.element===columnId);
  need(found.length===1,'Tek özgün kolon adayı gerekli');
  const c=found[0],t=view.columnTransfers.results.find(t=>t.id===c.id);
  need(t,'Kolon kuvveti aidiyeti doğrulanamadı');
  const bounds=columnPerimeterBounds(c,view.shellCommon,dM/2),byNode=new Map(view.nodes.map(n=>[n.id,n])),
   p=shellPerimeter(view.shellCommon,view.parts,byNode,bounds,view.foundation),b=perimeterBalance(p,view.shellCommon,view.loadContext),
   demand=punchingDemandBalance(c,t,p,b,view.shellCommon.axes),pressure=recoveredRaftPressure(view.foundation,view.shellCommon,bounds);
  const delta=pressure.insideDifference,shifted=[...delta.slice(0,3),...delta.slice(3).map((v,i)=>v+cross(sub(pressure.centerM,c.projectedM),delta.slice(0,3))[i])];
  return {...demand,pressureRecovery:pressure,recoveredPressureResidualGlobal:demand.residualGlobal.map((v,i)=>v+shifted[i]),modelHash:doc.modelHash,inputHash:doc.inputHash,caseId,raft,columnId,weights:view.weights,
   hM:h,dM,perimeterM:p.lengthM,areaM2:p.areaM2,boundsM:bounds,contact:p.discreteContact,
   reason:'Yalnız G/Q; sürekli zemin basıncı, ağ yakınsaması ve normatif birleşim doğrulanmadı. Betonarme girdisine aktarılmaz.'};
 }
 // Piecewise-linear pressure recovery from the solved nodal contact
 // pressures. The original lumped spring model is NOT changed.
 // Area-weighted affine patch least squares at original shared nodes.
 // Recover only within ONE coplanar physical shell; never average distinct
 // owners, thicknesses or local normal conventions. Raw Gauss data unchanged.
 function recoverShellPatch(common,parts,byNode){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'Kabuk yama kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),groups=new Map(),patches=new Map(),seen=new Set();
  for(const g of common.stations){
   need(vector(g.xyzM,3)&&vector(g.values,8),'Yama Gauss kaydı');
   if(!groups.has(g.partId))groups.set(g.partId,[]);groups.get(g.partId).push(g);
  }
  const h=parts[0].shellThicknessM;
  need(Number.isFinite(h)&&h>0&&parts.every(p=>p.shellThicknessM===h),'Sabit kabuk kalınlığı gerekli');
  for(const p of parts){
   need(!seen.has(p.id)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Yama parça kimliği');seen.add(p.id);
   const pts=p.nodeIds.map(id=>byNode.get(id)?.xyzM),g=groups.get(p.id)?.slice().sort((a,b)=>a.at-b.at);
   need(pts.every(x=>vector(x,3)&&Math.abs(dot(sub(x,o),A[2]))<1e-7)&&g?.length===3&&g.every((x,i)=>x.at===i+1&&
    samePoint(x.xyzM,pts[0].map((_,j)=>pts.reduce((v,p,k)=>v+p[j]*(i===k?2/3:1/6),0)))),'Yama geometri aidiyeti');
   const ar=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])))/2;need(ar>1e-12,'Yama alanı');
   for(const id of p.nodeIds){if(!patches.has(id))patches.set(id,[]);patches.get(id).push(...g.map(x=>({uv:uv(x.xyzM),v:x.values,w:ar/3})))}
  }
  need(seen.size===groups.size&&patches.size<=10000,'Yama kapsamı');
  const values=new Map(),audit=[];let maxNormalResidual=0,maxPatchRms=0;
  for(const [id,rows] of patches){
   const center=uv(byNode.get(id).xyzM),scale=Math.max(...rows.map(r=>norm(sub(r.uv,center))));
   need(rows.length>=3&&rows.length<=3000&&scale>1e-10,'Yama örnek sayısı/ölçeği');
   const weight=rows.reduce((s,r)=>s+r.w,0),G=Array.from({length:3},()=>Array(3).fill(0)),B=Array.from({length:3},()=>Array(8).fill(0));
   const samples=rows.map(r=>({x:[1,...sub(r.uv,center).map(v=>v/scale)],v:r.v,w:r.w/weight}));
   for(const r of samples)for(let i=0;i<3;i++){
    for(let j=0;j<3;j++)G[i][j]+=r.w*r.x[i]*r.x[j];
    for(let j=0;j<8;j++)B[i][j]+=r.w*r.x[i]*r.v[j];
   }
   const aug=G.map((r,i)=>[...r,...B[i]]);let minPivot=Infinity;
   for(let k=0;k<3;k++){
    let p=k;for(let i=k+1;i<3;i++)if(Math.abs(aug[i][k])>Math.abs(aug[p][k]))p=i;
    [aug[k],aug[p]]=[aug[p],aug[k]];const d=aug[k][k];minPivot=Math.min(minPivot,Math.abs(d));
    need(Math.abs(d)>1e-10,'Tekil veya kötü koşullu kabuk yaması');
    aug[k]=aug[k].map(v=>v/d);for(let i=0;i<3;i++)if(i!==k){const q=aug[i][k];aug[i]=aug[i].map((v,j)=>v-q*aug[k][j])}
   }
   const C=aug.map(r=>r.slice(3));need(C.every(r=>vector(r,8)),'Yama sonlu katsayı');
   let normal=0,rms=0;
   for(let j=0;j<8;j++){
    const z=Math.max(1,...samples.map(r=>Math.abs(r.v[j])));
    for(let i=0;i<3;i++)normal=Math.max(normal,Math.abs(dot(G[i],C.map(r=>r[j]))-B[i][j])/z);
    rms=Math.max(rms,Math.sqrt(samples.reduce((v,r)=>v+r.w*(dot(r.x,C.map(c=>c[j]))-r.v[j])**2,0))/z);
   }
   need(normal<1e-8,'Yama normal denklem artığı');maxNormalResidual=Math.max(maxNormalResidual,normal);maxPatchRms=Math.max(maxPatchRms,rms);
   values.set(id,C[0]);audit.push({nodeId:id,incidentSamples:rows.length,minPivot,normalResidual:normal,relativeFitRms:rms});
  }
  // Reconstruct Gauss samples from shared recovered vertices. Affine
  // interpolation makes all components continuous along shared edges.
  const stations=parts.flatMap(p=>groups.get(p.id).slice().sort((a,b)=>a.at-b.at).map((st,i)=>({...st,values:Array.from({length:8},(_,j)=>p.nodeIds.reduce((v,id,k)=>v+values.get(id)[j]*(i===k?2/3:1/6),0))})));
  const recovered={...common,stations,extrema:undefined,recoveryScope:'AREA_WEIGHTED_AFFINE_NODE_PATCH',designAllowed:false};
  return {scope:'AREA_WEIGHTED_AFFINE_SHELL_PATCH_DIAGNOSTIC',common:recovered,nodeCount:values.size,
   nodes:[...values].map(([id,v])=>({id,values:v})),audit,maxNormalResidual,maxPatchRms,
   designAllowed:false,constitutiveFieldVerified:false,physicalEquilibriumVerified:false,punchingTransferAllowed:false};
 }
 // Two-sided physical edge traction audit for one coplanar shell.
 // The outward line force and couple are evaluated from BOTH original
 // triangles. A shared nodal patch removes jumps by construction, not
 // by proving equilibrium with external loading.
 function shellEdgeEquilibrium(common,parts,byNode){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'Kabuk kenar denge kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3),'Kenar başlangıcı');
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),add=(a,b)=>a.map((v,i)=>v+b[i]),
   scale=(a,k)=>a.map(v=>v*k),zero=()=>Array(6).fill(0),groups=new Map(),edges=new Map(),seen=new Set();
  for(const g of common.stations){
   need(vector(g.xyzM,3)&&vector(g.values,8),'Kenar Gauss kaydı');
   if(!groups.has(g.partId))groups.set(g.partId,[]);groups.get(g.partId).push(g);
  }
  const traction=(v,m)=>{
   const [a,b]=A.slice(0,2).map(x=>dot(x,m));
   const inplane=(x,y)=>add(scale(A[0],x),scale(A[1],y));
   return [...add(inplane(v[0]*a+v[2]*b,v[2]*a+v[1]*b),scale(A[2],v[6]*a+v[7]*b)),
    ...scale(cross(A[2],inplane(v[3]*a+v[5]*b,v[5]*a+v[4]*b)),-1)];
  };
  const atOrigin=(v,p)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(p,o),v.slice(0,3)))];
  let total=zero(),analytic=zero(),maxElementIntegrationError=0,elementArea=0;
  for(const p of parts){
   need(!seen.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Kenar parça kimliği');seen.add(p.id);
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM),st=groups.get(p.id)?.slice().sort((a,b)=>a.at-b.at);
   need(xyz.every(x=>vector(x,3)&&Math.abs(dot(sub(x,o),A[2]))<1e-7)&&st?.length===3&&st.every((g,i)=>g.at===i+1&&
    samePoint(g.xyzM,xyz[0].map((_,j)=>xyz.reduce((v,x,k)=>v+x[j]*(i===k?2/3:1/6),0)))),'Kenar üçgen/Gauss aidiyeti');
   const xy=xyz.map(uv),du=sub(xy[1],xy[0]),dv=sub(xy[2],xy[0]),det=du[0]*dv[1]-du[1]*dv[0],ar=det/2;
   need(ar>1e-12,'Kenar üçgen yönü/alanı');elementArea+=ar;
   const mean=st[0].values.map((_,j)=>st.reduce((v,g)=>v+g.values[j],0)/3),nodal=st.map(g=>g.values.map((v,j)=>2*v-mean[j]));
   let integrated=zero();
   for(const [i,j] of [[0,1],[1,2],[2,0]]){
    const tangent=sub(xyz[j],xyz[i]),L=norm(tangent);need(L>1e-10,'Kenar uzunluğu');
    const normal=scale(cross(tangent,A[2]),1/L),f0=traction(nodal[i],normal),f1=traction(nodal[j],normal);
    const ids=[p.nodeIds[i],p.nodeIds[j]],forward=ids[0]<ids[1],key=JSON.stringify(ids.slice().sort()),a=forward?xyz[i]:xyz[j],b=forward?xyz[j]:xyz[i],
     row={partId:p.id,forward,L,a,b,normal,ends:forward?[f0,f1]:[f1,f0]};
    if(!edges.has(key))edges.set(key,[]);const edge=edges.get(key);edge.push(row);need(edge.length<=2,'Çoklu kabuk kenarı');
    for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
     const pos=add(scale(xyz[i],1-t),scale(xyz[j],t)),tr=add(scale(f0,1-t),scale(f1,t));
     integrated=add(integrated,scale(atOrigin(tr,pos),L/2));
    }
   }
   // Independent divergence theorem in the common plane. For moments
   // include derivative of the moment arm as well as shell couples.
   const delta1=sub(nodal[1],nodal[0]),delta2=sub(nodal[2],nodal[0]),
    gradU=delta1.map((v,j)=>(v*dv[1]-delta2[j]*du[1])/det),
    gradV=delta1.map((v,j)=>(du[0]*delta2[j]-dv[0]*v)/det),
    div=add(traction(gradU,A[0]),traction(gradV,A[1])),
    center=xyz[0].map((_,j)=>xyz.reduce((v,x)=>v+x[j]/3,0)),
    arm=add(cross(A[0],traction(mean,A[0]).slice(0,3)),cross(A[1],traction(mean,A[1]).slice(0,3))),
    exact=scale(add(atOrigin(div,center),[0,0,0,...arm]),ar);
   for(let j=0;j<6;j++)maxElementIntegrationError=Math.max(maxElementIntegrationError,Math.abs(integrated[j]-exact[j])/Math.max(1,Math.abs(integrated[j]),Math.abs(exact[j])));
   total=add(total,integrated);analytic=add(analytic,exact);
  }
  need(seen.size===groups.size&&maxElementIntegrationError<1e-7,'Kenar ve alan integral denetimi');
  let boundary=zero(),jump=zero(),internalCount=0,boundaryCount=0,internalLengthM=0,boundaryLengthM=0,
   jumpForceSq=0,jumpCoupleSq=0,forceScaleSq=0,coupleScaleSq=0,maxForceJump=0,maxCoupleJump=0;const worst=[];
  for(const e of edges.values()){
   const a=e[0];let forceSq=0,coupleSq=0;
   if(e.length===2){const b=e[1];need(a.forward!==b.forward&&samePoint(a.a,b.a)&&samePoint(a.b,b.b)&&
     Math.abs(a.L-b.L)<1e-8&&norm(add(a.normal,b.normal))<1e-8,'Ortak kenar yönü');
    internalCount++;internalLengthM+=a.L;
   }else{boundaryCount++;boundaryLengthM+=a.L}
   for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
    const pos=add(scale(a.a,1-t),scale(a.b,t)),vals=e.map(x=>add(scale(x.ends[0],1-t),scale(x.ends[1],t))),v=vals.reduce(add,zero()),w=a.L/2;
    if(e.length===1)boundary=add(boundary,scale(atOrigin(v,pos),w));
    else{
     jump=add(jump,scale(atOrigin(v,pos),w));
     const f=norm(v.slice(0,3)),m=norm(v.slice(3));forceSq+=w*f*f;coupleSq+=w*m*m;
     forceScaleSq+=w*vals.reduce((z,x)=>z+norm(x.slice(0,3))**2,0);
     coupleScaleSq+=w*vals.reduce((z,x)=>z+norm(x.slice(3))**2,0);
    }
   }
   if(e.length===2){
    jumpForceSq+=forceSq;jumpCoupleSq+=coupleSq;
    const forceRms=Math.sqrt(forceSq/a.L),coupleRms=Math.sqrt(coupleSq/a.L);
    maxForceJump=Math.max(maxForceJump,forceRms);maxCoupleJump=Math.max(maxCoupleJump,coupleRms);
    worst.push({parts:e.map(x=>x.partId),lengthM:a.L,forceRmsKNm:forceRms,coupleRmsKNmPerM:coupleRms});
   }
  }
  const combined=add(boundary,jump),identity=total.map((v,i)=>v-combined[i]),
   maxIdentityError=Math.max(...identity.map((v,i)=>Math.abs(v)/Math.max(1,Math.abs(total[i]),Math.abs(boundary[i])+Math.abs(jump[i]))));
  need(maxIdentityError<1e-7,'İç kenar sıçraması ve dış sınır toplamı');
  return {scope:'TWO_SIDED_SHELL_EDGE_FLUX_DIAGNOSTIC',originM:o,elementCount:parts.length,elementAreaM2:elementArea,internalCount,boundaryCount,
   internalLengthM,boundaryLengthM,boundaryResultant:boundary,internalJumpResultant:jump,elementBoundarySum:total,analyticDivergenceSum:analytic,
   maxElementIntegrationError,maxIdentityError,forceJumpRmsKNm:internalLengthM?Math.sqrt(jumpForceSq/internalLengthM):0,
   coupleJumpRmsKNmPerM:internalLengthM?Math.sqrt(jumpCoupleSq/internalLengthM):0,
   relativeForceJump:Math.sqrt(jumpForceSq/Math.max(1e-24,forceScaleSq)),relativeCoupleJump:Math.sqrt(jumpCoupleSq/Math.max(1e-24,coupleScaleSq)),
   maxForceJump,maxCoupleJump,worstForceEdges:worst.slice().sort((a,b)=>b.forceRmsKNm-a.forceRmsKNm).slice(0,10),
   worstCoupleEdges:worst.slice().sort((a,b)=>b.coupleRmsKNmPerM-a.coupleRmsKNmPerM).slice(0,10),
   designAllowed:false,externalLoadsBalanced:false,physicalEquilibriumVerified:false,punchingTransferAllowed:false};
 }
 function shellExternalBalance(common,parts,byNode,ctx,edge=null){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   ctx?.scope==='SELECTED_SHELL_LOAD_CONTEXT'&&ctx.designAllowed===false&&
   vector([ctx.weights?.G,ctx.weights?.Q],2)&&Array.isArray(ctx.sharedShellNodes)&&
   ctx.sharedShellNodes.length===0&&Array.isArray(ctx.surfaceLoads)&&Array.isArray(ctx.nodalBalances)&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=12000,'Kabuk dış yük kapsamı veya ortak düğüm');
  const o=common.originM,zero=()=>Array(6).fill(0),names=['surface','frame','point','horizontal','contact','constraint'],
   groups=Object.fromEntries(names.map(k=>[k,zero()])),ids=new Set(),nodeIds=new Set(),loads=new Map(ctx.surfaceLoads.map(l=>[l.id,l]));
  need(vector(o,3)&&loads.size===ctx.surfaceLoads.length&&loads.size===parts.length,'Kabuk dış yük kimliği');
  const accumulate=(key,p,v,sign=1)=>{
   need(vector(p,3)&&vector(v,6),'Kabuk dış yük vektörü');
   const m=cross(sub(p,o),v.slice(0,3));
   for(let i=0;i<6;i++)groups[key][i]+=sign*(v[i]+(i>=3?m[i-3]:0));
  };
  let area=0;
  for(const p of parts){
   const l=loads.get(p.id);
   need(!ids.has(p.id)&&l&&vector(l.qG,3)&&vector(l.qQ,3)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3,'Kabuk dış yük parçası');
   ids.add(p.id);p.nodeIds.forEach(id=>nodeIds.add(id));
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM);
   need(xyz.every(v=>vector(v,3)),'Kabuk dış yük geometrisi');
   const a=norm(cross(sub(xyz[1],xyz[0]),sub(xyz[2],xyz[0])))/2;
   need(a>1e-12,'Kabuk dış yük alanı');area+=a;
   const center=xyz[0].map((_,j)=>xyz.reduce((v,p)=>v+p[j]/3,0));
   accumulate('surface',center,[...l.qG.map((v,j)=>a*(ctx.weights.G*v+ctx.weights.Q*l.qQ[j])),0,0,0]);
  }
  const seen=new Set();
  for(const n of ctx.nodalBalances){
   need(nodeIds.has(n.nodeId)&&!seen.has(n.nodeId)&&vector(n.xyzM,3)&&samePoint(n.xyzM,byNode.get(n.nodeId).xyzM),'Kabuk dış yük düğüm aidiyeti');
   seen.add(n.nodeId);
   for(const [key,sign] of [['frame',-1],['point',1],['horizontal',-1],['contact',1],['constraint',1]])accumulate(key,n.xyzM,n[key],sign);
  }
  need(seen.size===nodeIds.size,'Kabuk dış yük düğüm kapsamı');
  const e=edge??shellEdgeEquilibrium(common,parts,byNode);
  need(e?.scope==='TWO_SIDED_SHELL_EDGE_FLUX_DIAGNOSTIC'&&e.designAllowed===false&&vector(e.originM,3)&&samePoint(e.originM,o)&&
   e.elementCount===parts.length&&Math.abs(e.elementAreaM2-area)<=1e-8*Math.max(1,area)&&
   vector(e.boundaryResultant,6)&&vector(e.internalJumpResultant,6)&&vector(e.elementBoundarySum,6),'Kabuk dış kenar kaydı');
  const external=zero().map((_,i)=>names.reduce((s,k)=>s+groups[k][i],0)),
   boundaryResidual=external.map((v,i)=>v+e.boundaryResultant[i]),
   elementSumResidual=external.map((v,i)=>v+e.elementBoundarySum[i]),
   relative=boundaryResidual.map((v,i)=>Math.abs(v)/Math.max(1,Math.abs(e.boundaryResultant[i])+names.reduce((s,k)=>s+Math.abs(groups[k][i]),0)));
  need([external,boundaryResidual,elementSumResidual,relative].every(v=>vector(v,6))&&
   elementSumResidual.every((v,i)=>Math.abs(v-boundaryResidual[i]-e.internalJumpResultant[i])<=1e-7*Math.max(1,Math.abs(v),Math.abs(boundaryResidual[i]),Math.abs(e.internalJumpResultant[i]))),'Kabuk dış denge bütçesi');
  return {scope:'WHOLE_SHELL_EXTERNAL_LOAD_BALANCE_DIAGNOSTIC',originM:o,areaM2:area,nodeCount:seen.size,
   groups,external,boundaryResultant:e.boundaryResultant,internalJumpResultant:e.internalJumpResultant,
   boundaryResidual,elementSumResidual,relative,maxRelativeResidual:Math.max(...relative),
   designAllowed:false,physicalEquilibriumVerified:false,edgeBoundaryConditionsVerified:false,punchingTransferAllowed:false};
 }
 // Algebraic load representation only: distribute each nodal action to
 // incident triangles by area, then invert the exact P1 consistent mass
 // matrix to retain nodal virtual work and first moments. NOT a physical
 // pressure/column footprint. A constant RT0 load loses first moments.
 function shellAffineLoadLedger(common,parts,byNode,ctx){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   ctx?.scope==='SELECTED_SHELL_LOAD_CONTEXT'&&ctx.designAllowed===false&&
   Array.isArray(ctx.sharedShellNodes)&&ctx.sharedShellNodes.length===0&&
   vector([ctx.weights?.G,ctx.weights?.Q],2)&&Array.isArray(ctx.nodalBalances)&&Array.isArray(ctx.surfaceLoads)&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=5000,'Afin yük defteri kapsamı/ortak düğüm');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3),'Afin yük başlangıcı');
  const signs={frame:-1,point:1,horizontal:-1,contact:1,constraint:1},names=['surface',...Object.keys(signs)],
   zero=()=>Array(6).fill(0),make=()=>Object.fromEntries(names.map(k=>[k,zero()])),
   byId=new Map(),areaAt=new Map(),ids=new Set(),cells=[],loads=new Map(ctx.surfaceLoads.map(l=>[l.id,l]));
  need(loads.size===ctx.surfaceLoads.length&&loads.size===parts.length,'Afin yüzey yükü kapsamı');
  for(const p of parts){
   const l=loads.get(p.id);
   need(typeof p.id==='string'&&!ids.has(p.id)&&l&&vector(l.qG,3)&&vector(l.qQ,3)&&
    Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&new Set(p.nodeIds).size===3,'Afin yük parça kimliği');
   ids.add(p.id);const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM);
   need(xyz.every(v=>vector(v,3)&&Math.abs(dot(sub(v,o),A[2]))<1e-7),'Afin yük geometrisi');
   const area=dot(cross(sub(xyz[1],xyz[0]),sub(xyz[2],xyz[0])),A[2])/2;
   need(Number.isFinite(area)&&area>1e-12,'Afin üçgen alanı/yönü');
   p.nodeIds.forEach(id=>areaAt.set(id,(areaAt.get(id)||0)+area));
   cells.push({id:p.id,nodeIds:p.nodeIds,xyz,area,load:[...l.qG.map((v,j)=>ctx.weights.G*v+ctx.weights.Q*l.qQ[j]),0,0,0]});
  }
  const original=make(),affine=make(),constant=make(),abs=make(),reassembled=new Map([...areaAt.keys()].map(id=>[id,make()]));
  const add=(out,p,v,weight=1,absolute=null)=>{
   const m=cross(sub(p,o),v.slice(0,3));
   for(let j=0;j<6;j++){const x=weight*(v[j]+(j>=3?m[j-3]:0));out[j]+=x;if(absolute)absolute[j]+=Math.abs(x)}
  };
  for(const n of ctx.nodalBalances){
   need(areaAt.has(n.nodeId)&&!byId.has(n.nodeId)&&samePoint(n.xyzM,byNode.get(n.nodeId).xyzM)&&
    Object.keys(signs).every(k=>vector(n[k],6)),'Afin düğüm yükü kimliği');
   byId.set(n.nodeId,n);
   for(const k of Object.keys(signs))add(original[k],n.xyzM,n[k],signs[k],abs[k]);
  }
  need(byId.size===areaAt.size,'Afin düğüm yükü kapsamı');
  const rows=[];let maxLocalRelative=0,negativeContactDensityCount=0,maxContactDensity=0,minContactDensity=Infinity;
  for(const c of cells){
   const center=c.xyz[0].map((_,j)=>c.xyz.reduce((s,p)=>s+p[j]/3,0)),fields={},mean={};
   add(original.surface,center,c.load,c.area,abs.surface);
   for(const k of names){
    const f=c.nodeIds.map(id=>k==='surface'?c.load.map(v=>v*c.area/3):
     byId.get(id)[k].map(v=>v*signs[k]*c.area/areaAt.get(id)));
    const sum=zero().map((_,j)=>f.reduce((s,v)=>s+v[j],0));
    const density=f.map(v=>v.map((x,j)=>(12*x-3*sum[j])/c.area));
    const avg=sum.map(v=>v/c.area);fields[k]=density;mean[k]=avg;
    // Three-point quadrature is exact for affine density times affine
    // shape functions and moment arm; no force/moment correction.
    for(let i=0;i<3;i++){
     const bary=[0,1,2].map(j=>j===i?2/3:1/6),pos=c.xyz[0].map((_,j)=>c.xyz.reduce((s,p,h)=>s+bary[h]*p[j],0)),
      val=zero().map((_,j)=>density.reduce((s,v,h)=>s+bary[h]*v[j],0));
     add(affine[k],pos,val,c.area/3);
    }
    add(constant[k],center,avg,c.area);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
     const recovered=c.area/12*(density[i][j]+density.reduce((s,v)=>s+v[j],0));
     maxLocalRelative=Math.max(maxLocalRelative,Math.abs(recovered-f[i][j])/Math.max(1,Math.abs(f[i][j]),Math.abs(recovered)));
     reassembled.get(c.nodeIds[i])[k][j]+=recovered;
    }
    if(k==='contact')for(const v of density){
     const z=dot(v.slice(0,3),A[2]);minContactDensity=Math.min(minContactDensity,z);maxContactDensity=Math.max(maxContactDensity,Math.abs(z));
     if(dot(v.slice(0,3),[0,0,1])< -1e-9)negativeContactDensityCount++;
    }
   }
   const normalMean=names.reduce((s,k)=>s+dot(mean[k].slice(0,3),A[2]),0);
   rows.push({partId:c.id,areaM2:c.area,vertexDensityBySource:fields,constantDensityBySource:mean,constantNormalLoadKNm2:normalMean});
  }
  let maxNodalRelative=0,maxResultantRelative=0;
  for(const [id,n] of byId)for(const [k,sign] of Object.entries(signs))for(let j=0;j<6;j++){
   const v=n[k][j]*sign,w=reassembled.get(id)[k][j];
   maxNodalRelative=Math.max(maxNodalRelative,Math.abs(v-w)/Math.max(1,Math.abs(v),Math.abs(w)));
  }
  for(const k of names)for(let j=0;j<6;j++)maxResultantRelative=Math.max(maxResultantRelative,
   Math.abs(affine[k][j]-original[k][j])/Math.max(1,abs[k][j],Math.abs(affine[k][j])));
  need([maxLocalRelative,maxNodalRelative,maxResultantRelative,minContactDensity,maxContactDensity].every(Number.isFinite)&&
   maxLocalRelative<1e-8&&maxNodalRelative<1e-8&&maxResultantRelative<1e-8&&
   rows.every(r=>Number.isFinite(r.constantNormalLoadKNm2)&&names.every(k=>vector(r.constantDensityBySource[k],6)&&r.vertexDensityBySource[k].every(v=>vector(v,6)))),'Afin yük sanal iş/bileşke denetimi');
  const total=v=>zero().map((_,j)=>names.reduce((s,k)=>s+v[k][j],0)),originalTotal=total(original),affineTotal=total(affine),constantTotal=total(constant);
  return {scope:'ALGEBRAIC_SHELL_AFFINE_LOAD_LEDGER',originM:o,elementCount:rows.length,nodeCount:byId.size,
   original,affine,constant,originalTotal,affineTotal,constantTotal,constantDifference:constantTotal.map((v,j)=>v-originalTotal[j]),
   maxLocalRelative,maxNodalRelative,maxResultantRelative,negativeContactDensityCount,minContactDensityNormal:minContactDensity,maxContactDensityAbsNormal:maxContactDensity,
   rows,designAllowed:false,physicalLoadDistributionVerified:false,continuousContactVerified:false,automaticFluxTransferAllowed:false,punchingTransferAllowed:false};
 }
 // Restricted RT0 transverse shear flux recovery. External distributed
 // normal loads and boundary fluxes MUST be provided explicitly; never infer
 // free-edge conditions or smear point/MPC/contact actions automatically.
 function equilibratedShearFlux(common,parts,byNode,input){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   input?.scope==='EXPLICIT_TRANSVERSE_FLUX_BOUNDARY_INPUT'&&input.confirm===true&&
   typeof input.source==='string'&&input.source.trim()&&input.source.length<=500&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=5000&&
   Array.isArray(input.loads)&&input.loads.length===parts.length&&Array.isArray(input.boundary)&&input.boundary.length<=15000,
   'Açık kaynaklı enine akı kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3),'Akı başlangıcı');
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),key=(a,b)=>JSON.stringify([a,b].sort()),
   groups=new Map(),loads=new Map(),boundary=new Map(),edges=new Map(),cells=[],seen=new Set();
  for(const l of input.loads){need(typeof l.partId==='string'&&!loads.has(l.partId)&&Number.isFinite(l.qNormalKNm2),'Akı yayılı yük kaydı');loads.set(l.partId,l.qNormalKNm2)}
  for(const b of input.boundary){need(Array.isArray(b.nodeIds)&&b.nodeIds.length===2&&b.nodeIds.every(v=>typeof v==='string')&&
   b.nodeIds[0]!==b.nodeIds[1]&&Number.isFinite(b.outwardKN),'Açık sınır akısı');const k=key(...b.nodeIds);need(!boundary.has(k),'Tekrarlı sınır akısı');boundary.set(k,b.outwardKN)}
  for(const s of common.stations){need(vector(s.xyzM,3)&&vector(s.values,8),'Akı Gauss kaydı');if(!groups.has(s.partId))groups.set(s.partId,[]);groups.get(s.partId).push(s)}
  for(const p of parts){
   need(typeof p.id==='string'&&!seen.has(p.id)&&loads.has(p.id)&&Array.isArray(p.nodeIds)&&p.nodeIds.length===3&&
    p.nodeIds.every(v=>typeof v==='string')&&new Set(p.nodeIds).size===3,'Akı üçgen kimliği');seen.add(p.id);
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM),st=groups.get(p.id)?.slice().sort((a,b)=>a.at-b.at);
   need(xyz.every(v=>vector(v,3)&&Math.abs(dot(sub(v,o),A[2]))<1e-7)&&st?.length===3&&st.every((s,i)=>s.at===i+1&&
    samePoint(s.xyzM,xyz[0].map((_,j)=>xyz.reduce((v,x,k)=>v+x[j]*(i===k?2/3:1/6),0)))),'Akı Gauss aidiyeti');
   const xy=xyz.map(uv),a=sub(xy[1],xy[0]),b=sub(xy[2],xy[0]),area=(a[0]*b[1]-a[1]*b[0])/2;
   need(Number.isFinite(area)&&area>1e-12,'Akı üçgen alanı/yönü');
   const mean=[6,7].map(j=>st.reduce((v,s)=>v+s.values[j]/3,0)),nodal=st.map(s=>mean.map((v,j)=>2*s.values[j+6]-v)),
    cell={id:p.id,xy,st,area,load:loads.get(p.id)*area,sides:[],target:0};cells.push(cell);
   for(const [i,j,k] of [[0,1,2],[1,2,0],[2,0,1]]){
    const d=sub(xy[j],xy[i]),L=norm(d),n=[d[1]/L,-d[0]/L],id=key(p.nodeIds[i],p.nodeIds[j]),
     raw=L*dot(n,nodal[i].map((v,h)=>(v+nodal[j][h])/2));
    need(L>1e-10&&Number.isFinite(raw),'Akı kenar boyu/değeri');
    const side={cell:cells.length-1,opposite:k,i,j,raw,n,forward:p.nodeIds[i]<p.nodeIds[j]};
    if(!edges.has(id))edges.set(id,{id,L,sides:[]});const edge=edges.get(id);
    need(Math.abs(edge.L-L)<=1e-8*Math.max(1,L),'Akı ortak kenar uzunluğu');edge.sides.push(side);
    need(edge.sides.length<=2,'Akı çoklu kenar');cell.sides.push({edge,side});
   }
  }
  need(groups.size===seen.size,'Akı Gauss kapsamı');
  const internal=[],adj=cells.map(()=>[]),diag=cells.map(()=>0),initial=cells.map(c=>c.load);
  let boundaryCount=0,scale=1;
  for(const e of edges.values()){
   const [a,b]=e.sides;scale+=Math.abs(a.raw)+(b?Math.abs(b.raw):0);
   if(b){need(!boundary.has(e.id)&&a.forward!==b.forward&&norm(a.n.map((v,i)=>v+b.n[i]))<1e-8,'Akı iç kenar yönü/sınır girdisi');
    e.target=(a.raw-b.raw)/2;e.flux=e.target;e.weight=e.L;internal.push(e);
    adj[a.cell].push([b.cell,e.weight]);adj[b.cell].push([a.cell,e.weight]);
    diag[a.cell]+=e.weight;diag[b.cell]+=e.weight;initial[a.cell]+=e.target;initial[b.cell]-=e.target;
   }else{need(boundary.has(e.id),'Dış kenar akısı beyan edilmedi');boundaryCount++;e.flux=e.target=boundary.get(e.id);initial[a.cell]+=e.flux;scale+=Math.abs(e.flux)}
  }
  scale+=cells.reduce((v,c)=>v+Math.abs(c.load),0);
  need(boundaryCount===boundary.size&&Number.isFinite(scale),'Akı sınır kapsamı');
  const connected=new Set([0]),stack=[0];while(stack.length){for(const [j] of adj[stack.pop()])if(!connected.has(j)){connected.add(j);stack.push(j)}}
  need(connected.size===cells.length,'Akı ağ bağlantısı');
  const compatibility=initial.reduce((v,x)=>v+x,0),tol=1e-10*Math.max(1,...initial.map(Math.abs));
  need(Math.abs(compatibility)<=Math.max(tol,1e-12*scale),'Beyan edilen dış yük ve sınır akısı uyumsuz');
  // Minimize sum((f-target)^2/L) for interior edges with exact cell
  // conservation and fixed boundary flux. Anchor the dual Laplacian at cell 0.
  const n=cells.length,lambda=Array(n).fill(0),res=initial.map((v,i)=>i===0?0:-v),
   mat=v=>v.map((x,i)=>i===0?0:adj[i].reduce((s,[j,w])=>s+w*(x-v[j]),0)),
   pre=v=>v.map((x,i)=>i===0?0:x/diag[i]);
  let z=pre(res),dir=z.slice(),rz=dot(res,z),iterations=0;
  const maxAbs=v=>v.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
  while(maxAbs(res)>tol&&iterations<Math.min(4*n,5000)){
   const k=mat(dir),den=dot(dir,k);need(Number.isFinite(den)&&den>0&&Number.isFinite(rz)&&rz>0,'Akı ikili çözüm koşulu');
   const alpha=rz/den;
   for(let i=1;i<n;i++){lambda[i]+=alpha*dir[i];res[i]-=alpha*k[i]}
   z=pre(res);const next=dot(res,z);iterations++;
   if(maxAbs(res)<=tol)break;
   need(Number.isFinite(next)&&next>0,'Akı ikili çözüm artığı');
   const beta=next/rz;dir=z.map((x,i)=>x+beta*dir[i]);rz=next;
  }
  need(maxAbs(res)<=tol,'Akı ikili çözüm yakınsamadı');
  for(const e of internal){const [a,b]=e.sides;e.flux=e.target+e.weight*(lambda[a.cell]-lambda[b.cell])}
  const rows=[],stations=[],edgeRows=[];let maxCellResidualKN=0,maxEdgeErrorKN=0,maxDivergenceErrorKNm2=0,objective=0,rawChangeSq=0,totalArea=0;
  for(const [i,c] of cells.entries()){
   const flux=c.sides.map(({edge,side})=>edge.sides[0]===side?edge.flux:-edge.flux),sum=flux.reduce((v,x)=>v+x,0),
    residual=sum+c.load,qAt=p=>[0,1].map(j=>c.sides.reduce((v,{side},k)=>v+flux[k]*(p[j]-c.xy[side.opposite][j])/(2*c.area),0));
   maxCellResidualKN=Math.max(maxCellResidualKN,Math.abs(residual));
   maxDivergenceErrorKNm2=Math.max(maxDivergenceErrorKNm2,Math.abs(residual/c.area));
   for(const [k,{edge,side}] of c.sides.entries())for(const j of [side.i,side.j]){
    maxEdgeErrorKN=Math.max(maxEdgeErrorKN,Math.abs(edge.L*dot(qAt(c.xy[j]),side.n)-flux[k]));
   }
   for(const s of c.st){const q=qAt(uv(s.xyzM));rawChangeSq+=c.area/3*((q[0]-s.values[6])**2+(q[1]-s.values[7])**2);
    stations.push({...s,values:[...s.values.slice(0,6),...q]})}
   rows.push({partId:c.id,areaM2:c.area,normalLoadKN:c.load,outwardFluxKN:flux,cellResidualKN:residual,divQKNm2:sum/c.area});totalArea+=c.area;
  }
  for(const e of edges.values()){if(e.sides.length===2)objective+=(e.flux-e.target)**2/e.L;
   edgeRows.push({nodeIds:JSON.parse(e.id),parts:e.sides.map(s=>cells[s.cell].id),outwardFromFirstKN:e.flux,targetKN:e.target,lengthM:e.L})}
  need([maxCellResidualKN,maxEdgeErrorKN,maxDivergenceErrorKNm2,objective,rawChangeSq,totalArea].every(Number.isFinite)&&
   maxCellResidualKN<=Math.max(10*tol,1e-10*scale)&&maxEdgeErrorKN<=1e-9*scale,'Akı bağımsız yerel denge/kenar kontrolü');
  return {scope:'EXPLICIT_LOAD_RT0_TRANSVERSE_FLUX_DIAGNOSTIC',originM:o,source:input.source,elementCount:n,internalCount:internal.length,boundaryCount,
   compatibilityKN:compatibility,iterations,maxCellResidualKN,maxEdgeErrorKN,maxDivergenceErrorKNm2,objectiveKN2PerM:objective,
   rawChangeRmsKNm:Math.sqrt(rawChangeSq/totalArea),rows,edges:edgeRows,
   common:{...common,stations,extrema:null,continuousFieldVerified:false,designAllowed:false},
   designAllowed:false,momentEquilibriumVerified:false,physicalBoundaryConditionsVerified:false,physicalEquilibriumVerified:false,punchingTransferAllowed:false};
 }
 function recoveredRaftPressure(foundation,common,bounds){
  need(foundation?.scope==='RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC'&&foundation.designAllowed===false&&
   common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&vector(bounds,4)&&bounds[1]>bounds[0]&&bounds[3]>bounds[2]&&
   Array.isArray(foundation.points)&&foundation.points.length<=5000&&Array.isArray(foundation.triangles)&&foundation.triangles.length<=12000,
   'Radye basınç geri kazanım kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(Math.abs(Math.abs(A[2][2])-1)<1e-8,'Yatay radye');
  const [u0,u1,v0,v1]=bounds,uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),xyz=p=>o.map((x,i)=>x+p[0]*A[0][i]+p[1]*A[1][i]),
   center=xyz([(u0+u1)/2,(v0+v1)/2]),nodes=new Map(),areas=new Map(),ids=new Set();
  for(const p of foundation.points){
   need(typeof p.id==='string'&&!nodes.has(p.id)&&vector(p.xyzM,3)&&Math.abs(dot(sub(p.xyzM,o),A[2]))<1e-7&&
    Number.isFinite(p.areaM2)&&p.areaM2>0&&Number.isFinite(p.pressureKPa)&&p.pressureKPa>=0&&Number.isFinite(p.reactionKN)&&p.reactionKN>=0&&
    Math.abs(p.pressureKPa*p.areaM2-p.reactionKN)<=1e-8*Math.max(1,p.reactionKN)&&
    (p.state==='COMPRESSION'||p.state==='OPEN')&&
    (p.state!=='OPEN'||p.pressureKPa===0),'Düğüm basınç kaydı');
   nodes.set(p.id,p);areas.set(p.id,0);
  }
  const total=[0,0,0,0,0,0],inside=total.slice(),lumped=total.slice(),insideLumped=total.slice();
  const add=(a,pt,F)=>{const m=cross(sub(pt,center),[0,0,F]);a[2]+=F;for(let j=0;j<3;j++)a[j+3]+=m[j]};
  const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
  function clip(poly,j,l,sign){const out=[];for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],ha=sign*(a[j]-l),hb=sign*(b[j]-l);
    if(ha>=0)out.push(a);if((ha>=0)!==(hb>=0)){const t=ha/(ha-hb);out.push(a.map((x,k)=>x+t*(b[k]-x)))}
   }return out}
  function integrate(poly,out){let ar=0;for(let i=1;i+1<poly.length;i++){
    const p=[poly[0],poly[i],poly[i+1]],a=area(...p);if(a<=1e-15)continue;ar+=a;
    // Degree-two quadrature: exact for affine p and its first moments.
    for(let k=0;k<3;k++){const q=[0,1,2].map(j=>p.reduce((v,x,l)=>v+x[j]*(k===l?2/3:1/6),0));add(out,xyz(q),a*q[2]/3)}
   }return ar}
  let fullArea=0,clippedArea=0;
  for(const t of foundation.triangles){
   need(typeof t.id==='string'&&!ids.has(t.id)&&Array.isArray(t.nodeIds)&&t.nodeIds.length===3&&new Set(t.nodeIds).size===3&&
    t.nodeIds.every(id=>nodes.has(id))&&t.xyzM.every((p,i)=>samePoint(p,nodes.get(t.nodeIds[i]).xyzM)),'Radye üçgen aidiyeti');
   ids.add(t.id);let poly=t.nodeIds.map(id=>[...uv(nodes.get(id).xyzM),nodes.get(id).pressureKPa]);
   const ar=area(...poly);need(ar>1e-12,'Radye üçgen alanı');
   for(const id of t.nodeIds)areas.set(id,areas.get(id)+ar/3);
   fullArea+=integrate(poly,total);
   for(const [j,l,sign] of [[0,u0,1],[0,u1,-1],[1,v0,1],[1,v1,-1]])poly=clip(poly,j,l,sign);
   clippedArea+=integrate(poly,inside);
  }
  let maxAreaError=0;
  for(const p of nodes.values()){
   const err=Math.abs(areas.get(p.id)-p.areaM2)/Math.max(1e-12,p.areaM2);
   maxAreaError=Math.max(maxAreaError,err);
   add(lumped,p.xyzM,p.reactionKN);
   const [u,v]=uv(p.xyzM);if(u>u0&&u<u1&&v>v0&&v<v1)add(insideLumped,p.xyzM,p.reactionKN);
  }
  need(maxAreaError<=1e-7&&Math.abs(total[2]-lumped[2])<=1e-7*Math.max(1,lumped[2]),'Üçgen katkı alanı / tüm radye kuvveti uyuşmuyor');
  need(Math.abs(clippedArea-(u1-u0)*(v1-v0))<=1e-7*(u1-u0)*(v1-v0),'Basınç çevresi radye dışında veya ağ örtüşmesi');
  return {scope:'PIECEWISE_LINEAR_NODAL_PRESSURE_RECOVERY_DIAGNOSTIC',boundsM:bounds.slice(),centerM:center,
   areaM2:clippedArea,fullAreaM2:fullArea,fullRecovered:total,fullLumped:lumped,insideRecovered:inside,insideLumped,
   fullDifference:total.map((v,i)=>v-lumped[i]),insideDifference:inside.map((v,i)=>v-insideLumped[i]),maxTributaryAreaError:maxAreaError,
   designAllowed:false,continuousContactVerified:false,contactBoundaryVerified:false,physicalFreebodyVerified:false};
 }
 // Geometric reconstruction from the SIGNED nodal settlement, not
 // interpolation of already-clipped nodal pressure. Only a uniform
 // Winkler modulus and complete conforming horizontal mesh are supported.
 // This is postprocessing of the discrete solution, not a new contact solve.
 function raftContactFront(foundation,common,bounds=null){
  need(foundation?.scope==='RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC'&&foundation.designAllowed===false&&
   common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   Array.isArray(foundation.points)&&foundation.points.length>=3&&foundation.points.length<=5000&&
   Array.isArray(foundation.triangles)&&foundation.triangles.length>0&&foundation.triangles.length<=12000&&
   (bounds===null||(vector(bounds,4)&&bounds[1]>bounds[0]&&bounds[3]>bounds[2])),'Temas sınırı kapsamı');
  const A=common.axes,o=common.originM;axesCheck(A);need(vector(o,3)&&Math.abs(Math.abs(A[2][2])-1)<1e-8,'Yatay radye düzlemi');
  const uv=p=>A.slice(0,2).map(a=>dot(a,sub(p,o))),xyz=p=>o.map((x,i)=>x+p[0]*A[0][i]+p[1]*A[1][i]),
   nodes=new Map(),areas=new Map(),ids=new Set(),edgeMap=new Map(),fronts=[];
  const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
  let ks=null;
  for(const p of foundation.points){
   need(typeof p.id==='string'&&!nodes.has(p.id)&&vector(p.xyzM,3)&&Math.abs(dot(sub(p.xyzM,o),A[2]))<1e-7&&
    Number.isFinite(p.downM)&&Number.isFinite(p.areaM2)&&p.areaM2>0&&Number.isFinite(p.springKNm)&&p.springKNm>0&&
    Number.isFinite(p.reactionKN)&&p.reactionKN>=0&&Number.isFinite(p.pressureKPa)&&p.pressureKPa>=0&&
    p.state===(p.downM>0?'COMPRESSION':'OPEN')&&near(p.reactionKN,p.springKNm*Math.max(0,p.downM))&&
    near(p.pressureKPa,p.reactionKN/p.areaM2),'Temas sınırı özgün yay kaydı');
   const k=p.springKNm/p.areaM2;need(Number.isFinite(k)&&k>0,'Zemin modülü');
   if(ks===null)ks=k;else need(Math.abs(k-ks)<=1e-8*Math.max(k,ks),'Değişken zemin modülü kapsam dışı');
   nodes.set(p.id,p);areas.set(p.id,0);
  }
  const zero=()=>Array(6).fill(0),newBudget=()=>({areaM2:0,compressionAreaM2:0,gapAreaM2:0,zeroAreaM2:0,pressureResultant:zero(),nodalPressureInterpolation:zero()}),
   full=newBudget(),inside=bounds===null?null:newBudget(),lumped=zero();
  const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
  const add=(out,p,F)=>{const m=cross(sub(xyz(p),o),[0,0,F]);out[2]+=F;for(let j=0;j<3;j++)out[j+3]+=m[j]};
  function clip(poly,value){
   const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ha=value(a),hb=value(b);
    if(ha>=0)out.push(a);if((ha>=0)!==(hb>=0)){const t=ha/(ha-hb);out.push(a.map((x,j)=>x+t*(b[j]-x)))}
   }return out;
  }
  function integrate(poly,out,pressure){
   let ar=0;for(let i=1;i+1<poly.length;i++){const t=[poly[0],poly[i],poly[i+1]],a=area(...t);if(a<=0)continue;ar+=a;
    if(out)for(let k=0;k<3;k++){const p=t[0].map((_,j)=>t.reduce((s,v,l)=>s+v[j]*(k===l?2/3:1/6),0));add(out,p,a*pressure(p)/3)}
   }return ar;
  }
  function budget(poly,b){
   b.areaM2+=integrate(poly,b.nodalPressureInterpolation,p=>p[3]);
   if(!poly.length)return;
   if(poly.every(p=>p[2]===0)){b.zeroAreaM2+=integrate(poly,null);return}
   b.compressionAreaM2+=integrate(clip(poly,p=>p[2]),b.pressureResultant,p=>ks*Math.max(0,p[2]));
   b.gapAreaM2+=integrate(clip(poly,p=>-p[2]),null);
  }
  let mixedTriangles=0,zeroTriangles=0,maxAreaError=0;
  const triangleKeys=new Set();
  for(const t of foundation.triangles){
   need(typeof t.id==='string'&&!ids.has(t.id)&&Array.isArray(t.nodeIds)&&t.nodeIds.length===3&&new Set(t.nodeIds).size===3&&
    t.nodeIds.every(id=>nodes.has(id))&&Array.isArray(t.xyzM)&&t.xyzM.length===3&&t.xyzM.every((p,i)=>samePoint(p,nodes.get(t.nodeIds[i]).xyzM)),'Temas üçgen aidiyeti');
   const tk=JSON.stringify(t.nodeIds.slice().sort());need(!triangleKeys.has(tk),'Tekrarlı temas üçgeni');triangleKeys.add(tk);ids.add(t.id);
   const poly=t.nodeIds.map(id=>{const p=nodes.get(id);return [...uv(p.xyzM),p.downM,p.pressureKPa]});
   const a=area(...poly);need(a>1e-12,'Temas üçgen alanı');
   for(const id of t.nodeIds)areas.set(id,areas.get(id)+a/3);
   const pos=poly.some(p=>p[2]>0),neg=poly.some(p=>p[2]<0);
   if(!pos&&!neg)zeroTriangles++;
   if(pos&&neg){
    mixedTriangles++;const hits=[];
    const put=p=>{if(!hits.some(q=>norm(sub(p.slice(0,2),q.slice(0,2)))<=1e-10))hits.push(p)};
    for(let i=0;i<3;i++){const p=poly[i],q=poly[(i+1)%3];if(p[2]===0)put(p);
     if((p[2]>0&&q[2]<0)||(p[2]<0&&q[2]>0)){const f=p[2]/(p[2]-q[2]);put(p.map((v,j)=>v+f*(q[j]-v)))}}
    need(hits.length===2,'Karışık temas sınırı kesişimi');fronts.push({partId:t.id,kind:'INTERIOR_SIGN_CHANGE',endpointsM:hits.map(xyz),lengthM:norm(sub(hits[0].slice(0,2),hits[1].slice(0,2)))});
   }
   for(let i=0;i<3;i++){const j=(i+1)%3,k=(i+2)%3,id=JSON.stringify([t.nodeIds[i],t.nodeIds[j]].sort());
    if(!edgeMap.has(id))edgeMap.set(id,[]);const e=edgeMap.get(id);e.push({partId:t.id,zero:poly[i][2]===0&&poly[j][2]===0,side:Math.sign(poly[k][2]),ends:[poly[i],poly[j]]});need(e.length<=2,'Temas çoklu kenar')}
   budget(poly,full);
   if(inside){let p=poly;const [u0,u1,v0,v1]=bounds;for(const f of [x=>x[0]-u0,x=>u1-x[0],x=>x[1]-v0,x=>v1-x[1]])p=clip(p,f);budget(p,inside)}
  }
  for(const e of edgeMap.values())if(e.length===2&&e[0].zero&&e[1].zero&&e[0].side*e[1].side===-1){
   const a=e[0].ends;fronts.push({partId:null,kind:'SHARED_ZERO_EDGE_SIGN_CHANGE',endpointsM:a.map(xyz),lengthM:norm(sub(a[0].slice(0,2),a[1].slice(0,2)))});
  }
  for(const p of nodes.values()){maxAreaError=Math.max(maxAreaError,Math.abs(areas.get(p.id)-p.areaM2)/p.areaM2);add(lumped,uv(p.xyzM),p.reactionKN)}
  for(const b of [full,...(inside?[inside]:[])]){
   need(Math.abs(b.compressionAreaM2+b.gapAreaM2+b.zeroAreaM2-b.areaM2)<=1e-8*Math.max(1,b.areaM2)&&
    vector(b.pressureResultant,6)&&vector(b.nodalPressureInterpolation,6)&&b.pressureResultant[2]>=0&&
    b.pressureResultant[2]<=b.nodalPressureInterpolation[2]+1e-8*Math.max(1,b.nodalPressureInterpolation[2]),'Temas alanı/basınç integrali');
   b.differenceFromNodalInterpolation=b.pressureResultant.map((v,i)=>v-b.nodalPressureInterpolation[i]);
  }
  need(maxAreaError<=1e-7&&near(full.nodalPressureInterpolation[2],lumped[2])&&(!inside||near(inside.areaM2,(bounds[1]-bounds[0])*(bounds[3]-bounds[2]))),'Temas ağı/çevre kapsamı');
  return {scope:'SIGNED_SETTLEMENT_CLIPPED_WINKLER_DIAGNOSTIC',originM:o,ksKNm3:ks,full,inside,lumped,
   fullDifferenceFromLumped:full.pressureResultant.map((v,i)=>v-lumped[i]),maxTributaryAreaError:maxAreaError,mixedTriangles,zeroTriangles,
   frontLengthM:fronts.reduce((s,f)=>s+f.lengthM,0),fronts,designAllowed:false,continuousContactSolved:false,physicalContactBoundaryVerified:false,punchingTransferAllowed:false};
 }
 // Exact P1 consistent unilateral Winkler element. Positive d is
 // downward settlement. U = (ks/2) integral max(d,0)^2 dA,
 // r = dU/dd, K = dr/dd. At an entirely zero element choose the zero
 // generalized derivative (not a claim of classical differentiability).
 function continuousContactTriangle(xyz,d,ks){
  need(Array.isArray(xyz)&&xyz.length===3&&xyz.every(p=>vector(p,3))&&vector(d,3)&&Number.isFinite(ks)&&ks>0,
   'Sürekli temas üçgen girdisi');
  const area=norm(cross(sub(xyz[1],xyz[0]),sub(xyz[2],xyz[0])))/2;
  need(Number.isFinite(area)&&area>1e-12&&xyz.every(p=>Math.abs(p[2]-xyz[0][2])<1e-8),'Yatay temas üçgen alanı');
  const f=Array(3).fill(0),K=Array.from({length:3},()=>Array(3).fill(0));
  let energy=0,activeArea=0;
  if(d.some(v=>v>0)){
   const poly=[];
   for(let i=0;i<3;i++){
    const j=(i+1)%3,a=Array.from({length:3},(_,k)=>k===i?1:0),b=Array.from({length:3},(_,k)=>k===j?1:0);
    if(d[i]>=0)poly.push(a);
    if((d[i]>=0)!==(d[j]>=0)){const t=d[i]/(d[i]-d[j]);poly.push(a.map((v,k)=>v+t*(b[k]-v)))}
   }
   const point=b=>xyz[0].map((_,j)=>xyz.reduce((s,p,i)=>s+b[i]*p[j],0));
   for(let i=1;i+1<poly.length;i++){
    const tri=[poly[0],poly[i],poly[i+1]],p=tri.map(point),ar=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])))/2;
    if(ar<=0)continue;activeArea+=ar;
    for(let q=0;q<3;q++){
     const N=tri[0].map((_,j)=>tri.reduce((s,b,k)=>s+b[j]*(k===q?2/3:1/6),0)),
      w=ar/3*ks,z=Math.max(0,dot(N,d));
     energy+=w*z*z/2;
     for(let j=0;j<3;j++){f[j]+=w*N[j]*z;for(let k=0;k<3;k++)K[j][k]+=w*N[j]*N[k]}
    }
   }
  }
  const product=K.map(row=>dot(row,d)),scale=Math.max(1,...f.map(Math.abs)),err=Math.max(...f.map((v,i)=>Math.abs(v-product[i])))/scale;
  need(vector(f,3)&&K.every(row=>vector(row,3))&&Number.isFinite(energy)&&activeArea<=area*(1+1e-8)&&err<1e-8&&
   Math.abs(dot(d,f)-2*energy)<=1e-8*Math.max(1,energy),'Sürekli temas enerji/teğet özdeşliği');
  return {areaM2:area,compressionAreaM2:activeArea,reactionKN:f,tangentKNm:K,energyKNm:energy,identityError:err,
   zeroDerivativeChoice:d.every(v=>v===0),designAllowed:false};
 }
 // Build the consistent global vertical reaction and sparse upper tangent
 // at the existing discrete solution. No mutation or correction of it.
 function continuousRaftContactOperator(foundation,common){
  const front=raftContactFront(foundation,common),ks=front.ksKNm3,o=front.originM,
   nodes=new Map(foundation.points.map(p=>[p.id,p])),r=new Map(),K=new Map(),dofs=new Set(),lumped=new Map(),rows=[];
  for(const p of foundation.points){
   need(Number.isSafeInteger(p.dof)&&p.dof>0&&!dofs.has(p.dof),'Sürekli temas DOF kimliği');
   dofs.add(p.dof);r.set(p.dof,0);lumped.set(p.dof,p.reactionKN);
  }
  let energy=0,area=0,activeArea=0,maxElementIdentity=0;
  for(const t of foundation.triangles){
   const p=t.nodeIds.map(id=>nodes.get(id)),v=continuousContactTriangle(p.map(x=>x.xyzM),p.map(x=>x.downM),ks);
   energy+=v.energyKNm;area+=v.areaM2;activeArea+=v.compressionAreaM2;maxElementIdentity=Math.max(maxElementIdentity,v.identityError);
   for(let i=0;i<3;i++){
    const a=p[i].dof;r.set(a,r.get(a)+v.reactionKN[i]);
    for(let j=i;j<3;j++){const b=p[j].dof,key=[Math.min(a,b),Math.max(a,b)].join(':');
     K.set(key,(K.get(key)||0)+v.tangentKNm[i][j])}
   }
  }
  const upper=[...K].map(([k,value])=>({dofs:k.split(':').map(Number),value})),product=new Map([...dofs].map(d=>[d,0])),
   settlement=new Map(foundation.points.map(p=>[p.dof,p.downM]));
  for(const {dofs:[a,b],value} of upper){product.set(a,product.get(a)+value*settlement.get(b));if(a!==b)product.set(b,product.get(b)+value*settlement.get(a))}
  const resultant=Array(6).fill(0),difference=Array(6).fill(0);
  let maxGlobalIdentity=0,maxNodalDifference=0,work=0;
  for(const p of foundation.points){
   const f=r.get(p.dof),delta=f-lumped.get(p.dof),m=cross(sub(p.xyzM,o),[0,0,f]),dm=cross(sub(p.xyzM,o),[0,0,delta]);
   resultant[2]+=f;difference[2]+=delta;for(let j=0;j<3;j++){resultant[j+3]+=m[j];difference[j+3]+=dm[j]}
   maxGlobalIdentity=Math.max(maxGlobalIdentity,Math.abs(f-product.get(p.dof))/Math.max(1,Math.abs(f),Math.abs(product.get(p.dof))));
   maxNodalDifference=Math.max(maxNodalDifference,Math.abs(delta));work+=f*p.downM;
   rows.push({nodeId:p.id,dof:p.dof,reactionKN:f,lumpedKN:lumped.get(p.dof),differenceKN:delta});
  }
  const near=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b));
  need(near(area,front.full.areaM2)&&near(activeArea,front.full.compressionAreaM2)&&near(work,2*energy)&&maxGlobalIdentity<1e-7&&
   resultant.every((v,i)=>near(v,front.full.pressureResultant[i]))&&difference.every((v,i)=>near(v,front.fullDifferenceFromLumped[i])),
   'Sürekli temas global kuvvet/moment/enerji denetimi');
  return {scope:'CONSISTENT_P1_UNILATERAL_RAFT_OPERATOR_DIAGNOSTIC',originM:o,ksKNm3:ks,areaM2:area,compressionAreaM2:activeArea,
   energyKNm:energy,resultant,differenceFromLumped:difference,maxNodalDifferenceKN:maxNodalDifference,maxElementIdentity,maxGlobalIdentity,
   rows,upper,designAllowed:false,continuousContactSolved:false,automaticSolverTransferAllowed:false,punchingTransferAllowed:false};
 }
 // Independent experimental nonlinear solution. K is the original
 // elastic matrix (including horizontal springs, excluding vertical springs).
 // The contact contribution is integrated on the positive P1 settlement
 // region at every iteration; no lumped vertical term is added.
 function consistentContactSolve(a,F,cells){
  const n=a?.dofCount,finite=Number.isFinite,valid=i=>Number.isSafeInteger(i)&&i>=1&&i<=n,
   inf=v=>v.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
  need(Number.isSafeInteger(n)&&n>0&&n<=30000&&vector(F,n)&&Array.isArray(a.upper)&&a.upper.length<=1000000&&
   Array.isArray(cells)&&cells.length>0&&cells.length<=5000,'Sürekli temas sistem kapsamı');
  const tr=mpc58gTransform(n,a.constraints),T=tr.T,m=tr.free.length;
  need(m>0&&m<=12000,'Sürekli temas bağımsız DOF sınırı');
  const budget={work:0,limit:240000000,stored:0,factors:0,peak:0},spend=w=>{budget.work+=w;need(budget.work<=budget.limit,'Sürekli temas işlem bütçesi')},
   mat=()=>Array.from({length:m},()=>new Map()),K=mat(),f=new Float64Array(m),
   mv=(A,x)=>Float64Array.from(A,row=>{let v=0;for(const [j,b] of row)v+=b*x[j];return v});
  let entries=0;
  function add(A,i,j,v){const old=A[i].get(j),z=(old||0)+v;need(finite(z),'Sürekli temas matris sonluluğu');
   if(z===0){if(old!==undefined){A[i].delete(j);entries--}}
   else{if(old===undefined)need(++entries<=2000000,'Sürekli temas dolgu sınırı');A[i].set(j,z)}
  }
  function scatter(A,x,y,v,symmetric){spend(x.size*y.size);
   for(const [i,b] of x)for(const [j,c] of y){add(A,i,j,v*b*c);if(symmetric)add(A,j,i,v*b*c)}
  }
  for(let i=0;i<n;i++)for(const [j,b] of T[i])f[j]+=b*F[i];
  let pi=0,pj=0;
  for(const e of a.upper){need(Array.isArray(e)&&e.length===3,'Elastik K kaydı');
   const [i,j,v]=e;need(valid(i)&&valid(j)&&i<=j&&finite(v)&&v!==0&&(i>pi||i===pi&&j>pj),'Sıralı özgün elastik K');pi=i;pj=j;
   scatter(K,T[i-1],T[j-1],v,i!==j);
  }
  const seen=new Set(),points=new Map(),cellRows=cells.map(c=>{
   need(Array.isArray(c.dofs)&&c.dofs.length===3&&new Set(c.dofs).size===3&&c.dofs.every(d=>valid(d)&&T[d-1].size>0)&&
    Array.isArray(c.xyzM)&&c.xyzM.length===3&&c.xyzM.every(p=>vector(p,3))&&finite(c.ks)&&c.ks>0,'Sürekli temas hücre kimliği');
   const key=c.dofs.slice().sort((a,b)=>a-b).join(':');need(!seen.has(key),'Tekrarlı temas hücresi');seen.add(key);
   c.dofs.forEach((d,i)=>{need(!points.has(d)||samePoint(points.get(d),c.xyzM[i]),'Temas DOF koordinatı');points.set(d,c.xyzM[i])});
   const full=continuousContactTriangle(c.xyzM,[1,1,1],c.ks);
   return {...c,full,b:c.dofs.map(d=>new Map([...T[d-1]].map(([i,v])=>[i,-v])))};
  });
  const baseEntries=entries,unscaled=K.map(r=>new Map(r));
  // Full consistent contact tangent supplies a positive diagonal scale.
  for(const c of cellRows)for(let i=0;i<3;i++)for(let j=i;j<3;j++)scatter(unscaled,c.b[i],c.b[j],c.full.tangentKNm[i][j],i!==j);
  const D=Float64Array.from(unscaled,(r,i)=>1/Math.sqrt(r.get(i)||0));
  need(D.every(v=>finite(v)&&v>0)&&f.every(finite),'Desteksiz sürekli temas DOF');
  for(let i=0;i<m;i++){f[i]*=D[i];for(const [j,v] of K[i])K[i].set(j,v*D[i]*D[j])}
  for(const c of cellRows)c.b=c.b.map(row=>new Map([...row].map(([i,v])=>[i,v*D[i]])));
  const fullTangent=()=>{
   const A=K.map(r=>new Map(r));entries=baseEntries;
   for(const c of cellRows)for(let i=0;i<3;i++)for(let j=i;j<3;j++)scatter(A,c.b[i],c.b[j],c.full.tangentKNm[i][j],i!==j);
   return A;
  };
  need(contact61rFactor(K,1e-10,budget),'Elastik matris yarı pozitiflik denetimi');
  const L0=contact61rFactor(fullTangent(),0,budget);need(L0,'Tam sürekli temas sistemi tekil');
  const scale=Math.max(inf(f),1e-100),projection=(row,x)=>{let v=0;for(const [i,b] of row)v+=b*x[i];return v};
  function state(x,tangent=false){
   spend(baseEntries+cellRows.length*30);const kx=mv(K,x),g=kx.map((v,i)=>v-f[i]);
   let energy=.5*dot(x,kx)-dot(x,f),contactEnergy=0,area=0,activeArea=0,allFull=true;
   const A=tangent?K.map(r=>new Map(r)):null,fullR=tangent?Array(n).fill(0):null;
   if(tangent)entries=baseEntries;
   for(const c of cellRows){
    const d=c.b.map(row=>projection(row,x)),v=continuousContactTriangle(c.xyzM,d,c.ks);
    if(!d.every(z=>z>=0)||!d.some(z=>z>0))allFull=false;
    area+=v.areaM2;activeArea+=v.compressionAreaM2;contactEnergy+=v.energyKNm;
    for(let i=0;i<3;i++){
     for(const [j,b] of c.b[i])g[j]+=b*v.reactionKN[i];
     if(tangent){fullR[c.dofs[i]-1]+=v.reactionKN[i];for(let j=i;j<3;j++)scatter(A,c.b[i],c.b[j],v.tangentKNm[i][j],i!==j)}
    }
   }
   energy+=contactEnergy;need(finite(energy)&&g.every(finite),'Sürekli temas enerji/artık sonluluğu');
   return {g,energy,contactEnergy,area,activeArea,A,fullR,allFull};
  }
  let x=contact61rBack(L0,f),iterations=0;need(x,'Sürekli temas başlangıç çözümü');
  const history=[];
  for(;iterations<60;iterations++){
   const s=state(x,true),res=inf(s.g)/scale;history.push({iteration:iterations,relativeResidual:res,potentialKNm:s.energy,compressionAreaM2:s.activeArea});
   if(res<=1e-12)break;
   const L=(s.allFull?L0:contact61rFactor(s.A,0,budget))||L0,dx=contact61rBack(L,s.g.map(v=>-v));
   need(dx&&dot(s.g,dx)<0,'Sürekli temas iniş yönü');
   const slope=dot(s.g,dx);let accepted=false;
   for(let alpha=1,j=0;j<35;j++,alpha*=.5){
    const z=x.map((v,i)=>v+alpha*dx[i]);if(!z.every(finite)||inf(z)>1e14*Math.max(1,inf(x)))continue;
    const q=state(z);if(q.energy<=s.energy+1e-4*alpha*slope||inf(q.g)<=1e-12*scale){x=z;history.at(-1).step=alpha;accepted=true;break}
   }
   need(accepted,'Sürekli temas çizgi araması başarısız');
  }
  const st=state(x,true);need(inf(st.g)/scale<=1e-8&&(st.allFull||contact61rFactor(st.A,0,budget)),'Sürekli temas kararlı son denge');
  const u=T.map(row=>{let v=0;for(const [i,b] of row)v+=b*D[i]*x[i];return v}),ku=Array(n).fill(0);
  for(const [i,j,v] of a.upper){ku[i-1]+=v*u[j-1];if(i!==j)ku[j-1]+=v*u[i-1]}
  const reaction=ku.map((v,i)=>v-F[i]-st.fullR[i]),projected=new Float64Array(m);
  for(let i=0;i<n;i++)for(const [j,b] of T[i])projected[j]+=b*reaction[i];
  const equilibriumError=inf(projected.map((v,i)=>v*D[i]))/scale;let constraintError=0;
  for(const row of tr.normRows){let v=0,den=0;for(const [i,b] of row){v+=b*u[i];den+=Math.abs(b*u[i])}
   constraintError=Math.max(constraintError,Math.abs(v)/Math.max(den,1e-7*inf(u),1e-100))}
  const elastic=dot(u,ku),spring=-dot(u,st.fullR),external=dot(u,F),
   energyError=Math.abs(elastic+spring-external)/Math.max(Math.abs(elastic)+Math.abs(spring)+Math.abs(external),1e-100);
  need(vector(u,n)&&vector(reaction,n)&&vector(st.fullR,n)&&[equilibriumError,constraintError,energyError].every(v=>finite(v)&&v<=1e-8)&&
   Math.abs(spring-2*st.contactEnergy)<=1e-8*Math.max(1,spring),'Sürekli temas özgün denge/kısıt/enerji');
  return {scope:'CONSISTENT_P1_CONTACT_SOLUTION_DIAGNOSTIC',displacements:u,constraintReaction:reaction,contactReaction:st.fullR,
   areaM2:st.area,compressionAreaM2:st.activeArea,contactEnergyKNm:st.contactEnergy,iterations,history,
   equilibriumError,constraintError,energyError,twiceElasticEnergy:elastic,externalWork:external,stats:{...budget,fullTangentReusedAtFinal:st.allFull},
   continuousContactSolved:true,designAllowed:false,punchingTransferAllowed:false};
 }
 function solveContinuousRaft(input,g,q){
  need(validWeights(g,q),'Sürekli temas G/Q katsayıları');
  const before=hash(),ih=inputHash(input),a=staticGravityAssembly69j.assembleContinuous(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),inv=inventory(a.r,p);
  need(a.r.assemblyOnlyContinuous===true&&a.r.solutions.length===0,'Sürekli montaj çözüm ayrımı');
  need(a.modelHash===before&&a.inputHash===ih,'Sürekli temas girdi kimliği');
  const owners=new Set(inv.contactInventory.map(c=>c.element));need(owners.size===1,'Tek fiziksel radye kapsamı');
  const owner=[...owners][0],parts=inv.parts.filter(p=>p.element===owner),nodes=new Map(inv.nodes.map(n=>[n.id,n])),
   springs=new Map(inv.contactInventory.map(c=>[c.dof,c])),areas=new Map([...springs.keys()].map(d=>[d,0]));
  const ks=inv.contactInventory[0].k/inv.contactInventory[0].area;
  need(inv.contactInventory.every(c=>Math.abs(c.k/c.area-ks)<=1e-8*ks),'Sabit zemin modülü gerekli');
  const cells=parts.map(t=>{
   need(t.kind==='shell'&&t.nodeIds.length===3,'Radye kabuk kapsamı');
   const ns=t.nodeIds.map(id=>nodes.get(id)),dofs=ns.map(n=>n.dofs[2]),xyzM=ns.map(n=>n.xyzM),
    ar=norm(cross(sub(xyzM[1],xyzM[0]),sub(xyzM[2],xyzM[0])))/2;
   need(dofs.every(d=>springs.has(d)),'Özgün radye temas aidiyeti');
   dofs.forEach(d=>areas.set(d,areas.get(d)+ar/3));return {dofs,xyzM,ks};
  });
  need([...springs].every(([d,s])=>Math.abs(areas.get(d)-s.area)<=1e-7*s.area),'Özgün yay/üçgen alanı');
  const F=p.m.F.G.map((v,i)=>g*v+q*p.m.F.Q[i]),sol=consistentContactSolve({dofCount:p.m.n,upper:p.m.upper,constraints:p.m.rows},F,cells);
  const total=v=>{const out=Array(6).fill(0);for(const n of inv.nodes){const x=n.dofs.map(d=>v[d-1]),moment=cross(n.xyzM,x.slice(0,3));
   for(let j=0;j<6;j++)out[j]+=x[j]+(j>=3?moment[j-3]:0)}return out};
  const horizontal=Array(p.m.n).fill(0);
  for(const s of a.r.horizontal)horizontal[s.dof-1]-=(s.kKNperM??s.k)*sol.displacements[s.dof-1];
  const applied=total(F),vertical=total(sol.contactReaction),constraint=total(sol.constraintReaction),horiz=total(horizontal),
   residual=applied.map((v,i)=>v+vertical[i]+constraint[i]+horiz[i]),
   globalRelative=Math.max(...residual.map((v,i)=>Math.abs(v)/Math.max(1,Math.abs(applied[i])+Math.abs(vertical[i])+Math.abs(constraint[i])+Math.abs(horiz[i]))));
  need(globalRelative<1e-7&&hash()===before&&inputHash(input)===ih,'Sürekli temas global denge veya girdi değişikliği');
  const actions=liveGravity69j.recoverContinuous(a.r,a.source,p,g,q,sol);
  const actionIds=new Map([...actions.frames.map(v=>[v.id,{...v,kind:'frame'}]),...actions.shells.map(v=>[v.id,{...v,kind:'shell'}])]);
  need(actionIds.size===inv.parts.length&&inv.parts.every(t=>actionIds.get(t.id)?.element===t.element&&actionIds.get(t.id)?.kind===t.kind),'Sürekli iç kuvvet parça kapsamı');
  return {...sol,actions,meshInventory:inv,refinementAudit:a.r.refinementAudit??null,wallShellRefinementAudit:a.r.wallShellRefinementAudit??null,scope:'ACTIVE_PROJECT_CONTINUOUS_CONTACT_DIAGNOSTIC',modelHash:before,inputHash:ih,weights:{G:g,Q:q},raft:owner,
   dofs:p.m.n,triangles:cells.length,global:{applied,vertical,constraint,horizontal:horiz,residual,maxRelativeResidual:globalRelative},
   realDesignAllowed:false,rcDesignAllowed:false,normVerified:false,combinationTransferAllowed:false};
 }
 // Continuous solution mesh sensitivity at identical physical geometry.
 // A fixed interior contour is optional: it is not a code punching contour.
 // Local free-body audit of the continuous solution. Exact clipped
 // pressure replaces ALL equivalent vertical nodal contact forces.
 // Remaining discrete sources are attributed only to unshared nodes
 // strictly inside the fixed contour; no residual correction.
 // Isolate actual wall-to-raft MPC rows; compare their wall-side
 // actions with the independently assembled shell nodal forces, with
 // every other constraint on the same node explicitly retained.
 function wallFoundationTransfer(sol){
  need(sol?.scope==='ACTIVE_PROJECT_CONTINUOUS_CONTACT_DIAGNOSTIC'&&sol.continuousContactSolved===true&&sol.designAllowed===false&&
   sol.actions?.scope==='CONTINUOUS_CONTACT_ELASTIC_ACTIONS_DIAGNOSTIC','Perde temel kuvvet kaynak kapsamı');
  const inv=sol.meshInventory,ac=sol.actions,rows=inv.constraintInventory.rows,
   audit=liveGravity69j.constraintRowsAudit(rows,sol.displacements,sol.constraintReaction),zero=()=>Array(6).fill(0),
   owners=new Map(),cls=new Map(),byDof=new Map(),nodes=new Map(inv.nodes.map(n=>[n.id,n]));
  for(const p of inv.parts){cls.set(p.element,p.cls);for(const id of p.nodeIds){if(!owners.has(id))owners.set(id,new Set());owners.get(id).add(p.element)}}
  for(const n of inv.nodes){const own=owners.get(n.id);need(own?.size===1,'Perde kuvvetinde ortak/belirsiz düğüm');n.dofs.forEach((d,i)=>byDof.set(d,{n,i,owner:[...own][0]}))}
  const groups=new Map();
  for(const row of audit.rows){
   const terms=row.terms.map(t=>({...t,...byDof.get(t.dof)})),els=[...new Set(terms.map(t=>t.owner))],walls=els.filter(e=>cls.get(e)==='wall');
   if(!els.includes(sol.raft)||!walls.length)continue;
   need(els.length===2&&walls.length===1&&['continuity-wall-foundation','documented-rotation-continuity'].includes(row.kind),'Belirsiz perde-temel kısıtı');
   const wall=walls[0],w=terms.filter(t=>t.owner===wall),f=terms.filter(t=>t.owner===sol.raft);
   need(w.length===1&&f.length>0&&Math.abs(Math.abs(w[0].coef)-1)<1e-8&&
    (row.kind==='continuity-wall-foundation'?w[0].i<3:w[0].i>=3),'Perde tekil uç DOF');
   if(!groups.has(wall))groups.set(wall,[]);groups.get(wall).push({row,w:w[0],f});
  }
  need(groups.size>0,'Perde temel arayüzü bulunamadı');
  const out=[];
  for(const [wall,rs] of groups){
   const wn=[...nodes.values()].filter(n=>owners.get(n.id).has(wall)),z=Math.min(...wn.map(n=>n.xyzM[2])),
    base=wn.filter(n=>Math.abs(n.xyzM[2]-z)<1e-8).sort((a,b)=>a.xyzM[0]-b.xyzM[0]||a.xyzM[1]-b.xyzM[1]),
    start=base[0]?.xyzM,end=base.at(-1)?.xyzM;
   need(base.length>=2&&norm(sub(end,start))>1e-8,'Perde taban çizgisi');
   const origin=start.map((v,i)=>(v+end[i])/2),axis=sub(end,start).map(v=>v/norm(sub(end,start))),vertical=[0,0,1],transverse=cross(vertical,axis);
   need(Math.abs(axis[2])<1e-8&&base.every(n=>norm(cross(sub(n.xyzM,origin),axis))<1e-8),'Düz perde taban kapsamı');
   const local=x=>[...([axis,transverse,vertical].map(a=>dot(a,x.slice(0,3)))),...([axis,transverse,vertical].map(a=>dot(a,x.slice(3))) )];
   const shift=(x,n)=>[...x.slice(0,3),...x.slice(3).map((v,i)=>v+cross(sub(n.xyzM,origin),x.slice(0,3))[i])],
    add=(a,b)=>a.map((v,i)=>v+b[i]),termVector=(t,v)=>{const x=zero();x[t.i]=v;return shift(x,t.n)};
   const ids=new Set(rs.map(r=>r.row.rowIndex)),baseIds=new Set(base.map(n=>n.id)),ownActions=new Map(base.map(n=>[n.id,zero()])),
    otherActions=new Map(base.map(n=>[n.id,zero()])),raftActions=new Map(),covered=new Map(base.map(n=>[n.id,new Set()])),
    wallResult=zero(),raftResult=zero(),translation=zero(),rotation=zero();let rowError=0,coefError=0;
   for(const {row,w,f} of rs){
    need(baseIds.has(w.n.id)&&!covered.get(w.n.id).has(w.i),'Perde taban DOF kapsamı');covered.get(w.n.id).add(w.i);
    ownActions.get(w.n.id)[w.i]+=w.reaction;
    const wc=termVector(w,w.coef),fc=f.reduce((a,t)=>add(a,termVector(t,t.coef)),zero()),
     wr=termVector(w,w.reaction),fr=f.reduce((a,t)=>add(a,termVector(t,t.reaction)),zero());
    for(let j=0;j<6;j++){coefError=Math.max(coefError,Math.abs(wc[j]+fc[j])/Math.max(1,Math.abs(wc[j])+Math.abs(fc[j])));
     rowError=Math.max(rowError,Math.abs(wr[j]+fr[j])/Math.max(1,Math.abs(wr[j])+Math.abs(fr[j])));
     wallResult[j]+=wr[j];raftResult[j]+=fr[j];(row.kind==='continuity-wall-foundation'?translation:rotation)[j]+=wr[j]}
    for(const t of f){if(!raftActions.has(t.n.id))raftActions.set(t.n.id,zero());raftActions.get(t.n.id)[t.i]+=t.reaction}
   }
   need([...covered.values()].every(s=>[0,1,2].every(i=>s.has(i))&&s.size>=4)&&coefError<1e-7&&rowError<1e-7,'Perde arayüz satırı rijit hareket/etki-tepki');
   for(const row of audit.rows)if(!ids.has(row.rowIndex))for(const t of row.terms){const d=byDof.get(t.dof);if(baseIds.has(d.n.id))otherActions.get(d.n.id)[d.i]+=t.reaction}
   let nodalError=0;const expected=zero(),other=zero();
   for(const n of base){
    const b=nodeBalance(ac,n),w=ownActions.get(n.id),o=otherActions.get(n.id),req=b.shell.map((v,i)=>v+b.frame[i]+b.horizontal[i]-b.point[i]-b.contact[i]-o[i]);
    for(let i=0;i<6;i++){nodalError=Math.max(nodalError,Math.abs(w[i]-req[i])/Math.max(1,Math.abs(w[i]),Math.abs(req[i]),Math.abs(o[i])),
     Math.abs(w[i]+o[i]-b.constraint[i])/Math.max(1,Math.abs(w[i])+Math.abs(o[i]),Math.abs(b.constraint[i])))}
    shift(req,n).forEach((v,i)=>expected[i]+=v);shift(o,n).forEach((v,i)=>other[i]+=v);
   }
   need(nodalError<1e-7,'Perde taban kabuk/düğüm kuvvet dengesi');
   out.push({wall,raft:sol.raft,originM:origin,axes:[axis,transverse,vertical],baseNodeCount:base.length,raftNodeCount:raftActions.size,
    translationRows:rs.filter(r=>r.row.kind==='continuity-wall-foundation').length,rotationRows:rs.filter(r=>r.row.kind==='documented-rotation-continuity').length,
    rowIndices:[...ids],wallAction:wallResult,raftAction:raftResult,wallLocal:local(wallResult),translationAction:translation,rotationAction:rotation,
    otherConstraintAction:other,expectedFromNodal:expected,residual:add(wallResult,raftResult),maxRowError:rowError,maxRigidMotionError:coefError,maxNodalError:nodalError,
    designAllowed:false,physicalJointCapacityVerified:false});
  }
  return {scope:'SOURCE_WALL_RAFT_MPC_TRANSFER_DIAGNOSTIC',walls:out,designAllowed:false,physicalJointCapacityVerified:false,rcTransferAllowed:false};
 }
 // Full-width horizontal section through a single planar rectangular
 // wall. Retain all source contributions below the cut; no balancing fix.
 // Minimal weighted L2 correction on one horizontal line only.
 // Local x along wall, y transverse, z vertical. Couples have x,z
 // components only. The explicit couple scale has length units.
 // This is NOT a statically admissible 2D shell stress field.
 function balancedWallLine(segments,target,length,height,coupleScaleM){
  need(Array.isArray(segments)&&segments.length>0&&segments.length<=12000&&vector(target,6)&&
   [length,height,coupleScaleM].every(Number.isFinite)&&length>0&&height>=0&&coupleScaleM>0&&coupleScaleM<=length,'Dengeli perde çizgi girdisi');
  const L=length,J=L**3/12,ell=coupleScaleM,zero=()=>Array(6).fill(0),
   add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,k)=>a.map(v=>v*k),
   sorted=segments.map(s=>{need(vector(s.x,2)&&s.x[1]>s.x[0]&&Array.isArray(s.ends)&&s.ends.length===2&&
    s.ends.every(v=>vector(v,5)),'Perde çizgi parçası');return {x:s.x.slice(),ends:s.ends.map(v=>v.slice()),partId:s.partId??null}}).sort((a,b)=>a.x[0]-b.x[0]),
   tol=1e-8*Math.max(1,L);
  need(Math.abs(sorted[0].x[0]+L/2)<tol&&Math.abs(sorted.at(-1).x[1]-L/2)<tol&&
   sorted.every((s,i)=>!i||Math.abs(s.x[0]-sorted[i-1].x[1])<tol),'Perde çizgi tam genişlik kapsamı');
  // Two-point integration is exact for affine density times affine arm.
  function integrate(ss){
   let result=zero(),normSq=0;
   for(const s of ss){
    const [a,b]=s.x,dx=b-a;
    for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
     const x=a+(b-a)*t,[fx,fy,fz,cx,cz]=add(scale(s.ends[0],1-t),scale(s.ends[1],t)),
      v=[fx,fy,fz,cx-height*fy,height*fx-x*fz,cz+x*fy];
     result=add(result,scale(v,dx/2));
     normSq+=dx/2*(fx*fx+fy*fy+fz*fz+(cx*cx+cz*cz)/(ell*ell));
    }
   }
   return {result,normSq};
  }
  const original=integrate(sorted),delta=target.map((x,i)=>x-original.result[i]),
   mx=delta[3]+height*delta[1],my=delta[4]-height*delta[0],mz=delta[5],
   a=delta.slice(0,3).map(x=>x/L),by=mz/(J+ell*ell*L),bz=-my/J,cx=mx/L,cz=ell*ell*by,
   correction=x=>[a[0],a[1]+by*x,a[2]+bz*x,cx,cz],
   corrections=sorted.map(s=>({...s,ends:s.x.map(correction)})),
   corrected=sorted.map((s,i)=>({...s,ends:s.ends.map((v,j)=>add(v,corrections[i].ends[j]))})),
   check=integrate(corrected),adj=integrate(corrections),residual=check.result.map((x,i)=>x-target[i]),
   maxRelativeResidual=Math.max(...residual.map((x,i)=>Math.abs(x)/Math.max(1,Math.abs(target[i]),Math.abs(check.result[i])))),
   analyticNormSq=L*(a.reduce((s,x)=>s+x*x,0)+(cx*cx+cz*cz)/(ell*ell))+J*(by*by+bz*bz),
   normError=Math.abs(adj.normSq-analyticNormSq)/Math.max(1,adj.normSq,analyticNormSq);
  need(maxRelativeResidual<1e-8&&normError<1e-8&&adj.result.every((x,i)=>Math.abs(x-delta[i])<=1e-8*Math.max(1,Math.abs(x),Math.abs(delta[i]))),'Perde çizgi denge/integral denetimi');
  return {scope:'BALANCED_WALL_LINE_PROJECTION_DIAGNOSTIC',lengthM:L,heightM:height,coupleScaleM:ell,
   originalResultant:original.result,target:target.slice(),correctedResultant:check.result,correctionResultant:adj.result,residual,maxRelativeResidual,
   correctionNormSq:adj.normSq,originalNormSq:original.normSq,relativeCorrection:Math.sqrt(adj.normSq/Math.max(1e-24,original.normSq)),
   normError,correctionCoefficients:{forceConstant:a,transverseSlope:by,verticalSlope:bz,coupleX:cx,coupleZ:cz},segments:corrected,
   equilibriumByConstruction:true,independentPhysicalEquilibriumVerified:false,fieldEquilibriumVerified:false,designAllowed:false,rcTransferAllowed:false};
 }
 // Six-component conservative edge network, common origin. All
 // nodal loads are explicitly smeared by the algebraic affine ledger.
 // Free exterior edge flux is a declared MODEL choice, not inferred
 // physical boundary traction. No constitutive stress reconstruction.
 // Equivalent P1 boundary densities preserve the original nodal
 // virtual work. Corner loads are apportioned by incident boundary length;
 // this is a declared algebraic distribution, not measured traction.
 function splitShellBoundaryLoads(common,parts,byNode,ctx){
  const whole=shellAffineLoadLedger(common,parts,byNode,ctx),o=common.originM,
   zero=()=>Array(6).fill(0),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,k)=>a.map(v=>v*k),
   at=(v,p)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(p,o),v.slice(0,3)))],
   signs={frame:-1,point:1,horizontal:-1,contact:1,constraint:1},edges=new Map(),nodes=new Map(ctx.nodalBalances.map(n=>[n.nodeId,n]));
  for(const p of parts)for(const [i,j] of [[0,1],[1,2],[2,0]]){
   const ids=[p.nodeIds[i],p.nodeIds[j]].sort(),key=JSON.stringify(ids);
   if(!edges.has(key))edges.set(key,{ids,count:0});edges.get(key).count++;
  }
  const lengths=new Map(),boundary=[...edges.values()].filter(e=>e.count===1);
  need([...edges.values()].every(e=>e.count<=2)&&boundary.length>0,'Kabuk sınır topolojisi');
  for(const e of boundary){e.xyz=e.ids.map(id=>byNode.get(id).xyzM);e.L=norm(sub(e.xyz[1],e.xyz[0]));need(e.L>1e-10,'Kabuk sınır boyu');
   e.ids.forEach(id=>lengths.set(id,(lengths.get(id)||0)+e.L))}
  const interiorCtx={...ctx,nodalBalances:ctx.nodalBalances.map(n=>lengths.has(n.nodeId)?{...n,...Object.fromEntries(Object.keys(signs).map(k=>[k,zero()]))}:n)},
   interior=shellAffineLoadLedger(common,parts,byNode,interiorCtx),recovered=new Map([...lengths.keys()].map(id=>[id,Object.fromEntries(Object.keys(signs).map(k=>[k,zero()]))])),
   total=zero();let maxNodalError=0;
  const rows=boundary.map(e=>{
   const bySource={},result=zero();
   for(const [k,sgn] of Object.entries(signs)){
    const f=e.ids.map(id=>scale(nodes.get(id)[k],sgn*e.L/lengths.get(id))),
     density=[scale(sub(scale(f[0],4),scale(f[1],2)),1/e.L),scale(sub(scale(f[1],4),scale(f[0],2)),1/e.L)];
    let v=zero();
    for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
     const pos=add(scale(e.xyz[0],1-t),scale(e.xyz[1],t)),q=add(scale(density[0],1-t),scale(density[1],t));
     v=add(v,scale(at(q,pos),e.L/2));
     for(let i=0;i<2;i++){const r=recovered.get(e.ids[i]);r[k]=add(r[k],scale(q,e.L/2*(i?t:1-t)))}
    }
    bySource[k]={density,resultant:v};for(let i=0;i<6;i++)result[i]+=v[i];
   }
   for(let i=0;i<6;i++)total[i]+=result[i];
   return {nodeIds:e.ids,lengthM:e.L,outward:result,bySource};
  });
  for(const [id,r] of recovered)for(const [k,sgn] of Object.entries(signs))for(let i=0;i<6;i++){
   const v=nodes.get(id)[k][i]*sgn;maxNodalError=Math.max(maxNodalError,Math.abs(r[k][i]-v)/Math.max(1,Math.abs(v),Math.abs(r[k][i])));
  }
  const combined=add(interior.originalTotal,total),maxResultantError=Math.max(...combined.map((v,i)=>Math.abs(v-whole.originalTotal[i])/Math.max(1,Math.abs(interior.originalTotal[i]),Math.abs(total[i]))));
  need(maxNodalError<1e-8&&maxResultantError<1e-8,'Kabuk sınır sanal iş/bileşke');
  return {scope:'ALGEBRAIC_P1_SHELL_BOUNDARY_LOAD_SPLIT',originM:o,interior,boundary:rows,boundaryTotal:total,combinedTotal:combined,
   maxNodalError,maxResultantError,boundaryNodeCount:lengths.size,physicalTractionVerified:false,designAllowed:false};
 }
 function conservativeShellEdgeNetwork(common,parts,byNode,ledger,coupleScaleM,boundaryInput=null){
  need(common?.scope==='COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC'&&common.designAllowed===false&&
   ledger?.scope==='ALGEBRAIC_SHELL_AFFINE_LOAD_LEDGER'&&ledger.designAllowed===false&&samePoint(ledger.originM,common.originM)&&
   ledger.maxResultantRelative<1e-8&&Number.isFinite(coupleScaleM)&&coupleScaleM>0&&
   Array.isArray(parts)&&parts.length>0&&parts.length<=5000,'Kabuk kenar ağı kaynak kapsamı');
  const A=common.axes,o=common.originM,zero=()=>Array(6).fill(0),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,k)=>a.map(x=>x*k),
   max=v=>v.reduce((s,x)=>Math.max(s,Math.abs(x)),0),at=(v,p)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(p,o),v.slice(0,3)))],
   loadRows=new Map(ledger.rows.map(r=>[r.partId,r])),stRows=new Map(),edges=new Map(),cells=[],ids=new Set();
  axesCheck(A);
  for(const s of common.stations){if(!stRows.has(s.partId))stRows.set(s.partId,[]);stRows.get(s.partId).push(s)}
  function traction(v,n){
   const x=dot(n,A[0]),y=dot(n,A[1]),plane=(u,v)=>add(scale(A[0],u),scale(A[1],v));
   return [...add(plane(v[0]*x+v[2]*y,v[2]*x+v[1]*y),scale(A[2],v[6]*x+v[7]*y)),
    ...scale(cross(A[2],plane(v[3]*x+v[5]*y,v[5]*x+v[4]*y)),-1)];
  }
  for(const p of parts){
   const xyz=p.nodeIds.map(id=>byNode.get(id)?.xyzM),st=stRows.get(p.id)?.slice().sort((a,b)=>a.at-b.at),load=loadRows.get(p.id);
   need(!ids.has(p.id)&&xyz.length===3&&xyz.every(x=>vector(x,3))&&st?.length===3&&load&&
    st.every((s,i)=>s.at===i+1&&vector(s.values,8)&&samePoint(s.xyzM,xyz[0].map((_,j)=>xyz.reduce((v,x,k)=>v+x[j]*(i===k?2/3:1/6),0)))),'Kenar ağ üçgen/Gauss aidiyeti');
   ids.add(p.id);const area=dot(cross(sub(xyz[1],xyz[0]),sub(xyz[2],xyz[0])),A[2])/2;
   need(area>1e-12&&Math.abs(area-load.areaM2)<=1e-8*Math.max(1,area),'Kenar ağ yük alanı');
   const densities=Object.values(load.vertexDensityBySource),vtx=xyz.map((_,i)=>densities.reduce((v,d)=>add(v,d[i]),zero()));
   need(vtx.every(v=>vector(v,6)),'Kenar ağ yük yoğunluğu');
   let ext=zero();
   for(let k=0;k<3;k++){const bary=[0,1,2].map(i=>i===k?2/3:1/6),p=xyz.reduce((v,x,i)=>add(v,scale(x,bary[i])),[0,0,0]),
    v=vtx.reduce((v,x,i)=>add(v,scale(x,bary[i])),zero());ext=add(ext,scale(at(v,p),area/3))}
   const c={id:p.id,ext,edges:[]},ci=cells.length;cells.push(c);
   const mean=st[0].values.map((_,j)=>st.reduce((v,s)=>v+s.values[j]/3,0)),nodal=st.map(s=>s.values.map((v,j)=>2*v-mean[j]));
   for(const [i,j] of [[0,1],[1,2],[2,0]]){
    const d=sub(xyz[j],xyz[i]),L=norm(d),n=scale(cross(d,A[2]),1/L),key=JSON.stringify([p.nodeIds[i],p.nodeIds[j]].sort());
    need(L>1e-10,'Kenar uzunluğu');let raw=zero();
    for(const t of [(1-1/Math.sqrt(3))/2,(1+1/Math.sqrt(3))/2]){
     const p=add(scale(xyz[i],1-t),scale(xyz[j],t)),v=traction(add(scale(nodal[i],1-t),scale(nodal[j],t)),n);
     raw=add(raw,scale(at(v,p),L/2))}
    if(!edges.has(key))edges.set(key,{key,L,sides:[]});
    const e=edges.get(key),side={cell:ci,raw,n};need(e.sides.length<2&&Math.abs(e.L-L)<1e-8,'Kenar ağ topolojisi');e.sides.push(side);c.edges.push({e,side});
   }
  }
  need(ids.size===stRows.size&&ids.size===loadRows.size,'Kenar ağ kapsamı');
  const n=cells.length,adj=cells.map(()=>[]),diag=cells.map(()=>0),initial=cells.map(c=>c.ext.slice()),internal=[],boundary=[],explicit=new Map();
  if(boundaryInput!==null){need(boundaryInput?.scope==='ALGEBRAIC_P1_SHELL_BOUNDARY_LOAD_SPLIT'&&boundaryInput.designAllowed===false&&samePoint(boundaryInput.originM,o)&&boundaryInput.interior===ledger&&boundaryInput.maxNodalError<1e-8&&boundaryInput.maxResultantError<1e-8,'Kenar sınır kaynak kapsamı');for(const b of boundaryInput.boundary){const k=JSON.stringify(b.nodeIds.slice().sort());need(!explicit.has(k)&&vector(b.outward,6),'Kenar sınır girdisi');explicit.set(k,b.outward)}}
  for(const e of edges.values()){
   const [a,b]=e.sides;
   if(b){need(!explicit.has(e.key)&&norm(add(a.n,b.n))<1e-8,'Ortak kenar yönü');e.target=scale(sub(a.raw,b.raw),.5);e.flux=e.target.slice();internal.push(e);
    adj[a.cell].push([b.cell,e.L]);adj[b.cell].push([a.cell,e.L]);diag[a.cell]+=e.L;diag[b.cell]+=e.L;
    initial[a.cell]=add(initial[a.cell],e.target);initial[b.cell]=sub(initial[b.cell],e.target);
   }else{need(boundaryInput===null||explicit.has(e.key),'Kenar sınır kapsamı');e.target=(explicit.get(e.key)??zero()).slice();e.flux=e.target.slice();initial[a.cell]=add(initial[a.cell],e.flux);boundary.push(e)}
  }
  const connected=new Set([0]),stack=[0];while(stack.length){for(const [j] of adj[stack.pop()])if(!connected.has(j)){connected.add(j);stack.push(j)}}
  need(connected.size===n,'Kenar ağ bağlantısı');
  const total=cells.reduce((v,c)=>add(v,c.ext),zero()),boundaryTotal=boundary.reduce((v,e)=>add(v,e.flux),zero()),combined=add(total,boundaryTotal),sourceScale=zero().map((_,j)=>Math.max(1,cells.reduce((v,c)=>v+Math.abs(c.ext[j]),0)+boundary.reduce((v,e)=>v+Math.abs(e.flux[j]),0)));
  need((boundaryInput===null||explicit.size===boundary.length)&&combined.every((x,i)=>Math.abs(x)<=1e-7*sourceScale[i])&&total.every((x,i)=>Math.abs(x-ledger.originalTotal[i])<=1e-7*sourceScale[i]),'Kenar ağ dış yük uyumu');
  // Six independent weighted graph-Laplacian solves. Moments refer to
  // a common origin; the norm is a graph-resultant norm, not a tensor norm.
  const iterations=[];let work=0;
  for(let k=0;k<6;k++){
   const tol=1e-11*Math.max(1,...initial.map(v=>Math.abs(v[k]))),lambda=Array(n).fill(0),res=initial.map((v,i)=>i===0?0:-v[k]),
    mat=v=>v.map((x,i)=>i===0?0:adj[i].reduce((s,[j,w])=>s+w*(x-v[j]),0)),
    pre=v=>v.map((x,i)=>i===0?0:x/diag[i]);
   let z=pre(res),dir=z.slice(),rz=dot(res,z),iter=0;
   while(max(res)>tol&&iter<Math.min(4*n,5000)){
    work+=n+2*internal.length;need(work<=30000000,'Kenar ağ işlem bütçesi');
    const q=mat(dir),den=dot(dir,q);need(den>0&&rz>0&&Number.isFinite(den+rz),'Kenar ağ koşulu');
    const alpha=rz/den;for(let i=1;i<n;i++){lambda[i]+=alpha*dir[i];res[i]-=alpha*q[i]}
    iter++;if(max(res)<=tol)break;z=pre(res);const next=dot(res,z);need(next>0&&Number.isFinite(next),'Kenar ağ artığı');
    dir=z.map((x,i)=>x+next/rz*dir[i]);rz=next;
   }
   need(max(res)<=tol,'Kenar ağ yakınsama');iterations.push(iter);
   for(const e of internal){const [a,b]=e.sides;e.flux[k]=e.target[k]+e.L*(lambda[a.cell]-lambda[b.cell])}
  }
  let maxCellRelative=0,rawSq=0,changeSq=0,rawJumpSq=0,rawBoundarySq=0;
  const weighted=v=>v.reduce((s,x,i)=>s+x*x/(i<3?1:coupleScaleM**2),0);
  for(const e of edges.values()){
   for(const [i,s] of e.sides.entries()){rawSq+=weighted(s.raw)/e.L;changeSq+=weighted(sub(scale(e.flux,i? -1:1),s.raw))/e.L}
   if(e.sides.length===2)rawJumpSq+=weighted(add(e.sides[0].raw,e.sides[1].raw))/e.L;else rawBoundarySq+=weighted(e.sides[0].raw)/e.L;
  }
  const cellRows=cells.map(c=>{
   const outward=c.edges.map(({e,side})=>scale(e.flux,e.sides[0]===side?1:-1)),sum=outward.reduce(add,c.ext.slice()),
    den=outward.reduce((v,x)=>add(v,x.map(Math.abs)),c.ext.map(Math.abs));
   maxCellRelative=Math.max(maxCellRelative,...sum.map((x,i)=>Math.abs(x)/Math.max(1,den[i],sourceScale[i]*1e-6)));
   return {partId:c.id,external:c.ext,outward,residual:sum};
  });
  need(maxCellRelative<1e-7&&[rawSq,changeSq,rawJumpSq,rawBoundarySq].every(Number.isFinite),'Kenar ağ bağımsız hücre toplamı');
  return {scope:'CONSERVATIVE_SHELL_EDGE_RESULTANT_NETWORK_DIAGNOSTIC',originM:o,elementCount:n,internalCount:internal.length,boundaryCount:boundary.length,
   sourceTotal:total,boundaryTotal,combinedSourceTotal:combined,sourceScale,iterations,work,maxCellRelative,relativeCorrection:Math.sqrt(changeSq/Math.max(1e-24,rawSq)),rawJumpNorm:Math.sqrt(rawJumpSq),rawBoundaryNorm:Math.sqrt(rawBoundarySq),
   cells:cellRows,edges:[...edges.values()].map(e=>({nodeIds:JSON.parse(e.key),parts:e.sides.map(s=>cells[s.cell].id),rawOutward:e.sides.map(s=>s.raw),outwardFromFirst:e.flux,lengthM:e.L})),
   algebraicCellBalance:true,zeroExteriorFluxAssumed:boundaryInput===null,physicalLoadDistributionVerified:false,stressFieldReconstructed:false,physicalEquilibriumVerified:false,designAllowed:false,rcTransferAllowed:false};
 }
 // Affine symmetric N/M tensors and affine Q on one triangle.
 // Edge moments are about the cell centroid, not a distant origin.
 // Project edge targets onto the attainable row space, then measure
 // the incompatible remainder; no physical admissibility is inferred.
 function affineShellCellFit(xy,raw,targets,ell){
  need(Array.isArray(xy)&&xy.length===3&&xy.every(p=>vector(p,2))&&Array.isArray(raw)&&raw.length===3&&raw.every(v=>vector(v,8))&&
   Array.isArray(targets)&&targets.length===3&&targets.every(v=>vector(v,6))&&Number.isFinite(ell)&&ell>0,'Afin kabuk hücre girdisi');
  const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(v=>v*k),max=v=>Math.max(...v.map(Math.abs)),
   c=xy.reduce((a,b)=>add(a,mul(b,1/3)),[0,0]),p=xy.map(x=>sub(x,c)),h=Math.max(norm(sub(p[0],p[1])),norm(sub(p[1],p[2])),norm(sub(p[2],p[0]))),
   area=(sub(p[1],p[0])[0]*sub(p[2],p[0])[1]-sub(p[1],p[0])[1]*sub(p[2],p[0])[0])/2;
  need(h>1e-10&&area/h**2>1e-8,'Afin kabuk hücre alanı');
  // Unknowns are the three vertex values per component, M scaled
  // by ell to keep the force/couple metric dimensionally consistent.
  const w=[1,1,1,ell,ell,ell,1,1],base=raw.flatMap(v=>v.map((x,j)=>x/w[j])),
   traction=(v,n)=>[v[0]*n[0]+v[2]*n[1],v[2]*n[0]+v[1]*n[1],v[6]*n[0]+v[7]*n[1],v[5]*n[0]+v[4]*n[1],-v[3]*n[0]-v[5]*n[1],0],
   unscale=x=>[0,1,2].map(i=>x.slice(i*8,i*8+8).map((v,j)=>v*w[j]));
  // Closed form integral of affine traction and its first moment.
  function integrate(v){
   return [[0,1],[1,2],[2,0]].map(([i,j])=>{
    const d=sub(p[j],p[i]),L=norm(d),n=[d[1]/L,-d[0]/L],a=traction(v[i],n),b=traction(v[j],n),
     f=mul(add(a.slice(0,3),b.slice(0,3)),L/2),
     couple=mul(add(a.slice(3),b.slice(3)),L/2),
     m=add(couple,mul(add(cross([...p[i],0],add(mul(a.slice(0,3),2),b.slice(0,3))),cross([...p[j],0],add(a.slice(0,3),mul(b.slice(0,3),2)))),L/6));
    return [...f,...m];
   });
  }
  const rowScale=Array.from({length:18},(_,i)=>i%6<3?1:1/h),
   B=Array.from({length:24},(_,j)=>integrate(unscale(Array.from({length:24},(_,i)=>i===j?1:0))).flat().map((v,i)=>v*rowScale[i])),
   rows=Array.from({length:18},(_,i)=>B.map(col=>col[i])),
   // Rank-revealing, twice reorthogonalized row Gram-Schmidt.
   // Solve least squares on the row-space basis using QR of the
   // 18 x rank matrix; preserve the null-space part of the raw field.
   pool=rows.map((v,i)=>({v:v.slice(),i})),basis=[],rankTol=1e-10*Math.max(...rows.map(norm));
  while(pool.length){pool.sort((a,b)=>norm(b.v)-norm(a.v));const x=pool.shift().v,mag=norm(x);if(mag<=rankTol)break;
   const q=mul(x,1/mag);basis.push(q);for(const r of pool)for(let k=0;k<2;k++)r.v=sub(r.v,mul(q,dot(q,r.v)));
  }
  const rank=basis.length;need(rank>0&&rank<=18,'Afin kabuk satır rankı');
  const target=targets.flat().map((v,i)=>v*rowScale[i]),rhs=sub(target,rows.map(r=>dot(r,base))),
   columns=basis.map(q=>rows.map(r=>dot(r,q))),Q=[],R=Array.from({length:rank},()=>Array(rank).fill(0));
  for(let j=0;j<rank;j++){
   let v=columns[j].slice();for(let pass=0;pass<2;pass++)for(let i=0;i<j;i++){const d=dot(Q[i],v);R[i][j]+=d;v=sub(v,mul(Q[i],d))}
   R[j][j]=norm(v);need(R[j][j]>rankTol,'Afin kabuk QR rankı');Q.push(mul(v,1/R[j][j]));
  }
  const y=Q.map(q=>dot(q,rhs)),coef=Array(rank).fill(0);
  for(let i=rank-1;i>=0;i--){coef[i]=(y[i]-R[i].slice(i+1).reduce((s,v,j)=>s+v*coef[i+j+1],0))/R[i][i]}
  const delta=basis.reduce((v,q,i)=>add(v,mul(q,coef[i])),Array(24).fill(0)),fitted=unscale(add(base,delta)),predicted=integrate(fitted),res=sub(predicted.flat(),targets.flat()).map((v,i)=>v*rowScale[i]),
   algebra=sub(rows.map(r=>dot(r,add(base,delta))),target),normal=Math.max(...columns.map(q=>Math.abs(dot(q,res))/Math.max(1,norm(q)*norm(res)))),
   integralError=max(sub(res,algebra))/Math.max(1,max(target)),relativeResidual=norm(res)/Math.max(1,norm(target)),relativeCorrection=norm(delta)/Math.max(1,norm(base));
  need(normal<1e-8&&integralError<1e-8&&[relativeResidual,relativeCorrection].every(Number.isFinite),'Afin kabuk QR/integral kontrolü');
  return {scope:'AFFINE_SYMMETRIC_SHELL_CELL_FIT_DIAGNOSTIC',rank,relativeResidual,relativeCorrection,normalError:normal,integralError,
   fitted,predicted,centroid:c,areaM2:area,edgeCompatible:relativeResidual<=1e-8,stressFieldVerified:false,designAllowed:false};
 }
 // Symmetric P2 N, P3 M, P2 Q. First impose differential balance
 // for affine force and in-plane couple densities; then fit integrated
 // edge targets in its null space. A drilling couple is NOT representable
 // by this symmetric shell model and is explicitly reported.
 function polynomialShellCellFit(xy,raw,targets,src,ell,capture=null){
  need(xy.length===3&&xy.every(p=>vector(p,2))&&raw.length===3&&raw.every(v=>vector(v,8))&&targets.length===3&&targets.every(v=>vector(v,6))&&src.length===3&&src.every(v=>vector(v,6))&&Number.isFinite(ell)&&ell>0,'Polinom kabuk girdisi');
  const c=xy[0].map((_,j)=>xy.reduce((s,p)=>s+p[j]/3,0)),p=xy.map(v=>sub(v,c)),a=sub(p[1],p[0]),b=sub(p[2],p[0]),D=a[0]*b[1]-a[1]*b[0],h=Math.max(norm(a),norm(b),norm(sub(a,b))),area=D/2;
  need(h>1e-10&&area/h**2>1e-8,'Polinom kabuk alanı');
  const grad=[[(a[1]-b[1])/D,(b[0]-a[0])/D],[b[1]/D,-b[0]/D],[-a[1]/D,a[0]/D]],
   fact=[1,1,2,6],basis=[],base=[],degrees=[2,2,2,3,3,3,2,2];
  for(let k=0;k<8;k++){const n=degrees[k],w=k>=3&&k<=5?ell:1;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const e=[i,j,n-i-j],factor=fact[n]/e.reduce((s,x)=>s*fact[x],1);basis.push({k,e,factor,w});base.push(e.reduce((s,x,m)=>s+x*raw[m][k]/n,0)/w)}}
  const N=basis.length,zero=()=>new Float64Array(N),dotv=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s},mag=a=>Math.sqrt(dotv(a,a)),axpy=(a,b,k)=>{for(let i=0;i<a.length;i++)a[i]+=k*b[i]},scaled=(a,k)=>Float64Array.from(a,x=>x*k);
  function evalBasis(q,t){const {e,factor,w}=q;let v=factor*w;for(let i=0;i<3;i++)v*=t[i]**e[i];let du=0,dv=0;for(let i=0;i<3;i++)if(e[i]){let d=factor*w*e[i];for(let j=0;j<3;j++)d*=t[j]**(e[j]-(i===j?1:0));du+=d*grad[i][0];dv+=d*grad[i][1]}return [v,du,dv]}
  const verts=[[1,0,0],[0,1,0],[0,0,1]],samples=[...verts,[.5,.5,0],[0,.5,.5],[.5,0,.5]],P=[],pr=[],E=[],er=[];
  function equations(t){
   const rows=Array.from({length:5},zero);
   basis.forEach((q,j)=>{const [v,u,w]=evalBasis(q,t);switch(q.k){case 0:rows[0][j]=u;break;case 1:rows[1][j]=w;break;case 2:rows[0][j]=w;rows[1][j]=u;break;case 3:rows[4][j]=-u;break;case 4:rows[3][j]=w;break;case 5:rows[3][j]=u;rows[4][j]=-w;break;case 6:rows[2][j]=u;rows[4][j]=-v;break;case 7:rows[2][j]=w;rows[3][j]=v;break}});
   return rows;
  }
  for(const [i,t] of samples.entries()){const rows=equations(t);for(let k=i<3?0:3;k<5;k++){P.push(rows[k]);pr.push(-t.reduce((s,x,j)=>s+x*src[j][k],0))}}
  // Edge integral, exact for the selected polynomial degrees.
  const quadrature=[[.5-Math.sqrt(3/5)/2,5/18],[.5,4/9],[.5+Math.sqrt(3/5)/2,5/18]];
  for(const [edge,[i,j]] of [[0,1],[1,2],[2,0]].entries()){
   const d=sub(p[j],p[i]),L=norm(d),nx=d[1]/L,ny=-d[0]/L,rows=Array.from({length:6},zero);
   for(const [u,w] of quadrature){const t=[0,0,0];t[i]=1-u;t[j]=u;const x=p[i][0]+u*d[0],y=p[i][1]+u*d[1];
    basis.forEach((q,k)=>{const v=evalBasis(q,t)[0]*L*w;let fx=0,fy=0,fz=0,mx=0,my=0;switch(q.k){case 0:fx=nx*v;break;case 1:fy=ny*v;break;case 2:fx=ny*v;fy=nx*v;break;case 3:my=-nx*v;break;case 4:mx=ny*v;break;case 5:mx=nx*v;my=-ny*v;break;case 6:fz=nx*v;break;case 7:fz=ny*v;break}
     rows[0][k]+=fx;rows[1][k]+=fy;rows[2][k]+=fz;rows[3][k]+=(mx+y*fz)/h;rows[4][k]+=(my-x*fz)/h;rows[5][k]+=(x*fy-y*fx)/h;});
   }
   for(let k=0;k<6;k++){E.push(rows[k]);er.push(targets[edge][k]/(k<3?1:h))}
  }
  // Pivoted row orthogonalization with RHS, giving the minimum
  // coefficient-norm particular solution relative to the raw field.
  const x=Float64Array.from(base),qP=[],pool=P.map((v,i)=>({v:scaled(v,1/mag(v)),rhs:(pr[i]-dotv(v,x))/mag(v)}));let pRank=0;
  while(pool.length){let j=0;for(let i=1;i<pool.length;i++)if(mag(pool[i].v)>mag(pool[j].v))j=i;const row=pool.splice(j,1)[0],m=mag(row.v);if(m<1e-10)break;
   const q=scaled(row.v,1/m),v=row.rhs/m;qP.push(q);pRank++;axpy(x,q,v);
   for(const s of pool)for(let pass=0;pass<2;pass++){const z=dotv(s.v,q);axpy(s.v,q,-z);s.rhs-=z*v}
  }
  const pError=Math.max(...P.map((v,i)=>Math.abs(dotv(v,x)-pr[i])/Math.max(1,Math.abs(pr[i]))));need(pError<1e-7,'Polinom kabuk diferansiyel rank/uyum');
  // Least squares in the PDE null space. The edge projection cannot
  // silently change the imposed differential equations.
  const nullRows=E.map(v=>{const z=v.slice();for(let pass=0;pass<2;pass++)for(const q of qP)axpy(z,q,-dotv(z,q));return z}),ePool=nullRows.map(v=>v.slice()),qE=[],eTol=1e-10*Math.max(...E.map(mag));
  while(ePool.length){let j=0;for(let i=1;i<ePool.length;i++)if(mag(ePool[i])>mag(ePool[j]))j=i;const v=ePool.splice(j,1)[0],m=mag(v);if(m<eTol)break;const q=scaled(v,1/m);qE.push(q);for(const s of ePool)for(let pass=0;pass<2;pass++)axpy(s,q,-dotv(s,q))}
  const rank=qE.length,cols=qE.map(q=>Float64Array.from(E,v=>dotv(v,q))),Q=[],R=Array.from({length:rank},()=>new Float64Array(rank)),rhs=Float64Array.from(er,(v,i)=>v-dotv(E[i],x));
  for(let j=0;j<rank;j++){const v=cols[j].slice();for(let pass=0;pass<2;pass++)for(let i=0;i<j;i++){const d=dotv(Q[i],v);R[i][j]+=d;axpy(v,Q[i],-d)}R[j][j]=mag(v);need(R[j][j]>eTol,'Polinom kabuk kenar rankı');Q.push(scaled(v,1/R[j][j]))}
  const z=new Float64Array(rank);for(let i=rank-1;i>=0;i--){let v=dotv(Q[i],rhs);for(let j=i+1;j<rank;j++)v-=R[i][j]*z[j];z[i]=v/R[i][i]}for(let i=0;i<rank;i++)axpy(x,qE[i],z[i]);
  const edgeResidual=Float64Array.from(er,(v,i)=>dotv(E[i],x)-v),relativeEdgeResidual=mag(edgeResidual)/Math.max(1,mag(er)),
   normalError=Math.max(0,...cols.map(q=>Math.abs(dotv(q,edgeResidual))/Math.max(1,mag(q)*mag(edgeResidual))));
  // Evaluate at a second set of points, including interior. Polynomial
  // degrees ensure the 3/6 collocation points determine the residual.
  let maxForce=0,maxMoment=0,maxDrilling=0,maxInPlaneMoment=0;
  for(const t of [...samples,[1/3,1/3,1/3],[.2,.3,.5],[.6,.1,.3]]){
   const f=equations(t).map((v,k)=>dotv(v,x)+t.reduce((s,u,i)=>s+u*src[i][k],0)),drill=t.reduce((s,u,i)=>s+u*src[i][5],0);
   maxForce=Math.max(maxForce,norm(f.slice(0,3)));maxInPlaneMoment=Math.max(maxInPlaneMoment,norm(f.slice(3)));maxDrilling=Math.max(maxDrilling,Math.abs(drill));maxMoment=Math.max(maxMoment,Math.hypot(f[3],f[4],drill));
  }
  const forceScale=Math.max(1,...src.map(v=>norm(v.slice(0,3)))),momentScale=Math.max(1,...src.map(v=>norm(v.slice(3))));
  need(normalError<1e-8&&maxForce<1e-7*forceScale&&maxInPlaneMoment<1e-7*momentScale&&[relativeEdgeResidual,maxDrilling].every(Number.isFinite),'Polinom kabuk denge denetimi');
  if(capture)capture({x,basis,constraints:[...qP,...qE],P,pr,E,er});
  return {scope:'POLYNOMIAL_SHELL_PDE_EDGE_FIT_DIAGNOSTIC',pRank,edgeRank:rank,relativeEdgeResidual,normalError,
   maxForcePDE:maxForce,maxMomentPDE:maxMoment,maxInPlaneMomentPDE:maxInPlaneMoment,maxDrillingPDE:maxDrilling,
   edgeCompatible:relativeEdgeResidual<=1e-8,sourceRepresentable:maxDrilling<=1e-8*momentScale,
   coefficients:basis.map((q,i)=>({component:q.k,exponents:q.e,value:x[i]*q.w})),
   physicalEquilibriumVerified:false,pointwiseEdgeContinuityVerified:false,designAllowed:false};
 }
 // Minimize the L2 jump of the five representable traction components
 // on shared edges. Fixed PDE and integrated edge constraints are
 // preserved through orthogonal null-space steps. Boundary traction is
 // measured separately, not optimized in this internal-edge experiment.
 function reducePolynomialTraceJumps(common,parts,byNode,fitData,ell){
  need(parts.length>0&&parts.length<=1500&&fitData.size===parts.length&&Number.isFinite(ell)&&ell>0,'Polinom iz ağı kapsamı');
  const A=common.axes,local=p=>A.slice(0,2).map(a=>dot(a,sub(p,common.originM))),
   edges=new Map(),cells=parts.map(p=>{const f=fitData.get(p.id);need(f&&f.x.length===60&&f.basis.length===60,'Polinom iz katsayı kapsamı');return {...f,id:p.id,xy:p.nodeIds.map(id=>local(byNode.get(id).xyzM)),ids:p.nodeIds,x:f.x.slice(),initial:f.x.slice()}}),
   dotv=(a,b)=>{let v=0;for(let i=0;i<a.length;i++)v+=a[i]*b[i];return v},axpy=(a,b,k)=>{for(let i=0;i<a.length;i++)a[i]+=k*b[i]},
   quad=[[.06943184420297371,.17392742256872693],[.33000947820757187,.32607257743127307],[.6699905217924281,.32607257743127307],[.9305681557970262,.17392742256872693]];
  for(const [ci,c] of cells.entries())for(const [i,j] of [[0,1],[1,2],[2,0]]){
   const ids=[c.ids[i],c.ids[j]],key=JSON.stringify(ids.slice().sort()),d=sub(c.xy[j],c.xy[i]),L=norm(d),n=[d[1]/L,-d[0]/L];
   need(L>1e-10,'Polinom iz kenar boyu');
   if(!edges.has(key))edges.set(key,{L,sides:[]});const e=edges.get(key);
   need(e.sides.length<2&&Math.abs(e.L-L)<1e-8,'Polinom iz topolojisi');
   const rows=quad.flatMap(([u,w])=>{
    const t=[0,0,0];const q=ids[0]<ids[1]?u:1-u;t[i]=1-q;t[j]=q;
    const r=Array.from({length:5},()=>new Float64Array(60)),s=Math.sqrt(L*w);
    c.basis.forEach((b,k)=>{const v=b.factor*b.w*s*b.e.reduce((v,e,i)=>v*t[i]**e,1),[nx,ny]=n;
     switch(b.k){case 0:r[0][k]=nx*v;break;case 1:r[1][k]=ny*v;break;case 2:r[0][k]=ny*v;r[1][k]=nx*v;break;case 3:r[4][k]=-nx*v/ell;break;case 4:r[3][k]=ny*v/ell;break;case 5:r[3][k]=nx*v/ell;r[4][k]=-ny*v/ell;break;case 6:r[2][k]=nx*v;break;case 7:r[2][k]=ny*v;break}
    });return r;
   });e.sides.push({ci,rows,n});
  }
  const inner=[...edges.values()].filter(e=>e.sides.length===2),length=inner.reduce((s,e)=>s+e.L,0);
  need(inner.every(e=>norm(e.sides[0].n.map((v,i)=>v+e.sides[1].n[i]))<1e-8),'Polinom iz ortak kenar yönü');
  const response=(e,vs,k)=>e.sides.reduce((s,v)=>s+dotv(v.rows[k],vs[v.ci]),0),
   obj=vs=>inner.reduce((s,e)=>{for(let k=0;k<20;k++)s+=response(e,vs,k)**2;return s},0),
   reference=inner.reduce((s,e)=>s+e.sides.reduce((u,v)=>u+v.rows.reduce((w,r)=>w+dotv(r,cells[v.ci].initial)**2,0),0),0),
   xs=cells.map(c=>c.x),initial=obj(xs),history=[initial];let work=0,iterations=0;
  // Eight bounded steepest-descent steps with exact quadratic line search.
  // The null-space projection protects BOTH previous constraint families.
  for(let it=0;it<8;it++){
   const g=cells.map(()=>new Float64Array(60));
   for(const e of inner)for(let k=0;k<20;k++){const v=response(e,xs,k);for(const s of e.sides)axpy(g[s.ci],s.rows[k],v)}
   for(const [i,c] of cells.entries())for(let pass=0;pass<2;pass++)for(const q of c.constraints)axpy(g[i],q,-dotv(g[i],q));
   work+=inner.length*20*60*6+cells.length*60*66*4;need(work<=250000000,'Polinom iz işlem bütçesi');
   let den=0,num=0;
   for(const e of inner)for(let k=0;k<20;k++){const ag=response(e,g,k);den+=ag*ag;num+=response(e,xs,k)*ag}
   if(den<=1e-24||num<=1e-24)break;
   const alpha=num/den;need(Number.isFinite(alpha)&&alpha>0,'Polinom iz adım koşulu');
   xs.forEach((v,i)=>axpy(v,g[i],-alpha));const next=obj(xs);need(next<=history.at(-1)+1e-10*Math.max(1,initial),'Polinom iz amaç artışı');history.push(next);iterations++;
  }
  let maxPdeDrift=0,maxEdgeDrift=0,maxCoefficientChange=0;
  for(const c of cells){
   const d=Float64Array.from(c.x,(v,i)=>v-c.initial[i]);
   for(const [i,p] of c.P.entries())maxPdeDrift=Math.max(maxPdeDrift,Math.abs(dotv(p,d))/Math.max(1,Math.abs(c.pr[i])));
   for(const [i,e] of c.E.entries())maxEdgeDrift=Math.max(maxEdgeDrift,Math.abs(dotv(e,d))/Math.max(1,Math.abs(c.er[i])));
   maxCoefficientChange=Math.max(maxCoefficientChange,Math.sqrt(dotv(d,d))/Math.max(1,Math.sqrt(dotv(c.initial,c.initial))));
  }
  need(maxPdeDrift<1e-8&&maxEdgeDrift<1e-8,'Polinom iz değişmez denklem denetimi');
  const exterior=[...edges.values()].filter(e=>e.sides.length===1),boundaryLength=exterior.reduce((s,e)=>s+e.L,0),boundaryChange=exterior.reduce((s,e)=>{const v=e.sides[0],c=cells[v.ci];return s+v.rows.reduce((u,r)=>u+(dotv(r,c.x)-dotv(r,c.initial))**2,0)},0);
  const final=history.at(-1),relativeBefore=Math.sqrt(initial/Math.max(1e-24,reference)),relativeAfter=Math.sqrt(final/Math.max(1e-24,reference));
  return {scope:'POLYNOMIAL_INTERNAL_TRACE_REDUCTION_DIAGNOSTIC',internalCount:inner.length,lengthM:length,iterations,work,relativeBefore,relativeAfter,
   rmsBefore:length?Math.sqrt(initial/length):0,rmsAfter:length?Math.sqrt(final/length):0,boundaryTraceChangeRms:boundaryLength?Math.sqrt(boundaryChange/boundaryLength):0,boundaryTraceVerified:false,history,maxPdeDrift,maxEdgeDrift,maxCoefficientChange,
   cells:cells.map(c=>({partId:c.id,coefficients:c.basis.map((q,i)=>({component:q.k,exponents:q.e,value:c.x[i]*q.w}))})),
   pointwiseEdgeContinuityVerified:false,physicalEquilibriumVerified:false,designAllowed:false};
 }
 function shellTensorCompatibility(common,parts,byNode,network,ledger,ell){
  need(network?.scope==='CONSERVATIVE_SHELL_EDGE_RESULTANT_NETWORK_DIAGNOSTIC'&&network.designAllowed===false&&samePoint(network.originM,common.originM)&&
   ledger?.scope==='ALGEBRAIC_SHELL_AFFINE_LOAD_LEDGER'&&samePoint(ledger.originM,common.originM)&&parts.length===network.elementCount,'Kabuk tensör kaynak kapsamı');
  const A=common.axes,o=common.originM,local=v=>A.map(a=>dot(a,v)),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),
   st=new Map(),ed=new Map(network.edges.map(e=>[JSON.stringify(e.nodeIds.slice().sort()),e])),loads=new Map(ledger.rows.map(r=>[r.partId,r]));
  for(const s of common.stations){if(!st.has(s.partId))st.set(s.partId,[]);st.get(s.partId).push(s)}
  const traceData=new Map();let compatible=0,maxResidual=0,maxCorrection=0,maxNormal=0,maxIntegral=0,maxForcePDE=0,maxMomentPDE=0,ranks={};
  const cells=parts.map(p=>{
   const xyz=p.nodeIds.map(id=>byNode.get(id).xyzM),xy=xyz.map(v=>local(sub(v,o)).slice(0,2)),c=mul(xyz.reduce(add,[0,0,0]),1/3),
    stations=st.get(p.id).slice().sort((a,b)=>a.at-b.at),mean=stations[0].values.map((_,j)=>stations.reduce((s,v)=>s+v.values[j]/3,0)),
    raw=stations.map(s=>s.values.map((v,j)=>2*v-mean[j])),
    targets=[[0,1],[1,2],[2,0]].map(([i,j])=>{
     const e=ed.get(JSON.stringify([p.nodeIds[i],p.nodeIds[j]].sort()));need(e&&e.parts.includes(p.id),'Kabuk tensör kenar aidiyeti');
     const v=mul(e.outwardFromFirst,e.parts[0]===p.id?1:-1),f=v.slice(0,3),m=sub(v.slice(3),cross(sub(c,o),f));return [...local(f),...local(m)];
    }),fit=affineShellCellFit(xy,raw,targets,ell);
   const a=sub(xy[1],xy[0]),b=sub(xy[2],xy[0]),D=a[0]*b[1]-a[1]*b[0],f=fit.fitted,
    du=f[0].map((v,j)=>((f[1][j]-v)*b[1]-(f[2][j]-v)*a[1])/D),
    dv=f[0].map((v,j)=>(a[0]*(f[2][j]-v)-b[0]*(f[1][j]-v))/D),
    densities=Object.values(loads.get(p.id).vertexDensityBySource),src=xyz.map((_,i)=>densities.reduce((v,d)=>add(v,d[i]),Array(6).fill(0))).map(v=>[...local(v.slice(0,3)),...local(v.slice(3))]);
   // Local differential equilibrium: div N/Q + force; div couple
   // plus e_u x traction_u + e_v x traction_v + applied couple.
   const residual=src.map((v,i)=>[du[0]+dv[2]+v[0],du[2]+dv[1]+v[1],du[6]+dv[7]+v[2],
    du[5]+dv[4]+f[i][7]+v[3],-du[3]-dv[5]-f[i][6]+v[4],v[5]]);
   const force=Math.max(...residual.map(v=>norm(v.slice(0,3)))),moment=Math.max(...residual.map(v=>norm(v.slice(3)))),polynomial=polynomialShellCellFit(xy,raw,targets,src,ell,v=>traceData.set(p.id,v));
   compatible+=fit.edgeCompatible?1:0;ranks[fit.rank]=(ranks[fit.rank]||0)+1;
   maxResidual=Math.max(maxResidual,fit.relativeResidual);maxCorrection=Math.max(maxCorrection,fit.relativeCorrection);maxNormal=Math.max(maxNormal,fit.normalError);maxIntegral=Math.max(maxIntegral,fit.integralError);maxForcePDE=Math.max(maxForcePDE,force);maxMomentPDE=Math.max(maxMomentPDE,moment);
   return {partId:p.id,...fit,polynomial,forcePDEResidualKNm2:force,momentPDEResidualKNm:moment};
  });
  const trace=parts.length<=1500?reducePolynomialTraceJumps(common,parts,byNode,traceData,ell):{scope:'POLYNOMIAL_INTERNAL_TRACE_REDUCTION_DIAGNOSTIC',status:'NOT_RUN_CELL_BUDGET',pointwiseEdgeContinuityVerified:false,designAllowed:false};
  return {scope:'AFFINE_SYMMETRIC_SHELL_TENSOR_COMPATIBILITY_DIAGNOSTIC',trace,cellCount:cells.length,compatible,ranks,maxResidual,maxCorrection,maxNormal,maxIntegral,maxForcePDE,maxMomentPDE,cells,polynomial:{compatible:cells.filter(c=>c.polynomial.edgeCompatible).length,representable:cells.filter(c=>c.polynomial.sourceRepresentable).length,maxEdgeResidual:Math.max(...cells.map(c=>c.polynomial.relativeEdgeResidual)),maxForcePDE:Math.max(...cells.map(c=>c.polynomial.maxForcePDE)),maxMomentPDE:Math.max(...cells.map(c=>c.polynomial.maxMomentPDE)),maxInPlaneMomentPDE:Math.max(...cells.map(c=>c.polynomial.maxInPlaneMomentPDE)),maxDrillingPDE:Math.max(...cells.map(c=>c.polynomial.maxDrillingPDE)),ranks:[...new Set(cells.map(c=>c.polynomial.pRank+':'+c.polynomial.edgeRank))]},
   stressFieldVerified:false,physicalEquilibriumVerified:false,designAllowed:false,rcTransferAllowed:false};
 }
 function wallEdgeNetworkAudit(sol){
  const transfer=wallFoundationTransfer(sol),inv=sol.meshInventory,ac=sol.actions,byNode=new Map(inv.nodes.map(n=>[n.id,n])),recovered=new Map(ac.shells.map(s=>[s.id,s]));
  return {scope:'WALL_EDGE_NETWORK_AUDIT_DIAGNOSTIC',designAllowed:false,walls:transfer.walls.map(w=>{
   const parts=inv.parts.filter(p=>p.element===w.wall).map(p=>({...p,stations:p.stations.map((s,i)=>({...s,values:recovered.get(p.id).stations[i].values}))})),
    ids=new Set(parts.flatMap(p=>p.nodeIds)),shared=new Set(inv.parts.filter(p=>p.element!==w.wall).flatMap(p=>p.nodeIds)),
    common=shellCommonAxes(parts,byNode),ctx={scope:'SELECTED_SHELL_LOAD_CONTEXT',designAllowed:false,weights:sol.weights,
     sharedShellNodes:[...ids].filter(id=>shared.has(id)),surfaceLoads:ac.surfaceLoads.filter(l=>l.element===w.wall),nodalBalances:[...ids].map(id=>nodeBalance(ac,byNode.get(id)))},
    ledger=shellAffineLoadLedger(common,parts,byNode,ctx),network=conservativeShellEdgeNetwork(common,parts,byNode,ledger,parts[0].shellThicknessM),split=splitShellBoundaryLoads(common,parts,byNode,ctx),boundaryNetwork=conservativeShellEdgeNetwork(common,parts,byNode,split.interior,parts[0].shellThicknessM,split);
   const tensor=shellTensorCompatibility(common,parts,byNode,boundaryNetwork,split.interior,parts[0].shellThicknessM);
   return {wall:w.wall,tensor,boundaryNetwork,boundarySplit:{maxNodalError:split.maxNodalError,maxResultantError:split.maxResultantError,boundaryNodeCount:split.boundaryNodeCount,boundaryTotal:split.boundaryTotal},ledger:{maxLocalRelative:ledger.maxLocalRelative,maxNodalRelative:ledger.maxNodalRelative,maxResultantRelative:ledger.maxResultantRelative},network};
  })};
 }
 function wallBaseSectionAudit(sol,heights){
  need(Array.isArray(heights)&&heights.length>0&&heights.length<=8&&heights.every((x,i)=>Number.isFinite(x)&&x>0&&(i===0||x>heights[i-1])),'Perde kesit yükseklikleri');
  const transfer=wallFoundationTransfer(sol),inv=sol.meshInventory,ac=sol.actions,byNode=new Map(inv.nodes.map(n=>[n.id,n])),
   recovered=new Map(ac.shells.map(s=>[s.id,s])),loads=new Map(ac.surfaceLoads.map(l=>[l.id,l])),zero=()=>Array(6).fill(0),
   add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,k)=>a.map(x=>x*k);
  const walls=[];
  for(const w of transfer.walls){
   const raw=inv.parts.filter(p=>p.element===w.wall),parts=raw.map(p=>({...p,stations:p.stations.map((s,i)=>({...s,values:recovered.get(p.id).stations[i].values}))})),
    ids=new Set(parts.flatMap(p=>p.nodeIds)),shared=new Set(inv.parts.filter(p=>p.element!==w.wall).flatMap(p=>p.nodeIds)),
    common=shellCommonAxes(parts,byNode),patch=recoverShellPatch(common,parts,byNode),A=common.axes,o=w.originM,axis=w.axes[0],
    wallNodes=[...ids].map(id=>byNode.get(id)),zmax=Math.max(...wallNodes.map(n=>n.xyzM[2]-o[2])),
    u=wallNodes.map(n=>dot(sub(n.xyzM,o),axis)),umin=Math.min(...u),umax=Math.max(...u),length=umax-umin,
    d=Math.abs(A[0][2])>.999999?0:1,dir=A[d][2],t=1-d;
   need(length>0&&zmax>0&&Math.abs(Math.abs(dir)-1)<1e-8&&Math.abs(dot(A[t],axis))>1-1e-8&&
    wallNodes.every(n=>!shared.has(n.id)&&n.xyzM[2]>=o[2]-1e-8),'Perde dikdörtgen/kapsam');
   const totalArea=parts.reduce((s,p)=>{const x=p.nodeIds.map(id=>byNode.get(id).xyzM);return s+norm(cross(sub(x[1],x[0]),sub(x[2],x[0])))/2},0);
   need(Math.abs(totalArea-length*zmax)<=1e-7*totalArea,'Perde dikdörtgen alanı');
   const local=v=>[...w.axes.map(a=>dot(a,v.slice(0,3))),...w.axes.map(a=>dot(a,v.slice(3)))],
    shift=(v,p)=>[...v.slice(0,3),...add(v.slice(3),cross(sub(p,o),v.slice(0,3)))];
   const cuts=[];
   for(const height of heights){
    need(height<zmax-1e-8,'Perde kesiti yükseklik sınırı');
    const z=o[2]+height,center=[o[0],o[1],z],offset=dot(sub(center,common.originM),A[d]),originShift=dot(sub(center,common.originM),A[t]),
     rawCut=shellCut(common,parts,byNode,d===0?'u':'v',offset,originShift),patchCut=shellCut(patch.common,parts,byNode,d===0?'u':'v',offset,originShift);
    need([rawCut,patchCut].every(c=>c.gapsM.length===0&&Math.abs(c.lengthM-length)<1e-7*length&&samePoint(c.originM,center)),'Tam perde kesit uzunluğu');
    const groups=Object.fromEntries(['surface','frame','point','horizontal','contact','constraint','otherConstraint','base'].map(k=>[k,zero()]));
    let area=0;
    for(const p of parts){
     const xyz=p.nodeIds.map(id=>byNode.get(id).xyzM),poly=[];
     for(let i=0;i<3;i++){const a=xyz[i],b=xyz[(i+1)%3],da=z-a[2],db=z-b[2];
      if(da>=0)poly.push(a);if((da>=0)!==(db>=0)){const q=da/(da-db);poly.push(add(scale(a,1-q),scale(b,q)))}}
     const l=loads.get(p.id);need(l?.element===w.wall&&vector(l.qG,3)&&vector(l.qQ,3),'Perde yüzey yükü kaynağı');
     const q=add(scale(l.qG,sol.weights.G),scale(l.qQ,sol.weights.Q));
     for(let j=1;j+1<poly.length;j++){const tri=[poly[0],poly[j],poly[j+1]],ar=norm(cross(sub(tri[1],tri[0]),sub(tri[2],tri[0])))/2,
      centroid=scale(tri.reduce(add,[0,0,0]),1/3);
      area+=ar;groups.surface=add(groups.surface,shift([...scale(q,ar),0,0,0],centroid))}
    }
    need(Math.abs(area-length*height)<=1e-7*area,'Perde kesit altı alanı');
    for(const n of wallNodes)if(n.xyzM[2]<z){
     const b=nodeBalance(ac,n);
     for(const [k,sgn] of [['frame',-1],['point',1],['horizontal',-1],['contact',1],['constraint',1]])groups[k]=add(groups[k],scale(shift(b[k],n.xyzM),sgn));
    }
    groups.base=w.wallAction.slice();groups.otherConstraint=add(groups.constraint,scale(groups.base,-1));
    const external=['surface','frame','point','horizontal','contact','base','otherConstraint'].reduce((v,k)=>add(v,groups[k]),zero()),
     raw=shift(scale([...rawCut.Fglobal,...rawCut.Mglobal],dir),center),
     smoothed=shift(scale([...patchCut.Fglobal,...patchCut.Mglobal],dir),center),
     required=scale(external,-1);
    // Use wall thickness as the explicit force/couple norm scale. Keep
    // the raw integral, projection, and physical validation distinct.
    const line=rawCut.segments.map(s=>{
     const x=[s.startM,s.endM].map(p=>dot(sub(p,o),axis)),
      ends=s.tractionEnds.map(e=>{const f=w.axes.map(a=>dir*dot(a,e.force)),c=w.axes.map(a=>dir*dot(a,e.couple));
       need(Math.abs(c[1])<=1e-8*Math.max(1,norm(c)),'Perde çizgi normal çifti');return [...f,c[0],c[2]]});
     return x[0]<x[1]?{partId:s.partId,x,ends}:{partId:s.partId,x:x.reverse(),ends:ends.reverse()};
    }),balanced=balancedWallLine(line,local(required),length,height,parts[0].shellThicknessM);
    need(balanced.originalResultant.every((x,i)=>Math.abs(x-local(raw)[i])<=1e-7*Math.max(1,Math.abs(x),Math.abs(local(raw)[i]))),'Perde çizgi ham kaynak integrali');
    cuts.push({balanced,heightM:height,lengthM:length,areaBelowM2:area,originM:o,groups,requiredLocal:local(required),rawLocal:local(raw),patchLocal:local(smoothed),
     rawResidualLocal:local(add(raw,external)),patchResidualLocal:local(add(smoothed,external)),
     maxIntegralError:Math.max(rawCut.maxIntegralError,patchCut.maxIntegralError),designAllowed:false,physicalFreebodyVerified:false});
   }
   walls.push({wall:w.wall,originM:o,axes:w.axes,cuts});
  }
  return {scope:'WALL_BASE_SECTION_FREEBODY_DIAGNOSTIC',walls,designAllowed:false,physicalJointCapacityVerified:false,rcTransferAllowed:false};
 }
 function continuousLocalBalance(sol,common,parts,nodes,cut,patchCut,pressure,column){
  need(sol?.scope==='ACTIVE_PROJECT_CONTINUOUS_CONTACT_DIAGNOSTIC'&&sol.designAllowed===false&&sol.continuousContactSolved===true&&
   sol.actions?.scope==='CONTINUOUS_CONTACT_ELASTIC_ACTIONS_DIAGNOSTIC'&&vector(pressure,6)&&
   column?.scope==='SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC'&&samePoint(column.originM,cut.centerM)&&samePoint(cut.centerM,patchCut.centerM),
   'Sürekli yerel denge kaynak kapsamı');
  const ac=sol.actions,inv=sol.meshInventory,A=common.axes,o=common.originM,center=cut.centerM,[u0,u1,v0,v1]=cut.boundsM,
   tol=1e-7*Math.max(1,u1-u0,v1-v0),zero=()=>Array(6).fill(0),add=(a,b)=>a.map((v,i)=>v+b[i]),
   ids=new Set(parts.flatMap(p=>p.nodeIds)),shared=new Set(inv.parts.filter(p=>p.kind==='shell'&&p.element!==sol.raft).flatMap(p=>p.nodeIds)),
   loads=new Map(ac.surfaceLoads.map(l=>[l.id,l])),groups=Object.fromEntries(['surface','frame','point','horizontal','constraint','column','otherConstraint','contact'].map(k=>[k,zero()]));
  need(loads.size===ac.surfaceLoads.length,'Sürekli yüzey yük kimliği');
  function accumulate(k,pos,v,sign=1){
   need(vector(pos,3)&&vector(v,6),'Sürekli yerel yük vektörü');
   const moment=cross(sub(pos,center),v.slice(0,3));
   for(let i=0;i<6;i++)groups[k][i]+=sign*(v[i]+(i>=3?moment[i-3]:0));
  }
  for(const p of cut.clipped){
   const l=loads.get(p.partId);need(l&&l.element===sol.raft&&vector(l.qG,3)&&vector(l.qQ,3),'Sürekli yerel yüzey yük aidiyeti');
   accumulate('surface',p.centroidM,[...l.qG.map((v,i)=>p.areaM2*(sol.weights.G*v+sol.weights.Q*l.qQ[i])),0,0,0]);
  }
  const inside=new Set();
  for(const id of ids){
   const n=nodes.get(id),[u,v]=A.slice(0,2).map(a=>dot(a,sub(n.xyzM,o)));
   if(u<u0-tol||u>u1+tol||v<v0-tol||v>v1+tol)continue;
   need(Math.min(u-u0,u1-u,v-v0,v1-v)>tol&&!shared.has(id),'Sürekli yerel düğüm sınırı/ortak kabuk');
   inside.add(id);const b=nodeBalance(ac,n);
   for(const [k,sign] of [['frame',-1],['point',1],['horizontal',-1],['constraint',1]])accumulate(k,n.xyzM,b[k],sign);
  }
  need(column.masterActions.every(t=>inside.has(t.nodeId)),'Kolon etkisinin tamamı çevre içinde değil');
  groups.column=column.raftAction.slice();groups.otherConstraint=groups.constraint.map((v,i)=>v-groups.column[i]);groups.contact=pressure.slice();
  const external=['surface','frame','point','horizontal','column','otherConstraint','contact'].reduce((v,k)=>add(v,groups[k]),zero()),
   requiredCut=external.map(v=>-v),raw=[...cut.Fglobal,...cut.Mglobal],patch=[...patchCut.Fglobal,...patchCut.Mglobal],
   rawResidual=add(raw,external),patchResidual=add(patch,external);
  const rawIdentity=localShellBalance(common,parts,nodes,cut.boundsM),
   rel=(v,b)=>v.map((x,i)=>Math.abs(x)/Math.max(1,Math.abs(b[i])+Math.abs(external[i])));
  return {scope:'CONTINUOUS_CONTACT_LOCAL_FREEBODY_DIAGNOSTIC',originM:center,groups,external,requiredCut,rawResidual,patchResidual,
   rawRelative:rel(rawResidual,raw),patchRelative:rel(patchResidual,patch),rawIdentityError:rawIdentity.maxIdentityError,
   rawInternalJump:rawIdentity.internalJump,insideNodeCount:inside.size,designAllowed:false,
   physicalFreebodyVerified:false,punchingTransferAllowed:false};
 }
 function continuousMeshSample(input,hCm,g,q,probe=null){
  need(Number.isFinite(hCm)&&hCm>=60&&hCm<=200,'Sürekli temas ağ boyutu');
  const trial=JSON.parse(JSON.stringify(input));trial.static.h=hCm;
  const sol=solveContinuousRaft(trial,g,q),inv=sol.meshInventory,ac=sol.actions,
   nodes=new Map(inv.nodes.map(n=>[n.id,n])),byDof=new Map(inv.nodes.map(n=>[n.dofs[2],n])),
   ss=new Map(ac.shells.map(v=>[v.id,v])),raw=inv.parts.filter(p=>p.element===sol.raft),
   parts=raw.map(p=>({...p,stations:p.stations.map((s,i)=>({...s,values:ss.get(p.id).stations[i].values}))})),
   common=shellCommonAxes(parts,nodes),ks=inv.contactInventory[0].k/inv.contactInventory[0].area;
  // This auxiliary nodal law is only an input to the signed-settlement
  // geometry integrator. It is NOT the consistent solution reaction vector.
  const auxiliary={scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',designAllowed:false,
   points:inv.contactInventory.map(s=>{const n=byDof.get(s.dof),d=-sol.displacements[s.dof-1],p=ks*Math.max(0,d);
    return {id:n.id,dof:s.dof,xyzM:n.xyzM,downM:d,areaM2:s.area,springKNm:s.k,reactionKN:p*s.area,pressureKPa:p,state:d>0?'COMPRESSION':'OPEN'}}),
   triangles:raw.map(p=>({id:p.id,nodeIds:p.nodeIds,xyzM:p.nodeIds.map(id=>nodes.get(id).xyzM)}))};
  const front=raftContactFront(auxiliary,common),shift=(v,old,origin)=>[...v.slice(0,3),...v.slice(3).map((x,i)=>x+cross(sub(old,origin),v.slice(0,3))[i])],
   pressure=shift(front.full.pressureResultant,front.originM,[0,0,0]);
  need(pressure.every((v,i)=>Math.abs(v-sol.global.vertical[i])<=1e-7*Math.max(1,Math.abs(v),Math.abs(sol.global.vertical[i]))),'Sürekli basınç bağımsız bileşkesi');
  let local=null;
  if(probe){
   const cs=columnPerimeterCandidates(inv,{cls:'raft',parts:raw},common),matches=cs.candidates.filter(c=>c.element===probe.columnId);
   need(matches.length===1,'Sürekli temas kolon adayı');
   const c=matches[0],audit=liveGravity69j.constraintRowsAudit(inv.constraintInventory.rows,sol.displacements,sol.constraintReaction),
    t=columnTransfer(ac,inv,c,audit),b=columnPerimeterBounds(c,common,probe.offsetM),
    cut=shellPerimeter(common,parts,nodes,b),patch=recoverShellPatch(common,parts,nodes),pc=shellPerimeter(patch.common,parts,nodes,b),
    inner=raftContactFront(auxiliary,common,b);
   const [u0,u1,v0,v1]=b,corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>common.originM.map((x,i)=>x+u*common.axes[0][i]+v*common.axes[1][i])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
   local={columnId:c.element,originM:c.projectedM,cornersGlobalM:corners.flat(),areaM2:cut.areaM2,
    column:t.raftAction,rawCut:shift([...cut.Fglobal,...cut.Mglobal],cut.centerM,c.projectedM),
    patchCut:shift([...pc.Fglobal,...pc.Mglobal],pc.centerM,c.projectedM),
    pressure:shift(inner.inside.pressureResultant,inner.originM,c.projectedM)};
   local.freebody=continuousLocalBalance(sol,common,parts,nodes,cut,pc,local.pressure,t);
  }
  const physical=JSON.parse(JSON.stringify(trial));delete physical.static.h;
  const family=JSON.parse(JSON.stringify(trial));if(family.meshRefinement)delete family.meshRefinement.levels;
  return {refinementFamilyHash:trial.meshRefinement?inputHash(family):null,scope:'CONTINUOUS_CONTACT_MESH_SAMPLE_DIAGNOSTIC',modelHash:sol.modelHash,physicalInputHash:inputHash(physical),raft:sol.raft,
   weights:[g,q],hCm,refinementAudit:sol.refinementAudit,triangles:sol.triangles,dofs:sol.dofs,areaM2:sol.areaM2,compressionAreaM2:sol.compressionAreaM2,
   gapAreaM2:front.full.gapAreaM2,frontLengthM:front.frontLengthM,
   maxSettlementM:Math.max(0,...auxiliary.points.map(p=>p.downM)),maxGapM:Math.max(0,...auxiliary.points.map(p=>-p.downM)),
   contactEnergyKNm:sol.contactEnergyKNm,applied:sol.global.applied,pressure,local,iterations:sol.iterations,
   equilibriumError:sol.equilibriumError,solverStats:{...sol.stats},designAllowed:false};
 }
 // Compare only refinements of the same source geometry and load case.
 // The experiment may have two or three levels. Missing levels are not
 // silently treated as successful convergence.
 function compareContinuousRefinements(rows,tol){
  need(Array.isArray(rows)&&rows.length>=2&&rows.length<=3&&tol&&Number.isFinite(tol.relative)&&tol.relative>0&&tol.relative<=.2&&
   ['areaFloorM2','lengthFloorM','displacementFloorM','energyFloorKNm','forceFloorKN','momentFloorKNm'].every(k=>Number.isFinite(tol[k])&&tol[k]>0),'Yerel sıklaştırma açık toleransları');
  const first=rows[0],near=(a,b)=>vector(a,b.length)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-8*Math.max(1,Math.abs(v),Math.abs(b[i]))),
   scalar={compressionAreaM2:tol.areaFloorM2,gapAreaM2:tol.areaFloorM2,frontLengthM:tol.lengthFloorM,maxSettlementM:tol.displacementFloorM,maxGapM:tol.displacementFloorM,contactEnergyKNm:tol.energyFloorKNm};
  for(const [i,r] of rows.entries()){
   const a=r.refinementAudit;
   need(r.scope==='CONTINUOUS_CONTACT_MESH_SAMPLE_DIAGNOSTIC'&&r.designAllowed===false&&typeof r.refinementFamilyHash==='string'&&
    r.refinementFamilyHash===first.refinementFamilyHash&&r.modelHash===first.modelHash&&r.raft===first.raft&&r.hCm===first.hCm&&
    near(r.weights,first.weights)&&near(r.applied,first.applied)&&near([r.areaM2],[first.areaM2])&&vector(r.pressure,6)&&
    ['COLUMN_FOOTPRINT_LOCAL_REFINEMENT_DIAGNOSTIC','COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC'].includes(a?.scope)&&a.designAllowed===false&&a.levels===i&&
    Number.isSafeInteger(r.triangles)&&r.triangles>0&&Number.isSafeInteger(r.dofs)&&r.dofs>0&&
    Number.isFinite(r.equilibriumError)&&r.equilibriumError<=1e-8&&Number.isFinite(r.solverStats?.work)&&r.solverStats.work<=r.solverStats.limit&&
    Object.keys(scalar).every(k=>Number.isFinite(r[k])&&r[k]>=0)&&!!r.local===!!first.local,'Yerel sıklaştırma fiziksel kapsamı');
   if(i)need(r.triangles>rows[i-1].triangles&&r.dofs>rows[i-1].dofs,'Yerel sıklaştırma artışı');
   if(r.local)need(r.local.columnId===first.local.columnId&&near(r.local.originM,first.local.originM)&&near(r.local.cornersGlobalM,first.local.cornersGlobalM)&&
    ['column','rawCut','patchCut','pressure'].every(k=>vector(r.local[k],6)),'Yerel sıklaştırma sabit çevresi');
  }
  const pairs=rows.slice(1).map((b,i)=>{
   const a=rows[i],rel=(x,y,f)=>Math.abs(y-x)/Math.max(f,Math.abs(x),Math.abs(y)),components={};
   for(const [k,f] of Object.entries(scalar))components[k]=[rel(a[k],b[k],f)];
   for(const k of ['pressure',...(a.local?['column','rawCut','patchCut','localPressure']:[])]){
    const v=k==='pressure'?a.pressure:a.local[k==='localPressure'?'pressure':k],w=k==='pressure'?b.pressure:b.local[k==='localPressure'?'pressure':k];
    components[k]=v.map((x,j)=>rel(x,w[j],j<3?tol.forceFloorKN:tol.momentFloorKNm));
   }
   const maxRelative=Math.max(...Object.values(components).flat());
   return {fromLevel:i,toLevel:i+1,components,maxRelative,withinTolerance:maxRelative<=tol.relative};
  });
  return {scope:'CONTINUOUS_LOCAL_REFINEMENT_SENSITIVITY_DIAGNOSTIC',pairs,tolerances:{...tol},completedLevels:rows.length,
   lastPairWithinTolerance:pairs.at(-1).withinTolerance,allPairsWithinTolerance:pairs.every(p=>p.withinTolerance),
   threeLevelsAvailable:rows.length===3,meshConvergenceProven:false,designAllowed:false,punchingTransferAllowed:false};
 }
 function continuousMeshSensitivity(rows,tol){
  need(Array.isArray(rows)&&rows.length===3&&tol&&Number.isFinite(tol.relative)&&tol.relative>0&&tol.relative<=.2&&
   ['areaFloorM2','lengthFloorM','displacementFloorM','energyFloorKNm','forceFloorKN','momentFloorKNm'].every(k=>Number.isFinite(tol[k])&&tol[k]>0),'Sürekli ağ açık toleransları');
  const first=rows[0],near=(a,b)=>vector(a,b.length)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-8*Math.max(1,Math.abs(v),Math.abs(b[i]))),
   fields={compressionAreaM2:tol.areaFloorM2,gapAreaM2:tol.areaFloorM2,frontLengthM:tol.lengthFloorM,maxSettlementM:tol.displacementFloorM,maxGapM:tol.displacementFloorM,contactEnergyKNm:tol.energyFloorKNm};
  for(const [i,r] of rows.entries()){
   need(r.scope==='CONTINUOUS_CONTACT_MESH_SAMPLE_DIAGNOSTIC'&&r.designAllowed===false&&r.modelHash===first.modelHash&&r.physicalInputHash===first.physicalInputHash&&r.raft===first.raft&&
    near(r.weights,first.weights)&&near(r.applied,first.applied)&&near([r.areaM2],[first.areaM2])&&vector(r.pressure,6)&&
    Object.keys(fields).every(k=>Number.isFinite(r[k])&&r[k]>=0)&&!!r.local===!!first.local,'Sürekli ağ fiziksel kapsamı');
   if(r.local)need(r.local.columnId===first.local.columnId&&near(r.local.originM,first.local.originM)&&near(r.local.cornersGlobalM,first.local.cornersGlobalM)&&
    ['column','rawCut','patchCut','pressure'].every(k=>vector(r.local[k],6)),'Sürekli ağ sabit çevre kapsamı');
   if(i)need(r.hCm<rows[i-1].hCm&&r.triangles>rows[i-1].triangles,'Sürekli ağ sıklaştırma');
  }
  const pairs=rows.slice(1).map((b,i)=>{const a=rows[i],rel=(x,y,f)=>Math.abs(y-x)/Math.max(f,Math.abs(x),Math.abs(y)),components={};
   for(const [k,f] of Object.entries(fields))components[k]=[rel(a[k],b[k],f)];
   for(const k of ['pressure',...(a.local?['column','rawCut','patchCut','localPressure']:[])]){
    const v=k==='pressure'?a.pressure:a.local[k==='localPressure'?'pressure':k],w=k==='pressure'?b.pressure:b.local[k==='localPressure'?'pressure':k];
    components[k]=v.map((x,j)=>rel(x,w[j],j<3?tol.forceFloorKN:tol.momentFloorKNm));
   }
   const maxRelative=Math.max(...Object.values(components).flat());
   return {fromHCm:a.hCm,toHCm:b.hCm,components,maxRelative,withinTolerance:maxRelative<=tol.relative};
  });
  return {scope:'CONTINUOUS_CONTACT_MESH_SENSITIVITY_DIAGNOSTIC',rows,pairs,tolerances:{...tol},lastPairWithinTolerance:pairs[1].withinTolerance,
   allPairsWithinTolerance:pairs.every(p=>p.withinTolerance),meshConvergenceProven:false,designAllowed:false,punchingTransferAllowed:false};
 }
 function foundationView(r,selected,byNode,parts,inv){
  need(selected.cls==='raft'&&selected.kind==='shell','Radye eleman sınıfı');
  const ids=new Set(selected.parts.flatMap(p=>p.nodeIds)),byDof=new Map([...ids].map(id=>[byNode.get(id).dofs[2],byNode.get(id)]));
  const contacts=r.contacts.filter(c=>c.element===selected.id),seen=new Set();
  need(contacts.length>0&&contacts.length<=5000,'Radye temas kapsamı');
  const points=contacts.map(c=>{
   const n=byDof.get(c.dof);need(n&&!seen.has(n.id),'Radye temas/düğüm kimliği');seen.add(n.id);
   const uz=r.displacements[c.dof-1];
   need(Number.isFinite(uz)&&Number.isFinite(c.downM)&&Math.abs(c.downM+uz)<1e-9,'Radye oturma kaydı');
   return {id:n.id,dof:c.dof,xyzM:n.xyzM.slice(),uzM:uz,downM:c.downM,areaM2:c.area,
    reactionKN:c.reactionKN,pressureKPa:c.pressureKPa,state:c.state,springKNm:c.k};
  });
  const summary=r.globalAudit.foundation.find(f=>f.id===selected.id);
  need(summary&&summary.nodeCount===points.length&&summary.openCount===points.filter(p=>p.state==='OPEN').length,'Radye temel özeti');
  const area=points.reduce((a,p)=>a+p.areaM2,0),reaction=points.reduce((a,p)=>a+p.reactionKN,0),
   peak=points.reduce((a,p)=>Math.max(a,p.pressureKPa),0);
  const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
  need(near(area,summary.areaM2)&&near(reaction,summary.reactionKN)&&near(peak,summary.peakNodalPressureKPa),'Radye toplam kayıt');
  const triangles=selected.parts.map(p=>({id:p.id,nodeIds:p.nodeIds.slice(),xyzM:p.nodeIds.map(id=>byNode.get(id).xyzM.slice())}));
  const stations=parts.flatMap(p=>p.stations.map(v=>({partId:p.id,at:v.at,xyzM:v.xyzM,axes:p.axes,values:v.values})));
  const extrema=Object.fromEntries(shellOrder.map((k,i)=>{
   // Local axes may differ: report raw local extrema with axes, not common-direction design demand.
   let min=stations[0],max=stations[0];
   for(const st of stations){if(st.values[i]<min.values[i])min=st;if(st.values[i]>max.values[i])max=st}
   return [k,{min:{...min,value:min.values[i]},max:{...max,value:max.values[i]}}];
  }));
  const maxDown=points.reduce((a,p)=>p.downM>a.downM?p:a,points[0]),minDown=points.reduce((a,p)=>p.downM<a.downM?p:a,points[0]);
  const uplift=contactAudit(r,inv).groups.find(g=>g.element===selected.id);
  need(uplift,'Radye ayrılma kaydı');
  return {scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',element:selected.id,points,triangles,stations,summary,uplift,
   nonContactMeshNodes:[...ids].filter(id=>!seen.has(id)),maxDown,minDown,localComponentExtrema:extrema,
   order:shellOrder.slice(),units:shellUnits.slice(),designAllowed:false,geotechnicalCapacityVerified:false,
   continuousPressureVerified:false,commonAxisShellDemandVerified:false};
 }
 // On-demand, read-only candidate. Do not allocate forces to dependent
 // rows, or identify a row as a physical support from its type label.
 function constraintInspection(r,inv,selectedNodes,existingAudit=null){
  const ci=inv.constraintInventory;
  need(ci&&Array.isArray(ci.rows)&&ci.rows.length<=12000&&ci.rowTerms<=100000&&
   ci.rows.reduce((v,row)=>v+row.terms.length,0)===ci.rowTerms&&inputHash(ci.rows)===ci.hash,'MPC özgün satır kaydı yok veya değişti');
  const audit=existingAudit??liveGravity69j.constraintRowsAudit(ci.rows,r.displacements,r.constraintReactions);
  const byDof=new Map();for(const n of inv.nodes)n.dofs.forEach((d,i)=>byDof.set(d,{nodeId:n.id,xyzM:n.xyzM,i}));
  const picked=[],totals=new Map(),total=Array(6).fill(0),abs=Array(6).fill(0);
  let touchingRows=0,shownTerms=0;
  const order=['Fx','Fy','Fz','Mx','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
  for(const row of audit.rows){
   const resultant=Array(6).fill(0);
   const terms=row.terms.map(t=>{
    const n=byDof.get(t.dof);need(n,'MPC düğüm aidiyeti');
    const v=Array(6).fill(0);v[n.i]=t.reaction;
    const moment=cross(n.xyzM,v.slice(0,3));for(let i=0;i<3;i++)v[i+3]+=moment[i];
    v.forEach((x,i)=>{resultant[i]+=x;abs[i]+=Math.abs(x)});
    return {...t,nodeId:n.nodeId,xyzM:n.xyzM,component:order[n.i],unit:units[n.i]};
   });
   const kind=row.kind??'UNLABELED';
   if(!totals.has(kind))totals.set(kind,{kind,rowCount:0,resultant:Array(6).fill(0)});
   const g=totals.get(kind);g.rowCount++;resultant.forEach((v,i)=>{g.resultant[i]+=v;total[i]+=v});
   if(terms.some(t=>selectedNodes.has(t.nodeId))){
    touchingRows++;
    if(picked.length<50&&shownTerms+terms.length<=4000){picked.push({...row,terms,resultant});shownTerms+=terms.length}
   }
  }
  const expected=r.globalAudit.constraint;
  const error=Math.max(...total.map((v,i)=>Math.abs(v-expected[i])/Math.max(1,abs[i],Math.abs(expected[i]))));
  need(Number.isFinite(error)&&error<1e-7,'MPC global kuvvet/moment bileşkesi');
  return {scope:'MPC_ROW_INSPECTION_CANDIDATE',originM:[0,0,0],order,units,rowCount:audit.rowCount,rank:audit.rank,
   maxRelativeResidual:audit.maxRelativeResidual,maxGlobalResultantResidual:error,groups:[...totals.values()],
   touchingRows,shownRows:picked.length,rows:picked,designAllowed:false,physicalJointCapacityVerified:false};
 }
 function inspectResult(doc,caseId=null,elementId=null,includeMpc=false){
  const locked=x=>x&&['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed'].every(k=>x[k]===false);
  need(locked(doc)&&doc.seismicInputsUsed===false,'Yalnız kilitli statik sonuç');
  const batch=doc.scope==='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC';
  need(batch||doc.scope==='ACTIVE_PROJECT_STATIC_DIAGNOSTIC','Sonuç kapsamı');
  const cases=batch?validateCases(doc.cases):[{id:'single',G:doc.weights.G,Q:doc.weights.Q}];
  const chosen=cases.find(c=>c.id===(caseId??cases[0].id));need(chosen,'Yük durumu kimliği');
  if(batch)need(Array.isArray(doc.results)&&doc.results.length===cases.length&&doc.results.every((r,i)=>r.caseId===cases[i].id),'Durum kapsamı');
  const r=batch?doc.results[cases.indexOf(chosen)]:doc,inv=doc.meshInventory;
  need(locked(r)&&r.scope==='ACTIVE_PROJECT_STATIC_DIAGNOSTIC'&&r.modelHash===doc.modelHash&&r.inputHash===doc.inputHash&&
   r.weights.G===chosen.G&&r.weights.Q===chosen.Q&&r.normativeCombinationVerified===false,'Durum kökeni');
  need(inv&&inv.designAllowed===false&&inv.scope==='ANALYTICAL_IDENTITY_CHECK_ONLY'&&
   Number.isSafeInteger(inv.dofCount)&&inv.dofCount>0&&inv.dofCount<=30000&&Array.isArray(inv.parts)&&Array.isArray(inv.nodes),'Ağ kapsamı');
  resultCoverage(r,inv);
  const byNode=new Map(),dofs=new Set();
  for(const n of inv.nodes){
   need(typeof n.id==='string'&&!byNode.has(n.id)&&vector(n.xyzM,3)&&Array.isArray(n.dofs)&&n.dofs.length===6,'Düğüm kimliği');
   for(const d of n.dofs){need(Number.isSafeInteger(d)&&d>=1&&d<=inv.dofCount&&!dofs.has(d),'Düğüm DOF');dofs.add(d)}
   byNode.set(n.id,n);
  }
  need(dofs.size===inv.dofCount,'Düğüm kapsamı');
  const groups=new Map(),ids=new Set();
  for(const p of inv.parts){
   need(typeof p.id==='string'&&!ids.has(p.id)&&typeof p.element==='string'&&['frame','shell'].includes(p.kind),'Parça kimliği');
   ids.add(p.id);const count=p.kind==='frame'?2:3;
   need(Array.isArray(p.nodeIds)&&p.nodeIds.length===count&&new Set(p.nodeIds).size===count&&
    p.nodeIds.every(id=>byNode.has(id))&&p.dofs.join()===p.nodeIds.flatMap(id=>byNode.get(id).dofs).join(),'Parça düğümleri');
   if(!groups.has(p.element))groups.set(p.element,{id:p.element,cls:p.cls,kind:p.kind,parts:[]});
   const group=groups.get(p.element);need(group.kind===p.kind&&group.cls===p.cls,'Eleman sınıfı');
   group.parts.push(p);
  }
  const elements=[...groups.values()].map(g=>({id:g.id,cls:g.cls,kind:g.kind,partCount:g.parts.length}));
  need(elements.length>0&&elements.length===inv.physicalElementCount,'Eleman kapsamı');
  const selected=groups.get(elementId??elements[0].id);need(selected,'Fiziksel eleman kimliği');
  const frame=new Map(r.frames.map(x=>[x.id,x])),shell=new Map(r.shells.map(x=>[x.id,x]));
  const parts=selected.parts.map(p=>{
   const v=(p.kind==='frame'?frame:shell).get(p.id);
   const order=p.kind==='frame'?frameOrder:shellOrder,units=p.kind==='frame'?frameUnits:shellUnits;
   need(p.order.join()===order.join()&&p.units.join()===units.join(),'Bileşen/birim şeması');axesCheck(p.axes);
   need(Array.isArray(p.stations)&&p.stations.length===(p.kind==='frame'?2:3),'İstasyon kapsamı');
   const diagram=p.kind==='frame'?liveGravity69j.sectionDiagram(v.I,v.J,v.sectionLoad.lengthM,v.sectionLoad.qLocalKNm):null;
   return {id:p.id,parent:p.parent,nodeIds:p.nodeIds,axes:p.axes,order,units,shellThicknessM:p.shellThicknessM,sectionDiagram:diagram,
    stations:p.stations.map((s,i)=>{
     need(vector(s.xyzM,3)&&s.at===(p.kind==='frame'?(i?'J':'I'):i+1),'İstasyon kimliği');
     return {at:s.at,xyzM:s.xyzM,values:p.kind==='frame'?(i?v.J:v.I):v.stations[i].values};
    })};
  });
  let shellCommon=null,shellCommonBlockedReason=null;
  if(selected.kind==='shell'){try{shellCommon=shellCommonAxes(parts,byNode)}catch(e){shellCommonBlockedReason=e.message}}
  let foundation=null,foundationBlockedReason=null;
  if(selected.cls==='raft'){try{foundation=foundationView(r,selected,byNode,parts,inv)}catch(e){foundationBlockedReason=e.message}}
  let member=null,memberBlockedReason=null;
  if(selected.kind==='frame'){try{member=memberDiagram(parts)}catch(e){memberBlockedReason=e.message}}
  let columnCandidates=null,columnCandidatesBlockedReason=null;
  if(selected.cls==='raft'&&shellCommon){try{columnCandidates=columnPerimeterCandidates(inv,selected,shellCommon)}catch(e){columnCandidatesBlockedReason=e.message}}
  const selectedNodes=new Set(selected.parts.flatMap(p=>p.nodeIds)),edges=new Map();
  let contextOmitted=false;
  for(const p of inv.parts){
   const ns=p.nodeIds;for(const [a,b] of (p.kind==='frame'?[[ns[0],ns[1]]]:[[ns[0],ns[1]],[ns[1],ns[2]],[ns[2],ns[0]]])){
    const key=JSON.stringify([a,b].sort());const selectedEdge=p.element===selected.id,prior=edges.get(key);
    if(!prior||selectedEdge)edges.set(key,{a,b,selected:selectedEdge});
   }
   if(edges.size>12000){contextOmitted=true;break}
  }
  if(contextOmitted){
   edges.clear();for(const p of selected.parts){const ns=p.nodeIds;
    for(const [a,b] of (selected.kind==='frame'?[[ns[0],ns[1]]]:[[ns[0],ns[1]],[ns[1],ns[2]],[ns[2],ns[0]]]))
     edges.set(JSON.stringify([a,b].sort()),{a,b,selected:true})}
   need(edges.size<=12000,'Seçili eleman çizim sınırı');
  }
  let mpc=null,mpcBlockedReason=null,columnTransfers=null;
  if(includeMpc===true){try{
   const ci=inv.constraintInventory;
   need(ci&&ci.rows.reduce((v,row)=>v+row.terms.length,0)===ci.rowTerms&&ci.hash===inputHash(ci.rows),'MPC kaynak kaydı');
   const audit=liveGravity69j.constraintRowsAudit(ci.rows,r.displacements,r.constraintReactions);
   mpc=constraintInspection(r,inv,selectedNodes,audit);
   if(columnCandidates){
    columnTransfers={results:[],held:[],omitted:Math.max(0,columnCandidates.candidates.length-100),designAllowed:false};
    for(const c of columnCandidates.candidates.slice(0,100)){
     try{columnTransfers.results.push({id:c.id,...columnTransfer(r,inv,c,audit)})}
     catch(e){columnTransfers.held.push({id:c.id,reason:e.message})}
    }
   }
  }catch(e){mpcBlockedReason=e.message}}
  const nodalBalances=[...selectedNodes].map(id=>nodeBalance(r,byNode.get(id)));
  const loadContext=selected.kind==='shell'?{scope:'SELECTED_SHELL_LOAD_CONTEXT',cls:selected.cls,designAllowed:false,weights:r.weights,
   surfaceLoads:inv.surfaceLoads.filter(l=>l.element===selected.id),nodalBalances,
   sharedShellNodes:[...new Set(inv.parts.filter(p=>p.kind==='shell'&&p.element!==selected.id).flatMap(p=>p.nodeIds).filter(id=>selectedNodes.has(id)))]}:null;
  const used=new Set([...edges.values()].flatMap(e=>[e.a,e.b]));
  const nodes=[...used].map(id=>{const n=byNode.get(id),u=n.dofs.slice(0,3).map(d=>r.displacements[d-1]);return {id,xyzM:n.xyzM,uM:u,selected:selectedNodes.has(id)}});
  return {scope:'STATIC_ELEMENT_INSPECTION_ONLY',modelHash:doc.modelHash,inputHash:doc.inputHash,cases,caseId:chosen.id,weights:r.weights,
   elements,element:selected.id,cls:selected.cls,kind:selected.kind,parts,member,memberBlockedReason,shellCommon,shellCommonBlockedReason,foundation,foundationBlockedReason,columnCandidates,columnCandidatesBlockedReason,columnTransfers,mpc,mpcBlockedReason,globalAudit:r.globalAudit,nodalBalances,loadContext,nodes,edges:[...edges.values()],contextOmitted,designAllowed:false};
 }
 function mountInspector(parent,getReceipt,getRequest){
  const el=(tag,text,par=parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.append(e);return e};
  const p=el('section');p.id='active-static-inspector-69j';p.hidden=true;
  el('h4','Statik sonuç inceleme · tasarım kilitli',p);
  el('p','Gri: özgün ağ. Mavi: büyütülmüş deplasman. Turuncu: seçili fiziksel eleman. Çubuk: birinci mertebe sabit yayılı yük kesit diyagramı, doğrusal fiziksel eleman boyunca ayrı parça eğrileri. Kabuk: yalnız Gauss istasyonları; gerilme interpolasyonu yok.',p);
  const field=(label,tag)=>{const l=el('label',label+' ',p),e=el(tag,'',l);e.setAttribute('aria-label',label);return e};
  const caseSelect=field('İnceleme yük durumu','select'),element=field('İnceleme elemanı','select'),scale=field('Deformasyon büyütmesi','select');
  for(const v of [0,1,10,50,100,500])scale.add(new Option(String(v)+'×',String(v)));scale.value='50';
  const canvas=el('canvas','',p);canvas.width=720;canvas.height=480;canvas.style.cssText='width:100%;max-width:720px;background:#f8fafc;border:1px solid #94a3b8';
  canvas.setAttribute('aria-label','Analitik model ve deformasyon');
  const status=el('div','',p);status.setAttribute('role','status');
  const component=field('İç kuvvet bileşeni','select'),table=el('div','',p);table.style.cssText='overflow:auto;max-height:360px';
  const plot=el('div','',p);plot.setAttribute('aria-label','Kesit kuvvet diyagramı');
  const partSelect=field('Diyagram analitik parçası','select');
  const jointSelect=field('Düğüm denge noktası','select'),jointTable=el('div','',p);jointTable.style.cssText='overflow:auto';
  const globalTable=el('div','',p);globalTable.style.cssText='overflow:auto';globalTable.setAttribute('aria-label','Global denge ve temel sonuçları');
  const mpcButton=el('button','MPC bağlantı tepkilerini incele (aday)',p),mpcPanel=el('div','',p);
  mpcButton.disabled=true;mpcPanel.setAttribute('aria-label','MPC bağlantı tepkileri');
  mpcPanel.style.cssText='overflow:auto;max-height:480px';
  const foundationPanel=el('section','',p);foundationPanel.hidden=true;foundationPanel.setAttribute('aria-label','Radye temel sonuçları');
  el('h4','Radye · temas ve oturma',foundationPanel);
  const foundationMode=el('select','',foundationPanel);foundationMode.setAttribute('aria-label','Radye sonuç türü');
  for(const [v,t] of [['pressure','Düğüm basıncı (kPa)'],['settlement','Aşağı oturma (mm)'],['gap','Yukarı ayrılma (mm)'],['state','Temas durumu'],['shell','Yerel kabuk Gauss sonucu']])foundationMode.add(new Option(t,v));
  const foundationCanvas=el('canvas','',foundationPanel);foundationCanvas.width=720;foundationCanvas.height=480;foundationCanvas.style.cssText='width:100%;max-width:720px;background:#f8fafc;border:1px solid #94a3b8';
  foundationCanvas.setAttribute('aria-label','Radye sonuç planı');
  const foundationLegend=el('p','',foundationPanel),foundationPoint=el('select','',foundationPanel);foundationPoint.setAttribute('aria-label','Radye temas düğümü');
  const foundationDetail=el('div','',foundationPanel);
  const commonPanel=el('section','',p);commonPanel.hidden=true;commonPanel.setAttribute('aria-label','Ortak kabuk ekseni sonuçları');
  const commonCanvas=el('canvas','',commonPanel);commonCanvas.width=720;commonCanvas.height=420;commonCanvas.style.cssText='width:100%;max-width:720px;background:#f8fafc;border:1px solid #94a3b8';commonCanvas.setAttribute('aria-label','Ortak kabuk Gauss planı');
  const commonInfo=el('div','',commonPanel);
  const cutAxis=el('select','',commonPanel);cutAxis.setAttribute('aria-label','Kabuk kesit normal ekseni');
  cutAxis.add(new Option('Ortak X normal','u'));cutAxis.add(new Option('Ortak Y normal','v'));
  const cutOffset=el('input','',commonPanel);cutOffset.type='number';cutOffset.step='any';cutOffset.placeholder='Kesit ofseti (m)';cutOffset.setAttribute('aria-label','Kabuk kesit ofseti (m)');
  const cutButton=el('button','Kabuk kesitini hesapla (aday)',commonPanel),cutOutput=el('div','',commonPanel);cutOutput.setAttribute('aria-label','Kabuk kesit sonuçları');
  cutButton.onclick=()=>{
   cutOutput.replaceChildren();if(!data?.shellCommon||!valid())return;
   try{
    need(cutOffset.value.trim(),'Kesit ofseti gerekli');
    const a=shellCut(data.shellCommon,data.parts,new Map(data.nodes.map(n=>[n.id,n])),cutAxis.value,Number(cutOffset.value));
    el('p','Kabuk kesiti · uzunluk '+a.lengthM.toFixed(4)+' m · '+a.segments.length+' parça',cutOutput);
    el('p','Global F (kN): '+a.Fglobal.map(fmt).join(' / ')+' · M (kNm): '+a.Mglobal.map(fmt).join(' / '),cutOutput);
    el('p','Ortak yerel F (kN): '+a.Flocal.map(fmt).join(' / ')+' · M (kNm): '+a.Mlocal.map(fmt).join(' / '),cutOutput);
    el('p','Kesit boşlukları '+a.gapsM.length+' · integral artığı '+fmt(a.maxIntegralError)+' · yalnız kabuk katkısı; serbest cisim dengesi, zımbalama ve tasarım doğrulanmadı.',cutOutput);
   }catch(e){el('p','RED: '+e.message,cutOutput)}
  };
  cutAxis.onchange=cutOffset.oninput=()=>cutOutput.replaceChildren();
  const perimeterFields=['U alt','U üst','V alt','V üst'].map(k=>{
   const l=el('label',k+' (m) ',commonPanel),e=el('input','',l);e.type='number';e.step='any';e.setAttribute('aria-label','Çevre '+k);return e;
  });
  const columnPanel=el('div','',commonPanel);columnPanel.hidden=true;
  const columnSelect=el('select','',columnPanel);columnSelect.setAttribute('aria-label','Radye kolon çevre adayı');
  const columnOffset=el('input','',columnPanel);columnOffset.type='number';columnOffset.step='any';columnOffset.placeholder='Açık ofset (m)';columnOffset.setAttribute('aria-label','Kolon yüzünden çevre ofseti (m)');
  const columnButton=el('button','Kolon çevresini oluştur (aday)',columnPanel),columnInfo=el('div','',columnPanel);
  columnButton.onclick=()=>{
   columnInfo.replaceChildren();if(!data?.columnCandidates||!valid())return;
   try{
    const c=data.columnCandidates.candidates.find(x=>x.id===columnSelect.value);
    const b=columnPerimeterBounds(c,data.shellCommon,Number(columnOffset.value));
    // Validate geometry before populating the manual perimeter input.
    shellPerimeter(data.shellCommon,data.parts,new Map(data.nodes.map(n=>[n.id,n])),b,data.foundation);
    b.forEach((v,i)=>perimeterFields[i].value=String(v));perimeterOutput.replaceChildren();
    el('p','Kaynak kolon '+c.element+' · '+c.widthsM.join(' × ')+' m · '+c.rowIndices.length+' alan bağı. Ofset kullanıcı beyanıdır, yönetmelik çevresi değildir.',columnInfo);
    const t=data.columnTransfers?.results.find(x=>x.id===c.id);
    if(t){
     el('p','Kolon ucu F/M (kN/kNm) '+t.columnEndAction.map(fmt).join(' / '),columnInfo);
     el('p','Radye alan bağı etkisi F/M (izdüşüm merkezi) '+t.raftAction.map(fmt).join(' / ')+' · etki-tepki artığı '+fmt(t.maxRelativeResidual),columnInfo);
     el('p','Yalnız özgün analitik bağ kuvveti; fiziksel birleşim kapasitesi ve zımbalama tasarımı değil.',columnInfo);
    }else el('p',data.columnTransfers?.held.find(x=>x.id===c.id)?.reason??'Kuvvet aidiyeti için önce MPC bağlantı tepkilerini incele (aday) düğmesini kullanın.',columnInfo);
   }catch(e){el('p','RED: '+e.message,columnInfo)}
  };
  columnSelect.onchange=columnOffset.oninput=()=>{columnInfo.replaceChildren();perimeterOutput.replaceChildren()};
  const perimeterButton=el('button','Kapalı çevreyi hesapla (aday)',commonPanel),perimeterOutput=el('div','',commonPanel);
  perimeterOutput.setAttribute('aria-label','Kapalı kabuk çevresi sonuçları');
  for(const e of perimeterFields)e.oninput=()=>perimeterOutput.replaceChildren();
  perimeterButton.onclick=()=>{
   perimeterOutput.replaceChildren();if(!data?.shellCommon||!valid())return;
   try{
    need(perimeterFields.every(e=>e.value.trim()),'Dört çevre koordinatı gerekli');
    const a=shellPerimeter(data.shellCommon,data.parts,new Map(data.nodes.map(n=>[n.id,n])),perimeterFields.map(e=>Number(e.value)),data.foundation);
    el('p','Kapalı çevre '+a.lengthM.toFixed(4)+' m · iç alan '+a.areaM2.toFixed(4)+' m²',perimeterOutput);
    el('p','Dışa normal kabuk bileşkesi F (kN) '+a.Fglobal.map(fmt).join(' / ')+' · M (kNm) '+a.Mglobal.map(fmt).join(' / '),perimeterOutput);
    if(a.discreteContact)el('p','İç düğüm zemin tepkisi '+fmt(a.discreteContact.Fglobal[2])+' kN · '+a.discreteContact.nodeCount+' düğüm; sürekli basınç integrali değil.',perimeterOutput);
    if(['slab','raft'].includes(data.cls)){
     const b=perimeterBalance(a,data.shellCommon,data.loadContext);
     for(const [k,label] of [['surface','Yüzey yükü'],['frame','Net çubuk düğüm etkisi'],['point','Nokta yükü'],['horizontal','Yatay yay'],['contact','Düşey temas'],['constraint','Net MPC/kısıt']])el('p',label+' · '+b.groups[k].map(fmt).join(' / '),perimeterOutput);
     el('p','Karma denge artığı (Fx,Fy,Fz,Mx,My,Mz) '+b.residual.map(fmt).join(' / ')+' · normalize maks '+fmt(b.maxRelativeResidual),perimeterOutput);
    }
    el('p','Yalnız iç dikdörtgen çevre. Sürekli kabuk integrali ile ayrık düğüm etkilerinin tanısal karşılaştırması; fiziksel serbest cisim dengesi veya yönetmelik zımbalama ve RC tasarım onayı değil.',perimeterOutput);
   }catch(e){el('p','RED: '+e.message,perimeterOutput)}
  };
  const pager=el('div','',p),prev=el('button','Önceki istasyonlar',pager),next=el('button','Sonraki istasyonlar',pager),pageLabel=el('span','',pager);
  let job=null,mode=null,data=null,pageIndex=0;
  prev.onclick=()=>{pageIndex--;renderTable()};next.onclick=()=>{pageIndex++;renderTable()};
  function stop(){if(job){clearTimeout(job.timer);job.worker.terminate();URL.revokeObjectURL(job.url);job=null}}
  function clear(){stop();data=null;mode=null;p.hidden=true;table.replaceChildren();plot.replaceChildren();jointTable.replaceChildren();globalTable.replaceChildren();mpcPanel.replaceChildren();mpcButton.disabled=true;clearFoundation();clearCommonShell();jointSelect.replaceChildren();partSelect.replaceChildren();status.textContent='';caseSelect.replaceChildren();element.replaceChildren();component.replaceChildren();canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height)}
  function valid(){try{return mode&&receiptMatches(getReceipt(mode),getRequest(mode))}catch{return false}}
  function draw(){
   if(!data||!valid())return clear();
   const ctx=canvas.getContext('2d');if(!ctx)return;
   const factor=Number(scale.value),project=v=>[(v[0]-v[1])*.866,(v[0]+v[1])*.5-v[2]];
   const points=new Map(data.nodes.map(n=>[n.id,{a:project(n.xyzM),b:project(n.xyzM.map((v,i)=>v+factor*n.uM[i]))}]));
   let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
   for(const n of points.values())for(const a of [n.a,n.b]){xmin=Math.min(xmin,a[0]);xmax=Math.max(xmax,a[0]);ymin=Math.min(ymin,a[1]);ymax=Math.max(ymax,a[1])}
   const k=Math.min((canvas.width-40)/Math.max(xmax-xmin,1e-6),(canvas.height-40)/Math.max(ymax-ymin,1e-6));
   const xy=a=>[canvas.width/2+(a[0]-(xmin+xmax)/2)*k,canvas.height/2+(a[1]-(ymin+ymax)/2)*k];
   ctx.clearRect(0,0,canvas.width,canvas.height);
   const line=(e,key,color,w)=>{const a=xy(points.get(e.a)[key]),b=xy(points.get(e.b)[key]);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()};
   for(const e of data.edges)line(e,'a','#a3aab4',.8);
   if(factor>0)for(const e of data.edges)line(e,'b','#2563eb',.8);
   for(const e of data.edges)if(e.selected)line(e,factor>0?'b':'a','#d97706',2.8);
   const selected=data.parts.find(p=>p.id===partSelect.value),m=data.member;
   const A=selected?.axes??m?.axes,origin=selected?.stations[0].xyzM??m?.originM;
   if(A&&origin){
    const start=xy(project(origin)),L=Math.min(Math.max((xmax-xmin+ymax-ymin)*.065,.02),2);
    for(let i=0;i<3;i++){
     const end=xy(project(origin.map((x,j)=>x+A[i][j]*L)));
     ctx.beginPath();ctx.strokeStyle=['#dc2626','#15803d','#1d4ed8'][i];ctx.lineWidth=2;
     ctx.moveTo(...start);ctx.lineTo(...end);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;
     ctx.font='14px sans-serif';ctx.fillText(['x','y','z'][i],end[0]+3,end[1]-3);
    }
   }
  }
  const fmt=v=>Number(v).toExponential(5);
  function drawDiagram(){
   plot.replaceChildren();if(!data||!valid()||data.kind!=='frame')return;
   const j=Number(component.value);
   if(partSelect.value==='__member__'&&data.member){
    const m=data.member,key=m.order[j],ex=m.extrema[key],lo=Math.min(0,ex.min.value),hi=Math.max(0,ex.max.value),span=hi-lo||1;
    const X=x=>24+272*x/m.lengthM,Y=v=>18+126*(hi-v)/span;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 320 166');svg.style.width='100%';plot.append(svg);
    const path=(v,color,dash)=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',v);p.setAttribute('fill','none');p.setAttribute('stroke',color);p.setAttribute('stroke-width','1.8');if(dash)p.setAttribute('stroke-dasharray',dash);svg.append(p)};
    path('M24 '+Y(0)+' H296','#94a3b8');
    for(const seg of m.segments){
     const [a,b=0,c=0]=seg.diagram.polynomials[j],x0=X(seg.x0M),x1=X(seg.x1M);
     path('M'+x0+' '+Y(a)+' Q'+((x0+x1)/2)+' '+Y(a+b/2)+' '+x1+' '+Y(a+b+c),'#2563eb');
    }
    for(const joint of m.joints)path('M'+X(joint.xM)+' '+Y(joint.left.vector[j])+' V'+Y(joint.right.vector[j]),'#d97706','3 3');
    el('p','Bütün fiziksel eleman · '+key+' ('+m.units[j]+') · L='+m.lengthM.toFixed(3)+' m',plot);
    el('p','Min '+fmt(ex.min.value)+' @ '+ex.min.memberXM.toFixed(3)+' m ('+ex.min.partId+', '+ex.min.sideAtJoint+')',plot);
    el('p','Maks '+fmt(ex.max.value)+' @ '+ex.max.memberXM.toFixed(3)+' m ('+ex.max.partId+', '+ex.max.sideAtJoint+')',plot);
    el('p','Başlangıç XYZ (m): '+m.originM.map(x=>x.toFixed(3)).join(' / ')+' · eksen yönü: '+m.axes[0].map(x=>x.toFixed(3)).join(' / '),plot);
    el('p','Turuncu kesik çizgi: düğümde iki tarafın farkı, ortalama alınmadı. Düğüm yük dengesi ayrıca doğrulanmadı. Yerel başlangıç geometrik olarak seçilir.',plot);
    return;
   }
   const part=data.parts.find(p=>p.id===partSelect.value),d=part?.sectionDiagram;
   if(!d)return;
   const vals=d.stations.map(x=>x.v[j]),lo=Math.min(0,...vals),hi=Math.max(0,...vals),span=hi-lo||1;
   const X=t=>24+272*t,Y=v=>18+126*(hi-v)/span;
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 320 166');svg.style.width='100%';plot.append(svg);
   const path=(v,color)=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',v);p.setAttribute('fill','none');p.setAttribute('stroke',color);p.setAttribute('stroke-width','1.8');svg.append(p)};
   path('M24 '+Y(0)+' H296','#94a3b8');
   const coeff=d.polynomials[j],a=coeff[0],b=coeff[1]??0,c=coeff[2]??0;
   // Exact quadratic Bézier for a degree <=2 polynomial in normalized x.
   path('M24 '+Y(a)+' Q160 '+Y(a+b/2)+' 296 '+Y(a+b+c),'#2563eb');
   const e=d.extrema[part.order[j]];
   el('p',part.id+' · '+part.order[j]+' ('+part.units[j]+') · L='+d.lengthM.toFixed(3)+' m',plot);
   el('p','Min '+fmt(e.min.value)+' @ '+e.min.xM.toFixed(3)+' m · Maks '+fmt(e.max.value)+' @ '+e.max.xM.toFixed(3)+' m',plot);
   el('p','Yerel I→J; N/V/T/M işaretleri canlı kesit konvansiyonunda. Birinci mertebe, normatif tasarım değil.',plot);
  }
  function renderTable(){
   if(!data||!valid())return clear();table.replaceChildren();
   const j=Number(component.value),t=el('table','',table);t.style.cssText='border-collapse:collapse;width:100%;font-size:12px';
   const row=arr=>{const tr=el('tr','',t);for(const text of arr){const td=el('td',String(text),tr);td.style.cssText='padding:4px;border-bottom:1px solid #cbd5e1;white-space:nowrap'}};
   row(['Parça','İstasyon','X/Y/Z (m)',data.parts[0].order[j]+' ('+data.parts[0].units[j]+')']);
   const rows=data.parts.flatMap(part=>part.stations.map(v=>({part,v}))),size=100;
   pageIndex=Math.max(0,Math.min(pageIndex,Math.ceil(rows.length/size)-1));
   for(const {part,v} of rows.slice(pageIndex*size,(pageIndex+1)*size))row([part.id,v.at,v.xyzM.map(x=>x.toFixed(3)).join(' / '),fmt(v.values[j])]);
   prev.disabled=pageIndex===0;next.disabled=(pageIndex+1)*size>=rows.length;
   pageLabel.textContent=' '+(pageIndex*size+1)+'–'+Math.min((pageIndex+1)*size,rows.length)+' / '+rows.length;
  }
  function renderJoint(){
   jointTable.replaceChildren();if(!data||!valid())return;
   const n=data.nodalBalances.find(v=>v.nodeId===jointSelect.value);if(!n)return;
   el('p','Analitik düğüm: çubuk + kabuk − nokta yükü + yatay yay − düşey temas − net kısıt tepkisi = artık. Kısıt tepkisi tekil mesnet kuvveti değildir.',jointTable);
   const t=el('table','',jointTable);t.style.cssText='font-size:11px;border-collapse:collapse';
   const row=xs=>{const tr=el('tr','',t);for(const x of xs){const td=el('td',String(x),tr);td.style.cssText='padding:4px;border-bottom:1px solid #cbd5e1;white-space:nowrap'}};
   row(['Katkı',...n.order.map((v,i)=>v+' '+n.units[i])]);
   for(const [k,label] of [['frame','Çubuk'],['shell','Kabuk'],['point','Nokta yükü (−)'],['horizontal','Yatay yay'],['contact','Temas (−)'],['constraint','Net kısıt (−)'],['residual','Artık']])row([label,...n[k].map(fmt)]);
   el('p','Maks. normalize düğüm artığı: '+fmt(Math.max(...n.relative))+' · Fiziksel birleşim tasarımı doğrulanmadı.',jointTable);
  }
  jointSelect.onchange=renderJoint;
  function renderGlobal(){
   globalTable.replaceChildren();if(!data||!valid())return;
   const g=data.globalAudit;
   el('h4','Bütün model · global kuvvet ve moment dengesi',globalTable);
   el('p','Momentler özgün geometride global (0,0,0) noktasına göredir. Net kısıt kuvveti mesnet bazında ayrıştırılmadı.',globalTable);
   const t=el('table','',globalTable);t.style.cssText='font-size:11px;border-collapse:collapse';
   const row=xs=>{const tr=el('tr','',t);for(const x of xs){const td=el('td',String(x),tr);td.style.cssText='padding:4px;border-bottom:1px solid #cbd5e1;white-space:nowrap'}};
   row(['Bileşke',...g.order.map((v,i)=>v+' '+g.units[i])]);
   for(const [k,label] of [['applied','Dış yük'],['horizontal','Yatay yay'],['vertical','Düşey temas'],['constraint','Net kısıt'],['residual','Artık']])row([label,...g[k].map(fmt)]);
   el('p','Normalize global artık: '+fmt(g.maxRelativeResidual)+' · Kaynak yük bileşke farkı: '+fmt(g.maxSourceRelativeResidual),globalTable);
   for(const f of g.foundation){
    el('p','Temel '+f.id+' · toplam tepki '+f.reactionKN.toFixed(3)+' kN · düğüm basıncı maks. '+f.peakNodalPressureKPa.toFixed(3)+' kPa · ağırlıklı alan '+f.areaM2.toFixed(3)+' m² · basınç alanı '+f.compressedAreaM2.toFixed(3)+' m² · açık düğüm '+f.openCount+'/'+f.nodeCount,globalTable);
    if(f.centerOfPressureM)el('p','Tepki merkezi XYZ (m): '+f.centerOfPressureM.map(x=>x.toFixed(3)).join(' / '),globalTable);
   }
   el('p','Basınçlar düğüm katkı alanları üzerindedir; sürekli basınç haritası veya zemin taşıma gücü onayı değildir.',globalTable);
  }
  function clearFoundation(){
   foundationPanel.hidden=true;foundationPoint.replaceChildren();foundationLegend.textContent='';foundationDetail.replaceChildren();
   foundationCanvas.getContext('2d')?.clearRect(0,0,foundationCanvas.width,foundationCanvas.height);
  }
  function drawFoundation(){
   const f=data?.foundation;foundationPanel.hidden=!f&&!data?.foundationBlockedReason;
   if(!f||!valid()){if(data?.foundationBlockedReason){foundationLegend.textContent='RED: '+data.foundationBlockedReason}return}
   const ctx=foundationCanvas.getContext('2d');if(!ctx)return;
   const xyz=f.triangles.flatMap(t=>t.xyzM),xs=xyz.map(v=>v[0]),ys=xyz.map(v=>v[1]);
   const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),
    k=Math.min((foundationCanvas.width-50)/Math.max(xmax-xmin,1e-6),(foundationCanvas.height-50)/Math.max(ymax-ymin,1e-6));
   const xy=v=>[foundationCanvas.width/2+k*(v[0]-(xmin+xmax)/2),foundationCanvas.height/2-k*(v[1]-(ymin+ymax)/2)];
   ctx.clearRect(0,0,foundationCanvas.width,foundationCanvas.height);
   for(const t of f.triangles){ctx.beginPath();ctx.moveTo(...xy(t.xyzM[0]));for(const v of t.xyzM.slice(1))ctx.lineTo(...xy(v));ctx.closePath();ctx.strokeStyle='#cbd5e1';ctx.lineWidth=.8;ctx.stroke()}
   const mode=foundationMode.value,j=Number(component.value),isShell=mode==='shell',
    records=isShell?f.stations:f.points,read=v=>isShell?v.values[j]:mode==='settlement'?1000*v.downM:mode==='gap'?1000*Math.max(0,v.uzM):mode==='state'?(v.state==='COMPRESSION'?1:0):v.pressureKPa;
   const values=records.map(read),lo=mode==='state'?0:Math.min(...values),hi=mode==='state'?1:Math.max(...values);
   const color=v=>{const t=hi===lo?.5:(v-lo)/(hi-lo);return 'hsl('+Math.round(220*(1-t))+',75%,45%)'};
   for(const v of records){
    const [x,y]=xy(v.xyzM);ctx.beginPath();ctx.arc(x,y,isShell?2.8:4,0,Math.PI*2);
    ctx.fillStyle=!isShell&&mode!=='gap'&&v.state==='OPEN'?'#94a3b8':mode==='state'?'#2563eb':color(read(v));ctx.fill();
    if(!isShell&&v.id===foundationPoint.value){ctx.strokeStyle='#111827';ctx.lineWidth=2;ctx.stroke()}
   }
   const label=isShell?f.order[j]+' ('+f.units[j]+')':mode==='pressure'?'kPa':(mode==='settlement'||mode==='gap')?'mm':'';
   foundationLegend.textContent=mode==='state'?'Mavi: basınç; gri: açık düğüm.':('Mavi düşük, kırmızı yüksek · min '+fmt(lo)+' / maks '+fmt(hi)+' '+label+(isShell?' · her üçgenin kendi yerel ekseni; ortak yön zarfı değil.':' · yalnız hesap noktaları; sürekli alan değil.'));
   if(f.nonContactMeshNodes.length)foundationLegend.textContent+=' Temas kaydı olmayan ağ düğümleri: '+f.nonContactMeshNodes.length+'.';
   foundationDetail.replaceChildren();
   const p=f.points.find(p=>p.id===foundationPoint.value);
   if(p)el('p',p.id+' · XYZ (m) '+p.xyzM.map(v=>v.toFixed(3)).join(' / ')+' · '+(p.state==='OPEN'?'Açık':'Basınç')+' · '+p.pressureKPa.toFixed(4)+' kPa · tepki '+p.reactionKN.toFixed(4)+' kN · aşağı oturma '+(p.downM*1000).toFixed(4)+' mm · katkı alanı '+p.areaM2.toFixed(5)+' m²',foundationDetail);
   el('p','Açık düğüm '+f.uplift.openCount+'/'+f.uplift.nodeCount+' · pozitif ayrılma '+f.uplift.positiveGapCount+' · en büyük ayrılma '+(1000*f.uplift.maxGapM).toFixed(4)+' mm · açık düğüm katkı alanı '+(100*f.uplift.openTributaryFraction).toFixed(2)+'% (geometrik açık alan değildir).',foundationDetail);
   el('p','Maksimum aşağı oturma '+(f.maxDown.downM*1000).toFixed(4)+' mm · en küçük '+(f.minDown.downM*1000).toFixed(4)+' mm. Sürekli basınç alanı, zımbalama, donatı veya geoteknik yeterlilik hesabı değil.',foundationDetail);
  }
  foundationMode.onchange=drawFoundation;foundationPoint.onchange=drawFoundation;
  function clearCommonShell(){
   commonPanel.hidden=true;commonInfo.replaceChildren();cutOutput.replaceChildren();perimeterOutput.replaceChildren();columnPanel.hidden=true;columnSelect.replaceChildren();columnInfo.replaceChildren();commonCanvas.getContext('2d')?.clearRect(0,0,commonCanvas.width,commonCanvas.height);
  }
  function renderCommonShell(){
   clearCommonShell();if(!data||!valid()||data.kind!=='shell')return;
   commonPanel.hidden=false;const c=data.shellCommon;
   if(!c){el('p','RED: '+data.shellCommonBlockedReason,commonInfo);return}
   const j=Number(component.value),key=c.order[j],e=c.extrema[key],lo=e.min.value,hi=e.max.value,ctx=commonCanvas.getContext('2d');
   const project=v=>c.axes.slice(0,2).map(a=>dot(a,sub(v,c.originM)));
   const nodes=new Map(data.nodes.filter(n=>n.selected).map(n=>[n.id,project(n.xyzM)]));
   const points=[...nodes.values()],bounds=points.reduce((b,v)=>[Math.min(b[0],v[0]),Math.max(b[1],v[0]),Math.min(b[2],v[1]),Math.max(b[3],v[1])],[Infinity,-Infinity,Infinity,-Infinity]);
   const [xmin,xmax,ymin,ymax]=bounds,k=Math.min((commonCanvas.width-44)/Math.max(xmax-xmin,1e-6),(commonCanvas.height-44)/Math.max(ymax-ymin,1e-6));
   const xy=v=>[commonCanvas.width/2+k*(v[0]-(xmin+xmax)/2),commonCanvas.height/2-k*(v[1]-(ymin+ymax)/2)];
   if(ctx){
    for(const p of data.parts){const v=p.nodeIds.map(id=>nodes.get(id));if(v.some(x=>!x))continue;ctx.beginPath();ctx.moveTo(...xy(v[0]));ctx.lineTo(...xy(v[1]));ctx.lineTo(...xy(v[2]));ctx.closePath();ctx.strokeStyle='#cbd5e1';ctx.lineWidth=.8;ctx.stroke()}
    for(const st of c.stations){const [x,y]=xy(st.uvM),t=hi===lo?.5:(st.values[j]-lo)/(hi-lo);ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fillStyle='hsl('+Math.round(220*(1-t))+',75%,45%)';ctx.fill()}
   }
   if(data.cls==='raft'){columnPanel.hidden=false;for(const c of data.columnCandidates?.candidates??[])columnSelect.add(new Option(c.element,c.id));columnButton.disabled=!columnSelect.options.length;el('p','Kaynak alan bağı adayı: '+columnSelect.options.length+' · reddedilen '+(data.columnCandidates?.held.length??0)+(data.columnCandidatesBlockedReason?' · '+data.columnCandidatesBlockedReason:''),columnInfo)}
   el('h4','Ortak fiziksel eleman ekseni · '+key+' ('+c.units[j]+')',commonInfo);
   el('p','X: '+c.axes[0].map(v=>v.toFixed(3)).join(' / ')+' · Y: '+c.axes[1].map(v=>v.toFixed(3)).join(' / ')+' · normal: '+c.axes[2].map(v=>v.toFixed(3)).join(' / '),commonInfo);
   for(const [label,x] of [['Min',e.min],['Maks',e.max]])el('p',label+' '+fmt(x.value)+' · '+x.partId+' / Gauss '+x.at+' · XYZ (m) '+x.xyzM.map(v=>v.toFixed(3)).join(' / ')+' · eşzamanlı vektör '+x.values.map(fmt).join(' / '),commonInfo);
   el('p','Yalnız özgün Gauss noktalarında dönüşüm; sürekli alan, kesit integrali veya tasarım zarfı değildir. Ters normal/düzlem/bağlantı hatasında ortak sonuç reddedilir.',commonInfo);
  }
  function renderMpc(){
   mpcPanel.replaceChildren();if(!data||!valid())return;
   if(data.mpcBlockedReason){el('p','RED: '+data.mpcBlockedReason,mpcPanel);return}
   const a=data.mpc;if(!a)return;
   el('h4','Özgün MPC satırları · doğrulama adayı',mpcPanel);
   el('p','Satır '+a.rowCount+' · rank '+a.rank+' · normalize artık '+fmt(a.maxRelativeResidual)+
    ' · global bileşke artığı '+fmt(a.maxGlobalResultantResidual),mpcPanel);
   el('p','Seçili elemanla kesişen '+a.touchingRows+' satırdan '+a.shownRows+' gösteriliyor. Satır katkısı fiziksel birleşim dayanımı veya ayrı mesnet kuvveti değildir.',mpcPanel);
   const t=el('table','',mpcPanel),row=xs=>{const tr=el('tr','',t);for(const x of xs)el('td',String(x),tr)};
   row(['Satır','Tür','Düğüm','DOF','Bileşen','Katkı']);
   for(const c of a.rows)for(const v of c.terms)row([c.rowIndex,c.kind??'—',v.nodeId,v.dof,v.component,fmt(v.reaction)+' '+v.unit]);
  }
  mpcButton.onclick=()=>{if(data&&valid())load(mode,data.caseId,data.element,true)};
  function show(result){
   data=result;pageIndex=0;foundationPoint.replaceChildren();if(data.foundation)for(const p of data.foundation.points)foundationPoint.add(new Option(p.id,p.id));jointSelect.replaceChildren();for(const n of data.nodalBalances)jointSelect.add(new Option(n.nodeId,n.nodeId));partSelect.replaceChildren();partSelect.disabled=data.kind!=='frame';
   if(data.member)partSelect.add(new Option('Bütün fiziksel eleman','__member__'));
   for(const part of data.parts)if(part.sectionDiagram)partSelect.add(new Option(part.id,part.id));
   const previous=component.value;
   caseSelect.replaceChildren();for(const c of data.cases)caseSelect.add(new Option(c.id+' · '+c.G+'G '+(c.Q>=0?'+':'')+c.Q+'Q',c.id));caseSelect.value=data.caseId;
   element.replaceChildren();for(const e of data.elements)element.add(new Option(e.cls+' · '+e.id,e.id));element.value=data.element;
   component.replaceChildren();data.parts[0].order.forEach((v,i)=>component.add(new Option(v+' ('+data.parts[0].units[i]+')',String(i))));
   component.value=Number(previous)<data.parts[0].order.length?previous:'0';if(component.value==='')component.value='0';
   const maxUZ=data.nodes.filter(n=>n.selected).reduce((v,n)=>Math.max(v,Math.abs(n.uM[2])),0);
   status.textContent=data.parts.length+' analitik parça · seçili eleman max |Uz| '+(maxUZ*1000).toFixed(4)+' mm'+(data.contextOmitted?' · çizim sınırı nedeniyle yalnız seçili eleman':'')+(data.memberBlockedReason?' · '+data.memberBlockedReason:'');
   mpcButton.disabled=false;draw();renderTable();drawDiagram();renderJoint();renderGlobal();drawFoundation();renderCommonShell();renderMpc();
  }
  function load(which,caseId=null,elementId=null,includeMpc=false){
   stop();data=null;mode=which;p.hidden=false;table.replaceChildren();plot.replaceChildren();jointTable.replaceChildren();globalTable.replaceChildren();mpcPanel.replaceChildren();mpcButton.disabled=true;clearCommonShell();clearFoundation();jointSelect.replaceChildren();partSelect.replaceChildren();canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);status.textContent='Sonuç inceleniyor…';
   let url=null;
   try{
    need(valid(),'Proje veya girdi değişti');
    const receipt=getReceipt(mode),req=getRequest(mode);
    need(receipt.blob instanceof Blob&&receipt.blob.size<=limits69j.outputBytes,'Sonuç paketi');
    url=URL.createObjectURL(activeGravityWorkerSource69j);const worker=new Worker(url);
    const fail=msg=>{if(job?.worker!==worker)return;stop();status.textContent='RED: '+msg};
    job={worker,url,timer:setTimeout(()=>fail('İnceleme süre sınırı'),30000)};
    worker.onerror=e=>fail(e.message||'İnceleme iş parçacığı');
    worker.onmessageerror=()=>fail('İnceleme sonucu okunamadı');
    worker.onmessage=({data:msg})=>{
     if(job?.worker!==worker)return;if(!valid())return clear();
     if(msg.error)return fail(msg.error);
     if(!receiptMatches(msg,req)||msg.inspection?.scope!=='STATIC_ELEMENT_INSPECTION_ONLY')return fail('İnceleme kimliği');
     stop();try{show(msg.inspection)}catch(e){status.textContent='RED: '+e.message;data=null}
    };
    worker.postMessage({inspect:true,blob:receipt.blob,req,caseId,elementId,includeMpc:includeMpc===true});
   }catch(e){if(job)stop();else if(url)URL.revokeObjectURL(url);status.textContent='RED: '+e.message}
  }
  caseSelect.onchange=()=>load(mode,caseSelect.value,element.value);
  element.onchange=()=>load(mode,caseSelect.value,element.value);
  component.onchange=()=>{pageIndex=0;renderTable();drawDiagram();drawFoundation();renderCommonShell()};partSelect.onchange=()=>{draw();drawDiagram()};scale.onchange=draw;
  return {load,clear,check:()=>{if(mode&&!valid())clear()},dispose:clear};
 }
 function mountPunchingReport(parent){
  const el=(tag,text,par=parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.append(e);return e};
  const p=el('section','');p.id='punching-report-69j';p.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Zımbalama · harici tasarım girdili inceleme adayı',p);
  el('p','Canlı FEM tasarım aktarımı yok. Aynı yük durumu ve doğrulanmış harici girdiler gerekli. Kesin tasarım, imalat veya ruhsat raporu değildir.',p);
  const input=el('textarea','',p);input.rows=12;input.style.width='100%';input.setAttribute('aria-label','Zımbalama rapor girdisi JSON');
  const sample=el('button','Sentetik örnek yükle',p),run=el('button','Zımbalama aday raporu hesapla',p),
   cancel=el('button','Zımbalama hesabını iptal et',p),download=el('button','Zımbalama aday raporu JSON indir',p);
  const status=el('p','',p);status.setAttribute('role','status');
  const select=el('select','',p);select.setAttribute('aria-label','Zımbalama çizim görünümü');
  for(const [v,t] of [['plan','2D plan'],['3d','3D aksonometrik']])select.add(new Option(t,v));
  const canvas=el('canvas','',p);canvas.width=720;canvas.height=540;canvas.style.cssText='width:100%;max-width:720px;border:1px solid #94a3b8';
  canvas.setAttribute('aria-label','Zımbalama donatı ve çevre çizimi');
  const table=el('div','',p),meta=el('pre','',p);meta.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
  let job=null,receipt=null;
  const clear=msg=>{if(job){job.worker.terminate();URL.revokeObjectURL(job.url);clearTimeout(job.timeout);job=null}
   receipt=null;run.disabled=false;cancel.disabled=download.disabled=true;table.replaceChildren();meta.textContent='';status.textContent=msg;
   canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height)};
  const current=()=>{need(input.value.length<=200000,'Zımbalama girdi boyutu');return JSON.parse(input.value)};
  const identity=()=>inputHash(current());
  function draw(){
   if(!receipt)return;const a=receipt.plot,ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
   ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
   const iso=select.value==='3d',project=p=>iso?[(p[0]-p[1])*.866,(p[0]+p[1])*.5-p[2]]:[p[0],-p[1]];
   const [x0,x1,y0,y1]=a.boundsM;
   const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].flatMap(([x,y])=>[-a.hM/2,a.hM/2].map(z=>project([x,y,z])));
   const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
   const k=Math.min((W-64)/Math.max(1e-9,xmax-xmin),(H-64)/Math.max(1e-9,ymax-ymin));
   const at=p=>{const q=project(p);return [W/2+k*(q[0]-(xmin+xmax)/2),H/2+k*(q[1]-(ymin+ymax)/2)]};
   const path=(pts,color,close=false,fill=null,dash=[])=>{if(!pts.length)return;ctx.beginPath();pts.forEach((v,i)=>{const [x,y]=at(v);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(close)ctx.closePath();
    ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash(dash);if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.stroke();ctx.setLineDash([])};
   const lift=(poly,z=0)=>poly.map(([x,y])=>[x,y,z]);
   if(iso){const base=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];path(lift(base,-a.hM/2),'#94a3b8',true,'#f1f5f9');
    path(lift(base,a.hM/2),'#94a3b8',true);for(const p of base)path([[...p,-a.hM/2],[...p,a.hM/2]],'#94a3b8')}
   path(lift(a.column),'#334155',true,'#94a3b8');path(lift(a.critical),'#d97706',true,null,[6,4]);
   if(a.outer)path(lift(a.outer),'#dc2626',true,null,[6,4]);
   if(!iso)for(const rail of a.rails)path([[...rail.startM,0],[...rail.endM,0]],'#64748b');
   for(const stem of a.stems){
    if(iso)path([stem.a,stem.b],'#2563eb');else{const [x,y]=at(stem.a);ctx.beginPath();ctx.arc(x,y,Math.max(1.6,Math.min(4,k*stem.diameterMM/2000)),0,2*Math.PI);ctx.fillStyle='#2563eb';ctx.fill()}
   }
   const values=[...a.cornerStresses.map(v=>({p:[v.xM,v.yM,0],v:v.tauKPa})),...a.outerStresses.map(v=>({p:[...v.pointM,0],v:v.tauKPa}))];
   const peak=Math.max(1,...values.map(v=>Math.abs(v.v)));
   for(const v of values){const [x,y]=at(v.p);ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fillStyle=v.v<0?'#2563eb':'#dc2626';ctx.globalAlpha=.35+.65*Math.abs(v.v)/peak;ctx.fill();ctx.globalAlpha=1;
    if(!iso){ctx.font='11px sans-serif';ctx.fillStyle='#111827';ctx.fillText(v.v.toFixed(1),x+6,y-5)}}
  }
  function render(r,plot){
   table.replaceChildren();const t=el('table','',table),num=v=>Number.isFinite(v)?v.toFixed(3):'—';
   const row=(a,b)=>{const tr=el('tr','',t);el('th',a,tr);el('td',String(b),tr)};
   row('Yük durumu',r.caseId);row('İç çevre tepe gerilmesi (kPa)',num(r.inner.peakAbsStressKPa));row('İç kapasite oranı',num(r.inner.ratio));
   row('Donatı aday durumu',r.layout.status);row('Çap (mm)',num(r.layout.diameterMM));row('Düşey gövde adedi',r.layout.count??0);
   row('Düz gövde boyu (m)',num(r.layout.straightStemLengthM));row('Düz gövde kütlesi (kg)',num(r.layout.straightStemMassKG));
   row('Dış çevre (m)',num(r.contour?.lengthM));row('Dış tepe gerilmesi (kPa)',num(r.outer?.peakAbsKPa));row('Dış hesap',r.outer?'Harici bileşke ile aday':'Harici bileşke yok');
   row('Tasarım izni','KAPALI');
   meta.textContent=(r.contour?'Dış çevre kimliği: '+r.contour.geometryHash+'\n':'')+r.limits.join('\n');draw();
  }
  sample.onclick=()=>{
   clear('Sentetik örnek; gerçek proje tasarımı değil.');
   const caseId='SYNTHETIC_VISUAL',inner={scope:'EXTERNAL_TBDY7118_STRESS_INPUT',caseId,confirm:true,source:'Sentetik örnek',
    fullInteriorPerimeterVerified:true,singleCriticalSection:true,uniformEffectiveDepth:true,noTorsionTransfer:true,netDesignShearVerified:true,
    JConvention:'RECTANGULAR_STRIP_POLAR_PLUS_SECOND_MOMENT',columnWidthsM:[.4,.6],hM:.5,dM:.4,VdKN:2376,fctdMPa:1.2,
    DAlreadyIncluded:true,simultaneousSignedMoments:true,section:'INTERIOR_RECTANGULAR',momentsKNm:[0,0]};
   const layout={scope:'EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT',caseId,confirm:true,source:'Sentetik örnek',geometrySourceVerified:true,geometrySource:'Sentetik engelsiz radye',
    externalDesignStressVerified:true,DAlreadyIncluded:true,type:'closed-stirrup-strips',columnWidthsM:[.4,.6],clearBoundsM:[-4,4,-4,4],obstacles:[],
    hM:.5,dM:.4,extensionM:2,coverTopM:.04,coverBottomM:.04,minimumClearM:.025,tauPDMPa:1.65,fctdMPa:1.2,fydMPa:365,
    diametersMM:[8,10,12,14,16],spacingsM:[.1,.15,.2],legsPerFace:[2,4,6,8]};
   input.value=JSON.stringify({scope:'EXTERNAL_PUNCHING_VISUAL_REPORT_INPUT',confirm:true,caseId,inner,layout},null,2);
  };
  input.oninput=()=>clear('Girdi değişti; sonuç geçersiz.');select.onchange=draw;cancel.onclick=()=>clear('İptal edildi.');
  run.onclick=()=>{clear('Hesap hazırlanıyor…');let url=null;
   try{const data=current(),id=inputHash(data);url=URL.createObjectURL(activeGravityWorkerSource69j);
    const worker=new Worker(url);job={worker,url,timeout:setTimeout(()=>clear('RED: Zımbalama süre sınırı'),30000)};
    run.disabled=true;cancel.disabled=false;
    worker.onerror=e=>{if(job?.worker===worker)clear('RED: '+(e.message||'İş parçacığı hatası'))};
    worker.onmessageerror=()=>{if(job?.worker===worker)clear('RED: Rapor okunamadı')};
    worker.onmessage=({data:m})=>{if(job?.worker!==worker)return;
     try{need(p.isConnected&&identity()===id,'Girdi değişti');if(m.error)throw Error(m.error);
      need(m.punchingReport?.inputHash===id&&m.punchingReport.designAllowed===false&&m.plot?.designAllowed===false,'Rapor kimliği');
      clear('Aday rapor hazır · TASARIM KAPALI');receipt={report:m.punchingReport,plot:m.plot};render(receipt.report,receipt.plot);download.disabled=false;
     }catch(e){clear('RED: '+e.message)}};
    worker.postMessage({punchingVisual:true,input:data,inputHash:id});
   }catch(e){if(url&&!job)URL.revokeObjectURL(url);clear('RED: '+e.message)}};
  download.onclick=()=>{try{need(receipt&&receipt.report.inputHash===identity(),'Girdi değişti');
   const blob=package69j(receipt.report,limits69j.outputBytes),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='minicad-punching-candidate.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
  }catch(e){clear('RED: '+e.message)}};
  clear('Harici girdi veya sentetik örnek gerekli.');
  const timer=setInterval(()=>{if(!p.isConnected){clear('Panel kapatıldı');clearInterval(timer)}},250);
  return p;
 }
 function mount(parent){
  const el=(tag,text,par=parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.append(e);return e};
  const p=el('section');p.id='active-gravity-69j';p.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Aktif proje · canlı statik tanı',p);
  el('p','Açık proje, belgeli G/Q, malzeme, temel yayları ve etkin rijitlik girdileri. Kütle kapsamı ve psi açıkça beyan edilir; DTS, spektrum ve mod sayısı gerekmez. Deprem yükü uygulanmaz. Tasarım kilitli.',p);
  el('p','Perdeli süreklilik adayı: JSON içinde connectionProfile=SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC, connectionConfirm=true ve connectionSource açık kaynak beyanı gerekir. Yalnız doğrulanabilir fiziksel bağlantı geometrisi; genel tasarım değil.',p);
  const ta=el('textarea','',p);ta.rows=12;ta.style.width='100%';ta.setAttribute('aria-label','Aktif proje analiz girdileri');
  const reset=el('button','Aktif proje girdi şablonu',p);
  const inputs=['G','Q'].map(k=>{const l=el('label',k+' katsayısı ',p),i=el('input','',l);i.type='number';i.step='any';i.value=1;i.setAttribute('aria-label','Aktif '+k+' katsayısı');return i});
  const b=el('button','Aktif projeyi statik çöz',p),dl=el('button','Aktif statik tanı JSON indir',p),out=el('pre','',p);
  out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';out.setAttribute('role','status');
  el('h4','Aktif proje · ayrı statik yük durumları',p);
  el('p','1–8 durum; her durumda temel teması yeniden çözülür. Katsayılar kullanıcı beyanıdır, yönetmelik birleşimi değildir.',p);
  const batchInput=el('textarea','',p);batchInput.rows=5;batchInput.style.width='100%';
  batchInput.setAttribute('aria-label','Aktif statik yük durumları JSON');
  batchInput.placeholder='[{"id":"G","G":1,"Q":0},{"id":"GQ","G":1,"Q":1}]';
  const batchButton=el('button','Yük durumlarını ayrı ayrı çöz',p),
    batchDl=el('button','Yük durumları tanı JSON indir',p),batchOut=el('pre','',p);
  batchOut.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';batchOut.setAttribute('role','status');
  const progress=el('progress','',p),cancel=el('button','Statik hesabı iptal et',p),stats=el('small','',p);
  progress.setAttribute('aria-label','Statik hesap aşaması');stats.style.display='block';
  const panels={single:{run:b,download:dl,out,receipt:null},batch:{run:batchButton,download:batchDl,out:batchOut,receipt:null}};
  const singleInspect=el('button','Tekil statik sonucu incele',p),batchInspect=el('button','Çoklu statik sonuçları incele',p);
  panels.single.inspect=singleInspect;panels.batch.inspect=batchInspect;
  const inspector=mountInspector(p,mode=>panels[mode].receipt,mode=>currentRequest(mode));
  singleInspect.onclick=()=>inspector.load('single');batchInspect.onclick=()=>inspector.load('batch');
  let job=null;
  function stop(){
   if(job){job.worker.terminate();URL.revokeObjectURL(job.url);job=null}
   b.disabled=batchButton.disabled=false;cancel.disabled=true;progress.hidden=true;
  }
  function clear(mode,message='Girdi veya proje değişti; sonuç yok.'){
   const a=panels[mode];a.receipt=null;a.download.disabled=true;a.inspect.disabled=true;a.out.textContent=message;inspector.check();
  }
  function invalidate(message){
   stop();stats.textContent='';clear('single',message);clear('batch',message);
  }
  function args(mode){
   const input=JSON.parse(ta.value);
   if(mode==='batch')return [input,JSON.parse(batchInput.value)];
   need(inputs.every(e=>e.value.trim()),'Katsayı gerekli');
   return [input,[{id:'single',G:Number(inputs[0].value),Q:Number(inputs[1].value)}]];
  }
  function currentRequest(mode){return request(...args(mode),mode)}
  invalidate();
  ta.oninput=()=>invalidate();
  reset.onclick=()=>{invalidate();try{ta.value=JSON.stringify(staticGravityAssembly69j.template(),null,2)}catch(e){out.textContent='RED: '+e.message}};
  for(const i of inputs)i.oninput=()=>{if(job?.mode==='single')stop();clear('single')};
  batchInput.oninput=()=>{if(job?.mode==='batch')stop();clear('batch')};
  cancel.onclick=()=>{const mode=job?.mode;stop();stats.textContent='';if(mode)clear(mode,'Hesap iptal edildi; sonuç yok.')};
  function launch(mode){
   stop();clear(mode);stats.textContent='';
   const a=panels[mode];let url=null;
   try{
    need(typeof Worker==='function'&&activeGravityWorkerSource69j instanceof Blob,'Web Worker desteği gerekli');
    const [input,cases]=args(mode),req=request(input,cases,mode);
    need(new Blob([JSON.stringify({model:M,input,cases})]).size<=8*1024*1024,'Girdi boyut sınırı (8 MiB)');
    url=URL.createObjectURL(activeGravityWorkerSource69j);const worker=new Worker(url);
    const started=performance.now();job={worker,url,req,mode,started};
    b.disabled=batchButton.disabled=true;cancel.disabled=false;progress.hidden=false;
    progress.max=req.cases.length+4;progress.value=0;a.out.textContent='Statik hesap hazırlanıyor…';
    const fail=msg=>{if(job?.worker!==worker)return;stop();clear(mode,'RED: '+msg);stats.textContent=''};
    const guard=()=>{
     if(job?.worker!==worker)return false;
     if(!p.isConnected){fail('Panel kapatıldı');return false}
     if(performance.now()-started>=limits69j.timeMs){fail('Hesap süresi sınırı aşıldı');return false}
     try{need(receiptMatches(req,currentRequest(mode)),'Proje veya girdi değişti')}
     catch(e){fail(e.message);return false}
     return true;
    };
    worker.onerror=e=>fail(e.message||'Statik iş parçacığı hatası');
    worker.onmessageerror=()=>fail('Sonuç okunamadı');
    worker.onmessage=({data})=>{
     if(!guard())return;
     if(data.error)return fail(data.error);
     if(!receiptMatches(data,req))return fail('İş kimliği uyuşmadı');
     if(data.stage){progress.value=Math.min(progress.max,Math.max(progress.value,data.stage));a.out.textContent=data.label;return}
     if(!(data.blob instanceof Blob)||data.blob.size>limits69j.outputBytes||typeof data.summary!=='string')
      return fail('Eksik veya büyük sonuç paketi');
     const seconds=(performance.now()-started)/1000;
     stop();a.receipt=data;a.out.textContent=data.summary;a.download.disabled=false;a.inspect.disabled=false;
     stats.textContent=seconds.toFixed(1)+' sn · JSON '+(data.blob.size/1048576).toFixed(2)+' MiB';
    };
    worker.postMessage({model:M,floor:fi,input,req});
   }catch(e){if(job)stop();else if(url)URL.revokeObjectURL(url);clear(mode,'RED: '+e.message)}
  }
  for(const mode of ['single','batch']){
   const a=panels[mode];a.run.onclick=()=>launch(mode);
   a.download.onclick=()=>{try{
    need(receiptMatches(a.receipt,currentRequest(mode)),'Proje veya girdi değişti');
    const url=URL.createObjectURL(a.receipt.blob),link=document.createElement('a');link.href=url;
    link.download=mode==='single'?'active-gravity-diagnostic.json':'active-gravity-case-set-diagnostic.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
   }catch(e){clear(mode,'RED: '+e.message)}};
  }
  const timer=setInterval(()=>{
   if(!p.isConnected){stop();inspector.dispose();clearInterval(timer);return}
   if(job){
    try{need(receiptMatches(job.req,currentRequest(job.mode)),'Proje veya girdi değişti');
     need(performance.now()-job.started<limits69j.timeMs,'Hesap süresi sınırı aşıldı');
     stats.textContent=((performance.now()-job.started)/1000).toFixed(1)+' sn';
    }catch(e){const mode=job.mode;stop();clear(mode,'RED: '+e.message);stats.textContent=''}
   }
   for(const mode of ['single','batch'])if(panels[mode].receipt){
    try{if(!receiptMatches(panels[mode].receipt,currentRequest(mode)))clear(mode)}
    catch{clear(mode)}
   }
  },250);
  mountPunchingReport(parent);
  return p;
 }

 return {solve,current,solveCases,currentCases,inventory,resultCoverage,contactAudit,budgetPlan,accountBudget,request,receiptMatches,inspectResult,constraintInspection,memberDiagram,nodeBalance,foundationView,rotateShell,shellCommonAxes,shellCut,shellPerimeter,perimeterBalance,localShellBalance,localColumnLoadBalance,surfaceLoadAudit,columnPerimeterCandidates,columnPerimeterBounds,columnTransfer,columnFootprintAudit,conditionalPunchingDesign,eccentricPunchingDesign,seismicMomentPartition,seismicPunchingStress,punchingReinforcement,distributedPunchingLayout,stripPunchingLayout,outerPunchingContour,outerPunchingStress,punchingVisualReport,punchingPlotData,punchingDemandBalance,livePunchingDemand,recoverShellPatch,shellEdgeEquilibrium,shellExternalBalance,shellAffineLoadLedger,equilibratedShearFlux,recoveredRaftPressure,raftContactFront,continuousContactTriangle,continuousRaftContactOperator,consistentContactSolve,solveContinuousRaft,wallFoundationTransfer,wallBaseSectionAudit,balancedWallLine,conservativeShellEdgeNetwork,splitShellBoundaryLoads,affineShellCellFit,polynomialShellCellFit,reducePolynomialTraceJumps,shellTensorCompatibility,wallEdgeNetworkAudit,continuousMeshSample,compareContinuousRefinements,continuousMeshSensitivity,comparePunchingMeshes,punchingMeshSample,punchingConvergence,mount};
})();

/* Reuse the tested DOM-free vertical engine blob, never rewrite its offsets.
   The appended script installs its own static-only message handler. */
const activeGravityWorkerSource69j=typeof document==='undefined'?null:
 new Blob([verticalWorkerSource69j,'\n',document.currentScript.textContent],{type:'text/javascript'});
if(typeof document==='undefined'&&typeof self!=='undefined'){
 self.onmessage=async ({data})=>{
  try{
   if(data.punchingVisual===true){
    if(JSON.stringify(data.input).length>200000)throw Error('Zımbalama girdi boyutu');
    const r=activeGravity69j.punchingVisualReport(data.input);
    if(r.inputHash!==data.inputHash)throw Error('Zımbalama rapor kimliği');
    const plot=activeGravity69j.punchingPlotData(r);
    if(JSON.stringify(r).length>limits69j.outputBytes)throw Error('Zımbalama rapor boyutu');
    postMessage({punchingReport:r,plot});return;
   }
   if(data.inspect===true){
    if(!(data.blob instanceof Blob)||data.blob.size>limits69j.outputBytes)throw Error('İnceleme paket sınırı');
    const doc=JSON.parse(await data.blob.text()),req=data.req;
    const cases=doc.scope==='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC'?doc.cases:[{id:'single',G:doc.weights.G,Q:doc.weights.Q}];
    const expected={modelHash:doc.modelHash,inputHash:doc.inputHash,caseHash:hash65a(center65a.canonical(cases)),mode:doc.scope==='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC'?'batch':'single'};
    if(!activeGravity69j.receiptMatches(expected,req))throw Error('İnceleme paket kökeni');
    const inspection=activeGravity69j.inspectResult(doc,data.caseId,data.elementId,data.includeMpc===true);
    postMessage({...expected,inspection});return;
   }
   M=data.model;fi=data.floor;
   const req=activeGravity69j.request(data.input,data.req.cases,data.req.mode);
   if(!activeGravity69j.receiptMatches(req,data.req))throw Error('İş kimliği uyuşmadı');
   const receipt={modelHash:req.modelHash,inputHash:req.inputHash,caseHash:req.caseHash,mode:req.mode};
   const emit=(stage,label)=>postMessage({...receipt,stage,label});
   const batch=activeGravity69j.solveCases(data.input,req.cases,emit);
   emit(req.cases.length+4,'Sonuç paketi');
   let result=batch,summary;
   if(req.mode==='single'){
    const {caseId,...single}=batch.results[0];result={...single,meshInventory:batch.meshInventory,resourceAudit:batch.resourceAudit,connectionAudit:batch.connectionAudit};
    summary={model:result.model,modelHash:result.modelHash,weights:result.weights,
     frames:result.frames.length,shells:result.shells.length,
     maxAbsUZM:result.displacements.reduce((m,x,i)=>i%6===2?Math.max(m,Math.abs(x)):m,0),
     open:result.open,equilibriumError:result.equilibriumError,resourceAudit:result.resourceAudit,designAllowed:false};
   }else summary={modelHash:batch.modelHash,inputHash:batch.inputHash,
    cases:batch.results.map(r=>({id:r.caseId,weights:r.weights,frames:r.frames.length,shells:r.shells.length,
     open:r.open,equilibriumError:r.equilibriumError})),resourceAudit:batch.resourceAudit,designAllowed:false};
   const blob=package69j(result,limits69j.outputBytes);
   postMessage({...receipt,summary:JSON.stringify(summary,null,2),blob});
  }catch(e){postMessage({error:e.message||String(e)})}
 };
}
