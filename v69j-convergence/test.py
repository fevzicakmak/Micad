from pathlib import Path
import json,sys,os,shutil
import numpy as np
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;root=p.parent
model,axis,sign=sys.argv[1:4];sign=int(sign);count=int(sys.argv[4]) if len(sys.argv)>4 else 10
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.goto('about:blank');page.evaluate("()=>{let store=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}})}");page.set_content((p/'index.html').read_text())
 obj=json.loads((root/'v68t'/f'raw-{model}.json').read_text());src=json.loads((root/'v68tc'/f'load-{model}.json').read_text());
 v=page.evaluate('''args=>{let [r,raw,source,axis,sign,count]=args,a=response69i.prepare(r,raw,source),base=base69j.prepare(r,raw,source,a),res=response69i.run(a,axis,sign,{SDS:1,SD1:.4,systemX:'A11',systemY:'A15',BKS:'BKS3'},count),m=upperScale69j.partition(base,res),out=convergence69j.audit(res,m,count>10?[3,6,10,count]:[3,6,count]),mass=period69j.massAudit(a,source),per=period69j.solve(a,mass,axis,Object.values(r.classes).includes('wall')?'MIXED':'RC_FRAME'),s=spectrum68uh.ordinate(res.profile,per.usedS,axis),equivalentKN=Math.max(m.upperT*base.g*s.SaR,.04*m.upperT*base.g*res.profile.I*res.profile.SDS),opts=upperScale69j.candidates({equivalentKN,baseKN:m.baseKN}).map(o=>({...o,transfer:upperScale69j.apply(res,o.beta)}));return {out,m,C:res.correlation,source:res.records,drifts:res.drifts,opts,equivalentKN}}''',[obj['r'],obj['raw'],src,axis,sign,count]);
 out,m,C=v['out'],v['m'],np.array(v['C']);series=[('base','upper-base',[q['upperKN'] for q in m['modes']])]
 for d in v['drifts']:series.append(('drift',d['element']+':'+','.join(map(str,d['dofs'])),d['modal']))
 source={e['id']:e for e in v['source']}
 for e in v['source']:
  if e['cls']=='raft':continue
  for s in e['stations']:
   for j,(name,unit) in enumerate(zip(e['order'],e['units'])):series.append((e['cls']+':'+name+':'+unit,e['id']+':'+str(s['at']),[row[j] for row in s['vectors']]))
 A=np.array([s[2] for s in series]);calc=lambda k:np.sqrt(np.maximum(0,np.einsum('ij,jk,ik->i',A[:,:k],C[:k,:k],A[:,:k])));ref=calc(count);nchecks=0
 for row in out['rows']:
  k=row['count'];x=calc(k);assert np.isclose(x[0],row['baseKN']);assert np.isclose(sum(q['upperProjectionT'] for q in m['modes'][:k])/m['upperT'],row['upperProjectionRatio']);assert np.isclose(sum(q['totalEffectiveT'] for q in m['modes'][:k])/(m['upperT']+m['raftT']),row['totalRatio'])
  for g in row['groups']:
   ix=[i for i,s in enumerate(series) if s[0]==g['group']];peak=ref[ix].max();diff=np.abs(x[ix]-ref[ix]).max();assert len(ix)==g['count'];assert np.isclose(peak,g['referencePeak'],atol=1e-8);assert np.isclose(diff,g['maxAbs'],atol=1e-8);assert np.isclose(diff/peak if peak>1e-12 else 0,g['maxNormalized'],atol=1e-8);nchecks+=len(ix)
 assert out['adequacyConfirmed'] is False and out['realDesignAllowed'] is False
 station=0
 for o in v['opts']:
  beta=max(1,o['gammaE']*v['equivalentKN']/m['baseKN']);assert np.isclose(beta,o['beta']);assert o['transfer']['designTransferAllowed'] is False
  for e in o['transfer']['records']:
   for j,s in enumerate(e['stations']):
    vv=np.array(source[e['id']]['stations'][j]['vectors'])*beta;cov=vv.T@C@vv;assert np.allclose(cov,s['covariance'],rtol=1e-7,atol=1e-7);assert np.allclose(np.sqrt(np.maximum(0,np.diag(cov))),s['cqc'],atol=1e-7);station+=1
  for d,orig in zip(o['transfer']['drifts'],v['drifts']):assert np.isclose(d['deltaM'],orig['deltaM']*beta)
 out.update(numpyChecks=nchecks,stationChecks=station,options=[{'gammaE':o['gammaE'],'beta':o['beta']} for o in v['opts']]);(p/f'{model}-{axis}{sign}-{count}.json').write_text(json.dumps(out,indent=2));print(model,axis,sign,[(x['count'],x['upperProjectionRatio'],x['maxNormalized']) for x in out['rows']],nchecks,station,flush=True);b.close()
