from pathlib import Path
import json,os,shutil,math
import numpy as np
from scipy.linalg import eigh
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
base=dict(lengthM=20,EI=2e6,massPerM=2,elements=16,modeCount=12,SDS=1,SD1=.4,dts='1',support='PINNED')
cases=[('span20',{}),('span25',dict(lengthM=25,EI=3e6)),('fixed20',dict(support='FIXED')),('cantilever5',dict(support='CANTILEVER',lengthM=5,EI=1e5)),('cantilever8',dict(support='CANTILEVER',lengthM=8,EI=2e5)),('mass-center',dict(pointMasses=[dict(node=8,tonnes=10)])),('mass-tip',dict(support='CANTILEVER',lengthM=5,EI=1e5,pointMasses=[dict(node=16,tonnes=5)])),('below-threshold',dict(lengthM=19.9)),('span20-refined',dict(elements=32,modeCount=24)),('cantilever5-refined',dict(support='CANTILEVER',lengthM=5,EI=1e5,elements=32,modeCount=24)),('fixed20-refined',dict(support='FIXED',elements=32,modeCount=24)),('support-mass',dict(pointMasses=[dict(node=0,tonnes=10)]))]
def independent_matrices(a):
 n=a['elements']; h=a['lengthM']/n; k=np.zeros((2*(n+1),)*2); m=k.copy()
 # independently integrate cubic Hermite basis and second derivative via Gauss-Legendre quadrature
 x,w=np.polynomial.legendre.leggauss(5)
 for t,weight in zip((x+1)/2,w*h/2):
  N=np.array([1-3*t*t+2*t**3,h*(t-2*t*t+t**3),3*t*t-2*t**3,h*(-t*t+t**3)])
  B=np.array([(-6+12*t)/h**2,(-4+6*t)/h,(6-12*t)/h**2,(-2+6*t)/h])
  for i in range(n):
   sl=slice(2*i,2*i+4); k[sl,sl]+=weight*a['EI']*np.outer(B,B); m[sl,sl]+=weight*a['massPerM']*np.outer(N,N)
 for v in a.get('pointMasses',[]):m[2*v['node'],2*v['node']]+=v['tonnes']
 fixed={'CANTILEVER':[0,1],'PINNED':[0,2*n],'FIXED':[0,1,2*n,2*n+1]}[a['support']]; free=np.setdiff1d(np.arange(len(k)),fixed); r=np.tile([1,0],n+1)
 return k,m,free,fixed,r
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844});page.goto('about:blank');page.evaluate("()=>{let store=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}})}");page.set_content((p/'index.html').read_text())
 units=page.evaluate('''base=>{let a=verticalLocal69j,ok=[],t=(n,v)=>{if(!v)throw Error(n);ok.push(n)},reject=f=>{try{f();return false}catch(e){return true}},s=x=>a.solve({...base,...x});for(let [k,v] of [['lengthM',0],['EI',-1],['massPerM',0],['elements',1],['elements',33],['elements',2.5],['modeCount',0],['modeCount',99],['support','UNKNOWN'],['dts','?'],['SDS',0],['SD1',-1]])t('reject '+k+' '+v,reject(()=>s({[k]:v})));t('bad mass node',reject(()=>s({pointMasses:[{node:99,tonnes:1}]})));t('bad mass sign',reject(()=>s({pointMasses:[{node:2,tonnes:-1}]})));t('CQC diagonal',Math.abs(a.rho(1,1)-1)<1e-12);t('CQC symmetry',a.rho(.2,.4)===a.rho(.4,.2));let v=s({});t('required span',v.classification.status==='LOCAL_REQUIRED');t('below span',s({lengthM:19.99}).classification.status==='APPROXIMATE');t('required cantilever',s({support:'CANTILEVER',lengthM:5,EI:100000}).classification.status==='LOCAL_REQUIRED');t('below cantilever',s({support:'CANTILEVER',lengthM:4.99,EI:100000}).classification.status==='APPROXIMATE');t('DTS3 approximate',s({dts:'3'}).classification.status==='APPROXIMATE');t('locked',v.realDesignAllowed===false&&v.combinationTransferAllowed===false&&v.modalAdequacyConfirmed===false);t('fixed displacements',v.modes.every(m=>v.matrices.fixed.every(d=>m.u[d]===0)));t('unsupported column must stay classified local',vertical69j.classify('1',[{id:'c',kind:'column',onBeam:true,inclined:false}])[0].status==='LOCAL_REQUIRED');return ok}''',base)
 summary=[]
 for name,over in cases:
  a={**base,**over};v=page.evaluate('a=>verticalLocal69j.solve(a)',a);K,M,free,fixed,r=independent_matrices(a);kf=K[np.ix_(free,free)];mf=M[np.ix_(free,free)];b=(M@r)[free];lam,phi=eigh(kf,mf);nm=a['modeCount'];period=2*np.pi/np.sqrt(lam[:nm]);gamma=phi.T@b
  assert np.allclose(kf,v['matrices']['Kf'],rtol=1e-10,atol=1e-7) and np.allclose(mf,v['matrices']['Mf'],atol=1e-10)
  assert np.allclose(period,[m['periodS'] for m in v['modes']],rtol=2e-7);assert np.allclose(gamma[:nm]**2,[m['effectiveMass'] for m in v['modes']],rtol=1e-5,atol=1e-8)
  assert np.isclose(v['totalMass'],r@M@r);assert np.isclose(v['ratio'],sum(gamma[:nm]**2)/(r@M@r));assert np.isclose(v['allMass'],sum(gamma**2));h=a['lengthM']/a['elements'];C=np.array(v['C']);rr=np.minimum.outer(period,period)/np.maximum.outer(period,period);rho=8*.05**2*(1+rr)*rr**1.5/((1-rr**2)**2+4*.05**2*rr*(1+rr)**2);assert np.allclose(C,rho,atol=1e-7)
  tad=a['SD1']/a['SDS']/15;tbd=a['SD1']/a['SDS']/3;sa=a['SDS']*np.where(period<=tad,.32+.48*period/tad,np.where(period<=tbd,.8,.8*tbd/period));U=np.zeros((len(K),nm));U[free,:]=phi[:,:nm]*(gamma[:nm]*sa*9.81/lam[:nm]);checks=0
  for s in v['stations']:
   e=s['element'];x=(s['xM']-e*h)/h;D=np.array([[1-3*x*x+2*x**3,h*(x-2*x*x+x**3),3*x*x-2*x**3,h*(-x*x+x**3)],a['EI']*np.array([(-6+12*x)/h**2,(-4+6*x)/h,(6-12*x)/h**2,(-2+6*x)/h]),a['EI']*np.array([12/h**3,6/h**2,-12/h**3,6/h**2])]);A=D@U[2*e:2*e+4];exp=np.sqrt(np.maximum(0,np.diag(A@rho@A.T)));assert np.allclose(exp,s['cqc'],rtol=3e-5,atol=1e-5),(name,s['xM'],exp,s['cqc']);checks+=3
  P=np.zeros((len(K),nm));P[free,:]=phi[:,:nm]*(gamma[:nm]*sa*9.81);R=K@U-M@P
  for q in v['reactions']:
   z=R[q['dof']];assert np.isclose(np.sqrt(z@rho@z),q['cqc'],rtol=3e-5,atol=1e-5)
  exact=None
  if not a.get('pointMasses'):
   beta={'PINNED':np.pi,'FIXED':4.730040744862704,'CANTILEVER':1.875104068711961}[a['support']];exact=2*np.pi/(beta**2*np.sqrt(a['EI']/a['massPerM'])/a['lengthM']**2);assert abs(period[0]/exact-1)<1e-4
  row=dict(case=name,classification=v['classification']['status'],T1=period[0],analyticalT1=exact,massRatio=v['ratio'],availableRatio=v['availableRatio'],modes=nm,stations=len(v['stations']),components=checks,maxCQC=np.max([s['cqc'] for s in v['stations']],axis=0).tolist(),maxEigenResidual=max(m['residual'] for m in v['modes']),designLocked=not v['realDesignAllowed']);summary.append(row);print(name,period[0],v['ratio'],checks,flush=True)
 live=page.evaluate('''()=>{let h=document.createElement('div');document.body.append(h);panelVerticalLocal69j(h);h.querySelector('button').click();let o=h.querySelector('pre'),v=JSON.parse(o.textContent);if(!v.periods.length||v.realDesignAllowed!==false)throw Error('live');let x=h.querySelector('input');x.value='';x.dispatchEvent(new Event('input'));if(!o.textContent.includes('iptal'))throw Error('invalidate');h.querySelector('button').click();if(!o.textContent.startsWith('RED'))throw Error('empty');return {calculation:true,inputInvalidation:true,blankRejected:true,designLocked:true}}''');browser.close()
(p/'summary.json').write_text(json.dumps(dict(units=units,cases=summary,live=live),indent=2));print('OK',len(units),len(summary),sum(x['components'] for x in summary))
