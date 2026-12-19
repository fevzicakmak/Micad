// Conditional geometry preflight for TBDY 2018 4.4.3.1(a-d).
// Official annex p.41 (PDF page 62):
// https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=62
// A geometric line / contact candidate is not a measured clear span,
// verified restraint, an engineered load path, or vertical modal analysis.
const verticalRequirementDiagnostic=({locks={},req,geometry,classes,floors,footprintCm,b3,dts,declaredExclusion=false}={})=>{
 const identity={...Object.fromEntries(Object.keys(locks).map(k=>[k,false])),modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,
  designAllowed:false,normVerified:false,verticalSpecialModalVerified:false,normativeRequirementVerified:false,approximationAuthorized:false};
 const rule={regulation:'TBDY 2018',section:'4.4.3.1(a-d)',source:'https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=62',
  highDts:['1','1a','2','2a'],beamSpanHorizontalM:20,cantileverHorizontalM:5,localModal:{RoverI:1,D:1,spectrum:'2.3.5',method:'4.8.2'}};
 const scope='Beyan edilen DTS; özgün analitik geometri ve kesit izleri. Kiriş kaynak eksen izdüşümü net/hesap açıklığı değildir, geometrik temas mesnet veya ankastrelik değildir. Konsol döşemesi, birleşik açıklık, gerçek yük yolu, eğimli kolonların kaynak gösterimi ve normatif DTS bağımsız doğrulanmadı. Yerel düşey mod hesabı yok.';
 const high=rule.highDts.includes(dts),result=(status,reason,candidates=[],unresolved=[],records=[])=>({...identity,status,reason,rule,scope,dts:dts??null,dtsVerified:false,declaredExclusion:declaredExclusion===true,declaredExclusionConflict:declaredExclusion===true&&candidates.length>0,
  candidateCount:candidates.length,unresolvedCount:unresolved.length,candidates,unresolved,records,
  canApplyApproximation:status==='DECLARED_DTS_OUTSIDE_4_4_3_1',approximationBlocked:status!=='DECLARED_DTS_OUTSIDE_4_4_3_1',allSpecialElementsExcluded:false});
 const need=(ok,message)=>{if(!ok)throw Error(message)},eps=1e-5,finite=Number.isFinite,near=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=eps,
  point=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(finite),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),
  sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>a[0]*b[1]-a[1]*b[0],
  center=p=>p.reduce((s,v)=>s.map((a,j)=>a+v[j]/p.length),[0,0]),same=(a,b)=>point(a,b.length)&&a.every((v,i)=>near(v,b[i])),
  bounds=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];
 const permitted=['1','1a','2','2a','3','3a','4','4a'];
 try{
  need(Object.keys(locks).length>0&&Object.values(locks).every(v=>v===false)&&['modelHash','inputHash','optionHash'].every(k=>typeof req?.[k]==='string'&&req[k].trim()),'Kimlik/güvenlik kilitleri');
  if(dts==null)return result('NOT_REQUESTED','DTS beyanı yok; 4.4.3.1 kapsamı değerlendirilmedi.');
  need(permitted.includes(dts),'Geçerli DTS beyanı gerekli');
  if(!high)return result('DECLARED_DTS_OUTSIDE_4_4_3_1','Beyan edilen DTS 4.4.3.1 DTS kümesinin dışında; normatif sınıflandırma ve B3 koşulları onaylanmadı.');
  need(geometry?.status==='NOT_SOLVED'&&geometry.units?.coordinate==='cm'&&Array.isArray(geometry.elements)&&geometry.elements.length>0&&geometry.elements.length<=600&&Array.isArray(geometry.contacts)&&Array.isArray(geometry.issues)&&!geometry.issues.some(v=>v.severity==='blocker'),'Tam özgün analitik geometri gerekli');
  need(Array.isArray(geometry.nodes)&&Array.isArray(geometry.members)&&Array.isArray(floors)&&floors.length>0&&floors.every(f=>Array.isArray(f.e)&&finite(f.h)&&f.h>0)&&typeof footprintCm==='function'&&classes&&typeof classes==='object','Kaynak geometri/sınıf kapsamı');
  const sourceCount=floors.reduce((n,f)=>n+f.e.length,0),typeClasses={Kolon:'column',Kiriş:'beam',Perde:'wall',Döşeme:'slab',Temel:'raft'};
  need(sourceCount===geometry.elements.length&&new Set(geometry.elements.map(v=>v.key)).size===sourceCount&&new Set(geometry.elements.map(v=>v.floor+':'+v.sourceIndex)).size===sourceCount,'Kaynak eleman kapsamı/kimliği uyuşmuyor');
  const elems=new Map(),allKeys=new Set(geometry.elements.map(v=>v.key));
  for(const row of geometry.elements){
   const src=floors[row.floor]?.e[row.sourceIndex];need(src&&src.id===row.id&&src.type===row.type&&row.key===row.floor+':'+row.sourceIndex+':'+String(src.id??''),'Kaynak eleman kimliği farklı');
   if(row.type==='Parapet')continue;
   const cls=typeClasses[row.type];need(cls&&classes[row.key]===cls&&point(row.z,2)&&row.z[1]>row.z[0]+eps&&point(row.bounds,4),'Eleman kesit/sınıf/kot doğrulanamadı: '+row.key);
   let p=null;if(['beam','column'].includes(cls)){
    p=footprintCm(src,row);need(Array.isArray(p)&&p.length===4&&p.every(v=>point(v,2))&&same(bounds(p),row.bounds),'Özgün kiriş/kolon kesit izi uyuşmuyor: '+row.key);
    const area=p.reduce((s,v,j)=>s+cross(sub(v,p[0]),sub(p[(j+1)%p.length],p[0])),0)/2;need(Math.abs(area)>eps*eps&&p.every((v,j)=>dist(v,p[(j+1)%p.length])>eps),'Geçersiz kiriş/kolon kesit izi: '+row.key);
   }
   elems.set(row.key,{...row,cls,p});
  }
  need(Object.keys(classes).length===elems.size&&[...elems.keys()].every(k=>Object.hasOwn(classes,k)),'Etkin sınıf kapsamı');
  const ids=new Set(),contacts=new Map(),byElement=new Map();
  for(const c of geometry.contacts){
   need(allKeys.has(c.a)&&allKeys.has(c.b)&&c.a!==c.b&&typeof c.kind==='string'&&c.confirmed===false,'Geometrik temas kaydı');
   const id=[c.a,c.b].sort().join('|')+'|'+c.kind;need(!ids.has(id),'Tekrarlı temas kaydı');ids.add(id);
   for(const [a,b] of [[c.a,c.b],[c.b,c.a]]){const list=contacts.get(a)||[];list.push({kind:c.kind,other:b});contacts.set(a,list)}
  }
  const nodes=new Map();for(const n of geometry.nodes){need(typeof n.id==='string'&&!nodes.has(n.id)&&point(n.xyz,3),'Geometrik düğüm kimliği');nodes.set(n.id,n.xyz)}
  for(const m of geometry.members){need(elems.has(m.element)&&nodes.has(m.from)&&nodes.has(m.to)&&m.from!==m.to&&['beam-line','column-line'].includes(m.kind),'Analitik çubuk kaydı');const arr=byElement.get(m.element)||[];arr.push(m);byElement.set(m.element,arr)}
  const connectedAxis=(e,kind,a,b)=>{
   const parts=byElement.get(e.key)||[],v=sub(b,a),len=dist(a,b),d2=dot(v,v);need(len>eps&&parts.length>0&&parts.every(m=>m.kind===kind),'Özgün çubuk ekseni eksik: '+e.key);
   const param=p=>{const t=dot(sub(p,a),v)/d2;need(t>=-eps/len&&t<=1+eps/len&&dist(p,a.map((x,j)=>x+t*v[j]))<=eps,'Çubuk ekseni dışı düğüm: '+e.key);return t};
   const ints=parts.map(m=>[param(nodes.get(m.from)),param(nodes.get(m.to))].sort((x,y)=>x-y)).sort((x,y)=>x[0]-y[0]);
   need(Math.abs(ints[0][0])<=eps/len&&Math.abs(ints.at(-1)[1]-1)<=eps/len&&ints.every((q,i)=>q[1]-q[0]>eps/len&&(!i||Math.abs(q[0]-ints[i-1][1])<=eps/len)),'Eksik/örtüşen eksen parçalaması: '+e.key);
  };
  const candidates=[],unresolved=[],records=[],add=(arr,clause,e,kind,extra={})=>arr.push({clause,kind,element:e.key,name:e.name??e.key,floor:e.floor,...extra});
  const linked=(e,kind)=> (contacts.get(e.key)||[]).filter(c=>c.kind===kind).map(c=>elems.get(c.other)).filter(Boolean);
  const b3Matched=b3&&['modelHash','inputHash','optionHash'].every(k=>b3[k]===req[k])&&['CONDITIONAL_B3_GEOMETRY_DIAGNOSTIC','PARTIAL_OR_BLOCKED_B3_GEOMETRY'].includes(b3.status)&&Array.isArray(b3.records);
  const b3Rows=new Map(b3Matched?b3.records.map(v=>[v.element,v]):[]);
  for(const e of elems.values()){
   if(e.cls==='beam'){
    const a=mid(e.p[0],e.p[3]),b=mid(e.p[1],e.p[2]),len=dist(a,b),z=(e.z[0]+e.z[1])/2;
    connectedAxis(e,'beam-line',[...a,z],[...b,z]);
    const ends=e.endContactCandidates;need(Array.isArray(ends)&&ends.length===2&&ends.every(v=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(k=>elems.has(k))),'Kiriş uç-temas kapsamı: '+e.key);
    const vert=linked(e,'beam-vertical-contact'),beam=linked(e,'beam-beam-contact');need(vert.every(v=>['column','wall'].includes(v.cls))&&beam.every(v=>v.cls==='beam'),'Kiriş temas sınıfı: '+e.key);
    const everyEndLinked=ends.flat().every(k=>vert.some(v=>v.key===k)||beam.some(v=>v.key===k));need(everyEndLinked,'Uç ve temas tablosu uyuşmuyor: '+e.key);
    const endVert=ends.map(a=>a.filter(k=>vert.some(v=>v.key===k))),otherVert=vert.filter(v=>!endVert.flat().includes(v.key));
    const oneEnd=ends[0].length===0!== (ends[1].length===0);
    const uniqueRoot=oneEnd&&endVert.flat().length===1&&ends.flat().length===1&&otherVert.length===0&&beam.length===0;
    const twoEnds=ends.every(x=>x.length===1)&&endVert.every(x=>x.length===1)&&endVert[0][0]!==endVert[1][0]&&otherVert.length===0&&beam.length===0;
    const record={element:e.key,name:e.name??e.key,floor:e.floor,cls:e.cls,axisProjectedLengthM:len/100,endCandidates:ends,intermediateVerticalContacts:otherVert.map(v=>v.key),otherBeamContacts:beam.map(v=>v.key),rootGeometry:uniqueRoot?'ONE_VERTICAL_END_ONLY':twoEnds?'TWO_DISTINCT_VERTICAL_ENDS':'UNRESOLVED',mechanicalSupportVerified:false};
    records.push(record);
    if(len>=rule.beamSpanHorizontalM*100-eps)add(candidates,'a',e,'SOURCE_BEAM_AXIS_AT_LEAST_20M',{axisProjectedLengthM:len/100,reason:'Kaynak kiriş eksen uzunluğu eşik değerinde/üstünde; net açıklık ve ara mesnetler ayrıca doğrulanmalı.'});
    if(len>=rule.cantileverHorizontalM*100-eps&&uniqueRoot)add(candidates,'b',e,'CANTILEVER_LIKE_ONE_END_GEOMETRY_AT_LEAST_5M',{axisProjectedLengthM:len/100,rootKeys:endVert.flat(),reason:'Tek düşey uç temas geometrisi; ankastrelik ve gerçek konsol açıklığı doğrulanmadı.'});
    else if(len>=rule.cantileverHorizontalM*100-eps&&!twoEnds)add(unresolved,'b',e,'CANTILEVER_SUPPORT_SCOPE_UNRESOLVED',{axisProjectedLengthM:len/100,reason:'Konsol/mesnet topolojisi ayrıştırılamadı.'});
   }
   if(e.cls==='column'){
    const parts=byElement.get(e.key)||[],c=center(e.p);
    need(parts.length&&parts.every(m=>m.kind==='column-line'),'Kolon eksen kaydı eksik: '+e.key);
    const points=parts.flatMap(m=>[nodes.get(m.from),nodes.get(m.to)]),low=points.filter(v=>near(v[2],e.z[0])),highPoints=points.filter(v=>near(v[2],e.z[1]));
    need(low.length&&highPoints.length&&low.every(v=>dist(v,low[0])<=eps)&&highPoints.every(v=>dist(v,highPoints[0])<=eps),'Kolon alt/üst eksen kapsamı: '+e.key);
    need(dist(low[0].slice(0,2),c)<=eps,'Kolon taban izi/ekseni uyuşmuyor: '+e.key);
    connectedAxis(e,'column-line',low[0],highPoints[0]);
    const offset=dist(low[0].slice(0,2),highPoints[0].slice(0,2)),trans=linked(e,'transfer-candidate').filter(v=>v.cls==='beam'&&near(v.z[1],e.z[0])),direct=linked(e,'vertical-continuity').filter(v=>['column','wall'].includes(v.cls)&&near(v.z[1],e.z[0]));
    const br=b3Rows.get(e.key);
    records.push({element:e.key,name:e.name??e.key,floor:e.floor,cls:e.cls,columnHorizontalOffsetM:offset/100,beamTransferContacts:trans.map(v=>v.key),lowerVerticalContacts:direct.map(v=>v.key),b3Status:br?.status??null,mechanicalSupportVerified:false});
    if(offset>eps)add(candidates,'d',e,'INCLINED_COLUMN_AXIS_GEOMETRY',{columnHorizontalOffsetM:offset/100,verticalHeightM:(e.z[1]-e.z[0])/100,reason:'Analitik kolon alt ve üst eksenleri yatayda farklı.'});
    if(trans.length){
     if(br?.status==='B3_GEOMETRY_CANDIDATE'&&br.clauses?.some(v=>['a','b'].includes(v))||direct.length===0)add(candidates,'c',e,'COLUMN_ON_BEAM_TRANSFER_CONTACT',{beamKeys:trans.map(v=>v.key),reason:'Alt kiriş ile üst kolon geometrik aktarım adayı; yük aktarımı ve B3 izin durumu doğrulanmadı.'});
     else if(!br?.status?.startsWith('DIRECT_'))add(unresolved,'c',e,'BEAM_AND_VERTICAL_TRANSFER_AMBIGUOUS',{beamKeys:trans.map(v=>v.key),reason:'Kiriş ve alt düşey temas ilişkisi ayrıştırılamadı.'});
    }
   }
  }
  // The model does not prove member continuity, actual support fixity or
  // balcony/slab cantilevers; even a clean list cannot exclude these clauses.
  unresolved.push({clause:'a,b',kind:'SPAN_AND_RESTRAINT_NOT_PROVEN',element:null,reason:'Birleşik kiriş açıklıkları, gerçek mesnet/ankastre ve net açıklıklar doğrulanmadı.'});
  if([...elems.values()].some(e=>e.cls==='slab'))unresolved.push({clause:'b',kind:'SLAB_CANTILEVER_NOT_EVALUATED',element:null,reason:'Döşeme konsolları kaynak geometri/topoloji üzerinden doğrulanmadı.'});
  unresolved.push({clause:'c,d',kind:'COLUMN_LOAD_PATH_AND_SOURCE_GEOMETRY_NOT_PROVEN',element:null,reason:'Kirişe gerçek kolon yük aktarımı ve modelin eğimli kolon kapsamı bağımsız doğrulanmadı.'});
  return result(candidates.length?'SPECIAL_VERTICAL_MODAL_CANDIDATES':'SPECIAL_VERTICAL_SCOPE_UNRESOLVED',candidates.length?'4.4.3.1 geometrik adayları bulundu; yaklaşık düşey etkinin kapsamı engelli.':'Görülen kaynakta kesin aday bulunmadı; özel düşey modal kapsamın yokluğu doğrulanmadı.',candidates,unresolved,records);
 }catch(err){return result('BLOCKED',err.message)}
};
