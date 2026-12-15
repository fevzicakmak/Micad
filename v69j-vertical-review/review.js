// Changes over a finite prefix cannot bound the contribution of omitted modes.
function verticalReview69j(result){
  const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,
    dynamicDesignAllowed:false,combinationTransferAllowed:false,localAdequacyConfirmed:false};
  const blocked=['MODAL_TAIL_UNKNOWN','SIGNED_STATION_ACTIONS_MISSING','HORIZONTAL_SYNC_MISSING'];
  const need=(ok,msg)=>{if(!ok)throw Error(msg)};
  const report={...locks,status:'REVIEW_REQUIRED',members:[],counts:{},
    combination:{status:'BLOCKED',reasons:blocked,rows:[],combinationTransferAllowed:false},
    scope:'Son üç kapalı küme geçişindeki değişim. Eksik mod etkisi ve yönetmelik yeterliliği doğrulanmadı.'};
  try{
    need(result.realDesignAllowed===false&&result.combinationTransferAllowed===false,'Tasarım kilidi');
    const e=result.expansion,ready=e.status==='LIMIT_REACHED';
    const map=rows=>{
      const m=new Map(rows.map(x=>[x.element,x]));
      need(m.size===rows.length&&!m.has(undefined)&&!m.has(null),'Tekil eleman gerekli');
      return m;
    };
    const inv=map(result.rows),expanded=map(e.rows);
    const frames=new Set(result.clusters.stations.map(x=>x.element));
    const local=new Map(result.condensation.systems.map(x=>[x.seed,x]));
    need([...frames].every(id=>inv.has(id))&&[...expanded.keys()].every(id=>frames.has(id)),'Eleman kapsamı');
    if(ready)need(expanded.size===frames.size&&e.end+1===e.openFrom&&e.end>e.baseline&&
      e.end<e.computed&&e.designAllowed===false,'Küme kapsamı');
    const members=[],counts={};
    for(const [element,row] of inv){
      let metrics=[],status='NOT_FRAME',localStatus='NOT_SELECTED';
      if(row.status==='LOCAL_CANDIDATE'){
        const s=local.get(element);
        localStatus=!s?'NOT_EVALUATED':s.ritz?.status??'NO_RITZ';
      }
      if(frames.has(element)){
        status='NO_EXPANSION';
        if(ready){
          const r=expanded.get(element);
          let prior=e.baseline;
          for(const h of r.history){
            need(Number.isInteger(h.end)&&h.end>prior&&h.delta.length===6&&
              h.delta.every(v=>Number.isFinite(v)&&v>=0),'Geçiş dizisi');
            prior=h.end;
          }
          need(prior===e.end&&r.peak.length===6,'Son kesim');
          const tail=r.history.slice(-3);
          metrics=r.peak.map((peak,k)=>{
            need(Number.isFinite(peak)&&peak>=0,'Uç genliği');
            const tailChange=Math.max(...tail.map(h=>h.delta[k]));
            return {component:e.components[k],unit:e.units[k],peak,tailChange,
              relative:peak>1e-8?tailChange/peak:null};
          });
          status=tail.length<3?'SHORT_HISTORY':metrics.some(m=>m.relative>.01)?'CHANGE_ABOVE_1PCT':
            metrics.some(m=>m.relative===null)?'SMALL_REFERENCE':'LOW_OBSERVED_CHANGE';
        }
      }
      counts[status]=(counts[status]??0)+1;
      members.push({element,cls:row.cls,status,localStatus,metrics,designAllowed:false});
    }
    return {...report,members,counts,expansionStatus:e.status};
  }catch(err){return {...report,status:'BLOCKED',reason:err.message}}
}
