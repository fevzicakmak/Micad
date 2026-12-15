from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-impedance/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('substructure,impedance:verticalImpedance69j.run(a,substructure)',
      'substructure,partition:verticalPartition69j.run(a,source,substructure),impedance:verticalImpedance69j.run(a,substructure)')
patch('impedance:{\n  scope:last.impedance.scope','partition:last.partition,impedance:{\n  scope:last.impedance.scope')
patch('v0.69j-impedance','v0.69j-partition')
patch('vertical-impedance-diagnostic.json','vertical-partition-diagnostic.json')
assert html.count("version:'0.69j-vertical-impedance'")==2
html=html.replace("version:'0.69j-vertical-impedance'","version:'0.69j-vertical-partition'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'loads.js').read_text()+'\n'+(p/'module.js').read_text()+html[i:])
