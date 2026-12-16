"""Signed CST/DKMT shell resultants; local axes only; not RC design."""
import numpy as np

ORDER=['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy']
UNITS=['kN/m']*3+['kNm/m']*3+['kN/m']*2
GAUSS=np.array([[2/3,1/6,1/6],[1/6,2/3,1/6],[1/6,1/6,2/3]])

def require(ok,msg):
    if not ok:
        raise ValueError(msg)

def arr(x,shape):
    a=np.asarray(x,float)
    require(a.shape==shape and np.isfinite(a).all(),'Invalid operator or vector')
    return a

def close(a,b,msg,rtol=1e-8,atol=1e-8):
    require(np.allclose(a,b,rtol=rtol,atol=atol),msg)

def operators(part,op):
    xyz=arr(part['xyz'],(3,3))/100
    d,e=xyz[1:]-xyz[0]
    area=np.linalg.norm(np.cross(d,e))/2
    require(area>0 and np.linalg.norm(d)>0,'Degenerate triangle')
    u=d/np.linalg.norm(d); normal=np.cross(d,e)/(2*area); v=np.cross(normal,u)
    axes=np.array([u,v,normal])
    close(axes,arr([op['axes'][k] for k in ('u','v','normal')],(3,3)),'Local axes')
    close(area,op['area'],'Area')
    t=part['tCm']/100; E=part['E']*1000; nu=part['nu']
    eff=arr(part['effective'],(4,))
    require(t>0 and E>0 and -1<nu<.5 and np.all((eff>0)&(eff<=1)),'Material')
    close(t,op['thickness'],'Thickness')
    # Independently derive gradients from the affine nodal interpolation.
    xy=(xyz-xyz[0])@axes[:2].T
    grad=np.linalg.inv(np.c_[np.ones(3),xy])[1:,:].T
    B=np.zeros((3,6))
    B[0,::2]=grad[:,0]; B[1,1::2]=grad[:,1]
    B[2,::2]=grad[:,1]; B[2,1::2]=grad[:,0]
    D=E/(1-nu**2)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
    Dm=D*np.array([eff[0],eff[0],eff[1]])[:,None]
    Db=D*t**3/12*eff[2]; S=5/6*E/(2*(1+nu))*t*eff[3]
    close(B,arr(op['B'],(3,6)),'CST gradient')
    close(Dm,arr(op['D'],(3,3)),'Membrane material')
    close(Db,arr(op['bendingD'],(3,3)),'Bending material')
    close(S,op['shearS'],'Shear material')
    # Existing DKMT strain-displacement operators, not a second DKMT formulation.
    C=arr(op['curvatureB'],(3,3,9)); Q=arr(op['shearB'],(3,2,9))
    A=np.zeros((6,18)); P=np.zeros((9,18))
    for i in range(3):
        A[2*i:2*i+2,6*i:6*i+3]=axes[:2]
        P[3*i,6*i:6*i+3]=normal
        P[3*i+1,6*i+3:6*i+6]=-v
        P[3*i+2,6*i+3:6*i+6]=u
    L=B@A; H=C@P; J=Q@P
    K=area*t*L.T@Dm@L
    for h,j in zip(H,J):
        K+=area/3*(h.T@Db@h+S*j.T@j)
    K0=arr(op['Kglobal'],(18,18))
    require(np.max(abs(K-K0))<=1e-8*max(1,np.max(abs(K0))),'Shell stiffness / virtual work mismatch')
    return dict(xyz=xyz,axes=axes,area=area,t=t,L=L,H=H,J=J,Dm=Dm,Db=Db,S=S,K=K0)

