"""Small independent checks: compression, uplift, interior signed jump, rejection."""
from copy import deepcopy
import numpy as np
from verify import reduced_reference,station_jumps,partition,resultant
from gravity import operators,solve

fixture=dict(n=2,upper=[[1,1,1],[1,2,-1],[2,2,1]],rows=[],
             vertical=[dict(dof=1,k=1),dict(dof=2,k=1)])
system=operators(fixture)
for f,u in [([-1,-1],[-1,-1]),([-3,2],[-1,1]),([2,-3],[1,-1])]:
    np.testing.assert_allclose(reduced_reference(system,np.asarray(f),np.eye(2)),u)
    np.testing.assert_allclose(solve(system,f)['u'],u)
def reject(fn,*args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError('Expected rejection')
def part(id,a,b,i,j):
    return {'id':id,'kind':'frame','element':'b','from':[a,0,0],'to':[b,0,0],
            'lengthM':b-a,'dofs':list(range(i,i+6))+list(range(j,j+6)),
            'axes':np.eye(3).tolist(),'section':{'areaM2':.1}}
p=part('b',0,6,1,7)
l=dict(part('b#1',0,2,1,13),parent='b')
r=dict(part('b#2',2,6,13,7),parent='b')
packet=dict(mesh=dict(children=[dict(parent='b',dofs=l['dofs'],t0=0,t1=1/3),
                               dict(parent='b',dofs=r['dofs'],t0=1/3,t1=1)]),
            parts=[l,r])
g=partition([p],packet)
bad=deepcopy(packet);bad['mesh']['children'][1]['t0']=.4
reject(partition,[p],bad)
bad=deepcopy(packet);bad['parts'][0]['axes'][1][1]=-1
reject(partition,[p],bad)
f=[dict(id='b#1',J=[1,2,3,4,5,6]),dict(id='b#2',I=[1,1,1,1,1,1])]
c=np.r_[np.zeros(12),[0,1,2,3,4,5]]
rows,err=station_jumps(g,f,dict(constraint=c),12,np.ones(18))
assert len(rows)==1 and err==0
reject(station_jumps,g,f,dict(constraint=np.zeros(18)),12,np.ones(18))
nodes=[dict(dofs=list(range(1,7)),xyzM=[2,0,0])]
np.testing.assert_allclose(resultant(nodes,[0,0,-3,0,1,0]),[0,0,-3,0,7,0])
print('Independent reduced contact, interval identity, signed jump and rejection tests passed')
