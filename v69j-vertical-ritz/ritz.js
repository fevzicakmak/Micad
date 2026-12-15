// One local vertical excitation on the constrained global model. Ritz vectors
// represent that load and need not span repeated or unexcited eigenspaces.
function verticalRitz69j(d,local,count=16) {
  const check=(ok,msg)=>{if(!ok)throw Error('Düşey Ritz: '+msg)};
  const {reducedDofs:n,fullDofs:N,T,fullMassDiagonal:g,translationAxes:axes}=d;
  const finite=Number.isFinite,dot=sparse63eDot,mv=sparse63eMV;
  check(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false,'Tanı kilidi');
  check(Number.isInteger(n)&&n>0&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=120000,'Boyut');
  check(Number.isInteger(count)&&count>=1&&count<=42,'1–42 Ritz vektörü');
  check([T,g,axes,local.mass].every(v=>v.length===N),'Tam kütle boyutu');
  const K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n),f=new Float64Array(n);
  const budget={work:0,limit:240000000,stored:0,factors:0,peak:0};
  const charge=w=>{budget.work+=w;check(budget.work<=budget.limit,'İşlem sınırı')};
  let referenceMassT=0,upperBoundT=0;
  // Reconstruct the reduced mass to guard against a stale transform.
  const ref=Array.from({length:n},()=>new Map());
  for(let i=0;i<N;i++){
    const m=local.mass[i],w=g[i],row=T[i];
    check(finite(m)&&finite(w)&&m>=0&&m<=w*(1+1e-8)&&[-1,0,1,2].includes(axes[i]),'Kütle veya eksen');
    charge(row.length*row.length+1);
    check(budget.work<=20000000&&new Map(row).size===row.length&&
      row.every(([j,c])=>Number.isInteger(j)&&j>=0&&j<n&&finite(c)),'MPC dönüşümü');
    if(!w)continue;
    if(axes[i]===2){
      referenceMassT+=m;upperBoundT+=m*(m/w);
      for(const [j,c] of row)f[j]+=m*c;
    }
    for(const [j,c] of row)for(const [k,b] of row)
      ref[j].set(k,(ref[j].get(k)??0)+w*c*b);
  }
  for(let i=0;i<n;i++)for(const j of new Set([...ref[i].keys(),...M[i].keys()])){
    const a=ref[i].get(j)??0,b=M[i].get(j)??0;
    const s=Math.sqrt((ref[i].get(i)??0)*(ref[j].get(j)??0));
    check(finite(s)&&Math.abs(a-b)<=1e-10*Math.max(s,Math.abs(a),Math.abs(b)),'M ile T uyuşmuyor');
  }
  check(finite(upperBoundT)&&upperBoundT>0&&f.every(finite)&&f.some(v=>v!==0),'Etkin yerel Z yükü yok');
  const S=Float64Array.from(K,(row,i)=>{
    check(row.get(i)>0,'Pozitif rijitlik köşegeni');return 1/Math.sqrt(row.get(i));
  });
  const scale=A=>A.map((row,i)=>new Map([...row].map(([j,v])=>[j,S[i]*v*S[j]])));
  const A=scale(K),B=scale(M),factor=contact61rFactor(A,0,budget);
  check(factor,'Pozitif tanımlı rijitlik gerekli');
  const Q=[],AQ=[],BQ=[],nnz=2*(d.K.length+d.M.length);
  let rhs=f.map((v,i)=>v*S[i]),breakdown=false;
  for(let k=0;k<Math.min(n,count);k++){
    charge(2*budget.stored+4*nnz+(12*k+10)*n);
    const v=contact61rBack(factor,rhs);
    check(v&&v.every(finite),'Ters çözüm');
    let av=mv(A,v);
    const original=dot(v,av);
    check(finite(original)&&original>=0,'Enerji');
    for(let pass=0;pass<2;pass++){
      for(let j=0;j<k;j++){
        const c=dot(Q[j],av);
        for(let i=0;i<n;i++){v[i]-=c*Q[j][i];av[i]-=c*AQ[j][i]}
      }
      av=mv(A,v);
    }
    const energy=dot(v,av);
    check(finite(energy)&&energy>=0,'Dikleşme');
    if(energy<=original*1e-20){breakdown=true;break}
    const norm=Math.sqrt(energy);
    for(let i=0;i<n;i++){v[i]/=norm;av[i]/=norm}
    Q.push(v);AQ.push(av);
    rhs=mv(B,v);BQ.push(rhs);
  }
  check(Q.length,'Arama yönü yok');
  charge(Q.length*(nnz+n*(6*Q.length+12)));
  const H=Q.map((q,i)=>Q.map((r,j)=>{
    check(Math.abs(dot(q,AQ[j])-(i===j?1:0))<1e-6,'K dikliği');
    return (dot(q,BQ[j])+dot(r,BQ[i]))/2;
  }));
  const modes=[],vectors=[];
  let capturedMassT=0,massOrthError=0;
  for(const e of modal63dEigen(H).reverse()){
    check(finite(e.value)&&e.value>0,'Pozitif Ritz değeri gerekli');
    const v=new Float64Array(n);
    for(let j=0;j<Q.length;j++)for(let i=0;i<n;i++)v[i]+=e.vector[j]*Q[j][i]*S[i];
    const norm=Math.sqrt(dot(v,mv(M,v)));
    check(finite(norm)&&norm>0,'Modal kütle');
    for(let i=0;i<n;i++)v[i]/=norm;
    const m=mv(M,v),k=mv(K,v),lambda=dot(v,k),gamma=dot(v,f);
    const diff=k.map((x,i)=>x-lambda*m[i]);
    const residual=Math.sqrt(dot(diff,diff))/(Math.sqrt(dot(k,k))+lambda*Math.sqrt(dot(m,m)));
    check(finite(lambda)&&lambda>0&&finite(residual)&&finite(gamma),'Özçift');
    for(const u of vectors)massOrthError=Math.max(massOrthError,Math.abs(dot(u,m)));
    massOrthError=Math.max(massOrthError,Math.abs(dot(v,m)-1));
    check(massOrthError<1e-6,'M dikliği');
    vectors.push(v);
    capturedMassT+=gamma*gamma;
    modes.push({mode:modes.length+1,lambda,periodS:2*Math.PI/Math.sqrt(lambda),
      gamma,effectiveMassT:gamma*gamma,residual,converged:residual<1e-6});
  }
  check(capturedMassT<=upperBoundT*(1+1e-6),'Kütle sınırı');
  return {modes,capturedMassT,referenceMassT,upperBoundT,requested:count,breakdown,
    massOrthError,work:budget.work,designAllowed:false,realDesignAllowed:false,
    rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,
    localAdequacyConfirmed:false,scope:'Yerel Z yüküne özgü global Ritz uzayı. Yakınsamayan vektörler dahil izdüşüm kütlesi. Tasarım kilitli.'};
}
