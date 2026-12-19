// Source geometry screening only. TBDY 2018 Table 3.6 B3 + §3.6.2.4(a–d).
// AFAD official text (printed pp.19,22): 
// https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=40
// https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=43
// Original source polygons in cm, not FE projections or bounding-box overlap.
// Geometric contact does not establish a support, its fixity, load transfer,
// gusset detailing, or code compliance. No design or irregularity clearance.
const b3GeometryDiagnostic=({locks={},req,geometry,classes,floors,footprintCm})=>{
 const keys=Object.keys(locks),identity={...Object.fromEntries(keys.map(k=>[k,false])),modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,designAllowed:false,normVerified:false,adequacyConfirmed:false,normativeIrregularityVerified:false};
 const rule={regulation:'TBDY 2018',table:'3.6 B3',section:'3.6.2.4',sources:['https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=40','https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=43'],
  clauses:{a:'Konsol kiriş/guse üzerinde kolon: izin verilmez.',b:'İki uçtan mesnetli kiriş üzerinde kolon: 4.4.3 düşey deprem hesabı gerekir.',c:'Üst perde alttaki kolonlara oturuyorsa izin verilmez.',d:'Perde kendi düzleminde kiriş açıklık ortasına oturuyorsa izin verilmez.'}};
 const scope='Kaynak eleman kesit izleri, tam kat kotları ve doğrulanmış özgün geometrik temas adayları. Tekil alt eleman kesit içinde kalma, olası kolon/perde transferi ve kiriş uç geometrisi taraması. Guse detayları, gerçek mesnetler/rijitlik, yük yolu, birden çok parçalı alt kesit örtüsü ve normatif karar doğrulanmadı.';
 const eps=1e-5,need=(x,m)=>{if(!x)throw Error(m)},finite=Number.isFinite,eq=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=eps,
  dot=(a,b)=>a[0]*b[0]+a[1]*b[1],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dist=(a,b)=>Math.hypot(...sub(a,b)),
  mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),area=p=>p.reduce((s,v,i)=>s+cross(sub(v,p[0]),sub(p[(i+1)%p.length],p[0])),0)/2,
  same=(a,b)=>a.length===b.length&&a.every((v,i)=>eq(v,b[i])),
  bounds=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))],
  point=p=>Array.isArray(p)&&p.length===2&&p.every(finite),
  convex=(p)=>{
   need(Array.isArray(p)&&p.length>=3&&p.length<=128&&p.every(point)&&Math.abs(area(p))>eps*eps,'Geçersiz kaynak kesit izi');
   const q=p.map(v=>v.slice());if(area(q)<0)q.reverse();
   need(q.every((v,i)=>{const w=q[(i+1)%q.length],u=q[(i+2)%q.length];return dist(v,w)>eps&&cross(sub(w,v),sub(u,w))>=-eps*dist(v,w)}),'Yalnız dışbükey kaynak kesit izi doğrulanabilir');
   // Reject repeated/nonconsecutive knots and self-intersecting cycles.
   need(q.every((v,i)=>q.every((w,j)=>i===j||dist(v,w)>eps)),'Tekrarlı kesit noktası');
   need(q.every((v,i)=>q.every(w=>cross(sub(q[(i+1)%q.length],v),sub(w,v))>=-eps*dist(v,q[(i+1)%q.length]))),'Dışbükey/sıralı kesit sınırı gerekli');
   return q;
  },
  contains=(p,v)=>p.every((a,i)=>cross(sub(p[(i+1)%p.length],a),sub(v,a))>=-eps*dist(p[(i+1)%p.length],a)),
  // Sutherland-Hodgman clipping of an original convex plan footprint.
  overlapArea=(a,b)=>{
   let q=a;for(let i=0;i<b.length;i++){const c=b[i],d=b[(i+1)%b.length],edge=sub(d,c),signed=v=>cross(edge,sub(v,c));let out=[];
    for(let j=0;j<q.length;j++){const v=q[j],w=q[(j+1)%q.length],x=signed(v),y=signed(w);if(x>=0)out.push(v);if((x>0&&y<0)||(x<0&&y>0)){const t=x/(x-y);out.push(v.map((z,k)=>z+t*(w[k]-z)))}}
    q=out;if(q.length<3)return 0;
   }return Math.abs(area(q));
  },
  overlap=(a,b)=>overlapArea(a,b)>eps*eps,
  fully=(a,b)=>a.every(v=>contains(b,v)),
  positiveZ=(a,b)=>Math.min(a[1],b[1])-Math.max(a[0],b[0])>eps,
  lineParam=(p,[a,b])=>dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a)),
  lineDist=(p,[a,b])=>Math.abs(cross(sub(b,a),sub(p,a)))/dist(a,b),
  center=p=>p.reduce((a,v)=>a.map((z,k)=>z+v[k]/p.length),[0,0]),
  onLine=(p,line)=>lineDist(p,line)<=eps&&lineParam(p,line)>=-eps/dist(...line)&&lineParam(p,line)<=1+eps/dist(...line),
  planLine=p=>[mid(p[0],p[3]),mid(p[1],p[2])],
  empty=(status,reason)=>({...identity,status,reason,rule,scope,complete:false,stories:[],records:[],candidateCount:null,unresolvedCount:null,continuousCount:null});
 try{
  need(keys.length>0&&keys.every(k=>locks[k]===false)&&req&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k].trim()),'Kimlik/güvenlik kilidi');
  need(geometry?.status==='NOT_SOLVED'&&geometry.units?.coordinate==='cm'&&Array.isArray(geometry.elements)&&geometry.elements.length>0&&geometry.elements.length<=600&&Array.isArray(geometry.contacts)&&Array.isArray(geometry.issues)&&!geometry.issues.some(v=>v.severity==='blocker'),'Tam özgün analitik geometri gerekli');
  need(Array.isArray(floors)&&floors.length>0&&floors[0].ground===true&&floors.slice(1).every(f=>f.ground!==true)&&floors.every(f=>finite(f.h)&&f.h>0&&Array.isArray(f.e)),'Bodrumsuz tam kat kaynak kapsamı gerekli');
  need(typeof footprintCm==='function'&&classes&&typeof classes==='object','Kaynak kesit izi/sınıf eşleşmesi gerekli');
  const classByType={Kolon:'column',Perde:'wall',Kiriş:'beam',Döşeme:'slab',Temel:'raft'};
  const sourceCount=floors.reduce((n,f)=>n+f.e.length,0);
  need(sourceCount===geometry.elements.length&&new Set(geometry.elements.map(v=>v.key)).size===sourceCount&&new Set(geometry.elements.map(v=>v.floor+':'+v.sourceIndex)).size===sourceCount,'Kaynak eleman kapsamı/kimliği farklı');
  const rows=geometry.elements.map(o=>{
   const src=floors[o.floor]?.e[o.sourceIndex];need(src&&src.id===o.id&&src.type===o.type&&o.key===o.floor+':'+o.sourceIndex+':'+String(src.id??''),'Kaynak eleman kimliği farklı');
   if(o.type==='Parapet')return null;
   const cls=classByType[o.type];need(cls&&classes[o.key]===cls,'Desteklenmeyen/muğlak etkin sınıf: '+o.key);
   need(Array.isArray(o.z)&&o.z.length===2&&o.z.every(finite)&&o.z[1]>o.z[0]+eps&&Array.isArray(o.bounds)&&o.bounds.length===4&&o.bounds.every(finite),'Kaynak eleman kotu/plan sınırı');
   // Slabs only serve as a transfer-contact clue; their exact clear polygon
   // is already in the analytical contact table, not the source slab reference.
   if(cls==='slab')return {...o,cls,p:null,line:null};
   const original=footprintCm(src,o),p=convex(original);need(same(bounds(p),o.bounds),'Kaynak kesit izi ile analitik sınır uyuşmuyor: '+o.key);
   if(['column','wall','beam'].includes(cls))need(original.length===4,'Yalnız dört köşeli kaynak düşey eleman/kiriş kesiti');
   const line=['wall','beam'].includes(cls)?planLine(original):null;
   if(line)need(dist(...line)>eps,'Sıfır kaynak eksen uzunluğu');
   return {...o,cls,p,line};
  }).filter(Boolean);
  need(Object.keys(classes).length===rows.length&&rows.every(v=>Object.hasOwn(classes,v.key)),'Sınıf kapsamı eksik');
  const byKey=new Map(rows.map(r=>[r.key,r])),allKeys=new Set(geometry.elements.map(v=>v.key)),ct=new Map();
  for(const c of geometry.contacts){
   need(c&&allKeys.has(c.a)&&allKeys.has(c.b)&&c.a!==c.b&&typeof c.kind==='string'&&c.confirmed===false,'Analitik geometrik temas kaydı geçersiz');
   const id=[c.a,c.b].sort().join('|')+'|'+c.kind;need(!ct.has(id),'Tekrarlı analitik temas');ct.set(id,c);
  }
  const contacts=(a,b,kind)=>ct.has([a.key,b.key].sort().join('|')+'|'+kind);
  const allContacts=(a,kind)=>geometry.contacts.filter(c=>c.kind===kind&&(c.a===a.key||c.b===a.key)).map(c=>byKey.get(c.a===a.key?c.b:c.a)).filter(Boolean);
  const verts=rows.filter(v=>['column','wall'].includes(v.cls)),rafts=rows.filter(v=>v.cls==='raft'),beams=rows.filter(v=>v.cls==='beam');
  need(verts.length>0&&rafts.length>0&&rafts.every(v=>v.floor===0&&eq(v.z[1],rafts[0].z[1])),'Tek bodrumsuz temel üst kotu gerekli');
  const levels=[rafts[0].z[1]];for(const f of floors)levels.push(levels.at(-1)+f.h);
  need(beams.every(b=>eq(b.z[1],levels[b.floor+1])&&b.z[0]>=levels[b.floor]-eps)&&verts.every(v=>eq(v.z[0],levels[v.floor])),'Kat/kiriş üst veya düşey eleman taban kotu farklı');
  // Cross-check the source beam/wall plan axis against the analytical
  // line/plane before using geometric end/midspan evidence.
  const nodes=new Map(geometry.nodes?.map(n=>[n.id,n.xyz])??[]);
  for(const b of beams){
   const parts=geometry.members?.filter(m=>m.element===b.key&&m.kind==='beam-line')??[];
   const points=parts.flatMap(m=>[nodes.get(m.from),nodes.get(m.to)]);
   need(points.length>=2&&points.every(v=>Array.isArray(v)&&v.length===3&&v.every(finite)&&eq(v[2],(b.z[0]+b.z[1])/2)&&onLine(v.slice(0,2),b.line))&&b.line.every(v=>points.some(w=>dist(v,w.slice(0,2))<=eps)),'Kiriş kaynak eksen/ağ kaydı farklı: '+b.key);
  }
  for(const w of verts.filter(v=>v.cls==='wall')){
   const s=geometry.surfaces?.filter(s=>s.element===w.key&&s.kind==='wall-midplane')??[];
   need(s.length===1&&s[0].ring?.length===4&&s[0].ring.every(v=>Array.isArray(v)&&v.length===3&&v.every(finite)&&onLine(v.slice(0,2),w.line))&&w.line.every(v=>s[0].ring.some(q=>dist(q.slice(0,2),v)<=eps))&&eq(s[0].ring[0][2],w.z[0])&&eq(s[0].ring[2][2],w.z[1]),'Perde kaynak eksen/kot kaydı farklı: '+w.key);
  }
  const evidence=(a,b)=>({element:b.key,type:b.cls,overlapAreaCm2:overlapArea(a.p,b.p),upperFootprintContained:fully(a.p,b.p)});
  const beamEnds=b=>{
   // Contact with underlying vertical geometry, not proof of mechanical
   // beam support. Any other/intermediate support candidate blocks a
   // unique cantilever inference, even if an endpoint has contact.
   const actual=verts.filter(v=>v.floor===b.floor&&eq(v.z[1],b.z[1])&&positiveZ(v.z,b.z)&&contacts(b,v,'beam-vertical-contact'));
   const possible=verts.filter(v=>v.floor===b.floor&&eq(v.z[1],b.z[1])&&positiveZ(v.z,b.z)&&(overlap(b.p,v.p)||b.line.some(p=>contains(v.p,p))));
   need(possible.every(v=>actual.includes(v)),'Kiriş-alt düşey temas kapsamı uyuşmuyor');
   const endpoints=b.line.map((p,j)=>actual.filter(v=>contains(v.p,p)&&b.endContactCandidates?.[j]?.includes(v.key)));
   const endKeys=endpoints.map(v=>v.map(x=>x.key)),intermediate=actual.filter(v=>!endpoints.some(a=>a.includes(v))).map(v=>v.key);
   const beamContacts=allContacts(b,'beam-beam-contact').map(x=>x.key);
   const nonEndpoint=Array.isArray(b.endContactCandidates)&&b.endContactCandidates.length===2&&b.endContactCandidates.every(v=>Array.isArray(v))?
    b.endContactCandidates.flat().filter(k=>!endKeys.flat().includes(k)):[null];
   const kind=endpoints.every(a=>a.length===1)&&endpoints[0][0]!==endpoints[1][0]&&intermediate.length===0&&nonEndpoint.length===0?
    'TWO_DISTINCT_VERTICAL_END_CONTACTS':
    endpoints.filter(a=>a.length===1).length===1&&endpoints.filter(a=>a.length===0).length===1&&intermediate.length===0&&beamContacts.length===0&&nonEndpoint.length===0?
    'ONE_VERTICAL_END_CONTACT_NO_OTHER_BEAM_CONTACT':'UNRESOLVED_END_CONTACTS';
   return {kind,endKeys,intermediate,beamContacts,nonEndpoint};
  };
  const records=verts.map(v=>{
   const base={floor:v.floor,floorName:floors[v.floor].name,element:v.key,name:v.name,type:v.cls,zM:v.z.map(z=>z/100),footprintCm2:Math.abs(area(v.p)),status:'BLOCKED',clause:null,clauses:[],lowerVertical:[],beamCandidates:[],slabCandidates:[],supportProven:false,b3NormativeVerified:false};
   const blocked=(reason,extra={})=>({...base,...extra,reason});
   if(!eq(v.z[1],levels[v.floor+1]))return blocked('Düşey eleman tam kat yüksekliğinde değil');
   if(v.floor===0){
    const hits=rafts.filter(q=>eq(q.z[1],v.z[0])&&overlap(v.p,q.p));
    if(hits.length===1&&fully(v.p,hits[0].p)&&contacts(v,hits[0],'foundation-contact'))return {...base,status:'FOUNDATION_FOOTPRINT_GEOMETRY',lowerVertical:hits.map(q=>evidence(v,q)),reason:'Tam temel kesit izi içinde geometrik temas; mesnet onayı yok.'};
    return blocked('Temel alt/üst kotu veya tam kesit izi tekil olarak doğrulanmadı',{lowerVertical:hits.map(q=>evidence(v,q))});
   }
   const lower=verts.filter(q=>q.floor===v.floor-1&&eq(q.z[1],v.z[0])&&overlap(v.p,q.p));
   const bt=beams.filter(q=>q.floor===v.floor-1&&eq(q.z[1],v.z[0])&&overlap(v.p,q.p));
   const linked=allContacts(v,'vertical-continuity').filter(q=>eq(q.z[1],v.z[0])),linkedBeam=allContacts(v,'transfer-candidate').filter(q=>q.cls==='beam'&&eq(q.z[1],v.z[0]));
   const slabCandidates=allContacts(v,'transfer-candidate').filter(q=>q.cls==='slab'&&eq(q.z[1],v.z[0])).map(q=>q.key);
   const le=lower.map(q=>evidence(v,q)),be=bt.map(q=>({...evidence(v,q),axisCm:q.line}));
   const partial={lowerVertical:le,beamCandidates:be,slabCandidates};
   if(lower.some(q=>!contacts(v,q,'vertical-continuity'))||linked.some(q=>!lower.includes(q))||bt.some(q=>!contacts(v,q,'transfer-candidate'))||linkedBeam.some(q=>!bt.includes(q)))return blocked('Kaynak poligon ve analitik temas kapsamı uyuşmuyor',partial);
   const fullSame=lower.filter(q=>q.cls===v.cls&&fully(v.p,q.p)),fullOther=lower.filter(q=>q.cls!==v.cls&&fully(v.p,q.p));
   if(fullSame.length===1){
    const q=fullSame[0],aligned=v.cls==='column'?dist(center(v.p),center(q.p))<=eps:v.line.every(p=>onLine(p,q.line));
    return {...base,...partial,status:aligned?'DIRECT_ALIGNED_VERTICAL_GEOMETRY':'DIRECT_CONTAINED_OFFSET_GEOMETRY',directLower:q.key,reason:aligned?'Alt aynı tür düşey kesit içinde ve eksen uyumlu; yük aktarımı doğrulanmadı.':'Kesit altında aynı tür eleman tam örtü sağlıyor ancak eksen farkı var; geçiş/eksantrisite doğrulanmadı.'};
   }
   if(fullSame.length>1)return blocked('Birden fazla alt aynı tür tam kesit örtüsü; yük yolu belirsiz',partial);
   if(v.cls==='column'&&fullOther.length===1&&lower.every(q=>q.cls==='wall'))return {...base,...partial,status:'DIRECT_COLUMN_ON_WALL_GEOMETRY',directLower:fullOther[0].key,reason:'Kolon alt perde kesit izi içinde; geçiş ve yerel dayanım doğrulanmadı.'};
   if(v.cls==='column'&&lower.length)return blocked('Alt düşey kesitin yalnız kısmi/çoklu örtüsü; aktarım koşulu belirsiz',partial);
   if(v.cls==='wall'&&lower.some(q=>q.cls==='wall'))return blocked('Alt perde kesitinin yalnız kısmi örtüsü; aktarım koşulu belirsiz',partial);
   const clauses=[],candidateDetails=[];
   if(v.cls==='wall'&&lower.length&&lower.every(q=>q.cls==='column')){
    clauses.push('c');candidateDetails.push({clause:'c',kind:'WALL_ON_COLUMN_CONTACT_GEOMETRY',lowerKeys:lower.map(q=>q.key),requirement:rule.clauses.c});
   }
   if(v.cls==='wall'){
    for(const q of bt){
     // Wall support in its own plane, with a positive overlapping interval
     // strictly inside the beam axis. Skew or merely crossing wall/beam
     // footprints are not evidence for §3.6.2.4(d).
     const len=dist(...q.line),ts=v.line.map(p=>lineParam(p,q.line)),lo=Math.max(0,Math.min(...ts)),hi=Math.min(1,Math.max(...ts));
     if(v.line.every(p=>lineDist(p,q.line)<=eps)&&((hi-lo)*len>eps)&&hi>eps/len&&lo<1-eps/len){
      if(!clauses.includes('d'))clauses.push('d');candidateDetails.push({clause:'d',kind:'WALL_ON_COPLANAR_BEAM_SPAN_GEOMETRY',beam:q.key,overlapFraction:hi-lo,requirement:rule.clauses.d});
     }
    }
   }else if(bt.length===1){
    const b=bt[0],axisPt=center(v.p),t=lineParam(axisPt,b.line);
    if(onLine(axisPt,b.line)){
     const endAudit=beamEnds(b);partial.beamCandidates=[{...be[0],columnAxisFraction:t,endAudit}];
     if(endAudit.kind==='TWO_DISTINCT_VERTICAL_END_CONTACTS'&&t>eps/dist(...b.line)&&t<1-eps/dist(...b.line)){
      clauses.push('b');candidateDetails.push({clause:'b',kind:'COLUMN_ON_TWO_END_CONTACT_BEAM_GEOMETRY',beam:b.key,requirement:rule.clauses.b});
     }else if(endAudit.kind==='ONE_VERTICAL_END_CONTACT_NO_OTHER_BEAM_CONTACT'){
      const root=endAudit.endKeys[0].length?0:1,rootPoint=b.line[root];
      // No direct accompanying lower vertical overlap; isolated geometry
      // looks cantilever-like. Fixity/gusset/other slab paths remain unknown.
      if(dist(axisPt,rootPoint)>eps){clauses.push('a');candidateDetails.push({clause:'a',kind:'COLUMN_ON_ONE_END_CONTACT_BEAM_GEOMETRY',beam:b.key,requirement:rule.clauses.a});}
     }
    }
   }
   if(clauses.length)return {...base,...partial,status:'B3_GEOMETRY_CANDIDATE',clause:clauses[0],clauses,candidateDetails,reason:'Özgün geometrik transfer temas adayı. Mesnet, yük yolu ve normatif B3 kararı doğrulanmadı.'};
   return blocked(bt.length?'Kiriş teması var ancak iki uç/konsol/perde düzlemi koşulu ayrıştırılamadı':slabCandidates.length?'Yalnız döşeme transfer teması; B3 türü/mesnet belirsiz':'Alt düşey eleman veya doğrulanabilir kiriş teması bulunamadı',partial);
  });
  const stories=floors.map((f,i)=>({floor:i,name:f.name,records:records.filter(r=>r.floor===i)}));
  need(stories.every(s=>s.records.length>0),'Boş düşey taşıyıcı kat kapsamı');
  const candidateCount=records.filter(r=>r.status==='B3_GEOMETRY_CANDIDATE').length,unresolvedCount=records.filter(r=>r.status==='BLOCKED').length,
   foundationCount=records.filter(r=>r.status==='FOUNDATION_FOOTPRINT_GEOMETRY').length,continuousCount=records.filter(r=>r.status.startsWith('DIRECT_')).length,
   clauseCounts=Object.fromEntries(['a','b','c','d'].map(c=>[c,records.filter(r=>r.clauses.includes(c)).length]));
  return {...identity,status:unresolvedCount?'PARTIAL_OR_BLOCKED_B3_GEOMETRY':'CONDITIONAL_B3_GEOMETRY_DIAGNOSTIC',reason:unresolvedCount?'Bir veya daha fazla düşey eleman geometrisi/aktarımı ayrıştırılamadı':null,rule,scope,complete:unresolvedCount===0,
   stories,records,candidateCount,unresolvedCount,foundationCount,continuousCount,clauseCounts,checkedCount:records.length,geometricB3CandidateFound:candidateCount>0};
 }catch(err){return empty('BLOCKED',err.message)}
};
