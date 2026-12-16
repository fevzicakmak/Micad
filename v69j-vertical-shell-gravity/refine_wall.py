"""Boundary-preserving internal wall refinement for archived W2 models.

Keep all existing nodes, physical boundary edges, MPCs, springs and frame parts.
Add shared internal-edge midpoint and triangle centroid nodes; no new interface
constraints, except zero-energy drilling gauge on each new coplanar node.
This is an interior refinement study, not uniform boundary mesh convergence.
"""
import copy,hashlib,importlib.util,json,os,shutil,sys
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from playwright.sync_api import sync_playwright
from shell import require,close,recover
from membrane import field,edge_jumps
from physical import loads,shell_cut
from budget import equivalent
from freebody import resultant as nodal_wrench

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('shell_verify',Path(__file__).with_name('verify.py'))
sv=importlib.util.module_from_spec(spec); spec.loader.exec_module(sv)
remesh=sv.remesh
OP="""parts=>JSON.stringify(parts.map(f=>{
 const b=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2));
 const t=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
 return {id:f.id,dofs:f.dofs,area:b.areaM2,axes:b.axes,B:b.B,D:b.D,thickness:b.thicknessM,
 bendingD:t.bendingD,curvatureB:t.curvatureBAtGauss,shearB:t.shearBAtGauss,shearS:t.shearS,
 Kglobal:dkmtShellTri(f.xyz,f.tCm,f.E,f.nu,f.effective).Kglobal};
}))"""

def load_resultant(nodes,load):
    """Map one-based node DOFs to six-component wrenches before integration."""
    f=np.asarray(load,float)
    idx=np.asarray([n['dofs'] for n in nodes])
    require(f.ndim==1 and np.isfinite(f).all() and idx.shape==(len(nodes),6)
            and np.issubdtype(idx.dtype,np.integer)
            and np.array_equal(np.sort(idx.ravel()),np.arange(1,len(f)+1)),
            'Refinement load DOF coverage')
    xyz=np.asarray([n['xyzM'] for n in nodes],float)
    value=nodal_wrench(xyz,f[idx-1],np.zeros(3))
    close(value,remesh.resultant(nodes,f),'Independent load resultant',atol=1e-7)
    return value

def edge(a,b): return tuple(sorted((tuple(a),tuple(b))))

