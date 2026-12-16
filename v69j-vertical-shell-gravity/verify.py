"""Re-solve three gravity cases on actual remesh and recover shell stresses."""
import hashlib,importlib.util,json,os,shutil,sys
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
from shell import recover,patch,require,ORDER,UNITS,operators
from freebody import audit
from physical import evaluate
from membrane import compare

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('remesh',ROOT/'v69j-vertical-remesh-gravity/verify.py')
remesh=importlib.util.module_from_spec(spec); spec.loader.exec_module(remesh)

RUN="""([r,raw,src])=>{
 const a=response69i.prepare(r,raw,src);
 const {n,nodes,rows,upper,F,children,model,realDesignAllowed,rcDesignAllowed,dynamicDesignAllowed}=a.m;
 const ops=a.els.filter(f=>f.kind==='shell').map(f=>{
  const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2));
  const t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
  return {id:f.id,dofs:f.dofs,area:b.areaM2,axes:b.axes,B:b.B,D:b.D,thickness:b.thicknessM,
   bendingD:t.bendingD,curvatureB:t.curvatureBAtGauss,shearB:t.shearBAtGauss,shearS:t.shearS,
   Kglobal:dkmtShellTri(f.xyz,f.tCm,f.E,f.nu,f.effective).Kglobal};
 });
 return JSON.stringify({mesh:{n,nodes,rows,upper,F,children,model,realDesignAllowed,rcDesignAllowed,dynamicDesignAllowed},parts:a.els,ops},
 (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""

def check(obj,src,p):
    r=obj['r']; m=p['mesh']
    # Reuse all previous remesh identity, load and independent solution regressions.
    prior=remesh.check(obj,src,p)
    rr=dict(r,n=m['n'],nodes=m['nodes'],rows=m['rows'],upper=m['upper'])
    system=remesh.operators(rr)
    K=system[0]
    shells=[f for f in p['parts'] if f['kind']=='shell']
    ops={o['id']:o for o in p['ops']}
    require(len(ops)==len(p['ops'])==len(shells)>0,'Shell coverage')
    nodes={tuple(n['dofs']):n for n in m['nodes']}
    for f in shells:
        op=ops[f['id']]
        require(f['dofs']==op['dofs'],'Shell DOFs')
        ids=np.asarray(f['dofs']).reshape(3,6)
        require(len(set(f['dofs']))==18,'Duplicate shell DOF')
        np.testing.assert_allclose([nodes[tuple(i)]['xyzM'] for i in ids],np.asarray(f['xyz'])/100,
                                   rtol=1e-10,atol=1e-9)
        patch(f,op)
    cases={}
    for case in ('G','Q','G+Q'):
        F=sum(np.asarray(m['F'][k]) for k in case.split('+'))
        a=remesh.solve(system,F); x=a['u']; assembled=np.zeros(m['n'])
        result=[]; internal={}; horizontal=np.zeros(m['n'])
        for f in p['parts']:
            idx=np.asarray(f['dofs'])-1
            if f['kind']=='shell':
                row=recover(f,ops[f['id']],x[idx])
                row['cls']=r['classes'][f['element']]
                result.append(row)
                internal[f['id']]=np.asarray(row['internalNodal'])
            else:
                internal[f['id']]=np.asarray(f['Kglobal'])@x[idx]
            assembled[idx]+=internal[f['id']]
        for s in r['horizontal']:
            i=s['dof']-1; k=s.get('kKNperM',s.get('k'))
            assembled[i]+=k*x[i]
            horizontal[i]-=k*x[i]
        ref=K@x
        error=float(np.max(abs(assembled-ref))/max(1,np.max(abs(ref))))
        require(error<1e-7,'Global elastic internal force assembly')
        worst=max(t['virtualWorkResidual'] for t in result)
        energy_ratio=max(t['energyError']/t['energyBudget'] for t in result)
        print(r['id'],case,len(result),'shells',len(result)*3,'Gauss stations',
              'assembly',error,'virtual work',worst,'energy budget ratio',energy_ratio,flush=True)
        body=audit(m['nodes'],p['parts'],r['classes'],internal,F,a['reaction'],a['constraint'],horizontal,m['rows'],a['multipliers'])
        print(r['id'],case,len(body['cuts']),'discrete free-body cuts',
              'max residual',max(c['discreteResidual'] for c in body['cuts']),
              'topology counts', {k:sum(c['topology']==k for c in body['cuts']) for k in sorted({c['topology'] for c in body['cuts']})},flush=True)
        physical=evaluate(m['nodes'],p['parts'],src,case,prior['cases'][case]['frames'],result,body,r['classes'])
        print(r['id'],case,'physical cut max scaled residual',physical['maxScaledResidual'],flush=True)
        worst_cut=max(physical['cuts'],key=lambda c:c['scaledResidual'])
        print(r['id'],case,'worst cut',worst_cut['zM'],'residual',worst_cut['residual'],
              'budget by class',worst_cut['residualBudget']['byClass'],flush=True)
        candidate=compare(m['nodes'],p['parts'],src,case,prior['cases'][case]['frames'],result,body,r['classes'],physical)
        print(r['id'],case,'affine membrane raw/candidate',candidate['rawMaxScaledResidual'],
              candidate['candidateMaxScaledResidual'],'wall edge jumps',candidate['rawWallEdges'],candidate['candidateWallEdges'],flush=True)
        cases[case]=dict(shells=result,discreteFreeBody=body,physicalCuts=physical,membraneCandidate=candidate,assemblyResidual=error,maxVirtualWorkResidual=worst,maxEnergyBudgetRatio=energy_ratio,
                         active=a['active'],open=a['open'])
    return dict(remesh.LOCKS,model=r['id'],mesh='v69c',cases=cases,
                order=ORDER,units=UNITS,shellLocalAxesOnly=True,
                simultaneousSignedActions=False,combinationRows=[],
                scope='LINEAR_ELASTIC_SHELL_GRAVITY_DIAGNOSTIC')

def main(out):
    engine=ROOT/'v69j-vertical-review/index.html'; reports=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),
                                   args=['--no-sandbox'])
        page=browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(engine.read_text())
        for name in remesh.MODELS:
            raw=(ROOT/'v68t'/f'raw-{name}.json').read_bytes()
            load=(ROOT/'v68tc'/f'load-{name}.json').read_bytes()
            obj,src=map(json.loads,(raw,load))
            p=json.loads(page.evaluate(RUN,[obj['r'],obj['raw'],src]))
            result=check(obj,src,p)
            result['sourceSHA256']=[hashlib.sha256(v).hexdigest() for v in (raw,load)]
            reports.append(result)
        browser.close()
    with Path(out).open('x') as f:
        json.dump(dict(engineSHA256=hashlib.sha256(engine.read_bytes()).hexdigest(),models=reports),
                  f,allow_nan=False,separators=(',',':'))

if __name__=='__main__':
    main(sys.argv[1])
