from pathlib import Path
p=Path(__file__).resolve().parent
html=(p.parent/'v69j-vertical-adaptive/index.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
patch('errors:projected.errors,cases,coverage,ritz,stations,adaptive','errors:projected.errors,cases,coverage,ritz,stations,adaptive,damped:modes?verticalDamped69j(a,d,sys,sides.local,cache):null')
patch('adaptive:s.adaptive&&','damped:s.damped&&{...s.damped,cases:s.damped.cases.map(({parts,...summary})=>summary)},adaptive:s.adaptive&&')
patch('v0.69j-adaptive','v0.69j-damped')
patch('vertical-adaptive-diagnostic.json','vertical-damped-diagnostic.json')
assert html.count("version:'0.69j-vertical-adaptive'")==2
html=html.replace("version:'0.69j-vertical-adaptive'","version:'0.69j-vertical-damped'")
i=html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+html[i:])
