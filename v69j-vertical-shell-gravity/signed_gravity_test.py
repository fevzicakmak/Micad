import numpy as np
from scipy.sparse import csc_matrix
from signed_gravity import weighted_source,linear_check,remesh

src=dict(G=[-2.,0.],Q=[3.,0.],materials=[dict(element='C',gammaKNm3=25.)],
         records=[dict(case='G',q=[0.,0.,-4.]),dict(case='Q',q=[0.,0.,-3.])])
out=weighted_source(src,2.,-.5)
assert out['materials'][0]['gammaKNm3']==50.
assert out['records'][1]['q']==[0.,0.,1.5]
assert src['materials'][0]['gammaKNm3']==25.
# A restrained second DOF and elastic first DOF with compression-only contact.
system=(csc_matrix(np.eye(2)),csc_matrix([[0.,1.]]),np.array([1.,0.]))
G=np.array([-2.,0.]); Q=np.array([3.,0.])
a=remesh.solve(system,G); b=remesh.solve(system,Q); c=remesh.solve(system,G+Q)
assert (a['active'],b['active'],c['active'])==(1,0,0)
linear,delta=linear_check(system,a,b,c,1.,1.)
assert not linear and delta>.5
# Same active set: exact linear combination, including a zero-weight Q basis.
c=remesh.solve(system,2*G)
linear,delta=linear_check(system,a,b,c,2.,0.)
assert linear and delta<1e-10
try: weighted_source(src,float('nan'),1.)
except ValueError: pass
else: raise AssertionError('Nonfinite factor accepted')
print('Signed load weights, contact-switch and same-mask superposition controls passed')
