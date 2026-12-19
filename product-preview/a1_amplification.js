// TBDY 2018 Table 3.6 / Fig 3.1, §4.7.4 Eq 4.29 (equivalent static only).
// https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=73
// The four signed initial static cases are required. The maximum sample eta
// across signs and axes provides a common, conditional factor at each story.
// Unverified full-plan perimeter, support/contact and method eligibility remain locked.
const a1AmplificationPlan=({locks={},req,caseDirections,floorMass,matches})=>{
 const keys=Object.keys(locks),identity={...Object.fromEntries(keys.map(k=>[k,false])),...req,designAllowed:false,normVerified:false,adequacyConfirmed:false,normativeIrregularityVerified:false};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,close=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-8*Math.max(1e-9,Math.abs(a),Math.abs(b)),eqXY=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.every((v,i)=>close(v,b[i]));
 const scope='Tablo 3.6 ve 4.7.4 başlangıç ±%5 eşdeğer statik örnekleri; tam plan çevresi veya normatif yöntem seçimi onaylanmaz. Modal çözümde Dbi uygulanmaz.';
 const blocked=reason=>({...identity,status:'BLOCKED',reason,rows:[],scope});
 try{
  need(keys.length&&keys.every(k=>locks[k]===false)&&req&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k])&&typeof matches==='function','A1 kimlik/kilit');
  const ids=['EX+','EX-','EY+','EY-'],allowed=[...ids,'EX0','EY0'];
  need(Array.isArray(caseDirections)&&[4,6].includes(caseDirections.length)&&new Set(caseDirections.map(v=>v.id)).size===caseDirections.length&&caseDirections.every(v=>allowed.includes(v.id))&&ids.every(id=>caseDirections.some(v=>v.id===id)),'Dört işaretli başlangıç EQL durumu gerekli');
  need(Array.isArray(floorMass)&&floorMass.length>0&&floorMass.every((f,i)=>f.floor===i&&typeof f.name==='string'&&Array.isArray(f.boundsM)&&f.boundsM.length===4&&f.boundsM.every(finite)&&f.widthXM>0&&f.widthYM>0&&close(f.boundsM[2]-f.boundsM[0],f.widthXM)&&close(f.boundsM[3]-f.boundsM[1],f.widthYM)&&Array.isArray(f.centerM)&&f.centerM.length===2&&f.centerM.every(finite)),'Kat plan/kütle kaydı');
  const cases=ids.map(id=>caseDirections.find(v=>v.id===id)),first=cases[0];
  need(typeof first.contactHash==='string'&&first.contactHash&&typeof first.geometryHash==='string'&&first.geometryHash,'A1 temas/geometri kimliği');
  for(const v of cases){
   const s=v.storyCase,e=s?.eql,a=v.id[1];
   need(matches(v,req)&&keys.every(k=>v[k]===false)&&v.axis===a&&v.contactHash===first.contactHash&&v.geometryHash===first.geometryHash&&s?.status==='CONDITIONAL_ECCENTRIC_STORY_CASE'&&s.id===v.id&&s.axis===a&&e?.status==='CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY'&&finite(e.equilibriumError)&&e.equilibriumError<1e-7&&typeof e.conditionalContactCompatible==='boolean'&&Array.isArray(e.contactChangeDofs)&&e.conditionalContactCompatible===(e.contactChangeDofs.length===0),'A1 başlangıç çözümü/denge/temas kaydı');
   need([e.stories,e.offsets,e.irregularity?.stories].every(x=>Array.isArray(x)&&x.length===floorMass.length)&&e.irregularity?.axis===a&&e.irregularity?.caseId===v.id&&e.irregularity?.normativeClassification===false,'A1 kat/işaretli başlangıç raporu');
   for(const [i,f] of floorMass.entries()){
    const o=e.offsets[i],sign=v.id[2]==='+'?1:-1,dx=a==='Y'?sign*.05*f.widthXM:0,dy=a==='X'?sign*.05*f.widthYM:0;
    need(o.floor===i&&close(o.dxM,dx)&&close(o.dyM,dy)&&eqXY(o.shiftedCenterM,[f.centerM[0]+dx,f.centerM[1]+dy]),'Başlangıç ±%5 yük merkezi doğrulanamadı');
   }
  }
  const rows=floorMass.map((f,i)=>{
   const samples=cases.map(v=>{
    const e=v.storyCase.eql,s=e.stories[i],r=e.irregularity.stories[i],axis=v.axis,k=axis==='X'?1:0;
    need(s.floor===i&&r.floor===i&&s.name===f.name&&r.name===s.name&&s.heightM>0&&close(r.heightM,s.heightM)&&Array.isArray(s.pairs)&&s.pairs.length>=2&&s.coverageVerified===true&&s.expectedPairCount===s.pairs.length&&r.coverage?.complete===true&&r.coverage.pairCount===s.pairs.length&&r.a1?.status==='CONDITIONAL_IRREGULARITY_DIAGNOSTIC','A1 özgün eşleşmiş uç kapsamı');
    const reference=first.storyCase.eql.stories[i];
    need(s.pairs.length===reference.pairs.length&&s.pairs.every((p,j)=>p.element===reference.pairs[j].element&&eqXY(p.xyM,reference.pairs[j].xyM)&&JSON.stringify(p.lowerDofs)===JSON.stringify(reference.pairs[j].lowerDofs)&&JSON.stringify(p.upperDofs)===JSON.stringify(reference.pairs[j].upperDofs)&&finite(p.deltaM)),'A1 başlangıç uç kimliği/işareti');
    const signed=s.pairs.map(p=>p.deltaM),minSigned=Math.min(...signed),maxSigned=Math.max(...signed);
    // Strictly opposite signed endpoints are ambiguous for this sampled
    // min/max convention. Do not manufacture a valid Dbi from magnitudes.
    need(!(minSigned< -1e-10&&maxSigned>1e-10),'A1 karşıt işaretli uçlar: tam plan/işaretli öteleme değerlendirmesi gerekli');
    const vals=signed.map(Math.abs),maxDeltaM=Math.max(...vals),minDeltaM=Math.min(...vals),averageDeltaM=(maxDeltaM+minDeltaM)/2,eta=maxDeltaM/averageDeltaM;
    const transverse=s.pairs.map(p=>p.xyM[k]),lo=Math.min(...transverse),hi=Math.max(...transverse);
    need(averageDeltaM>1e-12&&finite(eta)&&eta>=1&&eta<=2&&hi-lo>1e-7&&lo>=f.boundsM[k]-1e-7&&hi<=f.boundsM[k+2]+1e-7&&close(eta,r.a1.eta)&&close(averageDeltaM,r.averageDeltaM),'A1 oran/plan örneği eşleşmiyor');
    return {id:v.id,axis,eta,minDeltaM,maxDeltaM,averageDeltaM,averageRatio:averageDeltaM/s.heightM,transverseMinM:lo,transverseMaxM:hi,planTransverseMinM:f.boundsM[k],planTransverseMaxM:f.boundsM[k+2],coverageBasis:'MATCHED_VERTICAL_ENDPOINT_SAMPLES_NOT_FULL_PLAN_PERIMETER'};
   });
   const critical=samples.reduce((a,b)=>a.eta>=b.eta?a:b),eta=critical.eta,factor=eta>1.2?(eta/1.2)**2:1,baseEccentricityXM=.05*f.widthXM,baseEccentricityYM=.05*f.widthYM;
   return {floor:i,name:f.name,eta,sourceCase:critical.id,sourceAxis:critical.axis,factor,baseEccentricityXM,baseEccentricityYM,amplifiedEccentricityXM:baseEccentricityXM*factor,amplifiedEccentricityYM:baseEccentricityYM*factor,cases:samples};
  });
  // B2 evaluated separately on the same signed initial static cases, never
  // on maxima mixed among cases. Compare each available adjacent story.
  for(const row of rows){
   const comparisons=row.cases.flatMap(c=>[-1,1].flatMap(offset=>{const neighbor=rows[row.floor+offset];if(!neighbor)return [];const q=neighbor.cases.find(v=>v.id===c.id);return [{caseId:c.id,axis:c.axis,neighborFloor:neighbor.floor,eta:c.averageRatio/q.averageRatio}]}));
   need(comparisons.every(v=>finite(v.eta)&&v.eta>=0),'B2 komşu kat ortalama oranı');
   const critical=comparisons.length?comparisons.reduce((a,b)=>a.eta>=b.eta?a:b):null;
   row.b2={status:critical?'CONDITIONAL_B2_INITIAL_ENVELOPE':'NOT_APPLICABLE',eta:critical?.eta??null,sourceCase:critical?.caseId??null,neighborFloor:critical?.neighborFloor??null,thresholdExceeded:critical?critical.eta>2:null,comparisons};
  }
  return {...identity,status:'CONDITIONAL_A1_AMPLIFICATION_PLAN',contactHash:first.contactHash,geometryHash:first.geometryHash,conditionalContactCompatible:cases.every(v=>v.storyCase.eql.conditionalContactCompatible),rows,amplifiedFloorCount:rows.filter(v=>v.factor>1).length,b2ExceededCount:rows.filter(v=>v.b2.thresholdExceeded===true).length,method:'TBDY_4_7_4_EQUIVALENT_STATIC_ONLY',scope};
 }catch(err){return blocked(err.message)}
};
