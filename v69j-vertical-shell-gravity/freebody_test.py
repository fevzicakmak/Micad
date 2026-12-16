"""Known two-node elastic axial case, horizontal cut and rejection."""
import numpy as np
from freebody import audit

nodes=[dict(dofs=list(range(1,7)),xyzM=[0,0,0]),dict(dofs=list(range(7,13)),xyzM=[0,0,2])]
parts=[dict(id='C1',element='C',kind='frame',dofs=list(range(1,13)))]
f=np.zeros(12); f[2]=30; f[8]=-30
F=np.zeros(12); F[8]=-30
R=np.zeros(12); R[2]=30
zero=np.zeros(12)
def run(internal,loads=F):
    return audit(nodes,parts,{'C':'column'},{'C1':internal},loads,R,zero,zero)
a=run(f); c=a['cuts'][0]
np.testing.assert_allclose(c['crossingResisting'],[0,0,-30,0,0,0])
np.testing.assert_allclose(c['externalTotal'],c['crossingResisting'])
assert c['zM']==1 and c['selectedNodes']==1
assert not a['geometricSectionVerified']
def reject(fn):
    try: fn()
    except ValueError: return
    raise AssertionError('Expected failure')
bad=f.copy(); bad[8]-=1
reject(lambda:run(bad))
bad=F.copy(); bad[8]-=1
reject(lambda:run(f,bad))
# Reactions above the cut are counted with their real sign.
C=np.zeros(12); C[8]=5; F2=F-C
b=audit(nodes,parts,{'C':'column'},{'C1':f},F2,R,C,zero,
        [dict(rhs=0,terms=[dict(dof=9,coef=1.)])],[-5.])
np.testing.assert_allclose(b['cuts'][0]['external']['constraints'],[0,0,5,0,0,0])
print('Discrete free body analytic, constraint and negative controls passed')

# Constraint-only transfer between offset reference nodes, no physical element.
nodes2=[dict(dofs=list(range(1,7)),xyzM=[0,0,0]),dict(dofs=list(range(7,13)),xyzM=[0,0,2])]
F=np.zeros(12); F[8]=-30
R=np.zeros(12); R[2]=30
C=np.zeros(12); C[2]=-30; C[8]=30
row=dict(rhs=0,terms=[dict(dof=3,coef=-1.),dict(dof=9,coef=1.)])
c=audit(nodes2,[],{}, {},F,R,C,zero,[row],[-30.])['cuts'][0]
assert c['topology']=='CONSTRAINT_ONLY' and c['geometricElementCount']==0
assert c['crossingConstraintRows']==[0]
np.testing.assert_allclose(c['selectedConstraintByTopology']['crossing'],[0,0,30,0,0,0])
np.testing.assert_allclose(c['crossingResisting'],np.zeros(6))
reject(lambda:audit(nodes2,[],{}, {},F,R,C,zero,[row],[-29.]))
reject(lambda:audit(nodes2,[],{}, {},F,R,C,zero))
# No physical or constraint path is retained as an explicit non-section, not passed as a section.
c=audit(nodes2,[],{}, {},zero,zero,zero,zero)['cuts'][0]
assert c['topology']=='NO_TRANSFER_PATH' and not c['parts']
print('Constraint-only and no-transfer topology controls passed')
