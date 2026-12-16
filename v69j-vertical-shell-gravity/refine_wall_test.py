"""Regression for node dictionary vs coordinate-array resultant and refinement topology."""
import copy
import numpy as np
from refine_wall import load_resultant,refine
from shell import close

nodes=[dict(id='B',element='W',dofs=list(range(7,13)),xyzM=[2.,0.,1.]),
       dict(id='A',element='W',dofs=list(range(1,7)),xyzM=[0.,0.,0.])]
f=np.zeros(12); f[2]=-5.; f[8]=-3.; f[10]=4.
close(load_resultant(nodes,f),[0,0,-8,0,10,0],'Known global load resultant')
bad=copy.deepcopy(nodes); bad[0]['dofs'][0]=1
try: load_resultant(bad,f)
except ValueError: pass
else: raise AssertionError('Duplicate DOF accepted')

xyz=[[0,0,0],[2,0,0],[2,0,2],[0,0,2]]
nodes=[dict(id=str(i),element='W',xyzM=x,dofs=list(range(6*i+1,6*i+7))) for i,x in enumerate(xyz)]
def part(i,t):
    return dict(id=str(i),element='W',kind='shell',
                xyz=(100*np.asarray([xyz[j] for j in t])).tolist(),
                dofs=[d for j in t for d in nodes[j]['dofs']])
p=dict(mesh=dict(n=24,nodes=nodes,rows=[]),parts=[part(0,[0,1,2]),part(1,[0,2,3])])
original=copy.deepcopy(p)
refined,stats=refine(p,{'W':'wall'})
assert p==original and stats==dict(newNodes=3,wallTriangles=8,boundaryEdges=4)
assert refined['mesh']['n']==42 and len(refined['mesh']['rows'])==3
assert refined['mesh']['nodes'][:4]==nodes
for row in refined['mesh']['rows']:
    assert row['kind']=='refinement-drilling-gauge' and len(row['terms'])==1
print('Refinement load-resultant mapping and preserved-boundary controls passed')
