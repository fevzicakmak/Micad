from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-substructure/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)

patch("return {...locks,model:r.id,version:'0.69j-vertical-substructure',\nsubstructure:verticalSubstructure69j.extract(a,rows)",
      """const substructure=verticalSubstructure69j.extract(a,rows);
return {...locks,model:r.id,version:'0.69j-vertical-impedance',
substructure,impedance:verticalImpedance69j.run(a,substructure)""")
patch("version:'0.69j-vertical-substructure',variant","version:'0.69j-vertical-impedance',variant")
patch('v0.69j-substructure','v0.69j-impedance')
patch('vertical-substructure-diagnostic.json','vertical-impedance-diagnostic.json')
patch('substructure:{\n  designAllowed:false','''impedance:{
  scope:last.impedance.scope, skipped:last.impedance.skipped,
  systems:last.impedance.systems.map(({seed,cases})=>({
    seed,cases:cases.map(({hz,status,reason,residual,exteriorCount})=>({hz,status,reason,residual,exteriorCount}))
  }))
},substructure:{
  designAllowed:false''')
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+html[i:])
