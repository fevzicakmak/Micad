// Scalar compliance convergence cannot establish the accuracy of individual modes.
function localRitzStudy69j(d,local,coverage){
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    localAdequacyConfirmed:false,combinationTransferAllowed:false,dynamicDesignAllowed:false};
  try{
    const bound=coverage.constrainedBoundT;
    if(!(bound>0))throw Error('Kısıtlı kütle çözümü gerekli');
    const steps=[];
    for(const count of [8,16,32]){
      const r=verticalRitz69j(d,local,count);
      const modes=r.modes.map(({periodS,gamma,residual})=>({periodS,gamma,residual}));
      if(!modes.length||!modes.every(m=>Number.isFinite(m.periodS)&&m.periodS>0&&
        Number.isFinite(m.gamma)&&Number.isFinite(m.residual)&&m.residual>=0))
        throw Error('Geçersiz Ritz sonucu');
      const captured=modes.reduce((s,m)=>s+m.gamma*m.gamma,0);
      if(!(captured<=bound*(1+1e-5))||captured+1e-7*bound<(steps[0]?.capturedMassT??0))
        throw Error('İzdüşüm sınırı veya sıra hatası');
      const unresolved=modes.filter(m=>m.residual>=1e-6).length;
      const resolvedMassT=modes.filter(m=>m.residual<1e-6).reduce((s,m)=>s+m.gamma*m.gamma,0);
      steps.push({count,returned:modes.length,unresolved,resolvedMassT,resolvedRatio:resolvedMassT/bound,
        capturedMassT:captured,constrainedRatio:captured/bound,
        maxResidual:Math.max(...modes.map(m=>m.residual)),modes});
    }
    return {...locks,steps,status:steps.at(-1).unresolved?'UNRESOLVED':'RESIDUAL_CHECK_ONLY',
      scope:'Yerel Z yüküne özel Ritz yaklaşımı. Toplam izdüşüm yakınsamayan vektörleri içerir. resolvedRatio yalnız artık sınırını geçenleri sayar. Yaklaşık vektörler tasarım veya spektrum hesabında kullanılmaz.'};
  }catch(e){return {...locks,status:'BLOCKED',reason:e.message}}
}
