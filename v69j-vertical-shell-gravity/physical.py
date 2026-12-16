"""Geometric upper-region cut diagnostic: uniform loads and recovered stresses.

Positive-up section traction balances external loads on the upper region.
The residual is measured, not assumed small for discrete shell stress fields.
"""
import numpy as np
from shell import arr,require,close,GAUSS
from common import traction
from freebody import resultant
from budget import entry,summarize

def wrench(p,f,m,o):
    return np.r_[f,m+np.cross(p-o,f)]

def upper_polygon(x,z):
    """Clip convex triangle to z > cut. No vertex may lie on the cut."""
    x=arr(x,(3,3)); h=x[:,2]-z
    require(np.min(abs(h))>1e-8,'Cut at shell vertex')
    out=[]
    for i,j in ((0,1),(1,2),(2,0)):
        if h[i]>0: out.append(x[i])
        if h[i]*h[j]<0:
            out.append(x[i]+h[i]/(h[i]-h[j])*(x[j]-x[i]))
    return np.asarray(out)

def polygon_area_centroid(x):
    if len(x)<3: return 0.,np.zeros(3)
    a=0.; c=np.zeros(3)
    for i in range(1,len(x)-1):
        t=x[[0,i,i+1]]
        w=np.linalg.norm(np.cross(t[1]-t[0],t[2]-t[0]))/2
        a+=w; c+=w*t.mean(axis=0)
    require(a>0,'Degenerate clipped polygon')
    return a,c/a

def shell_cut(row,z,o):
    x=arr(row['verticesM'],(3,3)); h=x[:,2]-z
    require(np.min(abs(h))>1e-8,'Cut at shell vertex')
    hits=[]
    for i,j in ((0,1),(1,2),(2,0)):
        if h[i]*h[j]<0:
            r=h[i]/(h[i]-h[j]); L=np.zeros(3); L[i]=1-r; L[j]=r
            hits.append((L@x,L))
    if not hits: return np.zeros(6)
    require(len(hits)==2,'Ambiguous shell cut')
    p0,L0=hits[0]; p1,L1=hits[1]
    n=arr(row['axes']['normal'],(3,))
    d=np.array([0.,0.,1.])-n*n[2]
    require(np.linalg.norm(d)>1e-8,'Horizontal shell cannot cross horizontal cut')
    d/=np.linalg.norm(d)
    length=np.linalg.norm(p1-p0); require(length>1e-9,'Empty segment')
    vals=np.linalg.solve(GAUSS,arr([s['values'] for s in row['stations']],(3,8)))
    r=np.zeros(6)
    for xi in (-1/np.sqrt(3),1/np.sqrt(3)):
        k=(xi+1)/2; p=(1-k)*p0+k*p1
        f,m=traction(((1-k)*L0+k*L1)@vals,row['axes'],d)
        r+=length/2*wrench(p,f,m,o)
    return r

def frame_cut(p,row,q,z,o):
    x=arr([p['from'],p['to']],(2,3)); h=x[:,2]-z
    require(np.min(abs(h))>1e-8,'Cut at frame endpoint')
    if h[0]*h[1]>=0: return np.zeros(6)
    k=h[0]/(h[0]-h[1]); cut=x[0]+k*(x[1]-x[0])
    j=int(h[1]>0); top=x[j]; L=np.linalg.norm(top-cut)
    axes=arr(p['axes'],(3,3))
    # I/J are both signed on +local-x face. Upper-end nodal action is -I or +J.
    end=arr(row['J'] if j else row['I'],(6,))*(1 if j else -1)
    f=axes.T@end[:3]; m=axes.T@end[3:]
    return wrench(top,f,m,o)+wrench((top+cut)/2,q*L,np.zeros(3),o)

def frame_load(p,q,z,o):
    x=arr([p['from'],p['to']],(2,3)); h=x[:,2]-z
    require(np.min(abs(h))>1e-8,'Cut at frame endpoint')
    if np.all(h<0): return np.zeros(6)
    if h[0]*h[1]<0:
        cut=x[0]+h[0]/(h[0]-h[1])*(x[1]-x[0])
        x=np.array([x[int(h[1]>0)],cut])
    return wrench(x.mean(axis=0),q*np.linalg.norm(x[1]-x[0]),np.zeros(3),o)

