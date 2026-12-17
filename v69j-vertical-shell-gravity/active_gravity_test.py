"""Geometry-to-live-static test on isolated editable project fixtures.

Compare a fresh independently assembled Python sparse KKT solution with
browser displacements, frame ends, shell Gauss vectors and contact masks.
"""
import json,os,shutil,sys
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright, expect
from signed_gravity import remesh,weighted_source
from shell import recover
from live_gravity_test import compare

ROOT=Path(__file__).resolve().parents[1]; HERE=Path(__file__).resolve().parent
CAPTURE="""id=>{
 const wall=id==='W2'||id.startsWith('W2-');
 M=validateProject(id.startsWith('W2-')?reference68e.project(id):reference68a.project(id));fi=0;
 const input=staticGravityAssembly69j.template();
 input.static=reference68a.inputs();input.classes={};
 for(const e of input.static.elements){
  const key=e.key.split(':').slice(2).join(':'),el=M.floors.flatMap(f=>f.e).find(v=>v.id===key);
  if(!el)throw Error('Fixture key '+e.key);
  input.classes[e.key]=({Kolon:'column',Kiriş:'beam',Döşeme:'slab',Perde:'wall',Temel:'raft'})[el.type];
 }
 Object.assign(input,{confirm:true,source:'Synthetic active gravity regression'});
 if(['dts','SDS','SD1','modeCount'].some(k=>Object.hasOwn(input,k)))throw Error('Static template contains dynamic fields');
 if(wall)Object.assign(input,{connectionProfile:'SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC',connectionConfirm:true,connectionSource:'Synthetic source-matched monolithic reference'});
 const a=staticGravityAssembly69j.assemble(input);
 if(!wall){
 const dynamicInput={...input,dts:'1',SDS:1,SD1:.4,modeCount:10};
 const legacy=verticalIntegration69j.assemble(dynamicInput);
 const canonical=x=>center65a.canonical(x);
 for(const k of ['r','raw','source','modelHash']){
  if(canonical(a[k])!==canonical(legacy[k]))throw Error('Static/dynamic shared assembly drift: '+k);
 }
 let rejected=false;
 try{verticalIntegration69j.assemble(input)}catch(e){rejected=true}
 if(!rejected)throw Error('Dynamic assembly accepted missing spectrum');
 }else if(!a.r.connectionAudit||a.r.connectionAudit.wall.addedRows<=0||a.r.connectionAudit.designAllowed!==false)throw Error('Wall continuity audit absent');
 const p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
 const {n,nodes,rows,upper,F}=p.m;
 const ops=p.els.filter(f=>f.kind==='shell').map(f=>{
  const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
  return {id:f.id,area:b.areaM2,axes:b.axes,B:b.B,D:b.D,thickness:b.thicknessM,
    bendingD:t.bendingD,curvatureB:t.curvatureBAtGauss,shearB:t.shearBAtGauss,shearS:t.shearS,
    Kglobal:dkmtShellTri(f.xyz,f.tCm,f.E,f.nu,f.effective).Kglobal};
 });
 return JSON.stringify({r:a.r,input,source:a.source,mesh:{n,nodes,rows,upper,F},parts:p.els,ops},(_,x)=>ArrayBuffer.isView(x)?Array.from(x):x);
}"""

def reference(p,g,q):
    m=p['mesh']; r=dict(p['r'],n=m['n'],nodes=m['nodes'],rows=m['rows'],upper=m['upper'])
    src=dict(p['source'],G=m['F']['G'],Q=m['F']['Q'])
    sys=remesh.operators(r); F=g*np.asarray(src['G'])+q*np.asarray(src['Q'])
    a=remesh.solve(sys,F)
    frames=remesh.recover(dict(r=r,raw=p['parts']),weighted_source(src,g,q),'G+Q',a['u'])
    ops={o['id']:o for o in p['ops']}
    shells=[recover(f,ops[f['id']],a['u'][np.asarray(f['dofs'])-1]) for f in p['parts'] if f['kind']=='shell']
    return dict(displacements=a['u'].tolist(),constraintReactions=a['constraint'].tolist(),
                contactActiveDofs=(np.flatnonzero((sys[2]>0)&(a['u']<0))+1).tolist(),
                open=a['open'],frames=frames,shells=shells)

def check_sections(page,p,a,g,q):
    """Independent first-order free-body equilibrium using source loads and local axes."""
    parts={f['id']:f for f in p['parts'] if f['kind']=='frame'}
    material={f['element']:f for f in p['source']['materials']}
    max_error=0.
    for f in a['frames']:
        raw=parts[f['id']]
        G=np.array([0.,0.,-material[raw['element']]['gammaKNm3']*raw['section']['areaM2']])
        Q=np.zeros(3)
        for load in p['source']['records']:
            if load['element']==raw['element'] and load['kind']=='line':
                if load['case']=='G': G+=np.asarray(load['q'])
                elif load['case']=='Q': Q+=np.asarray(load['q'])
        local=np.asarray(raw['axes'])@(g*G+q*Q)
        L=float(np.linalg.norm(np.asarray(raw['to'])-raw['from']))
        load=f['sectionLoad']
        np.testing.assert_allclose(load['qLocalKNm'],local,atol=1e-9)
        np.testing.assert_allclose(load['lengthM'],L,atol=1e-9)
        I=np.asarray(f['I']); J=np.asarray(f['J'])
        for x in [0., L*.31, L]:
            force=I[:3]-x*local
            moment=I[3:]-np.cross([x,0.,0.],I[:3])+np.cross([x*x/2,0.,0.],local)
            if x==L:
                np.testing.assert_allclose(np.r_[force,moment],J,rtol=1e-7,atol=1e-7)
        max_error=max(max_error,load['endError'])
    return max_error

def check_constraint_rows(page,p,a):
    """Independent pivoted QR of the normalized original constraint transpose."""
    from scipy.linalg import lstsq
    rows=p['mesh']['rows']; n=p['mesh']['n']
    C=np.zeros((len(rows),n))
    for i,row in enumerate(rows):
        for term in row['terms']:
            C[i,term['dof']-1]=term['coef']
    scales=np.linalg.norm(C,axis=1)
    assert np.all(scales>0)
    R=np.asarray(a['constraintReactions'])
    u=np.asarray(a['displacements'])
    normalized=C/scales[:,None]
    y,_,rank,_=lstsq(normalized.T,R,cond=1e-10,lapack_driver='gelsy')
    assert rank==len(rows)
    audit=page.evaluate("([rows,u,r])=>liveGravity69j.constraintRowsAudit(rows,u,r)",
                        [rows,a['displacements'],a['constraintReactions']])
    assert audit['rank']==rank and audit['rowCount']==len(rows)
    assert audit['designAllowed'] is False and audit['physicalJointCapacityVerified'] is False
    assert audit['maxCompatibility']<1e-7 and audit['maxRelativeResidual']<1e-7
    mu=np.array([x['multiplier'] for x in audit['rows']])
    np.testing.assert_allclose(mu*scales,y,rtol=2e-6,atol=2e-6)
    np.testing.assert_allclose(C.T@mu,R,rtol=1e-7,atol=2e-6)
    assert np.max(np.abs(normalized@u))<1e-8
    for i,(original,record) in enumerate(zip(rows,audit['rows'])):
        assert record['rowIndex']==i
        for k in ('kind','unit','source'):
            assert record[k]==original.get(k)
        assert len(record['terms'])==len(original['terms'])
        for t,v in zip(original['terms'],record['terms']):
            assert t['dof']==v['dof'] and t['coef']==v['coef']
            np.testing.assert_allclose(v['reaction'],t['coef']*mu[i],atol=1e-10)
    return dict(rowCount=len(rows),rank=int(rank),minNormalizedGramPivot=audit['minNormalizedGramPivot'],
                maxCompatibility=audit['maxCompatibility'],maxRelativeResidual=audit['maxRelativeResidual'],
                maxQRDelta=float(np.max(np.abs(mu*scales-y))))

def check_shell_cuts(page,view):
    """Independent affine fit in physical plane and 3-point line quadrature."""
    common=view['shellCommon']
    A=np.asarray(common['axes']); origin=np.asarray(common['originM'])
    nodes={n['id']:np.asarray(n['xyzM']) for n in view['nodes']}
    xyz=np.array([nodes[n] for p in view['parts'] for n in p['nodeIds']])
    uv=(xyz-origin)@A[:2].T
    result=[]
    for d,axis in enumerate(('u','v')):
        levels=np.sort(np.unique(np.round(uv[:,d],9)))
        widths=np.diff(levels); i=int(np.argmax(widths))
        offset=float((levels[i]+levels[i+1])/2)
        a=page.evaluate("([v,axis,x])=>activeGravity69j.shellCut(v.shellCommon,v.parts,new Map(v.nodes.map(n=>[n.id,n])),axis,x)",[view,axis,offset])
        assert a['designAllowed'] is False and a['physicalFreebodyVerified'] is False
        F=np.zeros(3); M=np.zeros(3); length=0.; count=0
        o=origin+A[d]*offset
        for part in view['parts']:
            pts=np.asarray([nodes[n] for n in part['nodeIds']])
            h=(pts-origin)@A[d]-offset
            hits=[pts[i]+h[i]/(h[i]-h[j])*(pts[j]-pts[i])
                  for i,j in ((0,1),(1,2),(2,0)) if h[i]*h[j]<0]
            if not hits: continue
            assert len(hits)==2
            P,Q=hits; L=np.linalg.norm(Q-P); length+=L; count+=1
            stations=sorted((x for x in common['stations'] if x['partId']==part['id']),key=lambda x:x['at'])
            gp=np.array([x['xyzM'] for x in stations]); xy=(gp-origin)@A[:2].T
            coef=np.linalg.solve(np.c_[np.ones(3),xy],np.array([x['values'] for x in stations]))
            for x,w in zip(*np.polynomial.legendre.leggauss(3)):
                point=(P+Q)/2+x*(Q-P)/2
                v=np.r_[1.,(point-origin)@A[:2].T]@coef
                N=np.array([[v[0],v[2]],[v[2],v[1]]])
                B=np.array([[v[3],v[5]],[v[5],v[4]]])
                force=A[:2].T@N[:,d]+A[2]*v[6+d]
                couple=-np.cross(A[2],A[:2].T@B[:,d])
                F+=w*L/2*force; M+=w*L/2*(np.cross(point-o,force)+couple)
        np.testing.assert_allclose(a['Fglobal'],F,atol=1e-6,rtol=1e-7)
        np.testing.assert_allclose(a['Mglobal'],M,atol=1e-6,rtol=1e-7)
        np.testing.assert_allclose(a['lengthM'],length,atol=1e-8)
        assert len(a['segments'])==count
        shifted=page.evaluate("([v,axis,x])=>activeGravity69j.shellCut(v.shellCommon,v.parts,new Map(v.nodes.map(n=>[n.id,n])),axis,x,.37)",[view,axis,offset])
        np.testing.assert_allclose(shifted['Fglobal'],F,atol=1e-6)
        np.testing.assert_allclose(shifted['Mglobal'],M-np.cross(.37*A[1-d],F),atol=1e-6)
        result.append(dict(axis=axis,lengthM=length,segments=count,maxIntegralError=a['maxIntegralError']))
    return result

def check_shell_perimeter(page,view):
    """Interior rectangle, independently integrate affine fields by 3-point quadrature."""
    c=view['shellCommon']; A=np.asarray(c['axes']); o=np.asarray(c['originM'])
    nodes={n['id']:np.asarray(n['xyzM']) for n in view['nodes']}
    # Place a small rectangle strictly inside one triangle. Other tests cover
    # cross-triangle integration, external edges, and discrete contact reactions.
    pts=np.array([nodes[n] for n in view['parts'][0]['nodeIds']])
    xy=(pts-o)@A[:2].T; center=xy.mean(axis=0)
    radius=min(abs(np.cross(b-a,center-a))/np.linalg.norm(b-a) for a,b in zip(xy,np.roll(xy,-1,axis=0)))
    allxy=np.array([(n-o)@A[:2].T for n in nodes.values()])
    for fraction in (.2,.17,.13,.11,.07):
        half=radius*fraction
        bounds=[float(center[0]-half),float(center[0]+half),float(center[1]-half),float(center[1]+half)]
        if all(np.min(abs(allxy[:,d]-b))>1e-7 for d,b in ((0,bounds[0]),(0,bounds[1]),(1,bounds[2]),(1,bounds[3]))): break
    else: raise AssertionError('No nondegenerate test perimeter')
    a=page.evaluate("([v,b])=>activeGravity69j.shellPerimeter(v.shellCommon,v.parts,new Map(v.nodes.map(n=>[n.id,n])),b,v.foundation)",[view,bounds])
    assert not a['designAllowed'] and not a['punchingTransferAllowed'] and not a['physicalFreebodyVerified']
    assert len(a['sides'])==4
    np.testing.assert_allclose(a['areaM2'],4*half**2,rtol=1e-7)
    np.testing.assert_allclose(a['lengthM'],8*half,atol=1e-8)
    st=sorted((x for x in c['stations'] if x['partId']==view['parts'][0]['id']),key=lambda x:x['at'])
    xy_g=(np.array([x['xyzM'] for x in st])-o)@A[:2].T
    coeff=np.linalg.solve(np.c_[np.ones(3),xy_g],np.array([x['values'] for x in st]))
    F=np.zeros(3); M=np.zeros(3); origin=o+center@A[:2]
    for d in (0,1):
        for sign in (-1,1):
            for q,w in zip(*np.polynomial.legendre.leggauss(3)):
                p=center.copy(); p[d]+=sign*half; p[1-d]+=q*half
                v=np.r_[1.,p]@coeff
                N=np.array([[v[0],v[2]],[v[2],v[1]]])
                B=np.array([[v[3],v[5]],[v[5],v[4]]])
                force=sign*(A[:2].T@N[:,d]+A[2]*v[6+d])
                couple=-sign*np.cross(A[2],A[:2].T@B[:,d])
                F+=w*half*force
                M+=w*half*(np.cross(o+p@A[:2]-origin,force)+couple)
    np.testing.assert_allclose(a['Fglobal'],F,atol=1e-6,rtol=1e-7)
    np.testing.assert_allclose(a['Mglobal'],M,atol=1e-6,rtol=1e-7)
    if view['foundation']:
        assert a['discreteContact']['nodeCount']==0
    if view['cls'] in ('raft','slab'):
        b=page.evaluate("([a,v])=>activeGravity69j.perimeterBalance(a,v.shellCommon,v.loadContext)",[a,view])
        # Small rectangle inside one triangle, no interior mesh nodes.
        assert not b['interiorNodes'] and not b['physicalFreebodyVerified']
        l=next(x for x in view['loadContext']['surfaceLoads'] if x['id']==view['parts'][0]['id'])
        q=view['weights']['G']*np.asarray(l['qG'])+view['weights']['Q']*np.asarray(l['qQ'])
        np.testing.assert_allclose(b['groups']['surface'],np.r_[q*4*half**2,np.zeros(3)],atol=1e-7)
        np.testing.assert_allclose(b['residual'],np.r_[F,M]+np.r_[q*4*half**2,np.zeros(3)],atol=1e-6)
    return dict(areaM2=a['areaM2'],lengthM=a['lengthM'])

