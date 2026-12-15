from pathlib import Path
p = Path(__file__).resolve().parent
html = (p.parent/'v69j-vertical-integration/index.html').read_text()
def replace(old, new):
    global html
    assert html.count(old) == 1, old
    html = html.replace(old, new)

replace("version:'0.69j-vertical-integration',variant","version:'0.69j-vertical-substructure',variant")
replace("model:r.id,version:'0.69j-vertical-integration'", """model:r.id,version:'0.69j-vertical-substructure',
substructure:verticalSubstructure69j.extract(a,rows)""")
replace('model:last.model,modelHash:last.modelHash,referenceMassRatio:last.referenceMassRatio',
        '''model:last.model,modelHash:last.modelHash,
substructure:{
  designAllowed:false, count:last.substructure.systems.length,
  note:'Aday yoksa da kapsam onayı verilmez. Ortak düğüm kütleleri toplanamaz.',
  systems:last.substructure.systems.map(s=>({
    seed:s.seed, members:s.elements.length, parts:s.parts.length,
    interfaces:s.interfaces.length, massT:s.massT
  }))
},referenceMassRatio:last.referenceMassRatio''')
replace('Aktif proje düşey modal tanı · v0.69j-integration',
        'Aktif proje düşey modal tanı · v0.69j-substructure')
replace('Global Z çözümü yerel zorunlu mod değildir; tasarım kilitli.',
        '3B alt ağlar geometrik adaylardan oluşturulur. Global Z çözümü yerel mod yeterliliğini göstermez. Tasarım kilitli.')
replace('vertical-integration-diagnostic.json','vertical-substructure-diagnostic.json')
i = html.rindex('</script>')
(p/'index.html').write_text(html[:i]+'\n'+(p/'module.js').read_text()+'\n'+html[i:])
