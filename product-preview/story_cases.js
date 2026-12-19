// Conditional story response on the same physical mesh. Virtual mass rows
// belong to the rigid diaphragm model only, never to physical end motion.
// A1/B2 initially evaluated from separate linear equivalent-static load
// cases, not ratios of independently combined CQC peaks.
const productStoryCases=(()=>{
 const need=(ok,m)=>{if(!ok)throw Error(m)},finite=Number.isFinite,sum=a=>a.reduce((s,v)=>s+v,0),close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 const norm=a=>Math.sqrt(sum(Array.from(a,v=>v*v))),rowDot=(row,u)=>sum(row.map(([j,v])=>v*u[j]));
 const key=p=>p.element+'|'+p.lowerDofs.join(',')+'|'+p.upperDofs.join(',');
 function geometry({basis,groups,floorMass,story,axis}){
  const {m,n,N}=basis,k=axis==='X'?0:1,d=story?.directions?.find(v=>v.axis===axis);
  need(d&&d.stories.length===groups.length&&groups.length===floorMass.length,'Özgün kat geometri kaydı gerekli');
  const fullK=sparse63eRows(m.upper,n);
  return d.stories.map((s,i)=>{
   need(s.floor===i&&s.heightM>0&&finite(s.heightM)&&s.shear.status==='DISCRETE_SECTION_ELASTIC_DIAGNOSTIC'&&s.drift.status==='PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC','Özgün kat kesiti veya uç eşleştirmesi eksik');
   const z=s.shear.zM,above=m.nodes.filter(v=>v.xyzM[2]>z),w=new Float64Array(n);
   need(above.length>0&&above.length<m.nodes.length&&m.nodes.every(v=>Math.abs(v.xyzM[2]-z)>1e-7),'Kat ağ kesiti');
   for(const v of above)w[v.dofs[k]-1]=1;
   for(const r of m.rows){const a=Math.max(...r.terms.map(v=>Math.abs(v.coef)));need(a>0&&r.rhs===0&&Math.abs(sum(r.terms.map(v=>w[v.dof-1]*v.coef/a)))<1e-9,'Kat kesiti sanal öteleme kısıtı')}
   for(const f of groups)need(f.nodes.every(v=>(v.xyzM[2]>z)===(f.z>z)),'Kat kesiti diyafram düzlemini kesiyor');
   const ids=above.map(v=>v.dofs[k]-1).concat(groups.flatMap((f,j)=>f.z>z?[N+3*j+k]:[])),kw=sparse63eMV(fullK,w),pairs=s.drift.pairs.map(({element,cls,xyM,lowerDofs,upperDofs})=>({element,cls,xyM,lowerDofs,upperDofs}));
   need(pairs.length&&new Set(pairs.map(key)).size===pairs.length&&pairs.every(v=>v.lowerDofs.concat(v.upperDofs).every(j=>Number.isInteger(j)&&j>=1&&j<=n)),'Kat uç kimliği');
   return {floor:i,name:s.name,heightM:s.heightM,cutZM:z,elementKeys:s.shear.elementKeys,ids,kw,pairs};
  });
 }
 function prepareFactor(K,n){
  const H=sparse63eRows(K,n),D=Float64Array.from(H,(r,i)=>1/Math.sqrt(r.get(i)));
  need(D.every(v=>finite(v)&&v>0),'Eşdeğer yük rijitlik köşegeni');
  const A=H.map((r,i)=>new Map([...r].map(([j,v])=>[j,v*D[i]*D[j]]))),budget={work:0,limit:240000000,stored:0,factors:0,peak:0},F=contact61rFactor(A,0,budget);
  need(F,'Eşdeğer yük rijitliği pozitif tanımlı değil');
  return {solve(b){
   const x=contact61rBack(F,Float64Array.from(b,(v,i)=>v*D[i]));need(x,'Eşdeğer yük çözümü');
   const q=Array.from(x,(v,i)=>v*D[i]),kq=sparse63eMV(H,q),residual=norm(kq.map((v,i)=>v-b[i]))/Math.max(1,norm(b));
   need(q.every(finite)&&residual<1e-7,'Eşdeğer yük denge kalanı');return {q,residual};
  }};
 }
 function driftScales(scale,parameters,axis,g){
  // Relative-displacement scale excludes empirical Tp cap and minimum
  // equivalent base force (4.9.1.1). Still only conditional parameters.
  const SaR=spectrum68uh.ordinate(parameters,scale.Tp,axis).SaR,baseKN=scale.massT*g*SaR,RI=parameters[axis].R/parameters.I;
  need(finite(baseKN)&&baseKN>0&&finite(RI)&&RI>=1,'Öteleme ölçek girdisi');
  return scale.candidates.map(c=>({gammaE:c.gammaE,forceBeta:c.beta,driftBeta:Math.max(1,c.gammaE*baseKN/scale.modalKN),unclippedPeriodS:scale.Tp,driftEquivalentKN:baseKN,RI}));
 }
 function caseResponse({locks,basis,groups,floorMass,story,axis,id,e,sp,modes,scale,massModel,parameters,g,base,factor,baseZ}){
  const k=axis==='X'?0:1,{n,N,reducedDofs,T}=basis,{fullMassDiagonal:mass,T:TT}=massModel;
  need(modes.length===e.modes.length&&modes.every((v,i)=>v.mode===e.modes[i].mode&&finite(v.coef)),'Kat modal kuvvet eşleşmesi');
  const geo=geometry({basis,groups,floorMass,story,axis}),cqc=v=>spectrum63gCombine(v,sp.correlation).cqc,branches=driftScales(scale,parameters,axis,g);
  const stories=geo.map(s=>{
   const signed=modes.map((v,j)=>{
    const vec=e.modes[j].fullVector,acc=v.coef*e.modes[j].lambda,inertiaKN=sum(s.ids.map(i=>mass[i]*vec[i]))*acc,restoringKN=sum(Array.from(s.kw,(a,i)=>a*vec[i]))*v.coef;
    const error=Math.abs(inertiaKN-restoringKN)/Math.max(1,Math.abs(inertiaKN),Math.abs(restoringKN));need(error<2e-5,'Dışmerkez kat kesit modal dengesi');
    return {mode:v.mode,inertiaKN,restoringKN,error};
   });
   const shearCqcKN=cqc(signed.map(v=>v.inertiaKN)),restoringCqcKN=cqc(signed.map(v=>v.restoringKN));need(close(shearCqcKN,restoringCqcKN,2e-5),'Dışmerkez kat kesit CQC');
   const pairs=s.pairs.map(p=>{
    const deltaM=modes.map((v,j)=>(e.modes[j].fullVector[p.upperDofs[k]-1]-e.modes[j].fullVector[p.lowerDofs[k]-1])*v.coef),deltaCqcM=cqc(deltaM);
    return {...p,deltaCqcM,ratio:deltaCqcM/s.heightM};
   });
   const max=pairs.reduce((a,b)=>a.deltaCqcM>=b.deltaCqcM?a:b);
   return {floor:s.floor,name:s.name,heightM:s.heightM,cutZM:s.cutZM,elementKeys:s.elementKeys,shearCqcKN,restoringCqcKN,maxModalEquilibriumError:Math.max(...signed.map(v=>v.error)),pairs,maxDeltaM:max.deltaCqcM,maxRatio:max.ratio};
  });
  // A1 and B2: initial ±5% EQL force distribution, separate from CQC.
  // Use projected above-base level mass, not the alternative modal
  // physical cut mass (the latter may contain leftover base-share nodes).
  const mT=sum(floorMass.map(f=>f.massT)),weightH=sum(floorMass.map(f=>f.massT*(f.levelZM-baseZ))),roofFrac=.0075*floorMass.length;
  need(weightH>0&&mT>0&&roofFrac<1&&floorMass.every(f=>f.levelZM>baseZ&&f.massT>0),'Eşdeğer deprem yükü kat kütlesi/kotu');
  const periodS=Math.min(scale.Tp,1.4*scale.TpA),spectralKN=mT*g*spectrum68uh.ordinate(parameters,periodS,axis).SaR,minKN=.04*mT*g*parameters.I*parameters.SDS,V=Math.max(spectralKN,minKN),roofKN=roofFrac*V;
  const forces=floorMass.map((f,i)=>({floor:i,heightFromBaseM:f.levelZM-baseZ,massT:f.massT,forceKN:(V-roofKN)*f.massT*(f.levelZM-baseZ)/weightH+(i===floorMass.length-1?roofKN:0)}));
  need(close(sum(forces.map(v=>v.forceKN)),V)&&V>0,'Eşdeğer kat yükleri toplamı');
  const b=new Float64Array(reducedDofs);
  for(const f of forces)for(const [j,c] of TT[N+3*f.floor+k])b[j]+=f.forceKN*c;
  const {q,residual}=factor.solve(b),u=T.slice(0,n).map(r=>rowDot(r,q));
  const checked=base.contacts.map(c=>({dof:c.dof,downPlusM:c.downM-u[c.dof-1],downMinusM:c.downM+u[c.dof-1],state:c.state}));
  const changed=checked.filter(c=>[c.downPlusM,c.downMinusM].some(v=>Math.abs(v)<=1e-8||(v>0)!==(c.state==='COMPRESSION'))).map(c=>c.dof);
  const eqlStories=geo.map(s=>{
   const appliedKN=sum(forces.filter(f=>groups[f.floor].z>s.cutZM).map(v=>v.forceKN)),restoringKN=sum(Array.from(s.kw,(v,i)=>v*u[i])),error=Math.abs(appliedKN-restoringKN)/Math.max(1,Math.abs(appliedKN),Math.abs(restoringKN));need(error<1e-7,'Eşdeğer kat kesit dengesi');
   return {floor:s.floor,name:s.name,heightM:s.heightM,cutZM:s.cutZM,appliedKN,restoringKN,error,expectedPairCount:s.pairs.length,coverageVerified:true,pairs:s.pairs.map(p=>({...p,deltaM:u[p.upperDofs[k]-1]-u[p.lowerDofs[k]-1]}))};
  });
  const irregularity=storyIrregularityDiagnostic({locks,caseId:id,axis,modelKind:'RIGID_EQUIVALENT_STATIC_CONDITIONAL',stories:eqlStories});
  return {status:'CONDITIONAL_ECCENTRIC_STORY_CASE',id,axis,stories,branches,
   eql:{status:'CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY',projectedMassT:mT,periodS,spectralKN,minKN,V,roofKN,forces,stories:eqlStories,equilibriumError:residual,conditionalContactCompatible:changed.length===0,contactChangeDofs:changed,irregularity,
   scope:'A1/B2 başlangıç taraması; 4.7 kat kütle dağılımı, beyanlı dönem, gerçek rijit sistem teğeti. Yalnız başlangıç ±%5, büyütülmüş dışmerkezlik ve normatif karar yok.'}};
 }
 // 4.7.4 is an equivalent-static rule, not a modal mass amplification.
 // Repeat only the four static loads on the same rigid physical tangent;
 // neither the six modal alternatives nor their CQC envelopes are changed.
 function amplifiedStatic({locks,req,basis,groups,floorMass,story,caseDirections,plan,base,factor,matches}){
  need(plan?.status==='CONDITIONAL_A1_AMPLIFICATION_PLAN'&&matches(plan,req)&&plan.rows.length===groups.length&&floorMass.length===groups.length&&factor,'A1 büyütme planı veya rijit teğet eksik');
  const {n,reducedDofs,T}=basis,ids=['EX+','EX-','EY+','EY-'],cases=[];
  for(const id of ids){
   const axis=id[1],k=axis==='X'?0:1,sign=id[2]==='+'?1:-1,initial=caseDirections.find(v=>v.id===id),old=initial?.storyCase?.eql;
   need(initial&&matches(initial,req)&&initial.axis===axis&&old?.status==='CONDITIONAL_EQUIVALENT_STATIC_INITIAL_ECCENTRICITY'&&old.forces.length===groups.length,'Büyütülmüş yük başlangıç kaydı');
   const b=new Float64Array(reducedDofs),forces=old.forces.map((f,i)=>{
    const fl=groups[i],fm=floorMass[i],row=plan.rows[i];
    need(f.floor===i&&row.floor===i&&close(f.massT,fm.massT)&&finite(f.forceKN)&&f.forceKN>0&&finite(row.factor)&&row.factor>=1&&row.factor<=(2/1.2)**2+1e-9,'A1 kat kuvvet/dışmerkezlik katsayısı');
    const dxM=k===1?sign*row.amplifiedEccentricityXM:0,dyM=k===0?sign*row.amplifiedEccentricityYM:0;
    need(close(Math.abs(k===0?dyM:dxM),.05*(k===0?fm.widthYM:fm.widthXM)*row.factor),'Büyütülen kat dışmerkezliği');
    const [x,y]=fm.centerM,[a,b0]=fl.xyz,shiftedCenterM=[x+dxM,y+dyM],momentArmM=k===0?-(shiftedCenterM[1]-b0):shiftedCenterM[0]-a,
      point=new Map(T[k===0?fl.ix:fl.iy]);for(const [j,v] of T[fl.rot])point.set(j,(point.get(j)||0)+momentArmM*v);
    for(const [j,v] of point)b[j]+=f.forceKN*v;
    return {...f,factor:row.factor,dxM,dyM,shiftedCenterM,addedTorsionKNM:f.forceKN*(k===0?-dyM:dxM),anchorTorsionKNM:f.forceKN*momentArmM};
   });
   const V=sum(forces.map(v=>v.forceKN));need(close(V,old.V),'A1 büyütmede yatay kuvvet değişmemeli');
   const {q,residual}=factor.solve(b),u=T.slice(0,n).map(r=>rowDot(r,q)),changed=base.contacts.filter(c=>[c.downM-u[c.dof-1],c.downM+u[c.dof-1]].some(v=>Math.abs(v)<=1e-8||(v>0)!==(c.state==='COMPRESSION'))).map(c=>c.dof);
   const geo=geometry({basis,groups,floorMass,story,axis});
   const stories=geo.map(s=>{
    const appliedKN=sum(forces.filter(f=>groups[f.floor].z>s.cutZM).map(v=>v.forceKN)),restoringKN=sum(Array.from(s.kw,(v,i)=>v*u[i])),error=Math.abs(appliedKN-restoringKN)/Math.max(1,Math.abs(appliedKN),Math.abs(restoringKN));need(error<1e-7,'Büyütülmüş eşdeğer kat kesit dengesi');
    const pairs=s.pairs.map(p=>({...p,deltaM:u[p.upperDofs[k]-1]-u[p.lowerDofs[k]-1]}));
    return {floor:s.floor,name:s.name,heightM:s.heightM,cutZM:s.cutZM,appliedKN,restoringKN,error,expectedPairCount:pairs.length,coverageVerified:true,pairs};
   });
   const amplifiedId='A'+id,report=storyIrregularityDiagnostic({locks,caseId:amplifiedId,axis,modelKind:'RIGID_EQUIVALENT_STATIC_CONDITIONAL',stories});
   cases.push({id:amplifiedId,initialId:id,axis,sign,V,forces,stories,equilibriumError:residual,conditionalContactCompatible:!changed.length,contactChangeDofs:changed,report});
  }
  return {...locks,...req,status:'CONDITIONAL_AMPLIFIED_EQUIVALENT_STATIC_DIAGNOSTIC',method:'TBDY_4_7_4_EQL_ONLY',fixedTangent:true,modalAmplificationApplied:false,normativeIrregularityVerified:false,plan,cases,initialContactCompatible:plan.conditionalContactCompatible,conditionalContactCompatible:cases.every(v=>v.conditionalContactCompatible),scope:'Özgün dört 4.7 eşdeğer deprem yükü aynı rijit teğette kat bazlı aday Dbi ile bir kez yeniden çözülmüştür; bu sonuç modal kütle, spektrum, CQC, katsayı, yönetmelik uygunluğu veya tasarım onayı değildir. Başlangıç uç kapsamı koşulludur; temas değişimi yeniden çözülmedi.'};
 }
 function envelope({locks,req,physicalBase,fullEccentric,reduction,story,parameters,g,matches}){
  need(matches(physicalBase,req)&&matches(fullEccentric,req)&&fullEccentric.caseDirections.length===6,'Kat zarfı model kimliği');
  const cases=fullEccentric.caseDirections;need(cases.every(v=>v.storyCase?.status==='CONDITIONAL_ECCENTRIC_STORY_CASE'),'Altı rijit kat cevabı gerekli');
  const directions=['X','Y'].map(axis=>{
   const flex=physicalBase.directions.find(v=>v.axis===axis),red=reduction.directions.find(v=>v.axis===axis),baseStories=red.stories,rCases=cases.filter(v=>v.axis===axis);
   need(rCases.length===3&&new Set(rCases.map(v=>v.id)).size===3&&baseStories.length>0&&baseStories.every(v=>v.shear.status==='REDUCED_SECTION_DIAGNOSTIC'&&v.drift.status==='REDUCED_ENDPOINT_DIAGNOSTIC'),'Esnek kat cevap kapsamı');
   const fBranches=driftScales(flex.scale,parameters,axis,g),stories=baseStories.map((s,i)=>{
    const rigid=rCases.map(v=>{const row=v.storyCase.stories[i];need(row.floor===s.floor&&close(row.heightM,s.heightM)&&close(row.cutZM,s.shear.zM)&&row.pairs.length===s.drift.pairs.length&&row.pairs.every((p,j)=>key(p)===key(s.drift.pairs[j])),'Kat/istasyon etiket uyuşmazlığı');return {id:v.id,row,branches:v.storyCase.branches}});
    const alternatives=[{id:'FLEX_'+axis,row:{shearCqcKN:s.shear.cqcKN,pairs:s.drift.pairs},branches:fBranches},...rigid];
    const branches=fBranches.map((f,j)=>{
     const shear=alternatives.map(a=>({id:a.id,value:a.row.shearCqcKN*a.branches[j].forceBeta})).reduce((a,b)=>a.value>=b.value?a:b);
     const pairs=s.drift.pairs.map((p,h)=>{
      const vals=alternatives.map(a=>{const br=a.branches[j];need(br.gammaE===f.gammaE,'Kat gamma koşulu');return {id:a.id,deltaReducedM:a.row.pairs[h].deltaCqcM*br.driftBeta,effectiveM:a.row.pairs[h].deltaCqcM*br.driftBeta*br.RI}});
      const z=vals.reduce((a,b)=>a.effectiveM>=b.effectiveM?a:b);return {element:p.element,xyM:p.xyM,criticalCase:z.id,reducedDeltaM:z.deltaReducedM,effectiveDeltaM:z.effectiveM,effectiveRatio:z.effectiveM/s.heightM};
     });
     const drift=pairs.reduce((a,b)=>a.effectiveDeltaM>=b.effectiveDeltaM?a:b);
     return {gammaE:f.gammaE,shearCqcKN:shear.value,shearCase:shear.id,maxEffectiveDeltaM:drift.effectiveDeltaM,maxEffectiveRatio:drift.effectiveRatio,criticalCase:drift.criticalCase,criticalElement:drift.element,criticalXYM:drift.xyM,pairs};
    });
    return {floor:s.floor,name:s.name,heightM:s.heightM,cutZM:s.shear.zM,branches};
   });return {axis,stories};
  });
  return {...locks,...req,status:'CONDITIONAL_ECCENTRIC_STORY_ENVELOPE',directions,irregularityCases:cases.map(v=>({id:v.id,axis:v.axis,contactCompatible:v.storyCase.eql.conditionalContactCompatible,report:v.storyCase.eql.irregularity})),driftLimitStatus:'BLOCKED_DD3_AND_NONSTRUCTURAL_CONNECTION_DECLARATION_MISSING',normativeIrregularityVerified:false,scope:'Esnek merkez ve rijit merkez/±5% kat kesitleri ve ayrı öteleme β (Tp kırpma ve min eşdeğer yük yok) ile R/I etkin uç farkı zarfları; DD3, bağlantı, normatif kütle, B3 ve tasarım kararı açık.'};
 }
 return {prepareFactor,caseResponse,envelope,driftScales,amplifiedStatic};
})();
