import numpy as np
from actions import recover
from gravity import operators,solve


def reject(fn,*args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError('Expected rejection')


# Two nodes coupled by a unit spring, two compression-only unit supports.
fixture=dict(n=2,upper=[[1,1,1],[1,2,-1],[2,2,1]],rows=[],
             vertical=[dict(dof=1,k=1),dict(dof=2,k=1)])
system=operators(fixture)
for load,u in [([-1,-1],[-1,-1]),([-3,2],[-1,1]),([2,-3],[1,-1])]:
    a=solve(system,load)
    np.testing.assert_allclose(a['u'],u)
    np.testing.assert_allclose(a['reaction'],np.maximum(0,-np.array(u)))
reject(solve,system,[1,1])
reject(solve,system,[0,np.nan])
reject(operators,dict(fixture,vertical=fixture['vertical']*2))

# Horizontal fixed-fixed beam, 6 m, uniform 2 kN/m gravity.
nodes=[dict(dofs=list(range(1,7)),xyzM=[0,0,0]),dict(dofs=list(range(7,13)),xyzM=[6,0,0])]
frame=dict(kind='frame',element='b',id='b',dofs=list(range(1,13)),section=dict(areaM2=.1),
           to=[6,0,0],lengthM=6,axes=np.eye(3),Klocal=np.eye(12),Kglobal=np.eye(12))
frame['from']=[0,0,0]
obj=dict(r=dict(n=12,nodes=nodes),raw=[frame])
src=dict(materials=[dict(element='b',gammaKNm3=20)],records=[],
         G=[0,0,-6,0,6,0,0,0,-6,0,-6,0],Q=[0]*12)
beam,=recover(obj,src,'G',np.zeros(12))
np.testing.assert_allclose(beam['I'],[0,0,-6,0,6,0])
np.testing.assert_allclose(beam['J'],[0,0,6,0,6,0])
reject(recover,obj,dict(src,G=[0]*12),'G',np.zeros(12))
reject(recover,obj,src,'S',np.zeros(12))
print('Analytical compression, uplift, fixed beam and rejection checks passed')
