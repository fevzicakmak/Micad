from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-ritz/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('systems.push({seed:sys.seed,retained,errors:projected.errors,cases,coverage,ritz});',
      '''const stations=modes?verticalStations69j(a,d,sys,sides.local,modes):null;
        systems.push({seed:sys.seed,retained,errors:projected.errors,cases,coverage,ritz,stations});''')
patch('coverage:s.coverage,ritz:s.ritz, cases:', '''coverage:s.coverage,ritz:s.ritz,
    stations:s.stations&&{...s.stations,parts:s.stations.parts?.length}, cases:''')
patch('v0.69j-ritz','v0.69j-stations')
patch('vertical-ritz-diagnostic.json','vertical-stations-diagnostic.json')
assert html.count("version:'0.69j-vertical-ritz'")==2
html=html.replace("version:'0.69j-vertical-ritz'","version:'0.69j-vertical-stations'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+html[i:])
