// A physical member is indivisible. Coincidence in XYZ is not a connection.
const verticalSubstructure69j = (() => {
  const check = (ok, message) => { if (!ok) throw Error('Alt ağ: ' + message) };
  const validId = x => (typeof x === 'string' && x.trim()) || Number.isSafeInteger(x);
  const locks = {
    realDesignAllowed:false, rcDesignAllowed:false, dynamicDesignAllowed:false,
    designAllowed:false, combinationTransferAllowed:false, localAdequacyConfirmed:false,
    impedanceConfirmed:false
  };

  function extract({m,els,r = {}}, rows) {
    const byDof = new Map(), nodes = new Map(), members = new Map(), partIds = new Set();
    const mass = m.mass.nodal;
    check(m.nodes.length && mass.length === m.nodes.length, 'Kütle boyutu');
    for (const [i,n] of m.nodes.entries()) {
      check(validId(n.id) && !nodes.has(n.id), 'Düğüm kimliği');
      check(n.xyzM.length === 3 && n.xyzM.every(Number.isFinite), '3B koordinat');
      check(Number.isFinite(mass[i]) && mass[i] >= 0, 'Düğüm kütlesi');
      const node = {id:n.id, xyzM:n.xyzM, dofs:n.dofs, massT:mass[i], owners:new Set()};
      nodes.set(n.id,node);
      check(n.dofs.length === 6, 'Düğüm serbestlikleri');
      for (const d of n.dofs) {
        check(Number.isSafeInteger(d) && d > 0 && !byDof.has(d) &&
              (m.n == null || d <= m.n), 'Tekil DOF');
        byDof.set(d,node);
      }
    }
    check(m.n == null || m.n === byDof.size, 'DOF kapsamı');
    for (const row of rows) {
      check(validId(row.element) && !members.has(row.element), 'Fiziksel kimlik');
      members.set(row.element,{parts:[], nodes:new Set()});
    }
    for (const e of els) {
      const member = members.get(e.element);
      check(member && validId(e.id) && !partIds.has(e.id), 'Parça aidiyeti');
      partIds.add(e.id);
      member.parts.push(e.id);
      check(e.dofs.length && new Set(e.dofs).size === e.dofs.length, 'Parça DOF');
      for (const d of e.dofs) {
        const node = byDof.get(d);
        check(node, 'Tanımsız parça DOF');
        node.owners.add(e.element);
        member.nodes.add(node);
      }
    }
    for (const member of members.values()) check(member.parts.length, 'Eksik fiziksel parça');
    const constraints = m.rows.map(({terms,rhs=0,kind},row) => {
      const coefficients = new Map();
      check(rhs === 0, 'Homojen olmayan bağ');
      for (const {dof,coef} of terms) {
        check(byDof.has(dof) && Number.isFinite(coef), 'Bağ terimi');
        coefficients.set(dof,(coefficients.get(dof) ?? 0) + coef);
      }
      const active = [...coefficients].filter(([,v]) => v !== 0);
      check(active.length && active.every(([,v])=>Number.isFinite(v)), 'Boş veya taşan bağ');
      return {row,kind,terms:active.map(([dof,coef])=>({dof,coef}))};
    });
    const contacts = r.solutions?.find(s=>s.name==='G+Q')?.contacts ?? [];
    const springs = [...(r.horizontal ?? []).map(s=>({...s,type:'horizontal'})),
                     ...contacts.map(s=>({...s,type:'vertical',case:'G+Q'}))];
    for (const s of springs) check(byDof.has(s.dof), 'Yay DOF');

    function neighborhood({element:seed, reasons=[]}) {
      const core = members.get(seed).nodes;
      const selected = new Set([seed]);
      const addOwners = node => node.owners.forEach(id=>selected.add(id));
      core.forEach(addOwners);
      // Freeze the seed before expanding. Transitive closure would swallow the building.
      for (const {terms} of constraints)
        if (terms.some(t=>core.has(byDof.get(t.dof))))
          terms.forEach(t=>addOwners(byDof.get(t.dof)));
      const local = new Set(), parts = [];
      for (const id of selected) {
        const member = members.get(id);
        member.nodes.forEach(n=>local.add(n));
        for (const part of member.parts) parts.push(part);
      }
      const interfaces = [], internalRows = [];
      let massT = 0;
      for (const n of local) {
        massT += n.massT;
        const outsideElements = [...n.owners].filter(id=>!selected.has(id));
        if (outsideElements.length)
          interfaces.push({kind:'SHARED_NODE',nodeId:n.id,insideDofs:n.dofs,outsideElements});
      }
      check(Number.isFinite(massT), 'Kütle taşması');
      const inside = d => local.has(byDof.get(d));
      for (const {row,terms} of constraints) {
        const insideDofs = [], outsideDofs = [];
        for (const {dof} of terms) (inside(dof)?insideDofs:outsideDofs).push(dof);
        if (!insideDofs.length) continue;
        if (!outsideDofs.length) internalRows.push(row);
        else interfaces.push({kind:'MPC',row,insideDofs,outsideDofs});
      }
      return {...locks,seed,reasons,elements:[...selected],parts,nodeIds:[...local].map(n=>n.id),
              massT,interfaces,internalRows,springs:springs.filter(s=>inside(s.dof))};
    }

    const systems = rows.filter(row=>row.status==='LOCAL_CANDIDATE').map(neighborhood);
    const used = new Set(systems.flatMap(s=>s.nodeIds));
    const selectedMembers = new Set(systems.flatMap(s=>s.elements));
    const relevant = new Set(systems.flatMap(s=>s.internalRows.concat(
      s.interfaces.filter(i=>i.kind==='MPC').map(i=>i.row))));
    const union = [...nodes.values()].filter(n=>used.has(n.id));
    return {...locks,systems,unionMassT:union.reduce((sum,n)=>sum+n.massT,0),
      nodes:union.map(({owners,...n})=>n),
      constraints:constraints.filter(c=>relevant.has(c.row)),
      connectivity:els.filter(e=>selectedMembers.has(e.element))
        .map(({id,element,parent,dofs,kind})=>({id,element,parent:parent??id,dofs,kind})),
      scope:'Bir komşuluk halkası, tam fiziksel üyeler ve doğrudan bağlar. Örtüşen ağların kütleleri toplanmaz. Sınır rijitliği ve yerel modlar çözülmedi.'};
  }
  return {extract};
})();
