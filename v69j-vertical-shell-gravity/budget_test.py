import numpy as np
from budget import entry,summarize
from shell import close
p=dict(id='C1',element='C',kind='frame',**{'from':[0,0,0],'to':[0,0,2]})
q=np.array([0.,0.,-10.]); o=np.array([0.,0.,.5])
load=np.array([0.,0.,-15.,0.,0.,0.])
stress=np.array([0.,0.,-20.,0.,0.,0.])
discrete=np.array([0.,0.,-15.,0.,0.,0.])
e=entry(p,q,.5,o,load,stress,discrete)
close(e['loadDelta'],[0,0,-5,0,0,0],'Load clipping delta')
close(e['stressDelta'],[0,0,-5,0,0,0],'Stress delta')
close(e['net'],np.zeros(6),'Cancellation')
b=summarize([e],{'C':'column'},np.zeros(6),np.zeros(6))
assert not b['equilibriumCorrectionApplied']
p=dict(id='T',element='W',kind='shell',xyz=[[0,0,0],[200,0,0],[0,0,200]])
q=np.array([0.,0.,-10.]); o=np.array([0.,0.,1.])
load=np.array([0.,0.,-5.,0.,5/3,0.])
stress=np.array([0.,0.,-7.,0.,3.,0.]); discrete=np.array([0.,0.,-8.,0.,0.,0.])
e=entry(p,q,1,o,load,stress,discrete)
close(e['equivalentLoad'],[0,0,-20/3,0,0,0],'Triangle equivalent load')
b=summarize([e],{'W':'wall'},np.asarray(e['net']),np.zeros(6))
assert b['topContributors']['Fz'][0]['id']=='T'
try:
    summarize([e],{'W':'wall'},np.ones(6)*999,np.zeros(6))
except ValueError:
    pass
else:
    raise AssertionError('Budget mismatch accepted')
print('Physical element residual budget controls passed')
