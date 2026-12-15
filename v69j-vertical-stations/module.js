// Static unit Z acceleration of only the selected member assembly.
// Compare direct and modal elastic actions in local frame coordinates.
function verticalStations69j(a,d,sys,local,modes){
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    dynamicDesignAllowed:false,localAdequacyConfirmed:false,combinationTransferAllowed:false};
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  try{
    check(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&a.r.rcDesignAllowed===false,'Tanı kilidi');
    const n=d.reducedDofs,N=d.fullDofs;
    check(n>0&&n<=12000&&N===local.mass.length&&N===d.T.length&&modes.length>0,'Boyut');
    const K=sparse63eRows(d.K,n),f=new Float64Array(n);
    const scale=Float64Array.from(K,(row,i)=>{
      const k=row.get(i);
      check(k>0,'Rijitlik köşegeni');
      return 1/Math.sqrt(k);
    });
    for(let i=0;i<N;i++){
      const m=local.mass[i];
      check(m>=0&&m<=d.fullMassDiagonal[i]*(1+1e-8),'Kütle aidiyeti');
      if(d.translationAxes[i]===2&&m)for(const [j,c] of d.T[i])f[j]+=c*m;
    }
    check(sparse63eNorm(f)>0,'Uyarı sıfır');
    const S=K.map((r,i)=>new Map([...r].map(([j,v])=>[j,v*scale[i]*scale[j]])));
    const factor=contact61rFactor(S,0,{work:0,limit:60000000,stored:0,factors:0,peak:0});
    check(factor,'Doğrudan çözüm');
    const z=contact61rBack(factor,f.map((x,i)=>x*scale[i]));
    check(z,'Geri çözüm');
    const exact=z.map((x,i)=>x*scale[i]);
    const residual=sparse63eNorm(sparse63eMV(K,exact).map((x,i)=>x-f[i]))/sparse63eNorm(f);
    check(residual<1e-6,'Statik denge');
    const expand=x=>d.T.map(row=>row.reduce((s,[j,c])=>s+c*x[j],0));
    const direct=expand(exact),modal=new Float64Array(N);
    for(const q of modes){
      check(q.fullVector.length===N&&q.lambda>0&&Number.isFinite(q.lambda),'Mod verisi');
      let gamma=0;
      for(let i=0;i<N;i++)if(d.translationAxes[i]===2)gamma+=q.fullVector[i]*local.mass[i];
      for(let i=0;i<N;i++)modal[i]+=q.fullVector[i]*gamma/q.lambda;
    }
    const members=a.els.filter(e=>e.element===sys.seed);
    check(members.length&&members.every(e=>e.kind==='frame'&&sys.parts.includes(e.id)),'Yalnız aday çubuk parçaları');
    const force=(e,x)=>{
      const v=e.dofs.map(j=>x[j-1]);
      const u=Array.from({length:4},(_,i)=>e.axes.map(row=>sparse63eDot(row,v.slice(3*i,3*i+3)))).flat();
      const y=e.Klocal.map((row,i)=>sparse63eDot(row,u)*(i<6?-1:1));
      check(y.length===12&&y.every(Number.isFinite),'Uç kuvvetleri');
      return y;
    };
    const parts=members.map(e=>({id:e.id,parent:e.parent??e.id,direct:force(e,direct),modal:force(e,modal)}));
    const components=['N','Vy','Vz','T','My','Mz'].map((name,i)=>{
      const peak=key=>Math.max(...parts.flatMap(p=>[i,i+6].map(j=>Math.abs(key(p,j)))));
      const reference=peak((p,j)=>p.direct[j]);
      const maxDifference=peak((p,j)=>p.direct[j]-p.modal[j]);
      return {name,unit:i<3?'kN':'kNm',reference,maxDifference,
        normalized:reference>1e-8?maxDifference/reference:null};
    });
    return {...locks,status:'DIAGNOSTIC',seed:sys.seed,count:modes.length,residual,parts,components,
      scope:'Yerel +Z 1 m/s² statik birim ivme. Global mod toplamı ve doğrudan elastik I/J uç kuvvetleri. Deprem talebi değildir.'};
  }catch(e){return {...locks,status:'BLOCKED',reason:e.message}}
}
