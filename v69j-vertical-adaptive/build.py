from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-stations/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
# Keep vectors transient. Existing studies get no new vector fields in the JSON.
patch('return {modes,capturedMassT,referenceMassT,upperBoundT,requested:count,breakdown,',
      'return {vectors,modes,capturedMassT,referenceMassT,upperBoundT,requested:count,breakdown,')
patch('function localRitzStudy69j(d,local,coverage){','function localRitzStudy69j(d,local,coverage,cache){')
patch('const r=verticalRitz69j(d,local,count);','const r=verticalRitz69j(d,local,count);cache?.set(count,r);')
patch('const ritz=coverage?localRitzStudy69j(d,sides.local,coverage):null;',
      '''const cache=new Map();
        const ritz=coverage?localRitzStudy69j(d,sides.local,coverage,cache):null;
        const adaptive=modes?verticalAdaptive69j(a,d,sys,sides.local,cache):null;''')
patch('errors:projected.errors,cases,coverage,ritz,stations','errors:projected.errors,cases,coverage,ritz,stations,adaptive')
patch('stations:s.stations&&{...s.stations','''adaptive:s.adaptive&&{...s.adaptive,steps:s.adaptive.steps.map(step=>({
      ...step,cases:step.cases.map(({parts,...summary})=>summary)
    }))},
    stations:s.stations&&{...s.stations''')
patch('v0.69j-stations','v0.69j-adaptive')
patch('vertical-stations-diagnostic.json','vertical-adaptive-diagnostic.json')
assert html.count("version:'0.69j-vertical-stations'")==2
html=html.replace("version:'0.69j-vertical-stations'","version:'0.69j-vertical-adaptive'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+'\n'.join((p/f).read_text() for f in ('direct.js','module.js'))+html[i:])