def refine(packet,classes):
    m=copy.deepcopy(packet['mesh']); parts=packet['parts']
    walls=[p for p in parts if p['kind']=='shell' and classes[p['element']]=='wall']
    require(walls,'No wall triangles')
    by={tuple(n['dofs']):n for n in m['nodes']}
    edges={}; normals={}; mid={}; new=[]; count=0
    def add(element,x,normal,label):
        nonlocal count
        count+=1; d=list(range(m['n']+1,m['n']+7)); m['n']+=6
        n=dict(id='REF:'+str(d[0])+':'+label,element=element,xyzM=x.tolist(),dofs=d)
        m['nodes'].append(n); by[tuple(d)]=n
        m['rows'].append(dict(rhs=0,unit='rad',kind='refinement-drilling-gauge',
                              source='Zero-energy rotation about local wall normal',
                              terms=[dict(dof=d[i+3],coef=float(c)) for i,c in enumerate(normal) if abs(c)>1e-12]))
        return tuple(d)
    def xyz(d): return np.asarray(by[tuple(d)]['xyzM'],dtype=float)
    for p in walls:
        ds=np.asarray(p['dofs']).reshape(3,6)
        x=np.array([xyz(d) for d in ds]); close(x,np.asarray(p['xyz'])/100,'Wall parent node coordinates')
        n=np.cross(x[1]-x[0],x[2]-x[0]); require(np.linalg.norm(n)>0,'Triangle area')
        n/=np.linalg.norm(n); normals[p['id']]=n
        for i,j in ((0,1),(1,2),(2,0)):
            edges.setdefault((p['element'],edge(ds[i],ds[j])),[]).append(p['id'])
    for (element,k),ids in edges.items():
        require(len(ids)<=2,'Nonmanifold wall')
        if len(ids)==2:
            n=normals[ids[0]]; close(abs(n@normals[ids[1]]),1.,'Noncoplanar wall edge')
            mid[(element,k)]=add(element,(xyz(k[0])+xyz(k[1]))/2,n,'edge')
    for p in walls:
        ds=[tuple(d) for d in np.asarray(p['dofs']).reshape(3,6).tolist()]
        x=np.array([xyz(d) for d in ds]); n=normals[p['id']]
        center=add(p['element'],x.mean(axis=0),n,'center')
        perimeter=[]
        for i,j in ((0,1),(1,2),(2,0)):
            perimeter.append(ds[i]); k=(p['element'],edge(ds[i],ds[j]))
            if k in mid: perimeter.append(mid[k])
        area=0.
        for i,a in enumerate(perimeter):
            b=perimeter[(i+1)%len(perimeter)]; tri=[a,b,center]
            coords=np.array([xyz(d) for d in tri])
            cross=np.cross(coords[1]-coords[0],coords[2]-coords[0])
            require(cross@n>0,'Child orientation')
            area+=np.linalg.norm(cross)/2
            new.append(dict(p,id=p['id']+'/r'+str(i),dofs=[int(d) for a in tri for d in a],xyz=(coords*100).tolist()))
        close(area,np.linalg.norm(np.cross(x[1]-x[0],x[2]-x[0]))/2,'Parent area preservation')
    old_ids={p['id'] for p in walls}
    other=[p for p in parts if p['id'] not in old_ids]
    # Boundary edge identity is unchanged (no new interface nodes).
    new_edges={}
    for p in new:
        ds=np.asarray(p['dofs']).reshape(3,6)
        for i,j in ((0,1),(1,2),(2,0)):
            k=(p['element'],edge(ds[i],ds[j])); new_edges[k]=new_edges.get(k,0)+1
    require(all(v<=2 for v in new_edges.values()),'Child nonmanifold edge')
    require({k for k,v in edges.items() if len(v)==1}=={k for k,v in new_edges.items() if v==1},'Boundary changed')
    require(all(type(d) is int for p in new for d in p['dofs']),'Native integer child DOFs')
    require(m['nodes'][:len(packet['mesh']['nodes'])]==packet['mesh']['nodes'] and
            m['rows'][:len(packet['mesh']['rows'])]==packet['mesh']['rows'], 'Original node or constraint changed')
    return dict(mesh=m,parts=other+new),dict(newNodes=count,wallTriangles=len(new),
                boundaryEdges=sum(len(v)==1 for v in edges.values()))

def browser_parts(packet):
    """Fail locally before Playwright on an invalid or non-JSON mesh payload."""
    n=packet['mesh']['n']
    parts=[p for p in packet['parts'] if p['kind']=='shell']
    require(len({p['id'] for p in parts})==len(parts),'Duplicate shell ID')
    for p in parts:
        d=p['dofs']
        require(len(d)==18 and len(set(d))==18 and
                all(type(i) is int and 1<=i<=n for i in d),'Browser shell DOF schema')
        x=np.asarray(p['xyz'],float)
        require(x.shape==(3,3) and np.isfinite(x).all(),'Browser shell geometry')
    return json.loads(json.dumps(parts,allow_nan=False))

def assemble(r,packet,ops,src):
    m=packet['mesh']; n=m['n']; parts=packet['parts']
    rr=[]; cc=[]; vv=[]
    for p in parts:
        d=np.asarray(p['dofs'])-1
        K=np.asarray(p['Kglobal'] if p['kind']=='frame' else ops[p['id']]['Kglobal'])
        require(K.shape==(len(d),len(d)) and np.isfinite(K).all(),'Refinement stiffness shape')
        close(K,K.T,'Element matrix symmetry',atol=1e-6)
        rr.extend(np.repeat(d,len(d))); cc.extend(np.tile(d,len(d))); vv.extend(K.ravel())
    for s in r['horizontal']:
        i=s['dof']-1; rr.append(i); cc.append(i); vv.append(s.get('kKNperM',s.get('k')))
    K=coo_matrix((vv,(rr,cc)),shape=(n,n)).tocoo()
    K.sum_duplicates()
    upper=[[int(i+1),int(j+1),float(v)] for i,j,v in zip(K.row,K.col,K.data) if i<=j and v!=0.]
    rr=dict(r,n=n,nodes=m['nodes'],rows=m['rows'],upper=upper)
    F={}
    for case in ('G','Q'):
        q=loads(parts,src,case); f=np.zeros(n)
        for p in parts:
            _,w=equivalent(p,q[p['id']]); f[np.asarray(p['dofs'])-1]+=w.ravel()
        F[case]=f
    return remesh.operators(rr),F

