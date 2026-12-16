"""Element-local equilibrated membrane candidate, no design or global equilibrium claim.

A CST constant membrane field cannot satisfy div N + b = 0 for nonzero
in-plane distributed load b. Add a symmetric affine particular solution
of zero mean: -(b outer r + r outer b)/3 in two dimensions.
It preserves CST virtual work for affine displacements but does not
enforce interelement traction continuity. Raw resultants remain authoritative
diagnostics and the candidate is never exported to RC design.
"""
import copy
import numpy as np
from shell import arr,require,close,GAUSS
from common import basis,tensor,components
from physical import loads,evaluate,wrench

def correction(b,r):
    return -(np.outer(b,r)+np.outer(r,b))/3

def field(row,q):
    x=arr(row['verticesM'],(3,3)); A=basis(row['axes'])
    q=arr(q,(3,)); b=A[:2]@q
    center=x.mean(axis=0)
    samples=arr([s['values'] for s in row['stations']],(3,8))
    close(samples[:,:3],np.tile(samples[0,:3],(3,1)),'CST constant membrane')
    N=tensor(samples[0,:3])
    def at(p):
        return N+correction(b,A[:2]@(p-center))
    # Constant CST strain implies work depends only on mean membrane stress.
    new=np.array([at(p) for p in GAUSS@x])
    close(new.mean(axis=0),N,'Membrane mean preservation')
    candidate=copy.deepcopy(row)
    for s,m in zip(candidate['stations'],new):
        s['values'][:3]=components(m).tolist()
    # Direct edge integration with outward in-plane normal and moment equilibrium.
    R=np.zeros(6); scale=np.zeros(6)
    for i,j in ((0,1),(1,2),(2,0)):
        d=x[j]-x[i]; length=np.linalg.norm(d)
        require(length>0,'Degenerate edge')
        outward=np.cross(d/length,A[2])
        for xi in (-1/np.sqrt(3),1/np.sqrt(3)):
            p=(x[i]+x[j])/2+xi*d/2
            f=A[:2].T@(at(p)@(A[:2]@outward))
            w=length/2*wrench(p,f,np.zeros(3),center)
            R+=w; scale+=abs(w)
    area=np.linalg.norm(np.cross(x[1]-x[0],x[2]-x[0]))/2
    close(area,row['areaM2'],'Membrane area')
    body=wrench(center,A[:2].T@b*area,np.zeros(3),center)
    err=float(np.max(abs(R+body)/np.maximum(1,scale+abs(body))))
    require(err<1e-8,'Local membrane force/moment equilibrium')
    candidate['membraneRecovery']='AFFINE_PARTICULAR_ZERO_MEAN_NOT_DESIGN'
    return candidate,err

def edge_jumps(rows):
    """Internal shared edges only; element boundaries/interface not certified."""
    edges={}
    for row in rows:
        xyz=arr(row['verticesM'],(3,3)); A=basis(row['axes'])
        nodal=np.linalg.solve(GAUSS,arr([s['values'][:3] for s in row['stations']],(3,3)))
        for i,j in ((0,1),(1,2),(2,0)):
            p,q=xyz[i],xyz[j]; d=q-p; length=np.linalg.norm(d)
            key=tuple(np.round(p,8)); other=tuple(np.round(q,8))
            require(key!=other,'Degenerate edge key')
            outward=np.cross(d/length,A[2])
            def sample(t):
                return A[:2].T@(tensor((1-t)*nodal[i]+t*nodal[j])@(A[:2]@outward))
            a,b=sample((1-1/np.sqrt(3))/2),sample((1+1/np.sqrt(3))/2)
            if key>other: key,other=other,key; a,b=b,a
            edges.setdefault((row['element'],key,other),[]).append((row['id'],length,a,b))
    worst=0.; sum_sq=0.; total_length=0.; count=0
    for k,items in edges.items():
        require(len(items)<=2,'Nonmanifold intra-element edge')
        if len(items)!=2: continue
        (i,l,a,b),(j,m,c,d)=items
        require(i!=j,'Duplicate edge'); close(l,m,'Shared edge length')
        v=a+c; w=b+d
        worst=max(worst,float(np.linalg.norm(v)),float(np.linalg.norm(w)))
        sum_sq+=l/2*(v@v+w@w); total_length+=l; count+=1
    return dict(sharedEdges=count,maxJumpKNm=worst,
                rmsJumpKNm=float(np.sqrt(sum_sq/total_length)) if total_length else None)

def compare(nodes,parts,src,case,frames,shells,body,classes,raw):
    q=loads(parts,src,case)
    candidates=[]; errors=[]
    for row in shells:
        new,e=field(row,q[row['id']]); candidates.append(new); errors.append(e)
    # Run the same cut geometry and independent load ledger without overwriting raw data.
    candidate=evaluate(nodes,parts,src,case,frames,candidates,body,classes)
    require(len(raw['cuts'])==len(candidate['cuts']),'Cut coverage')
    paired=[]
    for a,b in zip(raw['cuts'],candidate['cuts']):
        close(a['zM'],b['zM'],'Cut identity')
        require(a['topology']==b['topology'],'Cut topology changed')
        close(a['physicalUniformLoads'],b['physicalUniformLoads'],'Load invariant')
        close(a['target'],b['target'],'Target invariant')
        paired.append(dict(zM=a['zM'],rawResidual=a['residual'],candidateResidual=b['residual'],
                           rawScaled=a['scaledResidual'],candidateScaled=b['scaledResidual']))
    # Limit edge comparison to wall elements; slab/raft interfaces are separate.
    walls=[r for r in shells if r['cls']=='wall']
    cwalls=[r for r in candidates if r['cls']=='wall']
    return dict(rawMaxScaledResidual=raw['maxScaledResidual'],
                candidateMaxScaledResidual=candidate['maxScaledResidual'],
                localEquilibriumMaxResidual=max(errors),rawWallEdges=edge_jumps(walls),
                candidateWallEdges=edge_jumps(cwalls),cuts=paired,
                physicalEquilibriumVerified=False,designAllowed=False,
                scope='LOCAL_AFFINE_MEMBRANE_CANDIDATE_NOT_GLOBAL_EQUILIBRATED')
