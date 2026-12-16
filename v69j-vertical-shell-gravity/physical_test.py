import numpy as np
from physical import frame_cut,frame_load,upper_polygon,polygon_area_centroid,shell_cut
from shell import GAUSS,close

# A 2m vertical column under 10 kN/m and 5 kN tip load.
p=dict(**{'from':[0,0,0],'to':[0,0,2]},axes=[[0,0,1],[1,0,0],[0,1,0]])
row=dict(I=[-25,0,0,0,0,0],J=[-5,0,0,0,0,0])
q=np.array([0,0,-10.]); o=np.array([0,0,1.])
close(frame_load(p,q,1,o),[0,0,-10,0,0,0],'Clipped line load')
close(frame_cut(p,row,q,1,o),[0,0,-15,0,0,0],'Axial cut')
# Reversed element direction must preserve physical section force.
p2=dict(**{'from':[0,0,2],'to':[0,0,0]},axes=[[0,0,-1],[1,0,0],[0,-1,0]])
row2=dict(I=[-5,0,0,0,0,0],J=[-25,0,0,0,0,0])
close(frame_cut(p2,row2,q,1,o),[0,0,-15,0,0,0],'Reversed frame')
# Vertical triangle with top half-height clipped to area 0.5 m2.
x=np.array([[0,0,0],[2,0,0],[0,0,2.]])
a,c=polygon_area_centroid(upper_polygon(x,1.))
close(a,.5,'Clipped area'); close(c,[1/3,0,4/3],'Clipped centroid')
axes=dict(u=[1,0,0],v=[0,0,1],normal=[0,-1,0])
row=dict(verticesM=x.tolist(),axes=axes,stations=[dict(values=[0,-10,0,0,3,0,0,0]) for _ in GAUSS])
close(shell_cut(row,1.,o),[0,0,-10,3,5,0],'Shell cut force and moment')
print('Physical clipping, frame orientation and analytic shell cut tests passed')

from physical import evaluate
from freebody import audit
nodes=[dict(dofs=list(range(1,7)),xyzM=[0,0,0]),dict(dofs=list(range(7,13)),xyzM=[0,0,2])]
zero=np.zeros(12)
body=audit(nodes,[],{}, {},zero,zero,zero,zero)
c=evaluate(nodes,[],dict(materials=[],records=[]),'G',[],[],body,{})['cuts'][0]
assert not c['geometricSectionPresent'] and not c['physicalEquilibriumVerified']
assert c['scope']=='NO_GEOMETRIC_SECTION_REACTION_BALANCE_ONLY'
print('Non-geometric section label control passed')