def run_case(r,src,packet,ops,system,F,case,levels):
    a=remesh.solve(system,F)
    walls=[]; candidates=[]; q=loads(packet['parts'],src,case)
    for p in packet['parts']:
        if p['kind']!='shell' or r['classes'][p['element']]!='wall': continue
        row=recover(p,ops[p['id']],a['u'][np.asarray(p['dofs'])-1]); row['cls']='wall'
        walls.append(row); candidates.append(field(row,q[p['id']])[0])
    cuts=[]
    for z in levels:
        origin=np.array([0.,0.,z])
        def cut(rows):
            return sum((shell_cut(t,z,origin) for t in rows),np.zeros(6))
        cuts.append(dict(zM=z,raw=cut(walls).tolist(),candidate=cut(candidates).tolist()))
    return a,dict(cuts=cuts,rawEdges=edge_jumps(walls),candidateEdges=edge_jumps(candidates),
                   residual=a['residual'],open=a['open'],active=a['active'])

def main(out):
    reports=[]; engine=ROOT/'v69j-vertical-review/index.html'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(engine.read_text())
        for name in ('W2-equal','W2-centered','W2-offset'):
            obj=json.loads((ROOT/'v68t'/f'raw-{name}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{name}.json').read_text()); r=obj['r']
            base=json.loads(page.evaluate(sv.RUN,[r,obj['raw'],src]))
            refined,stats=refine(base,r['classes'])
            # Fixed physical elevations, deliberately away from original/refined vertices.
            nodes=refined['mesh']['nodes']
            levels=[z for z in (.371,1.137,2.419,3.381,4.137,5.419)
                    if min(abs(n['xyzM'][2]-z) for n in nodes)>1e-7]
            require(len(levels)>=4,'Fixed cut coverage')
            steps=[]
            for packet in (base,refined):
                ops={o['id']:o for o in json.loads(page.evaluate(OP,browser_parts(packet)))}
                system,F=assemble(r,packet,ops,src)
                if packet is base:
                    old=remesh.operators(dict(r,n=base['mesh']['n'],rows=base['mesh']['rows'],upper=base['mesh']['upper']))
                    diff=system[0]-old[0]
                    require(np.max(abs(diff.data),initial=0.)<1e-7*max(1,np.max(abs(old[0].data))),'Baseline assembly')
                    for k in ('G','Q'): close(F[k],base['mesh']['F'][k],'Baseline nodal load',atol=1e-7)
                for k in ('G','Q'):
                    close(load_resultant(packet['mesh']['nodes'],F[k]),
                          load_resultant(base['mesh']['nodes'],base['mesh']['F'][k]),
                          'Load resultant preservation',atol=1e-7)
                cases={}; sols={}
                for case in ('G','Q','G+Q'):
                    f=sum(F[k] for k in case.split('+'))
                    a,result=run_case(r,src,packet,ops,system,f,case,levels)
                    sols[case]=a['u']; cases[case]=result
                    print(name,packet['mesh']['n'],case,'wall edge RMS',
                          result['rawEdges']['rmsJumpKNm'],result['candidateEdges']['rmsJumpKNm'],flush=True)
                steps.append((cases,sols))
            pairs={}
            n=base['mesh']['n']
            for case in steps[0][0]:
                a,b=steps[0][1][case],steps[1][1][case][:n]
                pairs[case]=dict(originalDOFMaxDelta=float(np.max(abs(a-b))),
                    baseline=steps[0][0][case],refined=steps[1][0][case])
            reports.append(dict(model=name,baselineDOFs=n,refinedDOFs=refined['mesh']['n'],stats=stats,cases=pairs))
        browser.close()
    with Path(out).open('x') as f:
        json.dump(dict(scope='INTERIOR_WALL_REFINEMENT_DIAGNOSTIC',designAllowed=False,
                       fullMeshConvergenceVerified=False,engineSHA256=hashlib.sha256(engine.read_bytes()).hexdigest(),
                       models=reports),f,allow_nan=False)
if __name__=='__main__': main(sys.argv[1])
