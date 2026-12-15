from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-clusters/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('substructure,clusters:verticalClusters69j(v)','substructure,expansion:verticalExpansion69j.run(a,input),clusters:verticalClusters69j(v)')
patch('clusters:{...last.clusters,','expansion:{...last.expansion,stations:last.expansion.stations?.length,rows:last.expansion.rows.map(({history,...item})=>item)},clusters:{...last.clusters,')
patch("let reset=make('button','Aktif proje boş girdi şablonu'", """const label=make('label','',p),expand=make('input',undefined,label);
expand.type='checkbox';label.append(' Modları otomatik genişlet (42 mod, uzun sürebilir)');
expand.onchange=()=>{invalidate();try{const input=JSON.parse(ta.value||'{}');input.expandModes=expand.checked;ta.value=JSON.stringify(input,null,2)}catch(e){expand.checked=false;o.textContent='RED: '+e.message}};
let reset=make('button','Aktif proje boş girdi şablonu'""")
patch('ta.oninput=invalidate;reset.onclick=()=>{try{ta.value=JSON.stringify(verticalIntegration69j.template()',"""ta.oninput=()=>{invalidate();try{expand.checked=JSON.parse(ta.value).expandModes===true}catch{expand.checked=false}};reset.onclick=()=>{try{expand.checked=false;ta.value=JSON.stringify(verticalIntegration69j.template()""")
patch('v0.69j-clusters','v0.69j-expand')
patch('vertical-clusters-diagnostic.json','vertical-expand-diagnostic.json')
assert html.count("version:'0.69j-vertical-clusters'")==2
html=html.replace("version:'0.69j-vertical-clusters'","version:'0.69j-vertical-expand'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+html[i:])
