from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-condensation/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('systems.push({seed:sys.seed,retained,errors:projected.errors,cases,coverage});',
      '''const ritz=coverage?localRitzStudy69j(d,sides.local,coverage):null;
        systems.push({seed:sys.seed,retained,errors:projected.errors,cases,coverage,ritz});''')
patch('coverage:s.coverage, cases:s.cases.map', 'coverage:s.coverage,ritz:s.ritz, cases:s.cases.map')
patch('v0.69j-condensation','v0.69j-ritz')
patch('vertical-condensation-diagnostic.json','vertical-ritz-diagnostic.json')
assert html.count("version:'0.69j-vertical-condensation'")==2
html=html.replace("version:'0.69j-vertical-condensation'","version:'0.69j-vertical-ritz'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+'\n'.join((p/f).read_text() for f in ('ritz.js','study.js'))+html[i:])
