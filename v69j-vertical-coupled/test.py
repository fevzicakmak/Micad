from pathlib import Path
import json, os, shutil, math, copy
import numpy as np
from scipy.linalg import eigh
from playwright.sync_api import sync_playwright
p=Path(__file__).parent

def independent(a):
    nodes={n['id']:(i,n) for i,n in enumerate(a['nodes'])}; N=3*len(nodes); K=np.zeros((N,N)); M=K.copy(); fixed=[]; springs=[]; r=np.tile([0,1,0],len(nodes)); elements={}
    for i,n in nodes.values():
        for j,(f,k) in enumerate(zip(n['fixed'],n['springs'])):
            if f: fixed.append(3*i+j)
            if k: springs.append((3*i+j,k)); K[3*i+j,3*i+j]+=k
        M[3*i,3*i]+=n['mass'];M[3*i+1,3*i+1]+=n['mass']
    x,w=np.polynomial.legendre.leggauss(5)
    for e in a['members']:
        i,n=nodes[e['i']]; j,m=nodes[e['j']]; dx=m['x']-n['x'];dz=m['z']-n['z'];L=math.hypot(dx,dz); c=dx/L;s=dz/L
        T=np.kron(np.eye(2),np.array([[c,s,0],[-s,c,0],[0,0,1]]));ds=np.r_[3*i:3*i+3,3*j:3*j+3]; k=np.zeros((6,6)); mass=k.copy()
        for t,weight in zip((x+1)/2,w*L/2):
            A=np.array([1-t,0,0,t,0,0]); B=np.array([-1/L,0,0,1/L,0,0]); H=np.array([0,1-3*t*t+2*t**3,L*(t-2*t*t+t**3),0,3*t*t-2*t**3,L*(-t*t+t**3)]); D=np.array([0,(-6+12*t)/L**2,(-4+6*t)/L,0,(6-12*t)/L**2,(-2+6*t)/L]); k+=weight*(e['EA']*np.outer(B,B)+e['EI']*np.outer(D,D));mass+=weight*e['massPerM']*(np.outer(A,A)+np.outer(H,H))
        K[np.ix_(ds,ds)]+=T.T@k@T;M[np.ix_(ds,ds)]+=T.T@mass@T;elements[e['id']]=(e,L,T,ds,c,s)
    free=np.setdiff1d(np.arange(N),fixed);return K,M,free,fixed,springs,r,elements

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844});page.goto('about:blank');page.evaluate("()=>{let store=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}})}");page.set_content((p/'index.html').read_text())
    units=page.evaluate('''()=>{let a=verticalCoupled69j,t=[],ok=(n,v)=>{if(!v)throw Error(n);t.push(n)},reject=f=>{try{f();return false}catch(e){return true}},bad=(n,f)=>{let x=a.example();f(x);ok(n,reject(()=>a.solve(x)))};bad('empty nodes',x=>x.nodes=[]);bad('duplicate node',x=>x.nodes[1].id=x.nodes[0].id);bad('missing node',x=>x.members[0].j='missing');bad('duplicate member',x=>x.members[1].id=x.members[0].id);bad('negative EA',x=>x.members[0].EA=-1);bad('zero EI',x=>x.members[0].EI=0);bad('negative mass',x=>x.nodes[0].mass=-1);bad('zero member mass',x=>x.members[0].massPerM=0);bad('unknown support',x=>x.nodes[0].fixed=[true]);bad('negative spring',x=>x.nodes[2].springs[0]=-1);bad('fixed and spring',x=>x.nodes[0].springs[0]=10);bad('missing transfer flag',x=>delete x.members[2].onBeam);bad('disconnected node',x=>x.members.pop());bad('zero length',x=>x.nodes[1].x=0);bad('short physical span',x=>x.members[0].physicalSpanM=5);bad('invalid modes',x=>x.modeCount=100);bad('invalid spectrum',x=>x.SDS=0);bad('mechanism',x=>x.nodes.forEach(n=>n.fixed=[false,false,false]));let r=a.solve(a.example()),i=a.solve(a.example('inclined'));ok('split physical beam mandatory',r.classification.find(v=>v.id==='AB').status==='LOCAL_REQUIRED');let miss=a.example();delete miss.members[0].physicalSpanM;ok('missing physical span unresolved',a.solve(miss).classification.find(v=>v.id==='AB').status==='UNRESOLVED');ok('transfer topology candidate',r.topology[0].adjacentBeams.length===2&&r.topology[0].verified===false);ok('transfer mandatory',r.classification.find(v=>v.id==='BD').reasons.includes('4.4.3.1c'));ok('inclined mandatory',i.classification.find(v=>v.id==='BD').reasons.includes('4.4.3.1d'));ok('design locked',r.realDesignAllowed===false&&r.combinationTransferAllowed===false&&r.modalAdequacyConfirmed===false);let s=r.stations[0],d={member:s.member,xM:s.xM,component:'M',G:10,Q:2,S:0,H:0,EX:4,EY:2},c=a.combinationDiagnostic(r,d);ok('component envelope locked',c.combinationTransferAllowed===false&&c.rows.length===32&&c.Ez===s.cqc[2]);ok('station mismatch rejected',reject(()=>a.combinationDiagnostic(r,{...d,xM:999})));ok('unsupported vector rejected',reject(()=>a.combinationDiagnostic(r,{...d,component:'ALL'})));ok('negative modal amplitude rejected',reject(()=>a.combinationDiagnostic(r,{...d,EX:-1})));return t}''')
    cases=[]
    for kind in ['transfer','inclined','spring','cantilever']:
        a=page.evaluate('k=>verticalCoupled69j.example(k)',kind);cases.append((kind,a));a=copy.deepcopy(a);a['modeCount']=sum(sum(not f for f in n['fixed']) for n in a['nodes']);cases.append((kind+'-all',a))
    a=copy.deepcopy(cases[0][1]);a['nodes'][2]['fixed']=[False,False,False];a['nodes'][2]['springs']=[2e5,1e5,5e4];a['nodes'][3]['x']=13;cases.append(('inclined-spring',a))
    a=copy.deepcopy(cases[0][1]);a['nodes'][0]['mass']=10;cases.append(('fixed-node-mass',a))
    a=copy.deepcopy(cases[0][1]);a['nodes'][3]['mass']=40;cases.append(('heavy-transfer',a))
    # Preserve physical span / end connections while refining the planar frame.
    for n,mode_count in [(2,16),(4,24)]:
        a=copy.deepcopy(cases[0][1]); lookup={v['id']:v for v in a['nodes']}; members=[]
        for e in a['members']:
            i,j=lookup[e['i']],lookup[e['j']]; ids=[i['id']]
            for k in range(1,n):
                id=f"{e['id']}-{k}"; a['nodes'].append(dict(id=id,x=i['x']+(j['x']-i['x'])*k/n,z=i['z']+(j['z']-i['z'])*k/n,fixed=[False]*3,springs=[0]*3,mass=0));ids.append(id)
            ids.append(j['id'])
            for k in range(n):
                # Only the lowest transfer-column segment has the actual beam joint.
                v={**e,'id':f"{e['id']}/{k}",'i':ids[k],'j':ids[k+1]}
                if e['kind']=='column' and k>0:v['onBeam']=False
                members.append(v)
        a['members']=members;a['modeCount']=mode_count;cases.append((f'transfer-refine-{n}',a))
    summary=[]
    for name,a in cases:
        v=page.evaluate('a=>verticalCoupled69j.solve(a)',a);K,M,free,fixed,springs,r,elements=independent(a);kf=K[np.ix_(free,free)];mf=M[np.ix_(free,free)];b=(M@r)[free];lam,phi=eigh(kf,mf);nm=a['modeCount'];period=2*np.pi/np.sqrt(lam[:nm]);gamma=phi.T@b
        assert np.allclose(kf,v['matrices']['Kf'],rtol=1e-10,atol=1e-7) and np.allclose(mf,v['matrices']['Mf'],rtol=1e-10,atol=1e-10),name
        assert np.allclose(period,[m['periodS'] for m in v['modes']],rtol=1e-7),name
        assert np.allclose(gamma[:nm]**2,[m['effectiveMass'] for m in v['modes']],rtol=1e-6,atol=1e-7),name
        assert np.isclose(v['totalMass'],r@M@r) and np.isclose(v['allMass'],sum(gamma**2)) and np.isclose(v['ratio'],sum(gamma[:nm]**2)/(r@M@r)),name
        rr=np.minimum.outer(period,period)/np.maximum.outer(period,period);C=8*.05**2*(1+rr)*rr**1.5/((1-rr**2)**2+4*.05**2*rr*(1+rr)**2);assert np.allclose(C,v['C'],atol=1e-7)
        tad=a['SD1']/a['SDS']/15;tbd=a['SD1']/a['SDS']/3;sa=a['SDS']*np.where(period<=tad,.32+.48*period/tad,np.where(period<=tbd,.8,.8*tbd/period)); U=np.zeros((len(K),nm));U[free]=phi[:,:nm]*(gamma[:nm]*sa*9.81/lam[:nm]);P=np.zeros_like(U);P[free]=phi[:,:nm]*(gamma[:nm]*sa*9.81);F=M@P;R=K@U-F
        for station in v['stations']:
            e,L,T,ds,c,s=elements[station['member']];t=station['xM']/L;D=np.array([[-e['EA']/L,0,0,e['EA']/L,0,0],[0,12*e['EI']/L**3,6*e['EI']/L**2,0,-12*e['EI']/L**3,6*e['EI']/L**2],[0,(-6+12*t)*e['EI']/L**2,(-4+6*t)*e['EI']/L,0,(6-12*t)*e['EI']/L**2,(-2+6*t)*e['EI']/L],[s*(1-t),c*(1-3*t*t+2*t**3),c*L*(t-2*t*t+t**3),s*t,c*(3*t*t-2*t**3),c*L*(-t*t+t**3)]]);V=D@T@U[ds];exp=np.sqrt(np.maximum(0,np.diag(V@C@V.T)));assert np.allclose(exp,station['cqc'],rtol=3e-5,atol=1e-6),(name,station,exp)
        for q in v['reactions']:
            z=R[q['dof']] if q['kind']=='fixed' else -dict(springs)[q['dof']]*U[q['dof']];assert np.isclose(np.sqrt(max(0,z@C@z)),q['cqc'],rtol=3e-5,atol=1e-6),(name,q)
        # For every retained mode, all external translational reactions plus equivalent force sum to zero.
        for mode in v['modes']:
            for d in [0,1]:
                f=sum(mode['inertial'][d::3]);reaction=sum(q['value'] for q in mode['reactions'] if q['dof']%3==d);assert abs(f+reaction)<1e-5*max(1,abs(f),sum(abs(q['value']) for q in mode['reactions'] if q['dof']%3==d)),(name,d,f,reaction)
        row=dict(case=name,T1=period[0],modes=nm,ratio=v['ratio'],availableRatio=v['availableRatio'],stations=len(v['stations']),components=4*len(v['stations']),reactionChecks=len(v['reactions']),maxCQC=np.max([s['cqc'] for s in v['stations']],axis=0).tolist(),maxEigenResidual=max(m['residual'] for m in v['modes']),maxFreeResidual=max(m['freeResidual'] for m in v['modes']),designLocked=not v['realDesignAllowed']);summary.append(row);print(name,round(period[0],6),round(v['ratio'],6),flush=True)
    live=page.evaluate('''()=>{let h=document.createElement('div');document.body.append(h);panelVerticalCoupled69j(h);let b=h.querySelector('button'),o=h.querySelector('pre'),t=h.querySelector('textarea');b.click();let r=JSON.parse(o.textContent);if(!r.periods.length||r.realDesignAllowed!==false)throw Error('live');t.value='bad';t.dispatchEvent(new Event('input'));if(!o.textContent.includes('iptal'))throw Error('invalidate');b.click();if(!o.textContent.startsWith('RED'))throw Error('bad input');return {calculation:true,inputInvalidation:true,badJsonRejected:true,designLocked:true}}''');browser.close()
(p/'summary.json').write_text(json.dumps(dict(units=units,cases=summary,live=live),indent=2));print('OK',len(units),len(summary),sum(s['components'] for s in summary),flush=True)
