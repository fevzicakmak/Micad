// Apply a Schur complement without materializing its dense matrix.
const verticalImpedance69j = (() => {
  const need=(ok,msg)=>{if(!ok)throw Error(msg)};
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    combinationTransferAllowed:false,localAdequacyConfirmed:false,impedanceConfirmed:false};
  function probe(d,dofs,hz,prescribed) {
    const n=d.reducedDofs;
    need(d.realDesignAllowed===false && d.dynamicDesignAllowed===false && d.rcDesignAllowed===false,'Kilitli model gerekli');
    need(Number.isInteger(n)&&n>0&&n<=12000&&d.T.length===d.fullDofs,'Boyut');
    need(Number.isFinite(hz)&&hz>=0&&Number.isFinite((2*Math.PI*hz)**2),'Frekans');
    need(dofs.length&&new Set(dofs).size===dofs.length,'Tekil DOF');
    const keep=new Set(), vertical=new Map();
    for(const i of dofs){
      need(Number.isInteger(i)&&i>=1&&i<=d.fullDofs,'DOF aralığı');
      for(const [j,c] of d.T[i-1]){
        need(Number.isInteger(j)&&j>=0&&j<n&&Number.isFinite(c),'MPC dönüşümü');
        if(!c)continue;
        keep.add(j);
        if(d.translationAxes[i-1]===2)vertical.set(j,(vertical.get(j)||0)+c);
      }
    }
    const retained=[...keep].sort((a,b)=>a-b), outside=new Map();
    for(let j=0;j<n;j++)if(!keep.has(j))outside.set(j,outside.size);
    const u=prescribed??retained.map(j=>vertical.get(j)||0);
    need(retained.length&&Array.isArray(u)&&u.length===retained.length&&u.every(Number.isFinite)&&u.some(x=>x!==0),'Sıfır veya geçersiz deneme vektörü');
    const D=sparse63eRows(d.K,n), M=sparse63eRows(d.M,n), w2=(2*Math.PI*hz)**2;
    const scale=Array.from(D,(row,i)=>{
      const k=row.get(i);
      need(k>0,'Rijitlik köşegeni');
      for(const [j,m] of M[i])row.set(j,(row.get(j)??0)-w2*m);
      return 1/Math.sqrt(k);
    });
    const x=new Float64Array(n);
    retained.forEach((i,j)=>x[i]=u[j]);
    const direct=sparse63eMV(D,x);
    const ext=[...outside.keys()];
    if(ext.length){
      const A=ext.map(i=>{
        const row=new Map();
        for(const [j,v] of D[i])if(outside.has(j))row.set(outside.get(j),v*scale[i]*scale[j]);
        return row;
      });
      const factor=contact61rFactor(A,0,{work:0,limit:60000000,stored:0,factors:0,peak:0});
      need(factor,'Dış blok pozitif tanımlı değil veya rezonansa yakın');
      const z=contact61rBack(factor,Float64Array.from(ext,i=>-direct[i]*scale[i]));
      need(z,'Dış denge çözümü');
      ext.forEach((i,j)=>x[i]=scale[i]*z[j]);
    }
    const y=sparse63eMV(D,x), reaction=retained.map(i=>y[i]);
    const residual=Math.hypot(...ext.map(i=>y[i]))/Math.max(1e-14,Math.hypot(...ext.map(i=>direct[i])));
    need(residual<1e-6&&reaction.every(Number.isFinite),'Dış denge kalıntısı');
    return {...locks,hz,retained,u,reaction,correction:retained.map(i=>y[i]-direct[i]),
      exteriorCount:ext.length,residual,status:ext.length?'CONDENSED':'NO_EXTERIOR'};
  }
  function run(a,sub){
    const systems=[];
    if(sub.systems.length){
      const d=modal69e.prepare(a.r,a.m), nodes=new Map(sub.nodes.map(n=>[n.id,n.dofs]));
      for(const s of sub.systems.slice(0,4)){
        const ids=s.nodeIds.flatMap(id=>nodes.get(id));
        const cases=[0,0.5].map(hz=>{
          try{return probe(d,ids,hz)}
          catch(err){return {...locks,hz,status:'BLOCKED',reason:err.message}}
        });
        systems.push({seed:s.seed,cases});
      }
    }
    return {...locks,systems,skipped:sub.systems.slice(4).map(s=>s.seed),
      scope:'İlk dört aday için global yoğunlaştırılmış operatör denemesi. Dış yük sıfır. Yerel eleman rijitliğine eklenmez.'};
  }
  return {probe,run};
})();
