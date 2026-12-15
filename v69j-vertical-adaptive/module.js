// A response-based numerical check. No inference about code-level modal adequacy.
function verticalAdaptive69j(a,d,sys,local,cache=null){
  const steps=[],limit=0.01;
  const base={steps,limit,selectedCount:null,designAllowed:false,realDesignAllowed:false,
    combinationTransferAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,
    localAdequacyConfirmed:false,seed:sys.seed,
    scope:'Yerel +Z birim ivme. Yalnız üç sönümsüz deneme frekansında uç kuvveti kontrolü. Özmod yeterliliği ve deprem tasarımı kilitli.'};
  const need=(v,msg)=>{if(!v)throw Error(msg)};
  try{
    need(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&a.r.rcDesignAllowed===false,'Tanı kilidi');
    const members=a.els.filter(e=>e.element===sys.seed);
    need(members.length&&members.every(e=>e.kind==='frame'&&sys.parts.includes(e.id)),'Aday çubuk kapsamı');
    function ends(x){
      need(x.length===d.reducedDofs&&x.every(Number.isFinite),'İndirgenmiş vektör');
      return members.map(e=>{
        const v=e.dofs.map(i=>d.T[i-1].reduce((s,[j,c])=>s+c*x[j],0));
        const u=Array.from({length:4},(_,i)=>e.axes.map(row=>sparse63eDot(row,v.slice(3*i,3*i+3)))).flat();
        const y=e.Klocal.map((row,i)=>sparse63eDot(row,u)*(i<6?-1:1));
        need(y.length===12&&y.every(Number.isFinite),'Uç kuvvetleri');
        return y;
      });
    }
    const refs=[0.5,1,2].map(hz=>{
      try{
        const {x,residual}=directAdaptive69j(d,local,hz);
        need(residual<1e-6,'Dinamik denge');
        return {hz,direct:ends(x),residual};
      }catch(e){return {hz,status:'BLOCKED',reason:e.message}}
    });
    let previous=null;
    for(const count of [8,16,32]){
      const r=cache?.get(count)??verticalRitz69j(d,local,count);
      need(r.vectors.length===r.modes.length&&r.modes.length>0,'Ritz kapsamı');
      const cases=refs.map(ref=>{
        if(ref.status==='BLOCKED')return ref;
        const {hz,direct,residual}=ref,w2=(2*Math.PI*hz)**2;
        const x=new Float64Array(d.reducedDofs);
        for(const [i,m] of r.modes.entries()){
          const den=m.lambda-w2;
          need(Number.isFinite(den)&&den>1e-8*m.lambda,'Ritz rezonansı');
          const c=m.gamma/den;
          for(let j=0;j<x.length;j++)x[j]+=c*r.vectors[i][j];
        }
        const forces=ends(x);
        const parts=members.map((e,i)=>({id:e.id,direct:direct[i],ritz:forces[i]}));
        const components=['N','Vy','Vz','T','My','Mz'].map((name,i)=>{
          let peak=0,diff=0;
          for(const p of parts)for(const j of [i,i+6]){
            peak=Math.max(peak,Math.abs(p.direct[j]));
            diff=Math.max(diff,Math.abs(p.direct[j]-p.ritz[j]));
          }
          return {name,peak,diff,ratio:diff/Math.max(1e-8,peak)};
        });
        const error=Math.max(...components.map(c=>c.ratio));
        need(Number.isFinite(error),'Sonlu olmayan hata');
        return {hz,residual,parts,components,error,status:'CHECKED'};
      });
      const blocked=cases.some(c=>c.status==='BLOCKED');
      const step={count,returned:r.modes.length,cases,pass:!blocked&&cases.every(c=>c.error<=limit)};
      steps.push(step);
      if(blocked)return {...base,status:'BLOCKED'};
      if(step.pass&&previous?.pass&&step.returned>previous.returned)
        return {...base,status:'RESPONSE_ONLY',selectedCount:step.returned};
      previous=step;
    }
    return {...base,status:'UNRESOLVED'};
  }catch(e){return {...base,status:'BLOCKED',reason:e.message}}
}
