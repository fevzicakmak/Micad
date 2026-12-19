// TBDY 2018 §4.9.2, Eq. (4.35)–(4.37), official RG Annex p.57:
// https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=78
// Conditional arithmetic only. Matching alternative and gamma required;
// NEVER divide separately enveloped drift and shear. No geometric/stability
// solve, normative compliance, action magnification or design authorization.
const secondOrderDiagnostic=({locks={},req,physicalBase,fullEccentric,reduction,physicalLevels,parameters,g,matches,driftScales,materialDeclaration})=>{
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,pos=v=>finite(v)&&v>0,nonneg=v=>finite(v)&&v>=0,sum=a=>a.reduce((s,v)=>s+v,0);
 const near=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1e-9,Math.abs(a),Math.abs(b)),coord=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-7;
 const keys=Object.keys(locks),identity={...Object.fromEntries(keys.map(k=>[k,false])),modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,designAllowed:false,normVerified:false,normativeSecondOrderVerified:false,stabilityVerified:false,geometricNonlinearSolvePerformed:false,actionMagnificationApplied:false};
 const rule={regulation:'TBDY 2018',sections:['4.9.2.1','4.9.2.2','4.9.2.3','4.9.2.4'],equations:['4.35','4.36','4.37'],source:'https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=78'};
 const scope='Sabit G+Q teğetinde, aynı azaltılmış X/Y modal alternatif ve γ dalındaki işaretli kesit CQC büyüklüğü ve azaltılmış uç ötelemesi. Eşit taşıyıcı eleman ağırlıklı uç CQC ortalaması örnekleme tanısıdır; eşzamanlı işaretli kat ortalaması veya normatif kat ötelemesi değildir. Geometrik kat G+ψQ+kar kütle payı kullanılır; temel ve taban seviyesindeki pay dışarıdadır. Kuvvet β ve kırpılmamış öteleme β ayrı; R/I etkin öteleme çarpanı kullanılmaz. Betonarme için koşullu Ch=0.5, aday βII iç kuvvetlere uygulanmaz. Atlanan mod, temas, normatif kütle ve sistem, global/yerel stabilite ve ikinci mertebe rijitlik çözümü onaylanmadı.';
 const empty=reason=>({...identity,rule,scope,status:'BLOCKED',reason,directions:[],weights:[],governing:null});
 const source=v=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=300,axes=['X','Y'],ids=axes.flatMap(a=>['0','+','-'].map(s=>'E'+a+s));
 const safe=v=>v&&matches(v,req)&&['modelHash','inputHash','optionHash'].every(k=>v[k]===req[k])&&keys.every(k=>v[k]===false);
 const setEq=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(v=>b.includes(v));
 const pairKey=p=>p.element+'|'+p.lowerDofs.join(',')+'|'+p.upperDofs.join(',');
 const dofs=v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>0)&&v[0]!==v[1];
 const pairValid=p=>source(p.element)&&['column','wall'].includes(p.cls)&&Array.isArray(p.xyM)&&p.xyM.length===2&&p.xyM.every(finite)&&dofs(p.lowerDofs)&&dofs(p.upperDofs)&&p.lowerDofs.every(v=>!p.upperDofs.includes(v))&&nonneg(p.deltaCqcM);
 const pairMatch=(a,b)=>pairValid(a)&&a.cls===b.cls&&pairKey(a)===pairKey(b)&&a.xyM.every((v,k)=>coord(v,b.xyM[k]));
 try{
  need(keys.length&&keys.every(k=>locks[k]===false)&&req&&['modelHash','inputHash','optionHash'].every(k=>source(req[k]))&&typeof matches==='function'&&typeof driftScales==='function','İkinci mertebe kimlik/kilit');
  need([physicalBase,fullEccentric,reduction,physicalLevels].every(safe),'Aynı model/girdi/seçenek ve güvenlik kilitleri gerekli');
  need(physicalBase.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&fullEccentric.status==='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC'&&reduction.status==='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC'&&physicalLevels.status==='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'&&physicalBase.scaleApplied===false&&reduction.scaleApplied===false&&fullEccentric.fullShiftAuthorized===false,'Eşleşmiş kat, tam dışmerkezlik, azaltılmış spektrum ve fiziksel taban gerekli');
  const profile=reduction.profile,sp=profile?.scale,base=sp?.base,decl=physicalBase.declaration;
  need(profile?.confirm===true&&sp?.confirm===true&&source(profile.source)&&source(sp.source)&&base?.confirm===true&&base.kind==='NO_BASEMENT_DECLARED'&&source(base.source)&&decl?.confirm===true&&decl.kind===base.kind&&decl.source===base.source&&coord(decl.baseZM,base.baseZM)&&coord(physicalBase.baseZ,base.baseZM)&&coord(physicalLevels.baseZ,base.baseZM),'Bodrumsuz temel üst kotu/beyan kaynağı eşleşmiyor');
  need(fullEccentric.profile?.confirm===true&&source(fullEccentric.profile.source)&&pos(g)&&pos(physicalBase.massT)&&[1,1.2,1.5].includes(profile.I)&&near(parameters?.I,profile.I),'Dışmerkezlik, yerçekimi ve R/D/I kaydı');
  need(['SDS','SD1','TA','TB','TL','damping','I'].every(k=>pos(parameters[k])&&near(parameters[k],reduction.parameters?.[k]))&&near(parameters.TB,parameters.SD1/parameters.SDS)&&near(parameters.TA,.2*parameters.TB)&&parameters.TB<=parameters.TL&&near(parameters.TL,6)&&near(parameters.damping,.05),'Aktif azaltılmış spektrum ve köşe periyodu eşleşmiyor');
  // The material factor is RC-only even if no independent material source
  // was supplied. Report an explicit hypothesis, never inferred approval.
  if(materialDeclaration!=null)need(materialDeclaration.material==='RC'&&source(materialDeclaration.materialSource),'Yalnız betonarme Ch tanısı ve kaynaklı RC beyanı desteklenir');
  const material={kind:'RC',Ch:.5,status:materialDeclaration?'DECLARED_RC_UNVERIFIED':'RC_ONLY_CONDITIONAL_APPLICABILITY',source:materialDeclaration?.materialSource??null,materialVerified:false};
  const gammas=sp.irregularity==='UNKNOWN'?[.8,.9]:sp.irregularity==='A1_B2_B3_DECLARED'?[.9]:sp.irregularity==='NONE_TABLE36_DECLARED'?[.8]:null;
  need(gammas&&[physicalBase.directions,reduction.directions].every(v=>Array.isArray(v)&&v.length===2&&v.every((r,i)=>r.axis===axes[i])),'X/Y veya γ dalları eşleşmiyor');
  const levels=physicalLevels.levelsM,rows=physicalLevels.rows,fs=fullEccentric.floorMass,manifest=physicalLevels.manifest;
  need(Array.isArray(levels)&&levels.length>=2&&levels.every(finite)&&coord(levels[0],base.baseZM)&&levels.every((z,i)=>!i||z>levels[i-1])&&coord(physicalBase.buildingHeightM,levels.at(-1)-levels[0]),'Fiziksel kat kotları veya bina yüksekliği');
  const n=levels.length-1;
  need(Array.isArray(rows)&&rows.length===n+2&&rows[0].key==='raft'&&rows[1].key==='base'&&rows.slice(0,2).every(v=>v.floor===null&&nonneg(v.massT))&&near(rows[0].massT,physicalLevels.raftMassT)&&near(rows[1].massT,physicalLevels.baseUpperMassT)&&coord(rows[1].zM,levels[0]),'Radye/taban kütlesi ayrımı');
  need(Array.isArray(fs)&&fs.length===n&&Array.isArray(manifest)&&manifest.length&&manifest.every(v=>source(v.element)&&['column','wall','beam','slab','raft'].includes(v.cls)&&(v.cls==='raft'?v.sourceFloor===null:Number.isInteger(v.sourceFloor)&&v.sourceFloor>=0&&v.sourceFloor<n))&&new Set(manifest.map(v=>v.element)).size===manifest.length,'Kat kütlesi ve kaynak eleman kapsamı');
  const vertical=Array.from({length:n},(_,i)=>manifest.filter(v=>v.sourceFloor===i&&['column','wall'].includes(v.cls)));
  need(vertical.every(v=>v.length>0),'Her katta düşey taşıyıcı kaynak gerekli');
  const weights=fs.map((f,i)=>{
   const q=rows[i+2];
   need(q.key==='level:'+i&&q.floor===i&&f.floor===i&&source(q.name)&&f.name===q.name&&pos(q.massT)&&near(f.massT,q.massT)&&coord(q.zM,levels[i+1])&&coord(f.levelZM,q.zM),'Aynı fiziksel rijit kat kütlesi/kotu');
   return {floor:i,name:q.name,lowerZM:levels[i],upperZM:levels[i+1],heightM:levels[i+1]-levels[i],levelMassT:q.massT,levelWeightKN:q.massT*g};
  });
  const aboveMass=sum(weights.map(v=>v.levelMassT));
  need(near(aboveMass,physicalLevels.levelMassT)&&near(aboveMass,fullEccentric.levelMassT)&&near(sum(rows.map(v=>v.massT)),physicalLevels.wholeMassT)&&near(physicalLevels.wholeMassT,fullEccentric.wholeMassT)&&near(rows[0].massT,fullEccentric.raftMassT)&&near(rows[1].massT,fullEccentric.baseShareMassT)&&near(rows[0].massT+rows[1].massT,fullEccentric.remainingMassT)&&near(physicalBase.wholeMassT,physicalLevels.wholeMassT)&&near(physicalBase.raftMassT,rows[0].massT)&&near(physicalBase.massT+physicalBase.baseUpperMassT+physicalBase.raftMassT,physicalBase.wholeMassT),'Kat/temel kütle kapanışı');
  for(let i=n-1;i>=0;i--){
   const v=weights[i];v.cumulativeWeightKN=v.levelWeightKN+(i===n-1?0:weights[i+1].cumulativeWeightKN);need(pos(v.cumulativeWeightKN),'Kat ağırlığı taşması');
  }
  const cases=fullEccentric.caseDirections;
  need(Array.isArray(cases)&&setEq(cases.map(v=>v.id),ids)&&cases.every(v=>safe(v)&&v.axis===v.id[1]&&source(v.contactHash)&&source(v.geometryHash)&&v.contactHash===cases[0].contactHash&&v.geometryHash===cases[0].geometryHash&&v.storyCase?.status==='CONDITIONAL_ECCENTRIC_STORY_CASE'&&v.storyCase.id===v.id&&v.storyCase.axis===v.axis&&Array.isArray(v.storyCase.stories)&&v.storyCase.stories.length===n),'Altı aynı teğet/geometri modal kat durumu gerekli');
  for(const c of cases){const e=c.storyCase.eql;need(e?.status==='CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY'&&typeof e.conditionalContactCompatible==='boolean'&&Array.isArray(e.contactChangeDofs)&&e.conditionalContactCompatible===(e.contactChangeDofs.length===0)&&e.contactChangeDofs.every(v=>Number.isInteger(v)&&v>0),'Aynı rijit teğetin ayrı başlangıç statik temas kaydı eksik');}
  // Re-evaluate spectrum and both scale candidates from source parameters.
  // Strength uses capped Tp/minimum base force, displacement uses uncapped
  // Tp WITHOUT minimum base force (§4.9.1.1).
  function SaR(T,axis){
   const {SDS,SD1,TA,TB,TL,I}=parameters,{R,D}=parameters[axis];
   const Sa=T<TA?SDS*(.4+.6*T/TA):T<=TB?SDS:T<=TL?SD1/T:SD1*TL/(T*T);
   const Ra=T<=TB?D+(R/I-D)*T/TB:R/I;
   need(pos(Sa)&&finite(Ra)&&Ra>=1&&pos(Sa/Ra),'Azaltılmış spektrum ordinatı');return Sa/Ra;
  }
  function checkScale(s,axis,massExpected,modalExpected,branches,expectedStatus){
   need(s?.status===expectedStatus&&s.axis===axis&&s.scaleApplied===false&&s.irregularity===sp.irregularity&&pos(s.massT)&&pos(s.modalKN)&&near(s.massT,massExpected)&&near(s.modalKN,modalExpected)&&pos(s.Tp)&&pos(s.TpA)&&near(s.Tp,sp[axis].Tp)&&near(s.TpA,sp[axis].TpA),'Aynı yön/alternatif taban ölçeği');
   const T=Math.min(s.Tp,1.4*s.TpA),spectralKN=s.massT*g*SaR(T,axis),minKN=.04*s.massT*g*profile.I*parameters.SDS,eq=Math.max(spectralKN,minKN),driftEquivalentKN=s.massT*g*SaR(s.Tp,axis);
   need(near(s.periodS,T)&&near(s.spectralKN,spectralKN)&&near(s.minKN,minKN)&&near(s.equivalentKN,eq)&&near(s.limitS,1.4*s.TpA)&&s.periodClipped===(s.Tp>1.4*s.TpA)&&Array.isArray(s.candidates)&&s.candidates.length===gammas.length&&Array.isArray(branches)&&branches.length===gammas.length,'Taban/öteleme spektrumu veya γ kaynak aritmetiği farklı');
   for(const [j,gammaE] of gammas.entries()){
    const a=s.candidates[j],b=branches[j],forceBeta=Math.max(1,gammaE*eq/s.modalKN),driftBeta=Math.max(1,gammaE*driftEquivalentKN/s.modalKN);
    need(a.gammaE===gammaE&&b.gammaE===gammaE&&near(a.beta,forceBeta)&&near(a.scaledModalKN,forceBeta*s.modalKN)&&near(b.forceBeta,forceBeta)&&near(b.driftBeta,driftBeta)&&near(b.RI,parameters[axis].R/parameters.I)&&near(b.unclippedPeriodS,s.Tp)&&near(b.driftEquivalentKN,driftEquivalentKN),'Aynı alternatif kuvvet/öteleme β aritmetiği');
   }
  }
  let flexReference=null;
  const directions=axes.map((axis,k)=>{
   const p=parameters[axis],r=profile[axis],phys=physicalBase.directions[k],red=reduction.directions[k],ric=cases.filter(v=>v.axis===axis);
   need(pos(r?.R)&&pos(r?.D)&&r.R/profile.I>=1&&r.D>=1&&near(p?.R,r.R)&&near(p?.D,r.D)&&near(p.R,reduction.parameters[axis]?.R)&&near(p.D,reduction.parameters[axis]?.D),'Beyanlı R/D doğrultusu');
   need(Array.isArray(red.stories)&&red.stories.length===n&&Array.isArray(phys.scaledStories)&&phys.scaledStories.length===gammas.length&&near(phys.projectedLevelMassT,aboveMass)&&near(phys.modalKN,phys.restoringCqcKN,2e-5),'Fiziksel esnek kat cevabı');
   const fBranches=driftScales(phys.scale,parameters,axis,g);
   checkScale(phys.scale,axis,physicalBase.massT,phys.modalKN,fBranches,'CONDITIONAL_PHYSICAL_BASE_SCALE');
   const geom=red.stories.map((s,i)=>{
    const w=weights[i],names=vertical[i].map(v=>v.element);
    need(s.floor===i&&s.name===w.name&&near(s.heightM,w.heightM)&&s.shear?.status==='REDUCED_SECTION_DIAGNOSTIC'&&pos(s.shear.cqcKN)&&near(s.shear.cqcKN,s.shear.restoringCqcKN,2e-5)&&finite(s.shear.zM)&&s.shear.zM>w.lowerZM&&s.shear.zM<w.upperZM&&s.drift?.status==='REDUCED_ENDPOINT_DIAGNOSTIC','Esnek azaltılmış kat kimliği, yükseklik, kesit veya uç kapsamı');
    const pairs=s.drift.pairs;
    need(Array.isArray(pairs)&&pairs.length&&pairs.every(p=>pairValid(p)&&vertical[i].some(v=>v.element===p.element&&v.cls===p.cls)&&near(p.ratio,p.deltaCqcM/w.heightM))&&new Set(pairs.map(pairKey)).size===pairs.length&&new Set(pairs.map(p=>p.element+'|'+p.xyM.join(','))).size===pairs.length&&setEq([...new Set(pairs.map(v=>v.element))],names)&&near(s.drift.maxDeltaM,Math.max(...pairs.map(v=>v.deltaCqcM)))&&near(s.drift.maxRatio,s.drift.maxDeltaM/w.heightM),'Taşıyıcı eleman ve eşleşmiş uç örnekleri eksik/tekrarlı');
    if(flexReference){const v=flexReference[i];need(coord(v.cutZM,s.shear.zM)&&pairs.length===v.pairs.length&&pairs.every((p,j)=>pairMatch(p,v.pairs[j])),'X/Y eşleşmiş fiziksel kat ve uç kapsamı');}
    for(const [j,gamma] of gammas.entries()){
     const b=phys.scaledStories[j],rr=b?.stories?.[i];
     need(b.gammaE===gamma&&near(b.beta,fBranches[j].forceBeta)&&b.stories.length===n&&rr.floor===i&&rr.name===w.name&&near(rr.heightM,w.heightM)&&rr.shear.status==='CONDITIONAL_SCALED_SECTION'&&coord(rr.shear.zM,s.shear.zM)&&near(rr.shear.cqcKN,s.shear.cqcKN*b.beta)&&near(rr.shear.restoringCqcKN,s.shear.restoringCqcKN*b.beta)&&rr.drift.status==='CONDITIONAL_SCALED_ENDPOINT'&&rr.drift.pairs.length===pairs.length&&rr.drift.pairs.every((p,h)=>pairMatch(p,pairs[h])&&near(p.deltaCqcM,pairs[h].deltaCqcM*b.beta)),'Fiziksel esnek ölçekli kaynak katı farklı');
    }
    return {cutZM:s.shear.zM,pairs,shearCqcKN:s.shear.cqcKN};
   });
   if(!flexReference)flexReference=geom;
   const alternatives=[{id:'FLEX_'+axis,scale:phys.scale,branches:fBranches,geometry:geom,initialStaticContactCompatible:null}];
   for(const suffix of ['0','+','-']){
    const c=ric.find(v=>v.id==='E'+axis+suffix),q=c.storyCase;
    need(near(c.scale.modalKN,c.restoringCqcKN,2e-5)&&pos(c.scale.massT)&&c.scale.massT>=aboveMass-1e-7&&c.scale.massT<=fullEccentric.wholeMassT+1e-7,'Rijit alternatif taban kütlesi/kesit dengesi');
    checkScale(c.scale,axis,c.scale.massT,c.scale.modalKN,q.branches,'CONDITIONAL_GEOMETRIC_BASE_SCALE');
    const geometry=q.stories.map((s,i)=>{
     const w=weights[i],ref=geom[i],names=vertical[i].map(v=>v.element);
     need(s.floor===i&&s.name===w.name&&near(s.heightM,w.heightM)&&coord(s.cutZM,ref.cutZM)&&pos(s.shearCqcKN)&&near(s.shearCqcKN,s.restoringCqcKN,2e-5)&&nonneg(s.maxModalEquilibriumError)&&s.maxModalEquilibriumError<2e-5&&Array.isArray(s.elementKeys)&&setEq(s.elementKeys,names),'Rijit kat/kesit kimliği ve modal denge');
     need(Array.isArray(s.pairs)&&s.pairs.length===ref.pairs.length&&s.pairs.every((p,j)=>pairMatch(p,ref.pairs[j])&&near(p.ratio,p.deltaCqcM/w.heightM))&&near(s.maxDeltaM,Math.max(...s.pairs.map(v=>v.deltaCqcM)))&&near(s.maxRatio,s.maxDeltaM/w.heightM),'Rijit ve esnek taşıyıcı uç örnekleri eşleşmiyor');
     return {cutZM:s.cutZM,pairs:s.pairs,shearCqcKN:s.shearCqcKN};
    });
    alternatives.push({id:c.id,scale:c.scale,branches:q.branches,geometry,initialStaticContactCompatible:q.eql.conditionalContactCompatible});
   }
   const limitTheta=.12*r.D/(material.Ch*r.R);need(pos(limitTheta),'İkinci mertebe sınırı');
   const branches=gammas.map((gammaE,j)=>{
    const cases=alternatives.map(a=>{
     const br=a.branches[j],stories=a.geometry.map((geo,i)=>{
      const w=weights[i],elements=vertical[i].map(({element,cls})=>{
       const samples=geo.pairs.filter(v=>v.element===element);need(samples.length,'Eleman öteleme örneği eksik');
       return {element,cls,sampleCount:samples.length,meanUnscaledDeltaM:sum(samples.map(v=>v.deltaCqcM))/samples.length};
      });
      const avgUnscaledDeltaM=sum(elements.map(v=>v.meanUnscaledDeltaM))/elements.length,avgSampleUnscaledDeltaM=sum(geo.pairs.map(v=>v.deltaCqcM))/geo.pairs.length;
      const avgReducedDeltaM=avgUnscaledDeltaM*br.driftBeta,scaledShearKN=geo.shearCqcKN*br.forceBeta,
       theta=avgReducedDeltaM*w.cumulativeWeightKN/(scaledShearKN*w.heightM),
       thetaUnscaled=avgUnscaledDeltaM*w.cumulativeWeightKN/(geo.shearCqcKN*w.heightM),
       thetaEqualSample=avgSampleUnscaledDeltaM*br.driftBeta*w.cumulativeWeightKN/(scaledShearKN*w.heightM);
      need(pos(scaledShearKN)&&[avgUnscaledDeltaM,avgReducedDeltaM,theta,thetaUnscaled,thetaEqualSample].every(nonneg),'İkinci mertebe öteleme/kesme/θ aritmetiği taşması');
      return {...w,cutZM:geo.cutZM,elementCount:elements.length,sampleCount:geo.pairs.length,elements,forceBeta:br.forceBeta,driftBeta:br.driftBeta,unscaledShearKN:geo.shearCqcKN,avgUnscaledDeltaM,avgSampleUnscaledDeltaM,avgReducedDeltaM,scaledShearKN,theta,thetaUnscaled,thetaEqualSample,thresholdExceeded:theta>limitTheta};
     });
     const critical=stories.reduce((a,b)=>a.theta>=b.theta?a:b);return {id:a.id,initialStaticContactCompatible:a.initialStaticContactCompatible,stories,thetaMax:critical.theta,criticalFloor:critical.floor};
    });
    const all=cases.flatMap(c=>c.stories.map(s=>({...s,id:c.id}))),critical=all.reduce((a,b)=>a.theta>=b.theta?a:b);
    const thetaMax=critical.theta,betaII=Math.max(1,.88+material.Ch*r.R/r.D*thetaMax),thresholdExceeded=thetaMax>limitTheta;
    need(finite(betaII),'İkinci mertebe βII taşması');
    return {gammaE,thetaMax,betaII,thresholdExceeded,criticalCase:critical.id,criticalFloor:critical.floor,cases,normativeAssessment:'NOT_VERIFIED'};
   });
   return {axis,R:r.R,D:r.D,Ch:material.Ch,limitTheta,branches};
  });
  const governing=directions.flatMap(a=>a.branches.map(b=>({axis:a.axis,gammaE:b.gammaE,thetaMax:b.thetaMax,limitTheta:a.limitTheta,utilization:b.thetaMax/a.limitTheta,betaII:b.betaII,criticalCase:b.criticalCase,criticalFloor:b.criticalFloor}))).reduce((a,b)=>a.utilization>=b.utilization?a:b);
  need(finite(governing.utilization),'İkinci mertebe kullanım oranı taşması');
  return {...identity,status:'CONDITIONAL_SECOND_ORDER_INDICATOR',rule,scope,material,averaging:'EQUAL_VERTICAL_ELEMENT_WEIGHT_EQUAL_ENDPOINT_SAMPLE_WITHIN_ELEMENT',weightBasis:'PHYSICAL_GEOMETRIC_LEVEL_MASS_TIMES_GRAVITY_EXCLUDING_RAFT_AND_BASE',contactHash:cases[0].contactHash,geometryHash:cases[0].geometryHash,initialStaticContactCompatibleAll:cases.every(v=>v.storyCase.eql.conditionalContactCompatible),combinedModalContactVerified:false,weights,directions,governing,exceededCount:directions.flatMap(v=>v.branches).filter(v=>v.thresholdExceeded).length};
 }catch(err){return empty(err.message)}
};
