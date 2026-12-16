import sys,json
from pathlib import Path
from offset import match,fingerprint,LOCKS

raw=(Path(sys.argv[1])/'R1.json').read_text()
expected=fingerprint(json.loads(raw))


def reject(mutate):
    p=json.loads(raw)
    y=p['axes']['Y+']
    r=y['records'][0]
    mutate(p,y,r,r['stations'][0])
    report=match(p,'R1',expected)
    assert report['status']=='BLOCKED' and report['reason']
    assert not report['stations'] and not report['combinationRows']
    assert all(report[k] is False for k in LOCKS)


cases=[
    lambda p,y,r,s:p["axes"].pop("X-"),
    lambda p,y,r,s:y["offsets"][0].update(dx=0),
    lambda p,y,r,s:y["offsets"][0].update(dy=1),
    lambda p,y,r,s:y["offsets"][0].update(wX=10),
    lambda p,y,r,s:y["floors"][0].update(rot=0),
    lambda p,y,r,s:y["audit"].update(T=y["baseT"]),
    lambda p,y,r,s:y["audit"]["operators"][0]["dofs"].reverse(),
    lambda p,y,r,s:y["items"].pop(),
    lambda p,y,r,s:y.update(method="SEMI_CENTER"),
    lambda p,y,r,s:p['axes'].pop('Z'),
    lambda p,y,r,s:p.update(sourceSHA256='other'),
    lambda p,y,r,s:y.update(model='other'),
    lambda p,y,r,s:y.update(axis='X'),
    lambda p,y,r,s:y.update(sign=-1,method='RIGID_SHIFT'),
    lambda p,y,r,s:y.update(scaleApplied=True),
    lambda p,y,r,s:y.update(combinationTransferAllowed=True),
    lambda p,y,r,s:y['profile'].update(SDS=2.),
    lambda p,y,r,s:p['axes']['Z']['profile'].update(damping=.1),
    lambda p,y,r,s:p['inputs'].update(systemX='A15'),
    lambda p,y,r,s:y['audit']['K'].pop(),
    lambda p,y,r,s:y['audit']['motion'].reverse(),
    lambda p,y,r,s:y['modal'].pop(),
    lambda p,y,r,s:y['records'].pop(),
    lambda p,y,r,s:r.update(element='other'),
    lambda p,y,r,s:r['dofs'].reverse(),
    lambda p,y,r,s:r['order'].reverse(),
    lambda p,y,r,s:r['units'].reverse(),
    lambda p,y,r,s:r['stations'].pop(),
    lambda p,y,r,s:s.update(at=2),
    lambda p,y,r,s:s['vectors'][0].__setitem__(0,42),
    lambda p,y,r,s:s['cqc'].__setitem__(0,float('nan')),
]
for mutate in cases:
    reject(mutate)
print(len(cases),'blocked packets')
