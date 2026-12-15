// Assemble both sides independently before applying the global MPC transformation.
const verticalPartition69j=(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error('Ayrıştırma: '+msg)};
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    combinationTransferAllowed:false,impedanceConfirmed:false,localAdequacyConfirmed:false};
  function assemble(a,loads,sys){
    const {m,r,els}=a, n=m.n, selected=new Set(sys.elements);
    check(selected.size===sys.elements.length&&selected.has(sys.seed),'Aday');
    const side=()=>({K:new Map(),G:new Float64Array(n),Q:new Float64Array(n),
      mass:new Float64Array(n),parts:0,springs:0});
    const local=side(),external=side(),ref=new Map(),owners=new Set();
    const add=(K,i,j,v)=>{
      check(Number.isFinite(v)&&i>=1&&j>=1&&i<=n&&j<=n,'Matris girdisi');
      const key=(Math.min(i,j)-1)*n+Math.max(i,j)-1;
      K.set(key,(K.get(key)??0)+v);
    };
    const parts=new Set(sys.parts);
    for(const e of els){
      const b=selected.has(e.element)?local:external;
      owners.add(e.element);
      check((b===local)===parts.has(e.id),'Parça aidiyeti');
      b.parts++;
      const d=e.dofs,l=loads.get(e.id);
      check(['frame','shell'].includes(e.kind)&&l,'Eleman veya yük');
      const K=e.kind==='frame'?e.Kglobal:dkmtShellTri(e.xyz,e.tCm,e.E,e.nu,e.effective).Kglobal;
      for(let i=0;i<d.length;i++){
        for(const k of ['G','Q','mass'])b[k][d[i]-1]+=l[k][i];
        for(let j=i;j<d.length;j++)add(b.K,d[i],d[j],K[i][j]);
      }
    }
    check(local.parts===sys.parts.length&&sys.elements.every(id=>owners.has(id)),'Üye kapsamı');
    for(const [i,j,v] of m.upper)add(ref,i,j,v);
    function spring(s,k){
      check(owners.has(s.element)&&k>0,'Yay kaynağı');
      const b=selected.has(s.element)?local:external;
      add(b.K,s.dof,s.dof,k);b.springs++;
    }
    for(const s of r.horizontal)spring(s,s.kKNperM);
    for(const s of r.solutions.find(q=>q.name==='G+Q').contacts){
      if(s.state==='COMPRESSION'){spring(s,s.k);add(ref,s.dof,s.dof,s.k)}
      else check(s.state==='OPEN','Temas durumu');
    }
    const errors={K:0,G:0,Q:0,mass:0};
    function compare(k,x,y){
      const err=Math.abs(x-y)/Math.max(1,Math.abs(x),Math.abs(y));
      check(err<1e-7,k+' montaj farkı '+err+' ('+x+', '+y+')');
      errors[k]=Math.max(errors[k],err);
    }
    for(const i of new Set([...ref.keys(),...local.K.keys(),...external.K.keys()]))
      compare('K',(local.K.get(i)??0)+(external.K.get(i)??0),ref.get(i)??0);
    for(const k of ['G','Q','mass']){
      const v=k==='mass'?m.mass.diagonal:m.F[k];
      for(let i=0;i<n;i++)compare(k,local[k][i]+external[k][i],v[i]);
    }
    return {local,external,errors};
  }
  function summary(b,nodes){
    const total=k=>nodes.reduce((s,n)=>s+b[k][n.dofs[2]-1],0);
    return {massT:total('mass'),GkN:-total('G'),QkN:-total('Q'),parts:b.parts,
      springs:b.springs,upperEntries:b.K.size};
  }
  function run(a,source,sub){
    const systems=[],out={...locks,systems,skipped:sub.systems.slice(4).map(s=>s.seed)};
    if(!sub.systems.length)return out;
    try{
      check(a.r.realDesignAllowed===false&&a.r.dynamicDesignAllowed===false,'Kilit');
      const loads=partitionLoads69j(a,source);
      for(const sys of sub.systems.slice(0,4)){
        const {local,external,errors}=assemble(a,loads,sys);
        systems.push({seed:sys.seed,local:summary(local,a.m.nodes),
          external:summary(external,a.m.nodes),errors});
      }
      return {...out,status:'CHECKED'};
    }catch(e){return {...out,systems:[],status:'BLOCKED',reason:e.message}}
  }
  return {assemble,run};
})();
