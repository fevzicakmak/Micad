from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-damped/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('substructure,condensation:verticalCondensation69j.run','substructure,clusters:verticalClusters69j(v),condensation:verticalCondensation69j.run')
patch('condensation:{\n  status:last.condensation.status','clusters:{...last.clusters,stations:last.clusters.stations.length},condensation:{\n  status:last.condensation.status')
patch('v0.69j-damped','v0.69j-clusters')
patch('vertical-damped-diagnostic.json','vertical-clusters-diagnostic.json')
assert html.count("version:'0.69j-vertical-damped'")==2
html=html.replace("version:'0.69j-vertical-damped'","version:'0.69j-vertical-clusters'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+html[i:])
