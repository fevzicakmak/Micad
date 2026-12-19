// Physical-cut modal coverage diagnostic for the flexible central model and
// the six horizontal directions recovered from the five rigid eccentric models.
// TBDY 2018 4.8.1.2 + Annex 4B: 95% each axis, all individual >3%; largest
// required retained count across axes. The projected FE cut masses are not
// certified code building masses. Bessel bounds and adjacent Ritz gaps cannot
// certify completeness of the eigenspectrum or omitted response accuracy.
const modalSufficiencyDiagnostic=({locks={},req,physicalBase,flexModes,adaptive,flexBoundary=null,fullEccentric,fullEccentricRequested=fullEccentric!=null&&fullEccentric.status!=='NOT_REQUESTED',matches})=>{
 const keys=Object.keys(locks),safeLocks=Object.fromEntries(keys.map(k=>[k,false])),
  identity={...safeLocks,modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,adequacyConfirmed:false,normVerified:false,designAllowed:false};
 const threshold=Object.freeze({cumulative:.95,individual:.03,numericalPadding:1e-6,relativeGap:1e-5}),
  wanted=[['FLEX_X','X'],['FLEX_Y','Y'],['EX0','X'],['EX+','X'],['EX-','X'],['EY0','Y'],['EY+','Y'],['EY-','Y']];
 const scope='Beyanlı fiziksel taban kesitinin kütle vektörüne göre X/Y kütle izdüşümü; 95% ve 3% Bessel payı, yakın Ritz özdeğer aralığı. Normatif bina kütlesi, üç boyutlu tam özdeğer sayımı, tüm alternatiflerin çapraz doğrultusu ve tasarım yeterliliği onaylanmadı.';
 const need=(x,message)=>{if(!x)throw Error(message)},finite=Number.isFinite,
  close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),
  pos=v=>finite(v)&&v>0, small=v=>finite(v)&&v>=0&&v<1e-6,
  validReq=!!req&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k].length>0),
  safe=v=>!!v&&typeof matches==='function'&&matches(v,req)&&['modelHash','inputHash','optionHash'].every(k=>v[k]===req[k])&&keys.every(k=>v[k]===false);
 const empty=(status,reason,directions=[])=>({...identity,status,thresholds:threshold,allChecksReached:false,coverageScopeComplete:false,directions,missingDirections:wanted.filter(([id])=>!directions.some(v=>v.id===id)).map(([id])=>id),reason,scope});
 const modalRatio=(row,massT)=>{
  need(Array.isArray(row.modes)&&row.modes.length>=2&&pos(massT),'Geçerli taban kütlesi/modları gerekli');
  const modalFractions=row.modes.map((mode,i)=>{
   need(mode.mode===i+1&&pos(mode.periodS)&&finite(mode.gammaPart),'Taban modal vektör dizisi');
   if(i)need(mode.periodS<=row.modes[i-1].periodS*(1+1e-9),'Modal periyot sırası');
   const ratio=mode.gammaPart**2/massT;need(finite(ratio)&&ratio>=0&&ratio<=1.000001,'Taban modal kütle oranı');return ratio;
  });
  const cumulativeRatio=modalFractions.reduce((sum,v)=>sum+v,0);
  need(cumulativeRatio<=1.000001,'Taban modal kütle kapanışı');
  const omittedRatioUpper=Math.max(0,1-cumulativeRatio)+threshold.numericalPadding,
   threshold95Reached=cumulativeRatio>=threshold.cumulative,
   omittedAbove3Excluded=omittedRatioUpper<=threshold.individual,
   significantModes=modalFractions.flatMap((v,i)=>v>threshold.individual?[i+1]:[]);
  const declared=row.coverage;
  need(declared&&close(declared.cumulativeRatio,cumulativeRatio,1e-9)&&close(declared.omittedRatioUpper,omittedRatioUpper,1e-9)&&declared.threshold95Reached===threshold95Reached&&declared.omittedAbove3Excluded===omittedAbove3Excluded&&JSON.stringify(declared.significantModes)===JSON.stringify(significantModes),'Taban modal kapsam kaydı yeniden hesapla uyuşmuyor');
  return {massT,retainedCount:row.modes.length,modalFractions,cumulativeRatio,omittedRatioUpper,threshold95Reached,omittedAbove3Excluded,significantModes};
 };
 const boundaryAudit=(boundary,count,lastLambda)=>{
  if(boundary==null)return {boundary:null,boundaryClosed:false,boundaryStatus:'LOOKAHEAD_UNAVAILABLE'};
  need(boundary.retained===count&&boundary.lookaheadMode===count+1&&pos(lastLambda)&&pos(boundary.lastLambda)&&pos(boundary.nextLambda)&&close(boundary.lastLambda,lastLambda,1e-7)&&boundary.nextLambda>=boundary.lastLambda*(1-1e-9),'Komşu özdeğer/mod kimliği');
  need(close(boundary.tolerance,threshold.relativeGap,1e-12)&&Number.isInteger(boundary.groupFirst)&&boundary.groupFirst>=1&&boundary.groupFirst<=count,'Yakın özdeğer grubu/tolerans kaydı');
  const relativeGap=Math.max(0,boundary.nextLambda-boundary.lastLambda)/Math.max(boundary.lastLambda,boundary.nextLambda),closed=relativeGap>threshold.relativeGap;
  need(close(relativeGap,boundary.relativeGap,1e-9)&&closed===boundary.closed,'Mod kesim aralığı kaydı');
  return {boundary:{retained:count,lookaheadMode:count+1,lastLambda:boundary.lastLambda,nextLambda:boundary.nextLambda,relativeGap,tolerance:threshold.relativeGap,groupFirst:boundary.groupFirst,closed},boundaryClosed:closed,boundaryStatus:closed?'ADJACENT_RITZ_GAP_CLOSED':'RETAINED_CLUSTER_OPEN'};
 };
 const direction=(id,axis,row,massT,boundary,lastLambda)=>{
  const calc=modalRatio(row,massT),cut=boundaryAudit(boundary,calc.retainedCount,lastLambda),
   gaps=[...(!calc.threshold95Reached?['MASS_COVERAGE_BELOW_95']:[]),...(!calc.omittedAbove3Excluded?['OMITTED_INDIVIDUAL_OVER_3_NOT_EXCLUDED']:[]),...(!cut.boundaryClosed?[cut.boundaryStatus]:[])];
  return {id,axis,...calc,...cut,gaps,allChecksReached:gaps.length===0,status:gaps.length?'DIAGNOSTIC_INCOMPLETE':'DIAGNOSTIC_THRESHOLDS_AND_GAP_REACHED'};
 };
 try{
  need(keys.length&&keys.every(k=>locks[k]===false)&&validReq,'Kimlik/güvenlik kilidi');
  if(physicalBase?.status==='NOT_REQUESTED'&&!fullEccentricRequested)return empty('NOT_REQUESTED','Fiziksel taban incelemesi istenmedi');
  need(physicalBase?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&safe(physicalBase)&&pos(physicalBase.massT),'Aynı beyanlı fiziksel taban/kütle kapsamı gerekli');
  need(Array.isArray(flexModes)&&flexModes.length>=2&&flexModes.every((v,i)=>v.mode===i+1&&pos(v.lambda)&&pos(v.periodS)&&small(v.residual)&&close(v.lambda,(2*Math.PI/v.periodS)**2,1e-7)),'Esnek fiziksel mod kimliği/kalıntısı');
  const count=flexModes.length;
  if(adaptive!=null){
   need(keys.every(k=>adaptive[k]===false)&&adaptive.selectedCount===count,'Esnek seçilmiş mod sayısı/kilidi');
   if(adaptive.selectedBoundary&&flexBoundary)need(JSON.stringify(adaptive.selectedBoundary)===JSON.stringify(flexBoundary),'Esnek komşu mod kayıtları uyuşmuyor');
  }
  const fb=flexBoundary??adaptive?.selectedBoundary??null,flexLast=flexModes.at(-1).lambda;
  need(Array.isArray(physicalBase.directions)&&physicalBase.directions.length===2&&physicalBase.directions.every((v,i)=>v.axis===['X','Y'][i]&&Array.isArray(v.modes)&&v.modes.length===count&&v.modes.every((a,j)=>a.mode===flexModes[j].mode&&close(a.periodS,flexModes[j].periodS,1e-8))),'Esnek X/Y taban yön kapsamı/mod eşleşmesi');
  const directions=physicalBase.directions.map(v=>direction('FLEX_'+v.axis,v.axis,v,physicalBase.massT,fb,flexLast));
  if(!fullEccentricRequested){
   return empty('DIAGNOSTIC_INCOMPLETE','Tam dışmerkezlik yönleri istenmedi; yalnız esnek tanı',directions);
  }
  need(fullEccentric?.status==='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC'&&safe(fullEccentric)&&fullEccentric.modeCount===count,'Tam dışmerkezlik çözümü ve ortak tutulan mod sayısı gerekli');
  const records=fullEccentric.caseDirections,summaries=fullEccentric.caseSummaries;
  need(Array.isArray(records)&&Array.isArray(summaries)&&summaries.length===5,'Rijit model/yön kayıtları gerekli');
  const summaryMap=new Map(),recordsMap=new Map();
  for(const v of summaries){
   need(v&&['RIGID_ZERO','EX+','EX-','EY+','EY-'].includes(v.id)&&!summaryMap.has(v.id)&&Array.isArray(v.periodsS)&&v.periodsS.length===count&&v.periodsS.every(pos)&&Array.isArray(v.residuals)&&v.residuals.length===count&&v.residuals.every(small)&&small(v.massOrthError)&&small(v.stiffOrthError),'Rijit özçözüm kayıt/kütle ortogonalliği');
   summaryMap.set(v.id,v);
  }
  const allowed=new Map(wanted.slice(2)),first=records[0];let commonMass=null;
  for(const v of records){
   need(v&&allowed.has(v.id)&&v.axis===allowed.get(v.id)&&!recordsMap.has(v.id)&&safe(v)&&typeof v.contactHash==='string'&&v.contactHash.length>0&&v.contactHash===first.contactHash&&typeof v.geometryHash==='string'&&v.geometryHash.length>0&&v.geometryHash===first.geometryHash,'Rijit yön kimliği/ağ/temas eşleşmesi');
   need(v.scale?.axis===v.axis&&pos(v.scale.massT),'Rijit taban kütlesi');if(commonMass==null)commonMass=v.scale.massT;else need(close(v.scale.massT,commonMass,1e-8),'Rijit alternatifler taban kütlesi farklı');
   recordsMap.set(v.id,v);
  }
  for(const [id,axis] of wanted.slice(2)){
   const v=recordsMap.get(id);
   if(!v)continue;
   const sm=summaryMap.get(id.endsWith('0')?'RIGID_ZERO':id);
   need(sm&&Array.isArray(v.modes)&&v.modes.length===count&&v.modes.every((a,j)=>a.mode===j+1&&close(a.periodS,sm.periodsS[j],1e-8)),'Rijit model/yön mod dizisi');
   need(v.boundary&&sm.boundary&&JSON.stringify(v.boundary)===JSON.stringify(sm.boundary),'Rijit komşu mod kaydı');
   const lastLambda=(2*Math.PI/v.modes.at(-1).periodS)**2;
   directions.push(direction(id,axis,v,v.scale.massT,v.boundary,lastLambda));
  }
  const missingDirections=wanted.filter(([id])=>!directions.some(v=>v.id===id)).map(([id])=>id),coverageScopeComplete=missingDirections.length===0,allChecksReached=coverageScopeComplete&&directions.every(v=>v.allChecksReached);
  return {...identity,status:allChecksReached?'DIAGNOSTIC_THRESHOLDS_AND_GAPS_REACHED':'DIAGNOSTIC_INCOMPLETE',thresholds:threshold,allChecksReached,coverageScopeComplete,retainedCount:count,directions,missingDirections,
   reason:missingDirections.length?'Rijit yön kaydı eksik':allChecksReached?null:'Bir veya daha fazla tanı kütle/özdeğer koşulu sağlanmadı',scope};
 }catch(err){return empty('BLOCKED',err.message)}
};
