// Endpoint-sample irregularity arithmetic; not a code classification.
// TBDY 2018 Table 3.6/Fig. 3.1 requires ±5% equivalent static (4.7).
// Modal CQC magnitudes are non-simultaneous; no normative decision from them.
const storyIrregularityDiagnostic=({locks={},caseId,axis,modelKind,stories}={})=>{
 const need=(ok,m)=>{if(!ok)throw Error(m)},finite=Number.isFinite;
 const locked={...locks,designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,adequacyConfirmed:false};
 const types=['RIGID_EQUIVALENT_STATIC_CONDITIONAL','RIGID_MODAL_CQC','FLEX_MODAL_CQC'];
 need(typeof caseId==='string'&&caseId.length>0&&['X','Y'].includes(axis)&&types.includes(modelKind)&&Array.isArray(stories)&&stories.length>0,'Düzensizlik durum kimliği/kat verisi');
 const rigid=modelKind!=='FLEX_MODAL_CQC',staticCase=modelKind==='RIGID_EQUIVALENT_STATIC_CONDITIONAL',perp=axis==='X'?1:0;
 const status='CONDITIONAL_IRREGULARITY_DIAGNOSTIC',blocked=reason=>({status:'BLOCKED',reason,eta:null,thresholdExceeded:null});
 const ids=new Set(stories.map(r=>r.floor));
 need(ids.size===stories.length&&stories.every(r=>Number.isInteger(r.floor)&&r.floor>=0&&finite(r.heightM)&&r.heightM>0),'Kat numarası/yüksekliği');
 const contiguous=stories.every((_,i)=>ids.has(i));
 const rows=stories.slice().sort((a,b)=>a.floor-b.floor).map(r=>{
  const out={floor:r.floor,name:r.name??'Kat '+(r.floor+1),heightM:r.heightM,coverage:{basis:'MATCHED_VERTICAL_ENDPOINT_SAMPLES_NOT_FULL_PLAN_PERIMETER',pairCount:0,transverseCount:0,complete:false},a1:blocked('Uç kapsamı eksik'),b2:{status:'BLOCKED',reason:'Uç kapsamı eksik',comparisons:[],eta:null,thresholdExceeded:null}};
  const pairs=r.pairs??r.drift?.pairs;
  if(r.coverageVerified===false||r.basement===true||!Array.isArray(pairs)||pairs.length<2){out.a1.reason='En az iki doğrulanmış, bodrum dışı düşey uç çifti gerekli';return out;}
  const vals=[],seen=new Set();
  for(const p of pairs){
   const delta=p.deltaM??p.deltaCqcM;
   if(typeof p.element!=='string'||!p.element||!Array.isArray(p.xyM)||p.xyM.length!==2||!p.xyM.every(finite)||!finite(delta)||(!staticCase&&delta<0)){out.a1.reason='Geçersiz uç çifti/magnitüdü';return out;}
   const x=p.xyM.slice(),key=JSON.stringify([p.element,x]);if(seen.has(key)){out.a1.reason='Tekrarlı düşey uç eşleştirmesi';return out;}seen.add(key);
   vals.push({element:p.element,xyM:x,signedDeltaM:staticCase?delta:null,deltaM:Math.abs(delta)});
  }
  if(r.expectedPairCount!==undefined&&(!Number.isInteger(r.expectedPairCount)||r.expectedPairCount!==vals.length)){out.a1.reason='Beklenen düşey uç kapsamı tamamlanmadı';return out;}
  if(r.expectedPairKeys!==undefined&&(!Array.isArray(r.expectedPairKeys)||r.expectedPairKeys.length!==vals.length||new Set(r.expectedPairKeys).size!==vals.length||r.expectedPairKeys.some(key=>!seen.has(key)))){out.a1.reason='Beklenen düşey uç kimliği uyuşmuyor';return out;}
  const coords=vals.map(v=>v.xyM[perp]).sort((a,b)=>a-b),distinct=[];
  for(const x of coords)if(!distinct.length||Math.abs(x-distinct[distinct.length-1])>1e-7)distinct.push(x);
  const span=coords[coords.length-1]-coords[0];
  out.coverage={basis:'MATCHED_VERTICAL_ENDPOINT_SAMPLES_NOT_FULL_PLAN_PERIMETER',pairCount:vals.length,transverseCount:distinct.length,transverseSpanM:span,transverseMinM:coords[0],transverseMaxM:coords[coords.length-1],expectedPairCount:r.expectedPairCount??null,complete:distinct.length>=2&&r.coverageVerified!==false};
  const max=vals.reduce((a,b)=>b.deltaM>a.deltaM?b:a),min=vals.reduce((a,b)=>b.deltaM<a.deltaM?b:a);
  const mean=vals.reduce((z,v)=>z+v.deltaM/vals.length,0),avg=rigid?(max.deltaM/2+min.deltaM/2):mean;
  out.minDeltaM=min.deltaM;out.maxDeltaM=max.deltaM;out.minPair=min;out.maxPair=max;out.sampleAverageDeltaM=mean;out.averageDeltaM=avg;out.averageRatio=avg/r.heightM;
  out.averageMethod=rigid?'RIGID_ENDPOINT_MIN_MAX_MIDRANGE':'FLEX_ENDPOINT_SAMPLE_ARITHMETIC_MEAN_NOT_CODE_AVERAGE';
  if(!out.coverage.complete){out.a1.reason='Deprem yönüne dik eksende iki farklı konum gerekli';return out;}
  if(!finite(avg)||!finite(out.averageRatio)||!(avg>1e-12)){out.a1.reason='Sıfır veya çözülebilirlik sınırı altında ortalama öteleme';return out;}
  const eta=max.deltaM/avg;
  if(!finite(eta)||eta<1-1e-10){out.a1.reason='Burulma oranı sayısal kapsamı';return out;}
  out.a1={status,eta,threshold:1.2,thresholdExceeded:eta>1.2,initialAmplificationFactor:staticCase?(eta>2?null:eta>1.2?(eta/1.2)**2:1):null,
   method:out.averageMethod,eligibleForNormativeClassification:false};
  return out;
 });
 const map=new Map(rows.map(r=>[r.floor,r]));
 for(const r of rows){
  const b={status:'BLOCKED',comparisons:[],eta:null,threshold:2,thresholdExceeded:null,eligibleForNormativeClassification:false};
  r.b2=b;
  if(!contiguous){b.reason='Kat dizisi eksik veya sıralaması belirsiz';continue;}
  if(rows.length===1){b.status='NOT_APPLICABLE';b.reason='Tek kat: komşu kat bulunmuyor';continue;}
  if(r.a1.status!==status){b.reason='Bu katın öteleme örnek kapsamı yetersiz';continue;}
  for(const [offset,neighbor] of [[-1,'LOWER'],[1,'UPPER']]){
   const q=map.get(r.floor+offset);if(!q)continue;
   if(q.a1.status!==status||!(q.averageRatio>0)){b.comparisons.push({neighbor,floor:q.floor,status:'BLOCKED',reason:'Komşu kat kapsamı/sıfır payda',eta:null,thresholdExceeded:null});continue;}
   const eta=r.averageRatio/q.averageRatio;
   b.comparisons.push(finite(eta)?{neighbor,floor:q.floor,status,eta,thresholdExceeded:eta>2}:{neighbor,floor:q.floor,status:'BLOCKED',reason:'B2 sayısal taşma',eta:null,thresholdExceeded:null});
  }
  const ok=b.comparisons.filter(v=>v.status===status);
  if(ok.length!==b.comparisons.length||!ok.length){b.reason='Bir veya daha fazla komşu kat denetimi engellendi';continue;}
  const critical=ok.reduce((a,v)=>v.eta>a.eta?v:a);
  b.status=status;b.eta=critical.eta;b.thresholdExceeded=critical.thresholdExceeded;b.criticalNeighborFloor=critical.floor;b.criticalNeighbor=critical.neighbor;
 }
 const a1Exceeded=rows.filter(r=>r.a1.thresholdExceeded===true).length,b2Exceeded=rows.filter(r=>r.b2.thresholdExceeded===true).length;
 return {...locked,status,caseId,axis,modelKind,stories:rows,a1Exceeded,b2Exceeded,
  a1Blocked:rows.filter(r=>r.a1.status==='BLOCKED').length,b2Blocked:rows.filter(r=>r.b2.status==='BLOCKED').length,b2NotApplicable:rows.filter(r=>r.b2.status==='NOT_APPLICABLE').length,
  complete:contiguous&&rows.every(r=>r.a1.status===status&&r.b2.status!=='BLOCKED'),normativeClassification:false,
  scope:'Bodrum dışı eşleşmiş düşey uç örnekleri; tam plan çevresi ve normatif bina/kat modeli onayı yok. A1/B2 yalnız 4.7 eşdeğer deprem yükü + ±%5 koşuluyla sınıflandırılabilir. Modal CQC eşzamanlı değildir ve yönetmelik sınıflandırması oluşturmaz. Eşdeğer statik ilk koşullu hesapta D_bi yalnız bilgi, büyütülmüş yeniden çözüm uygulanmadı.'};
};
