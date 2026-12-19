// TBDY 2018 §2.3.4.1 (Eq. 2.2), §4.9.1.1–4.9.1.4 (Eq. 4.32–4.34).
// AFAD official PDF: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=77
// Screening only: declared DD2/DD3, periods and RC/connection evidence are not
// certified site values, structural classification or limits for design approval.
const driftLimitOptions=(raw)=>{
 if(raw==null)return null;
 const need=(x,m)=>{if(!x)throw Error(m)},source=(v,label)=>{need(typeof v==='string'&&v.trim()&&v.trim().length<=300,label+' gerekli');return v.trim()},
  number=(v,label)=>{need((typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(Number(v))&&Number(v)>0,label+' pozitif olmalı');return Number(v)};
 need(raw.confirm===true&&raw.DD2Confirmed===true&&raw.sameSiteSoil===true,'Aktif DD-2 ve aynı saha/zemin için DD-3 açık beyanı gerekli');
 // Current product accepts RC declarations only. No steel or special
 // single-story steel frame provision (§4.9.1.5) is implemented.
 need(raw.material==='RC','Yalnız beyanlı betonarme kapsamı (κ=1) destekleniyor');
 need(['ATTACHED','FLEXIBLE_DOCUMENTED'].includes(raw.connection),'Dolgu/cephe birleşim koşulu gerekli');
 need(raw.connection!=='FLEXIBLE_DOCUMENTED'||raw.flexibleTestConfirmed===true,'Esnek birleşim için 1.4 kapsamındaki deneysel belge beyanı gerekli');
 const SDS=number(raw.DD3?.SDS,'DD-3 SDS'),SD1=number(raw.DD3?.SD1,'DD-3 SD1'),TB=SD1/SDS,TA=.2*TB;
 need(Number.isFinite(TA)&&TA>0&&Number.isFinite(TB)&&TB<=6,'DD-3 spektrum köşe periyotları geçersiz');
 return {confirm:true,DD2Confirmed:true,sameSiteSoil:true,
  DD3:{SDS,SD1,source:source(raw.DD3?.source,'DD-3 spektrum kaynağı')},
  material:'RC',materialSource:source(raw.materialSource,'Betonarme sistem kaynağı'),connection:raw.connection,
  connectionSource:source(raw.connectionSource,'Dolgu/cephe bağlantı kaynağı'),flexibleTestConfirmed:raw.connection==='FLEXIBLE_DOCUMENTED'};
};
const driftLimitDiagnostic=({locks={},req,options,parameters,eccentricStory,physicalBase,matches})=>{
 const keys=Object.keys(locks),identity={...Object.fromEntries(keys.map(k=>[k,false])),modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,
  designAllowed:false,normVerified:false,adequacyConfirmed:false,normativeDriftVerified:false};
 const rule={regulation:'TBDY 2018',sections:['2.3.4.1','4.9.1.1','4.9.1.2','4.9.1.3','4.9.1.4'],equations:['2.2','4.32','4.33','4.34a','4.34b'],
  source:'https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=77'};
 const scope='Yalnız beyanlı DD-2/DD-3, betonarme κ=1 ve tüm dolgu/cephe birleşim kapsamı ile koşullu etkin uç yerdeğiştirmesi zarfı. λ için beyanlı kırpılmamış hâkim Tp; ayrık fiziksel kesit modundan ikinci tanı. Normatif kütle, hâkim periyot, atlanan modların etkisi, saha/zemin spektrumu ve birleşim belgesi doğrulanmadı. Tasarım veya uygunluk kararı yok.';
 const need=(x,m)=>{if(!x)throw Error(m)},finite=Number.isFinite,pos=v=>finite(v)&&v>0,nonneg=v=>finite(v)&&v>=0,
  close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1e-12,Math.abs(a),Math.abs(b)),
  coord=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.every((v,k)=>finite(v)&&finite(b[k])&&Math.abs(v-b[k])<=1e-8*Math.max(1,Math.abs(v),Math.abs(b[k]))),
  source=v=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=300,
  validReq=!!req&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k].trim().length>0),
  safe=v=>!!v&&typeof matches==='function'&&matches(v,req)&&['modelHash','inputHash','optionHash'].every(k=>v[k]===req[k])&&keys.every(k=>v[k]===false),
  empty=(status,reason)=>({...identity,status,reason,rule,scope,directions:[],governing:null,exceededCount:null});
 const spectrum=(SDS,SD1)=>{
  const TB=SD1/SDS,TA=.2*TB,TL=6;need(pos(SDS)&&pos(SD1)&&pos(TA)&&pos(TB)&&TB<=TL,'Elastik spektrum köşe periyotları geçersiz');
  return {SDS,SD1,TA,TB,TL,damping:.05};
 };
 const sae=(p,T)=>{
  need(pos(T),'Pozitif periyot gerekli');const a=T<p.TA?(0.4+0.6*T/p.TA)*p.SDS:T<=p.TB?p.SDS:T<=p.TL?p.SD1/T:p.SD1*p.TL/T**2;
  need(pos(a),'Elastik spektral ivme geçersiz');return a;
 };
 const getDominant=(row,massT)=>{
  need(Array.isArray(row.modes)&&row.modes.length>=2&&pos(massT),'Fiziksel taban modal kaydı eksik');
  const ratios=row.modes.map((v,j)=>{
   need(v.mode===j+1&&pos(v.periodS)&&finite(v.gammaPart)&&(!j||v.periodS<=row.modes[j-1].periodS*(1+1e-9)),'Fiziksel taban mod kimliği/periyot sırası');
   const r=v.gammaPart**2/massT;need(nonneg(r)&&r<=1.000001,'Fiziksel taban modal kütle payı');return r;
  });
  const cumulativeRatio=ratios.reduce((a,b)=>a+b,0),i=ratios.reduce((best,r,j)=>r>ratios[best]?j:best,0);
  need(cumulativeRatio<=1.000001&&ratios[i]>0,'Fiziksel taban modal kütle kapanışı');
  const cut=row.retainedCutDominant,whole=row.retainedDominant;
  need(cut?.mode===row.modes[i].mode&&close(cut.periodS,row.modes[i].periodS),'Fiziksel kesit tutulan hâkim mod yeniden hesapla uyuşmuyor');
  need(Number.isInteger(whole?.mode)&&whole.mode>=1&&whole.mode<=row.modes.length&&close(whole.periodS,row.modes[whole.mode-1].periodS),'Brüt model tutulan hâkim mod kaydı');
  const omittedRatioUpper=Math.max(0,1-cumulativeRatio)+1e-6,threshold95Reached=cumulativeRatio>=.95,omittedAbove3Excluded=omittedRatioUpper<=.03;
  const coverage=row.coverage;
  need(coverage&&close(coverage.cumulativeRatio,cumulativeRatio)&&close(coverage.omittedRatioUpper,omittedRatioUpper)&&coverage.threshold95Reached===threshold95Reached&&coverage.omittedAbove3Excluded===omittedAbove3Excluded,'Fiziksel taban modal kapsam kaydı uyuşmuyor');
  return {retainedCutDominant:{mode:cut.mode,periodS:cut.periodS,massFraction:ratios[i]},retainedWholeModelDominant:{mode:whole.mode,periodS:whole.periodS},
   retainedModalCoverage:{cumulativeRatio,omittedRatioUpper,threshold95Reached,omittedAbove3Excluded,omittedLargerModeExcluded:omittedRatioUpper<ratios[i],normativeSufficiencyVerified:false}};
 };
 try{
  need(keys.length>0&&keys.every(k=>locks[k]===false)&&validReq,'Kimlik/güvenlik kilidi');
  if(options?.driftLimit==null)return empty('NOT_REQUESTED','DD-3/bağlantı beyanlı sınır tanısı istenmedi');
  const o=driftLimitOptions(options.driftLimit),red=options.reduction,sc=red?.scale;
  need(options.confirm===true&&source(options.source)&&pos(options.SDS)&&pos(options.SD1)&&red?.confirm===true&&source(red.source)&&sc?.confirm===true&&source(sc.source)&&sc.base?.confirm===true&&sc.base.kind==='NO_BASEMENT_DECLARED'&&source(sc.base.source),'DD-2, R/D/I, hâkim periyot ve fiziksel taban kaynağı gerekli');
  const dd2=spectrum(options.SDS,options.SD1),dd3=spectrum(o.DD3.SDS,o.DD3.SD1);
  need(parameters&&['SDS','SD1','TA','TB','TL','damping'].every(k=>close(parameters[k],dd2[k])),'Aktif DD-2 elastik spektrumu farklı');
  need([1,1.2,1.5].includes(red.I)&&(!('I' in parameters)||close(red.I,parameters.I)),'I beyanı/parametre kaydı farklı');
  const kappa=1,limitRatio=(o.connection==='ATTACHED'?.008:.016)*kappa;
  need(physicalBase?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&safe(physicalBase)&&eccentricStory?.status==='CONDITIONAL_ECCENTRIC_STORY_ENVELOPE'&&safe(eccentricStory)&&pos(physicalBase.massT)&&pos(physicalBase.buildingHeightM),'Aynı fiziksel taban ve dışmerkezlik kat zarfı gerekli');
  need(physicalBase.declaration?.kind===sc.base.kind&&physicalBase.declaration?.confirm===true&&close(physicalBase.baseZ,sc.base.baseZM)&&physicalBase.declaration?.source===sc.base.source,'Fiziksel taban beyanı eşleşmiyor');
  const axes=['X','Y'],gammas=sc.irregularity==='UNKNOWN'?[.8,.9]:sc.irregularity==='A1_B2_B3_DECLARED'?[.9]:sc.irregularity==='NONE_TABLE36_DECLARED'?[.8]:null;
  need(gammas&&[physicalBase.directions,eccentricStory.directions].every(v=>Array.isArray(v)&&v.length===2&&v.every((r,k)=>r.axis===axes[k])),'X/Y veya γ koşulu eksik');
  const warnings=[];
  if(dd3.SDS>dd2.SDS||dd3.SD1>dd2.SD1)warnings.push('DD3_CORNER_ACCELERATION_EXCEEDS_DD2_RECHECK_DECLARATION');
  let sharedStories=null;
  const directions=axes.map((axis,k)=>{
   const b=physicalBase.directions[k],e=eccentricStory.directions[k],p=sc[axis],r=red[axis];
   need(pos(r?.R)&&pos(r?.D)&&r.R/red.I>=1&&r.D>=1&&(!parameters[axis]||close(parameters[axis].R,r.R)&&close(parameters[axis].D,r.D)),'R/D/I beyanı ve azaltılmış spektrum parametresi');
   const RI=r.R/red.I,scale=b.scale;
   need(scale?.status==='CONDITIONAL_PHYSICAL_BASE_SCALE'&&scale.axis===axis&&close(scale.Tp,p?.Tp)&&close(scale.TpA,p?.TpA)&&pos(scale.Tp)&&pos(scale.TpA)&&scale.irregularity===sc.irregularity&&Array.isArray(scale.candidates)&&scale.candidates.length===gammas.length&&scale.candidates.every((c,j)=>c.gammaE===gammas[j]),'Fiziksel taban periyot/γ kaydı uyuşmuyor');
   const declaredDominantPeriodS=scale.Tp,dom=getDominant(b,physicalBase.massT),cutT=dom.retainedCutDominant.periodS,
    dd2SaeG=sae(dd2,declaredDominantPeriodS),dd3SaeG=sae(dd3,declaredDominantPeriodS),lambda=dd3SaeG/dd2SaeG,
    cutDD2SaeG=sae(dd2,cutT),cutDD3SaeG=sae(dd3,cutT),cutLambda=cutDD3SaeG/cutDD2SaeG,
    periodRelativeDifference=Math.abs(cutT-declaredDominantPeriodS)/declaredDominantPeriodS;
   need(pos(lambda)&&pos(cutLambda),'λ spektrum oranı geçersiz');
   const periodMatchesRetainedCut=close(cutT,declaredDominantPeriodS,1e-6);
   if(!periodMatchesRetainedCut)warnings.push(axis+'_DECLARED_TP_DIFFERS_FROM_RETAINED_CUT_MODE');
   if(lambda>1||cutLambda>1)warnings.push(axis+'_DD3_DD2_SPECTRAL_RATIO_EXCEEDS_ONE_RECHECK_DECLARATION');
   need(Array.isArray(e.stories)&&e.stories.length>0&&Array.isArray(b.scaledStories)&&b.scaledStories.length===gammas.length&&b.scaledStories.every((c,j)=>c.gammaE===gammas[j]&&Array.isArray(c.stories)&&c.stories.length===e.stories.length),'Fiziksel kat/γ kapsamı eksik');
   const allowedCases=['FLEX_'+axis,'E'+axis+'0','E'+axis+'+','E'+axis+'-'];
   const stories=e.stories.map((s,i)=>{
    need(s.floor===i&&pos(s.heightM)&&finite(s.cutZM)&&typeof s.name==='string'&&Array.isArray(s.branches)&&s.branches.length===gammas.length,'Kat kimliği/yüksekliği/γ kapsamı');
    if(sharedStories){const q=sharedStories[i];need(q&&q.floor===s.floor&&q.name===s.name&&close(q.heightM,s.heightM)&&close(q.cutZM,s.cutZM),'X/Y kat kapsamı farklı')}
    const branches=s.branches.map((br,j)=>{
     const ref=b.scaledStories[j].stories[i],pairs=br.pairs;
     need(ref?.floor===s.floor&&ref.name===s.name&&close(ref.heightM,s.heightM)&&ref.drift?.status==='CONDITIONAL_SCALED_ENDPOINT'&&ref.shear?.status==='CONDITIONAL_SCALED_SECTION'&&close(ref.shear.zM,s.cutZM)&&br.gammaE===gammas[j]&&Array.isArray(pairs)&&pairs.length>0&&pairs.length===ref.drift.pairs?.length,'Kat dalı/özgün uç kapsamı farklı');
     need(pairs.every((x,h)=>typeof x.element==='string'&&x.element===ref.drift.pairs[h].element&&coord(x.xyM,ref.drift.pairs[h].xyM)&&allowedCases.includes(x.criticalCase)&&nonneg(x.reducedDeltaM)&&nonneg(x.effectiveDeltaM)&&nonneg(x.effectiveRatio)&&close(x.effectiveDeltaM,x.reducedDeltaM*RI)&&close(x.effectiveRatio,x.effectiveDeltaM/s.heightM)),'Kat uç kimliği, R/I etkin farkı veya oranı uyuşmuyor');
     const z=pairs.reduce((best,x)=>best.effectiveDeltaM>=x.effectiveDeltaM?best:x);
     need(close(br.maxEffectiveDeltaM,z.effectiveDeltaM)&&close(br.maxEffectiveRatio,z.effectiveRatio)&&br.criticalCase===z.criticalCase&&br.criticalElement===z.element&&coord(br.criticalXYM,z.xyM),'Kat etkin maksimum/etiket kaydı uyuşmuyor');
     const effectiveRatio=z.effectiveRatio,weightedRatio=lambda*effectiveRatio,utilization=weightedRatio/limitRatio,cutWeightedRatio=cutLambda*effectiveRatio,cutUtilization=cutWeightedRatio/limitRatio;
     need([weightedRatio,utilization,cutWeightedRatio,cutUtilization].every(nonneg),'Etkin öteleme sınır oranı taşması');
     const exceeded=(v)=>v>1;
     return {gammaE:br.gammaE,pairCount:pairs.length,RI,effectiveDeltaM:z.effectiveDeltaM,effectiveRatio,weightedRatio,limitRatio,utilization,
      thresholdExceeded:exceeded(utilization),cutWeightedRatio,cutUtilization,cutThresholdExceeded:exceeded(cutUtilization),criticalCase:z.criticalCase,criticalElement:z.element,criticalXYM:z.xyM.slice()};
    });
    return {floor:s.floor,name:s.name,heightM:s.heightM,cutZM:s.cutZM,branches};
   });
   const buildingHeightM=stories.reduce((a,s)=>a+s.heightM,0);need(close(buildingHeightM,physicalBase.buildingHeightM)&&(!sharedStories||stories.length===sharedStories.length),'Kat yüksekliği toplamı/kat kapsamı eksik');
   if(!sharedStories)sharedStories=stories;
   return {axis,periodSource:sc.source,periodMethod:'DECLARED_UNCLIPPED_DOMINANT_PERIOD',declaredDominantPeriodS,declaredTpA:p.TpA,...dom,
    periodMatchesRetainedCut,periodRelativeDifference,dd2SaeG,dd3SaeG,lambda,cutDD2SaeG,cutDD3SaeG,cutLambda,stories};
  });
  const all=directions.flatMap(d=>d.stories.flatMap(s=>s.branches.map(b=>({axis:d.axis,floor:s.floor,name:s.name,...b})))),governing=all.reduce((a,b)=>a.utilization>=b.utilization?a:b),cutGoverning=all.reduce((a,b)=>a.cutUtilization>=b.cutUtilization?a:b);
  return {...identity,status:'CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC',rule,scope,kappa,connection:o.connection,limitRatio,sourceDeclarations:{DD2:{...dd2,confirmed:true,source:options.source},DD3:{...dd3,source:o.DD3.source},sameSiteSoil:o.sameSiteSoil,material:o.material,materialSource:o.materialSource,connection:o.connection,connectionSource:o.connectionSource,flexibleTestConfirmed:o.flexibleTestConfirmed,reductionSource:red.source,periodSource:sc.source,baseSource:sc.base.source},
   directions,governing,cutGoverning,branchCount:all.length,exceededCount:all.filter(v=>v.thresholdExceeded).length,cutExceededCount:all.filter(v=>v.cutThresholdExceeded).length,warnings};
 }catch(err){return empty('BLOCKED',err.message)}
};
