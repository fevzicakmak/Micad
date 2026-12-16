import numpy as np
from membrane import field,edge_jumps,correction
from shell import GAUSS,close
from common import axes_dict
from physical import shell_cut

# 2x2 right triangle in vertical plane; N22=-10, uniform downward body load.
xyz=np.array([[0.,0,0],[2,0,0],[0,0,2]])
A=np.array([[1.,0,0],[0,0,1],[0,-1,0]])
a=axes_dict(A)
def row(x,i):
    return dict(id=i,element='W',cls='wall',axes=a,verticesM=x.tolist(),areaM2=2.,
                stations=[dict(values=[0.,-10.,0.,0.,0.,0.,0.,0.]) for _ in GAUSS])
r=row(xyz,'T1'); q=np.array([0.,0.,-6.])
c,e=field(r,q)
assert e<1e-10
close(np.mean([s['values'][:3] for s in c['stations']],axis=0),[0,-10,0],'CST mean')
# At z=1, cut runs x=0..1; local N22=-10+4*(1-2/3)=-26/3.
o=np.array([0.,0.,1.])
close(shell_cut(c,1.,o)[2],-26/3,'Analytic affine section')
assert r['stations'][0]['values'][1]==-10.
zero,_=field(r,np.zeros(3))
close([s['values'] for s in zero['stations']],[s['values'] for s in r['stations']],'Zero-load identity')
# Two consistently oriented triangles share a diagonal.
r2=row(np.array([[2.,0,0],[2,0,2],[0,0,2]]),'T2')
j=edge_jumps([r,r2]); assert j['sharedEdges']==1
close(j['maxJumpKNm'],0.,'Continuous constant stress')
c2,_=field(r2,q)
assert edge_jumps([c,c2])['maxJumpKNm']>0
# Divergence of the particular affine tensor is -b (independent finite difference).
b=np.array([2.,-6.]); x=np.array([.17,.29]); eps=1e-5
div=np.zeros(2)
for j in range(2):
    d=np.eye(2)[j]*eps
    div+=(correction(b,x+d)[:,j]-correction(b,x-d)[:,j])/(2*eps)
close(div,-b,'Analytic divergence')
print('Affine membrane local equilibrium, mean, cut and edge jump controls passed')
