// A following mode must demonstrate a gap. Never use the open final group.
const verticalExpansion69j=(()=>{
  const locks={designAllowed:false,realDesignAllowed:false,localAdequacyConfirmed:false,
    rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false};
  const need=(ok,msg)=>{if(!ok)throw Error(msg)};
  function evaluate(c,start){
    need(c.status==='TRUNCATED'&&c.designAllowed===false&&c.stations.length,'Çubuk CQC kaydı gerekli');
    need(Number.isInteger(start)&&start>=2&&start<=40,'Başlangıç');
    const groups=c.groups,last=groups.length-2;
    need(groups.length&&groups.every((g,i)=>g.start===(i?groups[i-1].end+1:1)&&
      Number.isInteger(g.end)&&g.end>=g.start&&g.boundaryKnown===(i<=last)),'Küme zinciri');
    const first=groups.findIndex(g=>g.end>=start&&g.boundaryKnown);
    const base={...locks,requested:start,computed:groups.at(-1).end,openFrom:groups.at(-1).start,
      components:c.components,units:c.units,scope:'Global Z tanısı. Son açık küme dışarıda. Değişim eksik mod hatasını sınırlamaz.'};
    if(first<0||first>=last)return {...base,status:'INSUFFICIENT_CUTS',rows:[],end:null};
    const members=new Map(),zero=()=>Array(6).fill(0);
    for(const s of c.stations){
      need(s.element!=null&&s.values.length===groups.length,'İstasyon kapsamı');
      if(!members.has(s.element))members.set(s.element,{element:s.element,peak:zero(),change:zero(),
        atPeak:Array(6),atChange:Array(6),history:groups.slice(first+1,last+1).map(g=>({end:g.end,delta:zero()}))});
      const row=members.get(s.element);
      for(let j=first;j<=last;j++){
        const v=s.values[j];
        need(v.length===6&&v.every(x=>Number.isFinite(x)&&x>=0),'CQC genliği');
        for(let k=0;k<6;k++){
          if(j>first){
            const h=row.history[j-first-1];
            h.delta[k]=Math.max(h.delta[k],Math.abs(v[k]-s.values[j-1][k]));
          }
          if(j!==last)continue;
          const diff=Math.abs(v[k]-s.values[first][k]);
          if(v[k]>=row.peak[k]){row.peak[k]=v[k];row.atPeak[k]=[s.id,s.at]}
          if(diff>=row.change[k]){row.change[k]=diff;row.atChange[k]=[s.id,s.at]}
        }
      }
    }
    const rows=[...members.values()];
    for(const row of rows){
      row.relative=row.change.map((x,k)=>row.peak[k]>1e-8?x/row.peak[k]:null);
    }
    return {...base,status:'LIMIT_REACHED',baseline:groups[first].end,end:groups[last].end,rows};
  }
  function run(a,input){
    if(input.expandModes!==true)return {...locks,status:'OFF',rows:[]};
    try{
      const v=verticalResponse69j(a,input,48);
      const c=verticalClusters69j(v);
      if(c.status==='BLOCKED')throw Error(c.reason);
      return {...evaluate(c,input.modeCount),groups:c.groups,stations:c.stations};
    }catch(e){return {...locks,status:'BLOCKED',reason:e.message,rows:[]}}
  }
  return {evaluate,run};
})();
