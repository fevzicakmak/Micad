// Conditional scalar envelope over six separately solved rigid diaphragm
// excitation cases and the original flexible unshifted model.
// CQC signs are NOT simultaneous; cross-direction combinations are a
// Cartesian candidate set, not a reconstructed force vector.
const eccentricComponentEnvelope=({locks,req,physicalBase,scaled,extended,cases,actions,componentCandidates,matches})=>{
 const need=(x,m)=>{if(!x)throw Error(m)},finite=Number.isFinite;
 const close=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const nonnegative=v=>finite(v)&&v>=0;
 const lockKeys=Object.keys(locks),safe=v=>v&&matches(v,req)&&lockKeys.every(k=>v[k]===false);
 const index=(rows,label)=>{
  need(Array.isArray(rows)&&rows.every(v=>v&&typeof v.id==='string'&&v.id.length>0),label+' kimliği');
  const map=new Map(rows.map(v=>[v.id,v]));need(map.size===rows.length,label+' yinelenen kimlik');return map;
 };
 const wanted=new Map([['EX0','X'],['EX+','X'],['EX-','X'],['EY0','Y'],['EY+','Y'],['EY-','Y']]);
 need(lockKeys.length&&lockKeys.every(k=>locks[k]===false)&&['modelHash','inputHash','optionHash'].every(k=>typeof req?.[k]==='string'&&req[k].length),'Dışmerkezlik seçenek kimliği/kilitleri');
 const identity={...locks,modelHash:req.modelHash,inputHash:req.inputHash,optionHash:req.optionHash};
 const checkHash=(v,ref)=>typeof v==='string'&&v.length>0&&v===ref;
 need([physicalBase,scaled,actions].every(safe)&&physicalBase.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&scaled.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES'&&actions.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC'&&scaled.scaleApplied===true&&actions.scaleApplied===false&&scaled.combinedContactVerified===false&&scaled.simultaneousVector===false&&checkHash(scaled.contactHash,actions.contactHash)&&checkHash(scaled.geometryHash,scaled.geometryHash),'Dışmerkezlik kaynak/temas/ön koşulu');
 const caseMap=index(cases,'Rijit yön durumu');
 need(caseMap.size===wanted.size&&[...wanted].every(([id,axis])=>{
  const v=caseMap.get(id);return safe(v)&&v.axis===axis&&checkHash(v.contactHash,actions.contactHash)&&checkHash(v.geometryHash,scaled.geometryHash);
 }),'Altı rijit yön durumunun kimliği, teması ve ağı eşleşmeli');
 const branches=scaled.branches;
 need(Array.isArray(branches)&&branches.length>0&&branches.length<=2&&new Set(branches.map(v=>v.id)).size===branches.length&&new Set(branches.map(v=>v.gammaE)).size===branches.length&&branches.every(v=>[.8,.9].includes(v.gammaE)&&v.id==='gamma-'+v.gammaE&&finite(v.betaX)&&v.betaX>=1&&finite(v.betaY)&&v.betaY>=1),'Fiziksel taban ortak gamma koşulu');
 need(Array.isArray(physicalBase.directions)&&physicalBase.directions.length===2&&physicalBase.directions.every((v,k)=>v.axis===['X','Y'][k]),'Fiziksel taban yönleri');
 const scaleMap=(scale,axis)=>{
  need(scale&&(!scale.axis||scale.axis===axis)&&[scale.massT,scale.modalKN,scale.equivalentKN].every(v=>finite(v)&&v>0)&&Array.isArray(scale.candidates)&&scale.candidates.length===branches.length,'Rijit modal taban ölçeği kapsamı');
  const got=new Map(scale.candidates.map(v=>[v.gammaE,v]));
  need(got.size===branches.length&&branches.every(b=>{
   const v=got.get(b.gammaE);return v&&finite(v.beta)&&v.beta>=1&&close(v.beta,Math.max(1,v.gammaE*scale.equivalentKN/scale.modalKN))&&close(v.scaledModalKN,v.beta*scale.modalKN);
  }),'Rijit modların kendi taban ölçeği aritmetiği');return got;
 };
 for(const [k,d] of physicalBase.directions.entries()){
  const map=scaleMap(d.scale,d.axis);
  need(close(d.scale.massT,physicalBase.massT)&&close(d.scale.modalKN,d.modalKN)&&branches.every(b=>close(map.get(b.gammaE).beta,k===0?b.betaX:b.betaY)),'Kaydırılmamış fiziksel taban ölçeği');
 }
 const betas=new Map([...caseMap].map(([id,c])=>[id,scaleMap(c.scale,c.axis)]));
 const orig=index(actions.parts,'Modal fiziksel parça');
 const upper=new Set(physicalBase.upperPartIds);
 need(upper.size===physicalBase.upperPartIds.length&&upper.size>0&&[...upper].every(id=>orig.has(id))&&[...orig.values()].every(v=>upper.has(v.id)?['column','wall','slab','beam'].includes(v.cls):v.cls==='raft'),'Üstyapı parça kapsamı');
 const target=[...orig.values()].filter(v=>upper.has(v.id)&&['column','wall'].includes(v.cls));
 need(target.length>0,'Dışmerkezlik kolon/perde kapsamı yok');
 const targetIds=new Set(target.map(v=>v.id)),sameMeta=(a,b)=>b&&a.id===b.id&&a.element===b.element&&a.cls===b.cls;
 const checkStation=(a,s,i)=>s&&s.at===a.stations[i]?.at;
 const caseParts=new Map([...caseMap].map(([id,v])=>{
  const map=index(v.parts,'Rijit '+id+' parça');
  need(map.size===target.length&&[...map.keys()].every(k=>targetIds.has(k)),'Rijit kolon/perde parça kapsamı');
  for(const a of target){
   const p=map.get(a.id);
   need(sameMeta(a,p)&&Array.isArray(p.stations)&&p.stations.length===a.stations.length&&p.stations.every((s,i)=>checkStation(a,s,i)&&Array.isArray(s.cqc)&&s.cqc.length===a.order.length&&s.cqc.every(nonnegative)),'Rijit kolon/perde istasyon/bileşen uyuşmazlığı');
  }
  return [id,map];
 }));
 // The old candidate sets are already tied to exact static contacts. Do
 // not substitute partial G/Q terms for a requested but blocked S/H/EZ.
 const ext=extended?.status==='CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES';
 need(ext||extended?.status==='NOT_REQUESTED','İstenen 4.11/4.12 statik etkiler doğrulanmadı');
 if(ext)need(safe(extended)&&extended.scaleApplied===true&&extended.combinedContactVerified===false&&extended.simultaneousVector===false&&checkHash(extended.contactHash,scaled.contactHash)&&checkHash(extended.geometryHash,scaled.geometryHash)&&Array.isArray(extended.branches)&&extended.branches.length===branches.length&&extended.branches.every((v,i)=>v.id===branches[i].id&&v.gammaE===branches[i].gammaE&&close(v.betaX,branches[i].betaX)&&close(v.betaY,branches[i].betaY)),'Ek statik/beta kimliği');
 const baselineSets=[scaled,...(ext?[extended]:[])],maps=new Map(),accepted=new Map();
 for(const set of baselineSets){
  const byId=index(set.records,'Statik/ölçekli üstyapı');
  need(byId.size===upper.size&&[...byId.keys()].every(id=>upper.has(id)),'Statik/ölçekli üstyapı parça kapsamı');
  const caseIndex=index(set.cases,'Statik durum');
  need(caseIndex.size===2&&caseIndex.has('GQ')&&caseIndex.has('G09'),'G+Q/0,9G statik kapsamı');
  const ok=new Set([...caseIndex].filter(([id,c])=>c.status===(set===scaled?'MATCHED_PARTIAL_ELASTIC_CANDIDATES':'STATIC_EFFECTS_CONTACT_MATCHED')).map(([id,c])=>{
   need(checkHash(c.contactHash,scaled.contactHash),'Statik durum temas kimliği');
   if(set!==scaled)need(c.equation===(id==='GQ'?'4.11':'4.12'),'Ek statik denklem kimliği');
   return id;
  }));
  need(ok.size>0,'Eşleşen statik durum yok');
  maps.set(set,byId);accepted.set(set,ok);
  for(const id of upper){
   const a=orig.get(id),p=byId.get(id);
   need(sameMeta(a,p)&&Array.isArray(a.order)&&a.order.length>0&&Array.isArray(a.units)&&a.units.length===a.order.length&&new Set(a.order).size===a.order.length&&Array.isArray(a.stations)&&a.stations.length>0&&Array.isArray(p.stations)&&p.stations.length===a.stations.length,'Statik fiziksel parça/istasyon');
   for(const [i,s] of p.stations.entries()){
    need(checkStation(a,s,i)&&Array.isArray(s.components)&&s.components.length===a.order.length,'Statik/ölçekli istasyon');
    for(const [j,q] of s.components.entries()){
     need(q.key===a.order[j]&&q.unit===a.units[j]&&Array.isArray(q.baselines)&&q.baselines.length===ok.size&&new Set(q.baselines.map(v=>v.caseId)).size===ok.size,'Statik/ölçekli bileşen kimliği');
     for(const b of q.baselines){
      need(ok.has(b.caseId)&&finite(b.staticValue)&&Array.isArray(b.branches)&&b.branches.length===branches.length,'Statik durum/beta kapsamı');
      for(const [k,v] of b.branches.entries()){
       need(v.branchId===branches[k].id&&nonnegative(v.EX)&&nonnegative(v.EY),'Kaydırılmamış yön büyüklüğü');
       const z=componentCandidates(b.staticValue,v.EX,v.EY);
       need(close(v.min,z.min)&&close(v.max,z.max)&&v.minCase===z.minCase&&v.maxCase===z.maxCase,'Kaydırılmamış aday zarfı');
       const ref=maps.get(scaled).get(id).stations[i].components[j].baselines[0].branches[k];
       need(close(v.EX,ref.EX)&&close(v.EY,ref.EY),'Yatay cevap statik durumdan bağımsız olmalı');
      }
     }
    }
   }
  }
 }
 const source=ext?extended:scaled,byId=maps.get(source),caseIds=accepted.get(source);
 const componentCount=target.reduce((n,a)=>n+a.stations.length*a.order.length,0);
 const recordCount=componentCount*branches.length*caseIds.size;
 need(recordCount>0&&recordCount<=100000,'Dışmerkezlik aday çıktı sınırı');
 let candidateCount=0,recordedEnvelopeCandidateCount=0,evaluatedDirectionPairs=0;
 const records=target.map(a=>{
  const f=byId.get(a.id);
  return {id:f.id,element:f.element,cls:f.cls,stations:f.stations.map((s,i)=>({at:s.at,components:s.components.map((q,j)=>({key:q.key,unit:q.unit,baselines:q.baselines.map(b=>({
   caseId:b.caseId,staticValue:b.staticValue,branches:b.branches.map((v,k)=>{
    const br=branches[k],dir={X:[{id:'FLEX_X',value:v.EX}],Y:[{id:'FLEX_Y',value:v.EY}]};
    for(const [id,axis] of wanted){
     const value=caseParts.get(id).get(f.id).stations[i].cqc[j]*betas.get(id).get(br.gammaE).beta;
     need(nonnegative(value),'Dışmerkezlik ölçekli CQC taşması');
     dir[axis].push({id,value});
    }
    // For nonnegative magnitudes, the radius max(EX+.3 EY,.3 EX+EY)
    // increases monotonically in each argument. Thus independently
    // selecting the maximum direction generates the exact Cartesian
    // envelope of all 4×4 pairs, without materializing 128 scalars.
    const x=dir.X.reduce((a,b)=>b.value>a.value?b:a),y=dir.Y.reduce((a,b)=>b.value>a.value?b:a);
    const z=componentCandidates(b.staticValue,x.value,y.value);
    need(z.values.length===8&&finite(z.min)&&finite(z.max),'Dışmerkezlik tek bileşen zarfı');
    candidateCount+=dir.X.length*dir.Y.length*z.values.length;
    evaluatedDirectionPairs++;recordedEnvelopeCandidateCount+=z.values.length;
    return {branchId:br.id,EX:z.EX,EY:z.EY,EXCase:x.id,EYCase:y.id,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase};
   })
  }))}))}))};
 });
 need(evaluatedDirectionPairs===recordCount&&candidateCount===recordCount*16*8,'Dışmerkezlik aday kapsamı kapanışı');
 return {...identity,status:'CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE',basis:ext?'EXTENDED_4_11_4_12':'PARTIAL_GQ_G09',geometryHash:scaled.geometryHash,contactHash:scaled.contactHash,branches,
  cases:source.cases,matchedCaseCount:caseIds.size,records,partCount:records.length,componentCount,candidateCount,recordedEnvelopeCandidateCount,evaluatedDirectionPairs,
  directionOrigins:{X:['FLEX_X','EX0','EX+','EX-'],Y:['FLEX_Y','EY0','EY+','EY-']},scaleApplied:true,designScaleVerified:false,combinedContactVerified:false,simultaneousVector:false,verticalSpecialModalVerified:false,
  scope:'Ayrı esnek sıfır ve rijit sıfır/±%5 modellerinin kendi azaltılmış CQC ve koşullu taban ölçekleri üzerinden yalnız kolon/perde fiziksel istasyon tek bileşen Kartezyen zarfı. Dört X ve dört Y kökeninin 100/30 adayları monoton büyüklükle tam zarflanır; sayım temsil edilen adaylar, kayıt yalnız kritik yön çifti. Kiriş, döşeme ve radye dışmerkezli aktarım dışı. Birleşik temas, modal yeterlilik, normatif onay ve eşzamanlı tasarım vektörü yok.'};
};
