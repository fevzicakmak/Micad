// Reintegrate the original line and surface intensities over each actual mesh part.
// Never split the assembled nodal mass equally between adjoining parts.
function partitionLoads69j({m,els},source) {
  const need = (ok,msg) => { if (!ok) throw Error('Parça yükleri: '+msg) };
  const {g,psi,diagonal} = m.mass;
  need(Number.isFinite(g) && g>0 && Number.isFinite(psi) && psi>=0 && psi<=1,'Kütle katsayıları');
  need(source.records.every(x=>x.mass===true && ['line','surface'].includes(x.kind)
    && x.q[0]===0 && x.q[1]===0),'Yalnız kütleye katılan düşey yayılı yükler');
  need(new Set(source.materials.map(x=>x.element)).size===source.materials.length,'Tekrarlı malzeme');
  need(els.length && els.every(e=>['frame','shell'].includes(e.kind)),'Parça türü');
  // The original source.G/Q are on the unsplit grid. Compare on the remeshed grid.
  const ledger = sections68tc.ledger({n:m.n},els,{...source,G:m.F.G,Q:m.F.Q});
  const assembled = Array(m.n).fill(0), result = new Map();
  for (const {id,dofs,G,Q} of [...ledger.frames,...ledger.shells]) {
    const mass = [];
    need(dofs.length%6===0,'Düğüm boyutu');
    for (let i=2;i<dofs.length;i+=6) {
      const t = -(G[i]+psi*Q[i])/g;
      need(Number.isFinite(t) && t>=0,'Geçersiz yerel kütle');
      mass.push(t,t,t,0,0,0);
    }
    dofs.forEach((d,i)=>assembled[d-1]+=mass[i]);
    result.set(id,{G,Q,mass});
  }
  for (const [key,expected] of [['G',m.F.G],['Q',m.F.Q],['mass',diagonal]]) {
    const actual = key==='mass' ? assembled : ledger[key];
    need(expected.length===m.n && actual.every((v,i)=>Number.isFinite(v) &&
      Math.abs(v-expected[i])<=1e-9*Math.max(1,Math.abs(v))),key+' montaj farkı');
  }
  return result;
}
