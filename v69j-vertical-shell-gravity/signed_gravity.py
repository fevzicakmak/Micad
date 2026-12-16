"""Signed weighted gravity response diagnostics, NOT normative combinations.

Every weighted load is directly solved with compression-only contact.
Superposition is checked only when exact active masks coincide, not assumed.
"""
import copy,hashlib,importlib.util,json,os,shutil,sys
from pathlib import Path
import numpy as np
from scipy.linalg import null_space
from playwright.sync_api import sync_playwright
from shell import recover,require,close,ORDER,UNITS

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('shell_verify',Path(__file__).with_name('verify.py'))
sv=importlib.util.module_from_spec(spec); spec.loader.exec_module(sv)
remesh=sv.remesh

WEIGHTS=((1.,1.),(1.2,.8),(.9,0.),(1.,-.25))

def weighted_source(src,g,q):
    require(np.isfinite([g,q]).all() and g>0,'Diagnostic weights')
    out=copy.deepcopy(src)
    for m in out['materials']: m['gammaKNm3']*=g
    for r in out['records']:
        require(r['case'] in ('G','Q'),'Unsupported source')
        r['q']=(np.asarray(r['q'])*(g if r['case']=='G' else q)).tolist()
    for tag,k in [('G',g),('Q',q)]: out[tag]=(np.asarray(src[tag])*k).tolist()
    return out

def mask(system,sol):
    return (system[2]>0)&(sol['u']<0)

def linear_check(system,a,b,c,g,q):
    # A zero coefficient does not require the inactive basis case's contact mask.
    m=mask(system,c)
    compatible=(g==0 or np.array_equal(mask(system,a),m)) and (q==0 or np.array_equal(mask(system,b),m))
    delta=float(np.max(abs(c['u']-g*a['u']-q*b['u'])))
    if compatible:
        close(c['u'],g*a['u']+q*b['u'],'Same contact mask superposition',rtol=1e-7,atol=1e-9)
        close(c['reaction'],g*a['reaction']+q*b['reaction'],'Same mask vertical reactions',rtol=1e-7,atol=1e-6)
    return compatible,delta

def run(obj,src,p):
    r=obj['r']; m=p['mesh']
    require(all(m[k] is False for k in ('realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed')),'Mesh scope')
    rr=dict(r,n=m['n'],nodes=m['nodes'],rows=m['rows'],upper=m['upper'])
    system=remesh.operators(rr); P=null_space(system[1].toarray())
    remapped=dict(src,G=m['F']['G'],Q=m['F']['Q'])
    G,Q=(np.asarray(remapped[k]) for k in ('G','Q'))
    ga,qa=remesh.solve(system,G),remesh.solve(system,Q)
    ops={o['id']:o for o in p['ops']}; results=[]
    parts={f['id']:f for f in p['parts']}
    require(len(parts)==len(p['parts']),'Unique part identity')
    for g,q in WEIGHTS:
        load=g*G+q*Q
        sol=remesh.solve(system,load)
        ref=remesh.reduced_reference(system,load,P)
        close(sol['u'],ref,'Independent weighted contact solution',rtol=1e-7,atol=1e-9)
        require(np.array_equal(mask(system,sol),(system[2]>0)&(ref<0)),'Independent contact mask')
        linear,delta=linear_check(system,ga,qa,sol,g,q)
        # Scale physical line and surface loads, not just end-force vectors.
        source=weighted_source(remapped,g,q)
        frames=remesh.recover(dict(r=rr,raw=p['parts']),source,'G+Q',sol['u'])
        for row in frames:
            f=parts[row['id']]
            row.update(parent=f.get('parent',f['id']),dofs=f['dofs'],axes=f['axes'],
                       fromM=f['from'],toM=f['to'],cls=r['classes'][f['element']])
        shells=[]; assembled=np.zeros(m['n'])
        for f in p['parts']:
            idx=np.asarray(f['dofs'])-1
            if f['kind']=='shell':
                row=recover(f,ops[f['id']],sol['u'][idx])
                row['cls']=r['classes'][f['element']]
                shells.append(row); assembled[idx]+=row['internalNodal']
            else:
                assembled[idx]+=np.asarray(f['Kglobal'])@sol['u'][idx]
        for s in r['horizontal']:
            idx=s['dof']-1; assembled[idx]+=s.get('kKNperM',s.get('k'))*sol['u'][idx]
        ku=system[0]@sol['u']
        error=float(np.max(abs(assembled-ku))/max(1,np.max(abs(ku))))
        require(error<1e-7,'Weighted assembly')
        results.append(dict(weights=dict(G=g,Q=q),contactActiveDofs=(np.flatnonzero(mask(system,sol))+1).tolist(),
                            open=sol['open'],referenceMaxDelta=float(np.max(abs(sol['u']-ref))),
                            superpositionApplicable=linear,superpositionMaxDelta=delta,
                            assemblyResidual=error,displacements=sol['u'].tolist(),
                            verticalReactions=sol['reaction'].tolist(),constraintReactions=sol['constraint'].tolist(),
                            frames=frames,shells=shells,designAllowed=False,
                            scope='DIAGNOSTIC_DIRECT_SIGNED_GRAVITY_NOT_CODE_COMBINATION'))
        print(r['id'],g,q,'weighted frames/shells',len(frames),len(shells),'open',sol['open'],
              'same contact',linear,'reference delta',results[-1]['referenceMaxDelta'],flush=True)
    return dict(remesh.LOCKS,model=r['id'],cases=results,frameOrder=['N','Vy','Vz','T','My','Mz'],frameUnits=['kN']*3+['kNm']*3,
                shellOrder=ORDER,shellUnits=UNITS,normativeCombinationVerified=False,
                simultaneousDynamicActions=False,combinationRows=[])

def main(out):
    reports=[]; engine=ROOT/'v69j-vertical-review/index.html'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(engine.read_text())
        for name in remesh.MODELS:
            raw=(ROOT/'v68t'/f'raw-{name}.json').read_bytes()
            load=(ROOT/'v68tc'/f'load-{name}.json').read_bytes()
            obj,src=map(json.loads,(raw,load))
            p=json.loads(page.evaluate(sv.RUN,[obj['r'],obj['raw'],src]))
            result=run(obj,src,p); result['sourceSHA256']=[hashlib.sha256(x).hexdigest() for x in (raw,load)]
            reports.append(result)
        browser.close()
    with Path(out).open('x') as f:
        json.dump(dict(engineSHA256=hashlib.sha256(engine.read_bytes()).hexdigest(),models=reports,
                       designAllowed=False,normativeCombinationVerified=False),f,allow_nan=False,separators=(',',':'))

if __name__=='__main__': main(sys.argv[1])
