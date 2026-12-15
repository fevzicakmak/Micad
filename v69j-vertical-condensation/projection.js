// Both sides must use the same global constraint basis, including crossing MPCs.
function projectSides69j(d,sides,retained) {
  const {fullDofs:n,reducedDofs:nr} = d;
  const check = (ok,msg) => {if (!ok) throw Error('İzdüşüm: '+msg)};
  const index = i => Number.isInteger(i) && i>=0 && i<nr;
  const keep = new Set(retained);
  check(keep.size && keep.size===retained.length && retained.every(index),'Yerel DOF listesi');
  check(d.T.length===n && nr>0 && nr<=n,'Dönüşüm boyutu');
  const T = d.T.map(row=>{
    const t = new Map(row);
    check(t.size===row.length && row.every(([i,v])=>index(i)&&Number.isFinite(v)),'MPC satırı');
    return t;
  });
  function side(b) {
    check([b.mass,b.G,b.Q].every(v=>v.length===n),'Tam vektör boyutu');
    const upper = [];
    for (const [key,v] of b.K) {
      check(Number.isSafeInteger(key)&&key>=0&&key<n*n&&Number.isFinite(v),'Rijitlik girdisi');
      if (v!==0) upper.push([Math.floor(key/n)+1,key%n+1,v]);
    }
    const K = sparse63eRows(rigid68ur.project(n,T,upper).upper,nr);
    const M = Array.from({length:nr},()=>new Map());
    const G = new Float64Array(nr), Q = new Float64Array(nr);
    for (let i=0;i<n;i++) {
      const m = b.mass[i];
      check(Number.isFinite(m)&&m>=0&&Number.isFinite(b.G[i])&&Number.isFinite(b.Q[i]),'Kütle/yük');
      for (const [j,c] of T[i]) {
        G[j] += c*b.G[i];
        Q[j] += c*b.Q[i];
        if (m) for (const [k,h] of T[i]) if (j<=k) {
          const value = (M[j].get(k)??0)+m*c*h;
          M[j].set(k,value);
          M[k].set(j,value);
        }
      }
    }
    return {K,M,G,Q};
  }
  const local = side(sides.local), external = side(sides.external), errors = {K:0,M:0};
  for (const key of ['K','M']) {
    const ref = sparse63eRows(d[key],nr);
    for (let i=0;i<nr;i++) {
      const a=local[key][i], b=external[key][i], r=ref[i];
      for (const j of new Set([...a.keys(),...b.keys(),...r.keys()])) {
        const x=a.get(j)??0, y=b.get(j)??0, z=r.get(j)??0;
        check(!x || (keep.has(i)&&keep.has(j)),key+' yerel kapsam dışı');
        const err=Math.abs(x+y-z)/Math.max(1,Math.abs(z),Math.abs(x+y));
        check(err<1e-7,key+' toplam farkı '+err);
        errors[key]=Math.max(errors[key],err);
      }
    }
  }
  for (const key of ['G','Q']) for (let i=0;i<nr;i++) {
    check(Number.isFinite(local[key][i])&&Number.isFinite(external[key][i]),key+' taşması');
    check(keep.has(i)||local[key][i]===0,key+' yerel kapsam dışı');
  }
  return {local,external,errors};
}
