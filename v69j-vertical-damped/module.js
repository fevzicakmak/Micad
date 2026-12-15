// Complex symmetric elimination in the static minimum-degree order.
// Symmetry here is transpose, not conjugate transpose.
function dampedSolve69j(K,M,order,S,f,w,alpha,beta,budget){
  const n=f.length,rows=Array.from({length:n},()=>new Map()),rank=new Int32Array(n);
  order.forEach((i,k)=>rank[i]=k);
  const b=Float64Array.from(order,i=>f[i]*S[i]),c=new Float64Array(n);
  let stored=0;
  for(const i of order)for(const j of new Set([...K[i].keys(),...M[i].keys()])){
    if(rank[j]<rank[i])continue;
    const k=K[i].get(j)??0,m=M[i].get(j)??0,t=S[i]*S[j];
    rows[rank[i]].set(rank[j],[(k-w*w*m)*t,w*(alpha*m+beta*k)*t]);stored++;
  }
  for(let p=0;p<n;p++){
    const row=rows[p],[a,h]=row.get(p)??[0,0],den=a*a+h*h;
    if(!(den>1e-22&&Number.isFinite(den)))throw Error('Karmaşık pivot');
    row.delete(p);
    if((budget.left-=row.size**2+1)<0)throw Error('İşlem sınırı');
    const x=(b[p]*a+c[p]*h)/den,y=(c[p]*a-b[p]*h)/den;
    for(const [i,[r,s]] of row){
      b[i]-=r*x-s*y;c[i]-=r*y+s*x;
      const u=(r*a+s*h)/den,v=(s*a-r*h)/den;
      const target=rows[i];
      for(const [j,[t,z]] of row)if(j>=i){
        let e=target.get(j);
        if(!e){
          if(++stored>1200000)throw Error('Dolgu sınırı');
          target.set(j,e=[0,0]);
        }
        e[0]-=u*t-v*z;e[1]-=v*t+u*z;
      }
    }
    b[p]=x;c[p]=y;
    for(const e of row.values()){
      const [r,s]=e;e[0]=(r*a+s*h)/den;e[1]=(s*a-r*h)/den;
    }
  }
  const real=new Float64Array(n),imag=new Float64Array(n);
  for(let p=n-1;p>=0;p--){
    for(const [i,[u,v]] of rows[p]){
      b[p]-=u*b[i]-v*c[i];c[p]-=u*c[i]+v*b[i];
    }
    real[order[p]]=S[order[p]]*b[p];imag[order[p]]=S[order[p]]*c[p];
  }
  const [kr,ki,mr,mi]=[K,M].flatMap(A=>[real,imag].map(x=>sparse63eMV(A,x)));
  let sum=0;
  for(let i=0;i<n;i++){
    sum+=(kr[i]-w*w*mr[i]-w*(alpha*mi[i]+beta*ki[i])-f[i])**2;
    sum+=(ki[i]-w*w*mi[i]+w*(alpha*mr[i]+beta*kr[i]))**2;
  }
  const residual=Math.sqrt(sum)/sparse63eNorm(f);
  if(!(residual<1e-6))throw Error('Karmaşık denge');
  return {real,imag,residual};
}
function verticalDamped69j(a,d,sys,local,cache){
  const locks={designAllowed:false,realDesignAllowed:false,localAdequacyConfirmed:false,
    rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false};
  const need=(v,msg)=>{if(!v)throw Error(msg)};
  try{
    need(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&a.r.rcDesignAllowed===false,'Kilit');
    const n=d.reducedDofs;
    need(n>0&&n<=12000,'Boyut');
    const r=cache?.get(32)??verticalRitz69j(d,local,32);
    const first=Math.sqrt(Math.min(...r.modes.map(m=>m.lambda)));
    const peak=Math.sqrt(r.modes.reduce((a,b)=>a.effectiveMassT>b.effectiveMassT?a:b).lambda);
    need(first>0&&Number.isFinite(peak),'Ritz frekansı');
    const K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n),f=new Float64Array(n);
    const S=Float64Array.from(K,(row,i)=>1/Math.sqrt(row.get(i)));
    d.T.forEach((row,i)=>{if(d.translationAxes[i]===2)for(const [j,t] of row)f[j]+=t*local.mass[i]});
    const scaled=K.map((row,i)=>new Map([...row].map(([j,v])=>[j,v*S[i]*S[j]])));
    const factor=contact61rFactor(scaled,0,{work:0,limit:60000000,stored:0,factors:0,peak:0});
    need(factor&&sparse63eNorm(f)>0,'Rijitlik veya yük');
    const members=a.els.filter(e=>e.element===sys.seed);
    need(members.length&&members.every(e=>e.kind==='frame'&&sys.parts.includes(e.id)),'Aday');
    function ends(e,x){
      const v=e.dofs.map(i=>d.T[i-1].reduce((s,[j,t])=>s+t*x[j],0));
      const u=Array.from({length:4},(_,i)=>e.axes.map(row=>sparse63eDot(row,v.slice(3*i,3*i+3)))).flat();
      const y=e.Klocal.map((row,i)=>sparse63eDot(row,u)*(i<6?-1:1));
      need(y.length===12&&y.every(Number.isFinite),'Kuvvet');
      return y;
    }
    const cases=[],budget={left:120000000};
    for(const ratio of [.02,.05]){
      const beta=2*ratio/(first+peak),alpha=beta*first*peak;
      for(const w of [first,.99*peak,peak,1.01*peak]){
        const {real,imag,residual}=dampedSolve69j(K,M,factor.order,S,f,w,alpha,beta,budget);
        const parts=members.map(e=>({id:e.id,real:ends(e,real),imag:ends(e,imag)}));
        cases.push({ratio,hz:w/(2*Math.PI),alpha,beta,residual,parts,status:'CHECKED'});
      }
    }
    return {...locks,status:'DIAGNOSTIC',cases,seed:sys.seed,
      scope:'Rayleigh sönümü. Frekanslar yaklaşık Ritz değerlerinden seçildi. Birim ivme deneyi, tasarım kilitli.'};
  }catch(e){return {...locks,status:'BLOCKED',reason:e.message,cases:[]}}
}