def main(out):
    engine=(ROOT/'v69j-vertical-review/index.html').read_text(); i=engine.rfind('</html>')
    active=(HERE/'active_gravity.js').read_text()
    # Fail closed if future upstream assembly changes: only the three spectrum
    # guards may differ, not the shared physical assembly or its validation.
    start=engine.index('function assemble(input){',engine.index('const verticalIntegration69j='))
    end=engine.index('\n// No eccentric',start)
    guard="need(['1','1a','2','2a','3','3a','4','4a'].includes(input.dts),'DTS gerekli');vertical69j.parameters(input.SDS,input.SD1);need(Number.isInteger(input.modeCount)&&input.modeCount>=2&&input.modeCount<=40,'Mod sayısı 2–40');"
    original=engine[start:end]
    assert original.count(guard)==1
    # Explicitly audited differences: source refinement profile and optional
    # omission of the unused preliminary discrete solve in continuous assembly.
    expected=original.replace(guard,'')
    for old,new in [["function assemble(input){","function assembleLegacy(input,preSolve=true){"],
                    ["let s=live65d.input(input.static),before=","let s=refinement(input,live65d.input(input.static)),before="],
                    ["contact=contact61rSolve(k,F0,x.i62.vertical);need(contact.contacts.length===x.i62.vertical.length","contact=preSolve?contact61rSolve(k,F0,x.i62.vertical):null;need(!preSolve||contact.contacts.length===x.i62.vertical.length"],
                    ["solutions:[{name:'G+Q',contacts:contact.contacts,F:F0,displacements:contact.displacements,equilibriumError:contact.equilibriumError}]","solutions:preSolve?[{name:'G+Q',contacts:contact.contacts,F:F0,displacements:contact.displacements,equilibriumError:contact.equilibriumError}]:[]"],
                    ["return {r,raw,source,modelHash:s.modelHash,inputHash:hash65a(center65a.canonical(input))}","if(!preSolve)r.assemblyOnlyContinuous=true;if(input.meshRefinement!==undefined)r.refinementAudit=refinementAudit(input,x);return {r,raw,source,modelHash:s.modelHash,inputHash:hash65a(center65a.canonical(input))}"]]:
        assert expected.count(old)==1, 'Unexpected upstream assembly text'
        expected=expected.replace(old,new,1)
    assert expected in active, 'Static-only assembly drift: re-audit upstream changes'
    html=engine[:i]+'<script>'+ (HERE/'live_gravity.js').read_text()+'\n'+active+'\n</script>'+engine[i:]
    reports=[]; batch_reports=[]; geometry_reports=[]; worker_reports=[]; budget_reports=[]; inspection_reports=[]; section_reports=[]; member_reports=[]; nodal_reports=[]; global_reports=[]; foundation_reports=[]; common_shell_reports=[]; wall_stability_reports=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844})
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(html)
        # This harness replaces M directly with synthetic projects, without
        # activating them in the user's project library. The production 30 s
        # autosave would otherwise revise M.engineering.revision in the middle
        # of a fixture, invalidating the explicit model fingerprint. Disable
        # persistence only in this isolated harness; preserve real stale checks.
        page.evaluate("()=>{activeId=null}")
        assert page.evaluate("()=>{const before=hash65a(center65a.canonical(M));return saveProject('auto')===false&&hash65a(center65a.canonical(M))===before}")
        for name in ('R1','L1','R5'):
            p=json.loads(page.evaluate(CAPTURE,name))
            for g,q in ((1.,1.),(1.2,.8)):
                a=page.evaluate("([i,g,q])=>activeGravity69j.solve(i,g,q)",[p['input'],g,q])
                b=reference(p,g,q); delta=compare(a,b)
                assert a['scope']=='ACTIVE_PROJECT_STATIC_DIAGNOSTIC' and a['seismicInputsUsed'] is False
                assert page.evaluate("([a,i,g,q])=>activeGravity69j.current(a,i,g,q)",[a,p['input'],g,q])
                assert not page.evaluate("([a,i,g,q])=>activeGravity69j.current(a,i,g,q+1)",[a,p['input'],g,q])
                reports.append(dict(model=name,weights=[g,q],maxDisplacementDelta=delta))
                print(name,g,q,'active geometry gravity delta',delta,flush=True)
        # Two triangles, affine Nxx=10+2y and constant other resultants.
        assert page.evaluate("""()=>{
          const xyz=[[0,0,0],[2,0,0],[2,1,0],[0,1,0]],nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          const A=[[1,0,0],[0,1,0],[0,0,1]],values=y=>[10+2*y,2,3,5,7,6,4,8];
          const parts=[[0,1,2],[0,2,3]].map((ids,i)=>{
            const p=ids.map(j=>xyz[j]),ex=p[1].map((v,j)=>v-p[0][j]),L=Math.hypot(...ex),a=ex.map(v=>v/L);
            const axes=[a,[-a[1],a[0],0],[0,0,1]];
            return {id:String(i),nodeIds:ids.map(String),axes,stations:p.map((_,j)=>{
              const q=p[0].map((v,k)=>p.reduce((z,w,l)=>z+w[k]*(j===l?2/3:1/6),0));
              return {at:j+1,xyzM:q,values:activeGravity69j.rotateShell(values(q[1]),A,axes)};
            })};
          });
          const c=activeGravity69j.shellCommonAxes(parts,nodes),a=activeGravity69j.shellCut(c,parts,nodes,'u',.7),
            b=activeGravity69j.shellCut(c,parts,nodes,'u',.7,.3);
          const close=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<1e-9);
          const reject=f=>{try{f();return false}catch{return true}};
          return a.lengthM===1&&close(a.Fglobal,[11,3,4])&&close(a.Mglobal,[8,-5,-17/3])&&
            close(b.Mglobal,[6.8,-5,-71/30])&&a.segments.length===2&&
            reject(()=>activeGravity69j.shellCut(c,parts,nodes,'u',0))&&reject(()=>activeGravity69j.shellCut(c,parts,nodes,'u',3));
        }""")
        # Cross-triangle rectangle: divergence theorem for affine transverse shear.
        assert page.evaluate("""()=>{
          const xyz=[[0,0,0],[2,0,0],[2,1,0],[0,1,0]],nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          const A=[[1,0,0],[0,1,0],[0,0,1]],values=(x,y)=>[10+2*y,2,3,5,7,6,4+2*x,8+3*y];
          const parts=[[0,1,2],[0,2,3]].map((ids,i)=>{
            const p=ids.map(j=>xyz[j]),ex=p[1].map((v,j)=>v-p[0][j]),L=Math.hypot(...ex),a=ex.map(v=>v/L),axes=[a,[-a[1],a[0],0],[0,0,1]];
            return {id:String(i),nodeIds:ids.map(String),axes,stations:p.map((_,j)=>{
              const q=p[0].map((v,k)=>p.reduce((z,w,l)=>z+w[k]*(j===l?2/3:1/6),0));
              return {at:j+1,xyzM:q,values:activeGravity69j.rotateShell(values(q[0],q[1]),A,axes)};
            })};
          });
          const c=activeGravity69j.shellCommonAxes(parts,nodes),b=[.3,1.7,.2,.8];
          const foundation={scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',designAllowed:false,points:[
            {xyzM:[.5,.4,0],reactionKN:10,state:'COMPRESSION'},{xyzM:[1.5,.6,0],reactionKN:0,state:'OPEN'},
            {xyzM:[1.9,.5,0],reactionKN:100,state:'COMPRESSION'}]};
          const a=activeGravity69j.shellPerimeter(c,parts,nodes,b,foundation),close=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<1e-9);
          const reject=f=>{try{f();return false}catch{return true}};
          return Math.abs(a.areaM2-.84)<1e-9&&a.lengthM===4&&close(a.Fglobal,[0,0,4.2])&&close(a.Mglobal,[7.98,-5.04,0])&&
            a.discreteContact.nodeCount===2&&a.discreteContact.openCount===1&&close(a.discreteContact.Fglobal,[0,0,10])&&close(a.discreteContact.Mglobal,[-1,5,0])&&
            reject(()=>activeGravity69j.shellPerimeter(c,parts,nodes,[0,1,.2,.8]))&&
            reject(()=>activeGravity69j.shellPerimeter(c,parts,nodes,[3,4,.2,.8]))&&
            reject(()=>activeGravity69j.shellPerimeter(c,parts,nodes,b,{...foundation,points:[{xyzM:[.3,.5,0],reactionKN:1,state:'COMPRESSION'}]}));
        }""")
        # Manufactured algebraic balance, not a physical column solution.
        assert page.evaluate("""()=>{
          const common={axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const p={scope:'INTERIOR_RECTANGULAR_SHELL_PERIMETER_DIAGNOSTIC',boundsM:[.3,1.7,.2,.8],centerM:[1,.5,0],
            Fglobal:[0,0,4.2],Mglobal:[7.98,-5.04,0],clipped:[{partId:'a',areaM2:.84,centroidM:[1,.5,0]}],
            discreteContact:{Fglobal:[0,0,10],Mglobal:[-1,5,0]}};
          const z=()=>[0,0,0,0,0,0],n=(id,xyz)=>({nodeId:id,xyzM:xyz,frame:z(),point:z(),horizontal:z(),contact:z(),constraint:z()});
          const x=n('a',[.5,.4,0]),y=n('b',[1,.5,0]),out=n('outside',[1.9,.5,0]);
          x.contact[2]=10;y.frame[2]=6;y.point[2]=-2;y.constraint[2]=-2;y.constraint[3]=-6.98;y.constraint[4]=.04;out.contact[2]=100;
          const ctx={scope:'SELECTED_SHELL_LOAD_CONTEXT',designAllowed:false,cls:'raft',weights:{G:1,Q:1},
            surfaceLoads:[{id:'a',qG:[0,0,-4],qQ:[0,0,-1]}],nodalBalances:[x,y,out],sharedShellNodes:[]};
          const a=activeGravity69j.perimeterBalance(p,common,ctx),reject=f=>{try{f();return false}catch{return true}};
          return a.maxRelativeResidual<1e-12&&a.interiorNodes.join()==='a,b'&&a.groups.contact[2]===10&&
            a.groups.frame[2]===-6&&!a.physicalFreebodyVerified&&!a.punchingTransferAllowed&&
            reject(()=>activeGravity69j.perimeterBalance(p,common,{...ctx,sharedShellNodes:['a']}))&&
            reject(()=>activeGravity69j.perimeterBalance({...p,discreteContact:{Fglobal:[0,0,11],Mglobal:[-1,5,0]}},common,ctx))&&
            reject(()=>activeGravity69j.perimeterBalance(p,common,{...ctx,surfaceLoads:[]}));
        }""")
        # Source-matched finite-area column geometry, rigid vertical offset.
        assert page.evaluate("""()=>{
          const nodes=[['c',[1,1,.25]],['t',[1,1,3]],['s1',[.8,.8,0]],['s2',[1.2,.8,0]],['s3',[1.2,1.2,0]],['s4',[.8,1.2,0]]].map(([id,xyzM],i)=>({id,xyzM,dofs:Array.from({length:6},(_,j)=>6*i+j+1)}));
          const rows=Array.from({length:5},(_,j)=>({kind:j<3?'finite-area-column-translation':'finite-area-column-tangent-rotation',rhs:0,terms:[{dof:nodes[0].dofs[j],coef:1},...nodes.slice(2).map(n=>({dof:n.dofs[j],coef:-.25})),...(j===0?[{dof:5,coef:-.25}]:j===1?[{dof:4,coef:.25}]:[])]}));
          const inv={nodes,parts:[{element:'C1',cls:'column',kind:'frame',nodeIds:['c','t'],axes:[[0,0,1],[1,0,0],[0,1,0]],columnSection:{widthM:.4,depthM:.6}}],constraintInventory:{rows,hash:hash65a(center65a.canonical(rows))}};
          const selected={cls:'raft',parts:[{nodeIds:['s1','s2','s3']},{nodeIds:['s1','s3','s4']}]},common={axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const a=activeGravity69j.columnPerimeterCandidates(inv,selected,common),c=a.candidates[0],b=activeGravity69j.columnPerimeterBounds(c,common,.2);
          for(const change of [v=>v.constraintInventory.rows[0].terms[1].coef=-.1,v=>v.constraintInventory.rows[0].terms.at(-1).coef=.25,v=>{v.constraintInventory.rows[4].terms[1].coef=-.1;v.constraintInventory.rows[4].terms[2].coef=-.4},v=>v.nodes[2].xyzM[0]+=.1]){
            const v=structuredClone(inv);change(v);v.constraintInventory.hash=hash65a(center65a.canonical(v.constraintInventory.rows));const x=activeGravity69j.columnPerimeterCandidates(v,selected,common);
            if(x.candidates.length||x.held.length!==1)return false;
          }
          let reject=false;try{activeGravity69j.columnPerimeterBounds({...c,masterNodes:[{id:'far',xyzM:[1.8,1,0]}]},common,.2)}catch{reject=true}
          return a.candidates.length===1&&c.rowIndices.length===5&&b.every((v,i)=>Math.abs(v-[.6,1.4,.5,1.5][i])<1e-9)&&reject&&!c.designAllowed;
        }""")
        # Recover a manufactured C^T mu from the original area rows, then
        # compare both interface sides and independently specified column end.
        assert page.evaluate("""()=>{
          const nodes=[['c',[1,1,.25]],['t',[1,1,3]],['s1',[.8,.8,0]],['s2',[1.2,.8,0]],['s3',[1.2,1.2,0]],['s4',[.8,1.2,0]]].map(([id,xyzM],i)=>({id,xyzM,dofs:Array.from({length:6},(_,j)=>6*i+j+1)}));
          const rows=Array.from({length:5},(_,j)=>({kind:j<3?'finite-area-column-translation':'finite-area-column-tangent-rotation',rhs:0,terms:[{dof:nodes[0].dofs[j],coef:1},...nodes.slice(2).map(n=>({dof:n.dofs[j],coef:-.25})),...(j===0?[{dof:5,coef:-.25}]:j===1?[{dof:4,coef:.25}]:[])]}));
          const inv={nodes,parts:[{id:'P',element:'C1',cls:'column',kind:'frame',nodeIds:['c','t'],axes:[[0,0,1],[1,0,0],[0,1,0]],columnSection:{widthM:.4,depthM:.6}}],constraintInventory:{rows,hash:hash65a(center65a.canonical(rows))}};
          const selected={cls:'raft',parts:[{nodeIds:['s1','s2','s3']},{nodeIds:['s1','s3','s4']}]},common={axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const c=activeGravity69j.columnPerimeterCandidates(inv,selected,common).candidates[0];
          const z=()=>Array(36).fill(0),R=z(),u=z(),mu=[3,4,100,7,8];
          rows.forEach((row,i)=>row.terms.forEach(t=>R[t.dof-1]+=t.coef*mu[i]));
          const frame=z();R.slice(0,6).forEach((v,i)=>frame[i]=v);
          const r={frames:[{id:'P',element:'C1',I:[-100,-3,-4,0,-8,-7.25],J:[0,0,0,0,0,0]}],nodalAudit:{frame,shell:z(),point:z(),horizontal:z(),contact:z(),constraint:R,residual:z(),relative:z()}};
          const a=liveGravity69j.constraintRowsAudit(rows,u,R),b=activeGravity69j.columnTransfer(r,inv,c,a);
          const close=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<1e-9),reject=f=>{try{f();return false}catch{return true}};
          const bad=structuredClone(r);bad.frames[0].I[0]=-101;
          const point=structuredClone(r);point.nodalAudit.point[2]=1;
          return close(a.rows.map(x=>x.multiplier),mu)&&close(b.columnEndAction,[3,4,100,8,7.25,0])&&
            close(b.columnAtProjection,[3,4,100,7,8,0])&&close(b.raftAction,[-3,-4,-100,-7,-8,0])&&
            b.maxRelativeResidual<1e-10&&!b.punchingTransferAllowed&&
            reject(()=>activeGravity69j.columnTransfer(bad,inv,c,a))&&reject(()=>activeGravity69j.columnTransfer(point,inv,c,a))&&
            reject(()=>activeGravity69j.columnTransfer(r,{...inv,parts:[...inv.parts,{id:'other',nodeIds:['c','t']}]},c,a));
        }""")
        # Manufactured samples: signed six-component differences, no false
        # physical convergence claim, and strict fixed physical provenance.
        assert page.evaluate("""()=>{
          const sample=(h,tri,F)=>({scope:'FIXED_COLUMN_PERIMETER_MESH_SAMPLE',modelHash:'m',physicalInputHash:'i',raft:'R',columnId:'C',weights:[1,1],widthsM:[.4,.6],originM:[1,1,0],normal:[0,0,1],cornersGlobalM:[.6,.5,0,.6,1.5,0,1.4,.5,0,1.4,1.5,0],applied:[0,0,-100,0,0,0],areaM2:.8,hCm:h,triangles:tri,column:[0,0,-100,0,0,0],cut:[0,0,F,0,0,0],surface:[0,0,-4,0,0,0],contact:[0,0,10,0,0,0],balance:[0,0,F-94,0,0,0],designAllowed:false});
          const rows=[sample(200,40,90),sample(100,100,93),sample(60,220,94)],tol={relative:.05,forceFloorKN:100,momentFloorKNm:10};
          const a=activeGravity69j.comparePunchingMeshes(rows,tol),reject=f=>{try{f();return false}catch{return true}};
          const mutate=(key,v)=>rows.map((x,i)=>i===2?{...x,[key]:v}:x);
          const divergent=activeGravity69j.comparePunchingMeshes([rows[0],rows[1],sample(60,220,120)],tol);
          return a.allPairsWithinTolerance&&!a.meshConvergenceProven&&!a.punchingTransferAllowed&&
            Math.abs(a.pairs[0].maxRelative-.03)<1e-12&&Math.abs(a.pairs[1].maxRelative-.01)<1e-12&&!divergent.lastPairWithinTolerance&&
            reject(()=>activeGravity69j.comparePunchingMeshes(mutate('physicalInputHash','changed'),tol))&&
            reject(()=>activeGravity69j.comparePunchingMeshes(mutate('cornersGlobalM',Array(12).fill(0)),tol))&&
            reject(()=>activeGravity69j.comparePunchingMeshes(mutate('triangles',100),tol))&&
            reject(()=>activeGravity69j.comparePunchingMeshes(mutate('applied',[0,0,-99,0,0,0]),tol));
        }""")
        # Restricted axial TS500 check: external factored input, no FEM
        # result promoted to design demand. Independent SI expected numbers.
        assert page.evaluate("""()=>{
          const nodes=new Map([['a',{xyzM:[-4,-4,0]}],['b',{xyzM:[4,-4,0]}],['c',{xyzM:[4,4,0]}],['d',{xyzM:[-4,4,0]}]]);
          const common={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const c={scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',element:'C1',designAllowed:false,widthsM:[.4,.6],centerUV:[0,0]};
          const parts=[{nodeIds:['a','b','c'],shellThicknessM:.5},{nodeIds:['a','c','d'],shellThicknessM:.5}];
          const input={scope:'EXTERNAL_UNIFORM_AXIAL_DESIGN_INPUT',confirm:true,source:'Synthetic independent design inputs',axialOnly:true,uniformOpposingDesignPressure:true,singleCriticalSection:true,noSeismicDesignClaim:true,dM:.4,NkN:1000,qKPa:200,fctdMPa:1.2};
          const a=activeGravity69j.conditionalPunchingDesign(c,common,parts,nodes,input);
          const close=(x,y)=>Math.abs(x-y)<1e-9,reject=f=>{try{f();return false}catch{return true}};
          return close(a.perimeterM,3.6)&&close(a.areaM2,.8)&&close(a.opposingKN,160)&&close(a.VpdKN,840)&&close(a.VprKN,1728)&&close(a.stressMPa,840/1440)&&close(a.ratio,840/1728)&&
            !a.designAllowed&&a.codeCompliance===null&&!a.punchingTransferAllowed&&!a.reinforcementDesignAllowed&&
            activeGravity69j.conditionalPunchingDesign(c,common,parts,nodes,{...input,NkN:3000}).axialCapacityExceeded&&
            reject(()=>activeGravity69j.conditionalPunchingDesign(c,common,parts,nodes,{...input,axialOnly:false}))&&
            reject(()=>activeGravity69j.conditionalPunchingDesign(c,common,parts,nodes,{...input,dM:.6}))&&
            reject(()=>activeGravity69j.conditionalPunchingDesign(c,common,parts,nodes,{...input,NkN:100}))&&
            reject(()=>activeGravity69j.conditionalPunchingDesign({...c,centerUV:[3,0]},common,parts,nodes,input))&&
            reject(()=>activeGravity69j.conditionalPunchingDesign(c,common,[parts[0],{...parts[1],shellThicknessM:.6}],nodes,input));
        }""")
        # TS500 Eq.8.24 and TBDY Eq.7.28 are separate conditional paths.
        assert page.evaluate("""()=>{
          const nodes=new Map([['a',{xyzM:[-4,-4,0]}],['b',{xyzM:[4,-4,0]}],['c',{xyzM:[4,4,0]}],['d',{xyzM:[-4,4,0]}]]);
          const common={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const c={scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',element:'C1',designAllowed:false,widthsM:[.4,.6],centerUV:[0,0]};
          const parts=[{nodeIds:['a','b','c'],shellThicknessM:.5},{nodeIds:['a','c','d'],shellThicknessM:.5}];
          const input={scope:'EXTERNAL_TS500_ECCENTRIC_INPUT',confirm:true,source:'Synthetic independent design inputs',uniformOpposingDesignPressure:true,singleCriticalSection:true,noSeismicDesignClaim:true,dM:.4,NkN:1000,qKPa:200,fctdMPa:1.2,momentConvention:'FIG_8_3_PLATE_FACE_SUM_MAGNITUDES',plateMomentSumsKNm:[100,50],axialDifferenceKN:1000};
          const a=activeGravity69j.eccentricPunchingDesign(c,common,parts,nodes,input),zero=activeGravity69j.eccentricPunchingDesign(c,common,parts,nodes,{...input,plateMomentSumsKNm:[0,0]});
          const si={scope:'EXTERNAL_TBDY7118_MOMENT_INPUT',confirm:true,source:'External factored moment fixture',DAlreadyIncluded:true,simultaneousSignedMoments:true,section:'INTERIOR_RECTANGULAR',criticalWidthsM:[.8,1],momentsKNm:[100,-50]};
          const b=activeGravity69j.seismicMomentPartition(si),square=activeGravity69j.seismicMomentPartition({...si,criticalWidthsM:[1,1]});
          const close=(x,y)=>Math.abs(x-y)<1e-9,reject=f=>{try{f();return false}catch{return true}};
          return close(a.exM,.04)&&close(a.eyM,.02)&&close(a.gamma,.9085762758050354)&&close(a.VprKN,1570.019804591101)&&close(a.VpdKN,840)&&zero.gamma===1&&
            close(b.gammaF[0],.5729490168751578)&&close(b.gammaF[1],.626454630000087)&&close(b.shearKNm[0],42.705098312484225)&&close(b.shearKNm[1],-18.677268499995648)&&square.gammaF.every(x=>close(x,.6))&&
            !a.designAllowed&&!b.designAllowed&&!b.stressDistributionVerified&&a.codeCompliance===null&&
            reject(()=>activeGravity69j.eccentricPunchingDesign(c,common,parts,nodes,{...input,axialDifferenceKN:0}))&&
            reject(()=>activeGravity69j.eccentricPunchingDesign(c,common,parts,nodes,{...input,plateMomentSumsKNm:[-100,50]}))&&
            reject(()=>activeGravity69j.eccentricPunchingDesign(c,common,parts,nodes,{...input,noSeismicDesignClaim:false}))&&
            reject(()=>activeGravity69j.seismicMomentPartition({...si,DAlreadyIncluded:false}))&&
            reject(()=>activeGravity69j.seismicMomentPartition({...si,simultaneousSignedMoments:false}));
        }""")
        # Published ideCAD Example 1: J polar strip convention, exact gamma
        # rather than the rounded coefficients printed in the example.
        stress=page.evaluate("""()=>{
          const input={scope:'EXTERNAL_TBDY7118_STRESS_INPUT',confirm:true,source:'ideCAD published Example 1',fullInteriorPerimeterVerified:true,singleCriticalSection:true,uniformEffectiveDepth:true,noTorsionTransfer:true,netDesignShearVerified:true,JConvention:'RECTANGULAR_STRIP_POLAR_PLUS_SECOND_MOMENT',columnWidthsM:[1,.8],hM:.27,dM:.24,VdKN:683.13,fctdMPa:1.38042,DAlreadyIncluded:true,simultaneousSignedMoments:true,section:'INTERIOR_RECTANGULAR',momentsKNm:[546.65,143.53]};
          const a=activeGravity69j.seismicPunchingStress(input),zero=activeGravity69j.seismicPunchingStress({...input,momentsKNm:[0,0]});
          const rev=activeGravity69j.seismicPunchingStress({...input,VdKN:-input.VdKN,momentsKNm:input.momentsKNm.map(v=>-v)});
          const swapped=activeGravity69j.seismicPunchingStress({...input,columnWidthsM:[.8,1],momentsKNm:[143.53,546.65]});
          const reject=f=>{try{f();return false}catch{return true}};
          if(Math.abs(zero.peakAbsStressKPa-a.uniformStressKPa)>1e-9||Math.abs(rev.peakAbsStressKPa-a.peakAbsStressKPa)>1e-9||Math.abs(swapped.peakAbsStressKPa-a.peakAbsStressKPa)>1e-9)throw Error('Stress symmetry');
          if(!reject(()=>activeGravity69j.seismicPunchingStress({...input,DAlreadyIncluded:false}))||
             !reject(()=>activeGravity69j.seismicPunchingStress({...input,dM:.28}))||
             !reject(()=>activeGravity69j.seismicPunchingStress({...input,fullInteriorPerimeterVerified:false}))||
             !reject(()=>activeGravity69j.seismicPunchingStress({...input,noTorsionTransfer:false})))throw Error('Scope gate');
          return a;
        }""")
        np.testing.assert_allclose([stress['JxM4'],stress['JyM4']],[.2083328,.27101448],rtol=1e-6)
        np.testing.assert_allclose(stress['shearAreaM2'],1.0944,atol=1e-10)
        np.testing.assert_allclose(stress['peakAbsStressKPa'],1279.56,rtol=2e-4)
        np.testing.assert_allclose(stress['integratedVerticalKN'],683.13,atol=1e-9)
        assert not stress['physicalMomentEquilibriumVerified'] and not stress['punchingTransferAllowed']
        # Independently integrate strip polar/parallel-axis contributions
        # with two-dimensional Gauss quadrature, not the JS closed formula.
        bx,by=stress['criticalWidthsM']; d=stress['dM']; J=np.zeros(2)
        q,w=np.polynomial.legendre.leggauss(3)
        for L,center,along_x in [(bx,-by/2,True),(bx,by/2,True),(by,-bx/2,False),(by,bx/2,False)]:
            for i,t in enumerate(q):
                for j,z in enumerate(q):
                    own=(L*t/2)**2+(d*z/2)**2
                    J+=w[i]*w[j]*L*d/4*np.array([center**2 if along_x else own,own if along_x else center**2])
        np.testing.assert_allclose(J,[stress['JxM4'],stress['JyM4']],rtol=1e-10)
        # TBDY 7.29a/b and 7.30a/b, including minimum steel contribution,
        # exact 250 mm boundary and independently declared outer contour.
        assert page.evaluate("""()=>{
          const p={scope:'EXTERNAL_TBDY711_REINFORCEMENT_INPUT',confirm:true,source:'Synthetic design input',externalDesignStressVerified:true,DAlreadyIncluded:true,type:'distributed-ties',hM:.5,dM:.4,perimeterM:3.6,tauPDMPa:1.65,fctdMPa:1.2,fydMPa:365,arrangement:{firstOffsetM:.1,radialSpacingM:.15,parallelSpacingM:.15,extensionM:2,verticalAreaPerPositionMM2:Math.PI*100/4,twoOrthogonalDirections:true,totalVerticalAreaPerPerimeterMM2:1800},outerCheck:{independentDesignStressVerified:true,sameDesignCase:true,source:'Synthetic outer',offsetFromColumnFaceM:2.2,tauPDMPa:.55}};
          const calc=x=>activeGravity69j.punchingReinforcement({...p,...x}),a=calc({}),b=calc({type:'distributed-studs',tauPDMPa:1.95}),c=calc({type:'closed-stirrup-strips'}),d=calc({type:'stud-rails',tauPDMPa:1.95});
          const close=(x,y)=>Math.abs(x-y)<1e-9;
          return [a,b,c,d].every(v=>v.allDeclaredNumericalChecksWithinLimit&&!v.designAllowed&&!v.physicalLayoutVerified&&!v.anchorageVerified)&&
            close(a.requiredAreaMM2,73.97260273972603)&&close(c.requiredAreaMM2,1775.3424657534247)&&close(a.capacityMPa,1.8)&&close(b.capacityMPa,2.1)&&close(d.capacityMPa,2.1)&&
            calc({tauPDMPa:1.81}).status==='CAPACITY_LIMIT_EXCEEDED'&&calc({hM:.249,dM:.2}).status==='THICKNESS_BELOW_250_MM'&&
            calc({hM:.25,dM:.2}).status!=='THICKNESS_BELOW_250_MM'&&calc({outerCheck:null}).status==='DETAIL_OR_OUTER_CHECK_INCOMPLETE'&&
            !calc({outerCheck:{...p.outerCheck,tauPDMPa:.61}}).checks.outerStress&&
            !calc({outerCheck:{...p.outerCheck,offsetFromColumnFaceM:2.1}}).checks.outerLocation&&
            !calc({arrangement:{...p.arrangement,verticalAreaPerPositionMM2:50}}).checks.minimumSteel&&
            !calc({arrangement:{...p.arrangement,radialSpacingM:.21}}).checks.radial&&
            !calc({arrangement:{...p.arrangement,extensionM:1.99}}).checks.minimumExtension;
        }""")
        # Independently verify generated distributed stem coordinates, clearance,
        # count and straight steel mass. No hook/rail or anchorage quantities.
        layout=page.evaluate("""()=>{
          const p={scope:'EXTERNAL_DISTRIBUTED_PUNCHING_LAYOUT_INPUT',confirm:true,source:'Synthetic design input',geometrySourceVerified:true,geometrySource:'Independent rectangular geometry',externalDesignStressVerified:true,DAlreadyIncluded:true,type:'distributed-ties',columnWidthsM:[.4,.6],clearBoundsM:[-4,4,-4,4],obstacles:[],hM:.5,dM:.4,extensionM:2,coverTopM:.04,coverBottomM:.04,minimumClearM:.025,tauPDMPa:1.65,fctdMPa:1.2,fydMPa:365,diametersMM:[8,10,12,14,16],spacingsM:[.1,.15,.2]};
          const a=activeGravity69j.distributedPunchingLayout(p),calc=x=>activeGravity69j.distributedPunchingLayout({...p,...x}),reject=f=>{try{f();return false}catch{return true}};
          if(!reject(()=>calc({obstacles:[{id:'hole',boundsM:[1,1.2,1,1.2]}]}))||!reject(()=>calc({clearBoundsM:[-2,2,-2,2]}))||
             calc({tauPDMPa:1.81}).status!=='CAPACITY_LIMIT_EXCEEDED'||calc({diametersMM:[8],spacingsM:[.2]}).status!=='NO_FEASIBLE_GEOMETRIC_CANDIDATE')throw Error('Layout scope gate');
          return a;
        }""")
        from scipy.spatial.distance import pdist
        xy=np.asarray([[p['xM'],p['yM']] for p in layout['positions']])
        assert layout['diameterMM']==10 and len(xy)==layout['count']==980
        assert len(np.unique(xy,axis=0))==len(xy)
        np.testing.assert_allclose(np.min(pdist(xy)),layout['actualMinSpacingM'],atol=1e-10)
        assert np.min(pdist(xy))>=.035
        assert np.min(np.linalg.norm(np.maximum(np.abs(xy)-[.2,.3],0),axis=1))>=.03-1e-10
        assert np.all(np.abs(xy)<=[2.2+1e-9,2.3+1e-9])
        np.testing.assert_allclose(layout['outerBoundsM'],[-2.4,2.4,-2.5,2.5],atol=1e-10)
        lengths=np.array([p['z1M']-p['z0M'] for p in layout['positions']])
        np.testing.assert_allclose(layout['straightStemLengthM'],sum(lengths),atol=1e-9)
        np.testing.assert_allclose(layout['straightStemMassKG'],sum(lengths)*np.pi*10**2/4*.00785,atol=1e-9)
        assert not layout['physicalLayoutVerified'] and not layout['anchorageVerified'] and not layout['outerStressVerified']
        # Orthogonal strip/rail geometry: count only stems exactly on the
        # critical contour, then independently audit spacing and quantities.
        strip_layouts=page.evaluate("""()=>{
          const p={scope:'EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT',confirm:true,source:'Synthetic',geometrySourceVerified:true,geometrySource:'Independent rectangular geometry',externalDesignStressVerified:true,DAlreadyIncluded:true,type:'closed-stirrup-strips',columnWidthsM:[.4,.6],clearBoundsM:[-4,4,-4,4],obstacles:[],hM:.5,dM:.4,extensionM:2,coverTopM:.04,coverBottomM:.04,minimumClearM:.025,tauPDMPa:1.65,fctdMPa:1.2,fydMPa:365,diametersMM:[8,10,12,14,16],spacingsM:[.1,.15,.2],legsPerFace:[2,4,6,8]};
          const calc=x=>activeGravity69j.stripPunchingLayout({...p,...x}),reject=f=>{try{f();return false}catch{return true}};
          if(!reject(()=>calc({obstacles:[{id:'hole',boundsM:[1,1.2,1,1.2]}]}))||
             !reject(()=>calc({clearBoundsM:[-2,2,-2,2]}))||
             calc({diametersMM:[8],legsPerFace:[2],spacingsM:[.2]}).status!=='NO_FEASIBLE_GEOMETRIC_CANDIDATE'||
             calc({tauPDMPa:1.81}).status!=='CAPACITY_LIMIT_EXCEEDED')throw Error('Strip scope gate');
          return [calc({}),calc({type:'stud-rails',tauPDMPa:1.95})];
        }""")
        from scipy.spatial.distance import pdist
        for layout in strip_layouts:
            assert layout['status']=='GEOMETRIC_CANDIDATE_ONLY'
            xy=np.asarray([[p['xM'],p['yM']] for p in layout['positions']])
            assert len(xy)==layout['count']==480
            assert layout['diameterMM']==8 and layout['criticalLegCount']==24
            assert len(np.unique(xy,axis=0))==len(xy)
            assert np.min(pdist(xy))>=.033-1e-10
            offsets=np.max(np.abs(xy)-[.2,.3],axis=1)
            on=np.isclose(offsets,.2,rtol=0,atol=1e-10)
            assert sum(on)==24 and {p['id'] for p,v in zip(layout['positions'],on) if v}==set(layout['criticalLegIds'])
            np.testing.assert_allclose(layout['criticalAreaMM2'],sum(on)*np.pi*8**2/4,atol=1e-9)
            np.testing.assert_allclose(layout['calculation']['requiredAreaMM2'],1.2/365*3.6*.1*1e6,atol=1e-8)
            np.testing.assert_allclose(np.max(np.diff(layout['rowOffsetsM'])),layout['actualRadialSpacingM'],atol=1e-10)
            np.testing.assert_allclose([min(offsets),max(offsets)],[.1,2.],atol=1e-10)
            lengths=np.array([p['z1M']-p['z0M'] for p in layout['positions']])
            np.testing.assert_allclose(layout['straightStemMassKG'],sum(lengths)*np.pi*8**2/4*.00785,atol=1e-9)
            assert len(layout['rails'])==24
            if layout['type']=='closed-stirrup-strips':
                assert len(layout['sections'])==240
                assert sorted(x for s in layout['sections'] for x in s['legIds'])==sorted(p['id'] for p in layout['positions'])
            else:
                assert not layout['sections']
            assert not layout['designAllowed'] and not layout['anchorageVerified'] and not layout['outerStressVerified']
        # Figure 7.16-inspired geometry, separate from normative certification.
        outer=page.evaluate("""()=>{
          const p={scope:'EXTERNAL_STRIP_PUNCHING_LAYOUT_INPUT',confirm:true,source:'Synthetic',geometrySourceVerified:true,geometrySource:'Independent rectangular geometry',externalDesignStressVerified:true,DAlreadyIncluded:true,type:'closed-stirrup-strips',columnWidthsM:[.4,.6],clearBoundsM:[-4,4,-4,4],obstacles:[],hM:.5,dM:.4,extensionM:2,coverTopM:.04,coverBottomM:.04,minimumClearM:.025,tauPDMPa:1.65,fctdMPa:1.2,fydMPa:365,diametersMM:[8,10,12,14,16],spacingsM:[.1,.15,.2],legsPerFace:[2,4,6,8]};
          const c=activeGravity69j.outerPunchingContour(p),e={scope:'EXTERNAL_OUTER_CONTOUR_SIGNED_RESULTANTS',confirm:true,geometryHash:c.geometryHash,DAlreadyIncluded:true,sameDesignCase:true,netResultantsVerified:true,source:'Manufactured independent loads',caseId:'T1',momentConvention:'SIGNED_SHEAR_MOMENTS_AT_CONTOUR_LINE_CENTROID',resultants:[1000,100,-80]};
          const a=activeGravity69j.outerPunchingStress(p,e),b=activeGravity69j.outerPunchingStress(p,{...e,resultants:[-1000,-100,80]}),z=activeGravity69j.outerPunchingStress(p,{...e,resultants:[1000,0,0]}),fail=activeGravity69j.outerPunchingStress(p,{...e,resultants:[4000,0,0]});
          const reject=f=>{try{f();return false}catch{return true}};
          if(Math.abs(a.peakAbsKPa-b.peakAbsKPa)>1e-9||Math.abs(z.peakAbsKPa-1000/z.shearAreaM2)>1e-9||fail.withinDeclaredLineStressLimit||
             !reject(()=>activeGravity69j.outerPunchingStress(p,{...e,geometryHash:'wrong'}))||
             !reject(()=>activeGravity69j.outerPunchingStress(p,{...e,DAlreadyIncluded:false})))throw Error('Outer scope');
          return {c,a};
        }""")
        contour,stress=outer['c'],outer['a']; xy=np.asarray(contour['polygon'])
        assert len(xy)==8
        L=np.linalg.norm(np.roll(xy,-1,axis=0)-xy,axis=1)
        np.testing.assert_allclose(sum(L),contour['lengthM'],atol=1e-10)
        np.testing.assert_allclose(contour['lengthM'],14.536736962684614,atol=1e-10)
        np.testing.assert_allclose(contour['areaM2'],14.661048689510974,atol=1e-10)
        # Independently integrate the reported linear stress on every edge.
        q,w=np.polynomial.legendre.leggauss(4); rec=np.zeros(3)
        tau=np.array([v['tauKPa'] for v in stress['vertices']]); center=np.asarray(stress['centroidM'])
        for i,l in enumerate(L):
            j=(i+1)%len(xy)
            for t,weight in zip((q+1)/2,w/2):
                p=(1-t)*xy[i]+t*xy[j]-center
                F=l*.4*weight*((1-t)*tau[i]+t*tau[j])
                rec+=F*np.array([1.,p[1],-p[0]])
        np.testing.assert_allclose(rec,[1000,100,-80],atol=1e-8)
        np.testing.assert_allclose(stress['peakAbsKPa'],191.03198668405184,atol=1e-9)
        assert not stress['normativeStressVerified'] and not stress['codePerimeterVerified'] and not stress['designAllowed']
        # Explicit column force attribution: net constraint action includes
        # an independent extra moment, which must not be attributed to C1.
        assert page.evaluate("""()=>{
          const c={scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',designAllowed:false,element:'C1',endpoint:'e',projectedM:[1,2,0],masterNodes:[{id:'a',xyzM:[.8,2,0]},{id:'b',xyzM:[1.2,2,0]}]};
          const t={scope:'SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC',designAllowed:false,element:'C1',endpoint:'e',originM:[1,2,0],maxRelativeResidual:0,raftAction:[0,0,-100,0,4,0],masterActions:[{nodeId:'a',xyzM:[.8,2,0],action:[0,0,-40,0,0,0]},{nodeId:'b',xyzM:[1.2,2,0],action:[0,0,-60,0,0,0]}]};
          const p={scope:'INTERIOR_RECTANGULAR_SHELL_PERIMETER_DIAGNOSTIC',designAllowed:false,centerM:[1,2,0]};
          const b={scope:'MIXED_CONTINUUM_DISCRETE_PERIMETER_BALANCE_DIAGNOSTIC',designAllowed:false,interiorNodes:['a','b'],groups:{shellCut:[0,0,74,0,-5,0],surface:[0,0,-4,0,0,0],frame:[0,0,0,0,0,0],point:[0,0,0,0,0,0],horizontal:[0,0,0,0,0,0],contact:[0,0,30,0,0,0],constraint:[0,0,-100,0,5,0]},residual:[0,0,0,0,0,0]};
          const A=[[1,0,0],[0,1,0],[0,0,1]],run=(c1,t1,p1,b1)=>activeGravity69j.punchingDemandBalance(c1,t1,p1,b1,A),a=run(c,t,p,b);
          const near=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<1e-9),reject=f=>{try{f();return false}catch{return true}};
          return near(a.columnGlobal,[0,0,-100,0,4,0])&&near(a.otherConstraintGlobal,[0,0,0,0,1,0])&&
            near(a.appliedGlobal,[0,0,-74,0,5,0])&&near(a.appliedGlobal,a.cutOppositeGlobal)&&a.maxRelativeResidual<1e-12&&
            !a.designAllowed&&!a.punchingTransferAllowed&&!a.physicalFreebodyVerified&&
            reject(()=>run(c,{...t,raftAction:[0,0,-101,0,4,0]},p,b))&&
            reject(()=>run(c,t,p,{...b,interiorNodes:['a']}))&&reject(()=>run(c,t,p,{...b,residual:[0,0,1,0,0,0]}));
        }""")
        # Affine nodal pressure on a unit square: exact clipped force and
        # first moments. Tributary areas are the original triangle thirds.
        pressure=page.evaluate("""()=>{
          const xyz=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],areas=[1/3,1/6,1/3,1/6];
          const f={scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',designAllowed:false,
            points:xyz.map((p,i)=>{const q=10+2*p[0]+4*p[1];return {id:String(i),xyzM:p,areaM2:areas[i],pressureKPa:q,reactionKN:q*areas[i],state:'COMPRESSION'}}),
            triangles:[[0,1,2],[0,2,3]].map((ids,i)=>({id:String(i),nodeIds:ids.map(String),xyzM:ids.map(j=>xyz[j])}))};
          const c={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',axes:[[1,0,0],[0,1,0],[0,0,1]],originM:[0,0,0]};
          const p=activeGravity69j.recoveredRaftPressure(f,c,[.2,.8,.2,.8]);
          const reject=g=>{try{g();return false}catch{return true}};
          if(!reject(()=>activeGravity69j.recoveredRaftPressure({...f,points:f.points.map((p,i)=>i?p:{...p,areaM2:.4,reactionKN:4})},c,[.2,.8,.2,.8]))||
             !reject(()=>activeGravity69j.recoveredRaftPressure(f,c,[-.1,.8,.2,.8])))throw Error('Pressure geometry gate');
          return p;
        }""")
        np.testing.assert_allclose(pressure['insideRecovered'],[0,0,4.68,.0432,-.0216,0],atol=1e-10)
        np.testing.assert_allclose(pressure['fullRecovered'],[0,0,13,1/3,-1/6,0],atol=1e-10)
        assert pressure['insideLumped']==[0]*6 and not pressure['continuousContactVerified']
        # Area-weighted patch fit reproduces all eight affine components
        # exactly, independently of the triangle subdivision.
        assert page.evaluate("""()=>{
          const xyz=[[0,0,0],[2,0,0],[2,1,0],[0,1,0]],nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          const A=[[1,0,0],[0,1,0],[0,0,1]],field=p=>Array.from({length:8},(_,j)=>(j+1)*(2+3*p[0]-4*p[1]));
          const parts=[[0,1,2],[0,2,3]].map((ids,i)=>({id:String(i),nodeIds:ids.map(String),shellThicknessM:.5,axes:A,
            stations:ids.map((_,j)=>{const p=xyz[0].map((_,k)=>ids.reduce((s,id,l)=>s+xyz[id][k]*(j===l?2/3:1/6),0));return {at:j+1,xyzM:p,values:field(p)}})}));
          const c=activeGravity69j.shellCommonAxes(parts,nodes),before=JSON.stringify(c);
          const a=activeGravity69j.recoverShellPatch(c,parts,nodes),reject=f=>{try{f();return false}catch{return true}};
          const p=activeGravity69j.shellPerimeter(c,parts,nodes,[.3,1.7,.2,.8]),q=activeGravity69j.shellPerimeter(a.common,parts,nodes,[.3,1.7,.2,.8]);
          return a.nodes.every(n=>n.values.every((v,i)=>Math.abs(v-field(nodes.get(n.id).xyzM)[i])<1e-9))&&
            [...p.Fglobal,...p.Mglobal].every((v,i)=>Math.abs(v-[...q.Fglobal,...q.Mglobal][i])<1e-9)&&
            JSON.stringify(c)===before&&a.maxNormalResidual<1e-10&&!a.physicalEquilibriumVerified&&
            reject(()=>activeGravity69j.recoverShellPatch(c,[parts[0],{...parts[1],shellThicknessM:.6}],nodes));
        }""")
        # Piecewise constant two-triangle membrane/bending jump. The
        # continuous patch removes the jump, yet its boundary resultant is
        # NOT zero. This is deliberately not an equilibrium certification.
        edge=page.evaluate("""()=>{
          const xyz=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          const A=[[1,0,0],[0,1,0],[0,0,1]],parts=[[0,1,2],[0,2,3]].map((ids,i)=>({id:String(i),nodeIds:ids.map(String),shellThicknessM:.5,axes:A,
            stations:ids.map((_,j)=>({at:j+1,xyzM:xyz[0].map((_,k)=>ids.reduce((s,id,l)=>s+xyz[id][k]*(j===l?2/3:1/6),0)),values:i===0?[10,0,0,4,0,0,0,0]:Array(8).fill(0)}))}));
          const c=activeGravity69j.shellCommonAxes(parts,nodes),a=activeGravity69j.shellEdgeEquilibrium(c,parts,nodes);
          const p=activeGravity69j.recoverShellPatch(c,parts,nodes),b=activeGravity69j.shellEdgeEquilibrium(p.common,parts,nodes);
          return {a,b};
        }""")
        a,b=edge['a'],edge['b']
        assert a['internalCount']==1 and a['boundaryCount']==4
        np.testing.assert_allclose(a['internalJumpResultant'],[-10,0,0,0,4,5],atol=1e-10)
        np.testing.assert_allclose(a['boundaryResultant'],[10,0,0,0,-4,-5],atol=1e-10)
        np.testing.assert_allclose(a['elementBoundarySum'],np.zeros(6),atol=1e-10)
        np.testing.assert_allclose([a['forceJumpRmsKNm'],a['coupleJumpRmsKNmPerM']],[10/np.sqrt(2),4/np.sqrt(2)],atol=1e-10)
        np.testing.assert_allclose(b['internalJumpResultant'],np.zeros(6),atol=1e-10)
        np.testing.assert_allclose(b['boundaryResultant'],[5,0,0,0,-2,-2.5],atol=1e-10)
        assert not b['externalLoadsBalanced'] and not b['physicalEquilibriumVerified']
        # Manufactured affine membrane stress Nx=-3x with uniform +3 kN/m2
        # source load. Independently integrate the force and moment for a
        # 2-by-1 right triangle; continuity alone is not a balance proof.
        ext=page.evaluate("""()=>{
          const xyz=[[0,0,0],[2,0,0],[0,1,0]],nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          const A=[[1,0,0],[0,1,0],[0,0,1]],zero=Array(6).fill(0),g=activeGravity69j;
          const parts=[{id:'p',nodeIds:['0','1','2'],shellThicknessM:.5,axes:A,
            stations:xyz.map((_,i)=>{const p=xyz[0].map((_,j)=>xyz.reduce((s,x,k)=>s+x[j]*(i===k?2/3:1/6),0));
              return {at:i+1,xyzM:p,values:[-3*p[0],0,0,0,0,0,0,0]}})}];
          const c=g.shellCommonAxes(parts,nodes),ctx={scope:'SELECTED_SHELL_LOAD_CONTEXT',designAllowed:false,
            weights:{G:1,Q:0},sharedShellNodes:[],surfaceLoads:[{id:'p',qG:[3,0,0],qQ:[0,0,0]}],
            nodalBalances:[...nodes].map(([nodeId,n])=>({nodeId,xyzM:n.xyzM,frame:zero,point:zero,horizontal:zero,contact:zero,constraint:zero}))};
          const a=g.shellExternalBalance(c,parts,nodes,ctx),b=g.shellExternalBalance(c,parts,nodes,{...ctx,weights:{G:2,Q:0}});
          const reject=f=>{try{f();return false}catch{return true}};
          return {a,b,rejected:reject(()=>g.shellExternalBalance(c,parts,nodes,{...ctx,sharedShellNodes:['0']}))&&
            reject(()=>g.shellExternalBalance(c,parts,nodes,{...ctx,surfaceLoads:[]}))&&
            reject(()=>g.shellExternalBalance(c,parts,nodes,{...ctx,nodalBalances:ctx.nodalBalances.slice(1)}))};
        }""")
        np.testing.assert_allclose(ext['a']['external'],[3,0,0,0,0,-1],atol=1e-10)
        np.testing.assert_allclose(ext['a']['boundaryResidual'],np.zeros(6),atol=1e-10)
        np.testing.assert_allclose(ext['b']['boundaryResidual'],[3,0,0,0,0,-1],atol=1e-10)
        assert ext['rejected'] and not ext['a']['physicalEquilibriumVerified'] and not ext['a']['edgeBoundaryConditionsVerified']
        # Explicit RT0 transverse flux: manufactured load and boundary
        # data, independent dense weighted constrained projection.
        flux_tests=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]];
          function run(nx,ny,flip){
            const xyz=[],parts=[],boundary=[];
            for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)xyz.push([2*i/nx,j/ny,0]);
            const nodes=new Map(xyz.map((v,i)=>[String(i),{xyzM:v}])),id=(i,j)=>j*(nx+1)+i;
            for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
              const a=id(i,j),b=id(i+1,j),c=id(i+1,j+1),d=id(i,j+1);
              for(const ids of (flip&&((i+j)%2)?[[a,b,d],[b,c,d]]:[[a,b,c],[a,c,d]])){
                const k=parts.length;
                parts.push({id:String(k),nodeIds:ids.map(String),axes:A,
                  stations:ids.map((_,j)=>{const p=xyz[0].map((_,h)=>ids.reduce((s,id,l)=>s+xyz[id][h]*(j===l?2/3:1/6),0));
                    return {at:j+1,xyzM:p,values:[0,0,0,0,0,0,2+Math.sin(k+1),-1+Math.cos(k)]}})});
              }
            }
            for(let i=0;i<nx;i++)boundary.push({nodeIds:[id(i,0),id(i+1,0)].map(String),outwardKN:0},
              {nodeIds:[id(i,ny),id(i+1,ny)].map(String),outwardKN:-4/nx});
            for(let j=0;j<ny;j++)boundary.push({nodeIds:[id(0,j),id(0,j+1)].map(String),outwardKN:0},
              {nodeIds:[id(nx,j),id(nx,j+1)].map(String),outwardKN:-4/ny});
            const c=g.shellCommonAxes(parts,nodes),before=JSON.stringify(c),input={scope:'EXPLICIT_TRANSVERSE_FLUX_BOUNDARY_INPUT',
              confirm:true,source:'Manufactured RT0',loads:parts.map(p=>({partId:p.id,qNormalKNm2:4})),boundary};
            const v=g.equilibratedShearFlux(c,parts,nodes,input),edge=g.shellEdgeEquilibrium(v.common,parts,nodes);
            const reject=f=>{try{f();return false}catch{return true}};
            const bad=reject(()=>g.equilibratedShearFlux(c,parts,nodes,{...input,boundary:boundary.slice(1)}))&&
              reject(()=>g.equilibratedShearFlux(c,parts,nodes,{...input,loads:input.loads.map(l=>({...l,qNormalKNm2:5}))}))&&
              reject(()=>g.equilibratedShearFlux(c,parts,nodes,{...input,boundary:[...boundary,boundary[0]]}));
            return {v,edge,bad,unchanged:JSON.stringify(c)===before};
          }
          return [run(1,1,false),run(4,3,true),run(8,6,false)];
        }""")
        for fixture in flux_tests:
            v=fixture['v']
            assert fixture['bad'] and fixture['unchanged'] and v['iterations']>0
            assert v['maxCellResidualKN']<1e-8 and v['maxEdgeErrorKN']<1e-8
            assert fixture['edge']['forceJumpRmsKNm']<1e-8 and not v['designAllowed'] and not v['momentEquilibriumVerified']
            ids={row['partId']:i for i,row in enumerate(v['rows'])}
            internal=[e for e in v['edges'] if len(e['parts'])==2]
            B=np.zeros((len(ids),len(internal)))
            target=np.array([e['targetKN'] for e in internal])
            w=np.array([e['lengthM'] for e in internal])
            rhs=-np.array([row['normalLoadKN'] for row in v['rows']])
            for e in v['edges']:
                if len(e['parts'])==1:
                    rhs[ids[e['parts'][0]]]-=e['outwardFromFirstKN']
            for j,e in enumerate(internal):
                B[ids[e['parts'][0]],j]=1
                B[ids[e['parts'][1]],j]=-1
            C=B[1:,:]
            lam=np.linalg.solve((C*w)@C.T,rhs[1:]-C@target)
            expected=target+w*(C.T@lam)
            actual=np.array([e['outwardFromFirstKN'] for e in internal])
            np.testing.assert_allclose(actual,expected,rtol=1e-8,atol=1e-8)
            np.testing.assert_allclose(B@actual,rhs,rtol=1e-8,atol=1e-8)
            np.testing.assert_allclose([row['divQKNm2'] for row in v['rows']],-4,atol=1e-7)
        # Affine source ledger: exact consistent P1 loads and first moments.
        # Negative reconstructed contact densities are exposed, never treated
        # as physical tension or passed automatically to RT0.
        ledger=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]],xyz=[[0,0,0],[2,0,0],[0,1,0]],
            nodes=new Map(xyz.map((v,i)=>[String(i),{xyzM:v}])),parts=[{id:'p',nodeIds:['0','1','2']}],
            zero=Array(6).fill(0),common={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',designAllowed:false,originM:xyz[0],axes:A};
          const ctx={scope:'SELECTED_SHELL_LOAD_CONTEXT',designAllowed:false,sharedShellNodes:[],weights:{G:1,Q:0},
            surfaceLoads:[{id:'p',qG:[0,0,-2],qQ:[0,0,0]}],nodalBalances:xyz.map((v,i)=>({nodeId:String(i),xyzM:v,
              frame:zero,point:zero,horizontal:zero,contact:i===1?[0,0,12,0,0,0]:zero,constraint:i===0?[0,0,-10,1,2,0]:zero}))};
          const before=JSON.stringify(ctx),v=g.shellAffineLoadLedger(common,parts,nodes,ctx),reject=f=>{try{f();return false}catch{return true}};
          return {v,unchanged:JSON.stringify(ctx)===before,bad:reject(()=>g.shellAffineLoadLedger(common,parts,nodes,{...ctx,sharedShellNodes:['0']}))&&
            reject(()=>g.shellAffineLoadLedger(common,parts,nodes,{...ctx,nodalBalances:ctx.nodalBalances.slice(1)}))&&
            reject(()=>g.shellAffineLoadLedger(common,parts,nodes,{...ctx,surfaceLoads:[]}))};
        }""")
        v=ledger['v']
        assert ledger['bad'] and ledger['unchanged'] and v['negativeContactDensityCount']==2
        assert not v['designAllowed'] and not v['automaticFluxTransferAllowed']
        mass=(np.eye(3)+np.ones((3,3)))/12
        density=np.array(v['rows'][0]['vertexDensityBySource']['contact'])
        expected=np.zeros((3,6));expected[1,2]=12
        np.testing.assert_allclose(mass@density,expected,atol=1e-10)
        np.testing.assert_allclose(v['affine']['contact'],[0,0,12,0,-24,0],atol=1e-10)
        np.testing.assert_allclose(v['constant']['contact'],[0,0,12,4,-8,0],atol=1e-10)
        np.testing.assert_allclose(v['affine']['constraint'],[0,0,-10,1,2,0],atol=1e-10)
        # Signed settlement clipping: pressure from the positive part of
        # the affine settlement, not the affine field of clipped pressures.
        front=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]];
          function fixture(nx,ny,fn){
            const xyz=[],ids=[],ar=[];
            for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){xyz.push([2*i/nx,j/ny,0]);ar.push(0)}
            const ix=(i,j)=>j*(nx+1)+i;
            for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
              const a=ix(i,j),b=ix(i+1,j),c=ix(i+1,j+1),d=ix(i,j+1);
              for(const q of [[a,b,c],[a,c,d]]){ids.push(q);q.forEach(k=>ar[k]+=1/(3*nx*ny))}
            }
            const common={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',designAllowed:false,originM:xyz[0],axes:A};
            const f={scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',designAllowed:false,
              points:xyz.map((p,i)=>{const d=fn(p),v=1000*Math.max(0,d);return {id:String(i),xyzM:p,downM:d,areaM2:ar[i],
                springKNm:1000*ar[i],reactionKN:v*ar[i],pressureKPa:v,state:d>0?'COMPRESSION':'OPEN'}}),
              triangles:ids.map((a,i)=>({id:String(i),nodeIds:a.map(String),xyzM:a.map(j=>xyz[j])}))};
            const before=JSON.stringify(f),v=g.raftContactFront(f,common,[.5,1.5,.25,.75]),reject=fn=>{try{fn();return false}catch{return true}};
            const bad=reject(()=>g.raftContactFront({...f,points:f.points.map((p,i)=>i===0?{...p,springKNm:p.springKNm*2}:p)},common))&&
              reject(()=>g.raftContactFront({...f,triangles:[...f.triangles,{...f.triangles[0],id:'duplicate'}]},common));
            return {v,unchanged:JSON.stringify(f)===before,bad};
          }
          return {mixed:[fixture(1,1,p=>(p[0]-1)*.001),fixture(2,2,p=>(p[0]-1)*.001),fixture(7,5,p=>(p[0]-1)*.001)],
            full:fixture(2,2,p=>.001),open:fixture(2,2,p=>-.001),zero:fixture(2,2,p=>0)};
        }""")
        for row in front['mixed']:
            v=row['v']
            assert row['bad'] and row['unchanged'] and not v['continuousContactSolved'] and not v['punchingTransferAllowed']
            np.testing.assert_allclose([v['full']['compressionAreaM2'],v['full']['gapAreaM2'],v['frontLengthM']],[1,1,1],atol=1e-10)
            np.testing.assert_allclose(v['full']['pressureResultant'],[0,0,.5,.25,-5/6,0],atol=1e-10)
            np.testing.assert_allclose(v['inside']['pressureResultant'],[0,0,.0625,.03125,-1/12,0],atol=1e-10)
        assert front['full']['v']['full']['compressionAreaM2']==2
        assert front['open']['v']['full']['gapAreaM2']==2
        assert front['zero']['v']['full']['zeroAreaM2']==2
        assert front['mixed'][1]['v']['mixedTriangles']==0
        assert any(f['kind']=='SHARED_ZERO_EDGE_SIGN_CHANGE' for f in front['mixed'][1]['v']['fronts'])
        # Independent footprint/shape-function integration. Equal resultants
        # do not imply equal spatial load distribution.
        footprints=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]],xyz=[[0,0,0],[2,0,0],[2,1,0],[0,1,0]],
            nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}])),
            parts=[[0,1,2],[0,2,3]].map((q,i)=>({id:String(i),nodeIds:q.map(String)})),
            common={scope:'COPLANAR_SAME_NORMAL_SHELL_GAUSS_DIAGNOSTIC',designAllowed:false,originM:xyz[0],axes:A},
            action=[3,-4,-60,5,7,2];
          function run(w,widths=[2,1]){
            const candidate={scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',designAllowed:false,element:'C',endpoint:'N',
              projectedM:[1,.5,0],centerUV:[1,.5],widthsM:widths,masterNodes:xyz.map((p,i)=>({id:String(i),xyzM:p,weight:w[i]}))},
              transfer={scope:'SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC',designAllowed:false,element:'C',endpoint:'N',
                originM:candidate.projectedM,raftAction:action,masterActions:xyz.map((p,i)=>({nodeId:String(i),xyzM:p,action:action.map(x=>x*w[i])}))};
            return g.columnFootprintAudit(candidate,transfer,common,parts,nodes);
          }
          let rejected=false;try{run([.25,.25,.25,.25],[3,1])}catch{rejected=true}
          return {full:run([1/3,1/6,1/3,1/6]),partial:run([5/12,1/12,5/12,1/12],[1,.5]),
            different:run([.25,.25,.25,.25]),rejected};
        }""")
        assert footprints['rejected']
        for name,expected in [('full',[1/3,1/6,1/3,1/6]),('partial',[5/12,1/12,5/12,1/12])]:
            f=footprints[name]
            assert f['sourceWeightsMatchUniformFootprint'] and not f['physicalBearingVerified'] and not f['designAllowed']
            weights={r['nodeId']:r['integratedWeight'] for r in f['rows']}
            np.testing.assert_allclose([weights[str(i)] for i in range(4)],expected,atol=1e-10)
            np.testing.assert_allclose(f['uniformResultant'],[3,-4,-60,5,7,2],atol=1e-10)
        assert not footprints['different']['sourceWeightsMatchUniformFootprint']
        np.testing.assert_allclose(footprints['different']['sourceWeightL1'],1/3,atol=1e-10)
        np.testing.assert_allclose(footprints['different']['actualResultant'],footprints['different']['uniformResultant'],atol=1e-10)
        # Local divergence theorem on a rectangle crossing two triangles.
        # Separate intrinsic bending couple and shear moment-arm gradient.
        local=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]],xyz=[[0,0,0],[4,0,0],[4,3,0],[0,3,0]],
            nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}]));
          function run(discontinuous){
            const parts=[[0,1,2],[0,2,3]].map((ids,k)=>({id:String(k),nodeIds:ids.map(String),axes:A,shellThicknessM:.2,
              stations:ids.map((_,j)=>{const p=xyz[0].map((_,i)=>ids.reduce((s,id,l)=>s+xyz[id][i]*(j===l?2/3:1/6),0));
                return {at:j+1,xyzM:p,values:[-3*p[0]+(discontinuous&&k?5:0),0,0,2*p[0]+(discontinuous&&k?4:0),0,0,1+p[0],0]}})}));
            const c=g.shellCommonAxes(parts,nodes),before=JSON.stringify(c),b=[.7,3.1,.4,2.2],v=g.localShellBalance(c,parts,nodes,b);
            let rejected=false;try{g.localShellBalance(c,parts,nodes,[-1,3.1,.4,2.2])}catch{rejected=true}
            return {v,unchanged:JSON.stringify(c)===before,rejected};
          }
          return [run(false),run(true)];
        }""")
        for row in local:
            v=row['v']
            assert row['unchanged'] and row['rejected'] and not v['physicalEquilibriumVerified'] and not v['designAllowed']
            np.testing.assert_allclose(v['areaM2'],4.32,atol=1e-10)
            np.testing.assert_allclose(v['forceDivergence'],[-12.96,0,4.32,0,0,0],atol=1e-10)
            np.testing.assert_allclose(v['coupleDivergence'],[0,0,0,0,-8.64,0],atol=1e-10)
            np.testing.assert_allclose(v['armGradient'],[0,0,0,0,-12.528,0],atol=1e-10)
            np.testing.assert_allclose(v['divergence'],np.asarray(v['boundary'])+v['internalJump'],atol=1e-10)
        np.testing.assert_allclose(local[0]['v']['internalJump'],0,atol=1e-10)
        np.testing.assert_allclose(local[1]['v']['internalJump'],[8.375,0,0,0,-6.7,-.5234375],atol=1e-10)
        np.testing.assert_allclose([local[1]['v']['forceJumpRmsKNm'],local[1]['v']['coupleJumpRmsKNmPerM']],[3,2.4],atol=1e-10)
        # Joint source representations must remain separate: exact discrete
        # column action, affine virtual-work field and two pressure fields.
        local_sources=page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]],xyz=[];
          for(let j=0;j<3;j++)for(let i=0;i<3;i++)xyz.push([i,j,0]);
          const nodes=new Map(xyz.map((p,i)=>[String(i),{xyzM:p}])),ids=[];
          for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=j*3+i;ids.push([a,a+1,a+4],[a,a+4,a+3])}
          const ar=xyz.map(()=>0);for(const q of ids)for(const i of q)ar[i]+=1/6;
          const parts=ids.map((q,k)=>({id:String(k),nodeIds:q.map(String),axes:A,shellThicknessM:.2,
            stations:q.map((_,j)=>{const p=xyz[0].map((_,i)=>q.reduce((s,id,l)=>s+xyz[id][i]*(j===l?2/3:1/6),0));
              return {at:j+1,xyzM:p,values:[0,0,0,0,0,0,0,0]}})}));
          const common=g.shellCommonAxes(parts,nodes),zero=Array(6).fill(0),action=[0,0,-12,2,-3,0],
            candidate={scope:'SOURCE_FINITE_AREA_COLUMN_GEOMETRY_CANDIDATE',designAllowed:false,element:'C',endpoint:'N',
              projectedM:[1,1,0],masterNodes:[{id:'4',xyzM:xyz[4]}]},
            transfer={scope:'SOURCE_COLUMN_MPC_TRANSFER_DIAGNOSTIC',designAllowed:false,element:'C',endpoint:'N',
              originM:[1,1,0],raftAction:action,masterActions:[{nodeId:'4',xyzM:xyz[4],action}],maxRelativeResidual:0},
            foundation={scope:'RAFT_NODAL_CONTACT_AND_LOCAL_GAUSS_DIAGNOSTIC',designAllowed:false,
              points:xyz.map((p,i)=>{const d=(p[0]-.75)*.001,v=1000*Math.max(0,d);return {id:String(i),xyzM:p,downM:d,
                areaM2:ar[i],springKNm:1000*ar[i],reactionKN:ar[i]*v,pressureKPa:v,state:d>0?'COMPRESSION':'OPEN'}}),
              triangles:ids.map((q,i)=>({id:String(i),nodeIds:q.map(String),xyzM:q.map(j=>xyz[j])}))},
            ctx={scope:'SELECTED_SHELL_LOAD_CONTEXT',cls:'raft',designAllowed:false,weights:{G:1,Q:0},sharedShellNodes:[],
              surfaceLoads:parts.map(p=>({id:p.id,qG:[0,0,-2],qQ:[0,0,0]})),
              nodalBalances:xyz.map((p,i)=>({nodeId:String(i),xyzM:p,frame:zero,point:zero,horizontal:zero,
                contact:[0,0,foundation.points[i].reactionKN,0,0,0],constraint:i===4?action:zero}))},
            b=[.4,1.6,.3,1.7],before=JSON.stringify([ctx,foundation,transfer]),
            v=g.localColumnLoadBalance(common,parts,nodes,ctx,foundation,candidate,transfer,b);
          let rejected=false;try{g.localColumnLoadBalance(common,parts,nodes,{...ctx,nodalBalances:ctx.nodalBalances.map((n,i)=>
            i===0?{...n,contact:[0,0,1,0,0,0]}:n)},foundation,candidate,transfer,b)}catch{rejected=true}
          return {v,rejected,unchanged:before===JSON.stringify([ctx,foundation,transfer])};
        }""")
        v=local_sources['v']
        assert local_sources['rejected'] and local_sources['unchanged'] and not v['designAllowed']
        assert not v['physicalEquilibriumVerified'] and not v['punchingTransferAllowed']
        np.testing.assert_allclose([v['areaM2'],v['compressionAreaM2'],v['gapAreaM2']],[1.68,1.19,.49],atol=1e-10)
        s=v['scenarios']
        np.testing.assert_allclose(s['lumped']['groups']['column'],[0,0,-12,2,-3,0],atol=1e-10)
        np.testing.assert_allclose(s['affine']['groups']['column'],[0,0,-18.216,3.036,-4.554,0],atol=1e-10)
        np.testing.assert_allclose([s[k]['groups']['contact'][2] for k in ('lumped','affine','nodalPressure','clippedPressure')],
                                   [.25,.37725,.609,.50575],atol=1e-10)
        for k,expected in [('lumped',-15.11),('affine',-21.19875),('nodalPressure',-14.751),('clippedPressure',-14.85425)]:
            np.testing.assert_allclose(s[k]['rawResidual'][2],expected,atol=1e-10)
            np.testing.assert_allclose(s[k]['rawResidual'],np.sum(list(s[k]['groups'].values()),axis=0),atol=1e-10)
        # Analytical simply supported examples: both bending planes, axial load and torsion.
        assert page.evaluate("""()=>{
          const fn=liveGravity69j.sectionDiagram;
          const a=fn([0,0,20,0,0,0],[0,0,-20,0,0,0],4,[0,0,10]);
          const b=fn([4,20,0,3,0,0],[-4,-20,0,3,0,0],4,[2,10,0]);
          const x=a.extrema.My.max,y=b.extrema.Mz.min;
          let rejected=false;try{fn([0,0,20,0,0,0],[0,0,-20,0,5,0],4,[0,0,10])}catch(e){rejected=true}
          return x.xM===2&&x.value===20&&y.xM===2&&y.value===-20&&
            b.extrema.N.min.value===-4&&b.extrema.T.max.value===3&&rejected;
        }""")
        # Reversed analytical chord and rotated transverse axes; unordered input.
        assert page.evaluate("""()=>{
          const fn=liveGravity69j.sectionDiagram,m=activeGravity69j.memberDiagram,
            A=[[1,0,0],[0,1,0],[0,0,1]],B=[[-1,0,0],[0,0,1],[0,1,0]];
          const part=(id,nodeIds,xyz,axes,I,J,q)=>({id,nodeIds,axes,
            stations:[{at:'I',xyzM:xyz[0],values:I},{at:'J',xyzM:xyz[1],values:J}],
            sectionDiagram:fn(I,J,Math.hypot(...xyz[1].map((x,i)=>x-xyz[0][i])),q)});
          const p=part('p',['a','b'],[[0,0,0],[2,0,0]],A,[0,0,20,0,0,0],[0,0,0,0,20,0],[0,0,10]);
          const r=part('r',['c','b'],[[4,0,0],[2,0,0]],B,[0,20,0,0,0,0],[0,0,0,0,0,-20],[0,10,0]);
          const x=m([r,p]),reject=f=>{try{f();return false}catch{return true}};
          // Separate one-sided values at a concentrated nodal discontinuity.
          const q=part('q',['b','c'],[[2,0,0],[4,0,0]],A,[0,0,-5,0,20,0],[0,0,-5,0,10,0],[0,0,0]);
          const jump=m([p,q]).joints[0];
          const kink=part('k',['b','d'],[[2,0,0],[2,2,0]],[[0,1,0],[-1,0,0],[0,0,1]],
            [0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0]);
          return x.lengthM===4&&x.segments[0].partId==='p'&&x.segments[1].reverse&&
            x.extrema.My.max.value===20&&x.extrema.My.max.memberXM===2&&
            x.joints[0].jump.every(v=>v===0)&&x.jointEquilibriumVerified===false&&
            jump.left.vector[2]===0&&jump.right.vector[2]===-5&&jump.jump[2]===-5&&
            reject(()=>m([p,{...r,nodeIds:['c','e']}]))&&reject(()=>m([p,q,kink]))&&reject(()=>m([p,kink]));
        }""")
        # Tensor rotation signs, vertical coplanar wall, invalid normal and connectivity.
        assert page.evaluate("""()=>{
          const g=activeGravity69j,A=[[1,0,0],[0,1,0],[0,0,1]],B=[[0,1,0],[-1,0,0],[0,0,1]],
            C=[[1,0,0],[0,-1,0],[0,0,-1]],v=[10,20,3,4,8,2,5,7];
          const reject=f=>{try{f();return false}catch{return true}};
          const nodes=new Map([['a',{xyzM:[0,0,0]}],['b',{xyzM:[0,2,0]}],['c',{xyzM:[0,0,2]}],['d',{xyzM:[0,2,2]}]]);
          const W=[[0,1,0],[0,0,1],[1,0,0]],V=[[0,0,1],[0,-1,0],[1,0,0]];
          const p=(id,nodeIds,axes)=>({id,nodeIds,axes,stations:nodeIds.map((_,i)=>({
            at:i+1,xyzM:[0,1,2].map(j=>nodeIds.reduce((z,k,h)=>z+nodes.get(k).xyzM[j]*(h===i?2/3:1/6),0)),values:v}))});
          const p1=p('p1',['a','b','c'],W),p2=p('p2',['b','d','c'],V),r=g.shellCommonAxes([p2,p1],nodes);
          return JSON.stringify(g.rotateShell(v,A,B))===JSON.stringify([20,10,-3,8,4,-2,7,-5])&&
            reject(()=>g.rotateShell(v,A,C))&&r.stations.length===6&&r.axes[2][0]===1&&
            r.maxRoundTrip<1e-8&&r.maxInvariantError<1e-8&&!r.designAllowed&&
            reject(()=>g.shellCommonAxes([p1,{...p2,axes:[[0,0,-1],[0,-1,0],[-1,0,0]]}],nodes));
        }""")
        # Additional distinct geometries: two and three storeys, U and T plan.
        # Failures are visible test failures, not silently skipped fixtures.
        for name in ('R2','R3','U1','T1'):
            p=json.loads(page.evaluate(CAPTURE,name))
            a=page.evaluate("i=>activeGravity69j.solve(i,1,1)",p['input'])
            b=reference(p,1.,1.); delta=compare(a,b)
            inv=a['meshInventory']
            assert inv['dofCount']==p['mesh']['n'] and inv['nodeCount']==len(p['mesh']['nodes'])
            assert inv['partCount']==len(p['parts']) and inv['physicalElementCount']==len(p['r']['classes'])
            assert inv['designAllowed'] is False
            original={x['id']:x for x in p['parts']}
            for x in inv['parts']:
                part=original[x['id']]
                assert x['dofs']==part['dofs'] and x['element']==part['element']
                assert x['parent']==part.get('parent',part['id'])
                if x['kind']=='frame':
                    assert x['order']==['N','Vy','Vz','T','My','Mz']
                    np.testing.assert_allclose([v['xyzM'] for v in x['stations']],[part['from'],part['to']],atol=1e-8)
                    np.testing.assert_allclose(x['axes'],part['axes'],atol=1e-8)
                else:
                    from shell import GAUSS,ORDER,UNITS
                    assert x['order']==ORDER and x['units']==UNITS
                    np.testing.assert_allclose([v['xyzM'] for v in x['stations']],GAUSS@ (np.asarray(part['xyz'])/100),atol=1e-8)
            # Corrupted identity and nonfinite station vectors must never be exposed.
            assert page.evaluate("""a=>{
              const good=a.meshInventory,check=x=>{try{activeGravity69j.resultCoverage(x,good);return false}catch(e){return true}};
              const wrong=structuredClone(a);wrong.frames[0].element='wrong';
              const nonfinite=structuredClone(a);nonfinite.frames[0].I[0]=NaN;
              const missing=structuredClone(a);missing.shells.pop();
              return check(wrong)&&check(nonfinite)&&check(missing);
            }""",a)
            assert page.evaluate("""i=>{
              const a=staticGravityAssembly69j.assemble(i),p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
              p.m.nodes[0].dofs[1]=p.m.nodes[0].dofs[0];
              try{activeGravity69j.inventory(a.r,p);return false}catch(e){return true}
            }""",p['input'])
            geometry_reports.append(dict(model=name,maxDisplacementDelta=delta,dofs=inv['dofCount'],nodes=inv['nodeCount'],parts=inv['partCount']))
            print(name,'active mesh inventory gravity delta',delta,flush=True)
        # No spectrum requirement must not weaken physical input validation.
        assert page.evaluate("""i=>{
          const bad=[{...i,confirm:false},{...i,source:''},{...i,classes:{}},
            {...i,static:{...i.static,psi:null}},
            {...i,static:{...i.static,elements:i.static.elements.map((e,j)=>j?e:{...e,massG:false})}}];
          return bad.every(x=>{try{activeGravity69j.solve(x,1,1);return false}catch(e){return true}});
        }""",p['input'])
        # Explicit candidate resource policy. Numeric count is a model-size proxy,
        # not device memory. The cumulative work counts requested contact solves only.
        assert page.evaluate("""()=>{
          const g=activeGravity69j, inv={dofCount:30000,parts:Array.from({length:10000},()=>({kind:'shell'}))};
          const rejects=f=>{try{f();return false}catch{return true}};
          const a=g.budgetPlan({dofCount:12,parts:[{kind:'frame'}]},2,1);
          g.accountBudget(a,'A',{work:240000000,peakFactorEntries:5,factorizations:2},1);
          g.accountBudget(a,'B',{work:240000000,peakFactorEntries:7,factorizations:3},1);
          return a.requestedSolverWork===480000000&&a.peakFactorEntries===7&&
            a.ledgerBuilds===0&&a.deviceMemoryMeasured===false&&
            rejects(()=>g.budgetPlan(inv,8,5000))&&
            rejects(()=>g.budgetPlan(inv,9,0))&&
            rejects(()=>g.accountBudget(a,'C',{work:1,peakFactorEntries:1,factorizations:1},1))&&
            rejects(()=>g.accountBudget(a,'D',{work:NaN,peakFactorEntries:1,factorizations:1},1));
        }""")
        # Original-row reaction signs, scaling and ambiguity rejection.
        assert page.evaluate("""()=>{
          const audit=liveGravity69j.constraintRowsAudit;
          const row=(terms)=>({rhs:0,kind:'synthetic',unit:'m',terms:terms.map(([dof,coef])=>({dof,coef}))});
          const rows=[row([[1,1],[2,-1]]),row([[2,1],[3,-1]])],u=[.1,.1,.1],r=[4,3,-7];
          const a=audit(rows,u,r),b=audit([row([[1,-2],[2,2]]),rows[1]],u,r);
          const reject=f=>{try{f();return false}catch{return true}};
          return Math.abs(a.rows[0].multiplier-4)<1e-10&&Math.abs(a.rows[1].multiplier-7)<1e-10&&
            Math.abs(b.rows[0].multiplier+2)<1e-10&&Math.abs(b.rows[0].terms[0].reaction-4)<1e-10&&
            reject(()=>audit([...rows,rows[0]],u,r))&&
            reject(()=>audit(rows,[.1,.2,.1],r))&&reject(()=>audit(rows,u,[4,3,-6]))&&
            reject(()=>audit([row([[1,1],[1,2]])],u,r));
        }""")
        # Two original node coordinates: opposite X forces separated by 2 m.
        # Algebraic constraint rows need not individually represent physical joints.
        assert page.evaluate("""()=>{
          const rows=[{rhs:0,kind:'synthetic',source:'test',unit:'m',terms:[{dof:1,coef:1},{dof:7,coef:-1}]}];
          const inv={constraintInventory:{rows,rowTerms:2,hash:hash65a(center65a.canonical(rows))},
            nodes:[{id:'a',xyzM:[0,0,0],dofs:[1,2,3,4,5,6]},{id:'b',xyzM:[0,2,0],dofs:[7,8,9,10,11,12]}]};
          const u=Array(12).fill(0),reaction=Array(12).fill(0);reaction[0]=4;reaction[6]=-4;
          const r={displacements:u,constraintReactions:reaction,globalAudit:{constraint:[0,0,0,0,0,8]}};
          const a=activeGravity69j.constraintInspection(r,inv,new Set(['a']));
          let rejected=false;try{activeGravity69j.constraintInspection({...r,globalAudit:{constraint:[0,0,0,0,0,0]}},inv,new Set(['a']))}catch(e){rejected=true}
          return a.rank===1&&a.shownRows===1&&Math.abs(a.rows[0].resultant[5]-8)<1e-10&&
            a.maxGlobalResultantResidual<1e-10&&rejected;
        }""")
        # Closed-form rigid line with 3 zero-gap springs, x=-1,0,+1 m.
        # F=100 kN, e=0 or ±0.8 m. At e=1 only one spring remains:
        # rotation is unrestrained and the tangent must be rejected.
        assert page.evaluate("""()=>{
          const a={dofCount:3,upper:[],constraints:[{rhs:0,terms:[{dof:1,coef:1},{dof:2,coef:-2},{dof:3,coef:1}]}]};
          const springs=[1,2,3].map(dof=>({dof,k:1000,area:1,element:'raft'})),inv={contactInventory:springs,dofCount:3};
          const run=F=>{const s=contact61rSolve(a,F,springs),r={...s,open:s.openNodeCount,
            contactActiveDofs:s.contacts.filter(c=>c.state==='COMPRESSION').map(c=>c.dof)};
            return {r,audit:activeGravity69j.contactAudit(r,inv)}};
          const full=run([-50,0,-50]),partial=run([-10,0,-90]),reverse=run([-90,0,-10]);
          const check=(x,expected)=>x.r.contacts.every((c,i)=>Math.abs(c.reactionKN-expected[i])<1e-8);
          const reject=f=>{try{f();return false}catch{return true}};
          const bad=structuredClone(partial.r);bad.contacts[0].reactionKN=1;
          const mask=structuredClone(partial.r);mask.contactActiveDofs=[1,2,3];
          const k=structuredClone(partial.r);k.contacts[1].k=2000;
          return check(full,[100/3,100/3,100/3])&&check(partial,[0,20,80])&&check(reverse,[80,20,0])&&
            partial.audit.openCount===1&&Math.abs(partial.audit.groups[0].maxGapM-.04)<1e-10&&
            partial.r.energyError<1e-8&&reject(()=>activeGravity69j.contactAudit(bad,inv))&&
            reject(()=>activeGravity69j.contactAudit(mask,inv))&&reject(()=>activeGravity69j.contactAudit(k,inv))&&
            reject(()=>contact61rSolve(a,[0,0,-100],springs));
        }""")
        # Editable active R1 geometry, deliberately extreme asymmetric Q on
        # opposite perimeter beams. Not a code load combination or real project.
        uplift_reports=[]
        for side in (0,2):
            capture=CAPTURE.replace(' const a=staticGravityAssembly69j.assemble(input);',
                """ const beams=input.static.elements.filter(e=>input.classes[e.key]==='beam');
                for(const e of input.static.elements)e.q=0;
                beams["""+str(side)+"""].q=300;
                const a=staticGravityAssembly69j.assemble(input);""")
            p=json.loads(page.evaluate(capture,'R1'))
            cases_u=[dict(id='GRAVITY',G=1.,Q=0.),dict(id='ECCENTRIC',G=1.,Q=1.)]
            batch_u=page.evaluate("([i,c])=>activeGravity69j.solveCases(i,c)",[p['input'],cases_u])
            assert batch_u['results'][0]['open']==0
            assert batch_u['results'][1]['open']>0
            for c,a in zip(cases_u,batch_u['results']):
                delta=compare(a,reference(p,c['G'],c['Q']))
                inv=batch_u['meshInventory']
                assert {x['dof'] for x in inv['contactInventory']}=={x['dof'] for x in p['r']['vertical']}
                for spring,contact in zip(sorted(p['r']['vertical'],key=lambda s:s['dof']),
                                          sorted(a['contacts'],key=lambda s:s['dof'])):
                    assert spring['dof']==contact['dof']
                    uz=a['displacements'][spring['dof']-1]
                    np.testing.assert_allclose(contact['reactionKN'],spring['k']*max(0,-uz),atol=1e-8)
                    if uz>=0: assert contact['reactionKN']==0 and contact['pressureKPa']==0
                owner=next(x['element'] for x in inv['parts'] if x['cls']=='raft')
                v=page.evaluate("([d,c,e])=>activeGravity69j.inspectResult(d,c,e)",[batch_u,c['id'],owner])
                assert v['foundation'] is not None,v['foundationBlockedReason']
                uplift=v['foundation']['uplift']
                assert uplift['openCount']==a['open']
                assert uplift['maxGapM']==max(0,max(a['displacements'][x['dof']-1] for x in a['contacts']))
                uplift_reports.append(dict(side=side,caseId=c['id'],open=a['open'],
                    maxGapM=uplift['maxGapM'],maxDisplacementDelta=delta))
            assert page.evaluate("""d=>{
              const b=structuredClone(d);b.results[1].contactActiveDofs=[];
              try{activeGravity69j.inspectResult(b,'ECCENTRIC');return false}catch{return true}
            }""",batch_u)
        # Active wall-profile regression, separate from unmodified dynamic assembly.
        for name in ('W2','W2-centered','W2-offset'):
            p=json.loads(page.evaluate(CAPTURE,name))
            assert p['r']['connectionAudit']['wall']['addedRows']==30
            assert p['r']['connectionAudit']['column']['addedRows']==24
            a=page.evaluate("i=>activeGravity69j.solve(i,1,1)",p['input'])
            b=reference(p,1.,1.)
            delta=compare(a,b)
            assert a['connectionAudit']['designAllowed'] is False
            assert a['connectionAudit']['physicalJointCapacityVerified'] is False
            assert a['globalAudit']['maxRelativeResidual']<1e-7
            ci=a['meshInventory']['constraintInventory']
            assert ci['rowTerms']==sum(len(x['terms']) for x in p['mesh']['rows'])
            assert len(ci['rows'])==len(p['mesh']['rows'])
            for original,saved in zip(p['mesh']['rows'],ci['rows']):
                assert original['terms']==saved['terms']
                for key in ('kind','source','unit','rhs'):
                    assert original.get(key)==saved.get(key)
            for owner in {x['element'] for x in a['meshInventory']['parts'] if x['cls']=='wall'}:
                view=page.evaluate("([d,e])=>activeGravity69j.inspectResult(d,'single',e)",[a,owner])
                assert view['shellCommon'] is not None,view['shellCommonBlockedReason']
                check_shell_cuts(page,view)
                assert view['mpc'] is None
                mpc=page.evaluate("([d,e])=>activeGravity69j.inspectResult(d,'single',e,true)",[a,owner])
                assert mpc['mpc'] is not None,mpc['mpcBlockedReason']
                m=mpc['mpc']
                assert m['designAllowed'] is False and m['physicalJointCapacityVerified'] is False
                assert m['rank']==len(p['mesh']['rows']) and m['maxGlobalResultantResidual']<1e-7
                assert m['shownRows']<=50 and m['shownRows']<=m['touchingRows']
                assert sum(len(x['terms']) for x in m['rows'])<=4000
                nodes={n['id']:n for n in a['meshInventory']['nodes']}
                for row in m['rows']:
                    resultant=np.zeros(6)
                    for t in row['terms']:
                        j=nodes[t['nodeId']]['dofs'].index(t['dof'])
                        v=np.zeros(6);v[j]=t['reaction']
                        v[3:]+=np.cross(t['xyzM'],v[:3])
                        resultant+=v
                    np.testing.assert_allclose(row['resultant'],resultant,atol=1e-8)
                assert page.evaluate("""([d,e])=>{
                    const x=structuredClone(d);x.meshInventory.constraintInventory.rows[0].terms[0].coef*=2;
                    const v=activeGravity69j.inspectResult(x,'single',e,true);
                    return !v.mpc&&!!v.mpcBlockedReason&&v.shellCommon!==null
                }""",[a,owner])
            wall_stability_reports.append(dict(model=name,maxDisplacementDelta=delta,
                wallRows=a['connectionAudit']['wall']['addedRows'],columnRows=a['connectionAudit']['column']['addedRows'],
                globalResidual=a['globalAudit']['maxRelativeResidual'],
                constraintRows=check_constraint_rows(page,p,a)))
            assert page.evaluate("""i=>{
              const bad={...i,connectionConfirm:false};
              try{activeGravity69j.solve(bad,1,1);return false}catch(e){return /beyan/.test(e.message)}
            }""",p['input'])
        # Out-of-footprint wall is never repaired by an artificial support.
        assert page.evaluate("""()=>{
          M=validateProject(reference68e.project('W2-outside'));fi=0;
          const input=staticGravityAssembly69j.template();input.static=reference68a.inputs();input.classes={};
          for(const e of input.static.elements){
            const key=e.key.split(':').slice(2).join(':'),el=M.floors.flatMap(f=>f.e).find(v=>v.id===key);
            input.classes[e.key]=({Kolon:'column',Kiriş:'beam',Döşeme:'slab',Perde:'wall',Temel:'raft'})[el.type];
          }
          Object.assign(input,{confirm:true,source:'negative fixture',connectionProfile:'SOURCE_MATCHED_MONOLITHIC_DIAGNOSTIC',connectionConfirm:true,connectionSource:'synthetic'});
          try{activeGravity69j.solve(input,1,1);return false}catch(e){return /Üst kesit alt kesit içinde değil/.test(e.message)&&!common68fEnabled&&!wallContinuity68eEnabled}
        }""")
        # Batch shares assembly, but each case has an independent contact solution.
        cases=[dict(id='G',G=1.,Q=0.),dict(id='GQ',G=1.,Q=1.),dict(id='TEST_SIGNED',G=1.,Q=-.25)]
        for name in ('R1','L1','R5'):
            p=json.loads(page.evaluate(CAPTURE,name))
            batch=page.evaluate("([i,c])=>activeGravity69j.solveCases(i,c)",[p['input'],cases])
            assert batch['designAllowed'] is False and batch['combinationTransferAllowed'] is False
            assert batch['scope']=='ACTIVE_PROJECT_STATIC_CASE_SET_DIAGNOSTIC' and batch['seismicInputsUsed'] is False
            assert [r['caseId'] for r in batch['results']]==[c['id'] for c in cases]
            audit=batch['resourceAudit']
            assert audit['ledgerBuilds']==audit['elasticAuditBuilds']==1
            assert audit['deviceMemoryMeasured'] is False
            assert audit['caseCount']==len(cases)==len(audit['caseStats'])
            assert audit['requestedSolverWork']==sum(r['solverStats']['work'] for r in batch['results'])
            assert audit['peakFactorEntries']==max(r['solverStats']['peakFactorEntries'] for r in batch['results'])
            assert [v['id'] for v in audit['caseStats']]==[c['id'] for c in cases]
            assert audit['requestedNumericValues']==audit['valuesPerCase']*len(cases)
            assert audit['requestedNumericValues']<=audit['limits']['resultNumericValues']
            assert audit['requestedSolverWork']<=audit['limits']['requestedSolverWork']
            budget_reports.append(dict(model=name,**audit))
            # All physical straight frame chains in these fixtures must be complete.
            checked=page.evaluate("""d=>{
              const ids=[...new Set(d.meshInventory.parts.filter(p=>p.kind==='frame').map(p=>p.element))];
              return ids.map(id=>{
                const v=activeGravity69j.inspectResult(d,'GQ',id),m=v.member;
                if(!m)throw Error(v.memberBlockedReason);
                const parts=new Map(v.parts.map(p=>[p.id,p]));
                if(m.segments.length!==parts.size||m.joints.length!==parts.size-1)throw Error('member coverage');
                for(const seg of m.segments){
                  const p=parts.get(seg.partId),R=m.axes.map(a=>p.axes.map(b=>a.reduce((z,x,i)=>z+x*b[i],0)));
                  const signed=(v,sign)=>[0,1].flatMap(k=>R.map(row=>sign*row.reduce((z,x,i)=>z+x*v[3*k+i],0)));
                  const near=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-7*Math.max(1,Math.abs(x),Math.abs(b[i])));
                  if(!near(seg.I,signed(p.stations[seg.reverse?1:0].values,seg.reverse?-1:1))||
                     !near(seg.J,signed(p.stations[seg.reverse?0:1].values,seg.reverse?-1:1)))throw Error('signed end');
                }
                return {id,segments:m.segments.length,lengthM:m.lengthM,maxEndError:Math.max(...m.segments.map(s=>s.diagram.endError))};
              })
            }""",batch)
            member_reports.append(dict(model=name,members=checked))
            for c,a in zip(cases,batch['results']):
                assert a['modelHash']==batch['modelHash'] and a['inputHash']==batch['inputHash']
                assert a['weights']==dict(G=c['G'],Q=c['Q'])
                b=reference(p,c['G'],c['Q']); delta=compare(a,b)
                batch_reports.append(dict(model=name,caseId=c['id'],maxDisplacementDelta=delta))
                section_reports.append(dict(model=name,caseId=c['id'],maxEndError=check_sections(page,p,a,c['G'],c['Q'])))
                audit=a['nodalAudit']
                n=p['mesh']['n']
                # Independent Python recovery of frame nodal actions from signed cuts.
                frames=np.zeros(n)
                raw={f['id']:f for f in p['parts'] if f['kind']=='frame'}
                for f in a['frames']:
                    e=raw[f['id']]; A=np.asarray(e['axes'])
                    v=np.r_[-A.T@np.asarray(f['I'][:3]),-A.T@np.asarray(f['I'][3:]),
                            A.T@np.asarray(f['J'][:3]), A.T@np.asarray(f['J'][3:])]
                    np.add.at(frames,np.asarray(e['dofs'])-1,v)
                np.testing.assert_allclose(frames,audit['frame'],rtol=1e-7,atol=1e-7)
                # Independent Python KKT reaction and unilateral contact comparison.
                np.testing.assert_allclose(audit['constraint'],b['constraintReactions'],rtol=1e-6,atol=1e-4)
                contact=np.zeros(n)
                for x in a['contacts']:
                    contact[x['dof']-1]=x['k']*max(0.,-b['displacements'][x['dof']-1])
                np.testing.assert_allclose(contact,audit['contact'],rtol=1e-6,atol=1e-4)
                arrays=[np.asarray(audit[k]) for k in ('frame','shell','point','horizontal','contact','constraint')]
                res=arrays[0]+arrays[1]-arrays[2]+arrays[3]-arrays[4]-arrays[5]
                rel=abs(res)/np.maximum(1.,sum(abs(x) for x in arrays))
                np.testing.assert_allclose(res,audit['residual'],atol=1e-12)
                np.testing.assert_allclose(rel,audit['relative'],atol=1e-12)
                assert max(rel)<1e-7 and audit['physicalJointDesignVerified'] is False
                nodal_reports.append(dict(model=name,caseId=c['id'],dofs=n,maxRelativeResidual=float(max(rel))))
                ga=a['globalAudit']
                F=c['G']*np.asarray(p['mesh']['F']['G'])+c['Q']*np.asarray(p['mesh']['F']['Q'])
                np.testing.assert_allclose(a['appliedLoadVector'],F,rtol=1e-10,atol=1e-9)
                def resultant(vec):
                    total=np.zeros(6)
                    for node in p['mesh']['nodes']:
                        v=np.asarray(vec)[np.asarray(node['dofs'])-1]
                        total+=np.r_[v[:3],v[3:]+np.cross(node['xyzM'],v[:3])]
                    return total
                applied=resultant(F)
                vertical=resultant(contact)
                horizontal=-resultant(audit['horizontal'])
                constraint=resultant(b['constraintReactions'])
                np.testing.assert_allclose(ga['applied'],applied,atol=1e-7,rtol=1e-8)
                np.testing.assert_allclose(ga['vertical'],vertical,atol=1e-4,rtol=1e-6)
                np.testing.assert_allclose(ga['horizontal'],horizontal,atol=1e-7,rtol=1e-8)
                np.testing.assert_allclose(ga['constraint'],constraint,atol=1e-4,rtol=1e-6)
                np.testing.assert_allclose(ga['residual'],applied+horizontal+vertical+constraint,atol=1e-4)
                np.testing.assert_allclose(ga['applied'],sum(np.asarray(x) for x in ga['source'].values()),atol=1e-7)
                assert ga['maxRelativeResidual']<1e-7 and ga['maxSourceRelativeResidual']<1e-7
                assert ga['designAllowed'] is False and ga['geotechnicalCapacityVerified'] is False
                np.testing.assert_allclose(sum(f['reactionKN'] for f in ga['foundation']),vertical[2],atol=1e-4)
                global_reports.append(dict(model=name,caseId=c['id'],maxRelativeResidual=ga['maxRelativeResidual'],
                    maxSourceRelativeResidual=ga['maxSourceRelativeResidual'],verticalKN=ga['vertical'][2]))
                # Common-axis values at original stations, independently rotated in NumPy.
                for element_id in sorted({x['element'] for x in batch['meshInventory']['parts'] if x['kind']=='shell'}):
                    view=page.evaluate("([d,c,e])=>activeGravity69j.inspectResult(d,c,e)",[batch,c['id'],element_id])
                    common=view['shellCommon']
                    assert common is not None,view['shellCommonBlockedReason']
                    assert not common['designAllowed'] and not common['punchingTransferAllowed']
                    assert common['maxRoundTrip']<1e-8 and common['maxInvariantError']<1e-8
                    source={x['id']:x for x in b['shells']}
                    inventory={x['id']:x for x in view['parts']}
                    A=np.asarray(common['axes'])
                    for st in common['stations']:
                        part=inventory[st['partId']]
                        raw=np.asarray(source[st['partId']]['stations'][st['at']-1]['values'])
                        R=A[:2]@np.asarray(part['axes'])[:2].T
                        expected=[]
                        for j in (0,3):
                            T=np.array([[raw[j],raw[j+2]],[raw[j+2],raw[j+1]]])
                            U=R@T@R.T
                            expected.extend([U[0,0],U[1,1],U[0,1]])
                        expected.extend(R@raw[6:])
                        np.testing.assert_allclose(st['values'],expected,rtol=1e-6,atol=1e-4)
                    common_shell_reports.append(dict(model=name,caseId=c['id'],element=element_id,
                        stations=len(common['stations']),maxRoundTrip=common['maxRoundTrip'],cuts=check_shell_cuts(page,view),perimeter=check_shell_perimeter(page,view)))
                for base in ga['foundation']:
                    view=page.evaluate("([d,c,e])=>activeGravity69j.inspectResult(d,c,e)",[batch,c['id'],base['id']])
                    f=view['foundation']
                    assert f is not None,view['foundationBlockedReason']
                    assert f['designAllowed'] is False and f['continuousPressureVerified'] is False
                    assert f['commonAxisShellDemandVerified'] is False
                    source={x['dof']:x for x in a['contacts'] if x['element']==base['id']}
                    assert {x['dof'] for x in f['points']}==set(source)
                    for x in f['points']:
                        orig=source[x['dof']]
                        np.testing.assert_allclose(x['pressureKPa'],orig['pressureKPa'],atol=1e-12)
                        np.testing.assert_allclose(x['downM'],-b['displacements'][x['dof']-1],rtol=1e-6,atol=1e-8)
                        assert x['state']==orig['state']
                    assert len(f['stations'])==3*len(f['triangles'])
                    src={x['id']:x for x in a['shells']}
                    for st in f['stations']:
                        assert st['values']==src[st['partId']]['stations'][st['at']-1]['values']
                    foundation_reports.append(dict(model=name,caseId=c['id'],element=base['id'],nodes=len(f['points']),
                        open=base['openCount'],peakKPa=base['peakNodalPressureKPa'],maxDownM=f['maxDown']['downM']))
                print(name,c['id'],'active batch gravity delta',delta,flush=True)
            assert page.evaluate("([b,i,c])=>activeGravity69j.currentCases(b,i,c)",[batch,p['input'],cases])
            assert not page.evaluate("([b,i,c])=>activeGravity69j.currentCases(b,i,c)",[batch,p['input'],list(reversed(cases))])
            changed=dict(p['input'],source='Changed input fingerprint')
            assert not page.evaluate("([b,i,c])=>activeGravity69j.currentCases(b,i,c)",[batch,changed,cases])
            for invalid in ([],[cases[0],cases[0]], [dict(id='BAD',G=0,Q=1)], [dict(id='bad id',G=1,Q=1)], [dict(id='BAD',G=1,Q=11)], cases*3):
                assert page.evaluate("([i,c])=>{try{activeGravity69j.solveCases(i,c);return false}catch{return true}}",[p['input'],invalid])
        # Genuine active project geometry: enlarge only the outer foundation
        # axes so a fixed interior contour can surround a corner frame column.
        # This is a synthetic engineering fixture, not a normative design.
        enlarged=CAPTURE.replace(
            " M=validateProject(id.startsWith('W2-')?reference68e.project(id):reference68a.project(id));fi=0;",
            " const project=reference68a.project(id);project.x[0]-=250;project.x[project.x.length-1]+=250;project.y[0]-=250;project.y[project.y.length-1]+=250;M=validateProject(project);fi=0;")
        assert enlarged!=CAPTURE
        cp=json.loads(page.evaluate(enlarged,'R1'))
        raft=next(k for k,v in cp['input']['classes'].items() if v=='raft')
        column=next(k for k,v in cp['input']['classes'].items() if v=='column')
        # Actual solved enlarged fixture: critical d/2 contour with explicit
        # effective depth. Any unsupported geometry is a visible test failure.
        live_doc=page.evaluate("i=>activeGravity69j.solve(i,1,1)",cp['input'])
        live_demand=page.evaluate("([d,i,r,c])=>activeGravity69j.livePunchingDemand(d,i,'single',r,c,.371)",[live_doc,cp['input'],raft,column])
        assert live_demand['scope']=='LIVE_FEM_COLUMN_FREE_BODY_DEMAND_DIAGNOSTIC'
        assert not live_demand['designAllowed'] and not live_demand['punchingTransferAllowed']
        np.testing.assert_allclose(np.asarray(live_demand['appliedGlobal'])-np.asarray(live_demand['cutOppositeGlobal']),live_demand['residualGlobal'],atol=1e-7)
        assert page.evaluate("([d,i,r,c])=>{try{activeGravity69j.livePunchingDemand(d,{...i,source:'changed'},'single',r,c,.371);return false}catch{return true}}",[live_doc,cp['input'],raft,column])
        print('Live punching demand diagnostic',json.dumps(live_demand),flush=True)
        settings=dict(meshCm=[200,100,60],raft=raft,column=column,offsetM=1.137,G=1.,Q=1.,
                      tolerances=dict(relative=.05,forceFloorKN=1.,momentFloorKNm=1.))
        conv=page.evaluate("([i,s])=>activeGravity69j.punchingConvergence(i,s)",[cp['input'],settings])
        # A blocked physical case is a real regression failure, not a
        # fabricated converged result. Preserve the reason in the CI log.
        print('Fixed perimeter sensitivity',json.dumps(conv),flush=True)
        assert conv['scope']=='FIXED_PHYSICAL_PERIMETER_MESH_SENSITIVITY_DIAGNOSTIC',conv
        assert not conv['meshConvergenceProven'] and not conv['punchingTransferAllowed']
        # Original lumped actions remain unchanged; recovered affine
        # pressure is a separate diagnostic with full-raft force conservation.
        # Whole-shell raw and recovered edge audits on actual meshes.
        for row in conv['rows']:
            e=row['edgeEquilibrium']
            assert e['raw']['internalCount']==e['patch']['internalCount']
            assert e['patch']['forceJumpRmsKNm']<1e-9
            assert e['patch']['coupleJumpRmsKNmPerM']<1e-9
            assert e['raw']['maxElementIntegrationError']<1e-7
            assert e['patch']['maxIdentityError']<1e-7
            np.testing.assert_allclose(row['reconstructedResidual'],
                np.asarray(row['balance'])+np.asarray(row['recoveredContact'])-np.asarray(row['contact'])+
                np.asarray(row['recoveredCut'])-np.asarray(row['cut']),atol=1e-7)
            assert not e['physicalEquilibriumVerified']
            # Real selected raft: independently check each six-component
            # external load budget and compare raw/patch on identical loads.
            assert row['externalBalanceBlockedReason'] is None, row['externalBalanceBlockedReason']
            a,b=row['externalBalance']['raw'],row['externalBalance']['patch']
            assert row['affineLoadBlockedReason'] is None,row['affineLoadBlockedReason']

            assert row['localSourceBlockedReason'] is None,row['localSourceBlockedReason']
            src=row['localSourceBalance']
            assert not src['physicalEquilibriumVerified'] and not src['punchingTransferAllowed']
            np.testing.assert_allclose(src['scenarios']['lumped']['rawResidual'],row['balance'],rtol=1e-7,atol=1e-7)
            np.testing.assert_allclose(src['scenarios']['lumped']['groups']['column'],row['column'],rtol=1e-7,atol=1e-7)
            np.testing.assert_allclose(src['scenarios']['nodalPressure']['patchResidual'],row['reconstructedResidual'],rtol=1e-7,atol=1e-7)
            for scenario in src['scenarios'].values():
                np.testing.assert_allclose(scenario['external'],np.sum(list(scenario['groups'].values()),axis=0),rtol=1e-7,atol=1e-7)
                np.testing.assert_allclose(scenario['rawResidual'],np.asarray(scenario['external'])+src['rawBoundary'],rtol=1e-7,atol=1e-7)
                np.testing.assert_allclose(scenario['patchResidual'],np.asarray(scenario['external'])+src['patchBoundary'],rtol=1e-7,atol=1e-7)
            assert row['localEquilibriumBlockedReason'] is None,row['localEquilibriumBlockedReason']
            for label in ('raw','patch'):
                v=row['localEquilibrium'][label]
                assert not v['physicalEquilibriumVerified'] and not v['designAllowed']
                assert v['maxIdentityError']<1e-7
                np.testing.assert_allclose(v['divergence'],np.asarray(v['boundary'])+v['internalJump'],rtol=1e-7,atol=1e-7)
                np.testing.assert_allclose(v['divergence'],np.asarray(v['forceDivergence'])+v['coupleDivergence']+v['armGradient'],rtol=1e-7,atol=1e-7)
                expected=row['cut'] if label=='raw' else row['recoveredCut']
                moved=np.asarray(v['boundary']).copy()
                moved[3:]+=np.cross(np.asarray(v['originM'])-row['originM'],moved[:3])
                np.testing.assert_allclose(moved,expected,rtol=1e-7,atol=1e-7)
            assert row['footprintBlockedReason'] is None,row['footprintBlockedReason']
            fp=row['footprintAudit']
            assert not fp['designAllowed'] and not fp['physicalJointCapacityVerified']
            np.testing.assert_allclose(fp['areaM2'],np.prod(row['widthsM']),rtol=1e-7)
            np.testing.assert_allclose(fp['actualResultant'],row['column'],rtol=1e-7,atol=1e-7)
            np.testing.assert_allclose(fp['uniformResultant'],row['column'],rtol=1e-7,atol=1e-7)
            assert row['contactFrontBlockedReason'] is None,row['contactFrontBlockedReason']
            f=row['contactFront']
            assert not f['continuousContactSolved'] and not f['physicalContactBoundaryVerified']
            np.testing.assert_allclose(f['full']['areaM2'],sum(f['full'][k] for k in ('compressionAreaM2','gapAreaM2','zeroAreaM2')),atol=1e-8)
            np.testing.assert_allclose(f['lumped'][2],f['full']['nodalPressureInterpolation'][2],rtol=1e-8)
            np.testing.assert_allclose(f['fullDifferenceFromLumped'],np.asarray(f['full']['pressureResultant'])-f['lumped'],atol=1e-7)
            assert f['full']['pressureResultant'][2]<=f['lumped'][2]+1e-6

            ledger=row['affineLoadLedger']
            assert ledger['maxLocalRelative']<1e-8 and ledger['maxNodalRelative']<1e-8 and ledger['maxResultantRelative']<1e-8
            assert not ledger['physicalLoadDistributionVerified'] and not ledger['automaticFluxTransferAllowed']
            for name in ledger['original']:
                np.testing.assert_allclose(ledger['original'][name],a['groups'][name],rtol=1e-7,atol=1e-7)
                np.testing.assert_allclose(ledger['affine'][name],ledger['original'][name],rtol=1e-7,atol=1e-7)
                np.testing.assert_allclose(ledger['constant'][name][:3],ledger['original'][name][:3],rtol=1e-7,atol=1e-7)
            np.testing.assert_allclose(ledger['constantDifference'],np.asarray(ledger['constantTotal'])-ledger['originalTotal'],atol=1e-7)

            np.testing.assert_allclose(a['external'],b['external'],atol=1e-8)
            for audit in (a,b):
                np.testing.assert_allclose(audit['external'],np.sum(list(audit['groups'].values()),axis=0),atol=1e-8)
                np.testing.assert_allclose(audit['boundaryResidual'],np.asarray(audit['external'])+audit['boundaryResultant'],atol=1e-8)
                np.testing.assert_allclose(audit['elementSumResidual'],np.asarray(audit['boundaryResidual'])+audit['internalJumpResultant'],atol=1e-7)
                assert not audit['physicalEquilibriumVerified'] and not audit['punchingTransferAllowed']

        np.testing.assert_allclose([row['edgeEquilibrium']['raw']['forceJumpRmsKNm'] for row in conv['rows']],
                                   [4.9822988049,4.1561966056,3.4223739886],rtol=1e-6)
        raw_cut=np.asarray([row['cut'] for row in conv['rows']])
        patch_cut=np.asarray([row['recoveredCut'] for row in conv['rows']])
        np.testing.assert_allclose(patch_cut[:,2],[25.5457733948,31.1850912333,30.3723267705],rtol=1e-6)
        assert abs(patch_cut[-1,2]-patch_cut[-2,2])<abs(raw_cut[-1,2]-raw_cut[-2,2])
        assert len(conv['recoveryPairs'])==2
        for row in conv['rows']:
            assert row['patchRecovery']['maxNormalResidual']<1e-8 and not row['patchRecovery']['designAllowed']
        recovered=np.asarray([row['recoveredContact'][2] for row in conv['rows']])
        lumped=np.asarray([row['contact'][2] for row in conv['rows']])
        np.testing.assert_allclose(recovered,[128.8753025,128.9639462,129.0062802],rtol=1e-6)
        assert np.ptp(recovered)<np.ptp(lumped)
        for row in conv['rows']:
            p_rec=row['pressureRecovery']
            np.testing.assert_allclose(p_rec['fullRecovered'][2],p_rec['fullLumped'][2],rtol=1e-9)
            assert p_rec['maxTributaryAreaError']<1e-7 and not p_rec['continuousContactVerified']
        for i,row in enumerate(conv['rows']):
            assert row['hCm']==settings['meshCm'][i]
            np.testing.assert_allclose(row['cornersGlobalM'],conv['rows'][0]['cornersGlobalM'],atol=1e-8)
            np.testing.assert_allclose(row['applied'],conv['rows'][0]['applied'],rtol=1e-7,atol=1e-7)
        for i,pair in enumerate(conv['pairs']):
            errors=[]
            for k in ('column','cut','surface','contact','balance'):
                x=np.asarray(conv['rows'][i][k]); y=np.asarray(conv['rows'][i+1][k])
                den=np.maximum(1.,np.maximum(abs(x),abs(y))); delta=y-x
                np.testing.assert_allclose([v['delta'] for v in pair['components'][k]],delta,atol=1e-9)
                np.testing.assert_allclose([v['relative'] for v in pair['components'][k]],abs(delta)/den,atol=1e-10)
                errors.extend(abs(delta)/den)
            np.testing.assert_allclose(pair['maxRelative'],max(errors),atol=1e-10)
        page.evaluate("()=>{M=validateProject(reference68a.project('R1'));fi=0}")
        assert not page.evaluate("([b,i,c])=>activeGravity69j.currentCases(b,i,c)",[batch,p['input'],cases])
        p=json.loads(page.evaluate(CAPTURE,'R5'))
        page.evaluate("()=>activeGravity69j.mount(document.body)")
        # Standalone worker-backed visual report: same-source geometry and
        # load case, actual stem count, plan/axonometric views and export.
        punch=page.locator('#punching-report-69j')
        punch.get_by_role('button',name='Sentetik örnek yükle',exact=True).click()
        punch_input=punch.get_by_label('Zımbalama rapor girdisi JSON')
        punch_run=punch.get_by_role('button',name='Zımbalama aday raporu hesapla',exact=True)
        punch_dl=punch.get_by_role('button',name='Zımbalama aday raporu JSON indir',exact=True)
        sample=json.loads(punch_input.input_value())
        report=page.evaluate("i=>activeGravity69j.punchingVisualReport(i)",sample)
        assert report['layout']['count']==480 and report['outer'] is None
        np.testing.assert_allclose(report['inner']['peakAbsStressKPa'],1650,atol=1e-9)
        np.testing.assert_allclose(report['layout']['straightStemMassKG'],78.03293921464403,atol=1e-9)
        plot=page.evaluate("r=>activeGravity69j.punchingPlotData(r)",report)
        assert len(plot['stems'])==480 and len(plot['outer'])==8 and len(plot['rails'])==24
        assert not report['designAllowed'] and not plot['designAllowed']
        external=dict(scope='EXTERNAL_OUTER_CONTOUR_SIGNED_RESULTANTS',confirm=True,
                      geometryHash=report['contour']['geometryHash'],DAlreadyIncluded=True,sameDesignCase=True,
                      netResultantsVerified=True,source='Synthetic',caseId=sample['caseId'],
                      momentConvention='SIGNED_SHEAR_MOMENTS_AT_CONTOUR_LINE_CENTROID',resultants=[1000,100,-80])
        report2=page.evaluate("i=>activeGravity69j.punchingVisualReport(i)",dict(sample,outer=external))
        np.testing.assert_allclose(report2['outer']['peakAbsKPa'],191.03198668405184,atol=1e-9)
        assert not report2['outer']['normativeStressVerified']
        for changed in [dict(sample,layout=dict(sample['layout'],tauPDMPa=1.6)),
                        dict(sample,layout=dict(sample['layout'],caseId='other')),
                        dict(sample,outer=dict(external,geometryHash='wrong'))]:
            assert page.evaluate("i=>{try{activeGravity69j.punchingVisualReport(i);return false}catch{return true}}",changed)
        punch_run.click()
        expect(punch_dl).to_be_enabled(timeout=30000)
        expect(punch.get_by_role('status')).to_contain_text('TASARIM KAPALI')
        expect(punch.locator('table')).to_contain_text('480')
        plan=punch.locator('canvas').evaluate("c=>c.toDataURL()")
        punch.get_by_label('Zımbalama çizim görünümü').select_option('3d')
        assert plan!=punch.locator('canvas').evaluate("c=>c.toDataURL()")
        with page.expect_download() as download_info:
            punch_dl.click()
        downloaded=json.loads(Path(download_info.value.path()).read_text())
        assert downloaded['inputHash']==report['inputHash'] and not downloaded['designAllowed']
        punch_input.fill('{}')
        expect(punch_dl).to_be_disabled()
        punch_run.click()
        expect(punch.get_by_role('status')).to_contain_text('RED:',timeout=30000)
        punch_input.fill(json.dumps(sample))
        page.evaluate("""()=>{const p=document.querySelector('#punching-report-69j');
          const btn=t=>[...p.querySelectorAll('button')].find(b=>b.textContent===t);
          btn('Zımbalama aday raporu hesapla').click();btn('Zımbalama hesabını iptal et').click()}""")
        expect(punch_dl).to_be_disabled()
        expect(punch.get_by_role('status')).to_contain_text('İptal')
        panel=page.locator('#active-gravity-69j')
        panel.get_by_role('button',name='Aktif proje girdi şablonu').click()
        project=panel.get_by_label('Aktif proje analiz girdileri')
        template=json.loads(project.input_value())
        assert not {'dts','SDS','SD1','modeCount'}.intersection(template)
        assert template['static']['psi'] is None and template['confirm'] is False
        project.fill(json.dumps(p['input']))
        single_btn=panel.get_by_role('button',name='Aktif projeyi statik çöz')
        dl=panel.get_by_role('button',name='Aktif statik tanı JSON indir')
        cancel=panel.get_by_role('button',name='Statik hesabı iptal et')
        single_btn.click()
        expect(dl).to_be_enabled(timeout=180000)
        with page.expect_download() as info:
            dl.click()
        single=json.loads(Path(info.value.path()).read_text())
        delta=compare(single,reference(p,1.,1.))
        assert single['meshInventory']['dofCount']==p['mesh']['n']
        inv=single['meshInventory']
        # Actual solved R5 foundation: independently reconstruct each accepted
        # source-column transfer from original row coefficients (pivoted QR).
        raft_id=next(x['element'] for x in inv['parts'] if x['cls']=='raft')
        view=page.evaluate("([d,e])=>activeGravity69j.inspectResult(d,'single',e,true)",[single,raft_id])
        assert view['columnCandidates'] is not None,view['columnCandidatesBlockedReason']
        assert view['columnTransfers'] is not None,view['mpcBlockedReason']
        assert view['columnCandidates']['candidates'],view['columnCandidates']['held']
        assert view['columnTransfers']['results'],view['columnTransfers']['held']
        ci=inv['constraintInventory']['rows']; n=inv['dofCount']
        C=np.zeros((len(ci),n))
        for i,row in enumerate(ci):
            for t in row['terms']: C[i,t['dof']-1]=t['coef']
        scales=np.linalg.norm(C,axis=1)
        from scipy.linalg import lstsq
        y,_,rank,_=lstsq((C/scales[:,None]).T,np.asarray(single['constraintReactions']),cond=1e-10,lapack_driver='gelsy')
        assert rank==len(ci)
        mu=y/scales
        for t in view['columnTransfers']['results']:
            expected=np.sum(C[t['rowIndices']]*mu[t['rowIndices'],None],axis=0)
            origin=np.asarray(t['originM']); raft_action=np.zeros(6)
            for node in t['masterActions']:
                nd=next(x for x in inv['nodes'] if x['id']==node['nodeId'])
                v=expected[np.asarray(nd['dofs'])-1]
                np.testing.assert_allclose(node['action'],v,atol=1e-6,rtol=1e-7)
                raft_action+=np.r_[v[:3],v[3:]+np.cross(np.asarray(nd['xyzM'])-origin,v[:3])]
            np.testing.assert_allclose(t['raftAction'],raft_action,atol=1e-6,rtol=1e-7)
            np.testing.assert_allclose(t['columnAtProjection'],-raft_action,atol=1e-6,rtol=1e-7)
            assert not t['punchingTransferAllowed']
        raw_shells={x['id']:x for x in p['parts'] if x['kind']=='shell'}
        for part in inv['parts']:
            if part['kind']=='shell':
                assert part['shellThicknessM']==raw_shells[part['id']]['tCm']/100
        raw_columns={x['id']:x for x in p['parts'] if x['kind']=='frame'}
        for part in inv['parts']:
            if part['cls']=='column':
                assert part['columnSection']['widthM']==raw_columns[part['id']]['section']['widthM']
                assert part['columnSection']['depthM']==raw_columns[part['id']]['section']['depthM']

        materials={x['element']:x for x in p['source']['materials']}
        raw={x['id']:x for x in p['parts']}
        for l in inv['surfaceLoads']:
            part=raw[l['id']]
            qG=np.array([0.,0.,-materials[l['element']]['gammaKNm3']*part['tCm']/100])
            qQ=np.zeros(3)
            for rec in p['source']['records']:
                if rec['element']==l['element'] and rec['kind']=='surface':
                    if rec['case']=='G': qG+=np.asarray(rec['q'])
                    if rec['case']=='Q': qQ+=np.asarray(rec['q'])
            np.testing.assert_allclose(l['qG'],qG,atol=1e-10)
            np.testing.assert_allclose(l['qQ'],qQ,atol=1e-10)
        assert page.evaluate("""d=>{
          const b=structuredClone(d);b.meshInventory.surfaceLoads[0].qG[2]+=1;
          try{activeGravity69j.inspectResult(b,'single');return false}catch{return true}
        }""",single)
        worker_reports.append(dict(model='R5',mode='single',maxDisplacementDelta=delta))
        # Read-only worker inspection preserves original signed station values.
        panel.get_by_role('button',name='Tekil statik sonucu incele').click()
        inspector=panel.locator('#active-static-inspector-69j')
        expect(inspector).to_be_visible()
        expect(inspector.locator('table').first).to_be_visible(timeout=30000)
        assert inspector.get_by_label('İnceleme yük durumu').input_value()=='single'
        expect(inspector.get_by_label('Düğüm denge noktası')).to_be_visible()
        expect(inspector).to_contain_text('Net kısıt')
        expect(inspector.get_by_label('Global denge ve temel sonuçları')).to_contain_text('Bütün model')
        raft=next(x['element'] for x in single['meshInventory']['parts'] if x['cls']=='raft')
        inspector.get_by_label('İnceleme elemanı').select_option(raft)
        fp=inspector.get_by_label('Radye temel sonuçları')
        expect(fp).to_be_visible(timeout=30000)
        expect(fp.get_by_label('Radye sonuç planı')).to_be_visible()
        expect(inspector.get_by_label('Ortak kabuk ekseni sonuçları').get_by_label('Ortak kabuk Gauss planı')).to_be_visible()
        view=page.evaluate("([d,e])=>activeGravity69j.inspectResult(d,'single',e)",[single,raft])
        A=np.asarray(view['shellCommon']['axes']); o=np.asarray(view['shellCommon']['originM'])
        xyz=np.array([n['xyzM'] for n in view['nodes'] if n['selected']])
        levels=np.sort(np.unique(np.round((xyz-o)@A[0],9))); i=int(np.argmax(np.diff(levels)))
        inspector.get_by_label('Kabuk kesit ofseti (m)').fill(str(float((levels[i]+levels[i+1])/2)))
        inspector.get_by_role('button',name='Kabuk kesitini hesapla (aday)').click()
        expect(inspector.get_by_label('Kabuk kesit sonuçları')).to_contain_text('Global F')
        expect(inspector.get_by_label('Kabuk kesit sonuçları')).to_contain_text('tasarım doğrulanmadı')
        for result_type in ('settlement','gap','state','shell','pressure'):
            fp.get_by_label('Radye sonuç türü').select_option(result_type)
        expect(fp).to_contain_text('Sürekli basınç alanı')
        inspector.get_by_label('İnceleme elemanı').select_option(single['meshInventory']['parts'][0]['element'])
        expect(inspector.locator('table').first).to_be_visible(timeout=30000)
        assert page.evaluate("""d=>{const b=structuredClone(d);b.globalAudit.foundation[0].reactionKN+=1;try{activeGravity69j.inspectResult(b,'single',null);return false}catch{return true}}""",single)
        assert page.evaluate("""d=>{
          const bad=structuredClone(d);bad.nodalAudit.shell[0]+=100;
          try{activeGravity69j.inspectResult(bad,'single',null);return false}catch{return true}
        }""",single)
        mpc_button=inspector.get_by_role('button',name='MPC bağlantı tepkilerini incele (aday)')
        expect(mpc_button).to_be_enabled(timeout=30000)
        mpc_button.click()
        expect(inspector.get_by_label('MPC bağlantı tepkileri')).to_contain_text('Özgün MPC satırları',timeout=30000)
        expect(inspector.get_by_label('MPC bağlantı tepkileri')).to_contain_text('fiziksel birleşim dayanımı')
        assert inspector.get_by_label('Deformasyon büyütmesi').input_value()=='50'
        expected=single['meshInventory']['parts'][0]['element']
        assert inspector.get_by_label('İnceleme elemanı').input_value()==expected
        inspector.get_by_label('Deformasyon büyütmesi').select_option('0')
        # The inspector now contains three distinct canvas views.
        expect(inspector.locator('canvas[aria-label="Analitik model ve deformasyon"]')).to_be_visible(timeout=30000)
        for kind in ('frame','shell'):
            part=next(x for x in single['meshInventory']['parts'] if x['kind']==kind)
            v=page.evaluate("([d,e])=>activeGravity69j.inspectResult(d,'single',e)",[single,part['element']])
            assert v['designAllowed'] is False and v['kind']==kind
            if kind=='frame':
                inspector.get_by_label('İnceleme elemanı').select_option(part['element'])
                expect(inspector.get_by_label('Kesit kuvvet diyagramı').locator('svg')).to_be_visible(timeout=30000)
                assert all(row['sectionDiagram']['scope']=='LINEAR_UNIFORM_LOAD_SECTION_DIAGNOSTIC' for row in v['parts'])
                assert v['member']['designAllowed'] is False
                inspector.get_by_label('Diyagram analitik parçası').select_option('__member__')
                expect(inspector.get_by_label('Kesit kuvvet diyagramı')).to_contain_text('Bütün fiziksel eleman')
                inspector.get_by_label('Diyagram analitik parçası').select_option(v['parts'][0]['id'])
            else:
                assert all(row['sectionDiagram'] is None for row in v['parts'])
            source={r['id']:r for r in single['frames' if kind=='frame' else 'shells']}
            for row in v['parts']:
                for station in row['stations']:
                    original=source[row['id']]
                    expected_vector=original[station['at']] if kind=='frame' else original['stations'][station['at']-1]['values']
                    assert station['values']==expected_vector
            nodes={n['id']:n for n in single['meshInventory']['nodes']}
            for n in v['nodes']:
                assert n['uM']==[single['displacements'][d-1] for d in nodes[n['id']]['dofs'][:3]]
            inspection_reports.append(dict(kind=kind,parts=len(v['parts']),edges=len(v['edges'])))
        assert page.evaluate("""d=>{
          const reject=f=>{try{f();return false}catch{return true}};
          return reject(()=>activeGravity69j.inspectResult(d,'missing',null))&&
            reject(()=>activeGravity69j.inspectResult(d,'single','missing'))&&
            reject(()=>activeGravity69j.inspectResult({...d,designAllowed:true},'single',null));
        }""",single)
        panel.get_by_label('Aktif Q katsayısı').fill('0')
        expect(inspector).to_be_hidden()
        assert dl.is_disabled()
        project.fill('{}')
        single_btn.click()
        page.wait_for_function("()=>document.querySelector('#active-gravity-69j pre').textContent.startsWith('RED:')",timeout=180000)
        assert dl.is_disabled()
        case_input=panel.get_by_label('Aktif statik yük durumları JSON')
        batch_btn=panel.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz')
        batch_dl=panel.get_by_role('button',name='Yük durumları tanı JSON indir')
        project.fill(json.dumps(p['input']))
        case_input.fill(json.dumps(cases))
        batch_btn.click()
        expect(batch_dl).to_be_enabled(timeout=180000)
        assert len(json.loads(panel.locator('pre').last.inner_text())['cases'])==3
        with page.expect_download() as info:
            batch_dl.click()
        downloaded=json.loads(Path(info.value.path()).read_text())
        assert [x['caseId'] for x in downloaded['results']]==[x['id'] for x in cases]
        for c,a in zip(cases,downloaded['results']):
            delta=compare(a,reference(p,c['G'],c['Q']))
            worker_reports.append(dict(model='R5',mode='batch',caseId=c['id'],maxDisplacementDelta=delta))
        panel.get_by_role('button',name='Çoklu statik sonuçları incele').click()
        expect(inspector.locator('table').first).to_be_visible(timeout=30000)
        inspector.get_by_label('İnceleme yük durumu').select_option('TEST_SIGNED')
        expect(inspector.locator('table').first).to_be_visible(timeout=30000)
        assert inspector.get_by_label('İnceleme yük durumu').input_value()=='TEST_SIGNED'
        case_input.fill(json.dumps([cases[0],cases[0]]))
        expect(inspector).to_be_hidden()
        assert batch_dl.is_disabled()
        batch_btn.click()
        assert panel.locator('pre').last.inner_text().startswith('RED:') and batch_dl.is_disabled()
        case_input.fill(json.dumps(cases))
        # Start and cancel within one browser turn, before the worker can report.
        page.evaluate("""()=>{const p=document.querySelector('#active-gravity-69j');
          const btn=t=>[...p.querySelectorAll('button')].find(x=>x.textContent===t);
          btn('Yük durumlarını ayrı ayrı çöz').click();
          if(btn('Statik hesabı iptal et').disabled)throw Error('Worker not started');
          btn('Statik hesabı iptal et').click()}""")
        assert batch_dl.is_disabled() and cancel.is_disabled()
        assert 'iptal' in panel.locator('pre').last.inner_text()
        # An edit during a running calculation terminates the job, not just the export.
        page.evaluate("""()=>{const p=document.querySelector('#active-gravity-69j');
          [...p.querySelectorAll('button')].find(x=>x.textContent==='Yük durumlarını ayrı ayrı çöz').click();
          const t=p.querySelector('textarea');t.value='{}';t.dispatchEvent(new Event('input'))}""")
        assert batch_dl.is_disabled() and cancel.is_disabled()
        project.fill(json.dumps(p['input']))
        batch_btn.click()
        expect(batch_dl).to_be_enabled(timeout=180000)
        page.evaluate("()=>{M=validateProject(reference68a.project('R1'));fi=0}")
        expect(batch_dl).to_be_disabled(timeout=3000)
        # Direct worker transport: wrong model hash is rejected, no result blob.
        bad=page.evaluate("""async i=>{
          const req=activeGravity69j.request(i,[{id:'single',G:1,Q:1}],'single');
          req.modelHash='wrong';
          const url=URL.createObjectURL(activeGravityWorkerSource69j),w=new Worker(url);
          try{return await new Promise((resolve,reject)=>{
            const t=setTimeout(()=>reject(Error('worker timeout')),10000);
            w.onmessage=e=>{clearTimeout(t);resolve(e.data)};
            w.onerror=e=>{clearTimeout(t);reject(Error(e.message))};
            w.postMessage({model:M,floor:fi,input:i,req});
          })}finally{w.terminate();URL.revokeObjectURL(url)}
        }""",p['input'])
        assert 'error' in bad and 'blob' not in bad
        browser.close()
    Path(out).write_text(json.dumps(dict(scope='ACTIVE_GEOMETRY_FIXTURE_DIAGNOSTIC',designAllowed=False,reports=reports,batchReports=batch_reports,geometryReports=geometry_reports,workerReports=worker_reports,budgetReports=budget_reports,inspectionReports=inspection_reports,sectionReports=section_reports,memberReports=member_reports,nodalReports=nodal_reports,globalReports=global_reports,foundationReports=foundation_reports,commonShellReports=common_shell_reports,wallStabilityReports=wall_stability_reports,upliftReports=uplift_reports,punchingConvergence=conv),allow_nan=False))
    (HERE/'active-gravity-candidate.html').write_text(html[:html.rfind('</html>')]+'<script>liveGravity69j.mount(document.body);activeGravity69j.mount(document.body);</script></html>')
if __name__=='__main__': main(sys.argv[1])
