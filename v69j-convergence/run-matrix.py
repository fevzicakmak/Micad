"""Sequential, restartable: existing validated result files skipped; nonzero exits recorded."""
from pathlib import Path
import subprocess,sys,json,os
p=Path(__file__).parent
models=['R1','L1','R5','W2-equal','W2-centered','W2-offset'];status=[]
for model in models:
 for axis,sign in [('X',1),('X',-1),('Y',1),('Y',-1)]:
  result=p/f'{model}-{axis}{sign}-10.json'
  if result.exists():
   obj=json.loads(result.read_text());assert obj['model']==model and obj['axis']==axis and obj['sign']==sign and obj['referenceCount']==10 and obj['adequacyConfirmed']==False;status.append({'model':model,'axis':axis,'sign':sign,'status':'existing-validated-record'})
  else:
   with (p/f'{model}-{axis}{sign}.log').open('w') as log:
    try:
     code=subprocess.run([sys.executable,str(p/'test.py'),model,axis,str(sign)],stdout=log,stderr=subprocess.STDOUT,env={**os.environ,'OPENBLAS_NUM_THREADS':'1'},timeout=120).returncode
     state='passed' if code==0 and result.exists() else f'failed-exit-{code}'
    except subprocess.TimeoutExpired:state='timeout'
   status.append({'model':model,'axis':axis,'sign':sign,'status':state})
  (p/'matrix-status.json').write_text(json.dumps(status,indent=2))
if len(status)!=24 or any(x['status'] not in ('passed','existing-validated-record') for x in status):sys.exit(1)
