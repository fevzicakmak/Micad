// Positive-definite branch only. Scale by the static diagonal so cancellation
// in K - omega² M remains visible to the pivot test. No frequency shift.
function directAdaptive69j(d,local,hz){
  const check=(ok,msg)=>{if(!ok)throw Error('Doğrudan dinamik çözüm: '+msg)};
  const {reducedDofs:n,fullDofs:N,T,translationAxes:axes,fullMassDiagonal:g}=d;
  const finite=Number.isFinite,w2=(2*Math.PI*hz)**2;
  check(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false,'Tanı kilidi');
  check(finite(hz)&&hz>=0&&finite(w2),'Frekans');
  check(Number.isInteger(n)&&n>0&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=120000&&
    [T,axes,g,local.mass].every(x=>x.length===N),'Boyut');
  const K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n),f=new Float64Array(n);
  const ref=Array.from({length:n},()=>new Map());
  let work=0;
  for(let i=0;i<N;i++){
    const m=local.mass[i],w=g[i],row=T[i];
    check(finite(m)&&finite(w)&&m>=0&&m<=w*(1+1e-8)&&[-1,0,1,2].includes(axes[i]),'Kütle veya eksen');
    work+=row.length*row.length;
    check(work<=20000000&&new Map(row).size===row.length&&
      row.every(([j,c])=>Number.isInteger(j)&&j>=0&&j<n&&finite(c)),'MPC dönüşümü');
    if(!w)continue;
    for(const [j,c] of row){
      if(axes[i]===2)f[j]+=m*c;
      for(const [k,b] of row)ref[j].set(k,(ref[j].get(k)??0)+w*c*b);
    }
  }
  const norm=sparse63eNorm(f);
  check(finite(norm)&&norm>0,'Yerel düşey uyarı');
  const S=Float64Array.from(K,(row,i)=>{
    check(row.get(i)>0,'Rijitlik köşegeni');return 1/Math.sqrt(row.get(i));
  });
  const A=K.map((row,i)=>{
    const a=new Map();
    for(const j of new Set([...row.keys(),...M[i].keys(),...ref[i].keys()])){
      const m=M[i].get(j)??0,r=ref[i].get(j)??0;
      const s=Math.sqrt((ref[i].get(i)??0)*(ref[j].get(j)??0));
      check(finite(s)&&Math.abs(m-r)<=1e-10*Math.max(s,Math.abs(m),Math.abs(r)),'Kütle dönüşümü');
      const v=((row.get(j)??0)-w2*m)*S[i]*S[j];
      check(finite(v),'Matris taşması');
      if(v!==0)a.set(j,v);
    }
    check(a.get(i)>1e-9,'Rezonans veya pozitif olmayan dinamik rijitlik');
    return a;
  });
  const factor=contact61rFactor(A,0,{work,limit:80000000,stored:0,factors:0,peak:0});
  check(factor&&factor.min>1e-9,'Rezonans veya belirsiz dinamik pivot');
  const z=contact61rBack(factor,f.map((v,i)=>v*S[i]));
  check(z,'Geri çözüm');
  const x=z.map((v,i)=>v*S[i]),mx=sparse63eMV(M,x),kx=sparse63eMV(K,x);
  const residual=sparse63eNorm(kx.map((v,i)=>v-w2*mx[i]-f[i]))/norm;
  check(x.every(finite)&&residual<1e-6,'Dinamik denge');
  return {x,residual,designAllowed:false};
}
