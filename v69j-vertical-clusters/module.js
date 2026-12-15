// Adjacent frequencies are grouped only to choose reporting cuts.
// Every signed modal ordinate retains its own CQC correlations.
function verticalClusters69j(v){
  const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,
    rcDesignAllowed:false,combinationTransferAllowed:false,localAdequacyConfirmed:false};
  const need=(x,s)=>{if(!x)throw Error(s)};
  try{
    need(v.axis==='Z'&&v.realDesignAllowed===false&&v.profile.damping===.05,'Düşey tanı kilidi');
    const p=v.modal.map(m=>m.periodS),n=p.length,gap=.01,groups=[],stations=[];
    need(n>0&&n<=42&&p.every((t,i)=>Number.isFinite(t)&&t>0&&(!i||t<=p[i-1]*(1+1e-10))),'Periyot sırası');
    const C=p.map(t=>p.map(u=>spectrum68uh.rho(t,u)));
    let start=0;
    for(let i=0;i<n;i++){
      if(i+1<n&&p[i]/p[i+1]-1<=gap+1e-12)continue;
      groups.push({start:start+1,end:i+1,lowHz:1/p[start],highHz:1/p[i],
        boundaryKnown:i+1<n,peak:Array(6).fill(0),change:Array(6).fill(0)});
      start=i+1;
    }
    const frames=v.records.filter(e=>e.kind==='frame');
    need(new Set(frames.map(e=>e.id)).size===frames.length,'Tekil parça kimliği');
    need(frames.length*groups.length<=200000,'İstasyon bütçesi');
    for(const e of frames){
      need(e.stations.length===2&&e.stations[0].at==='I'&&e.stations[1].at==='J','Uç sırası');
      for(const s of e.stations){
        need(s.vectors.length===n&&s.vectors.every(row=>row.length===6&&row.every(Number.isFinite)),'Modal uç verisi');
        const values=groups.map(()=>Array(6));
        for(let k=0;k<6;k++){
          let sum=0,energy=0,prev=0,h=0;
          for(let i=0;i<n;i++){
            const x=s.vectors[i][k];
            energy+=x*x;sum+=x*x;
            for(let j=0;j<i;j++)sum+=2*x*C[i][j]*s.vectors[j][k];
            const g=groups[h];
            if(i+1!==g.end)continue;
            need(Number.isFinite(sum)&&sum>=-1e-10*Math.max(1,energy),'CQC varyansı');
            const value=Math.sqrt(Math.max(0,sum));
            values[h][k]=value;
            g.peak[k]=Math.max(g.peak[k],value);
            g.change[k]=Math.max(g.change[k],Math.abs(value-prev));
            prev=value;h++;
          }
          need(Math.abs(prev-s.cqc[k])<=1e-7*Math.max(1,prev,Math.sqrt(energy)),'Son CQC uyuşmazlığı');
        }
        stations.push({id:e.id,element:e.element,at:s.at,values});
      }
    }
    return {...locks,status:frames.length?'TRUNCATED':'NO_FRAMES',gap,groups,stations,
      components:['N','Vy','Vz','T','My','Mz'],units:['kN','kN','kN','kNm','kNm','kNm'],
      scope:'Global Z spektrumu. Son kümenin devamı bilinmiyor. Küme farkı eksik mod hatasının üst sınırı değildir.'};
  }catch(e){return {...locks,status:'BLOCKED',reason:e.message,groups:[],stations:[]}}
}
