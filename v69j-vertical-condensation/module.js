// S_RR u and condensed load vectors, without forming a dense interface matrix.
const verticalCondensation69j=(()=>{
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    dynamicDesignAllowed:false,combinationTransferAllowed:false,
    localAdequacyConfirmed:false,impedanceConfirmed:false};
  const need=(v,m)=>{if(!v)throw Error(m)};
  function probe({local,external},retained,u,hz){
    const n=external.K.length,w2=(2*Math.PI*hz)**2;
    need(n>0&&n<=12000&&hz>=0&&Number.isFinite(w2),'Boyut veya frekans');
    const set=new Set(retained),E=[],idx=new Map();
    need(set.size===retained.length&&u.length===set.size&&u.some(x=>x!==0)&&
      u.every(Number.isFinite)&&retained.every(i=>Number.isInteger(i)&&i>=0&&i<n),'Deneme vektörü');
    for(let i=0;i<n;i++)if(!set.has(i)){idx.set(i,E.length);E.push(i)}
    need(E.length,'Dış koordinat yok');
    const mul=(side,x)=>{
      const k=sparse63eMV(side.K,x),m=sparse63eMV(side.M,x);
      return k.map((v,i)=>v-w2*m[i]);
    };
    const scale=E.map(i=>{
      const k=external.K[i].get(i);
      need(k>0&&Number.isFinite(k),'Dış rijitlik');
      return 1/Math.sqrt(k);
    });
    const A=E.map((i,p)=>{
      const row=new Map();
      for(const [B,c] of [[external.K,1],[external.M,-w2]])
        for(const [j,v] of B[i])if(idx.has(j)){
          const q=idx.get(j);
          row.set(q,(row.get(q)??0)+scale[p]*v*c*scale[q]);
        }
      return row;
    });
    const factor=contact61rFactor(A,0,{work:0,limit:60000000,stored:0,factors:0,peak:0});
    need(factor,'Dış blok pozitif tanımlı değil veya rezonansa yakın');
    let residual=0;
    // Return b_R - D_RE D_EE^-1 b_E. Reuse one factor for action, G and Q.
    function eliminate(b){
      const z=contact61rBack(factor,Float64Array.from(E,(i,j)=>scale[j]*b[i]));
      need(z,'Dış çözüm');
      const x=new Float64Array(n);
      E.forEach((i,j)=>x[i]=z[j]*scale[j]);
      const y=mul(external,x);
      const err=Math.hypot(...E.map(i=>b[i]-y[i]))/Math.max(1e-14,Math.hypot(...E.map(i=>b[i])));
      need(err<1e-6,'Dış denge hatası');
      residual=Math.max(residual,err);
      return retained.map(i=>b[i]-y[i]);
    }
    const x=new Float64Array(n),pick=v=>retained.map(i=>v[i]);
    retained.forEach((i,j)=>x[i]=u[j]);
    const result={localAction:pick(mul(local,x)),externalAction:eliminate(mul(external,x)),
      localG:pick(local.G),localQ:pick(local.Q),externalG:eliminate(external.G),externalQ:eliminate(external.Q)};
    need(Object.values(result).every(a=>a.every(Number.isFinite)),'Sonlu olmayan sonuç');
    return {...locks,...result,hz,u,residual,status:'CHECKED'};
  }
  function run(a,source,sub,modes){
    const systems=[],out={...locks,systems,skipped:sub.systems.slice(4).map(s=>s.seed)};
    if(!sub.systems.length)return {...out,status:'NO_CANDIDATE'};
    try{
      const d=modal69e.prepare(a.r,a.m),loads=partitionLoads69j(a,source);
      const nodes=new Map(a.m.nodes.map(n=>[n.id,n]));
      for(const sys of sub.systems.slice(0,4)){
        const sides=verticalPartition69j.assemble(a,loads,sys);
        const keep=new Set(),v=new Map();
        for(const id of sys.nodeIds)for(const i of nodes.get(id).dofs)
          for(const [j,c] of d.T[i-1])if(c){
            keep.add(j);
            if(d.translationAxes[i-1]===2)v.set(j,(v.get(j)??0)+c);
          }
        const retained=[...keep].sort((a,b)=>a-b),u=retained.map(i=>v.get(i)??0);
        const projected=projectSides69j(d,sides,retained);
        const cases=[0,0.5].map(hz=>{
          try{return probe(projected,retained,u,hz)}
          catch(e){return {...locks,hz,status:'BLOCKED',reason:e.message}}
        });
        const coverage=modes?verticalCoverage69j(sides.local,modes,d.fullMassDiagonal):null;
        if(coverage){
          try{
            const bound=verticalMassBound69j(d,sides.local);
            need(coverage.capturedMassT<=bound.estimateT*(1+1e-5)+1e-10,'Kısıtlı izdüşüm aşıldı');
            coverage.bound=bound;
            coverage.constrainedBoundT=bound.estimateT;
            coverage.constrainedRatio=bound.estimateT>0?coverage.capturedMassT/bound.estimateT:null;
            coverage.scope='Yerel Z yükünün mevcut global modlara izdüşümü. Kısıtlı kütle tahminidir. Yeterlilik kararı verilmez.';
          }catch(e){coverage.bound={...locks,status:'BLOCKED',reason:e.message}}
        }
        systems.push({seed:sys.seed,retained,errors:projected.errors,cases,coverage});
      }
      return {...out,status:systems.every(s=>s.cases.every(c=>c.status==='CHECKED'))?'CHECKED':'BLOCKED'};
    }catch(e){return {...out,systems:[],status:'BLOCKED',reason:e.message}}
  }
  return {probe,run};
})();
