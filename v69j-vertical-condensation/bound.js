// Solve T' diag(m) T x = T' diag(m_local) rZ in the compatible range.
// Null-space components of x do not change f'x. No artificial rotational mass.
function verticalMassBound69j(d,local) {
  const check=(ok,msg)=>{if(!ok) throw Error('Kısıtlı kütle: '+msg)};
  const {reducedDofs:n,T,fullMassDiagonal:g}=d;
  const finite=Number.isFinite, vec=()=>new Float64Array(n);
  check(Number.isInteger(n)&&n>0&&n<=12000&&T.length===g.length&&g.length<=100000&&
    local.mass.length===g.length,'Boyut');
  const b=vec(),diag=vec(),rows=[];
  let upper=0,work=0;
  for(let i=0;i<T.length;i++){
    const w=g[i],m=local.mass[i],row=T[i];
    check(finite(w)&&finite(m)&&m>=0&&m<=w*(1+1e-8),'Kütle aidiyeti');
    const z=(d.translationAxes?d.translationAxes[i]:i%6)===2;
    if(z&&m)upper+=m*(m/w);
    const used=new Set();
    for(const [j,c] of row){
      check(Number.isInteger(j)&&j>=0&&j<n&&!used.has(j)&&finite(c),'Dönüşüm');
      used.add(j);
      diag[j]+=w*c*c;
      if(z)b[j]+=m*c;
      check(++work<=2000000,'Dönüşüm sınırı');
    }
    if(w&&row.length)rows.push([w,row]);
  }
  check(finite(upper)&&upper>0,'Yerel Z kütlesi');
  for(let j=0;j<n;j++)
    check(finite(diag[j])&&finite(b[j])&&(diag[j]>0||b[j]===0),'Sıfır köşegen');
  const dot=(x,y)=>x.reduce((s,v,j)=>s+v*y[j],0);
  const apply=x=>{
    work+=12*n;
    check(work<=30000000,"Vektör işlem sınırı");
    const y=vec();
    for(const [w,row] of rows){
      work+=2*row.length;
      check(work<=30000000,'İşlem sınırı');
      let t=0;
      for(const [j,c] of row)t+=c*x[j];
      for(const [j,c] of row)y[j]+=c*(w*t);
    }
    return y;
  };
  const scale=r=>r.map((v,j)=>diag[j]?v/diag[j]:0);
  const x=vec(), norm=Math.sqrt(dot(b,b));
  check(finite(norm)&&(norm>0||b.every(v=>v===0)),'Yük normu');
  let r=b.slice(),p=scale(r),rho=dot(r,p),iterations=0;
  const initial=rho;
  while(norm){
    check(iterations<Math.min(1200,4*n+10)&&finite(rho)&&rho>0,'Yakınsama');
    const q=apply(p),den=dot(p,q);
    check(den>0&&finite(den),'Kütle yönü');
    const alpha=rho/den;
    for(let i=0;i<n;i++){x[i]+=alpha*p[i];r[i]-=alpha*q[i]}
    iterations++;
    const z=scale(r),next=dot(r,z);
    if(next<=initial*1e-20&&Math.sqrt(dot(r,r))<=norm*1e-9)break;
    for(let i=0;i<n;i++)p[i]=z[i]+(next/rho)*p[i];
    rho=next;
  }
  const err=apply(x).map((v,j)=>v-b[j]);
  const residual=Math.sqrt(dot(err,err))/(norm||1),estimateT=dot(b,x);
  check(residual<=1e-8&&finite(estimateT)&&estimateT>=0&&estimateT<=upper*(1+1e-7),'Artık veya üst sınır');
  return {estimateT,residual,iterations,designAllowed:false};
}
