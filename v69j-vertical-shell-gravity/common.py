"""Common-axis resultants and shell-only wall cuts. Diagnostic, never RC."""
import json,sys
from pathlib import Path
import numpy as np
from shell import arr,require,close,GAUSS,ORDER,UNITS

def basis(a):
    x=arr([a[k] for k in ('u','v','normal')],(3,3))
    close(x@x.T,np.eye(3),'Orthonormal axes')
    close(np.cross(x[0],x[1]),x[2],'Right-handed axes')
    return x

def axes_dict(a):
    return dict(zip(('u','v','normal'),np.asarray(a).tolist()))

def canonical(a):
    n=basis(a)[2].copy()
    if abs(abs(n[2])-1)<1e-8:
        return np.eye(3)
    if n[np.argmax(abs(n))]<0:
        n=-n
    if abs(n[2])<1e-8:
        v=np.array([0.,0.,1.])
        n[2]=0.; n/=np.linalg.norm(n)
        return np.array([np.cross(v,n),v,n])
    # Inclined surfaces: project a stable global horizontal axis.
    ref=np.eye(3)[np.argmin(abs(n[:2]))]
    u=ref-(ref@n)*n; u/=np.linalg.norm(u)
    return np.array([u,np.cross(n,u),n])

def tensor(x):
    return np.array([[x[0],x[2]],[x[2],x[1]]])

def components(x):
    return np.array([x[0,0],x[1,1],x[0,1]])

def transform(values,a,b):
    x=arr(values,(8,)); A=basis(a); B=basis(b)
    cos=A[2]@B[2]
    require(abs(abs(cos)-1)<1e-7,'Incompatible shell planes')
    sign=1 if cos>0 else -1
    R=B[:2]@A[:2].T
    N=R@tensor(x[:3])@R.T
    M=sign*R@tensor(x[3:6])@R.T
    Q=sign*R@x[6:]
    return np.r_[components(N),components(M),Q]

def traction(values,a,direction):
    """Physical force and couple on positive in-plane cut face.

    beta=(-theta_v,theta_u), so conjugate moment traction is
    (M m)_v*u - (M m)_u*v, i.e. -n cross (M m).
    """
    x=arr(values,(8,)); A=basis(a); d=arr(direction,(3,))
    close(np.linalg.norm(d),1.,'Unit cut direction')
    close(d@A[2],0.,'Cut must lie in plane')
    m=A[:2]@d
    f=A[:2].T@(tensor(x[:3])@m)+A[2]*(x[6:]@m)
    b=A[:2].T@(tensor(x[3:6])@m)
    couple=-np.cross(A[2],b)
    return f,couple

def common(row,target,origin):
    require(row['order']==ORDER and row['units']==UNITS,'Shell component identity')
    A=basis(row['axes']); B=basis(target)
    xyz=arr(row['verticesM'],(3,3))
    require(np.max(abs((xyz-origin)@B[2]))<1e-7,'Surface not coplanar')
    close(np.cross(xyz[1]-xyz[0],xyz[2]-xyz[0])/(2*row['areaM2']),A[2],'Triangle orientation')
    require([s['at'] for s in row['stations']]==[1,2,3],'Gauss station identity')
    close([s['xyzM'] for s in row['stations']],GAUSS@xyz,'Gauss coordinates')
    result=[]
    for s in row['stations']:
        y=transform(s['values'],row['axes'],target)
        close(transform(y,target,row['axes']),s['values'],'Round trip')
        for direction in B[:2]:
            a=traction(s['values'],row['axes'],direction)
            b=traction(y,target,direction)
            close(a,b,'Physical traction invariance')
        result.append(dict(at=s['at'],xyzM=s['xyzM'],values=y.tolist()))
    return dict(id=row['id'],element=row['element'],cls=row['cls'],axes=target,
                sourceNormalSign=1 if A[2]@B[2]>0 else -1,verticesM=xyz.tolist(),stations=result)