def loads(parts,src,case):
    require(case in ('G','Q','G+Q'),'Invalid load case')
    tags=case.split('+'); mats={m['element']:m['gammaKNm3'] for m in src['materials']}
    require(len(mats)==len(src['materials']),'Duplicate material')
    result={}; used=set()
    for p in parts:
        key=p['element']; frame=p['kind']=='frame'
        width=p['section']['areaM2'] if frame else p['tCm']/100
        require(mats[key]>0 and width>0,'Material / section')
        q=np.array([0.,0.,-mats[key]*width]) if 'G' in tags else np.zeros(3)
        for i,r in enumerate(src['records']):
            if r['element']!=key: continue
            require(r['kind']==('line' if frame else 'surface') and r['case'] in ('G','Q'),
                    'Unsupported physical load')
            if r['case'] in tags: q+=arr(r['q'],(3,))
            used.add(i)
        result[p['id']]=q
    require(len(used)==len(src['records']),'Unassigned physical load')
    return result

def evaluate(nodes,parts,src,case,frames,shells,body,classes):
    qs=loads(parts,src,case)
    fr={r['id']:r for r in frames}; sh={r['id']:r for r in shells}
    require(len(fr)==len(frames) and len(sh)==len(shells) and
            set(fr)|set(sh)==set(qs) and not set(fr)&set(sh),'Recovered part coverage')
    xyz=np.asarray([p['xyzM'] for p in nodes])
    out=[]
    for c in body['cuts']:
        z=c['zM']; o=np.asarray(c['originM'])
        applied=np.zeros(6); stress=np.zeros(6); by={}; details=[]; crossed=set(); entries=[]
        discrete_by={r['id']:np.asarray(r['resisting']) for r in c['parts']}
        for p in parts:
            key=p['id']; q=qs[key]
            if p['kind']=='frame':
                a=frame_load(p,q,z,o); s=frame_cut(p,fr[key],q,z,o)
            else:
                row=sh[key]; x=np.asarray(row['verticesM'])
                area,centroid=polygon_area_centroid(upper_polygon(x,z))
                a=wrench(centroid,q*area,np.zeros(3),o)
                s=shell_cut(row,z,o)
            entries.append(entry(p,q,z,o,a,s,discrete_by.get(key,np.zeros(6))))
            applied+=a; stress+=s
            typ=p['kind']+':'+classes[p['element']]
            by.setdefault(typ,np.zeros(6)); by[typ]+=s
            coords=np.asarray([p['from'],p['to']] if p['kind']=='frame' else row['verticesM'])
            if np.min(coords[:,2])<z<np.max(coords[:,2]):
                crossed.add(key); details.append(dict(id=key,section=s.tolist()))
        require(crossed=={r['id'] for r in c['parts']},'Physical/discrete crossing identity')
        ext=c['external']
        reactions=sum(np.asarray(ext[k]) for k in ('verticalContact','horizontalSprings','constraints'))
        target=applied+reactions
        residual=stress-target
        discrete=np.asarray(c['crossingResisting'])
        # Isolate load-clipping and stress-recovery effects, do not equate them.
        load_delta=applied-np.asarray(ext['equivalentNodalLoads'])
        stress_delta=stress-discrete
        close(residual,stress_delta-load_delta+discrete-np.asarray(c['externalTotal']),
              'Residual decomposition')
        budget=summarize(entries,classes,residual,discrete-np.asarray(c['externalTotal']))
        close(sum((np.asarray(e['equivalentLoad']) for e in entries),np.zeros(6)),ext['equivalentNodalLoads'],
              'Independent upper equivalent load ledger',rtol=1e-8,atol=1e-7)
        scale=np.maximum(1.,abs(stress)+abs(target))
        error=float(np.max(abs(residual)/scale))
        out.append(dict(zM=z,originM=o.tolist(),physicalUniformLoads=applied.tolist(),
                        selectedNodalReactions=reactions.tolist(),positiveUpSection=stress.tolist(),
                        sectionByClass={k:v.tolist() for k,v in by.items()},parts=details,
                        target=target.tolist(),residual=residual.tolist(),scaledResidual=error,
                        residualBudget=budget,
                        physicalMinusEquivalentLoad=load_delta.tolist(),
                        physicalMinusDiscreteSection=stress_delta.tolist(),
                        topology=c['topology'],geometricSectionPresent=bool(crossed),
                        scope=('GEOMETRIC_STRESS_CUT_WITH_DISCRETE_CONSTRAINT_REACTIONS' if crossed else
                               'NO_GEOMETRIC_SECTION_REACTION_BALANCE_ONLY'),
                        designAllowed=False,physicalEquilibriumVerified=False))
    return dict(cuts=out,maxScaledResidual=max(r['scaledResidual'] for r in out),
                physicalEquilibriumVerified=False,designAllowed=False)
