"""Independent CST manufactured wall benchmark. Not a production shell mesh.

Rectangular membrane, nu=0, vertical uniform body load and top traction.
Exact Nyy=-P-b(H-y), ux=0, uy=-(P*y+b*(H*y-y*y/2))/(E*t).
No plate bending, MPC, or soil contact in this manufactured benchmark.
"""
import json,sys
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from shell import GAUSS,close,require
from membrane import field,edge_jumps
from physical import shell_cut
from common import axes_dict

W,H,T,E=2.,4.,.2,30e6
AXES=axes_dict([[1.,0,0],[0,0,1],[0,-1,0]])
LEVELS=(.23*H,.43*H,.81*H)

def exact(y,P,b):
    return -P-b*(H-y)

def solve(n,P,b,diagonal):
    nx=n; ny=2*n
    xy=np.array([(W*i/nx,H*j/ny) for j in range(ny+1) for i in range(nx+1)])
    tris=[]
    for j in range(ny):
        for i in range(nx):
            a=j*(nx+1)+i; c=a+nx+1
            if diagonal=='alternating' and (i+j)%2:
                tris.extend([(a,a+1,c),(a+1,c+1,c)])
            else:
                tris.extend([(a,a+1,c+1),(a,c+1,c)])
    nd=2*len(xy); F=np.zeros(nd); rr=[]; cc=[]; vv=[]; data=[]
    # Independently assemble a two-DOF CST membrane, without MiniCad JS matrices.
    D=E*T*np.diag([1.,1.,.5])
    for tri in tris:
        x=xy[list(tri)]; area=np.linalg.det(np.c_[np.ones(3),x])/2
        require(area>0,'Triangle orientation')
        grad=np.linalg.solve(np.c_[np.ones(3),x],np.eye(3))[1:,:].T
        B=np.zeros((3,6))
        B[0,::2]=grad[:,0]; B[1,1::2]=grad[:,1]
        B[2,::2]=grad[:,1]; B[2,1::2]=grad[:,0]
        ids=np.array([[2*i,2*i+1] for i in tri]).ravel()
        ke=area*(B.T@D@B)
        rr.extend(np.repeat(ids,6)); cc.extend(np.tile(ids,6)); vv.extend(ke.ravel())
        F[ids]+=np.tile([0.,-b*area/3],3)
        data.append((tri,ids,B,area))
    for i in range(nx):
        a=ny*(nx+1)+i
        F[[2*a+1,2*(a+1)+1]]-=P*W/nx/2
    K=coo_matrix((vv,(rr,cc)),shape=(nd,nd)).tocsr()
    fixed=np.arange(2*(nx+1)); free=np.arange(2*(nx+1),nd)
    u=np.zeros(nd); u[free]=spsolve(K[free][:,free],F[free])
    require(np.isfinite(u).all(),'Finite displacement')
    reaction=K@u-F
    require(np.max(abs(reaction[free]))<1e-7*max(1,np.max(abs(F))),'Free DOF equilibrium')
    close(reaction[fixed][1::2].sum(),W*(P+b*H),'Exact base reaction')
    close(reaction[fixed][::2].sum(),0.,'Horizontal reaction')
    y=xy[:,1]; exact_u=-(P*y+b*(H*y-y*y/2))/(E*T)
    disp_error=float(np.max(abs(u[1::2]-exact_u))/max(1e-15,np.max(abs(exact_u))))
    rows=[]; candidates=[]; err=np.zeros(2); denominator=0.
    for k,(tri,ids,B,area) in enumerate(data):
        x=xy[list(tri)]; xyz=np.c_[x[:,0],np.zeros(3),x[:,1]]
        N=D@(B@u[ids]); values=np.r_[N,np.zeros(5)].tolist()
        row=dict(id=str(k),element='manufactured-wall',cls='wall',axes=AXES,
                 verticesM=xyz.tolist(),areaM2=float(area),
                 stations=[dict(at=i+1,xyzM=p.tolist(),values=values.copy())
                           for i,p in enumerate(GAUSS@xyz)])
        candidate,_=field(row,np.array([0.,0.,-b]))
        rows.append(row); candidates.append(candidate)
        expected=np.c_[np.zeros(3),exact((GAUSS@xyz)[:,2],P,b),np.zeros(3)]
        denominator+=area/3*np.sum(expected**2)
        for i,r in enumerate((row,candidate)):
            err[i]+=area/3*np.sum((np.array([s['values'][:3] for s in r['stations']])-expected)**2)
    section=[]
    for z in LEVELS:
        o=np.array([W/2,0.,z]); expected=W*exact(z,P,b)
        raw=sum((shell_cut(r,z,o) for r in rows),np.zeros(6))
        candidate=sum((shell_cut(r,z,o) for r in candidates),np.zeros(6))
        scale=max(1,abs(expected))
        section.append(dict(zM=z,exactFz=float(expected),raw=raw.tolist(),candidate=candidate.tolist(),
                            rawError=float(abs(raw[2]-expected)/scale),
                            candidateError=float(abs(candidate[2]-expected)/scale)))
    return dict(n=n,triangles=len(tris),diagonal=diagonal,P=P,b=b,
                displacementMaxRelativeError=disp_error,
                rawStressL2Relative=float(np.sqrt(err[0]/denominator)),
                candidateStressL2Relative=float(np.sqrt(err[1]/denominator)),
                rawEdges=edge_jumps(rows),candidateEdges=edge_jumps(candidates),
                rawSectionMax=max(s['rawError'] for s in section),
                candidateSectionMax=max(s['candidateError'] for s in section),sections=section,
                designAllowed=False)

def main(path):
    tests=[]
    # Exact constant-strain patch, independent of body-force correction.
    for diagonal in ('fixed','alternating'):
        patch=solve(4,20.,0.,diagonal)
        require(patch['rawStressL2Relative']<1e-8 and patch['rawSectionMax']<1e-8,'Constant traction patch')
        tests.append(patch)
        seq=[solve(n,20.,5.,diagonal) for n in (2,4,8,16)]
        for r in seq:
            print(diagonal,r['n'],r['triangles'],'raw/candidate L2',
                  r['rawStressL2Relative'],r['candidateStressL2Relative'],
                  'raw/candidate cut',r['rawSectionMax'],r['candidateSectionMax'],flush=True)
        for key in ('rawStressL2Relative','candidateStressL2Relative'):
            require(seq[-1][key]<seq[0][key]*.5,'Manufactured stress did not converge: '+key)
        tests.extend(seq)
    with Path(path).open('x') as f:
        json.dump(dict(scope='MANUFACTURED_CST_WALL_ONLY',designAllowed=False,
                       realProjectMeshConvergenceVerified=False,models=tests),f,allow_nan=False)
    print('Independent manufactured wall convergence and patch controls passed')

if __name__=='__main__':
    main(sys.argv[1])
