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
  const adaptive=raw.adaptive===true,maxModeCount=adaptive?num(raw.maxModeCount,'Otomatik mod üst sınırı'):null;
  need(!adaptive||(Number.isInteger(maxModeCount)&&maxModeCount>=modeCount&&maxModeCount<=32),'Otomatik mod üst sınırı başlangıç ile 32 arasında olmalı');
  const reduction=reductionOptions(raw.reduction),effects=effectOptions(raw.effects);
  let fullEccentric=null;
  if(raw.fullEccentric!=null){
   need(raw.eccentric===true&&raw.fullEccentric.confirm===true&&reduction?.scale?.base,'Tam kat kütlesi için dışmerkezlik ve fiziksel taban ölçek beyanı gerekli');
   const src=raw.fullEccentric.source;need(typeof src==='string'&&src.trim()&&src.trim().length<=300,'Kat kütlesi ve plan boyutu beyan kaynağı gerekli');
   fullEccentric={confirm:true,source:src.trim()};
  }
  let driftLimit=null;
  if(raw.driftLimit!=null){
   need(fullEccentric&&reduction?.scale?.base,'Etkin öteleme sınırı için fiziksel taban ve tam dışmerkezlik tanısı gerekli');
   driftLimit=driftLimitOptions(raw.driftLimit);
  }
  return {modeCount,SDS,SD1,source:raw.source.trim(),confirm:true,eccentric:raw.eccentric===true,adaptive,maxModeCount,reduction,effects,fullEccentric,driftLimit};
 }
 // Effective R/D and period provenance are user declarations, not a system classifier.
 function reductionOptions(raw) {
  if(raw==null)return null;
  const number=(v,label)=>{need((typeof v==='number'||typeof v==='string'&&v.trim())&&finite(Number(v))&&Number(v)>0,label+' pozitif olmalı');return Number(v)};
  const source=(x,label)=>{need(typeof x==='string'&&x.trim()&&x.trim().length<=300,label+' gerekli');return x.trim()};
  need(raw.confirm===true,'Etkin R/D ve I beyanı gerekli');
  const I=number(raw.I,'I');need([1,1.2,1.5].includes(I),'I 1, 1.2 veya 1.5 olmalı');
  const direction=k=>{const R=number(raw[k]?.R,k+' R'),D=number(raw[k]?.D,k+' D');need(R/I>=1&&D>=1,'Ra en az 1 olmalı');return {R,D}};
  let scale=null;
  if(raw.scale!=null){
   const x=raw.scale;need(x.confirm===true,'Periyot/düzensizlik beyanı gerekli');
   const period=k=>({Tp:number(x[k]?.Tp,k+' Tp'),TpA:number(x[k]?.TpA,k+' TpA')});
   need(['UNKNOWN','A1_B2_B3_DECLARED','NONE_TABLE36_DECLARED'].includes(x.irregularity),'Düzensizlik beyanı gerekli');
   let base=null;
   if(x.base!=null){
    const b=x.base;
    need(b.confirm===true&&b.kind==='NO_BASEMENT_DECLARED','Yalnız bodrumsuz bina beyanı destekleniyor');
    need((typeof b.baseZM==='number'||typeof b.baseZM==='string'&&b.baseZM.trim())&&finite(Number(b.baseZM)),'Beyan edilen temel üst kotu (m) gerekli');
    base={confirm:true,kind:b.kind,baseZM:Number(b.baseZM),source:source(b.source,'Bina tabanı beyan kaynağı')};
   }
   scale={confirm:true,source:source(x.source,'Periyot ve düzensizlik kaynağı'),irregularity:x.irregularity,X:period('X'),Y:period('Y'),base};
  }
  return {confirm:true,source:source(raw.source,'R/D/I kaynağı'),I,X:direction('X'),Y:direction('Y'),scale};
 }
 // Additional load declarations. Explicit zero is valid; an omitted
 // source surface, unknown DTS, or absent provenance is not.
 function effectOptions(raw){
  if(raw==null)return null;
  const source=(v,label)=>{need(typeof v==='string'&&v.trim()&&v.trim().length<=300,label+' gerekli');return v.trim()};
  const number=(v,label)=>{need((typeof v==='number'||typeof v==='string'&&v.trim())&&finite(Number(v)),label+' gerekli');return Number(v)};
  need(raw.confirm===true&&raw.separateFromGravity===true&&['1','1a','2','2a','3','3a','4','4a'].includes(raw.dts),'DTS ve G/Q içinde tekrarlanmayan ek yük beyanı gerekli');
  // A high-DTS preflight must be available without forcing a negative declaration.
  // The downstream whole-model approximation gate never treats that declaration as proof.
  const rows=(v,label,build)=>{
   need(Array.isArray(v)&&v.length<=600&&v.every(x=>typeof x?.element==='string'&&x.element.trim())&&new Set(v.map(x=>x.element)).size===v.length,label+' kapsam/kimliği');
   return v.map(build).sort((a,b)=>a.element.localeCompare(b.element));
  };
  return {confirm:true,separateFromGravity:true,dts:raw.dts,localExclusion:raw.localExclusion===true,verticalSource:source(raw.verticalSource,'DTS/düşey kapsam kaynağı'),snowSource:source(raw.snowSource,'Kar yükü kaynağı'),earthSource:source(raw.earthSource,'Yatay zemin itkisi kaynağı'),
   snow:rows(raw.snow,'Kar',x=>{const q=number(x.pressureKNm2,'Kar basıncı');need(q>=0,'Kar basıncı negatif olamaz');return {element:x.element,pressureKNm2:q}}),
   earth:rows(raw.earth,'Zemin itkisi',x=>({element:x.element,hx:number(x.hx,'H X basıncı'),hy:number(x.hy,'H Y basıncı')}))};
 }
 function request(input,raw){
  need(input?.confirm===true,'Hazırlanmış proje girdileri gerekli');
  live65d.input(input.static);
  return {modelHash:hash(M),inputHash:hash(input),optionHash:hash(options(raw))};
 }
 function matches(a,b){return !!a&&!!b&&['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k])}
 function spectrum(e,raw,g,expectedCount){
  const o=options(raw),p={SDS:o.SDS,SD1:o.SD1,TA:.2*o.SD1/o.SDS,TB:o.SD1/o.SDS,TL:6,damping:.05};expectedCount=expectedCount??o.modeCount;
  need(finite(g)&&g>0&&Number.isInteger(expectedCount)&&expectedCount>=2&&expectedCount<=32&&e.modes.length===expectedCount&&e.modes.every((m,i)=>m.mode===i+1&&finite(m.periodS)&&m.periodS>0&&m.effectiveMassT.length===3&&m.effectiveMassT.every(x=>finite(x)&&x>=0)),'Modal spektrum girdisi');
  const C=e.modes.map(a=>e.modes.map(b=>spectrum63gRho(a.periodS,b.periodS)));
  const directions=['X','Y'].map((axis,k)=>{
   const modes=e.modes.map(m=>{const SaG=spectrum63gSa(p,m.periodS,k),inertiaKN=m.effectiveMassT[k]*SaG*g;need(finite(SaG)&&finite(inertiaKN),'Spektrum taşması');return {mode:m.mode,SaG,inertiaKN}});
   return {axis,modes,totalModelInertiaCqcKN:spectrum63gCombine(modes.map(m=>m.inertiaKN),C).cqc};
  });
  return {parameters:p,source:o.source,directions,correlation:C,scope:'UNREDUCED_ELASTIC_WHOLE_MODEL_INERTIA_ONLY'};
 }
 // Group the existing remeshed equivalent load ledger by source element owner.
 // No shift of physical masses, no diaphragm or code-level story assignment.
 // TBDY 4.5.9.2: add 30% of the explicitly declared snow on each
 // exposed slab to the SAME three-translational lumped mass matrix.
 // G/Q load vectors and static contact baseline are deliberately unchanged.
 function snowMassModel(r,p,owners,effects,g){
  if(!effects)return p;
  const expected=owners.filter(v=>r.classes[v.key]==='slab').map(v=>v.key),bySource=new Map(effects.snow.map(v=>[v.element,v.pressureKNm2]));
  need(effects.separateFromGravity===true&&expected.length===bySource.size&&expected.every(k=>bySource.has(k))&&finite(g)&&g>0,'Kütle için her döşemenin ayrı kar yükü gerekli');
  const m=p.m,diagonal=m.mass.diagonal.slice(),nodal=m.mass.nodal.slice(),byDof=new Map(m.nodes.map((n,i)=>[n.dofs[2],{node:n,i}])),byPart=new Map(),used=new Set(),added=Array(m.n).fill(0),factor=.3;
  need(nodal.length===m.nodes.length&&diagonal.length===m.n&&byDof.size===m.nodes.length,'Kar kütle düğüm kapsamı');
  let totalSnowKN=0;
  for(const f of p.els){
   if(!bySource.has(f.element))continue;
   const pressure=bySource.get(f.element);need(f.kind==='shell'&&r.classes[f.element]==='slab'&&finite(pressure)&&pressure>=0&&f.dofs.length===18,'Kar kütle yüzeyi');
   const xyz=f.xyz.map(v=>v.map(x=>x/100));need(xyz.every(v=>Math.abs(v[2]-xyz[0][2])<1e-8),'Kar kütlesi yatay döşeme gerektirir');
   const load=load52Tri(xyz,[0,0,-pressure]),snow=load.nodal.flat().map(v=>-v);
   byPart.set(f.id,snow);used.add(f.element);totalSnowKN+=pressure*load.area;
   for(let j=2;j<f.dofs.length;j+=6){
    const hit=byDof.get(f.dofs[j]);need(hit&&hit.node.dofs.every((id,k)=>id===f.dofs[j-2+k]),'Kar kütle DOF kimliği');
    const weight=snow[j],mass=factor*weight/g;need(finite(mass)&&mass>=0,'Kar düğüm kütlesi');
    nodal[hit.i]+=mass;
    for(const id of hit.node.dofs.slice(0,3)){diagonal[id-1]+=mass;added[id-1]+=mass}
   }
  }
  need(used.size===bySource.size,'Atanmamış kar kütlesi');
  const totalMassT=factor*totalSnowKN/g,before=m.mass.nodal.reduce((s,v)=>s+v,0),after=nodal.reduce((s,v)=>s+v,0);
  need(finite(after)&&Math.abs(after-before-totalMassT)<=1e-8*Math.max(1,after)&&m.nodes.every((v,i)=>v.dofs.every((id,k)=>Math.abs(diagonal[id-1]-(k<3?nodal[i]:0))<=1e-8*Math.max(1,nodal[i]))),'Kar kütle toplamı/DOF kapanışı');
  return {...p,m:{...m,mass:{...m.mass,nodal,diagonal}},snowMass:{factor,totalSnowKN,totalMassT,beforeMassT:before,afterMassT:after,byPart,added}};
 }
 function massPartition(r,p,source,d,e,sp,owners,floors,internal={}){
  const m=p.m,n=d.fullDofs,psi=m.mass.psi,snowFactor=p.snowMass?.factor??0,g=r.mass.gravity,sum=a=>a.reduce((t,x)=>t+x,0),
   close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
  need(m.n===n&&d.fullMassDiagonal.length===n&&m.nodes.length*6===n&&finite(psi)&&psi>=0&&psi<=1&&finite(g)&&g>0,'Kütle defteri kapsamı');
  const ledger=sections68tc.ledger({...r,n},p.els,{...source,G:m.F.G,Q:m.F.Q});
  need(!ledger.points.length&&source.records.every(v=>v.mass===true),'Atanmamış nokta kütlesi veya yük kapsamı');
  const owner=new Map(owners.map(v=>[v.key,v])),nodeByZ=new Map(),groups=new Map(),entries=[],totals=new Float64Array(n);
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
   if(!groups.has(key))groups.set(key,{key,floor:isRaft?null:o.floor,name:isRaft?'Radye':floors[o.floor].name,mass:0,G:0,Q:0,S:0,byNode:new Map()});
   const group=groups.get(key);
   for(let j=2;j<row.dofs.length;j+=6){
    const node=nodeByZ.get(row.dofs[j]);need(node&&node.dofs.every((v,i)=>v===row.dofs[j-2+i]),'Yük düğüm kimliği');
    const G=-row.G[j],Q=-row.Q[j],S=p.snowMass?.byPart.get(row.id)?.[j]??0;need(finite(G)&&finite(Q)&&finite(S)&&G>=-1e-9&&Q>=-1e-9&&S>=0,'Negatif kütle katkısı');
    const weight=Math.max(0,G)+psi*Math.max(0,Q)+snowFactor*S,mass=weight/g;
    need(finite(mass)&&mass>=0,'Kütle katkısı');
    group.G+=Math.max(0,G);group.Q+=Math.max(0,Q);group.S+=S;group.mass+=mass;
    entries.push({key:row.element,cls,node,G:Math.max(0,G),Q:Math.max(0,Q),S,mass});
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
  need(upper>0&&raft>0&&e.totalDirectionalMassT.every(v=>close(v,whole))&&rows.every(v=>close(v.mass,(v.G+psi*v.Q+snowFactor*v.S)/g)),'Toplam kütle defteri uyuşmazlığı');
  // Excitation vector of the upper-source mass only: norm in the diagonal
  // physical mass metric, including fractional upper mass at mixed nodes.
  const upperByZ=new Map();
  for(const row of rows.filter(v=>v.key!=='raft'))for(const [id,v] of row.byNode)upperByZ.set(id,(upperByZ.get(id)||0)+v.mass);
  const upperInfluenceNormT=sum([...nodeByZ].map(([id,node])=>{const u=upperByZ.get(id)||0,t=totals[node.dofs[0]-1];return t?u*u/t:0}));
  need(upperInfluenceNormT>0&&upperInfluenceNormT<=upper+1e-8,'Üstyapı etki vektörü normu');
  internal.upperByZ=upperByZ;internal.upperInfluenceNormT=upperInfluenceNormT;internal.entries=entries;
  const report=rows.map(v=>({key:v.key,floor:v.floor,name:v.name,massT:v.mass,GKN:v.G,QKN:v.Q,SKN:v.S,weightKN:v.mass*g,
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
  return {status:'SOURCE_OWNER_PARTITION_DIAGNOSTIC',...locks,psi,snowMassFactor:snowFactor,snowMassT:snowFactor*sum(rows.map(v=>v.S))/g,gravity:g,wholeMassT:whole,raftMassT:raft,upperMassT:upper,maxNodeErrorT:maxNodeError,maxModeErrorKN,maxParticipationError,upperInfluenceNormT,rows:report,directions,
   scope:'Kütle kaynak elemanın sahibi kata göre ayrılır. Kütle yeri ve diyafram değiştirilmez. Kat atalet bileşkesi kat kesmesi değildir; CQC ayrı işaretli mod toplamlarından hesaplanır, CQC büyüklükleri toplanmaz/çıkarılmaz. Normatif taban, modal yeterlilik ve dışmerkezlik doğrulanmadı.'};
 }
 // A physical-elevation tributary inventory, NOT a changed mass matrix:
 // validate geometric story interfaces, horizontal member top surfaces and
 // vertical element spans, then allocate source nodal G and Q separately.
 // Vertical shares preserve the first moment by linear interpolation.
 // Horizontal elements are attributed to their verified top interface;
 // their actual center heights and projection moment difference are retained.
 function physicalLevelMass(r,p,d,e,sp,owners,floors,internal,partition){
  const entries=internal.entries,psi=partition.psi,snowFactor=partition.snowMassFactor??0,g=partition.gravity,tol=1e-7,sum=a=>a.reduce((t,v)=>t+v,0);
  const close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
  need(entries?.length&&partition.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC'&&d.fullDofs===p.m.n,'Doğrulanmış yük ve kütle defteri gerekli');
  need(Array.isArray(floors)&&floors.length>0&&floors[0].ground===true&&floors.slice(1).every(f=>f.ground!==true),'Bodrum veya bina taban kotu belirsiz: açık kapsam gerekli');
  const ownerByKey=new Map(owners.map(v=>[v.key,v])),nodeByDof=new Map(p.m.nodes.flatMap(v=>v.dofs.map(d=>[d,v]))),parts=new Map(),bySource=new Map();
  need(ownerByKey.size===owners.length&&nodeByDof.size===p.m.n,'Kaynak/düğüm kimliği');
  for(const el of p.els){need(ownerByKey.has(el.element),'Ağ kaynak kimliği');if(!parts.has(el.element))parts.set(el.element,[]);parts.get(el.element).push(el)}
  for(const v of entries){need(v.node.xyzM.length===3&&v.node.xyzM.every(finite)&&v.cls===r.classes[v.key]&&close(v.mass,(v.G+psi*v.Q+snowFactor*(v.S??0))/g),'Kaynak kütle kaydı');if(!bySource.has(v.key))bySource.set(v.key,[]);bySource.get(v.key).push(v)}
  need(bySource.size===ownerByKey.size&&parts.size===ownerByKey.size,'Eleman kütle ve ağ kapsamı');
  const sourceBounds=o=>{need(o.z?.length===2&&o.z.every(finite)&&o.z[1]>o.z[0],'Kaynak eleman düşey boyutu');return o.z.map(z=>z/100)};
  const raft=owners.filter(v=>r.classes[v.key]==='raft');need(raft.length>0,'Radye üst kotu gerekli');
  const baseZ=sourceBounds(raft[0])[1];need(raft.every(v=>Math.abs(sourceBounds(v)[1]-baseZ)<tol),'Çoklu radye üst kotu belirsiz');
  const levels=[baseZ];for(const [i,f] of floors.entries()){
   need(finite(f.h)&&f.h>0,'Kat yüksekliği');
   const slabs=owners.filter(v=>v.floor===i&&r.classes[v.key]==='slab');need(slabs.length>0,'Her katta döşeme üst kotu gerekli');
   const z=sourceBounds(slabs[0])[1];
   need(slabs.every(v=>Math.abs(sourceBounds(v)[1]-z)<tol)&&Math.abs(z-levels[i]-f.h/100)<tol,'Kat/döşeme üst kotu veya kat yüksekliği uyuşmazlığı');
   levels.push(z);
  }
  const bins=[{key:'raft',floor:null,name:'Radye (yerinde)',zM:null},{key:'base',floor:null,name:'Radye üstü geometrik taban',zM:baseZ},...floors.map((f,i)=>({key:'level:'+i,floor:i,name:f.name,zM:levels[i+1]}))].map(v=>({...v,massT:0,GKN:0,QKN:0,SKN:0,actualMoment:[0,0,0],projectedMomentZ:0,byClass:{},byNode:new Map()}));
  const add=(bin,v,w)=>{
   need(finite(w)&&w>=0&&w<=1+1e-12,'Kat kütle payı');if(w===0)return;
   const mass=v.mass*w;bin.massT+=mass;bin.GKN+=v.G*w;bin.QKN+=v.Q*w;bin.SKN+=(v.S??0)*w;
   for(let i=0;i<3;i++)bin.actualMoment[i]+=mass*v.node.xyzM[i];
   bin.projectedMomentZ+=mass*(bin.zM??v.node.xyzM[2]);
   bin.byClass[v.cls]=(bin.byClass[v.cls]||0)+mass;
   const id=v.node.dofs[2];if(!bin.byNode.has(id))bin.byNode.set(id,{node:v.node,mass:0});bin.byNode.get(id).mass+=mass;
  };
  const manifest=[];let verticalError=0,horizontalProjectionMoment=0;
  for(const o of owners){
   const cls=r.classes[o.key],fs=parts.get(o.key),vs=bySource.get(o.key),[low,high]=sourceBounds(o);
   need(fs?.length&&vs?.length,'Kaynak eleman kapsamı');
   const nodes=[...new Set(fs.flatMap(f=>{
    need(f.dofs.length===(f.kind==='frame'?12:f.kind==='shell'?18:0),'Ağ elemanı DOF kapsamı');
    const ns=f.dofs.filter((_,i)=>i%6===0).map(id=>nodeByDof.get(id));need(ns.every((n,i)=>n&&n.dofs.every((d,j)=>d===f.dofs[i*6+j])&&n.xyzM.every(finite)),'Ağ düğüm kimliği');
    if(f.kind==='frame')need([f.from,f.to].every((a,i)=>Array.isArray(a)&&a.length===3&&a.every((v,j)=>Math.abs(v-ns[i].xyzM[j])<tol)),'Çubuk ağ geometrisi uyuşmazlığı');
    else need(f.xyz?.length===3&&f.xyz.every((a,i)=>a.length===3&&a.every((v,j)=>Math.abs(v/100-ns[i].xyzM[j])<tol)),'Kabuk ağ geometrisi uyuşmazlığı');
    return ns;
   }))];
   need(nodes.length&&vs.every(v=>nodes.includes(v.node)),'Kaynak kütle düğümü ağda bulunamadı');
   const zs=nodes.map(v=>v.xyzM[2]),zmin=Math.min(...zs),zmax=Math.max(...zs);
   const sourceMass=sum(vs.map(v=>v.mass)),actualZ=sum(vs.map(v=>v.mass*v.node.xyzM[2])),sourceG=sum(vs.map(v=>v.G)),sourceQ=sum(vs.map(v=>v.Q)),sourceS=sum(vs.map(v=>v.S??0)),shares=new Map();
   const put=(b,v,w)=>{add(b,v,w);if(!shares.has(b.key))shares.set(b.key,{key:b.key,massT:0,GKN:0,QKN:0,SKN:0});const q=shares.get(b.key);q.massT+=v.mass*w;q.GKN+=v.G*w;q.QKN+=v.Q*w;q.SKN+=(v.S??0)*w;};
   let rule;
   if(cls==='raft'){
    need(o.type==='Temel'&&fs.every(f=>f.kind==='shell'&&Math.abs(f.tCm/100-(high-low))<tol)&&Math.abs(zmin-(low+high)/2)<tol&&Math.abs(zmax-zmin)<tol,'Radye fiziksel düzlemi');
    rule='RAFT_UNCHANGED';for(const v of vs)put(bins[0],v,1);
   }else{
    need(Number.isInteger(o.floor)&&o.floor>=0&&o.floor<floors.length,'Eleman kat kapsamı');
    const lo=levels[o.floor],hi=levels[o.floor+1],lower=bins[o.floor+1],upper=bins[o.floor+2];
    if(cls==='beam'||cls==='slab'){
     const thickness=high-low;
     need(Math.abs(high-hi)<tol&&low>=lo-tol&&Math.abs(zmax-zmin)<tol&&Math.abs(zmin-(low+high)/2)<tol,'Kiriş/döşeme üst kotu veya fiziksel ağırlık merkezi uyuşmazlığı');
     need(cls==='beam'?o.type==='Kiriş'&&fs.every(f=>f.kind==='frame'&&Math.abs(f.section?.depthM-thickness)<tol):o.type==='Döşeme'&&fs.every(f=>f.kind==='shell'&&Math.abs(f.tCm/100-thickness)<tol),'Yatay eleman kesit doğrulaması');
     rule='HORIZONTAL_TOP_INTERFACE';for(const v of vs)put(upper,v,1);
     horizontalProjectionMoment+=sourceMass*hi-actualZ;
    }else if(cls==='column'||cls==='wall'){
     need(Math.abs(low-lo)<tol&&Math.abs(high-hi)<tol&&Math.abs(zmin-lo)<tol&&Math.abs(zmax-hi)<tol,'Düşey eleman kat aralığı uyuşmazlığı');
     if(cls==='column')need(o.type==='Kolon'&&fs.every(f=>f.kind==='frame'&&Math.hypot(f.to[0]-f.from[0],f.to[1]-f.from[1])<tol&&Math.abs(f.to[2]-f.from[2])>tol),'Düşey kolon geometrisi');
     else{
      need(o.type==='Perde'&&fs.every(f=>f.kind==='shell'),'Düşey perde geometrisi');
      const a=nodes[0].xyzM,b=nodes.find(v=>Math.hypot(v.xyzM[0]-a[0],v.xyzM[1]-a[1])>tol)?.xyzM;
      need(b,'Perde yatay izi');const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      need(nodes.every(v=>Math.abs((v.xyzM[0]-a[0])*dy-(v.xyzM[1]-a[1])*dx)<tol*len),'Perde düşey düzlemi');
     }
     rule='VERTICAL_LINEAR_TRIBUTARY';
     for(const v of vs){const t=(v.node.xyzM[2]-lo)/(hi-lo);need(t>=-tol&&t<=1+tol,'Ara kat kütlesi aralık dışında');const w=Math.max(0,Math.min(1,t));put(lower,v,1-w);put(upper,v,w)}
     const projected=(shares.get(lower.key)?.massT??0)*lo+(shares.get(upper.key)?.massT??0)*hi;
     verticalError=Math.max(verticalError,Math.abs(projected-actualZ));need(close(projected,actualZ),'Düşey eleman kütle momenti korunmadı');
    }else throw Error('Kat kütlesi için doğrulanmamış eleman sınıfı: '+cls);
   }
   const allocations=[...shares.values()];need(close(sum(allocations.map(v=>v.massT)),sourceMass)&&close(sum(allocations.map(v=>v.GKN)),sourceG)&&close(sum(allocations.map(v=>v.QKN)),sourceQ)&&close(sum(allocations.map(v=>v.SKN)),sourceS),'Eleman kütle/G/Q/S kapanışı');
   manifest.push({element:o.key,cls,sourceFloor:cls==='raft'?null:o.floor,rule,sourceBoundsM:[low,high],actualZM:sourceMass?actualZ/sourceMass:null,sourceMassT:sourceMass,GKN:sourceG,QKN:sourceQ,SKN:sourceS,allocations});
  }
  const totalMoment=[0,1,2].map(k=>sum(entries.map(v=>v.mass*v.node.xyzM[k]))),mass=sum(bins.map(v=>v.massT)),
   G=sum(bins.map(v=>v.GKN)),Q=sum(bins.map(v=>v.QKN)),S=sum(bins.map(v=>v.SKN)),levelMassT=sum(bins.slice(2).map(v=>v.massT));
  need(close(mass,partition.wholeMassT)&&close(bins[0].massT,partition.raftMassT)&&close(bins[1].massT+levelMassT,partition.upperMassT)&&close(G,sum(partition.rows.map(v=>v.GKN)))&&close(Q,sum(partition.rows.map(v=>v.QKN)))&&close(S,sum(partition.rows.map(v=>v.SKN??0)))&&totalMoment.every((v,k)=>close(v,sum(bins.map(b=>b.actualMoment[k])))),'Kat kütlesi/G/Q/moment korunumu');
  const projectedZ=sum(bins.map(v=>v.projectedMomentZ));need(close(projectedZ-totalMoment[2],horizontalProjectionMoment),'Düşey moment farkı açıklanamıyor');
  // Check conservation at every physical node, then calculate modal inertia shares
  // from original modes, WITHOUT assigning new motion to intermediate masses.
  const nodeMass=new Map(),aboveMass=new Map();for(const b of bins)for(const [id,v] of b.byNode){nodeMass.set(id,(nodeMass.get(id)||0)+v.mass);if(b.floor!==null)aboveMass.set(id,(aboveMass.get(id)||0)+v.mass)}
  let maxNodeErrorT=0;
  for(const n of p.m.nodes){const total=d.fullMassDiagonal[n.dofs[0]-1],got=nodeMass.get(n.dofs[2])||0;need(close(got,total),'Fiziksel düğüm kütlesi kapanışı');maxNodeErrorT=Math.max(maxNodeErrorT,Math.abs(got-total))}
  const aboveNormT=sum(p.m.nodes.map(n=>{const total=d.fullMassDiagonal[n.dofs[0]-1],a=aboveMass.get(n.dofs[2])||0;return total?a*a/total:0}));
  need(aboveNormT>0&&aboveNormT<=levelMassT+1e-8,'Kat-seviye etki normu');
  let maxModeErrorKN=0;
  const directions=sp.directions.map((axis,k)=>{
   const modes=e.modes.map((mode,i)=>{
    const gamma=mode.participation[k],Sa=axis.modes[i].SaG;
    const contributions=bins.map(b=>{const beta=sum([...b.byNode.values()].map(v=>v.mass*mode.fullVector[v.node.dofs[k]-1]));return {key:b.key,gammaPart:beta,inertiaKN:beta*gamma*Sa*g}});
    const totalKN=sum(contributions.map(v=>v.inertiaKN)),upper=contributions.filter(v=>v.key.startsWith('level:')),aboveGamma=sum(upper.map(v=>v.gammaPart)),aboveKN=sum(upper.map(v=>v.inertiaKN));
    maxModeErrorKN=Math.max(maxModeErrorKN,Math.abs(totalKN-axis.modes[i].inertiaKN));
    need(close(sum(contributions.map(v=>v.gammaPart)),gamma,1e-6)&&close(totalKN,axis.modes[i].inertiaKN,2e-6),'Kat işaretli modal atalet kapanışı');
    return {mode:mode.mode,contributions,totalKN,aboveGamma,aboveKN};
   });
   const cqc=vs=>spectrum63gCombine(vs,sp.correlation).cqc,totalCqcKN=cqc(modes.map(v=>v.totalKN));
   need(close(totalCqcKN,axis.totalModelInertiaCqcKN,2e-6),'Kat modal CQC kapanışı');
   return {axis:axis.axis,modes,totalCqcKN,aboveLevelCqcKN:cqc(modes.map(v=>v.aboveKN)),levelCqcKN:bins.map(b=>({key:b.key,valueKN:cqc(modes.map(v=>v.contributions.find(c=>c.key===b.key).inertiaKN))})),aboveLevelCoverage:adequacy(modes.map(v=>v.aboveGamma**2/aboveNormT))};
  });
  internal.levelBins=bins; // available only after all source and modal closure checks
  const report=bins.map(({byNode,actualMoment,projectedMomentZ,...v})=>({...v,GKN:v.GKN,QKN:v.QKN,actualCenterM:v.massT?actualMoment.map(m=>m/v.massT):null,projectionMomentDeltaTM:projectedMomentZ-actualMoment[2]}));
  return {...locks,status:'PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC',baseZ,baseDefinition:'RAFT_TOP_GEOMETRIC_REFERENCE_NOT_CODE_BASE',levelsM:levels,rows:report,manifest,raftMassT:bins[0].massT,baseUpperMassT:bins[1].massT,levelMassT,wholeMassT:mass,
   maxNodeErrorT,maxModeErrorKN,maxVerticalMomentErrorTM:verticalError,actualMomentTM:totalMoment,projectedMomentZTM:projectedZ,horizontalProjectionMomentTM:horizontalProjectionMoment,aboveInfluenceNormT:aboveNormT,directions,
   scope:'Geometrik kat seviyesi kütle envanteri. Düşey eleman düğüm payları iki kat arayüzüne doğrusal bölünür, yatay eleman üst seviyesine yazılır; fiziksel kütle ve özmodlar yerinde. Geometrik radye üst kotu yönetmelik bina tabanı değildir. Atalet CQC kat kesmesi veya tam dışmerkezlik değildir.'};
 }
 // Physical elastic section-resultant and endpoint relative displacement.
 // Cut uses a virtual unit horizontal translation of the nodes above a
 // geometric interior plane. Constraint admissibility is mandatory;
 // w^T K u = w^T M phi Gamma Sa*g, with u=phi Gamma Sa*g/lambda.
 // This is a discrete FE cut (lumped nodal mass), not a normative base shear.
 function storyResponse(r,p,d,e,sp,owners,floors,ph,g){
  const m=p.m,N=d.fullDofs,tol=1e-7,sum=v=>v.reduce((a,b)=>a+b,0);
  const close=(a,b,t=1e-7)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
  need(ph?.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'&&ph.levelsM.length===floors.length+1&&m.n===N&&d.fullMassDiagonal.length===N&&finite(g)&&g>0,'Doğrulanmış geometrik kat/kütle ağı gerekli');
  need(Array.isArray(m.upper)&&Array.isArray(m.rows)&&m.nodes.length*6===N,'Fiziksel rijitlik/kısıt kapsamı');
  const nodeByDof=new Map(),byOwner=new Map(),ownerByKey=new Map(owners.map(v=>[v.key,v]));
  for(const n of m.nodes){
   need(n.xyzM?.length===3&&n.xyzM.every(finite)&&n.dofs?.length===6,'Fiziksel düğüm');
   for(const [k,id] of n.dofs.entries()){need(Number.isInteger(id)&&id>=1&&id<=N&&!nodeByDof.has(id)&&d.translationAxes[id-1]===(k<3?k:-1),'Düğüm/DOF kimliği');nodeByDof.set(id,n)}
  }
  for(const f of p.els){need(ownerByKey.has(f.element),'Ağ sahibi');if(!byOwner.has(f.element))byOwner.set(f.element,[]);const ns=f.dofs.filter((_,i)=>i%6===0).map(id=>nodeByDof.get(id));need(ns.length===(f.kind==='frame'?2:f.kind==='shell'?3:0)&&ns.every((n,i)=>n&&n.dofs.every((v,k)=>v===f.dofs[6*i+k])),'Ağ parçası düğümü');byOwner.get(f.element).push(ns)}
  const fullK=m.upper;need(fullK.every(v=>v.length===3&&Number.isInteger(v[0])&&Number.isInteger(v[1])&&v[0]>=1&&v[1]>=v[0]&&v[1]<=N&&finite(v[2])),'Fiziksel rijitlik matrisi');
  // Horizontal virtual fields have zero work against the fixed active
  // vertical contact springs (no artificial foundation fixity).
  const cqc=v=>spectrum63gCombine(v,sp.correlation).cqc;
  const pairsFor=(o,lo,hi)=>{
   const elems=byOwner.get(o.key);need(elems?.length,'Düşey eleman ağı yok');
   const ns=[...new Set(elems.flat())],adj=new Map(ns.map(n=>[n,new Set()]));
   for(const a of elems)for(const x of a)for(const y of a)if(x!==y)adj.get(x).add(y);
   const seen=new Set([ns[0]]),queue=[ns[0]];for(let i=0;i<queue.length;i++)for(const n of adj.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n)}
   need(seen.size===ns.length,'Bağlantısız düşey eleman ağı');
   const bottom=ns.filter(n=>Math.abs(n.xyzM[2]-lo)<tol),top=ns.filter(n=>Math.abs(n.xyzM[2]-hi)<tol);
   need(bottom.length&&bottom.length===top.length,'Alt/üst düşey istasyon sayısı uyuşmuyor');
   const used=new Set(),pairs=top.map(t=>{
    const hits=bottom.filter(b=>Math.hypot(b.xyzM[0]-t.xyzM[0],b.xyzM[1]-t.xyzM[1])<tol);
    need(hits.length===1&&!used.has(hits[0]),'Eşsiz dikey uç eşleştirmesi yok');used.add(hits[0]);
    return {element:o.key,cls:r.classes[o.key],xyM:t.xyzM.slice(0,2),lowerDofs:hits[0].dofs.slice(0,2),upperDofs:t.dofs.slice(0,2)};
   });
   need(used.size===bottom.length,'Düşey uçlar eksik');return pairs;
  };
  const field=(cut,k)=>{
   const w=new Float64Array(N),ids=[];
   for(const n of m.nodes)if(n.xyzM[2]>cut){const id=n.dofs[k]-1;w[id]=1;ids.push(id)}
   need(ids.length>0&&ids.length<m.nodes.length,'Kesit kapsamı');
   let maxConstraintError=0;
   for(const row of m.rows){
    need(row.rhs===0&&Array.isArray(row.terms)&&row.terms.length&&row.terms.every(t=>Number.isInteger(t.dof)&&t.dof>=1&&t.dof<=N&&finite(t.coef)),'Homojen fiziksel kısıt gerekli');
    const norm=Math.max(...row.terms.map(t=>Math.abs(t.coef)));need(norm>0,'Boş kısıt');
    const err=Math.abs(sum(row.terms.map(t=>w[t.dof-1]*t.coef/norm)));maxConstraintError=Math.max(maxConstraintError,err);
   }
   need(maxConstraintError<1e-9,'Kesit sanal ötelemesi kinematik kısıtı kesiyor');
   const kw=new Float64Array(N);
   for(const [i,j,v] of fullK){kw[i-1]+=v*w[j-1];if(i!==j)kw[j-1]+=v*w[i-1]}
   need(kw.every(finite),'Kesit rijitlik etkisi');
   return {ids,kw,maxConstraintError};
  };
  const rows=floors.map((floor,i)=>{
   const lo=ph.levelsM[i],hi=ph.levelsM[i+1],heightM=hi-lo;
   need(finite(heightM)&&heightM>0,'Geometrik kat yüksekliği');
   const vertical=owners.filter(o=>o.floor===i&&['column','wall'].includes(r.classes[o.key]));
   let pairs=[],driftReason=null;try{need(vertical.length>0,'Düşey taşıyıcı yok');pairs=vertical.flatMap(o=>pairsFor(o,lo,hi))}catch(err){pairs=[];driftReason=err.message}
   // Choose the closest open mesh-height interval to mid-story, strictly
   // between the two interfaces and below all in-story horizontal centroids.
   const horizontal=owners.filter(o=>o.floor===i&&['beam','slab'].includes(r.classes[o.key])).flatMap(o=>byOwner.get(o.key)?.flat()??[]);
   const upperLimit=horizontal.reduce((z,n)=>Math.min(z,n.xyzM[2]),hi);
   const heights=[lo,upperLimit,...m.nodes.map(n=>n.xyzM[2]).filter(z=>z>lo+tol&&z<upperLimit-tol)].sort((a,b)=>a-b);
   const zs=heights.filter((z,j)=>!j||z-heights[j-1]>tol),mid=(lo+hi)/2,cuts=[];
   for(let j=1;j<zs.length;j++)if(zs[j]-zs[j-1]>2*tol)cuts.push({z:(zs[j]+zs[j-1])/2,distance:Math.abs((zs[j]+zs[j-1])/2-mid)});
   cuts.sort((a,b)=>a.distance-b.distance||a.z-b.z);
   let cut=null,fields=null,shearReason='İç kesit için uygun açık ağ aralığı yok';
   // No silent assumption if a constraint crosses the candidate section.
   for(const v of cuts){
    try{
     need(m.nodes.every(n=>Math.abs(n.xyzM[2]-v.z)>tol),'Kesitte ağ düğümü var');
     const crossing=owners.filter(o=>byOwner.get(o.key)?.some(ns=>ns.some(n=>n.xyzM[2]>v.z)&&ns.some(n=>n.xyzM[2]<v.z)));
     need(crossing.length>0&&crossing.every(o=>o.floor===i&&['column','wall'].includes(r.classes[o.key])),'Kesiti doğrulanmamış eleman geçiyor');
     // Require every vertical owner to have an actual connected crossing element.
     need(vertical.length>0&&vertical.every(o=>crossing.includes(o)),'Düşey eleman kesit kapsamı eksik');
     fields=[field(v.z,0),field(v.z,1)];cut={zM:v.z,elementKeys:crossing.map(o=>o.key)};shearReason=null;break;
    }catch(err){shearReason=err.message}
   }
   return {floor:i,name:floor.name,lowerZ:lo,upperZ:hi,heightM,cut,fields,shearReason,pairs,driftReason};
  });
  let maxEquilibriumError=0;
  const directions=sp.directions.map((axis,k)=>{
   const amplitudes=e.modes.map((mode,j)=>{const sa=axis.modes[j].SaG,accel=mode.participation[k]*sa*g;
    need(finite(accel)&&mode.lambda>0&&mode.fullVector.length===N&&mode.fullVector.every(finite),'İşaretli modal hareket');return {accel,sd:accel/mode.lambda}});
   const stories=rows.map(row=>{
    let shear={status:'BLOCKED',reason:row.shearReason};
    if(row.fields)try{
     const f=row.fields[k],modes=e.modes.map((mode,j)=>{
      const a=amplitudes[j],inertiaKN=sum(f.ids.map(id=>d.fullMassDiagonal[id]*mode.fullVector[id]))*a.accel;
      let work=0;for(let id=0;id<N;id++)work+=f.kw[id]*mode.fullVector[id];
      const restoringKN=work*a.sd,error=Math.abs(restoringKN-inertiaKN)/Math.max(1,Math.abs(restoringKN),Math.abs(inertiaKN));
      need(finite(error)&&error<2e-5,'Modal kesit denge farkı');maxEquilibriumError=Math.max(maxEquilibriumError,error);
      return {mode:mode.mode,inertiaKN,restoringKN,error};
     });
     shear={status:'DISCRETE_SECTION_ELASTIC_DIAGNOSTIC',zM:row.cut.zM,elementKeys:row.cut.elementKeys,nodeCountAbove:f.ids.length,maxConstraintError:f.maxConstraintError,modes,cqcKN:cqc(modes.map(v=>v.inertiaKN)),restoringCqcKN:cqc(modes.map(v=>v.restoringKN))};
     need(close(shear.cqcKN,shear.restoringCqcKN,2e-5),'Kesit CQC dengesi');
    }catch(err){shear={status:'BLOCKED',reason:err.message}}
    let drift={status:'BLOCKED',reason:row.driftReason};
    if(row.pairs.length){
     const pairs=row.pairs.map(pair=>{
      const modes=e.modes.map((m,j)=>{const a=amplitudes[j].sd,lowerM=m.fullVector[pair.lowerDofs[k]-1]*a,upperM=m.fullVector[pair.upperDofs[k]-1]*a;return {mode:m.mode,lowerM,upperM,deltaM:upperM-lowerM}});
      const deltaCqcM=cqc(modes.map(v=>v.deltaM));return {...pair,modes,deltaCqcM,ratio:deltaCqcM/row.heightM};
     });
     const critical=pairs.reduce((a,b)=>a.deltaCqcM>=b.deltaCqcM?a:b);
     drift={status:'PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC',pairs,maxDeltaM:critical.deltaCqcM,maxRatio:critical.ratio,criticalElement:critical.element,criticalXYM:critical.xyM};
    }
    return {floor:row.floor,name:row.name,lowerZ:row.lowerZ,upperZ:row.upperZ,heightM:row.heightM,shear,drift};
   });
   return {axis:axis.axis,stories};
  });
  const complete=directions.every(v=>v.stories.every(q=>q.shear.status==='DISCRETE_SECTION_ELASTIC_DIAGNOSTIC'&&q.drift.status==='PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC'));
  return {...locks,status:complete?'ELASTIC_STORY_RESPONSE_DIAGNOSTIC':'PARTIAL_OR_BLOCKED_STORY_RESPONSE',complete,modeCount:e.modes.length,maxEquilibriumError,directions,
   scope:'Yerinde ayrık FE yatay iç kesit denge sonucu (kat içi kesit kotu belirtilir), gerçek düşey eleman uçları arası elastik modal fark/CQC. Normatif kat kesmesi, etkin göreli kat ötelemesi, ±%5 vaka zarfı, ikinci mertebe veya donatı hesabı değildir.'};
 }
 // Exact existing element operators on the unshifted physical mesh.
 // Frame station signs follow the live static inspector (-I,+J).
 // Shell values are local constitutive resultants at the three Gauss points,
 // not wall section-integrated design forces.
 function modalElementOperator(f){
  const dot=(x,y)=>x.reduce((a,v,i)=>a+v*y[i],0),mv=(A,x)=>A.map(row=>dot(row,x)),scale=(x,c)=>x.map(v=>v*c);
  const check=(A,n)=>need(Array.isArray(A)&&A.length===n&&A.every(v=>v.length===n&&v.every(finite)),'Eleman rijitlik boyutu');
  if(f.kind==='frame'){
   check(f.Klocal,12);check(f.Kglobal,12);
   const axes=f.axes;need(axes?.length===3&&axes.every(v=>v.length===3&&v.every(finite))&&finite(f.lengthM)&&f.lengthM>0,'Çubuk ekseni/uzunluğu');
   const toLocal=x=>Array.from({length:4},(_,i)=>mv(axes,x.slice(i*3,i*3+3))).flat();
   const stations=[{at:'I',xyzM:f.from},{at:'J',xyzM:f.to}];
   need(stations.every(s=>s.xyzM?.length===3&&s.xyzM.every(finite)),'Çubuk uç koordinatı');
   return {K:f.Kglobal,axes,order:['N','Vy','Vz','T','My','Mz'],units:['kN','kN','kN','kNm','kNm','kNm'],stations,
    evaluate(x){
     need(x.length===12&&x.every(finite),'Çubuk modal hareketi');
     const a=mv(f.Klocal,toLocal(x)),global=mv(f.Kglobal,x),b=toLocal(global);
     const err=Math.max(...a.map((v,i)=>Math.abs(v-b[i])))/Math.max(1,...a.map(Math.abs),...b.map(Math.abs));
     need(err<1e-7,'Çubuk yerel/global kuvvet dönüşümü');
     const I=scale(a.slice(0,6),-1),J=a.slice(6);
     const end=liveGravity69j.sectionDiagram(I,J,f.lengthM,[0,0,0],false);
     return {global,values:[I,J],localError:err,endError:end.endError};
    }};
  }
  need(f.kind==='shell'&&f.xyz?.length===3&&f.effective?.length===4,'Kabuk türü/rijitlik kapsamı');
  const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2)),K=dkmtShellTri(f.xyz,f.tCm,f.E,f.nu,f.effective).Kglobal;
  check(K,18);const {u,v,normal}=b.axes,axes=[u,v,normal],barycentric=[[2/3,1/6,1/6],[1/6,2/3,1/6],[1/6,1/6,2/3]];
  const stations=barycentric.map((weights,i)=>({at:i+1,barycentric:weights,xyzM:[0,1,2].map(k=>weights.reduce((s,w,j)=>s+w*f.xyz[j][k]/100,0))}));
  return {K,axes,order:['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy'],units:['kN/m','kN/m','kN/m','kNm/m','kNm/m','kNm/m','kN/m','kN/m'],stations,
   evaluate(x){
    need(x.length===18&&x.every(finite),'Kabuk modal hareketi');let tr=[],rot=[];
    for(let i=0;i<3;i++){const q=x.slice(6*i,6*i+3),rr=x.slice(6*i+3,6*i+6);tr.push(dot(u,q),dot(v,q));rot.push(dot(normal,q),-dot(v,rr),dot(u,rr))}
    const N=scale(mv(b.D,mv(b.B,tr)),b.thicknessM),values=stations.map((_,j)=>[...N,...mv(t.bendingD,mv(t.curvatureBAtGauss[j],rot)),...scale(mv(t.shearBAtGauss[j],rot),t.shearS)]);
    need(values.every(v=>v.length===8&&v.every(finite)),'Kabuk modal bileşkesi');return {global:mv(K,x),values,localError:null,endError:null};
   }};
 }
 function modalElementActions(r,p,d,e,sp,owners,base,g){
  const m=p.m,N=d.fullDofs,n=e.modes.length,nr=d.reducedDofs,ids=new Set(),byDof=new Map(),byOwner=new Map();
  need(m.n===N&&d.T.length===N&&d.fullMassDiagonal.length===N&&n>=2&&n<=32&&finite(g)&&g>0&&p.els.length>0,'Modal eleman ağı/kapsamı');
  need(base?.realDesignAllowed===false&&base.equilibriumError<1e-7&&Array.isArray(base.frames)&&Array.isArray(base.shells)&&Array.isArray(base.contacts),'Aynı G+Q fiziksel taban gerekli');
  const staticParts=new Map([...base.frames,...base.shells].map(v=>[v.id,v]));
  need(staticParts.size===p.els.length,'Statik/modal ağ parça kapsamı');
  const ownerMap=new Map(owners.map(o=>[o.key,o]));need(ownerMap.size===owners.length,'Kaynak eleman kimliği');
  for(const node of m.nodes){need(node.xyzM?.length===3&&node.xyzM.every(finite)&&node.dofs?.length===6,'Düğüm geometrisi');for(const id of node.dofs){need(Number.isInteger(id)&&id>=1&&id<=N&&!byDof.has(id),'Düğüm DOF kimliği');byDof.set(id,node)}}
  need(byDof.size===N,'Düğüm kapsamı');
  // Guard the entire operation; no truncation or apparent complete result.
  const budget=p.els.reduce((b,f)=>{const c=f.kind==='frame'?6:8,s=f.kind==='frame'?2:3;return {numbers:b.numbers+2*s*(n*c+c*c+2*c),products:b.products+2*s*n*n*c*(c+1)/2}}, {numbers:0,products:0});
  need(budget.numbers<=1000000&&budget.products<=350000000,'Modal eleman sonuç kaynak sınırı: daha küçük ağ veya mod sayısı gerekli');
  const axes=sp.directions;need(axes?.length===2&&axes.every((v,k)=>v.axis===['X','Y'][k]&&v.modes.length===n),'Yönsel modal spektrum');
  const factors=axes.map((axis,k)=>e.modes.map((mode,j)=>{
   need(mode.fullVector.length===N&&mode.fullVector.every(finite)&&mode.reducedVector.length===nr&&mode.lambda>0&&axis.modes[j].mode===mode.mode,'Fiziksel modal vektör kimliği');
   const v=mode.participation[k]*axis.modes[j].SaG*g/mode.lambda;need(finite(v),'Modal yer değiştirme katsayısı');return v;
  }));
  const glob=e.modes.map(()=>new Float64Array(N)),parts=[];let maxLocalError=0,maxEndError=0;
  for(const f of p.els){
   const owner=ownerMap.get(f.element),cls=r.classes[f.element],baseline=staticParts.get(f.id);
   need(typeof f.id==='string'&&!ids.has(f.id)&&owner&&baseline?.element===f.element&&(
    f.kind==='frame'?['column','beam'].includes(cls):f.kind==='shell'&&['wall','slab','raft'].includes(cls)),'Eleman/statik parça kimliği');ids.add(f.id);
   const nn=f.kind==='frame'?2:3,ns=f.dofs.filter((_,i)=>i%6===0).map(id=>byDof.get(id));
   need(f.dofs.length===6*nn&&ns.length===nn&&new Set(ns).size===nn&&ns.every((v,i)=>v&&v.dofs.every((id,j)=>id===f.dofs[6*i+j])),'Eleman fiziksel DOF kapsamı');
   const xyz=f.kind==='frame'?[f.from,f.to]:f.xyz.map(v=>v.map(q=>q/100));
   need(xyz.length===nn&&xyz.every((v,i)=>v.every((x,k)=>Math.abs(x-ns[i].xyzM[k])<1e-7)),'Eleman fiziksel koordinatı');
   const op=modalElementOperator(f),response=e.modes.map((mode,j)=>{
    const z=op.evaluate(f.dofs.map(id=>mode.fullVector[id-1]));need(z.global.length===f.dofs.length&&z.global.every(finite),'Eleman modal kuvvet vektörü');
    z.global.forEach((v,k)=>glob[j][f.dofs[k]-1]+=v);
    maxLocalError=Math.max(maxLocalError,z.localError??0);maxEndError=Math.max(maxEndError,z.endError??0);return z.values;
   });
   const item={id:f.id,parent:f.parent??f.id,element:f.element,cls,kind:f.kind,dofs:f.dofs,axes:op.axes,order:op.order,units:op.units,
    stations:op.stations.map((s,i)=>({...s,directions:axes.map((axis,k)=>{
     const vectors=response.map((v,j)=>v[i].map(x=>x*factors[k][j]));
     return {axis:axis.axis,vectors,...actions68to.statistics(vectors,sp.correlation)};
    })}))};
   parts.push(item);if(!byOwner.has(f.element))byOwner.set(f.element,[]);byOwner.get(f.element).push(item.id);
  }
  need(byOwner.size===ownerMap.size&&ids.size===staticParts.size,'Fiziksel kaynak parça kapsamı');
  const elastic=sparse63eRows(m.upper,N),reduced=sparse63eRows(d.K,nr),active=base.contacts.filter(c=>c.state==='COMPRESSION');
  need(active.length===d.activeContacts&&active.every(c=>finite(c.k)&&c.k>0&&byDof.get(c.dof)?.dofs[2]===c.dof),'Sabit temas yayı kapsamı');
  const norm=v=>Math.sqrt(v.reduce((s,x)=>s+x*x,0)),error=(a,b)=>norm(a.map((x,i)=>x-b[i]))/Math.max(1,norm(a),norm(b));
  const audit=e.modes.map((mode,j)=>{
   const z=glob[j];
   for(const h of r.horizontal){const k=h.kKNperM??h.k;need(finite(k)&&k>=0&&byDof.has(h.dof),'Yatay zemin yayı');z[h.dof-1]+=k*mode.fullVector[h.dof-1]}
   const ku=Array.from(sparse63eMV(elastic,mode.fullVector)),assemblyError=error(Array.from(z),ku);
   need(finite(assemblyError)&&assemblyError<1e-7,'Eleman modal elastik montaj dengesi');
   for(const c of active)z[c.dof-1]+=c.k*mode.fullVector[c.dof-1];
   const rk=new Float64Array(nr),rm=new Float64Array(nr);
   for(let i=0;i<N;i++)for(const [k,c] of d.T[i]){rk[k]+=c*z[i];rm[k]+=c*d.fullMassDiagonal[i]*mode.fullVector[i]*mode.lambda}
   const tangent=Array.from(sparse63eMV(reduced,mode.reducedVector)),tangentError=error(Array.from(rk),tangent),equilibriumError=error(Array.from(rk),Array.from(rm));
   need(finite(tangentError)&&tangentError<1e-7&&finite(equilibriumError)&&equilibriumError<2e-5,'Modal teğet veya indirgenmiş atalet dengesi');
   return {mode:mode.mode,assemblyError,tangentError,equilibriumError};
  });
  return {...locks,status:'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',modeCount:n,contactHash:combinationContactPattern(base,N).hash,budget,partCount:parts.length,elementCount:byOwner.size,
   elements:[...byOwner].map(([key,partIds])=>({key,cls:r.classes[key],partIds})),parts,audit,maxLocalError,maxEndError,
   directionCombinationApplied:false,scaleApplied:false,combinationStatus:'BLOCKED_REQUIRES_VERIFIED_DESIGN_SPECTRUM_SCALE_ECCENTRIC_CASES_AND_MATCHED_SIGNED_STATIC_ACTIONS',
   scope:'Fiziksel modal hareketten işaretli çubuk parça I/J ve yerel kabuk Gauss bileşkeleri. X/Y ayrı, azaltılmamış elastik; CQC/SRSS ve kovaryans eşzamanlı işaretli tasarım vektörü değildir. Eleman içi dağıtılmış modal atalet diyagramı, perde tüm kesit entegrasyonu, normatif birleşim ve betonarme yok.'};
 }
 // Exact contact tangent identity. Distinguish changed/ambiguous contact
 // from a compatible gravity state; even a matching mask is NOT proof
 // that contact remains fixed at combined elastic peaks.
 function combinationContactPattern(result,N){
  need(result&&Array.isArray(result.contacts)&&result.contacts.length>0&&Array.isArray(result.contactActiveDofs),'Ayrık temas kaydı gerekli');
  const seen=new Set(),pattern=result.contacts.map(c=>{
   need(Number.isInteger(c.dof)&&c.dof>0&&c.dof<=N&&!seen.has(c.dof)&&finite(c.k)&&c.k>0&&finite(c.downM)&&Math.abs(c.downM)>1e-8&&['COMPRESSION','OPEN'].includes(c.state)&&(c.downM>0)===(c.state==='COMPRESSION'),'Belirsiz temas durumu');
   seen.add(c.dof);return [c.dof,c.k,c.state];
  }).sort((a,b)=>a[0]-b[0]);
  const active=pattern.filter(c=>c[2]==='COMPRESSION').map(c=>c[0]);
  need(active.length>0&&active.join()===result.contactActiveDofs.slice().sort((a,b)=>a-b).join(),'Aktif temas kimliği');
  return {pattern,active,hash:hash(pattern)};
 }
 const horizontalCases=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),main,sx,sy,cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
 // Scalar statistical candidates only: the signs for a component are not
 // simultaneously realizable signs for the full N/V/M or shell vector.
 function componentCandidates(value,EX,EY){
  need([value,EX,EY].every(finite)&&EX>=0&&EY>=0,'İşaretli statik bileşen ve CQC büyüklüğü gerekli');
  const values=horizontalCases.map(c=>value+c.cx*EX+c.cy*EY);
  need(values.every(finite),'Birleşim sayısal taşması');
  const min=Math.min(...values),max=Math.max(...values),radius=Math.max(EX+.3*EY,.3*EX+EY);
  need(finite(radius)&&Math.abs(min-(value-radius))<=1e-10*Math.max(1,Math.abs(min),radius)&&Math.abs(max-(value+radius))<=1e-10*Math.max(1,Math.abs(max),radius),'Bileşen aday zarf kapanışı');
  return {staticValue:value,EX,EY,values,min,max,minCase:horizontalCases[values.indexOf(min)].id,maxCase:horizontalCases[values.indexOf(max)].id};
 }
 function combinationCandidates(r,p,actions,base,alternate,req){
  const N=p.m.n,close=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)),
   equalVec=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>close(v,b[i]));
  need(actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC'&&actions.combinationTransferAllowed===false&&actions.scaleApplied===false&&actions.directionCombinationApplied===false&&actions.parts.length===p.els.length,'Doğrulanmış kaydırılmamış modal eleman kapsamı');
  need(req&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k].length>0)&&matches(actions,req),'Proje/girdi/modal seçenek kimliği');
  const pattern=combinationContactPattern(base,N);need(actions.contactHash===pattern.hash,'Modal teğet temas kimliği uyuşmuyor');
  const cases=[
   {id:'GQ',label:'G + Q',weights:{G:1,Q:1},missingTerms:['0.2S','+0.3E_Z'],result:base},
   {id:'G09',label:'0,9 G',weights:{G:.9,Q:0},missingTerms:['H','-0.3E_Z'],result:alternate?.result,solveError:alternate?.reason}
  ];
  const partsById=new Map(actions.parts.map(v=>[v.id,v])),modelIds=new Set();
  need(partsById.size===p.els.length,'Modal parça kimliği tekrarlı');
  const metadata=p.els.map(f=>{
   const v=partsById.get(f.id),cls=r.classes[f.element];need(v&&typeof f.id==='string'&&!modelIds.has(f.id)&&v.element===f.element&&v.cls===cls&&v.kind===f.kind&&v.parent===(f.parent??f.id)&&v.dofs.join()===f.dofs.join(),'Statik/modal fiziksel parça veya DOF uyuşmazlığı');modelIds.add(f.id);
   let axes,stations,order,units;
   if(f.kind==='frame'){
    axes=f.axes;stations=[{at:'I',xyzM:f.from},{at:'J',xyzM:f.to}];order=['N','Vy','Vz','T','My','Mz'];units=['kN','kN','kN','kNm','kNm','kNm'];
   }else{
    need(f.kind==='shell','Kabuk kapsamı');const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2));
    axes=[b.axes.u,b.axes.v,b.axes.normal];const bary=[[2/3,1/6,1/6],[1/6,2/3,1/6],[1/6,1/6,2/3]];
    stations=bary.map((w,i)=>({at:i+1,barycentric:w,xyzM:[0,1,2].map(k=>w.reduce((z,c,j)=>z+c*f.xyz[j][k]/100,0))}));
    order=['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy'];units=['kN/m','kN/m','kN/m','kNm/m','kNm/m','kNm/m','kN/m','kN/m'];
   }
   need(v.axes.length===3&&axes.every((a,i)=>equalVec(a,v.axes[i]))&&v.order.join()===order.join()&&v.units.join()===units.join()&&v.stations.length===stations.length,'Yerel eksen/bileşen/birim uyuşmazlığı');
   for(const [i,s] of stations.entries()){
    const q=v.stations[i];need(s.at===q.at&&equalVec(s.xyzM,q.xyzM)&&(!s.barycentric||equalVec(s.barycentric,q.barycentric))&&q.directions?.length===2,'İstasyon koordinatı/eşleme uyuşmazlığı');
    for(const [k,d] of q.directions.entries()){
     need(d.axis===['X','Y'][k]&&d.cqc.length===order.length&&d.cqc.every(x=>finite(x)&&x>=0)&&d.vectors.length===actions.modeCount&&d.vectors.every(row=>row.length===order.length&&row.every(finite))&&d.covariance.length===order.length&&d.covariance.every((row,j)=>row.length===order.length&&row.every(finite)&&close(row[j],d.cqc[j]**2)),'Modal istasyon CQC/bileşen kapsamı');
    }
   }
   return {f,v,axes,stations,order,units};
  });
  const componentCount=metadata.reduce((s,m)=>s+m.stations.length*m.order.length,0);
  need(componentCount*cases.length*horizontalCases.length<=300000,'Bileşen aday çıktı sınırı: daha küçük ağ gerekli');
  // The static cases are not imported files: the caller recovers them from
  // precisely the SAME prepared mesh/element operators as the modal solve.
  const geometryHash=hash(metadata.map(({f,v,axes,stations,order,units})=>({id:f.id,element:f.element,kind:f.kind,cls:v.cls,dofs:f.dofs,axes,stations,order,units})));
  const accepted=new Map(),caseStatus=cases.map(c=>{
   const summary={id:c.id,label:c.label,weights:c.weights,missingTerms:c.missingTerms,combinedContactVerified:false},result=c.result;
   try{
    need(result&&!c.solveError,c.solveError??'Statik çözüm bulunamadı');
    need(result.scope==='LIVE_REFERENCE_GRAVITY_DIAGNOSTIC'&&result.designAllowed===false&&result.realDesignAllowed===false&&result.dynamicDesignAllowed===false&&result.rcDesignAllowed===false&&result.model===r.id&&result.modelHash===req.modelHash&&result.inputHash===req.inputHash&&result.weights.G===c.weights.G&&result.weights.Q===c.weights.Q&&finite(result.equilibriumError)&&result.equilibriumError>=0&&result.equilibriumError<1e-7,'Statik durum kimliği/denge uyuşmazlığı');
    const state=combinationContactPattern(result,N);
    need(state.hash===pattern.hash,'Statik durumun temas teğeti modal G+Q durumundan farklı');
    const rows=new Map([...result.frames,...result.shells].map(v=>[v.id,v]));need(rows.size===p.els.length&&result.frames.length+result.shells.length===p.els.length,'Statik parça kapsamı');
    for(const {f,stations,order} of metadata){
     const row=rows.get(f.id);need(row?.element===f.element,'Statik kaynak parça eşleşmiyor');
     if(f.kind==='frame')need([row.I,row.J].every(v=>Array.isArray(v)&&v.length===order.length&&v.every(finite))&&row.sectionLoad?.lengthM===f.lengthM,'Statik çubuk uç kapsamı');
     else need(row.stations?.length===stations.length&&row.stations.every((v,i)=>v.at===stations[i].at&&v.values.length===order.length&&v.values.every(finite)),'Statik kabuk Gauss kapsamı');
    }
    accepted.set(c.id,rows);return {...summary,status:'MATCHED_PARTIAL_ELASTIC_CANDIDATES',contactHash:state.hash,activeContacts:state.active.length,staticEquilibriumError:result.equilibriumError};
   }catch(err){return {...summary,status:'BLOCKED',reason:err.message}}
  });
  const records=accepted.size?metadata.map(({f,v,stations,order,units})=>({id:f.id,element:f.element,kind:f.kind,cls:v.cls,stations:stations.map((s,i)=>({
   at:s.at,components:order.map((key,j)=>{
    const [EX,EY]=v.stations[i].directions.map(q=>q.cqc[j]),baselines=[];
    for(const [id,rows] of accepted){const row=rows.get(f.id),value=f.kind==='frame'?(i?row.J:row.I)[j]:row.stations[i].values[j];baselines.push({caseId:id,...componentCandidates(value,EX,EY)})}
    return {key,unit:units[j],baselines};
   })}))})):[];
  return {...locks,...req,status:accepted.size===cases.length?'MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES':accepted.size?'PARTIAL_CASES_AVAILABLE':'BLOCKED',
   geometryHash,contactHash:pattern.hash,componentCount,partCount:records.length,matchedCaseCount:accepted.size,candidateCount:accepted.size*componentCount*horizontalCases.length,
   cases:caseStatus,horizontalCases,records,combinedContactVerified:false,verticalEarthquakeVerified:false,missingLoadEffectsVerified:false,designSpectrumVerified:false,simultaneousVector:false,
   scope:'Aynı fiziksel ağ/istasyon açıklıklarında yalnız işaretli statik bileşen + ayrı X/Y azaltılmamış elastik CQC büyüklüklerinden 100/30 tek bileşen adayları. Eksik S/H/E_Z sıfır kabul edilmedi. Bunlar tam yönetmelik birleşimi, eşzamanlı vektör veya tasarım zarfı değildir; birleşik temas ve normatif deprem ölçeği doğrulanmadı.'};
 }
 // Bessel upper bound on any omitted individual mode for a specified
 // excitation vector. This is a diagnostic, not the code's building mass.
 function adequacy(ratios){
  need(Array.isArray(ratios)&&ratios.length>0&&ratios.every(x=>finite(x)&&x>=0&&x<=1.000001),'Modal katılım oranı');
  const cumulative=ratios.reduce((a,b)=>a+b,0);need(cumulative<=1.000001,'Modal katılım kapanışı');
  const omittedUpper=Math.max(0,1-cumulative)+1e-6;
  return {cumulativeRatio:cumulative,omittedRatioUpper:omittedUpper,threshold95Reached:cumulative>=.95,
   significantModes:ratios.flatMap((v,i)=>v>.03?[i+1]:[]),omittedAbove3Excluded:omittedUpper<=.03,
   status:cumulative<.95?'BELOW_95':omittedUpper>.03?'OMITTED_3_PERCENT_UNRESOLVED':'DIAGNOSTIC_THRESHOLDS_REACHED'};
 }
 function modalCoverage(e,partition){
  const whole=['X','Y'].map((axis,k)=>({axis,...adequacy(e.modes.map(m=>m.effectiveRatio[k]))}));
  let upper=null;
  if(partition?.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC'){
   upper=partition.directions.map(dir=>({axis:dir.axis,...adequacy(dir.modes.map(m=>m.contributions.filter(c=>c.key!=='raft').reduce((a,b)=>a+b.gammaPart,0)**2/partition.upperInfluenceNormT))}));
  }
  return {...locks,status:'DIAGNOSTIC_ONLY',whole,upper,upperInfluenceNormT:partition?.upperInfluenceNormT??null,
   scope:'Brüt model ve ayrı G+ψQ üstyapı kaynak-etki vektörü taraması. Kalan ortogonal kütle payı (sayısal toleransla) tek atlanan modun teorik üst sınırıdır; %95 ve %3 eşikleri yönetmelik yeterlilik onayı değildir. Bina tabanı, fiziksel kat üyeliği ve eksik-mod spektrum etkisi ve kesilen yakın özdeğer grubu açık.'};
 }
 // Compare a retained prefix to an independently solved next Ritz pair.
 // The relative gap is deliberately a diagnostic, not eigenvalue counting.
 function cutoff(e,count,tol=1e-5){
  need(Number.isInteger(count)&&count>=2&&e.modes.length>=count+1&&finite(tol)&&tol>0,'Komşu özdeğer gerekli');
  const ms=e.modes,gap=(a,b)=>{need(finite(a)&&finite(b)&&a>0&&b>=a*(1-1e-9),'Özdeğer sırası');return Math.max(0,b-a)/Math.max(a,b)};
  let first=count;while(first>1&&gap(ms[first-2].lambda,ms[first-1].lambda)<=tol)first--;
  const relativeGap=gap(ms[count-1].lambda,ms[count].lambda);
  return {retained:count,lookaheadMode:count+1,lastLambda:ms[count-1].lambda,nextLambda:ms[count].lambda,relativeGap,tolerance:tol,groupFirst:first,closed:relativeGap>tol};
 }
 function validatedModes(d,e,count){
  need(e.modes.length===count&&e.modes.every((m,i)=>m.mode===i+1&&finite(m.lambda)&&m.lambda>0&&finite(m.periodS)&&m.periodS>0&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6&&(!i||m.lambda>=e.modes[i-1].lambda*(1-1e-9)))&&finite(e.massOrthError)&&e.massOrthError<1e-6&&finite(e.stiffOrthError)&&e.stiffOrthError<1e-6,'Modal çözüm denetimi');
  need(e.cumulativeRatio.length===3&&e.cumulativeRatio.every(x=>finite(x)&&x>=0&&x<=1.000001)&&e.fullDofs===d.fullDofs&&e.reducedDofs===d.reducedDofs,'Yönsel kütle kapsamı');
  return e;
 }
 function modalPrefix(e,count){
  need(Number.isInteger(count)&&count>=2&&count<=e.modes.length,'Modal kesim sayısı');
  const modes=e.modes.slice(0,count);
  return {...e,requested:count,modes,cumulativeRatio:modes.at(-1).cumulativeRatio};
 }
 // Bessel + Cauchy-Schwarz: sum of absolute omitted elastic modal inertia
 // for a source projection is <= g*SDS*sqrt(R_global*R_source), under an
 // exact complete M-orthonormal expansion, with numerical padding here.
 // This is not a certified error in element force, displacement or design CQC.
 function omittedInertiaBound(normGlobalT,globalCoverage,normSourceT,sourceCoverage,SDS,g){
  need([normGlobalT,normSourceT,SDS,g].every(x=>finite(x)&&x>0),'Eksik mod kütle/spektrum kapsamı');
  const residual=(norm,c)=>{need(c&&finite(c.cumulativeRatio)&&c.cumulativeRatio>=0&&c.cumulativeRatio<=1.000001,'Eksik mod katılımı');return norm*(Math.max(0,1-c.cumulativeRatio)+1e-6)};
  const globalResidualT=residual(normGlobalT,globalCoverage),sourceResidualT=residual(normSourceT,sourceCoverage);
  const upperKN=g*SDS*Math.sqrt(globalResidualT)*Math.sqrt(sourceResidualT);need(finite(upperKN),'Eksik mod atalet sınırı taşması');
  return {globalResidualT,sourceResidualT,absoluteOmittedInertiaUpperKN:upperKN};
 }
 function missingModeDiagnostic(e,sp,coverage,partition,physicalLevels,g){
  const upper=partition?.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC',above=physicalLevels?.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC';
  const directions=coverage.whole.map((row,k)=>{
   const wholeNormT=e.totalDirectionalMassT[k],whole={coverage:row,retainedCqcKN:sp.directions[k].totalModelInertiaCqcKN,...omittedInertiaBound(wholeNormT,row,wholeNormT,row,sp.parameters.SDS,g)};
   const u=upper?{coverage:coverage.upper[k],retainedCqcKN:partition.directions[k].upperCqcKN,...omittedInertiaBound(wholeNormT,row,partition.upperInfluenceNormT,coverage.upper[k],sp.parameters.SDS,g)}:null;
   const v=above?{coverage:physicalLevels.directions[k].aboveLevelCoverage,retainedCqcKN:physicalLevels.directions[k].aboveLevelCqcKN,...omittedInertiaBound(wholeNormT,row,physicalLevels.aboveInfluenceNormT,physicalLevels.directions[k].aboveLevelCoverage,sp.parameters.SDS,g)}:null;
   return {axis:row.axis,whole,upper:u,aboveLevel:v};
  });
  const allAvailable=upper&&above,thresholdsReached=allAvailable&&directions.every(d=>[d.whole,d.upper,d.aboveLevel].every(v=>v.coverage.threshold95Reached&&v.coverage.omittedAbove3Excluded));
  return {...locks,status:allAvailable?'THEORETICAL_OMITTED_ELASTIC_INERTIA_DIAGNOSTIC':'MASS_SCOPE_INCOMPLETE',allAvailable,thresholdsReached,directions,
   scope:'G+ψQ fiziksel kütle metriğinde ideal ortonormal tam mod açılımı için Bessel/Cauchy-Schwarz ve Sa≤SDS ile atlanan modların mutlak yatay elastik atalet toplamı sayısal üst sınırı (+1e-6 pay). Normatif bina tabanı/element kuvveti/öteleme/CQC tasarım hatası değildir.'};
 }
 // Bounded adaptive loop. Retain only validated complete-prefix diagnostics;
 // if no closed cluster was computed, return the last validated but explicitly
 // open prefix (or fixed-count fallback) with no adequacy authorization.
 function adaptiveScan(d,o,evaluate,progress=()=>{},solver=sparse68tnSolve){
  const attempts=[],cap=Math.min(o.maxModeCount,d.reducedDofs-1);let last=null,closed=null,stop='MODE_LIMIT_REACHED',failure=null;
  const describe=(result,boundary,computed)=>({retained:result.e.modes.length,computed,boundary,
   maxResidual:Math.max(...result.e.modes.map(v=>v.residual)),massOrthError:result.e.massOrthError,stiffOrthError:result.e.stiffOrthError,
   thresholdsReached:result.missing.thresholdsReached,allAvailable:result.missing.allAvailable,
   directions:result.missing.directions,iterations:result.e.iterations});
  if(cap>=o.modeCount){
   for(let count=o.modeCount;;count=Math.min(cap,count+4)){
    progress('Otomatik mod taraması: '+count+' + 1 kontrol modu');
    try{
     const all=validatedModes(d,solver(d,count+1),count+1),boundary=cutoff(all,count),result=evaluate(modalPrefix(all,count));
     const attempt=describe(result,boundary,count+1);attempts.push(attempt);last={result,attempt};if(boundary.closed)closed=last;
     if(!result.missing.allAvailable){stop='MASS_SCOPE_BLOCKED';break}
     if(boundary.closed&&result.missing.thresholdsReached){stop='DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED';break}
     if(count===cap)break;
    }catch(err){failure=err.message;attempts.push({retained:count,computed:count+1,status:'BLOCKED',reason:failure});stop='SOLVER_OR_REVIEW_BLOCKED';break}
   }
  }else{stop='LOOKAHEAD_UNAVAILABLE';failure='Boyut veya mod üst sınırında komşu kontrol modu yok'}
  let selected=closed??last;
  if(!selected){
   const result=evaluate(validatedModes(d,solver(d,o.modeCount),o.modeCount)),attempt=describe(result,null,o.modeCount);
   attempts.push({...attempt,status:'FIXED_FALLBACK_NO_LOOKAHEAD'});selected={result,attempt};
  }
  const s=selected.attempt,status=stop==='DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED'?stop:!s.boundary?.closed&&stop==='MODE_LIMIT_REACHED'?'MODE_LIMIT_OPEN_GROUP':stop;
  return {result:selected.result,audit:{...locks,status,requestedStart:o.modeCount,requestedMax:o.maxModeCount,effectiveCap:cap,selectedCount:s.retained,selectedBoundary:s.boundary,thresholdsReached:s.thresholdsReached,attempts,failure,
    scope:'Otomatik X/Y tanı: brüt, üstyapı kaynak ve fiziksel kat-seviye etki payları; her adayda bir ek özmod, yakın grup kesimini engeller. Tam özdeğer sayımı, normatif bina tabanı ve tasarım yeterliliği doğrulanmadı.'}};
 }
 // Prove each owner mesh is edge-connected. Join different owners only
 // across a shared physical FE edge, or a source-declared shared beam with
 // two opposite-side boundary nodes at the same real beam station. The
 // latter must each have the actual X/Y rigid offset MPC of that station.
 // No merge by proximity, common floor number, or a single corner.
 function diaphragmTopology(r,p,owners,floors){
  const m=p.m,nodeByDof=new Map(),ownerByKey=new Map(owners.map(v=>[v.key,v])),byFloor=new Map(),bySlab=new Map(),tol=1e-7;
  for(const node of m.nodes)for(const dof of node.dofs){need(!nodeByDof.has(dof),'Yinelenen fiziksel DOF');nodeByDof.set(dof,node)}
  need(ownerByKey.size===owners.length,'Eleman sahipliği');
  for(const el of p.els.filter(v=>r.classes[v.element]==='slab')){
   const owner=ownerByKey.get(el.element);need(owner&&Number.isInteger(owner.floor)&&owner.floor>=0&&owner.floor<floors.length&&el.kind==='shell'&&el.dofs.length===18,'Döşeme/kaynak kapsamı');
   if(!bySlab.has(el.element)){
    const source=floors[owner.floor].e?.[owner.sourceIndex];
    need(source?.id===owner.id&&source.type==='Döşeme'&&Array.isArray(source.boundary),'Döşeme kaynak sınırı');
    const f={floor:owner.floor,key:el.element,beamIds:new Set(source.boundary.filter(v=>v.kind==='beam').map(v=>v.id)),triangles:[]};
    bySlab.set(el.element,f);if(!byFloor.has(owner.floor))byFloor.set(owner.floor,[]);byFloor.get(owner.floor).push(f);
   }
   const ns=[0,6,12].map(i=>nodeByDof.get(el.dofs[i]));
   need(ns.every((v,i)=>v&&v.dofs.every((d,j)=>d===el.dofs[6*i+j]))&&new Set(ns).size===3,'Döşeme düğümleri');
   bySlab.get(el.element).triangles.push(ns);
  }
  need(byFloor.size===floors.length&&byFloor.size>0,'Her aktif kat için döşeme düzlemi gerekli');
  for(const f of bySlab.values()){
   const edgeMap=new Map(),adj=f.triangles.map(()=>new Set());
   for(const [j,t] of f.triangles.entries())for(const [a,b] of [[0,1],[1,2],[2,0]]){
    const key=[t[a].dofs[0],t[b].dofs[0]].sort((a,b)=>a-b).join(':');
    if(!edgeMap.has(key))edgeMap.set(key,{ends:[t[a],t[b]],tris:[]});const v=edgeMap.get(key).tris;v.push(j);
    need(v.length<=2,'Döşeme ağında çakışan kenar');if(v.length===2){adj[v[0]].add(j);adj[j].add(v[0])}
   }
   const seen=new Set([0]),queue=[0];for(let j=0;j<queue.length;j++)for(const k of adj[queue[j]])if(!seen.has(k)){seen.add(k);queue.push(k)}
   need(seen.size===f.triangles.length,'Döşeme ağı bağlantısız');
   f.nodes=[...new Set(f.triangles.flat())];f.z=f.nodes[0].xyzM[2];
   need(f.nodes.every(v=>v.xyzM.length===3&&v.xyzM.every(finite)&&Math.abs(v.xyzM[2]-f.z)<tol),'Döşeme düzlemi farklı');
   f.edges=new Map([...edgeMap].filter(([,v])=>v.tris.length===1).map(([k,v])=>[k,v.ends]));
  }
  // Index only actual pre-existing, homogeneous beam collocation equations.
  const rowsByDof=new Map();
  for(const row of m.rows)if(row.kind==='documented-timoshenko-collocation'&&row.rhs===0){
   const first=row.terms[0];if(!first||first.coef!==1)continue;
   if(!rowsByDof.has(first.dof))rowsByDof.set(first.dof,[]);rowsByDof.get(first.dof).push(row);
  }
  const exact=(row,expected)=>{
   const map=new Map();for(const t of row.terms)map.set(t.dof,(map.get(t.dof)||0)+t.coef);
   for(const [d,c] of expected)map.set(d,(map.get(d)||0)-c);
   return [...map.values()].every(v=>finite(v)&&Math.abs(v)<=1e-9);
  };
  // Axis and width come from the actual remeshed straight frame, not labels.
  function beamAxis(beam){
   const parts=p.els.filter(e=>e.element===beam.key&&e.kind==='frame');if(!parts.length)return null;
   const a=parts[0].from,b=parts[0].to;if(!a||!b||a.length!==3||b.length!==3||!a.concat(b).every(finite))return null;
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]),width=parts[0].section?.widthM;
   if(len<tol||!finite(width)||width<=tol||Math.abs(a[2]-b[2])>tol)return null;
   const u=[(b[0]-a[0])/len,(b[1]-a[1])/len],along=v=>(v[0]-a[0])*u[0]+(v[1]-a[1])*u[1],side=v=>-(v[0]-a[0])*u[1]+(v[1]-a[1])*u[0];
   if(!parts.every(f=>f.section?.widthM===width&&[f.from,f.to].every(v=>v?.length===3&&v.every(finite)&&Math.abs(v[2]-a[2])<tol&&Math.abs(side(v))<tol)))return null;
   return {along,side,width,z:a[2]};
  }
  function stations(slab,beam,axis){
   const hits=new Map(),{along,side,width,z}=axis;
   for(const node of new Set([...slab.edges.values()].flat())){
    const [x,y,h]=node.xyzM,q=side(node.xyzM);
    if(Math.abs(Math.abs(q)-width/2)>tol)continue;
    const edgeRanges=[...slab.edges.values()].filter(e=>e.includes(node)&&e.every(v=>Math.abs(side(v.xyzM)-q)<tol)).map(e=>e.map(v=>along(v.xyzM)).sort((a,b)=>a-b));
    if(!edgeRanges.some(v=>v[1]-v[0]>tol))continue;
    for(const rx of rowsByDof.get(node.dofs[0])??[]){
     const station=nodeByDof.get(rx.terms.find(t=>t.dof!==node.dofs[0]&&t.coef===-1&&nodeByDof.get(t.dof)?.dofs[0]===t.dof)?.dof);
     if(!station||station.element!==beam.key||Math.abs(side(station.xyzM))>tol||Math.abs(station.xyzM[2]-z)>tol||Math.abs(along(station.xyzM)-along(node.xyzM))>tol)continue;
     const [a,b,c]=station.xyzM,dx=x-a,dy=y-b,dz=h-c,[ux,uy,,rxD,ryD,rzD]=station.dofs;
     if(!exact(rx,[[node.dofs[0],1],[ux,-1],[ryD,-dz],[rzD,dy]]))continue;
     if(!(rowsByDof.get(node.dofs[1])??[]).some(row=>exact(row,[[node.dofs[1],1],[uy,-1],[rxD,dz],[rzD,-dx]])))continue;
     if(!hits.has(ux))hits.set(ux,[]);hits.get(ux).push({node,side:q,ranges:edgeRanges,station});
    }
   }
   return hits;
  }
  const groups=[];
  for(const [floor,slabs] of [...byFloor].sort((a,b)=>a[0]-b[0])){
   need(slabs.every(f=>Math.abs(f.z-slabs[0].z)<tol),'Aynı katta farklı döşeme düzlemi: diyafram onayı gerekli');
   const adj=slabs.map(()=>new Set()),bridges=[];
   for(const [i,a] of slabs.entries())for(let j=i+1;j<slabs.length;j++){
    const b=slabs[j],shared=[...a.edges.keys()].filter(k=>b.edges.has(k));
    if(shared.length){adj[i].add(j);adj[j].add(i);bridges.push({type:'SHARED_FE_EDGE',slabs:[a.key,b.key],edgeCount:shared.length});continue}
    for(const bid of a.beamIds)if(b.beamIds.has(bid)){
     const beam=owners.filter(v=>v.floor===floor&&v.id===bid&&r.classes[v.key]==='beam');
     if(beam.length!==1)continue;
     const axis=beamAxis(beam[0]);if(!axis)continue;
     const A=stations(a,beam[0],axis),B=stations(b,beam[0],axis);
     const witness=[];
     for(const [d,as] of A)for(const aa of as)for(const bb of B.get(d)??[]){
      if(aa.side*bb.side>=0)continue;
      const overlaps=aa.ranges.flatMap(x=>bb.ranges.map(y=>Math.min(x[1],y[1])-Math.max(x[0],y[0]))).filter(x=>x>tol);
      if(overlaps.length)witness.push({stationDof:d,stationM:aa.station.xyzM,slabNodeDofs:[aa.node.dofs[0],bb.node.dofs[0]],sharedEdgeProjectionM:Math.max(...overlaps)});
     }
     if(witness.length){adj[i].add(j);adj[j].add(i);bridges.push({type:'SHARED_BEAM_MPC',slabs:[a.key,b.key],beam:beam[0].key,witness})}
    }
   }
   const seen=new Set([0]),queue=[0];for(let j=0;j<queue.length;j++)for(const k of adj[queue[j]])if(!seen.has(k)){seen.add(k);queue.push(k)}
   need(seen.size===slabs.length,'Çoklu döşeme bağlantısı kanıtlanamadı: ortak fiziksel kenar veya doğrulanmış ortak kiriş MPC gerekli');
   groups.push({floor,slabKeys:slabs.map(v=>v.key),bridges,nodes:[...new Set(slabs.flatMap(v=>v.nodes))],z:slabs[0].z});
  }
  return groups;
 }
 // Explicit alternative rigid-slab model. One proven connected coplanar
 // diaphragm per owner floor, including shared-beam connections.
 // Only mass whose physical lateral motion equals the slab rigid motion
 // is shifted; no offset-plane-only mass, raft or split provenance moves.
 function rigidDiaphragmBasis(r,p,base,owners,floors,physical,count){
  const m=p.m,n=m.n;
  const groups=diaphragmTopology(r,p,owners,floors),constraints=[],original=physical.T,nr=physical.reducedDofs;
  need(physical.fullDofs===n&&original.length===n&&Number.isInteger(nr)&&nr>0,'Fiziksel dönüşüm kapsamı');
  for(const [i,f] of groups.entries()){
   const a=f.nodes[0];f.xyz=a.xyzM;f.rot=n+i;f.ix=a.dofs[0]-1;f.iy=a.dofs[1]-1;
   need(f.nodes.every(v=>v.xyzM.length===3&&v.xyzM.every(finite)&&Math.abs(v.xyzM[2]-a.xyzM[2])<1e-7),'Döşeme düzlemi farklı');
   f.widthX=Math.max(...f.nodes.map(v=>v.xyzM[0]))-Math.min(...f.nodes.map(v=>v.xyzM[0]));
   f.widthY=Math.max(...f.nodes.map(v=>v.xyzM[1]))-Math.min(...f.nodes.map(v=>v.xyzM[1]));
   need(f.widthX>0&&f.widthY>0,'Döşeme izdüşüm boyutu');
   for(const b of f.nodes)if(b!==a)for(const [k,c] of [[0,b.xyzM[1]-a.xyzM[1]],[1,a.xyzM[0]-b.xyzM[0]]]){
    const map=new Map();for(const [node,sign] of [[b,1],[a,-1]])for(const [j,v] of original[node.dofs[k]-1])map.set(j,(map.get(j)||0)+sign*v);
    if(c)map.set(nr+i,c);
    const terms=[...map].filter(([,v])=>v!==0).map(([j,v])=>({dof:j+1,coef:v}));
    if(terms.length)constraints.push({rhs:0,terms});
   }
  }
  // Compose the physical nullspace with a second, smaller diaphragm rank
  // problem rather than repeating dense rank on all original + new rows.
  const N=n+groups.length,tr=rigid68ur.transform(nr+groups.length,constraints);
  const compose=row=>{const map=new Map();for(const [j,v] of row)for(const [k,w] of tr.T[j])map.set(k,(map.get(k)||0)+v*w);return [...map].filter(([,v])=>v!==0)};
  const T=original.map(compose).concat(tr.T.slice(nr).map(v=>[...v])),diag=m.mass.diagonal.concat(groups.map(()=>0)),axes=sparse63eAxes({dofCount:n,stations:m.nodes}).concat(groups.map(()=>-1));
  need(T.length===N&&tr.free.length>=count&&finite(tr.nullError)&&tr.nullError<1e-8,'Rijit diyafram dönüşümü');
  let physicalConstraintError=0;
  for(const c of m.rows){const scale=Math.max(...c.terms.map(t=>Math.abs(t.coef)));physicalConstraintError=Math.max(physicalConstraintError,membership68ut.rowError(c.terms.map(t=>[T[t.dof-1],t.coef/scale])))}
  need(physicalConstraintError<1e-9,'Bileşik fiziksel kısıt kalanı');
  for(const f of groups)need(T[f.rot].length&&f.nodes.every(node=>membership68ut.errors(T,node,f).direct<=1e-9),'Diyafram kinematik denetimi');
  const active=base.contacts.filter(c=>c.state==='COMPRESSION').map(c=>[c.dof,c.dof,c.k]);
  need(active.length===base.contactActiveDofs.length&&base.contacts.every(c=>finite(c.downM)&&Math.abs(c.downM)>1e-8),'Temas belirsiz');
  const K=rigid68ur.project(N,T.map(v=>new Map(v)),[...m.upper,...active]).upper;
  return {m,n,N,groups,T,diag,axes,K,reducedDofs:tr.free.length,physicalConstraintError,active};
 }
 function eccentricDiagnostic(r,p,base,owners,floors,internal,o,progress,physical){
  need(internal.upperByZ,'Doğrulanmış düğüm kütle defteri gerekli');
  const {m,N,groups,T,diag,axes,K,reducedDofs,physicalConstraintError}=rigidDiaphragmBasis(r,p,base,owners,floors,physical,o.modeCount);
  const moved=groups.map(()=>[]),sum=a=>a.reduce((t,x)=>t+x,0);
  const massAudit={foundationSourceT:0,upperSourceT:0,matchedUpperT:0,mixedSourceUpperT:0,foundationNodeUpperT:0,unmatchedUpperT:0,ambiguousUpperT:0};
  for(const node of m.nodes){
   const mass=diag[node.dofs[0]-1],upper=internal.upperByZ.get(node.dofs[2])||0;
   need(finite(mass)&&finite(upper)&&upper>=0&&upper<=mass+1e-8,'Kütle aidiyeti');
   massAudit.foundationSourceT+=Math.max(0,mass-upper);massAudit.upperSourceT+=upper;
   if(upper<=0)continue;
   if(r.classes[node.element]==='raft'){massAudit.foundationNodeUpperT+=upper;continue}
   if(Math.abs(upper-mass)>1e-9){massAudit.mixedSourceUpperT+=upper;continue}
   const eligible=groups.filter(f=>membership68ut.errors(T,node,f).direct<=1e-9);
   if(eligible.length===1){moved[groups.indexOf(eligible[0])].push({node,mass});massAudit.matchedUpperT+=upper}
   else if(eligible.length>1)massAudit.ambiguousUpperT+=upper;
   else massAudit.unmatchedUpperT+=upper;
  }
  const floorMass=groups.map((f,i)=>{const v=moved[i],massT=sum(v.map(x=>x.mass));need(massT>0,'Doğrudan doğrulanmış kat kütlesi yok');return {floor:f.floor,name:floors[f.floor].name,slabKeys:f.slabKeys,bridges:f.bridges,zM:f.z,widthXM:f.widthX,widthYM:f.widthY,movedMassT:massT,movedNodeCount:v.length,centerM:[0,1].map(k=>sum(v.map(x=>x.mass*x.node.xyzM[k]))/massT)}});
  const movedMassT=sum(floorMass.map(f=>f.movedMassT)),wholeMassT=sum(m.nodes.map(v=>diag[v.dofs[0]-1]));
  const unassignedUpperT=massAudit.mixedSourceUpperT+massAudit.foundationNodeUpperT+massAudit.unmatchedUpperT+massAudit.ambiguousUpperT;
  const massTol=1e-8*Math.max(1,wholeMassT);
  need(movedMassT<=wholeMassT+massTol&&Math.abs(massAudit.foundationSourceT+massAudit.upperSourceT-wholeMassT)<massTol&&Math.abs(massAudit.matchedUpperT+unassignedUpperT-massAudit.upperSourceT)<massTol&&Math.abs(movedMassT-massAudit.matchedUpperT)<massTol,'Kaydırılan kütle toplamı');
  massAudit.unassignedUpperT=unassignedUpperT;massAudit.matchedUpperRatio=massAudit.matchedUpperT/massAudit.upperSourceT;
  const plus=(row,rot,c)=>{const map=new Map(row);for(const [j,x] of rot)map.set(j,(map.get(j)||0)+c*x);return [...map].filter(x=>x[1]!==0).sort((a,b)=>a[0]-b[0])};
  const massEntries=diag.flatMap((v,i)=>v?[[i+1,i+1,v]]:[]);
  const cases=[];
  for(const [axis,sign] of [['NONE',0],['X',1],['X',-1],['Y',1],['Y',-1]]){
   const id=axis==='NONE'?'RIGID_ZERO':'E'+axis+(sign>0?'+':'-');progress('Deneysel '+id+' modal çözümü');
   const TT=T.slice(),changed=new Set(),offsets=groups.map((f,i)=>{
    const dx=axis==='Y'?sign*.05*f.widthX:0,dy=axis==='X'?sign*.05*f.widthY:0;
    for(const {node} of moved[i]){
     if(dy){TT[node.dofs[0]-1]=plus(T[node.dofs[0]-1],T[f.rot],-dy);changed.add(node.dofs[0]-1)}
     if(dx){TT[node.dofs[1]-1]=plus(T[node.dofs[1]-1],T[f.rot],dx);changed.add(node.dofs[1]-1)}
     const [x,y]=node.xyzM,[a,b]=f.xyz,rr=T[f.rot];
     need(membership68ut.rowError([[TT[node.dofs[0]-1],1],[T[f.ix],-1],[rr,y+dy-b]])<=1e-9&&
          membership68ut.rowError([[TT[node.dofs[1]-1],1],[T[f.iy],-1],[rr,a-x-dx]])<=1e-9,'Kaydırılan yatay kütle hareketi');

    }
    return {floor:f.floor,dxM:dx,dyM:dy,shiftedCenterM:[floorMass[i].centerM[0]+dx,floorMass[i].centerM[1]+dy]};
   });
   need(TT.every((row,i)=>changed.has(i)||row===T[i]),'Kaydırılmayan fiziksel hareket değişti');
   const MM=rigid68ur.project(N,TT.map(v=>new Map(v)),massEntries).upper;
   const ee=sparse68tnSolve({...locks,fullDofs:N,reducedDofs,K,M:MM,T:TT,fullMassDiagonal:diag,translationAxes:axes},o.modeCount);
   need(ee.modes.length===o.modeCount&&ee.modes.every(v=>finite(v.residual)&&v.residual<1e-6)&&ee.massOrthError<1e-6&&ee.stiffOrthError<1e-6&&ee.totalDirectionalMassT.every(v=>Math.abs(v-wholeMassT)<1e-7*Math.max(1,wholeMassT)),'Dışmerkezlik modal denetimi');
   const sp=spectrum(ee,o,r.mass.gravity);
   cases.push({id,axis,sign,offsets,periodsS:ee.modes.map(v=>v.periodS),residuals:ee.modes.map(v=>v.residual),coverage:modalCoverage(ee,null).whole,elasticInertiaCqcKN:sp.directions.map(v=>({axis:v.axis,valueKN:v.totalModelInertiaCqcKN}))});
  }
  return {...locks,fullShiftAuthorized:false,status:'PARTIAL_RIGID_SLAB_ECCENTRIC_DIAGNOSTIC',floorMass,movedMassT,unshiftedMassT:wholeMassT-movedMassT,wholeMassT,physicalConstraintError,massAudit,cases,
   scope:'Ayrı deneysel rijit döşeme modeli; bağlı döşeme ağlarının birleşik izdüşümünün ±%5 boyutu. Sadece doğrudan kinematik uyumlu saf üstyapı kaynak kütlesinin yatay hareketi kaydırıldı; radye, ara kot ve diğer kalan kütle yerinde. K ve temas sabit; fiziksel T ve düşey kütle değişmez. Tam yönetmelik dışmerkezliği değildir.'};
 }
 // Separate rigid-diaphragm model using ALL audited tributary floor shares,
 // not just nodes already moving rigidly. Horizontal COM rows + polar mass
 // are virtual mass-only rows; physical displacement/stiffness rows never
 // shift. Base/raft horizontal shares remain at original nodes, as does UZ.
 function fullEccentricDiagnostic(r,p,base,owners,floors,internal,o,progress,physical,physicalBase,scaled,req,inspectCase,retainedCount=o.modeCount,story=null){
  need(o.fullEccentric?.confirm&&physicalBase?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&matches(physicalBase,req)&&matches(scaled,req)&&scaled.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES','Aynı beyanlı fiziksel taban ve ölçekli özgün adaylar gerekli');
  const bins=internal.levelBins,profile=o.reduction.scale,g=r.mass.gravity,baseZ=physicalBase.baseZM??physicalBase.baseZ;
  need(Array.isArray(bins)&&bins.length===floors.length+2&&bins[0].key==='raft'&&bins[1].key==='base'&&finite(baseZ),'Doğrulanmış kat kütlesi defteri gerekli');
  const count=retainedCount,basis=rigidDiaphragmBasis(r,p,base,owners,floors,physical,count),{m,n,N,groups,T,diag,axes,K,reducedDofs,physicalConstraintError}=basis;
  const sum=v=>v.reduce((a,b)=>a+b,0),close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),
   rowPlus=(row,rot,c)=>{const h=new Map(row);for(const [j,v] of rot)h.set(j,(h.get(j)||0)+c*v);return [...h].filter(v=>v[1]!==0).sort((a,b)=>a[0]-b[0])};
  const residual=diag.slice(),nodeById=new Map(m.nodes.map(v=>[v.dofs[2],v]));
  const floorMass=groups.map((f,i)=>{
   const b=bins[i+2];need(f.floor===i&&b.floor===i&&b.key==='level:'+i&&b.massT>0&&b.byNode.size>0,'Kat kütle kimliği');
   const rows=[...b.byNode.values()];need(rows.every(v=>nodeById.get(v.node.dofs[2])===v.node&&finite(v.mass)&&v.mass>=0),'Kat payı fiziksel düğümü');
   const massT=sum(rows.map(v=>v.mass)),centerM=[0,1].map(k=>sum(rows.map(v=>v.mass*v.node.xyzM[k]))/massT),JzTM2=sum(rows.map(v=>v.mass*((v.node.xyzM[0]-centerM[0])**2+(v.node.xyzM[1]-centerM[1])**2)));
   need(close(massT,b.massT)&&centerM.every((v,k)=>close(v,b.actualMoment[k]/massT))&&finite(JzTM2)&&JzTM2>0,'Kat kütlesi / merkezi / polar atalet');
   for(const {node,mass} of rows)for(const id of node.dofs.slice(0,2))residual[id-1]-=mass;
   // Structural plan extent, including edge beams/columns/walls, not the
   // inset clear slab mesh. Source elements have verified geometry bounds.
   const os=owners.filter(v=>v.floor===i&&r.classes[v.key]!=='raft');need(os.length&&os.every(v=>v.bounds?.length===4&&v.bounds.every(finite)&&v.bounds[2]>v.bounds[0]&&v.bounds[3]>v.bounds[1]),'Kat plan boyutu kaynak geometrisi');
   const boundsM=[Math.min(...os.map(v=>v.bounds[0]))/100,Math.min(...os.map(v=>v.bounds[1]))/100,Math.max(...os.map(v=>v.bounds[2]))/100,Math.max(...os.map(v=>v.bounds[3]))/100];
   const widthXM=boundsM[2]-boundsM[0],widthYM=boundsM[3]-boundsM[1];
   need(widthXM>=f.widthX-1e-7&&widthYM>=f.widthY-1e-7&&rows.every(v=>v.node.xyzM[0]>=boundsM[0]-1e-7&&v.node.xyzM[0]<=boundsM[2]+1e-7&&v.node.xyzM[1]>=boundsM[1]-1e-7&&v.node.xyzM[1]<=boundsM[3]+1e-7),'Kat payı plan sınırı dışında');
   return {floor:i,name:floors[i].name,slabKeys:f.slabKeys,bridges:f.bridges,zM:f.z,levelZM:b.zM,boundsM,widthXM,widthYM,massT,centerM,JzTM2,nodeShareCount:rows.length};
  });
  const restById=new Map();for(const b of bins.slice(0,2))for(const [id,v] of b.byNode)restById.set(id,(restById.get(id)||0)+v.mass);
  let maxMassResidualT=0;
  for(const node of m.nodes){
   const mass=restById.get(node.dofs[2])||0;for(const d of node.dofs.slice(0,2)){
    maxMassResidualT=Math.max(maxMassResidualT,Math.abs(residual[d-1]-mass));need(close(residual[d-1],mass)&&mass>=0,'Yatay kütle çift sayımı veya kaybı');residual[d-1]=mass;
   }
   need(residual[node.dofs[2]-1]===diag[node.dofs[2]-1],'Düşey kütle değişti');
  }
  const levelMassT=sum(floorMass.map(v=>v.massT)),remainingMassT=bins[0].massT+bins[1].massT,wholeMassT=sum(m.nodes.map(v=>diag[v.dofs[0]-1]));
  need(close(levelMassT+remainingMassT,wholeMassT)&&close(sum(m.nodes.map(v=>residual[v.dofs[0]-1])),remainingMassT),'Tüm yatay kat/temel kütlesi kapanışı');
  const pattern=combinationContactPattern(base,n),upperIds=new Set(physicalBase.upperPartIds);
  need(pattern.hash===scaled.contactHash&&upperIds.size===physicalBase.upperPartIds.length&&groups.every(f=>f.z>baseZ+1e-7),'Temas veya taban üstü diyafram kapsamı');
  const cutZ=physicalBase.cutZM??physicalBase.cutZ,above=m.nodes.filter(v=>v.xyzM[2]>cutZ);
  need(finite(cutZ)&&cutZ>baseZ&&above.length&&groups.every(f=>f.nodes.every(node=>node.xyzM[2]>cutZ)),'Aynı fiziksel kesit gerekli');
  const fullK=sparse63eRows(m.upper,n),tangent=sparse63eRows(K,reducedDofs),caseDirections=[],caseSummaries=[];
  const wanted=p.els.filter(f=>upperIds.has(f.id)&&['column','wall'].includes(r.classes[f.element]));
  need(wanted.length&&wanted.length*count<=10000,'Dışmerkezlik sonuç kaynak sınırı');
  const ops=wanted.map(f=>({f,op:modalElementOperator(f)}));
  let storyFactor=null,storyFactorError=null;
  try{if(story)storyFactor=productStoryCases.prepareFactor(K,reducedDofs)}catch(err){storyFactorError=err.message}
  const parameters={SDS:o.SDS,SD1:o.SD1,TA:.2*o.SD1/o.SDS,TB:o.SD1/o.SDS,TL:6,damping:.05,I:o.reduction.I,X:o.reduction.X,Y:o.reduction.Y};
  for(const [axis,sign] of [['NONE',0],['X',1],['X',-1],['Y',1],['Y',-1]]){
   progress('Tüm kat kütlesi · '+axis+(sign>0?'+':sign<0?'-':'0'));
   const TT=T.slice(),mass=residual.slice(),translationAxes=axes.slice(),offsets=groups.map((f,i)=>{
    const q=floorMass[i],dx=axis==='Y'?sign*.05*q.widthXM:0,dy=axis==='X'?sign*.05*q.widthYM:0,[x,y]=q.centerM,[a,b]=f.xyz,shift=[x+dx,y+dy];
    const rot=T[f.rot],cx=rowPlus(T[f.ix],rot,-(shift[1]-b)),cy=rowPlus(T[f.iy],rot,shift[0]-a);
    TT.push(cx,cy,rot);mass.push(q.massT,q.massT,q.JzTM2);translationAxes.push(0,1,-1);
    const polarAboutAnchorTM2=q.JzTM2+q.massT*((shift[0]-a)**2+(shift[1]-b)**2);
    // Independent raw point second moment at the same anchor (parallel axis).
    const direct=sum([...bins[i+2].byNode.values()].map(v=>v.mass*((v.node.xyzM[0]+dx-a)**2+(v.node.xyzM[1]+dy-b)**2)));
    need(close(direct,polarAboutAnchorTM2),'Kaydırılan kat polar momenti');
    return {floor:i,dxM:dx,dyM:dy,shiftedCenterM:shift,polarAboutAnchorTM2,centroidJzTM2:q.JzTM2};
   });
   const NN=TT.length,MM=rigid68ur.project(NN,TT.map(v=>new Map(v)),mass.flatMap((v,i)=>v?[[i+1,i+1,v]]:[])).upper;
   const massModel={...locks,fullDofs:NN,reducedDofs,K,M:MM,T:TT,fullMassDiagonal:mass,translationAxes};
   // One look-ahead eigenpair per model gives explicit retained cluster
   // status. No extra mode is silently substituted in response.
   need(reducedDofs>count,'Dışmerkezlik için komşu mod gerekli');
   const all=validatedModes(massModel,sparse68tnSolve(massModel,count+1),count+1),boundary=cutoff(all,count),e=modalPrefix(all,count),sp=spectrum(e,o,g,count);
   need(e.totalDirectionalMassT.every(v=>close(v,wholeMassT))&&T.every((v,i)=>v===TT[i]),'Dışmerkezlik kütle / fiziksel hareket kapsamı');
   const projectedM=sparse63eRows(MM,reducedDofs),directions=[];
   for(const [k,ax] of ['X','Y'].entries()){
    if(axis!=='NONE'&&axis!==ax)continue;
    const id='E'+ax+(sign>0?'+':sign<0?'-':'0'),ids=above.map(v=>v.dofs[k]-1).concat(groups.map((_,i)=>N+3*i+k)),massT=sum(ids.map(j=>mass[j]));
    need(massT>0&&close(massT,levelMassT+sum(above.map(v=>residual[v.dofs[k]-1]))),'Bu alternatif modelin kesit kütlesi');
    const w=new Float64Array(n);for(const node of above)w[node.dofs[k]-1]=1;
    // Original homogeneous constraints plus rigid slab rows admit the
    // same unit upper translation (all diaphragm anchors above cut).
    for(const row of m.rows){
     const norm=Math.max(...row.terms.map(v=>Math.abs(v.coef)));need(row.rhs===0&&norm>0&&Math.abs(sum(row.terms.map(v=>w[v.dof-1]*v.coef/norm)))<1e-9,'Dışmerkezlik kesit kısıtı');
    }
    const Kw=sparse63eMV(fullK,w),modes=e.modes.map((v,j)=>{
     const spec=spectrum68uh.ordinate({...sp.parameters,I:o.reduction.I,X:o.reduction.X,Y:o.reduction.Y},v.periodS,ax);
     need(close(spec.Sae,sp.directions[k].modes[j].SaG)&&spec.Ra>=1,'Dışmerkezlik azaltılmış spektrumu');
     const acc=v.participation[k]*spec.SaR*g,coef=acc/v.lambda,part=sum(ids.map(i=>mass[i]*v.fullVector[i])),inertiaKN=part*acc;
     let work=0;for(let i=0;i<n;i++)work+=Kw[i]*v.fullVector[i];
     const restoringKN=work*coef,error=Math.abs(inertiaKN-restoringKN)/Math.max(1,Math.abs(inertiaKN),Math.abs(restoringKN));
     const ku=sparse63eMV(tangent,v.reducedVector),mu=sparse63eMV(projectedM,v.reducedVector),den=Math.max(1,Math.hypot(...ku),Math.hypot(...mu)*v.lambda);
     const eigenError=Math.hypot(...ku.map((x,i)=>x-mu[i]*v.lambda))/den;
     need(error<2e-5&&eigenError<2e-5&&finite(coef),'Dışmerkezlik modal kesit / rijitlik kütle dengesi');
     return {mode:v.mode,periodS:v.periodS,Ra:spec.Ra,SaR:spec.SaR,participation:v.participation[k],gammaPart:part,coef,inertiaKN,restoringKN,error,eigenError};
    });
    const cqc=v=>spectrum63gCombine(v,sp.correlation).cqc,modalKN=cqc(modes.map(v=>v.inertiaKN)),restoringCqcKN=cqc(modes.map(v=>v.restoringKN));
    need(close(modalKN,restoringCqcKN,2e-5),'Dışmerkezlik taban CQC dengesi');
    const scale=scaleCandidate({...sp.parameters,I:o.reduction.I,X:o.reduction.X,Y:o.reduction.Y},ax,profile,massT,g,modalKN);
    // Physical station forces always use the unchanged physical rows of
    // T, NOT the shifted virtual COM mass rows. Same geometry as static.
    const parts=ops.map(({f,op})=>{
     const response=e.modes.map((v,j)=>op.evaluate(f.dofs.map(d=>v.fullVector[d-1]*modes[j].coef)).values);
     return {id:f.id,element:f.element,cls:r.classes[f.element],stations:op.stations.map((s,i)=>({at:s.at,cqc:op.order.map((_,j)=>cqc(response.map(v=>v[i][j])))}))};
    });
    const data={...locks,...req,id,axis:ax,contactHash:pattern.hash,geometryHash:scaled.geometryHash,scale,parts,modes,coverage:adequacy(modes.map(v=>v.gammaPart**2/massT)),restoringCqcKN,boundary};
    try{
     need(storyFactor,'Kat eşdeğer yük çözümü: '+(storyFactorError??'özgün kat kaydı yok'));
     data.storyCase=productStoryCases.caseResponse({locks,basis,groups,floorMass,story,axis:ax,id,e,sp,modes,scale,massModel,parameters,g,base,factor:storyFactor,baseZ});
     data.storyCase.eql.offsets=offsets.map(({floor,dxM,dyM,shiftedCenterM})=>({floor,dxM,dyM,shiftedCenterM}));
    }catch(err){data.storyCase={...locks,status:'BLOCKED',id,axis:ax,reason:err.message}}
    caseDirections.push(data);directions.push(data);
   }
   caseSummaries.push({id:axis==='NONE'?'RIGID_ZERO':'E'+axis+(sign>0?'+':'-'),offsets,periodsS:e.modes.map(v=>v.periodS),residuals:e.modes.map(v=>v.residual),massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,boundary,totalDirectionalMassT:e.totalDirectionalMassT});
   if(inspectCase)inspectCase({basis,massModel,e,offsets,floorMass,levelBins:bins,axis,sign,r,p,caseDirections:directions});
  }
  let a1Amplification={...locks,...req,status:'BLOCKED',reason:'Başlangıç A1 kat taraması veya teğet yok'};
  try{
   const plan=a1AmplificationPlan({locks,req,caseDirections,floorMass,matches});
   if(plan.status==='CONDITIONAL_A1_AMPLIFICATION_PLAN'){
    progress('A1 · büyütülmüş eşdeğer statik dışmerkezlik adayları');
    a1Amplification=productStoryCases.amplifiedStatic({locks,req,basis,groups,floorMass,story,caseDirections,plan,base,factor:storyFactor,matches});
   }else a1Amplification={...locks,...req,status:'BLOCKED',reason:plan.reason,plan};
  }catch(err){a1Amplification={...locks,...req,status:'BLOCKED',reason:err.message}}
  return {...locks,...req,status:'CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC',fullShiftAuthorized:false,profile:o.fullEccentric,modeCount:count,caseSummaries,caseDirections,a1Amplification,floorMass,levelMassT,remainingMassT,baseShareMassT:bins[1].massT,raftMassT:bins[0].massT,wholeMassT,maxMassResidualT,physicalConstraintError,
    scope:'Beyanlı tüm geometrik kat paylarının yatay kütlesi rijit diyafram COM ve polar ataletine taşındı; her eksende 0 / ±%5 ayrı özçözüm. Düşey kütle ve taban/radye yatay payları yerinde. Fiziksel kesit ve β her alternatifte yeniden eşleşir. Normatif kütle, sistem, yeterlilik, birleşik temas ve tasarım onaylı değildir.'};
 }
 // Conditional geometric-base arithmetic only; no claim of normative mass or base.
 function scaleCandidate(p,axis,profile,massT,g,modalKN){
  need([massT,g,modalKN].every(v=>finite(v)&&v>0),'Pozitif eşleşmiş kat-seviye kütlesi ve modal atalet gerekli');
  const {Tp,TpA}=profile[axis],limitS=1.4*TpA,periodS=Math.min(Tp,limitS);
  const spec=spectrum68uh.ordinate(p,periodS,axis),minKN=.04*massT*g*p.I*p.SDS,spectralKN=massT*g*spec.SaR,equivalentKN=Math.max(minKN,spectralKN);
  const gamma=profile.irregularity==='A1_B2_B3_DECLARED'?[.9]:profile.irregularity==='NONE_TABLE36_DECLARED'?[.8]:[.8,.9];
  const candidates=gamma.map(gammaE=>{const beta=Math.max(1,gammaE*equivalentKN/modalKN);need(finite(beta)&&finite(beta*modalKN),'Taban ölçeği taşması');return {gammaE,beta,scaledModalKN:beta*modalKN}});
  return {...locks,status:'CONDITIONAL_GEOMETRIC_BASE_SCALE',scaleApplied:false,axis,massT,modalKN,Tp,TpA,limitS,periodS,periodClipped:Tp>limitS,spec,minKN,spectralKN,equivalentKN,candidates,irregularity:profile.irregularity,scope:'Matched geometric level-share mass and signed modal inertia; not code building base or verified equivalent base shear.'};
 }
 function reducedResponse(e,sp,profile,ph,story,actions,req,g) {
  if(!profile)return {...locks,status:'NOT_REQUESTED',scaleApplied:false};
  const p={...sp.parameters,I:profile.I,X:profile.X,Y:profile.Y};
  const cqc=v=>spectrum63gCombine(v,sp.correlation).cqc;
  const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
  const directions=sp.directions.map((a,k)=>{
   const modes=e.modes.map((m,j)=>{
    const spec=spectrum68uh.ordinate(p,m.periodS,a.axis),v=a.modes[j];
    need(v.mode===m.mode&&near(spec.Sae,v.SaG)&&spec.Ra>=1&&finite(spec.SaR),'Azaltılmış/elastic aynı mod eşleşmesi');
    return {mode:m.mode,periodS:m.periodS,...spec,factor:1/spec.Ra,elasticInertiaKN:v.inertiaKN,reducedInertiaKN:v.inertiaKN/spec.Ra};
   });
   const factors=modes.map(v=>v.factor),reduce=(rows,key)=>{need(rows.length===modes.length&&rows.every((v,j)=>v.mode===modes[j].mode&&finite(v[key])),'İşaretli mod kapsamı');return rows.map((v,j)=>v[key]*factors[j])};
   let level=null,scale={...locks,status:'NOT_REQUESTED',scaleApplied:false};
   if(ph?.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'){
    const b=ph.directions[k];need(b.axis===a.axis,'Kat-seviye yönü');
    const signedKN=reduce(b.modes,'aboveKN');level={massT:ph.levelMassT,signedKN,cqcKN:cqc(signedKN)};
   }
   if(profile.scale)try{need(level,'Geometrik kat-seviye kütlesi doğrulanmadı');scale=scaleCandidate(p,a.axis,profile.scale,level.massT,g,level.cqcKN)}catch(err){scale={...locks,status:'BLOCKED',scaleApplied:false,reason:err.message}}
   const st=story?.directions?.find(x=>x.axis===a.axis);
   const stories=st?.stories.map(v=>{
    const shear=v.shear.status==='DISCRETE_SECTION_ELASTIC_DIAGNOSTIC'?{status:'REDUCED_SECTION_DIAGNOSTIC',zM:v.shear.zM,cqcKN:cqc(reduce(v.shear.modes,'inertiaKN')),restoringCqcKN:cqc(reduce(v.shear.modes,'restoringKN'))}:{status:'BLOCKED',reason:v.shear.reason};
    let drift={status:'BLOCKED',reason:v.drift.reason};
    if(v.drift.status==='PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC'){
     const pairs=v.drift.pairs.map(({modes,...q})=>{const deltaCqcM=cqc(reduce(modes,'deltaM'));return {...q,deltaCqcM,ratio:deltaCqcM/v.heightM}});
     const critical=pairs.reduce((a,b)=>a.deltaCqcM>=b.deltaCqcM?a:b);
     drift={status:'REDUCED_ENDPOINT_DIAGNOSTIC',pairs,maxDeltaM:critical.deltaCqcM,maxRatio:critical.ratio,criticalElement:critical.element,criticalXYM:critical.xyM};
    }
    return {floor:v.floor,name:v.name,heightM:v.heightM,shear,drift};
   })??[];
   return {axis:a.axis,modes,totalModelInertiaCqcKN:cqc(modes.map(v=>v.reducedInertiaKN)),level,scale,stories};
  });
  let elementActions={...locks,status:'BLOCKED',reason:'İşaretli modal eleman kapsamı yok'};
  if(actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC')try{
   need(matches(actions,req)&&actions.modeCount===e.modes.length,'Azaltılmış eleman kaynak kimliği');
   const parts=actions.parts.map(f=>({id:f.id,cls:f.cls,stations:f.stations.map(s=>({at:s.at,directions:s.directions.map(v=>{
    const a=directions.find(q=>q.axis===v.axis);need(a&&v.vectors.length===a.modes.length,'Eleman yön/mod kapsamı');
    const vectors=v.vectors.map((row,j)=>row.map(x=>x*a.modes[j].factor));
    return {axis:v.axis,...actions68to.statistics(vectors,sp.correlation)};
   })}))}));
   elementActions={...locks,...req,status:'REDUCED_MODAL_ELEMENT_STATISTICS',parts,modeCount:e.modes.length,scaleApplied:false,vectorDefinition:'Elastic signed vectors times matching per-mode factor; original vectors retained in modalElementActions.'};
  }catch(err){elementActions={...locks,status:'BLOCKED',reason:err.message}}
  return {...locks,...req,status:'DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC',scaleApplied:false,profile,parameters:p,directions,elementActions,scope:'User-declared effective R/D/I; fixed G+Q tangent, unshifted horizontal modes only. Conditional scale not applied to any response or combination. No system classification, full eccentricity, normative base or design approval.'};
 }
 // Matched physical cut on the unmodified FE model. The geometric reference
 // is eligible only for explicitly declared no-basement, first-ground-floor
 // models; the declaration is not independent site or code verification.
 function physicalBaseScope(r,p,d,e,sp,ph,partition,internal,owners,floors,reduction,req,g){
  const decl=reduction?.profile?.scale?.base;
  if(!decl)return {...locks,status:'NOT_REQUESTED',scaleApplied:false};
  const m=p.m,N=d.fullDofs,tol=1e-7,sum=v=>v.reduce((a,b)=>a+b,0),close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
  need(decl.confirm===true&&decl.kind==='NO_BASEMENT_DECLARED'&&typeof decl.source==='string'&&decl.source.trim(),'Bodrumsuz kapsam beyanı gerekli');
  need(matches(reduction,req)&&reduction.status==='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC'&&ph?.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'&&partition?.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC'&&internal.entries?.length,'Aynı azaltılmış spektrum ve kütle/kot defteri gerekli');
  need(floors.length>0&&floors[0].ground===true&&floors.slice(1).every(v=>v.ground!==true)&&ph.levelsM.length===floors.length+1&&Math.abs(decl.baseZM-ph.baseZ)<tol,'Bodrumsuz zemin kat/tek temel üst kotu beyanı modelle uyuşmuyor');
  const baseZ=ph.baseZ,byDof=new Map(m.nodes.flatMap(v=>v.dofs.map(id=>[id,v]))),ownerMap=new Map(owners.map(v=>[v.key,v]));
  need(byDof.size===N&&m.n===N&&d.fullMassDiagonal.length===N&&m.nodes.every(v=>v.xyzM?.length===3&&v.xyzM.every(finite)&&v.dofs?.length===6),'Fiziksel düğüm kapsamı');
  const above=m.nodes.filter(v=>v.xyzM[2]>baseZ+tol),below=m.nodes.filter(v=>v.xyzM[2]<=baseZ+tol);
  need(above.length&&below.length,'Tabanın iki tarafı gerekli');
  const nextZ=above.reduce((z,n)=>Math.min(z,n.xyzM[2]),Infinity),cutZ=(baseZ+nextZ)/2;
  need(cutZ>baseZ+tol&&m.nodes.every(n=>Math.abs(n.xyzM[2]-cutZ)>tol),'Taban üstü açık kesit yok');
  const aboveSet=new Set(above),cross=new Set(),upperParts=new Set();
  for(const f of p.els){
   const cls=r.classes[f.element],o=ownerMap.get(f.element),nodes=f.dofs.filter((_,i)=>i%6===0).map(id=>byDof.get(id));need(o&&nodes.every(Boolean),'Taban parça düğümü/kaynağı');
   const flags=nodes.map(n=>aboveSet.has(n));
   if(cls==='raft'){need(!flags.some(Boolean),'Radye tabanın üzerinde');continue}
   need(nodes.every(n=>n.xyzM[2]>=baseZ-tol)&&flags.some(Boolean),'Üstyapı parçası taban altında veya tamamen tabanda');
   upperParts.add(f.id);
   if(flags.some(v=>!v)){need(o.floor===0&&['column','wall'].includes(cls),'Taban kesitinde doğrulanmamış eleman');cross.add(f.element)}
  }
  const first=owners.filter(v=>v.floor===0&&['column','wall'].includes(r.classes[v.key]));
  need(first.length&&cross.size===first.length&&first.every(v=>cross.has(v.key)),'Taban düşey taşıyıcı kesit kapsamı');
  // No horizontal spring or contact may be on the translating upper domain.
  need(r.horizontal.every(h=>byDof.has(h.dof)&&!aboveSet.has(byDof.get(h.dof)))&&r.solutions[0].contacts.every(c=>byDof.has(c.dof)&&!aboveSet.has(byDof.get(c.dof))),'Taban üstünde zemin yayı/temas var');
  const entries=internal.entries,aboveMassT=sum(entries.filter(v=>aboveSet.has(v.node)).map(v=>v.mass)),baseUpperMassT=sum(entries.filter(v=>v.cls!=='raft'&&!aboveSet.has(v.node)).map(v=>v.mass)),raftMassT=sum(entries.filter(v=>v.cls==='raft').map(v=>v.mass));
  const massT=sum(above.map(n=>d.fullMassDiagonal[n.dofs[0]-1]));
  need(massT>0&&close(massT,aboveMassT)&&close(massT+baseUpperMassT,partition.upperMassT)&&close(raftMassT,partition.raftMassT)&&close(massT+baseUpperMassT+raftMassT,partition.wholeMassT),'Fiziksel taban kütle kapanışı');
  const K=sparse63eRows(m.upper,N),C=sp.correlation,cqc=v=>spectrum63gCombine(v,C).cqc;
  const directions=reduction.directions.map((a,k)=>{
   need(a.axis===['X','Y'][k]&&a.modes.length===e.modes.length,'Taban yön/mod kimliği');
   const w=new Float64Array(N),ids=above.map(n=>n.dofs[k]-1);for(const id of ids)w[id]=1;
   let maxConstraintError=0;
   for(const row of m.rows){
    need(row.rhs===0&&row.terms.length&&row.terms.every(t=>finite(t.coef)&&byDof.has(t.dof)),'Homojen kısıt kapsamı');
    const norm=Math.max(...row.terms.map(t=>Math.abs(t.coef)));need(norm>0,'Boş kısıt');
    maxConstraintError=Math.max(maxConstraintError,Math.abs(sum(row.terms.map(t=>w[t.dof-1]*t.coef/norm))));
   }
   need(maxConstraintError<1e-9,'Bina tabanı sanal ötelemesi kinematik kısıtı kesiyor');
   const Kw=sparse63eMV(K,w),modes=e.modes.map((v,j)=>{
    const red=a.modes[j];need(red.mode===v.mode&&close(red.periodS,v.periodS)&&v.lambda>0&&v.fullVector.length===N,'Taban mod eşleşmesi');
    const gamma=sum(ids.map(id=>d.fullMassDiagonal[id]*v.fullVector[id])),acc=v.participation[k]*red.SaR*g;
    let work=0;for(let i=0;i<N;i++)work+=Kw[i]*v.fullVector[i];
    const inertiaKN=gamma*acc,restoringKN=work*acc/v.lambda,error=Math.abs(inertiaKN-restoringKN)/Math.max(1,Math.abs(inertiaKN),Math.abs(restoringKN));
    need(finite(error)&&error<2e-5,'Fiziksel taban kesit dengesi');
    return {mode:v.mode,periodS:v.periodS,gammaPart:gamma,inertiaKN,restoringKN,error};
   });
   need(close(sum(ids.map(id=>d.fullMassDiagonal[id])),massT),'Taban doğrultu kütle farkı');
   const modalKN=cqc(modes.map(v=>v.inertiaKN)),restoringCqcKN=cqc(modes.map(v=>v.restoringKN));need(close(modalKN,restoringCqcKN,2e-5),'Fiziksel taban CQC dengesi');
   const coverage=adequacy(modes.map(v=>v.gammaPart**2/massT));
   const dominant=e.modes.reduce((b,v)=>v.effectiveMassT[k]>b.effectiveMassT[k]?v:b),cutDominant=modes.reduce((b,v)=>v.gammaPart**2>b.gammaPart**2?v:b);
   const scale=scaleCandidate(reduction.parameters,a.axis,reduction.profile.scale,massT,g,modalKN);
   const scaledStories=scale.candidates.map(c=>({gammaE:c.gammaE,beta:c.beta,stories:a.stories.map(v=>({
    floor:v.floor,name:v.name,heightM:v.heightM,shear:v.shear.status==='REDUCED_SECTION_DIAGNOSTIC'?{status:'CONDITIONAL_SCALED_SECTION',zM:v.shear.zM,cqcKN:v.shear.cqcKN*c.beta,restoringCqcKN:v.shear.restoringCqcKN*c.beta}:{status:'BLOCKED',reason:v.shear.reason},
    drift:v.drift.status==='REDUCED_ENDPOINT_DIAGNOSTIC'?{status:'CONDITIONAL_SCALED_ENDPOINT',maxDeltaM:v.drift.maxDeltaM*c.beta,maxRatio:v.drift.maxRatio*c.beta,pairs:v.drift.pairs.map(q=>({...q,deltaCqcM:q.deltaCqcM*c.beta,ratio:q.ratio*c.beta}))}:{status:'BLOCKED',reason:v.drift.reason}
   }))}));
   return {axis:a.axis,modes,modalKN,restoringCqcKN,maxConstraintError,coverage,scaledStories,retainedDominant:{mode:dominant.mode,periodS:dominant.periodS},retainedCutDominant:{mode:cutDominant.mode,periodS:cutDominant.periodS},projectedLevelMassT:ph.levelMassT,projectedLevelCqcKN:a.level?.cqcKN??null,scale:{...scale,status:'CONDITIONAL_PHYSICAL_BASE_SCALE',scope:'Beyanlı bodrumsuz temel üst kotunda eşleşmiş gerçek ayrık FE kütlesi ve kesit ataletinden koşullu ölçek; normatif bina kütlesi ve periyot onayı değildir.'}};
  });
  return {...locks,...req,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',declaration:decl,baseZ,cutZ,massT,baseUpperMassT,raftMassT,upperMassT:partition.upperMassT,wholeMassT:partition.wholeMassT,buildingHeightM:ph.levelsM.at(-1)-baseZ,nodeCountAbove:above.length,cutElements:[...cross],upperPartIds:[...upperParts],directions,scaleApplied:false,scope:'Beyan edilmiş bodrumsuz modelde temel üst kotu geometrisi ve fiziksel ayrık kesit doğrulaması. Kat-seviye projeksiyonundan ayrı gerçek düğüm kütlesi kullanılır. Normatif kütle, yeterlilik, R/D/I ve periyotlar bağımsız doğrulanmadı.'};
 }
 // Separate conditional scalar candidates. Reuse exact accepted static case
 // records and reduced station statistics, NEVER the old projected beta.
 function scaledCombinationCandidates(physical,reduction,elastic,actions,req){
  if(physical?.status==='NOT_REQUESTED')return {...locks,status:'NOT_REQUESTED',scaleApplied:false};
  need(physical?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&reduction.status==='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC'&&reduction.elementActions?.status==='REDUCED_MODAL_ELEMENT_STATISTICS'&&['MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES','PARTIAL_CASES_AVAILABLE'].includes(elastic?.status),'Doğrulanmış fiziksel taban ve statik/azaltılmış istasyonlar gerekli');
  need([physical,reduction,reduction.elementActions,elastic,actions].every(v=>matches(v,req)&&Object.keys(locks).every(k=>v[k]===false))&&elastic.contactHash===actions.contactHash&&actions.scaleApplied===false&&reduction.elementActions.scaleApplied===false,'Aktarım kimliği veya güvenlik kilidi');
  const [x,y]=physical.directions;need(x.axis==='X'&&y.axis==='Y'&&x.scale.status==='CONDITIONAL_PHYSICAL_BASE_SCALE'&&y.scale.status==='CONDITIONAL_PHYSICAL_BASE_SCALE','Fiziksel ölçek doğrulanmadı');
  const near=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
  const expectedGamma=reduction.profile.scale.irregularity==='A1_B2_B3_DECLARED'?[.9]:reduction.profile.scale.irregularity==='NONE_TABLE36_DECLARED'?[.8]:[.8,.9];
  for(const a of [x,y]){
   need(a.scale.candidates.map(v=>v.gammaE).join()===expectedGamma.join()&&near(a.scale.massT,physical.massT)&&near(a.scale.modalKN,a.modalKN)&&a.modalKN>0&&a.scale.equivalentKN>0,'Fiziksel kütle, kesme veya düzensizlik koşulu uyuşmuyor');
   for(const v of a.scale.candidates)need(near(v.beta,Math.max(1,v.gammaE*a.scale.equivalentKN/a.modalKN))&&near(v.scaledModalKN,v.beta*a.modalKN),'Fiziksel β aday aritmetiği uyuşmuyor');
  }
  const branches=x.scale.candidates.map(a=>{const b=y.scale.candidates.find(v=>v.gammaE===a.gammaE);need(b&&[a.beta,b.beta].every(v=>finite(v)&&v>=1),'Aynı düzensizlik koşulu gerekli');return {id:'gamma-'+a.gammaE,gammaE:a.gammaE,betaX:a.beta,betaY:b.beta}});
  const byId=v=>new Map(v.map(x=>[x.id,x])),red=byId(reduction.elementActions.parts),orig=byId(actions.parts),upper=new Set(physical.upperPartIds),records=[];
  need(red.size===actions.parts.length&&orig.size===actions.parts.length&&elastic.records.length===orig.size&&new Set(elastic.records.map(v=>v.id)).size===orig.size&&upper.size===physical.upperPartIds.length&&upper.size>0,'Aktarım parça kapsamı');
  const caseIds=new Set(elastic.cases.filter(c=>c.status==='MATCHED_PARTIAL_ELASTIC_CANDIDATES').map(c=>c.id));
  need(caseIds.size>0&&elastic.componentCount*branches.length*caseIds.size<=100000,'Koşullu aday çıktı sınırı');
  let candidateCount=0,componentCount=0;
  for(const f of elastic.records){
   const a=orig.get(f.id),b=red.get(f.id);need(a&&b&&a.cls===f.cls&&b.cls===f.cls&&a.element===f.element&&a.stations.length===f.stations.length&&b.stations.length===f.stations.length,'Azaltılmış parça/istasyon eşleşmesi');
   if(!upper.has(f.id)){need(f.cls==='raft','Aktarım üstyapı kapsamı dışında radye harici parça');continue}
   need(f.cls!=='raft','Radye kuvveti ölçeklenemez');
   records.push({id:f.id,element:f.element,cls:f.cls,stations:f.stations.map((s,i)=>{
    const st=b.stations[i];need(st.at===s.at&&a.stations[i].at===s.at&&st.directions.length===2&&s.components.length===a.order.length,'Aktarım istasyonu');
    return {at:s.at,components:s.components.map((q,j)=>{
     need(q.key===a.order[j]&&q.unit===a.units[j]&&q.baselines.length===caseIds.size&&new Set(q.baselines.map(v=>v.caseId)).size===caseIds.size,'Aktarım bileşen/birim');
     const values=st.directions.map((v,k)=>{const val=v.cqc[j],diag=v.covariance[j]?.[j];need(v.axis===['X','Y'][k]&&finite(val)&&val>=0&&finite(diag)&&Math.abs(diag-val*val)<=1e-7*Math.max(1,Math.abs(diag)),'Azaltılmış CQC kaynak uyuşmazlığı');return val});
     componentCount++;
     return {key:q.key,unit:q.unit,baselines:q.baselines.map(v=>{
      need(caseIds.has(v.caseId)&&finite(v.staticValue),'Kabul edilen statik durum gerekli');
      return {caseId:v.caseId,staticValue:v.staticValue,branches:branches.map(br=>{
       const z=componentCandidates(v.staticValue,values[0]*br.betaX,values[1]*br.betaY);candidateCount+=z.values.length;
       return {branchId:br.id,EX:z.EX,EY:z.EY,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase};
      })};
     })};
    })};
   })});
  }
  need(records.length===upper.size&&records.every(v=>upper.has(v.id)),'Üstyapı aktarım kapsamı kapanışı');
  return {...locks,...req,status:'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',scaleApplied:true,designScaleVerified:false,combinedContactVerified:false,simultaneousVector:false,geometryHash:elastic.geometryHash,contactHash:elastic.contactHash,branches,cases:elastic.cases,horizontalCases,componentCount,candidateCount,partCount:records.length,records,scope:'Ayrı koşullu fiziksel taban β adayları yalnız üstyapı azaltılmış tek bileşen CQC büyüklüklerine uygulanır; statik değer değişmez. Sekiz aday statik + cx EX + cy EY ile yeniden üretilebilir. S/H/düşey E, tam dışmerkezlik, mod yeterliliği ve birleşik temas açık; tasarım aktarımı kapalı.'};
 }
 // Approximate vertical earthquake (4.4.3.2) only, not a replacement for
 // the special local-modal analysis in 4.4.3.1. Solve each full STATIC
 // baseline with its actual declared snow/earth effects and effective G
 // coefficient; do not add responses from differing unilateral contacts.
 function additionalEffectCases(r,p,raw,source,o,base,owners,req,verticalRequirement=null){
  if(!o.effects)return {...locks,status:'NOT_REQUESTED',cases:[]};
  need(base?.model===r.id&&base.modelHash===req.modelHash&&base.inputHash===req.inputHash&&base.weights.G===1&&base.weights.Q===1&&base.equilibriumError<1e-7,'Aynı G+Q statik taban kimliği gerekli');
  const q=o.effects,expectedSnow=owners.filter(v=>r.classes[v.key]==='slab').map(v=>v.key),expectedEarth=owners.filter(v=>['wall','basementWall'].includes(r.classes[v.key])).map(v=>v.key),sameKeys=(list,expected)=>list.length===expected.length&&new Set(list.map(v=>v.element)).size===expected.length&&expected.every(id=>list.some(v=>v.element===id));
  need(sameKeys(q.snow,expectedSnow)&&sameKeys(q.earth,expectedEarth),'Her döşeme ve perde için açık S/H yükü (sıfır dahil) gerekli');
  need(expectedSnow.length>0&&owners.every(v=>['column','beam','slab','wall','basementWall','raft'].includes(r.classes[v.key])),'Ek yük sınıf kapsamı doğrulanmadı');
  const inventory=verticalIntegration69j.inventory(r,raw,q.dts),local=inventory.rows.filter(v=>v.reasons.length);
  if(local.length)return {...locks,...req,status:'BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED',cases:[],inventory:inventory.rows,reason:'4.4.3.1 özel yerel düşey modal adayları: '+local.map(v=>v.element).join(', ')};
  if(['1','1a','2','2a'].includes(q.dts)&&(!matches(verticalRequirement??{},req)||verticalRequirement.canApplyApproximation!==true))
   return {...locks,...req,status:verticalRequirement?.candidateCount>0?'BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED':'BLOCKED_SPECIAL_VERTICAL_SCOPE_UNRESOLVED',cases:[],inventory:inventory.rows,reason:'4.4.3.1 özel düşey modal kapsamı geometrik olarak doğrulanamadı; yalnız kullanıcı beyanı tüm yapı için yaklaşık düşey deprem hesabına yetmez.'};

  const E_Z_G=2*o.SDS/3;need(finite(E_Z_G)&&E_Z_G>0,'Yaklaşık düşey deprem katsayısı');
  const loads=[...q.snow.map(v=>({element:v.element,kind:'S',q:[0,0,-v.pressureKNm2]})),...q.earth.map(v=>({element:v.element,kind:'H',q:[v.hx,v.hy,0]}))],batch=liveGravity69j.prepareEffectBatch(r,source,p,loads),pattern=combinationContactPattern(base,p.m.n);
  need(p.snowMass&&Math.abs(p.snowMass.totalSnowKN+batch.audit.resultS[2])<=1e-8*Math.max(1,p.snowMass.totalSnowKN),'Statik kar yükü ile %30 modal kar kütlesi eşleşmiyor');
  const specs=[{id:'GQ',equation:'4.11',label:'G + Q + 0,2S + 0,3EZ',weights:{G:1+.3*E_Z_G,Q:1,S:.2,H:0},verticalSign:.3},{id:'G09',equation:'4.12',label:'0,9G + H − 0,3EZ',weights:{G:.9-.3*E_Z_G,Q:0,S:0,H:1},verticalSign:-.3}];
  const cases=specs.map(c=>{
   let result;try{
    result=batch.solve(c.weights);
    need(result.scope==='LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC'&&result.model===r.id&&result.equilibriumError<1e-7&&result.globalAudit.maxRelativeResidual<1e-7&&result.globalAudit.maxSourceRelativeResidual<1e-7&&result.frames.length+result.shells.length===p.els.length,'Ek statik çözüm dengesi/kapsamı');
   }catch(err){return {...c,status:'BLOCKED',reason:err.message}}
   let matched=false,contactHash=null,reason=null;
   try{const got=combinationContactPattern(result,p.m.n);contactHash=got.hash;matched=got.hash===pattern.hash;if(!matched)reason='Ek statik durumun temas teğeti modal G+Q durumundan farklı'}catch(err){reason=err.message}
   return {...c,status:matched?'STATIC_EFFECTS_CONTACT_MATCHED':'STATIC_EFFECTS_CONTACT_UNMATCHED',reason,contactHash,activeContacts:result.contactActiveDofs.length,
    staticResult:{...locks,...req,scope:result.scope,weights:result.weights,model:result.model,frames:result.frames,shells:result.shells,displacements:result.displacements,appliedLoadVector:result.appliedLoadVector,contactActiveDofs:result.contactActiveDofs,contacts:result.contacts,contactHash,open:result.open,equilibriumError:result.equilibriumError,nodalError:result.nodalAudit.maxRelativeResidual,globalAudit:result.globalAudit,assemblyResidual:result.assemblyResidual}};
  });
  return {...locks,...req,status:cases.some(c=>c.staticResult)?'DECLARED_ADDITIONAL_STATIC_EFFECTS':'BLOCKED',verticalMethod:'APPROXIMATE_4_10_DECLARED_SCOPE',verticalFactor:E_Z_G,snowMassFactor:p.snowMass.factor,snowMassT:p.snowMass.totalMassT,inventory:inventory.rows,profile:q,sourceAudit:batch.audit,contactHash:pattern.hash,cases,
   scope:'Beyanlı üniform kar ve perde normal yatay zemin itkisi, 4.4.3.2 yaklaşık EZ=2 SDS G/3. Statik 4.11/4.12 terimleri özgün ağda ayrı temas çözümü; düşey özel mod, saha yükleri, normatif kapsam ve birleşik yatay deprem teması onaylanmadı.'};
 }
 function extendedEffectCandidates(effects,scaled,actions,req){
  if(effects?.status==='NOT_REQUESTED')return {...locks,status:'NOT_REQUESTED',cases:[],records:[]};
  need(effects?.status==='DECLARED_ADDITIONAL_STATIC_EFFECTS'&&scaled?.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES'&&actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC','Ek statik çözüm ve koşullu üstyapı yatay adayları gerekli');
  need([effects,scaled,actions].every(v=>matches(v,req)&&Object.keys(locks).every(k=>v[k]===false))&&effects.contactHash===scaled.contactHash&&scaled.contactHash===actions.contactHash,'Ek birleşim model/girdi/temas kimliği');
  const cases=effects.cases.map(c=>({id:c.id,equation:c.equation,label:c.label,weights:c.weights,status:c.status,reason:c.reason,contactHash:c.contactHash})),accepted=new Map(),orig=new Map(actions.parts.map(v=>[v.id,v]));
  for(const c of effects.cases)if(c.status==='STATIC_EFFECTS_CONTACT_MATCHED'){
   const v=c.staticResult;need(matches(v,req)&&Object.keys(locks).every(k=>v[k]===false)&&c.contactHash===effects.contactHash&&v.contactHash===c.contactHash&&combinationContactPattern(v,v.displacements.length).hash===c.contactHash&&v.nodalError<1e-7&&v.assemblyResidual<1e-7&&v.equilibriumError<1e-7&&v.globalAudit.maxRelativeResidual<1e-7&&v.globalAudit.maxSourceRelativeResidual<1e-7&&v.weights.G===c.weights.G&&v.weights.Q===c.weights.Q&&v.weights.S===c.weights.S&&v.weights.H===c.weights.H,'Ek statik durum kimliği/denge');
   const rows=new Map([...v.frames,...v.shells].map(f=>[f.id,f]));need(rows.size===orig.size&&v.frames.length+v.shells.length===orig.size,'Ek statik parça kapsamı');accepted.set(c.id,rows);
  }
  if(!accepted.size)return {...locks,...req,status:'BLOCKED',cases,records:[],reason:'Hiçbir ek statik durum modal temasla eşleşmedi'};
  need(scaled.componentCount*scaled.branches.length*accepted.size<=100000,'Ek birleşim çıktı sınırı');
  let candidateCount=0;
  const records=scaled.records.map(f=>{
   const a=orig.get(f.id);need(a&&a.cls===f.cls&&a.element===f.element&&f.cls!=='raft'&&a.stations.length===f.stations.length,'Ek birleşim üstyapı parça kapsamı');
   for(const rows of accepted.values()){const z=rows.get(f.id);need(z?.element===f.element,'Ek statik parça kimliği');if(a.kind==='frame')need([z.I,z.J].every(v=>v?.length===a.order.length&&v.every(finite)),'Ek statik çubuk ucu');else need(z.stations?.length===a.stations.length&&z.stations.every((v,i)=>v.at===a.stations[i].at&&v.values.length===a.order.length&&v.values.every(finite)),'Ek statik kabuk istasyonu')}
   return {id:f.id,element:f.element,cls:f.cls,stations:f.stations.map((s,i)=>{
    need(s.at===a.stations[i].at&&s.components.length===a.order.length,'Ek birleşim istasyon kimliği');
    return {at:s.at,components:s.components.map((c,j)=>{
     need(c.key===a.order[j]&&c.unit===a.units[j]&&c.baselines.length>0,'Ek birleşim bileşen kimliği');
     const branches=c.baselines[0].branches;need(branches.length===scaled.branches.length&&branches.every((v,k)=>v.branchId===scaled.branches[k].id&&finite(v.EX)&&v.EX>=0&&finite(v.EY)&&v.EY>=0),'Yatay koşullu bileşen kapsamı');
     need(c.baselines.every(b=>b.branches.length===branches.length&&b.branches.every((v,k)=>v.branchId===branches[k].branchId&&v.EX===branches[k].EX&&v.EY===branches[k].EY)),'Yatay adaylar statik durumdan bağımsız olmalı');
     return {key:c.key,unit:c.unit,baselines:[...accepted].map(([caseId,rows])=>{
      const z=rows.get(f.id),staticValue=a.kind==='frame'?(i===0?z.I:z.J)[j]:z.stations[i].values[j];
      return {caseId,staticValue,branches:branches.map(v=>{
       const z=componentCandidates(staticValue,v.EX,v.EY);candidateCount+=z.values.length;return {branchId:v.branchId,EX:z.EX,EY:z.EY,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase};
      })};
     })};
    })};
   })};
  });
  return {...locks,...req,status:'CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES',cases,branches:scaled.branches,records,partCount:records.length,candidateCount,matchedCaseCount:accepted.size,geometryHash:scaled.geometryHash,contactHash:scaled.contactHash,scaleApplied:true,combinedContactVerified:false,simultaneousVector:false,verticalSpecialModalVerified:false,scope:'Ek statik yükler ve yaklaşık düşey deprem özgün ağda çözüldü; yalnız aynı temas teğetinde ayrı koşullu X/Y 100/30 CQC adayları. Radye, tam dışmerkezlik, normatif tasarım, kapasite tasarımı ve birleşik temas doğrulanmadı.'};
 }
 function b3Preflight(input,req){
  need(input?.confirm===true&&input.classes&&req?.modelHash===hash(M)&&req.inputHash===hash(input),'B3 proje/girdi kimliği');
  return b3GeometryDiagnostic({locks,req,geometry:amBuild(),classes:input.classes,floors:M.floors,footprintCm:source=>shape(source)});
 }
 function solve(input,raw,progress=()=>{},inspectEccentricCase=null){
  const o=options(raw),req=request(input,o);
  let b3;try{b3=b3Preflight(input,req)}catch(err){b3={...locks,...req,status:'BLOCKED',reason:err.message}}
  let verticalRequirement={...locks,...req,status:'NOT_REQUESTED'};
  if(o.effects)try{verticalRequirement=verticalRequirementDiagnostic({locks,req,geometry:amBuild(),classes:input.classes,floors:M.floors,footprintCm:source=>shape(source),b3,dts:o.effects.dts,declaredExclusion:o.effects.localExclusion===true})}
  catch(err){verticalRequirement={...locks,...req,status:'BLOCKED',canApplyApproximation:false,reason:err.message}}

  progress('Analitik montaj');
  const a=staticGravityAssembly69j.assemble(input);
  need(a.modelHash===req.modelHash&&a.inputHash===req.inputHash,'Montaj kimliği uyuşmuyor');
  let p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
  progress('G+Q temas durumu yeniden çözülüyor');
  const gravityBatch=liveGravity69j.prepareBatch(a.r,a.source,p),base={...gravityBatch.solve(1,1),modelHash:req.modelHash,inputHash:req.inputHash};
  need(base.realDesignAllowed===false&&base.equilibriumError>=0&&base.equilibriumError<1e-7,'Kilitli ve dengeli G+Q tabanı gerekli');
  // Only the contact state from the exact remeshed static baseline is used.
  const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]};
  progress('Doğal titreşim modları hesaplanıyor');
  const owners=amBuild().elements;
  p=snowMassModel(r,p,owners,o.effects,a.r.mass.gravity);
  const d=modal69e.prepare(r,p.m);
  need(d.activeContacts===base.contactActiveDofs.length&&matches(req,request(input,o)),'Proje, girdi veya temas değişti');
  const evaluate=e=>{
   const sp=spectrum(e,o,a.r.mass.gravity,e.modes.length),internal={};let partition,physicalLevels;
   try{partition=massPartition(r,p,a.source,d,e,sp,owners,M.floors,internal)}catch(err){partition={...locks,status:'BLOCKED',reason:err.message}}
   const coverage=modalCoverage(e,partition);
   try{physicalLevels={...physicalLevelMass(r,p,d,e,sp,owners,M.floors,internal,partition),...req}}catch(err){physicalLevels={...locks,status:'BLOCKED',reason:err.message}}
   const missing=missingModeDiagnostic(e,sp,coverage,partition,physicalLevels,a.r.mass.gravity);
   return {e,sp,internal,partition,coverage,physicalLevels,missing};
  };
  let fixedBoundary=null;
  const fixedSolve=()=>{
   if(o.fullEccentric&&d.reducedDofs>o.modeCount)try{
    const all=validatedModes(d,sparse68tnSolve(d,o.modeCount+1),o.modeCount+1);
    fixedBoundary=cutoff(all,o.modeCount);return modalPrefix(all,o.modeCount);
   }catch(err){fixedBoundary=null}
   return validatedModes(d,sparse68tnSolve(d,o.modeCount),o.modeCount);
  };
  const scan=o.adaptive?adaptiveScan(d,o,evaluate,progress):{result:evaluate(fixedSolve()),audit:{...locks,status:'NOT_REQUESTED',selectedCount:o.modeCount,selectedBoundary:null,attempts:[]}};
  const {e,sp,internal,partition,coverage,physicalLevels,missing}=scan.result;
  progress('Fiziksel kat kesiti ve uç ötelemeleri denetleniyor');
  let story;try{story=storyResponse(r,p,d,e,sp,owners,M.floors,physicalLevels,a.r.mass.gravity)}catch(err){story={...locks,status:'BLOCKED',reason:err.message}}
  progress('İşaretli modal eleman kuvvetleri hesaplanıyor');
  let actions;try{actions={...modalElementActions(r,p,d,e,sp,owners,base,a.r.mass.gravity),...req}}catch(err){actions={...locks,status:'BLOCKED',reason:err.message}}
  progress('Aynı istasyon statik ve modal bileşen adayları eşleştiriliyor');
  let combinations;try{
   need(actions.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC','Modal eleman kuvvet kapsamı doğrulanmadı');
   let alternate;try{alternate={result:{...gravityBatch.solve(.9,0),modelHash:req.modelHash,inputHash:req.inputHash}}}catch(err){alternate={reason:err.message}}
   combinations=combinationCandidates(r,p,actions,base,alternate,req);
  }catch(err){combinations={...locks,status:'BLOCKED',reason:err.message}}
  progress('Beyanlı azaltılmış spektrum ve koşullu taban ölçeği denetleniyor');
  let reduction;try{reduction=reducedResponse(e,sp,o.reduction,physicalLevels,story,actions,req,a.r.mass.gravity)}catch(err){reduction={...locks,status:'BLOCKED',scaleApplied:false,reason:err.message}}
  progress('Beyanlı temel üst kotunda fiziksel kesit ve koşullu birleşim denetleniyor');
  let physicalBase={...locks,status:'NOT_REQUESTED',scaleApplied:false},scaledCombinations={...locks,status:'NOT_REQUESTED',scaleApplied:false};
  if(o.reduction?.scale?.base){
   try{physicalBase=physicalBaseScope(r,p,d,e,sp,physicalLevels,partition,internal,owners,M.floors,reduction,req,a.r.mass.gravity)}catch(err){physicalBase={...locks,status:'BLOCKED',scaleApplied:false,reason:err.message}}
   try{scaledCombinations=scaledCombinationCandidates(physicalBase,reduction,combinations,actions,req)}catch(err){scaledCombinations={...locks,status:'BLOCKED',scaleApplied:false,reason:err.message}}
  }
  progress('Beyanlı kar, yatay zemin itkisi ve yaklaşık düşey deprem statik durumları');
  let additionalEffects={...locks,status:'NOT_REQUESTED',cases:[]},extendedEffects={...locks,status:'NOT_REQUESTED',cases:[],records:[]};
  if(o.effects){
   try{additionalEffects=additionalEffectCases(r,p,a.raw,a.source,o,base,owners,req,verticalRequirement)}catch(err){additionalEffects={...locks,status:'BLOCKED',cases:[],reason:err.message}}
   try{extendedEffects=extendedEffectCandidates(additionalEffects,scaledCombinations,actions,req)}catch(err){extendedEffects={...locks,status:'BLOCKED',cases:[],records:[],reason:err.message}}
  }
  let eccentric={...locks,fullShiftAuthorized:false,status:'NOT_REQUESTED'};
  if(o.eccentric&&!o.fullEccentric)try{
   need(partition.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC','Kütle ayrımı doğrulanmadı');
   eccentric={...eccentricDiagnostic(r,p,base,owners,M.floors,internal,o,progress,d),modeCount:o.modeCount};
  }catch(err){eccentric={...locks,fullShiftAuthorized:false,status:'BLOCKED',reason:err.message}}
  let fullEccentric={...locks,status:'NOT_REQUESTED',fullShiftAuthorized:false},eccentricEnvelope={...locks,status:'NOT_REQUESTED',records:[]};
  if(o.fullEccentric)try{
   need(physicalLevels.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC','Geometrik kat kütlesi doğrulanmadı');
   fullEccentric=fullEccentricDiagnostic(r,p,base,owners,M.floors,internal,o,progress,d,physicalBase,scaledCombinations,req,inspectEccentricCase,e.modes.length,story);
   eccentricEnvelope=eccentricComponentEnvelope({locks,req,physicalBase,scaled:scaledCombinations,extended:extendedEffects,cases:fullEccentric.caseDirections,actions,componentCandidates,matches});
  }catch(err){
   if(fullEccentric.status==='NOT_REQUESTED')fullEccentric={...locks,status:'BLOCKED',fullShiftAuthorized:false,reason:err.message};
   eccentricEnvelope={...locks,status:'BLOCKED',records:[],reason:err.message};
  }
  let eccentricStory={...locks,status:'NOT_REQUESTED'},modalSufficiency={...locks,status:'NOT_REQUESTED'};
  if(o.fullEccentric){
   progress('Kat öteleme, eşdeğer yük ve modal kapsam incelemesi');
   try{eccentricStory=productStoryCases.envelope({locks,req,physicalBase,fullEccentric,reduction,story,parameters:reduction.parameters,g:a.r.mass.gravity,matches})}catch(err){eccentricStory={...locks,status:'BLOCKED',reason:err.message}}
   try{modalSufficiency=modalSufficiencyDiagnostic({locks,req,physicalBase,flexModes:e.modes,adaptive:scan.audit,flexBoundary:fixedBoundary,fullEccentric,fullEccentricRequested:true,matches})}catch(err){modalSufficiency={...locks,status:'BLOCKED',reason:err.message}}
  }
  let driftLimit={...locks,...req,status:'NOT_REQUESTED'};
  if(o.driftLimit){
   progress('DD-3 spektrumu ve etkin öteleme sınırı denetleniyor');
   try{driftLimit=driftLimitDiagnostic({locks,req,options:o,parameters:reduction?.parameters??sp.parameters,eccentricStory,physicalBase,matches})}catch(err){driftLimit={...locks,...req,status:'BLOCKED',reason:err.message}}
   eccentricStory={...eccentricStory,driftLimitStatus:driftLimit.status};
  }
  let secondOrder={...locks,...req,status:'NOT_REQUESTED'};
  if(o.fullEccentric){
   progress('İkinci mertebe göstergesi (4.35–4.37), eşleşmiş kat durumları');
   try{secondOrder=secondOrderDiagnostic({locks,req,physicalBase,fullEccentric,reduction,physicalLevels,parameters:reduction.parameters,g:a.r.mass.gravity,matches,driftScales:productStoryCases.driftScales,materialDeclaration:o.driftLimit})}
   catch(err){secondOrder={...locks,...req,status:'BLOCKED',reason:err.message}}
  }
  need(matches(req,request(input,o)),'Proje veya girdi değişti');
  return {...locks,...req,scope:'ACTIVE_PROJECT_MODAL_ELASTIC_DIAGNOSTIC',options:o,
   snowMass:p.snowMass?{...locks,status:'DECLARED_SNOW_MASS_DIAGNOSTIC',factor:p.snowMass.factor,totalSnowKN:p.snowMass.totalSnowKN,addedMassT:p.snowMass.totalMassT,beforeMassT:p.snowMass.beforeMassT,afterMassT:p.snowMass.afterMassT}:{...locks,status:'NOT_REQUESTED'},
   contact:{baseline:'G+Q',active:d.activeContacts,open:base.open,equilibriumError:base.equilibriumError,fixedTangent:true},
   fullDofs:d.fullDofs,reducedDofs:d.reducedDofs,massOrthError:e.massOrthError,stiffOrthError:e.stiffOrthError,
   totalDirectionalMassT:e.totalDirectionalMassT,cumulativeRatio:e.cumulativeRatio,
   modes:e.modes.map(({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})=>({mode,lambda,periodS,frequencyHz,residual,participation,effectiveMassT,effectiveRatio,cumulativeRatio})),
   spectrum:sp,reduction,physicalBase,scaledCombinationCandidates:scaledCombinations,additionalEffects,extendedEffectCandidates:extendedEffects,massPartition:partition,physicalLevels,storyResponse:story,modalElementActions:actions,combinationCandidates:combinations,modalCoverage:coverage,adaptiveModal:scan.audit,missingMode:missing,eccentric,fullEccentric,eccentricEnvelope,eccentricStory,modalSufficiency,driftLimit,b3,secondOrder,verticalRequirement,limitations:['Kısıtlı brüt toplam model kütlesi (radye dahil); yönetmelik üstyapı kütlesi değildir.','G+Q ayrık temas teğeti sabittir; temas değiştirme ve geometrik ikinci mertebe çözümü yok; yalnız koşullu gösterge.','Yatay toplam atalet, tasarım taban kesmesi değildir; beyanlı azaltma ve koşullu ölçek ayrı tanıdır; tam dışmerkezlik, normatif kat kesmesi ve tam yük birleşimi yok.','Modal kapsam taraması normatif yeterlilik değildir; eksik mod için yalnız teorik elastik atalet sınırı, kesin tasarım kapalı.']};
 }
 function mount(parent,getInput){
  const el=(tag,txt,p=parent)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;p.append(x);return x};
  const root=el('section','');root.id='miniProductDynamic';root.style.cssText='padding:12px;border:1px solid #9aa4ae;border-radius:10px;margin:12px';
  el('h3','Dinamik ve deprem · deneysel önizleme',root);
  el('p','Güncel statik formdan doğal titreşim ve %5 sönümlü azaltılmamış X/Y elastik spektrum tanısı. AFAD değerlerini kaynağıyla kendiniz girin; sahaya özel spektrum otomatik alınmaz.',root);
  const field=(label,key,type='number')=>{const l=el('label',label+' ',root);l.style.display='block';const i=el('input','',l);i.type=type;i.step='any';i.dataset.dynamic=key;i.setAttribute('aria-label',label);return i};
  const count=field('İstenen mod sayısı (2–16)','modeCount'),sds=field('SDS','SDS'),sd1=field('SD1','SD1'),source=field('Spektrum veri kaynağı','source','text'),confirm=field('Yalnız deneysel kapsamı onaylıyorum','confirm','checkbox'),ecc=field('Ayrı deneysel rijit döşeme ve kısmi ±%5 dışmerkezlik tanısı','eccentric','checkbox');
  const adaptive=field('Yetersizse mod sayısını otomatik artır','adaptive','checkbox'),maxModes=field('Otomatik mod üst sınırı (en fazla 32)','maxModeCount');maxModes.value='16';
  const red=field('Beyanlı etkin R/D/I ile azaltılmış yatay spektrum','reduction','checkbox'),I=field('Bina önem katsayısı I','I'),rx=field('X etkin R','RX'),dx=field('X D','DX'),ry=field('Y etkin R','RY'),dy=field('Y D','DY'),rs=field('R/D/I beyan kaynağı','reductionSource','text');
  const scale=field('Koşullu geometrik taban ölçeği adayı','scale','checkbox'),tx=field('X hesap periyodu Tp (s)','TpX'),tax=field('X ampirik periyot TpA (s)','TpAX'),ty=field('Y hesap periyodu Tp (s)','TpY'),tay=field('Y ampirik periyot TpA (s)','TpAY'),ss=field('Periyot ve düzensizlik beyan kaynağı','scaleSource','text');
  const il=el('label','Düzensizlik beyanı ',root);il.style.display='block';const ir=el('select','',il);ir.dataset.dynamic='irregularity';
  for(const [value,label] of [['UNKNOWN','Belirsiz – iki koşullu aday'],['A1_B2_B3_DECLARED','A1/B2/B3 var (beyan)'],['NONE_TABLE36_DECLARED','Tablo 3.6 düzensizliği yok (beyan)']]){const opt=el('option',label,ir);opt.value=value}
  const physical=field('Bodrumsuz bina · temel üst kotu fiziksel kesiti ve koşullu birleşim adayları','physicalBase','checkbox'),baseZM=field('Beyan edilen temel üst kotu (m)','baseZM'),baseSource=field('Bina tabanı beyan kaynağı','baseSource','text');
  // Keep the ordinary elastic workflow compact; optional declarations expand on demand.
  function optionalFields(){
   for(const v of [I,rx,dx,ry,dy,rs,scale])v.parentElement.style.display=red.checked?'block':'none';
   for(const v of [tx,tax,ty,tay,ss,ir,physical])v.parentElement.style.display=red.checked&&scale.checked?'block':'none';
   for(const v of [baseZM,baseSource])v.parentElement.style.display=red.checked&&scale.checked&&physical.checked?'block':'none';
  }
  red.addEventListener('change',optionalFields);scale.addEventListener('change',optionalFields);physical.addEventListener('change',optionalFields);optionalFields();
  const fullEcc=field('Tüm kat kütlesiyle ±%5 · ayrı rijit diyafram çözümü','fullEccentric','checkbox'),fullEccSource=field('Kat kütlesi / taşıyıcı plan sınırı beyan kaynağı','fullEccentricSource','text');
  const showFullEcc=()=>{const enabled=ecc.checked&&red.checked&&scale.checked&&physical.checked;fullEcc.parentElement.style.display=enabled?'block':'none';fullEccSource.parentElement.style.display=enabled&&fullEcc.checked?'block':'none';if(!enabled)fullEcc.checked=false};
  for(const v of [ecc,red,scale,physical,fullEcc])v.addEventListener('change',showFullEcc);showFullEcc();
  // Opt in; never infer DD-3, DD-2 identity, the site or connection detail.
  const drift=field('DD-3 ile etkin göreli kat ötelemesi sınırı (4.34)','driftLimit','checkbox');
  const dd2=field('Yukarıdaki SDS/SD1, bu proje için DD-2 spektrumudur','driftDD2','checkbox'),sameSite=field('DD-3 değerleri aynı saha ve zemin sınıfına aittir','driftSameSite','checkbox');
  const dd3sds=field('DD-3 SDS','driftSDS'),dd3sd1=field('DD-3 SD1','driftSD1'),dd3Source=field('DD-3 veri kaynağı','driftDD3Source','text');
  const materialSource=field('Betonarme taşıyıcı sistem beyan kaynağı (κ=1)','driftMaterialSource','text');
  const connLabel=el('label','Dolgu duvarı / cephe bağlantısı (tüm kat ve yönler) ',root);connLabel.style.display='block';
  const conn=el('select','',connLabel);conn.dataset.dynamic='driftConnection';conn.setAttribute('aria-label','Dolgu / cephe bağlantısı');
  for(const [value,label] of [['','Seçin'],['ATTACHED','Bitişik, esnek derz/bağlantı yok (4.34a)'],['FLEXIBLE_DOCUMENTED','Esnek derz/bağlantı veya bağımsız dolgu (4.34b)']]){const v=el('option',label,conn);v.value=value}
  const connSource=field('Bağlantı tipi ve kapsamı beyan kaynağı','driftConnectionSource','text'),flexProof=field('4.34b: düzlem içi ötelenme kapasitesi deneye dayalı belgeli','driftFlexibleProof','checkbox');
  const driftInfo=el('p','Tek bağlantı türü tüm kat ve doğrultular için açıkça beyan edilmelidir; karma/belirsiz detay için bu hesap kullanılamaz. Normatif uygunluk ve kesin tasarım kapalı.',root);
  const showDrift=()=>{
   const enabled=ecc.checked&&red.checked&&scale.checked&&physical.checked&&fullEcc.checked;
   if(!enabled)drift.checked=false;
   drift.parentElement.style.display=enabled?'block':'none';
   const open=enabled&&drift.checked;
   for(const v of [dd2,sameSite,dd3sds,dd3sd1,dd3Source,materialSource,conn,connSource])v.parentElement.style.display=open?'block':'none';
   flexProof.parentElement.style.display=open&&conn.value==='FLEXIBLE_DOCUMENTED'?'block':'none';
   driftInfo.hidden=!open;
  };
  for(const v of [ecc,red,scale,physical,fullEcc,drift,conn])v.addEventListener('change',showDrift);showDrift();
  const extras=field('Kar, yatay zemin itkisi ve yaklaşık düşey deprem · açık beyan','effects','checkbox');
  const extraBox=el('section','',root);extraBox.style.padding='8px';
  const ef=(label,key,type='number')=>{const l=el('label',label+' ',extraBox);l.style.display='block';const v=el('input','',l);v.type=type;v.step='any';v.dataset.dynamic=key;v.setAttribute('aria-label',label);return v};
  const dl=el('label','DTS ',extraBox);dl.style.display='block';const dts=el('select','',dl);dts.dataset.dynamic='effectsDTS';
  for(const value of ['','1','1a','2','2a','3','3a','4','4a']){const opt=el('option',value||'DTS seçin',dts);opt.value=value}
  const separate=ef('Beyan edilen S/H, mevcut G/Q içinde yok','separateEffects','checkbox');
  const local=ef('DTS 1/2: özel düşey modal eleman yok (isteğe bağlı beyan; doğrulama yerine geçmez)','localExclusion','checkbox'),vs=ef('DTS ve düşey kapsam kaynağı','verticalSource','text'),sSource=ef('Kar yükü kaynağı (yoksa gerekçesi)','snowSource','text'),hSource=ef('Yatay zemin itkisi kaynağı (yoksa gerekçesi)','earthSource','text');
  el('p','Her döşeme ve perde için kN/m² girin; uygulanmıyorsa açıkça 0. H bileşenleri işaretli global X/Y ve perdeye normal olmalı. Üniform yüzey yükü; proje kar/zemin hesabı otomatik yapılmaz.',extraBox);
  const surfaceOwners=amBuild().elements;
  const snowFields=surfaceOwners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressure:ef(v.floorName+' · '+v.name+' S (kN/m²)','snow:'+v.key)}));
  const earthFields=surfaceOwners.filter(v=>v.type==='Perde').map(v=>({element:v.key,hx:ef(v.floorName+' · '+v.name+' Hx (kN/m²)','hx:'+v.key),hy:ef(v.floorName+' · '+v.name+' Hy (kN/m²)','hy:'+v.key)}));
  const showExtras=()=>{extraBox.hidden=!extras.checked};extras.addEventListener('change',showExtras);showExtras();
  const b3Button=el('button','B3 düşey süreklilik ön kontrolü',root),b3Summary=el('section','',root);b3Summary.dataset.b3Preflight='true';b3Summary.hidden=true;
  const run=el('button','Dinamik tanıyı çalıştır',root),cancel=el('button','Dinamik hesabı iptal et',root),download=el('button','Dinamik tanı JSON indir',root),status=el('p','',root),summary=el('section','',root);
  status.setAttribute('role','status');summary.dataset.dynamicSummary='true';cancel.disabled=download.disabled=true;
  let job=null,last=null,lastB3=null;
  const read=()=>({modeCount:count.value,SDS:sds.value,SD1:sd1.value,source:source.value,confirm:confirm.checked,eccentric:ecc.checked,fullEccentric:fullEcc.checked?{confirm:true,source:fullEccSource.value}:null,driftLimit:drift.checked?{confirm:true,DD2Confirmed:dd2.checked,sameSiteSoil:sameSite.checked,DD3:{SDS:dd3sds.value,SD1:dd3sd1.value,source:dd3Source.value},material:'RC',materialSource:materialSource.value,connection:conn.value,connectionSource:connSource.value,flexibleTestConfirmed:conn.value==='FLEXIBLE_DOCUMENTED'&&flexProof.checked}:null,adaptive:adaptive.checked,maxModeCount:maxModes.value,effects:extras.checked?{confirm:true,separateFromGravity:separate.checked,dts:dts.value,localExclusion:local.checked,verticalSource:vs.value,snowSource:sSource.value,earthSource:hSource.value,snow:snowFields.map(v=>({element:v.element,pressureKNm2:v.pressure.value})),earth:earthFields.map(v=>({element:v.element,hx:v.hx.value,hy:v.hy.value}))}:null,reduction:red.checked?{confirm:true,I:I.value,X:{R:rx.value,D:dx.value},Y:{R:ry.value,D:dy.value},source:rs.value,scale:scale.checked?{confirm:true,X:{Tp:tx.value,TpA:tax.value},Y:{Tp:ty.value,TpA:tay.value},source:ss.value,irregularity:ir.value,base:physical.checked?{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:baseZM.value,source:baseSource.value}:null}:null}:null});
  const current=()=>request(getInput(),read());
  function stop(){if(job){clearTimeout(job.timer);job.worker.terminate();URL.revokeObjectURL(job.url);job=null}cancel.disabled=true;run.disabled=false}
  function invalidate(msg='Girdi değişti; yeniden çözün.'){stop();last=null;lastB3=null;b3Summary.replaceChildren();b3Summary.hidden=true;download.disabled=true;summary.replaceChildren();summary.hidden=true;status.textContent=msg}
  invalidate('');
  const b3Req=input=>({modelHash:hash(M),inputHash:hash(input),optionHash:hash({kind:'B3_GEOMETRY_PREFLIGHT'})});
  function showB3(result,section){
   el('h4','B3 · düşey eleman sürekliliği (geometri ön kontrolü)',section);
   if(!result||result.status==='BLOCKED'){el('p','B3 kapsamı engellendi: '+(result?.reason??'Eksik geometri'),section);return}
   el('p',result.checkedCount+' düşey eleman · '+result.candidateCount+' transfer adayı · '+result.unresolvedCount+' belirsiz · '+result.continuousCount+' doğrudan düşey temas · '+result.foundationCount+' temel temas adayı',section);
   for(const row of result.records)el('p',row.floorName+' · '+row.name+' · '+(row.status==='B3_GEOMETRY_CANDIDATE'?'3.6.2.4 '+row.clauses.join('/')+' adayı':row.status==='BLOCKED'?'Belirsiz':'Geometrik süreklilik adayı')+' · '+row.reason,section);
   el('p','Geometrik iz ve temas adayları; gerçek mesnet, guse/yük aktarımı ve normatif B3 uygunluğu doğrulanmadı.',section);
  }
  b3Button.onclick=()=>{
   b3Summary.replaceChildren();b3Summary.hidden=false;lastB3=null;
   try{const input=getInput(),req=b3Req(input),result=b3Preflight(input,req);need(matches(result,req),'B3 kimliği');lastB3=req;showB3(result,b3Summary)}
   catch(err){el('p','B3 ön kontrolü engellendi: '+err.message,b3Summary)}
  };
  function show(d){
   el('h4','Doğal titreşim ve elastik atalet tanısı',summary);
   el('p','Kesin tasarım kapalı · mod yeterliliği doğrulanmadı',summary);
   el('p','Yönsel toplam kütle katılımı (radye dahil): '+d.cumulativeRatio.map((v,i)=>['X','Y','Z'][i]+' %'+(100*v).toFixed(2)).join(' · '),summary);
   for(const m of d.modes)el('p',m.mode+'. mod · T = '+m.periodS.toFixed(5)+' s · f = '+m.frequencyHz.toFixed(3)+' Hz',summary);
   for(const r of d.spectrum.directions)el('p',r.axis+' · toplam model elastik atalet CQC: '+r.totalModelInertiaCqcKN.toFixed(3)+' kN',summary);
   const reduction=d.reduction;
   if(reduction?.status==='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC'){
    el('h4','Azaltılmış yatay spektrum · beyanlı katsayılar',summary);
    for(const a of reduction.directions){
     el('p',a.axis+' · azaltılmış toplam atalet CQC '+a.totalModelInertiaCqcKN.toFixed(3)+' kN'+(a.level?' · geometrik kat-seviye '+a.level.cqcKN.toFixed(3)+' kN':''),summary);
     for(const m of a.modes)el('p',a.axis+' · mod '+m.mode+' · Ra '+m.Ra.toFixed(4)+' · SaR '+m.SaR.toFixed(5)+' g',summary);
     if(a.scale.status==='CONDITIONAL_GEOMETRIC_BASE_SCALE'){
      el('p',a.axis+' · Geometrik taban ölçek adayları · Tp '+a.scale.periodS.toFixed(4)+' s'+(a.scale.periodClipped?' (sınırlandı)':'')+' · eşdeğer '+a.scale.equivalentKN.toFixed(3)+' kN · '+a.scale.candidates.map(c=>'γ='+c.gammaE+' β='+c.beta.toFixed(4)).join(' / '),summary);
     }else if(a.scale.status==='BLOCKED')el('p',a.axis+' · Ölçek engellendi: '+a.scale.reason,summary);
     for(const st of a.stories)el('p',a.axis+' · '+st.name+' · '+(st.shear.cqcKN!==undefined?'azaltılmış kesit '+st.shear.cqcKN.toFixed(3)+' kN':'kesit engellendi')+' · '+(st.drift.maxDeltaM!==undefined?'azaltılmış uç farkı '+(1000*st.drift.maxDeltaM).toFixed(3)+' mm':'uç farkı engellendi'),summary);
    }
    el('p','Etkin R/D/I ve varsa periyotlar kullanıcı beyanıdır; geometrik taban yönetmelik tabanı değildir. Bu geometrik β adayları kuvvetlere veya birleşimlere uygulanmadı.',summary);
   }else if(reduction?.status==='BLOCKED')el('p','Azaltılmış spektrum engellendi: '+reduction.reason,summary);
   const base=d.physicalBase,scaled=d.scaledCombinationCandidates;
   if(base?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'){
    el('h4','Beyanlı bodrumsuz bina · fiziksel taban kesiti',summary);
    el('p','Temel üst kotu '+base.baseZ.toFixed(3)+' m · açık FE kesiti '+base.cutZ.toFixed(3)+' m · üst düğüm kütlesi '+base.massT.toFixed(3)+' t · tabandaki üstyapı payı '+base.baseUpperMassT.toFixed(3)+' t',summary);
    for(const a of base.directions){
     el('p',a.axis+' · gerçek kesit CQC '+a.modalKN.toFixed(3)+' kN · kat-seviye projeksiyonu '+a.projectedLevelCqcKN.toFixed(3)+' kN · fiziksel kütle kapsamı %'+(100*a.coverage.cumulativeRatio).toFixed(2)+' · '+a.scale.candidates.map(v=>'γ='+v.gammaE+' β='+v.beta.toFixed(4)).join(' / '),summary);
     for(const branch of a.scaledStories)for(const st of branch.stories)el('p',a.axis+' · '+st.name+' · γ='+branch.gammaE+' · '+(st.shear.cqcKN!==undefined?'koşullu ölçekli kesit '+st.shear.cqcKN.toFixed(3)+' kN':'kesit engellendi')+' · '+(st.drift.maxDeltaM!==undefined?'koşullu ölçekli uç farkı '+(st.drift.maxDeltaM*1000).toFixed(3)+' mm':'uç farkı engellendi'),summary);
    }
    el('p','Model geometrisi ve FE dengesi doğrulandı; normatif taban kütlesi, sistem ve periyot beyanı doğrulanmadı.',summary);
   }else if(base?.status==='BLOCKED')el('p','Fiziksel taban engellendi: '+base.reason,summary);
   if(scaled?.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES')el('p','Koşullu ölçekli birleşim adayları: '+scaled.partCount+' üstyapı ağ parçası · '+scaled.candidateCount+' tek bileşen adayı · kesin aktarım kapalı.',summary);
   else if(scaled?.status==='BLOCKED')el('p','Koşullu birleşim engellendi: '+scaled.reason,summary);
   const effects=d.additionalEffects,extended=d.extendedEffectCandidates;
   const vr=d.verticalRequirement;
   if(vr&&vr.status!=='NOT_REQUESTED'){
    const section=el('section','',summary);section.dataset.verticalRequirement='true';
    el('h4','Özel düşey deprem · 4.4.3.1 kapsam ön kontrolü',section);
    if(vr.status==='DECLARED_DTS_OUTSIDE_4_4_3_1')el('p','Beyanlı DTS '+vr.dts+' özel düşey modal madde kapsamı dışında; DTS ve saha doğrulanmadı.',section);
    else{
     el('p',(vr.candidateCount??0)+' özel düşey modal aday · '+(vr.unresolvedCount??0)+' belirsiz · kesin kapsam kapalı.',section);
     for(const v of vr.candidates??[])el('p',String(v.name??v.element??v.key??'Eleman')+' · '+String(v.reason??v.clause??'özel kapsam adayı'),section);
     for(const v of vr.unresolved??[])el('p',String(v.name??v.element??v.key??'Eleman')+' · '+String(v.reason??'belirsiz'),section);
     if(vr.reason)el('p',vr.reason,section);
    }
    el('p','Bu ön kontrol özel yerel modal çözüm değildir; normatif onay verilmez.',section);
   }

   if(effects?.status==='DECLARED_ADDITIONAL_STATIC_EFFECTS'){
    el('h4','Kar / yatay zemin itkisi / yaklaşık düşey deprem',summary);
    el('p','EZ/G = '+effects.verticalFactor.toFixed(4)+' · S toplam Fz '+effects.sourceAudit.resultS[2].toFixed(3)+' kN · H toplam Fx/Fy '+effects.sourceAudit.resultH.slice(0,2).map(v=>v.toFixed(3)).join(' / ')+' kN · modal kar kütlesi '+effects.snowMassT.toFixed(4)+' t (%30)',summary);
    for(const c of effects.cases)el('p',c.equation+' · '+c.label+' · '+(c.status==='STATIC_EFFECTS_CONTACT_MATCHED'?'Statik çözüm ve temas eşleşti':c.staticResult?'Statik çözüm var, modal temas eşleşmedi':'Engellendi')+(c.reason?' · '+c.reason:''),summary);
    if(extended?.status==='CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES')el('p',extended.candidateCount+' koşullu 4.11/4.12 tek bileşen adayı · kesin aktarım kapalı.',summary);
    else el('p','Ek deprem birleşimi engellendi: '+(extended?.reason??'Koşullu yatay kapsam eksik'),summary);
   }else if(effects?.status!=='NOT_REQUESTED'&&effects?.status)el('p','Ek yük hesabı engellendi: '+effects.reason,summary);
   const part=d.massPartition;
   if(part?.status==='SOURCE_OWNER_PARTITION_DIAGNOSTIC'){
    el('h4','Kaynak eleman kütle dökümü',summary);
    el('p','Radye '+part.raftMassT.toFixed(3)+' t · üstyapı '+part.upperMassT.toFixed(3)+' t',summary);
    for(const row of part.rows)el('p',row.name+' · '+row.massT.toFixed(3)+' t · ağırlık '+row.weightKN.toFixed(3)+' kN',summary);
    for(const dir of part.directions)el('p',dir.axis+' · üstyapı elastik atalet CQC '+dir.upperCqcKN.toFixed(3)+' kN',summary);
    el('p','Sahip kata göre muhasebe; fiziksel kat kesmesi, diyafram kütlesi veya yönetmelik modal yeterliliği değildir.',summary);
   }else el('p','Kütle ayrımı doğrulanamadı: '+(part?.reason??'Kapsam eksik'),summary);
   const ph=d.physicalLevels;
   if(ph.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'){
    el('h4','Fiziksel kat seviyesi kütle envanteri',summary);
    el('p','Radye üstü geometrik taban: '+ph.baseZ.toFixed(3)+' m · üstyapının tabana ait payı '+ph.baseUpperMassT.toFixed(3)+' t',summary);
    for(const b of ph.rows.filter(v=>v.floor!==null))el('p',b.name+' · kot '+b.zM.toFixed(3)+' m · '+b.massT.toFixed(3)+' t · '+Object.entries(b.byClass).map(([c,m])=>({slab:'Döşeme',beam:'Kiriş',column:'Kolon',wall:'Perde'}[c]??c)+' '+m.toFixed(3)+' t').join(' · '),summary);
    for(const axis of ph.directions)el('p',axis.axis+' · kat-seviye kaynak-etki vektörü %'+(100*axis.aboveLevelCoverage.cumulativeRatio).toFixed(2),summary);
    el('p','Kütle ve mod yerinde; doğrusal düşey paylar muhasebe amaçlıdır. Yönetmelik bina tabanı veya kat kesmesi değildir.',summary);
   }else el('p','Fiziksel kat seviyesi envanteri engellendi: '+ph.reason,summary);
   el('h4','Modal kapsam taraması · tasarım onayı değildir',summary);
   const coverageText=row=>({BELOW_95:'%95 altında',OMITTED_3_PERCENT_UNRESOLVED:'atlanan %3 üstü mod dışlanamadı',DIAGNOSTIC_THRESHOLDS_REACHED:'sayısal tarama eşikleri sağlandı'})[row.status];
   for(const row of d.modalCoverage.whole)el('p',row.axis+' · brüt %'+(100*row.cumulativeRatio).toFixed(2)+' · atlanan tek mod üst sınırı %'+(100*row.omittedRatioUpper).toFixed(2)+' · '+coverageText(row),summary);
   for(const row of d.modalCoverage.upper??[])el('p',row.axis+' · üstyapı kaynak-etki vektörü %'+(100*row.cumulativeRatio).toFixed(2)+' · '+coverageText(row),summary);
   const scan=d.adaptiveModal;
   if(scan.status!=='NOT_REQUESTED'){
    el('h4','Otomatik mod sayısı taraması',summary);
    const labels={DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED:'Sayısal tarama eşikleri ve komşu mod aralığı sağlandı',MODE_LIMIT_REACHED:'Mod sınırı: sayısal kapsam yetersiz',MODE_LIMIT_OPEN_GROUP:'Mod sınırı: yakın mod grubu açık',MASS_SCOPE_BLOCKED:'Kütle kapsamı belirsiz',SOLVER_OR_REVIEW_BLOCKED:'Daha fazla mod çözümü engellendi',LOOKAHEAD_UNAVAILABLE:'Komşu mod denetimi yapılamadı'};
    el('p','Başlangıç '+scan.requestedStart+' · sınır '+scan.requestedMax+' · kullanılan '+scan.selectedCount+' · '+labels[scan.status],summary);
    for(const a of scan.attempts)el('p',a.retained+' mod + kontrol: '+(a.status==='BLOCKED'?a.reason:a.boundary?.closed?'Grup aralığı açık (kesim uygun)':a.boundary?'Yakın grup kesiliyor':'Kontrol modu yok')+(a.directions?' · '+a.directions.map(v=>v.axis+' kat-seviye %'+(v.aboveLevel?(100*v.aboveLevel.coverage.cumulativeRatio).toFixed(2):'—')).join(' / '):''),summary);
   }
   el('h4','Eksik mod elastik atalet sınırı · teorik',summary);
   for(const q of d.missingMode.directions)el('p',q.axis+' · brüt ≤ '+q.whole.absoluteOmittedInertiaUpperKN.toFixed(3)+' kN'+(q.aboveLevel?' · kat-seviye ≤ '+q.aboveLevel.absoluteOmittedInertiaUpperKN.toFixed(3)+' kN':''),summary);
   el('p','Bu sınır eleman kuvveti, CQC tasarım hatası veya kesin mod yeterliliği değildir.',summary);
   el('h4','Elastik kat kesiti ve göreli uç ötelemesi',summary);
   const story=d.storyResponse;
   if(story?.directions)for(const axis of story.directions)for(const v of axis.stories){
    el('p',axis.axis+' · '+v.name+' · '+(v.shear.status==='DISCRETE_SECTION_ELASTIC_DIAGNOSTIC'?'z='+v.shear.zM.toFixed(3)+' m kesit CQC '+v.shear.cqcKN.toFixed(3)+' kN':'Kesit engellendi: '+v.shear.reason)+' · '+(v.drift.status==='PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC'?'en büyük uç farkı '+(v.drift.maxDeltaM*1000).toFixed(3)+' mm · Δ/h %'+(100*v.drift.maxRatio).toFixed(3):'Uç farkı engellendi: '+v.drift.reason),summary);
   }else el('p','Kat cevabı engellendi: '+(story?.reason??'Kapsam eksik'),summary);
   el('p','Azaltılmamış elastik değerler; yönetmelik etkin göreli öteleme sınırı, tasarım kesmesi veya uygunluk kararı değildir.',summary);
   el('h4','İşaretli modal eleman iç kuvvetleri',summary);
   const actions=d.modalElementActions;
   if(actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC'){
    el('p',actions.elementCount+' kaynak eleman · '+actions.partCount+' ağ parçası · '+actions.modeCount+' mod',summary);
    const panel=el('section','',summary);panel.dataset.modalActionPanel='true';
    const selector=(label,key,parent=panel)=>{const l=el('label',label+' ',parent);l.style.display='block';const v=el('select','',l);v.dataset.modalInspect=key;v.setAttribute('aria-label',label);v.style.maxWidth='100%';return v};
    const owner=selector('Eleman','element'),part=selector('Ağ parçası','part'),axis=selector('Deprem doğrultusu','axis'),station=selector('İstasyon','station'),mode=selector('İşaretli mod','mode');
    const names={column:'Kolon',beam:'Kiriş',wall:'Perde',slab:'Döşeme',raft:'Radye'},parts=new Map(actions.parts.map(v=>[v.id,v]));
    const choices=(s,values)=>{s.replaceChildren();for(const [value,label] of values){const opt=el('option',label,s);opt.value=String(value)}};
    choices(owner,actions.elements.map(v=>[v.key,(names[v.cls]??v.cls)+' · '+v.key]));
    choices(axis,[['X','X'],['Y','Y']]);choices(mode,Array.from({length:actions.modeCount},(_,j)=>[j,j+1+'. mod']));
    const reducedParts=new Map((d.reduction?.elementActions?.parts??[]).map(v=>[v.id,v]));
    const box=el('div','',panel);box.style.overflowX='auto';box.dataset.modalActionValues='true';
    const combo=d.combinationCandidates,comboPanel=el('section','',panel);comboPanel.dataset.combinationPanel='true';
    el('h4','Statik + yatay deprem · eksik birleşim adayları',comboPanel);
    const comboRecords=new Map((combo?.records??[]).map(v=>[v.id,v]));
    const scaledCombo=d.scaledCombinationCandidates,scaledRecords=new Map((scaledCombo?.records??[]).map(v=>[v.id,v]));
    const extCombo=d.extendedEffectCandidates,extRecords=new Map((extCombo?.records??[]).map(v=>[v.id,v])),effectCases=d.additionalEffects?.cases??[];
    const eccCombo=d.eccentricEnvelope,eccRecords=new Map((eccCombo?.records??[]).map(v=>[v.id,v]));
    const effectStatic=new Map(effectCases.filter(v=>v.staticResult).map(v=>[v.id,{case:v,parts:new Map([...v.staticResult.frames,...v.staticResult.shells].map(f=>[f.id,f]))}]));
    let comboCase=null,comboComponent=null,comboValues=null,comboScale=null;
    if(combo?.cases){
     for(const c of combo.cases)el('p',c.label+' · '+(c.status==='MATCHED_PARTIAL_ELASTIC_CANDIDATES'?'Statik/temas eşleşti':'Engellendi: '+c.reason)+' · eksik etkiler: '+c.missingTerms.join(', '),comboPanel);
     el('p',extCombo?.status==='CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES'?'İlk elastik/ölçekli adaylar eksik; ek etkili 4.11/4.12 adayları ayrı seçilir. Birleşik temas ve kesin tasarım doğrulanmadı.':'S, H ve düşey deprem etkileri sıfır kabul edilmedi. Birleşik temas, normatif tasarım ölçeği ve eşzamanlı kuvvet vektörü doğrulanmadı.',comboPanel);
     comboCase=selector('Statik temel durum','comboCase',comboPanel);comboComponent=selector('Birleşim bileşeni','comboComponent',comboPanel);
     choices(comboCase,combo.cases.map(v=>[v.id,v.label]));
     const types=[['ELASTIC','Elastik aday']];
     if(scaledCombo?.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES')types.push(...scaledCombo.branches.map(v=>[v.id,'Koşullu azaltılmış + fiziksel β (γ='+v.gammaE+')']));
     if(effectStatic.size)types.push(['EFFECT_STATIC','4.11 / 4.12 · yalnız statik terimler']);
     if(extCombo?.status==='CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES')types.push(...extCombo.branches.map(v=>['EXT:'+v.id,'4.11 / 4.12 · ek etkiler + koşullu yatay (γ='+v.gammaE+')']));
     if(eccCombo?.status==='CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE')types.push(...eccCombo.branches.map(v=>['ECC:'+v.id,'±%5 kolon/perde koşullu zarf (γ='+v.gammaE+')']));
     if(types.length>1){comboScale=selector('Birleşim türü','comboScale',comboPanel);choices(comboScale,types);comboScale.onchange=refreshCombination}
     comboValues=el('div','',comboPanel);comboValues.dataset.combinationValues='true';comboValues.style.overflowX='auto';
     comboCase.onchange=comboComponent.onchange=refreshCombination;
    }else el('p','Birleşim adayları engellendi: '+(combo?.reason??'Kapsam eksik'),comboPanel);
    function refreshCombination(){
     if(!comboValues)return;
     comboValues.replaceChildren();
     const c=combo.cases.find(v=>v.id===comboCase.value),rec=comboRecords.get(part.value),s=rec?.stations[Number(station.value)],comp=s?.components.find(v=>v.key===comboComponent.value);
     let val=comp?.baselines.find(x=>x.caseId===c?.id);
     if(comboScale?.value==='EFFECT_STATIC'){
      const q=effectStatic.get(c?.id),f=parts.get(part.value),z=q?.parts.get(part.value),i=Number(station.value),j=f?.order.indexOf(comboComponent.value);
      if(!z||j<0){el('p','Ek statik durum yok.',comboValues);return}
      const v=f.kind==='frame'?(i===0?z.I:z.J)[j]:z.stations[i].values[j];
      el('p',q.case.equation+' · '+q.case.label+' · '+f.order[j]+' '+v.toFixed(4)+' '+f.units[j]+' · yatay deprem hariç',comboValues);
      return;
     }
     if(comboScale?.value.startsWith('ECC:')){
      const row=eccRecords.get(part.value)?.stations[Number(station.value)]?.components.find(v=>v.key===comboComponent.value)?.baselines.find(v=>v.caseId===c?.id),br=row?.branches.find(v=>v.branchId===comboScale.value.slice(4));
      if(!br){el('p','Rijit dışmerkezlik zarfı yalnız doğrulanmış kolon ve perde istasyonları; kiriş/döşeme için özgün esnek çözümü kullanın.',comboValues);return}
      val=componentCandidates(row.staticValue,br.EX,br.EY);
      el('p','Koşullu ±%5 zarfı · X: '+br.EXCase+' · Y: '+br.EYCase+' · eşzamanlı vektör veya tasarım sonucu değildir.',comboValues);
     }
     else if(comboScale&&comboScale.value!=='ELASTIC'){
      const ext=comboScale.value.startsWith('EXT:'),map=ext?extRecords:scaledRecords,key=ext?comboScale.value.slice(4):comboScale.value;
      const scaled=map.get(part.value)?.stations[Number(station.value)]?.components.find(v=>v.key===comboComponent.value)?.baselines.find(v=>v.caseId===c?.id),branch=scaled?.branches.find(v=>v.branchId===key);
      if(!branch){el('p','Koşullu ölçekli aday yok; radye veya doğrulanmamış durum.',comboValues);return}
      val=componentCandidates(scaled.staticValue,branch.EX,branch.EY);
      el('p',ext?'4.11/4.12 ek statik etkilerle koşullu yatay tek bileşen adayı; tasarım sonucu değildir.':'Koşullu azaltılmış ve fiziksel β ölçekli tek bileşen adayı; tasarım sonucu değildir.',comboValues);
     }
     if(!val){el('p','Bileşen adayı yok: '+(c?.reason??'Eşleşme eksik'),comboValues);return}
     const fmt=x=>Math.abs(x)<.0000001?'0':x.toFixed(4);
     el('p',comp.key+' · '+comp.unit+' · statik '+fmt(val.staticValue)+' · X CQC '+fmt(val.EX)+' · Y CQC '+fmt(val.EY),comboValues);
     const range=el('p','En küçük aday '+fmt(val.min)+' · en büyük aday '+fmt(val.max),comboValues);range.dataset.comboMin=String(val.min);range.dataset.comboMax=String(val.max);
     const tab=el('table','',comboValues);tab.style.cssText='width:100%;font-size:12px;text-align:right';
     const row=(cells,head=false)=>{const tr=el('tr','',tab);for(const txt of cells){const td=el(head?'th':'td',txt,tr);td.style.cssText='padding:4px;border-bottom:1px solid #cbd5e1;white-space:nowrap'}};
     row(['Ana yön','X katsayısı','Y katsayısı','Tek bileşen adayı'],true);
     for(const [i,q] of combo.horizontalCases.entries())row([q.main,String(q.cx),String(q.cy),fmt(val.values[i])]);
    }
    function refreshValues(){
     const f=parts.get(part.value),s=f?.stations[Number(station.value)],v=s?.directions.find(x=>x.axis===axis.value);
     box.replaceChildren();if(!v)return;
     el('p','Yerel eksen · '+s.at+' · ('+s.xyzM.map(x=>x.toFixed(3)).join(', ')+') m',box);
     const tab=el('table','',box);tab.style.cssText='width:100%;font-size:12px;text-align:right;border-collapse:collapse';
     const row=(cells,head=false)=>{const tr=el('tr','',tab);for(const txt of cells){const c=el(head?'th':'td',txt,tr);c.style.cssText='padding:4px;border-bottom:1px solid #cbd5e1;white-space:nowrap'}};
     const num=v=>Math.abs(v)<.0000001?'0':v.toFixed(4);
     const reduced=reducedParts.get(f.id)?.stations[Number(station.value)]?.directions.find(q=>q.axis===axis.value);
     row(['Bileşen','Birim','Mod '+(Number(mode.value)+1),'CQC','SRSS',...(reduced?['Azaltılmış CQC','Azaltılmış SRSS']:[])],true);
     for(let j=0;j<f.order.length;j++)row([f.order[j],f.units[j],num(v.vectors[Number(mode.value)][j]),num(v.cqc[j]),num(v.srss[j]),...(reduced?[num(reduced.cqc[j]),num(reduced.srss[j])]:[])]);
     const details=el('details','',box);el('summary','Yerel bileşen kovaryansı',details);
     const t=el('table','',details);t.style.cssText='font-size:11px;white-space:nowrap';
     const h=el('tr','',t);el('th','',h);for(const k of f.order)el('th',k,h);
     for(let i=0;i<f.order.length;i++){const tr=el('tr','',t);el('th',f.order[i],tr);for(const x of v.covariance[i])el('td',num(x),tr)}
     refreshCombination();
    }
    function refreshStations(){const f=parts.get(part.value);choices(station,f.stations.map((v,i)=>[i,String(v.at)]));if(comboComponent)choices(comboComponent,f.order.map((key,i)=>[key,key+' · '+f.units[i]]));refreshValues()}
    function refreshParts(){const group=actions.elements.find(v=>v.key===owner.value);choices(part,group.partIds.map(v=>[v,v]));refreshStations()}
    owner.onchange=refreshParts;part.onchange=refreshStations;station.onchange=axis.onchange=mode.onchange=refreshValues;refreshParts();
    el('p','CQC ve SRSS büyüklüklerdir; ayrı bileşenlerin eşzamanlı işaretli tasarım vektörü değildir. Birleşim aktarımı kapalı.',summary);
   }else el('p','Eleman modal kuvvetleri engellendi: '+(actions?.reason??'Kapsam eksik'),summary);
   const ex=d.eccentric;
   if(ex.status==='PARTIAL_RIGID_SLAB_ECCENTRIC_DIAGNOSTIC'){
    el('h4','Kısmi ±%5 dışmerkezlik · deneysel rijit döşeme',summary);
    el('p','Dışmerkezlik ayrı sabit '+ex.modeCount+' mod ile çözüldü.',summary);
    el('p','Kaydırılan '+ex.movedMassT.toFixed(3)+' t · yerinde kalan '+ex.unshiftedMassT.toFixed(3)+' t',summary);
    for(const f of ex.floorMass)el('p',f.name+' · '+f.slabKeys.length+' döşeme · '+f.bridges.length+' doğrulanmış bağlantı · ağ '+f.widthXM.toFixed(3)+' × '+f.widthYM.toFixed(3)+' m',summary);
    el('p','Üstyapı kaynak kütlesinin %'+(100*ex.massAudit.matchedUpperRatio).toFixed(2)+' bölümü doğrudan kinematik uyumlu; '+ex.massAudit.unassignedUpperT.toFixed(3)+' t üstyapı kütlesi kaydırılmadı.',summary);
    for(const c of ex.cases)el('p',c.id+' · T1 '+c.periodsS[0].toFixed(5)+' s · '+c.offsets.map(v=>'kat '+(v.floor+1)+': Δx '+v.dxM.toFixed(3)+' m / Δy '+v.dyM.toFixed(3)+' m').join(' · '),summary);
    el('p','Tam dışmerkezlik ve tasarım kapalı; yalnız doğrudan hareketi doğrulanmış kütle kaydırıldı.',summary);
   }else if(ex.status==='BLOCKED')el('p','Dışmerkezlik engellendi: '+ex.reason,summary);
   const es=d.eccentricStory,ms=d.modalSufficiency;
   if(es?.status==='CONDITIONAL_ECCENTRIC_STORY_ENVELOPE'){
    const section=el('section','',summary);section.dataset.eccentricStory='true';
    el('h4','Dışmerkezlik: kat kesiti ve etkin göreli öteleme (koşullu)',section);
    for(const a of es.directions)for(const s of a.stories)for(const b of s.branches)
     el('p',a.axis+' · '+s.name+' · γ '+b.gammaE+' · kesit '+b.shearCqcKN.toFixed(3)+' kN ('+b.shearCase+') · etkin uç farkı '+(b.maxEffectiveDeltaM*1000).toFixed(3)+' mm · δ/h %'+(100*b.maxEffectiveRatio).toFixed(3)+' ('+b.criticalCase+')',section);
    if(d.driftLimit?.status==='NOT_REQUESTED')el('p','DD-3 ve dolgu/cephe bağlantısı beyanı eksik; etkin öteleme sınırı değerlendirilmedi.',section);
    el('h4','A1/B2 · ayrı eşdeğer deprem yükü başlangıç taraması',section);
    for(const a of es.irregularityCases)for(const s of a.report.stories){
     const a1=s.a1,b2=s.b2,val=v=>finite(v)?v.toFixed(3):'—';
     el('p',a.id+' · '+s.name+' · A1 η '+val(a1.eta)+(a1.thresholdExceeded===true?' (eşik aşıldı)':'')+' · B2 η '+val(b2.eta)+(b2.thresholdExceeded===true?' (eşik aşıldı)':'')+(a.contactCompatible?'':' · temas değişimi olası'),section);
    }
    el('p','Koşullu geometrik uç taraması; B3, nihai dışmerkezlik büyütmesi, normatif düzensizlik ve hesap yöntemi seçimi onaylanmadı.',section);
   }else if(es?.status==='BLOCKED')el('p','Dışmerkezli kat denetimi engellendi: '+es.reason,summary);
   if(ms?.directions?.length){
    const section=el('section','',summary);section.dataset.modalSufficiency='true';el('h4','Fiziksel taban modal kapsamı · sekiz yön kaydı',section);
    for(const v of ms.directions)el('p',v.id+' · kapsam %'+(100*v.cumulativeRatio).toFixed(2)+' · atlanan tek mod ≤ %'+(100*v.omittedRatioUpper).toFixed(2)+' · '+(v.boundaryClosed?'komşu grup kapalı':'komşu grup açık/belirsiz'),section);
    el('p','Sayısal tarama '+(ms.allChecksReached?'eşikleri sağladı':'eksik veya yetersiz')+'; kesin yönetmelik yeterliliği ve tasarım kapalı.',section);
   }else if(ms?.status==='BLOCKED')el('p','Modal taban kapsamı engellendi: '+ms.reason,summary);
   const driftResult=d.driftLimit;
   if(driftResult?.status==='CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC'){
    const section=el('section','',summary);section.dataset.driftLimit='true';
    el('h4','DD-3 / DD-2 · etkin göreli öteleme sınırı (koşullu)',section);
    for(const a of driftResult.directions){
     el('p',a.axis+' · beyanlı Tp '+a.declaredDominantPeriodS.toFixed(4)+' s · λ '+a.lambda.toFixed(5)+' · tutulan taban modu Tp '+a.retainedCutDominant.periodS.toFixed(4)+' s (λ '+a.cutLambda.toFixed(5)+')'+(a.periodMatchesRetainedCut?'':' · periyotlar farklı; beyanı denetleyin'),section);
     for(const st of a.stories)for(const b of st.branches)
      el('p',a.axis+' · '+st.name+' · γ '+b.gammaE+' · λδ/h %'+(100*b.weightedRatio).toFixed(3)+' / %'+(100*b.limitRatio).toFixed(3)+' · kullanım %'+(100*b.utilization).toFixed(1)+' · '+(b.thresholdExceeded?'eşik aşıldı':'koşullu eşik aşılmadı')+' · tutulan taban modu ile kullanım %'+(100*b.cutUtilization).toFixed(1)+(b.cutThresholdExceeded?' (eşik aşıldı)':'')+' · '+b.criticalCase,section);
    }
    if(driftResult.warnings.some(v=>v.includes('EXCEEDS')))el('p','DD-3/DD-2 spektrum girdilerinin sıralamasını ve kaynağını yeniden denetleyin.',section);
    el('p',driftResult.exceededCount+' beyanlı Tp ile, '+driftResult.cutExceededCount+' tutulan taban modu ile koşullu sınır aşımı. Beyanlı hâkim periyot, mod kapsamı, bağlantı ve normatif bina modeli bağımsız onaylanmadı; kesin tasarım kapalı.',section);
   }else if(driftResult?.status==='BLOCKED'){
    const section=el('section','',summary);section.dataset.driftLimit='true';el('p','Etkin öteleme sınırı engellendi: '+driftResult.reason,section);
   }
   const so=d.secondOrder;
   if(so?.status==='CONDITIONAL_SECOND_ORDER_INDICATOR'){
    const section=el('section','',summary);section.dataset.secondOrder='true';
    el('h4','İkinci mertebe göstergesi · 4.35–4.37 (koşullu)',section);
    for(const a of so.directions)for(const br of a.branches){
     el('p',a.axis+' · γ '+br.gammaE+' · θmax '+br.thetaMax.toFixed(5)+' / '+a.limitTheta.toFixed(5)+' · βII '+br.betaII.toFixed(5)+' · '+(br.thresholdExceeded?'eşik aşıldı':'koşullu eşik aşılmadı')+' · '+br.criticalCase,section);
     for(const c of br.cases)for(const st of c.stories)el('p',c.id+' · '+st.name+' · WΣ '+st.cumulativeWeightKN.toFixed(2)+' kN · Δort '+(1000*st.avgReducedDeltaM).toFixed(3)+' mm · V '+st.scaledShearKN.toFixed(2)+' kN · θ '+st.theta.toFixed(5),section);
    }
    el('p','Betonarme Ch=0,5 koşullu; kat ağırlığı ve kolon/perde örnekleri doğrulanmış normatif bina modeli değildir. βII iç kuvvetlere uygulanmadı; stabilite ve kesin tasarım kapalı.',section);
   }else if(so?.status==='BLOCKED'){
    const section=el('section','',summary);section.dataset.secondOrder='true';el('p','İkinci mertebe göstergesi engellendi: '+so.reason,section);
   }
   const fe=d.fullEccentric,ee=d.eccentricEnvelope,amp=fe?.a1Amplification;
   const bs=el('section','',summary);bs.dataset.b3Geometry='true';showB3(d.b3,bs);
   if(amp){
    const section=el('section','',summary);section.dataset.a1Amplification='true';el('h4','A1 · büyütülmüş eşdeğer statik dışmerkezlik (4.7.4)',section);
    if(amp.status==='CONDITIONAL_AMPLIFIED_EQUIVALENT_STATIC_DIAGNOSTIC'){
     for(const r of amp.plan.rows)el('p',r.name+' · η '+r.eta.toFixed(3)+' ('+r.sourceCase+') · Dbi '+r.factor.toFixed(4)+' · eX/eY '+(100*r.amplifiedEccentricityXM).toFixed(2)+' / '+(100*r.amplifiedEccentricityYM).toFixed(2)+' cm · B2 '+(r.b2.eta===null?'komşu kat yok':r.b2.eta.toFixed(3)+' ('+r.b2.sourceCase+')'+(r.b2.thresholdExceeded?' (eşik aşıldı)':'')),section);
     for(const c of amp.cases)el('p',c.id+' · taban yükü '+c.V.toFixed(3)+' kN · '+(c.conditionalContactCompatible?'teğet temas uyumlu':'temas değişimi olası'),section);
     if(!amp.initialContactCompatible)el('p','Başlangıç yüklerinde temas değişimi olası; yalnız sabit teğet aritmetiği.',section);
     el('p','Dört büyütülmüş statik aday ayrı çözüldü; modal CQC değişmedi. Tam plan çevresi ve normatif yöntem/temas uygunluğu onaylanmadı.',section);
    }else el('p','A1 büyütme engellendi: '+amp.reason,section);
   }

   if(fe?.status==='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC'){
    el('h4','Tüm kat paylarıyla ±%5 ek dışmerkezlik',summary);
    el('p','Kaydırılan kat yatay kütlesi '+fe.levelMassT.toFixed(3)+' t · yerinde kalan taban/radye '+fe.remainingMassT.toFixed(3)+' t · düşey kütle korunur.',summary);
    for(const f of fe.floorMass)el('p',f.name+' · '+f.massT.toFixed(3)+' t · plan '+f.widthXM.toFixed(3)+' × '+f.widthYM.toFixed(3)+' m · Jz '+f.JzTM2.toFixed(3)+' t·m²',summary);
    for(const c of fe.caseSummaries)el('p',c.id+' · T1 '+c.periodsS[0].toFixed(5)+' s · '+c.offsets.map(v=>'kat '+(v.floor+1)+': Δx '+v.dxM.toFixed(3)+' m / Δy '+v.dyM.toFixed(3)+' m').join(' · '),summary);
    el('p',ee.status==='CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE'?'Kolon/perde zarfı istasyon inceleyicisinden seçilebilir; kiriş, döşeme ve radye dışarıda.':'Dışmerkezlik aday aktarımı engellendi: '+ee.reason,summary);
    el('p','Her alternatifin ayrı modal kapsamı ve β değeri JSON içinde; yeterlilik ve kesin tasarım kilitli.',summary);
   }else if(fe?.status==='BLOCKED')el('p','Tüm kat dışmerkezliği engellendi: '+fe.reason,summary);
   el('p','Bu değerler yönetmelik taban kesmesi veya eleman tasarım kuvveti değildir.',summary);
   summary.hidden=false;
  }
  // Capture field events even when programmatic updates do not bubble.
  const onInput=e=>{if(!e.target?.dataset?.modalInspect)invalidate()};root.addEventListener('input',onInput,true);root.addEventListener('change',onInput,true);cancel.onclick=()=>invalidate('Hesap iptal edildi.');
  run.onclick=()=>{invalidate('');let url=null;try{
   const input=getInput(),o=options(read()),req=request(input,o);
   url=URL.createObjectURL(dynamicProductWorkerSource);
   const worker=new Worker(url),fail=msg=>{if(job?.worker===worker)invalidate('RED: '+msg)};
   job={worker,url,req,timer:setTimeout(()=>fail('Dinamik hesap süre sınırı'),240000)};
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
  const timer=setInterval(()=>{if(!root.isConnected){dispose();return}if(job||last)try{need(matches(job?.req??last,current()),'Proje/girdi değişti')}catch(e){invalidate(e.message)}if(lastB3)try{need(matches(lastB3,b3Req(getInput())),'B3 proje/girdi değişti')}catch(e){lastB3=null;b3Summary.replaceChildren();b3Summary.hidden=true}},250);
  function dispose(){invalidate('');clearInterval(timer)}
  return {invalidate,dispose};
 }
 return {options,reductionOptions,effectOptions,snowMassModel,scaleCandidate,reducedResponse,physicalBaseScope,scaledCombinationCandidates,additionalEffectCases,extendedEffectCandidates,request,matches,spectrum,massPartition,physicalLevelMass,storyResponse,modalElementOperator,modalElementActions,combinationContactPattern,componentCandidates,combinationCandidates,adequacy,modalCoverage,cutoff,modalPrefix,omittedInertiaBound,missingModeDiagnostic,adaptiveScan,diaphragmTopology,rigidDiaphragmBasis,eccentricDiagnostic,fullEccentricDiagnostic,b3Preflight,solve,mount};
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
