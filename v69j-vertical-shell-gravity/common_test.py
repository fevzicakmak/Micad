"""Analytic traction, normal reversal, linear cut integration, rejection."""
import numpy as np
from common import axes_dict,transform,traction,cut,close
from shell import GAUSS

A=np.eye(3); a=axes_dict(A)
x=np.array([10.,20.,3.,4.,5.,6.,7.,8.])
f,m=traction(x,a,[0,1,0])
close(f,[3,20,8],'Explicit traction')
close(m,[5,-6,0],'Explicit physical couple')
# Independent virtual work on cut from beta=(-theta_v,theta_u).
theta=np.array([.2,.4,.7]); close(m@theta,6*(-theta[1])+5*theta[0],'Rotation work')
for B in (np.array([[0,1,0],[-1,0,0],[0,0,1]]),np.diag([1,-1,-1])):
    b=axes_dict(B); y=transform(x,a,b)
    close(transform(y,b,a),x,'Axis round trip')
    close(traction(y,b,[0,1,0]),(f,m),'Axis physical invariance')
# Vertical 2m wide wall, constant axial stress and varying normal shear.
A=np.array([[1.,0,0],[0,0,1],[0,-1,0]]); a=axes_dict(A)
rows=[]
for i,xyz in enumerate(([[0,0,0],[2,0,0],[2,0,2]],[[0,0,0],[2,0,2],[0,0,2]])):
    xyz=np.array(xyz,float); stations=[]
    for p in GAUSS@xyz:
        v=np.array([0.,-10.,0.,0.,3.,0.,0.,2*p[0]])
        stations.append(dict(values=v.tolist()))
    rows.append(dict(id=str(i),cls='wall',element='W',axes=a,verticesM=xyz.tolist(),stations=stations))
c=cut(rows,1.,[1,0,1])
close(c['lengthM'],2.,'Full width')
close(c['Fglobal'],[0,-4,-20],'Analytic wall force')
# 2*3 bending couple along +X and moment of linearly varying normal force.
close(c['Mglobal'],[6,0,-4/3],'Analytic wall moment')
def reject(fn):
    try: fn()
    except ValueError: return
    raise AssertionError('Expected rejection')
reject(lambda:cut(rows+rows,1.,[1,0,1]))
reject(lambda:cut(rows,0.,[1,0,0]))
reject(lambda:transform(x,axes_dict(np.eye(3)),a))
print('Common axes, signed traction, analytic wall section and negative controls passed')
