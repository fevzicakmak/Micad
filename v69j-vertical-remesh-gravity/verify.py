"""Diagnostic G/Q/G+Q solves on the actual v69c remesh; no design transfer."""
import hashlib,json,os,shutil,sys
from pathlib import Path
import numpy as np
from scipy.linalg import null_space,cho_factor,cho_solve
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'v69j-vertical-gravity'))
from gravity import operators,solve,require
from actions import recover,close

MODELS=('R1','L1','R5','W2-equal','W2-centered','W2-offset')
LOCKS=dict(designAllowed=False,realDesignAllowed=False,rcDesignAllowed=False,
           dynamicDesignAllowed=False,combinationTransferAllowed=False)
RUN="""([r,raw,src])=>{
 const a=response69i.prepare(r,raw,src);
 const {n,nodes,rows,upper,F,children,model,realDesignAllowed,rcDesignAllowed,dynamicDesignAllowed}=a.m;
 return JSON.stringify({mesh:{n,nodes,rows,upper,F,children,model,realDesignAllowed,rcDesignAllowed,dynamicDesignAllowed},parts:a.els},
 (_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""

def resultant(nodes,load):
    idx=np.asarray([n['dofs'] for n in nodes])-1
    require(np.array_equal(np.sort(idx.ravel()),np.arange(len(load))), 'Node coverage')
    f=np.asarray(load)[idx]
    x=np.asarray([n['xyzM'] for n in nodes])
    return np.r_[f[:,:3].sum(axis=0),(f[:,3:]+np.cross(x,f[:,:3])).sum(axis=0)]

def partition(original,packet):
    """Bind actual modal frame IDs to original member intervals; never infer by proximity."""
    m,parts=packet['mesh'],packet['parts']
    old={p['id']:p for p in original if p['kind']=='frame'}
    require(len(old)==sum(p['kind']=='frame' for p in original),'Original identity')
    by={p['id']:p for p in parts}
    require(len(by)==len(parts),'Duplicate part')
    groups={key:[] for key in old}
    for i,c in enumerate(m['children'],1):
        key=c['parent']
        parent=old[key]
        p=by[key+'#'+str(i)]
        t0,t1=c['t0'],c['t1']
        require(p['kind']=='frame' and p['parent']==key and p['element']==parent['element']
                and p['dofs']==c['dofs'] and 0<=t0<t1<=1,'Child identity')
        x=np.asarray(parent['from']); d=np.asarray(parent['to'])-x
        close(p['from'],x+t0*d,'Child I coordinate')
        close(p['to'],x+t1*d,'Child J coordinate')
        close(p['lengthM'],parent['lengthM']*(t1-t0),'Child length')
        close(p['axes'],parent['axes'],'Child axes')
        close(p['section']['areaM2'],parent['section']['areaM2'],'Child section')
        groups[key].append((t0,t1,p))
    for key,group in groups.items():
        if not group:
            p=by[key]
            require(p==old[key],'Unsplit frame changed')
            group.append((0.,1.,p))
        else:
            require(key not in by,'Parent retained alongside children')
        group.sort(key=lambda x:x[0])
        require(group[0][0]==0 and group[-1][1]==1,'Member coverage')
        require(group[0][2]['dofs'][:6]==old[key]['dofs'][:6] and
                group[-1][2]['dofs'][6:]==old[key]['dofs'][6:],'Member endpoints')
        for left,right in zip(group,group[1:]):
            require(left[1]==right[0] and left[2]['dofs'][6:]==right[2]['dofs'][:6],
                    'Gap, overlap or disconnected station')
    require({p['id'] for g in groups.values() for _,_,p in g}==
            {p['id'] for p in parts if p['kind']=='frame'},'Frame coverage')
    require({p['id']:p for p in original if p['kind']=='shell'}==
            {p['id']:p for p in parts if p['kind']=='shell'},'Shell changed')
    return groups

def reduced_reference(system,F,P):
    """Independent null-space active-set solution, without KKT multipliers."""
    K,C,springs=system
    rhs=P.T@F
    base=P.T@(K@P)
    active=springs>0
    seen=set()
    for _ in range(64):
        key=active.tobytes()
        require(key not in seen,'Reduced contact cycle')
        seen.add(key)
        A=base+P.T@((springs*active)[:,None]*P)
        u=P@cho_solve(cho_factor(A),rhs)
        require(np.isfinite(u).all(),'Reduced displacement')
        new=(springs>0)&(u<0)
        if np.array_equal(new,active):
            return u
        active=new
    raise ValueError('Reduced contact iteration limit')

def station_jumps(groups,frames,solution,original_n,F):
    """Both sides of an MPC-loaded interior cut stay separate."""
    by={f['id']:f for f in frames}
    require(len(by)==len(frames),'Duplicate recovered action')
    records=[]; worst=0.
    scale=max(1.,float(np.max(abs(F))))
    for parent,group in groups.items():
        for left,right in zip(group,group[1:]):
            p,q=left[2],right[2]
            idx=np.asarray(p['dofs'][6:])-1
            require(np.all(idx>=original_n),'Expected new internal node')
            axes=np.asarray(p['axes'])
            c=solution['constraint'][idx]
            reaction=np.r_[axes@c[:3],axes@c[3:]]
            jump=np.asarray(by[p['id']]['J'])-np.asarray(by[q['id']]['I'])
            error=float(np.max(abs(jump-reaction)))
            require(error<1e-6*scale,'Interior station equilibrium')
            worst=max(worst,error)
            records.append(dict(parent=parent,t=left[1],left=p['id'],right=q['id'],
                                jump=jump.tolist(),constraint=reaction.tolist()))
    return records,worst

def check(obj,src,packet):
    r=obj['r']; m=packet['mesh']
    require(m['model']==r['id'] and all(m[k] is False for k in
            ('realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed')),'Mesh scope')
    require(m['n']>=r['n'] and m['nodes'][:len(r['nodes'])]==r['nodes'],'Original nodes changed')
    groups=partition(obj['raw'],packet)
    remesh=dict(r,n=m['n'],nodes=m['nodes'],rows=m['rows'],upper=m['upper'])
    parts=dict(r=remesh,raw=packet['parts'])
    remapped=dict(src,G=m['F']['G'],Q=m['F']['Q'])
    for k in ('G','Q'):
        close(resultant(r['nodes'],src[k]),resultant(m['nodes'],m['F'][k]),k+' resultant')
    original=operators(r); system=operators(remesh)
    K,C,springs=system
    P=null_space(C.toarray())
    require(P.shape[1]>0,'No free DOFs')
    results={}
    for case in ('G','Q','G+Q'):
        F=sum(np.asarray(remapped[k]) for k in case.split('+'))
        F0=sum(np.asarray(src[k]) for k in case.split('+'))
        a=solve(system,F); b=solve(original,F0)
        ref=reduced_reference(system,F,P)
        np.testing.assert_allclose(a['u'],ref,rtol=1e-7,atol=1e-9)
        require(np.array_equal(a['u'][springs>0]<0,ref[springs>0]<0),'Reference contact state')
        frames=recover(parts,remapped,case,a['u'])
        original_frames=recover(obj,src,case,b['u'])
        jumps,error=station_jumps(groups,frames,a,r['n'],F)
        identities={p['id']:(key,t0,t1) for key,g in groups.items() for t0,t1,p in g}
        for f in frames:
            f['parent'],f['t0'],f['t1']=identities[f['id']]
        results[case]=dict(frames=frames,originalFrames=original_frames,jumps=jumps,
            maxJumpResidual=error,active=a['active'],open=a['open'],originalOpen=b['open'],
            residual=a['residual'],compatibility=a['compatibility'],
            referenceMaxDisplacementDelta=float(np.max(abs(a['u']-ref))),
            originalNodeMaxDisplacementDelta=float(np.max(abs(a['u'][:r['n']]-b['u']))))
        print(r['id'],case,len(frames),'frames',len(jumps),'interior stations',
              'reference displacement delta',results[case]['referenceMaxDisplacementDelta'],
              'jump residual',error,'open',a['open'],flush=True)
    return dict(LOCKS,model=r['id'],mesh='v69c',cases=results,
                components=['N','Vy','Vz','T','My','Mz'],units=['kN']*3+['kNm']*3,
                shellInternalActionsAvailable=False,simultaneousSignedActions=False,
                combinationRows=[],scope='REMESH_GRAVITY_DIAGNOSTIC')

def main(out):
    engine=ROOT/'v69j-vertical-review/index.html'
    reports=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),
                                   args=['--no-sandbox'])
        page=browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(engine.read_text())
        for name in MODELS:
            raw=(ROOT/'v68t'/f'raw-{name}.json').read_bytes()
            load=(ROOT/'v68tc'/f'load-{name}.json').read_bytes()
            obj,src=map(json.loads,(raw,load))
            packet=json.loads(page.evaluate(RUN,[obj['r'],obj['raw'],src]))
            report=check(obj,src,packet)
            report['sourceSHA256']=[hashlib.sha256(x).hexdigest() for x in (raw,load)]
            reports.append(report)
        browser.close()
    with Path(out).open('x') as f:
        json.dump(dict(engineSHA256=hashlib.sha256(engine.read_bytes()).hexdigest(),
                       models=reports),f,allow_nan=False,separators=(',',':'))

if __name__=='__main__':
    main(sys.argv[1])
