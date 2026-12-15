from pathlib import Path
import json,math
p=Path(__file__).parent
x=json.loads((p/'R1-X1-10.json').read_text());y=json.loads((p/'R1-X1-16.json').read_text());a=x['rows'][-1];b=y['rows'][-2];assert a['count']==b['count']==10
for k in ['baseKN','upperProjectionRatio','totalRatio']:assert math.isclose(a[k],b[k],rel_tol=1e-6)
q={'model':'R1','axis':'X','sign':1,'separateSolves':[10,16],'tenModeBaseRelativeDifference':abs(a['baseKN']-b['baseKN'])/a['baseKN'],'tenModeProjectionAbsoluteDifference':abs(a['upperProjectionRatio']-b['upperProjectionRatio']),'tenModeTotalAbsoluteDifference':abs(a['totalRatio']-b['totalRatio']),'tenVsSixteenGroupNormalizedDifference':b['maxNormalized'],'scope':'Comparison of 10-mode standalone solve with 10-mode prefix of separate 16-mode solve; not full-mode compliance or stationwise equality.'};(p/'separate-solves.json').write_text(json.dumps(q,indent=2));print(q)