def check_energy(x,K,f,strain_work):
    """Check work against a scale-aware floating-point cancellation allowance.

    This is an engineering diagnostic, not a rigorous interval error bound.
    The independent rigid-motion resultant checks retain their original tolerance.
    """
    require(np.isfinite(strain_work) and strain_work>=-1e-12,'Negative strain work')
    w=float(x@f); kw=float(x@(K@x))
    eps=np.finfo(float).eps
    # Absolute sum of terms in the quadratic form, before cancellation.
    scale=float(abs(x)@abs(K)@abs(x))
    require(np.isfinite([w,kw,scale]).all(),'Nonfinite energy')
    kbudget=1e-8+1e-7*abs(strain_work)+128*eps*scale
    fbudget=1e-8+1e-7*abs(strain_work)+128*eps*float(abs(x)@abs(f))
    require(abs(w-strain_work)<=fbudget,'Constitutive / nodal work')
    error=abs(kw-strain_work)
    require(error<=kbudget,
            f'Shell energy: matrix={kw:.12g}, strain={strain_work:.12g}, error={error:.3g}, budget={kbudget:.3g}')
    return strain_work,error,kbudget

def recover(part,op,u):
    a=operators(part,op); x=arr(u,(18,))
    N=a['t']*a['Dm']@(a['L']@x)
    M=np.array([a['Db']@(h@x) for h in a['H']])
    Q=np.array([a['S']*(j@x) for j in a['J']])
    f=a['area']*(a['L'].T@N+sum(h.T@m+j.T@q for h,m,j,q in zip(a['H'],M,a['J'],Q))/3)
    kx=a['K']@x
    scale=max(1,np.max(abs(kx)),np.max(abs(f)))
    err=float(np.max(abs(f-kx))/scale)
    require(err<1e-7,'Internal nodal virtual work')
    # Evaluate strain work in the non-cancelling constitutive variables.
    strain_work=float(a['area']*((a['L']@x)@N+
        sum((h@x)@m+(j@x)@q for h,m,j,q in zip(a['H'],M,a['J'],Q))/3))
    energy,energy_error,energy_budget=check_energy(x,a['K'],f,strain_work)
    # No nodal applied load is subtracted from section stress resultants.
    return dict(id=part['id'],parent=part.get('parent',part['id']),element=part['element'],
                dofs=part['dofs'],axes=op['axes'],order=ORDER,units=UNITS,
                verticesM=a['xyz'].tolist(),areaM2=float(a['area']),
                stations=[dict(at=i+1,xyzM=(g@a['xyz']).tolist(),
                    values=np.r_[N,M[i],Q[i]].tolist()) for i,g in enumerate(GAUSS)],
                internalNodal=f.tolist(),energy=energy,energyError=energy_error,
                energyBudget=energy_budget,virtualWorkResidual=err)

def patch(part,op):
    a=operators(part,op); xyz=a['xyz']; axes=a['axes']
    # Rigid body translation and rotation; check resultants, not merely energy.
    for rotation in np.eye(3):
        x=np.c_[np.cross(rotation,xyz-xyz[0]),np.tile(rotation,(3,1))].ravel()
        row=recover(part,op,x)
        require(max(abs(v) for s in row['stations'] for v in s['values'])<1e-6,'Rigid rotation')
    for shift in np.eye(3):
        x=np.c_[np.tile(shift,(3,1)),np.zeros((3,3))].ravel()
        row=recover(part,op,x)
        require(max(abs(v) for s in row['stations'] for v in s['values'])<1e-6,'Rigid translation')
    # Constant affine in-plane strain, independently prescribed.
    eps=np.array([.00013,-.00007,.00009])
    xy=(xyz-xyz[0])@axes[:2].T
    uv=xy@np.array([[eps[0],eps[2]/2],[eps[2]/2,eps[1]]])
    x=np.c_[uv@axes[:2],np.zeros((3,3))].ravel()
    row=recover(part,op,x)
    expected=a['t']*a['Dm']@eps
    for s in row['stations']:
        close(s['values'][:3],expected,'Affine membrane patch')
        close(s['values'][3:],np.zeros(5),'Membrane / plate separation',atol=1e-7)
