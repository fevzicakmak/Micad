// Resource ceilings apply to diagnostics only, never to engineering acceptance.
const limits69j=Object.freeze({timeMs:180000,outputBytes:64*1024*1024,chunk:65536});
function package69j(value,limit=limits69j.outputBytes){
  const blobs=[],path=new Set();
  let buffer='',size=0;
  function flush(){
    if(!buffer)return;
    const part=new Blob([buffer]);
    size+=part.size;
    if(size>limit)throw Error('JSON boyut sınırı aşıldı');
    blobs.push(part);buffer='';
  }
  function add(s){
    buffer+=s;
    if(buffer.length>=limits69j.chunk)flush();
  }
  // Plain result objects only. Match JSON.stringify omission and array rules.
  function write(v){
    if(v===null||typeof v!=='object'){add(JSON.stringify(v)??'null');return}
    if(path.has(v)||path.size>=128)throw Error('Geçersiz sonuç ağacı');
    path.add(v);
    if(Array.isArray(v)){
      add('[');
      for(let i=0;i<v.length;i++){if(i)add(',');write(v[i])}
      add(']');
    }else{
      add('{');
      let first=true;
      for(const key of Object.keys(v)){
        const x=v[key];
        if(['undefined','function','symbol'].includes(typeof x))continue;
        if(!first)add(',');
        first=false;add(JSON.stringify(key));add(':');write(x);
      }
      add('}');
    }
    path.delete(v);
  }
  write(value);flush();
  return new Blob(blobs,{type:'application/json'});
}
