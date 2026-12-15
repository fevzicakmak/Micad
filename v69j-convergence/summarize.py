from pathlib import Path
import json,hashlib
p=Path(__file__).parent
models=['R1','L1','R5','W2-equal','W2-centered','W2-offset'];rows=[];missing=[]
for model in models:
 for axis,sign in [('X',1),('X',-1),('Y',1),('Y',-1)]:
  f=p/f'{model}-{axis}{sign}-10.json'
  if not f.exists():missing.append({'model':model,'axis':axis,'sign':sign});continue
  r=json.loads(f.read_text());assert r['model']==model and r['axis']==axis and r['sign']==sign and r['referenceCount']==10 and not r['realDesignAllowed'] and not r['adequacyConfirmed'];rows.append(r)
r16=json.loads((p/'R1-X1-16.json').read_text());allrows=rows+[r16]
summary={'version':'v0.69j-convergence','htmlSHA256':hashlib.sha256((p/'index.html').read_bytes()).hexdigest(),'cases10':len(rows),'expectedCases10':24,'missing':missing,'models':len(set(r['model'] for r in rows)),'unitTests':len(json.loads((p/'unit-tests.json').read_text())),'livePanel':json.loads((p/'live-panel.json').read_text()),'extra16ModeCase':True,'numpyComponentChecks':sum(r['numpyChecks'] for r in allrows),'scaleStationChecks':sum(r['stationChecks'] for r in allrows),'upperProjectionRatioRange10':[min(r['rows'][-1]['upperProjectionRatio'] for r in rows),max(r['rows'][-1]['upperProjectionRatio'] for r in rows)],'max6ModeDifference':max(r['rows'][1]['maxNormalized'] for r in rows),'allDesignLocked':True,'records':[{'model':r['model'],'axis':r['axis'],'sign':r['sign'],'count':r['referenceCount'],'projectionRatio':r['rows'][-1]['upperProjectionRatio'],'totalRatio':r['rows'][-1]['totalRatio'],'prefixRows':[{k:x[k] for k in ['count','maxNormalized','upperProjectionRatio','totalRatio','baseKN','boundaryNearRepeated','withinDiagnosticTolerance']} for x in r['rows']],'numpyChecks':r['numpyChecks'],'stationChecks':r['stationChecks']} for r in allrows]};(p/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps({k:v for k,v in summary.items() if k!='records'},indent=2))