def cut(rows,z,origin):
    require(len(rows)>0 and np.isfinite(z),'Empty or invalid cut')
    a=rows[0]['axes']; A=basis(a); o=arr(origin,(3,))
    close(A[1],[0,0,1],'Vertical wall axes')
    close(o[2],z,'Origin elevation')
    F=np.zeros(3); M=np.zeros(3); intervals=[]; contributions=[]
    for t in rows:
        require(t['cls']=='wall' and t['element']==rows[0]['element'],'Wall membership')
        close(basis(t['axes']),A,'Common wall axes')
        xyz=arr(t['verticesM'],(3,3))
        require(np.max(abs((xyz-o)@A[2]))<1e-7,'Wall plane')
        h=xyz[:,2]-z
        require(np.min(abs(h))>1e-8,'Cut passes through a vertex')
        hits=[]
        for i,j in ((0,1),(1,2),(2,0)):
            if h[i]*h[j]<0:
                r=h[i]/(h[i]-h[j]); L=np.zeros(3); L[i]=1-r; L[j]=r
                hits.append((L@xyz,L))
        if not hits:
            continue
        require(len(hits)==2,'Ambiguous cut')
        p0,L0=hits[0]; p1,L1=hits[1]
        length=np.linalg.norm(p1-p0)
        require(length>1e-9,'Zero segment')
        vals=arr([s['values'] for s in t['stations']],(3,8))
        # Gauss values are linear in barycentric coordinates for this formulation.
        nodal=np.linalg.solve(GAUSS,vals)
        f=np.zeros(3); m=np.zeros(3)
        for xi in (-1/np.sqrt(3),1/np.sqrt(3)):
            k=(1+xi)/2; p=(1-k)*p0+k*p1; L=(1-k)*L0+k*L1
            force,couple=traction(L@nodal,a,A[1])
            f+=length/2*force
            m+=length/2*(np.cross(p-o,force)+couple)
        # Independent closed-form integral for linear force and couple.
        f0,c0=traction(L0@nodal,a,A[1]); f1,c1=traction(L1@nodal,a,A[1])
        fm=(f0+f1)/2; pm=(p0+p1)/2
        close(f,length*fm,'Cut force integral')
        close(m,length*(np.cross(pm-o,fm)+np.cross(p1-p0,f1-f0)/12+(c0+c1)/2),
              'Cut moment integral')
        lo,hi=sorted([(p0-o)@A[0],(p1-o)@A[0]])
        intervals.append((float(lo),float(hi)))
        F+=f; M+=m
        contributions.append(dict(id=t['id'],lengthM=float(length),Fglobal=f.tolist(),Mglobal=m.tolist()))
    require(intervals,'Empty wall section')
    intervals.sort()
    require(all(b[0]>=a[1]-1e-7 for a,b in zip(intervals,intervals[1:])),'Overlapping cut segments')
    gaps=[float(b[0]-a[1]) for a,b in zip(intervals,intervals[1:]) if b[0]-a[1]>1e-7]
    return dict(zM=float(z),originM=o.tolist(),axes=rows[0]['axes'],
                lengthM=sum(b-a for a,b in intervals),intervalsM=intervals,gapsM=gaps,
                Fglobal=F.tolist(),Mglobal=M.tolist(),Flocal=(A@F).tolist(),Mlocal=(A@M).tolist(),
                contributions=contributions,scope='SHELL_ONLY_POSITIVE_UP_FACE')

def build(model):
    require(all(model[k] is False for k in ('designAllowed','realDesignAllowed','rcDesignAllowed',
                                           'dynamicDesignAllowed','combinationTransferAllowed')),'Design lock')
    require(set(model['cases'])=={'G','Q','G+Q'},'Gravity case coverage')
    reference={}; plans={}; result={}
    for case in ('G','Q','G+Q'):
        groups={}; seen=set()
        for row in model['cases'][case]['shells']:
            key=row['element']; ident=row['id']
            require(ident not in seen,'Duplicate triangle')
            seen.add(ident)
            xyz=arr(row['verticesM'],(3,3))
            if key not in plans:
                require(case=='G','New surface')
                plans[key]=(axes_dict(canonical(row['axes'])),xyz[0])
            target,origin=plans[key]
            if case=='G':
                reference[ident]=(key,row['cls'],row['dofs'],xyz.copy(),row['axes'])
            else:
                require(ident in reference,'New triangle')
                k,cls,dofs,v,a=reference[ident]
                require((key,row['cls'],row['dofs'])==(k,cls,dofs),'Triangle identity changed')
                close(xyz,v,'Triangle geometry changed')
                close(basis(row['axes']),basis(a),'Source axes changed')
            groups.setdefault(key,[]).append(common(row,target,origin))
        require(seen==set(reference),'Missing triangle')
        sections=[]
        for key,rows in groups.items():
            if rows[0]['cls']!='wall':
                continue
            require(all(t['cls']=='wall' for t in rows),'Mixed element types')
            A=basis(rows[0]['axes']); xyz=np.concatenate([t['verticesM'] for t in rows])
            close(A[1],[0,0,1],'Inclined wall cut not supported')
            zs=sorted(set(np.round(xyz[:,2],9)))
            levels=[(a+b)/2 for a,b in zip(zs,zs[1:]) if b-a>1e-7]
            require(levels,'Wall height')
            # Every nonempty interval is retained; no averaging across heights.
            for z in levels:
                if not any(np.min(np.asarray(t['verticesM'])[:,2])<z<
                           np.max(np.asarray(t['verticesM'])[:,2]) for t in rows):
                    continue
                us=xyz@A[0]; o=A[0]*(min(us)+max(us))/2+A[1]*z+A[2]*(xyz[0]@A[2])
                c=cut(rows,z,o)
                shift=.37*A[0]
                d=cut(rows,z,o+shift)
                close(c['Fglobal'],d['Fglobal'],'Origin force invariance')
                close(d['Mglobal'],np.asarray(c['Mglobal'])-np.cross(shift,c['Fglobal']),'Origin moment transfer')
                sections.append(dict(element=key,**c))
        result[case]=dict(shells=[t for g in groups.values() for t in g],walls=sections)
        print(model['model'],case,len(seen),'common-axis shells',len(sections),'wall sections',flush=True)
    return dict(model=model['model'],cases=result,order=['N11','N22','N12','M11','M22','M12','Q1','Q2'],
                units=UNITS,designAllowed=False,realDesignAllowed=False,rcDesignAllowed=False,
                dynamicDesignAllowed=False,combinationTransferAllowed=False,
                scope='COMMON_AXES_AND_SHELL_ONLY_WALL_CUT_DIAGNOSTIC')

if __name__=='__main__':
    src=json.loads(Path(sys.argv[1]).read_text())
    out=dict(engineSHA256=src['engineSHA256'],models=[build(m) for m in src['models']])
    with Path(sys.argv[2]).open('x') as f:
        json.dump(out,f,allow_nan=False,separators=(',',':'))
