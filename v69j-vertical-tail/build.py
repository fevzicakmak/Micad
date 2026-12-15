from pathlib import Path
p=Path(__file__).resolve().parent
prev=p.parent/'v69j-vertical-expand'
s=(prev/'index.html').read_text()
def patch(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
patch((prev/'module.js').read_text(),(p/'module.js').read_text())
i=s.index('function sparse68tnSolve')
j=s.index('requested>42',i)
assert j-i<600
s=s[:j]+s[j:].replace('requested>42','requested>48',1)
patch("limits:'Seyrek blok ters iterasyon; en fazla 12000 DOF ve 42 mod","limits:'Seyrek blok ters iterasyon; en fazla 12000 DOF ve 48 mod")
patch('n<=42&&p.every','n<=48&&p.every')
patch('(42 mod, uzun','(48 mod, uzun')
patch('v0.69j-expand','v0.69j-tail')
patch('vertical-expand-diagnostic.json','vertical-tail-diagnostic.json')
assert s.count("version:'0.69j-vertical-expand'")==2
(p/'index.html').write_text(s.replace("version:'0.69j-vertical-expand'","version:'0.69j-vertical-tail'"))
