from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-partition/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch("version:'0.69j-vertical',model:r.id,axis,sign,method,profile:pp,modal,correlation:C,records,drifts,assembly","version:'0.69j-vertical',model:r.id,axis,sign,method,profile:pp,modal,correlation:C,records,drifts,assembly,basis69j:ms")
patch('substructure,partition:verticalPartition69j.run','substructure,condensation:verticalCondensation69j.run(a,source,substructure,v.basis69j),partition:verticalPartition69j.run')
patch('partition:last.partition,impedance:{','''condensation:{
  status:last.condensation.status, reason:last.condensation.reason,
  designAllowed:false, skipped:last.condensation.skipped,
  note:'G ve Q ayrı sayısal denemelerdir. Yerel kütle oranı mod yeterliliğini göstermez.',
  systems:last.condensation.systems.map(s=>({
    seed:s.seed, retained:s.retained.length, errors:s.errors,
    coverage:s.coverage, cases:s.cases.map(({hz,status,residual,reason})=>({hz,status,residual,reason}))
  }))
},partition:last.partition,impedance:{''')
patch('v0.69j-partition','v0.69j-condensation')
patch('vertical-partition-diagnostic.json','vertical-condensation-diagnostic.json')
assert html.count("version:'0.69j-vertical-partition'")==2
html=html.replace("version:'0.69j-vertical-partition'","version:'0.69j-vertical-condensation'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+'\n'.join((p/f).read_text() for f in ('projection.js','bound.js','coverage.js','module.js'))+html[i:])
