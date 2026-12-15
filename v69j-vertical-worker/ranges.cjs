// Optional manifest regeneration: npm install --no-save acorn@8.15.0
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../v69j-vertical-tail/index.html'),'utf8');
const source=html.split('<script>').at(-1).split('</script>')[0];
const ast=require('acorn').parse(source,{ecmaVersion:'latest'});
const ranges=[];
for(const {type,start,end} of ast.body){
  const code=source.slice(start,end);
  // Include the engine override, exclude DOM initializers and UI bootstrap.
  if(type==='FunctionDeclaration'||code.startsWith('effective63mCase=')||
     (type==='VariableDeclaration'&&!code.startsWith('const $=')&&!code.startsWith('const mgr='))){
    const last=ranges.at(-1);
    if(last&&!source.slice(last[1],start).trim())last[1]=end;
    else ranges.push([start,end]);
  }
}
fs.writeFileSync(path.join(__dirname,'ranges.json'),JSON.stringify(ranges));
