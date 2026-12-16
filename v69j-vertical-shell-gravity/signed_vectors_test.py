import copy
import numpy as np
from signed_vectors import build,WEIGHTS,LOCKS,FRAME_ORDER,FRAME_UNITS
from shell import ORDER,UNITS,GAUSS
from common import axes_dict

def model():
    xyz=np.array([[0.,0.,0.],[2.,0.,0.],[0.,2.,0.]])
    m=dict(**{k:False for k in LOCKS},model='T',sourceSHA256=['a'*64,'b'*64],
           normativeCombinationVerified=False,simultaneousDynamicActions=False,combinationRows=[],
           frameOrder=FRAME_ORDER,frameUnits=FRAME_UNITS,shellOrder=ORDER,shellUnits=UNITS,cases=[])
    for i,(g,q) in enumerate(WEIGHTS):
        frame=dict(id='F',parent='F',element='C',cls='column',dofs=list(range(1,13)),axes=np.eye(3).tolist(),
                   fromM=[0,0,0],toM=[2,0,0],I=[-i,0,0,0,10-i*5,0],J=[i,0,0,0,-10+i*5,0])
        shell=dict(id='S',parent='S',element='W',cls='slab',dofs=list(range(1,19)),axes=axes_dict(np.eye(3)),
                   verticesM=xyz.tolist(),areaM2=2.,order=ORDER,units=UNITS,
                   stations=[dict(at=j+1,xyzM=x.tolist(),values=[i]*8) for j,x in enumerate(GAUSS@xyz)])
        m['cases'].append(dict(designAllowed=False,scope='DIAGNOSTIC_DIRECT_SIGNED_GRAVITY_NOT_CODE_COMBINATION',
                               weights=dict(G=g,Q=q),displacements=[0.]*18,verticalReactions=[0.]*18,
                               constraintReactions=[0.]*18,contactActiveDofs=[3],open=0,assemblyResidual=0.,
                               frames=[frame],shells=[shell]))
    return m

m=model(); x=build(m,'c'*64)
assert len(x['stations'])==5 and x['allContactMasksEqual']
r=x['stations'][0]
assert r['componentExtrema'][0]['min']['caseId']=='SG4'
assert r['componentExtrema'][4]['max']['caseId']=='SG1'
assert r['vectors'][3]['values']==[-3.,0.,0.,0.,-5.,0.]
assert r['syntheticEnvelopeVector'] is None and not x['combinationTransferAllowed']
def reject(fn):
    try: fn()
    except ValueError: return
    raise AssertionError('Expected rejection')
for k in LOCKS:
    bad=copy.deepcopy(m); bad[k]=True; reject(lambda:build(bad,'c'*64))
bad=copy.deepcopy(m); bad['cases'][1]['frames'][0]['toM']=[3,0,0]; reject(lambda:build(bad,'c'*64))
bad=copy.deepcopy(m); bad['cases'][1]['shells']=[]; reject(lambda:build(bad,'c'*64))
bad=copy.deepcopy(m); bad['cases'][1]['frames'][0]['I'][0]=float('nan'); reject(lambda:build(bad,'c'*64))
bad=copy.deepcopy(m); bad['cases'][1]['contactActiveDofs']=[]; assert not build(bad,'c'*64)['allContactMasksEqual']
print('Traceable simultaneous vector, extrema provenance and rejection tests passed')
