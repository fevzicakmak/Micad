// Unshifted global eigenvectors must be orthonormal under the global mass.
// f = M_local r_z. For an unrestricted basis the squared projections sum
// to f' M_global^+ f. Constraints can lower this value further.
function verticalCoverage69j(local,modes,fullMassDiagonal=null){
  const check=(ok,msg)=>{if(!ok)throw Error('Düşey katılım: '+msg)};
  const finite=Number.isFinite, mass=local?.mass;
  const vector=v=>Array.isArray(v)||v instanceof Float64Array;
  check(vector(mass)&&mass.length>0&&mass.length%6===0,'Altı serbestlikli düğüm dizisi');
  check(Array.isArray(modes)&&modes.length>0,'Mod dizisi');
  const n=mass.length, size=modes[0]?.fullVector?.length;
  check(size>=n,'Eksik fiziksel serbestlik');
  const known=fullMassDiagonal!==null;
  if(known)check(vector(fullMassDiagonal)&&fullMassDiagonal.length===size,'Global kütle boyutu');
  let referenceMassT=0, upperBoundT=0;
  for(let i=0;i<size;i++){
    const m=i<n?mass[i]:0, g=known?fullMassDiagonal[i]:m;
    check(finite(m)&&m>=0&&finite(g)&&g>=0&&m<=g*(1+1e-8),'Kütle aidiyeti');
    if(i<n&&i%6===2&&m>0){
      referenceMassT+=m;
      upperBoundT+=m*(m/g);
    }
  }
  check(finite(referenceMassT)&&referenceMassT>0&&finite(upperBoundT)&&upperBoundT>0,'Yerel Z kütlesi');
  let capturedMassT=0;
  const rows=[];
  for(const [j,q] of modes.entries()){
    const v=q?.fullVector;
    check(vector(v)&&v.length===size,'Mod boyutu');
    let gamma=0,norm=0;
    for(let i=0;i<size;i++){
      check(finite(v[i]),'Mod bileşeni');
      if(i<n&&i%6===2)gamma+=mass[i]*v[i];
      if(known)norm+=fullMassDiagonal[i]*v[i]*v[i];
    }
    if(known){
      check(Math.abs(norm-1)<1e-5,'Global mod normalizasyonu');
      for(let k=0;k<j;k++){
        let dot=0;
        for(let i=0;i<size;i++)dot+=fullMassDiagonal[i]*v[i]*modes[k].fullVector[i];
        check(Math.abs(dot)<1e-5,'Global mod dikliği');
      }
    }
    const effectiveMassT=gamma*gamma;
    capturedMassT+=effectiveMassT;
    check(finite(capturedMassT)&&capturedMassT<=upperBoundT*(1+1e-5),'Katılım üst sınırı');
    rows.push({mode:j+1,gamma,effectiveMassT,referenceRatio:effectiveMassT/referenceMassT});
  }
  return {referenceMassT,capturedMassT,referenceRatio:capturedMassT/referenceMassT,
    upperBoundT,constrainedBoundT:null,globalMassChecked:known,modes:rows,
    scope:'Yerel Z yükünün global modlara izdüşümü. Payda fiziksel yerel kütledir. Kısıtlı erişilebilir kütle ve yerel mod yeterliliği doğrulanmadı.',
    designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,
    combinationTransferAllowed:false,fullShiftAuthorized:false,adequacyConfirmed:false,
    impedanceConfirmed:false,localAdequacyConfirmed:false};
}
