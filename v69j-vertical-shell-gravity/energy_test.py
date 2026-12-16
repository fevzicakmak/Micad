"""Cancellation regression and negative controls, no browser required."""
import numpy as np
from shell import check_energy

# High stiffness with a rigid translation and a small assembly perturbation.
K=1e9*np.array([[1.,-1.],[-1.,1.]])
x=np.ones(2)
noisy=K.copy()
noisy[0,0]+=np.spacing(K[0,0])
energy,err,budget=check_energy(x,noisy,np.zeros(2),0.)
assert energy==0 and 0<err<=budget
# Nonzero elastic work: x K x = 1000, exact in strain variables.
x=np.array([.001,0.])
energy,err,budget=check_energy(x,K,K@x,1000.)
assert energy==1000. and err<=budget
def reject(*args):
    try:
        check_energy(*args)
    except ValueError:
        return
    raise AssertionError('Expected energy rejection')
reject(np.ones(2),K+np.eye(2),np.zeros(2),0.)
reject(x,K,np.zeros(2),1000.)
reject(x,K,K@x,-1.)
print('Energy cancellation and negative controls passed')
