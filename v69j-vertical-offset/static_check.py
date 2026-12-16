"""Signed gravity-load audit on original v68t nodes, global XYZ, kN and kNm.

The v68tc G and Q files are applied nodal vectors, not separate static solutions.
Only the archived G+Q case supplies a matching gravity-only solution. Check its
load vector and recorded reactions. No individual G/Q internal actions, contact
superposition, eccentric earthquake combinations or design approval are inferred.
"""
import json
from pathlib import Path
from collections import defaultdict
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MODELS = ['R1','L1','R5','W2-equal','W2-centered','W2-offset']


def wrench(x, force, couple):
    return np.r_[force, np.cross(x, force) + couple]


def audit(model):
    data = json.loads((ROOT/'v68t'/f'raw-{model}.json').read_text())
    src = json.loads((ROOT/'v68tc'/f'load-{model}.json').read_text())
    r = data['r']
    density = {m['element']:m['gammaKNm3'] for m in src['materials']}
    applied = defaultdict(lambda: np.zeros(6))
    nodal = defaultdict(lambda: np.zeros(6))
    used = set()
    for part in data['raw']:
        key = part['element']
        if part['kind'] == 'frame':
            x, y = np.asarray([part['from'],part['to']])
            center = (x+y)/2
            measure = np.linalg.norm(y-x)
            section = part['section']
            factor = section['widthM']*section['depthM']
            kind = 'line'
        else:
            assert part['kind'] == 'shell'
            x,y,z = np.asarray(part['xyz'])/100
            center = (x+y+z)/3
            measure = np.linalg.norm(np.cross(y-x,z-x))/2
            factor = part['tCm']/100
            kind = 'surface'
        assert measure>0 and factor>0 and density[key]>0
        dead = np.array([0.,0.,-measure*factor*density[key]])
        applied['G',key] += wrench(center, dead, 0.)
        for i,rec in enumerate(src['records']):
            if rec['element'] != key:
                continue
            assert rec['case'] in ('G','Q') and rec['kind']==kind
            q = np.asarray(rec['q'])
            assert q[0]==q[1]==0 and q[2]<=0
            applied[rec['case'],key] += wrench(center, measure*q, 0.)
            used.add(i)
    assert len(used)==len(src['records'])
    indices = np.asarray([n['dofs'] for n in r['nodes']])-1
    np.testing.assert_array_equal(np.sort(indices.ravel()),np.arange(r['n']))
    vectors = {}
    for case in ('G','Q'):
        vectors[case] = np.asarray(src[case])
        assert vectors[case].shape==(r['n'],) and np.isfinite(vectors[case]).all()
        for node, row in zip(r['nodes'],vectors[case][indices]):
            nodal[case,node['element']] += wrench(node['xyzM'],row[:3],row[3:])
    for key in set(nodal)|set(applied):
        np.testing.assert_allclose(nodal[key],applied[key],rtol=1e-10,atol=1e-8,err_msg=str(key))
    totals = {case:sum(v for (c,_),v in nodal.items() if c==case) for case in ('G','Q')}
    assert all(v[2]<0 for v in totals.values())
    gravity, = [x for x in r['solutions'] if x['name']=='G+Q']
    np.testing.assert_allclose(gravity['F'],vectors['G']+vectors['Q'],rtol=1e-10,atol=1e-9)
    def recorded(name):
        return np.r_[gravity[name]['force'],gravity[name]['moment']]
    combined = totals['G']+totals['Q']
    np.testing.assert_allclose(recorded('load'),combined,rtol=1e-10,atol=1e-8)
    balance = combined + recorded('support') + recorded('constraints')
    np.testing.assert_allclose(balance,0,atol=1e-6)
    print(model, 'G', totals['G'].tolist(), 'Q', totals['Q'].tolist(),
          'G+Q balance',float(np.max(np.abs(balance))))


if __name__=='__main__':
    for name in MODELS:
        audit(name)
