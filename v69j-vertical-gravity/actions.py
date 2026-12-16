"""Linear section actions [N,Vy,Vz,T,My,Mz], kN and kNm, original mesh.

The displacement solution for the specified case must be provided independently.
Member equilibrium does not verify soil contact, MPC reactions or global adequacy.
"""
import json
from pathlib import Path
import numpy as np


def require(ok, message):
    if not ok:
        raise ValueError(message)


def close(x, y, name):
    if not np.allclose(x, y, rtol=1e-9, atol=1e-8):
        raise ValueError(name)


def recover(obj, src, case, u):
    require(case in ('G','Q','G+Q'), 'Unknown case')
    n = obj['r']['n']
    u = np.asarray(u, dtype=float)
    require(u.shape==(n,) and np.isfinite(u).all(), 'Displacements')
    materials = {m['element']:m['gammaKNm3'] for m in src['materials']}
    require(len(materials)==len(src['materials']), 'Duplicate material')
    joints = {tuple(p['dofs']):p['xyzM'] for p in obj['r']['nodes']}
    ledger = {key:np.zeros(n) for key in ('G','Q')}
    used, ids, result = set(),set(),[]
    for e in obj['raw']:
        key = e['element']
        require(e['id'] not in ids and e['kind'] in ('frame','shell'), 'Part identity')
        ids.add(e['id'])
        frame = e['kind']=='frame'
        idx = np.asarray(e['dofs'])
        require(idx.shape==((12,) if frame else (18,)) and np.issubdtype(idx.dtype,np.integer)
                and np.all((idx>=1)&(idx<=n)) and len(set(idx))==len(idx), 'DOFs')
        coords = np.array([joints[tuple(j)] for j in idx.reshape(-1,6)])
        idx = idx-1
        width = e['section']['areaM2'] if frame else e['tCm']/100
        require(materials[key]>0 and width>0, 'Self weight')
        line = {'G':np.array([0.,0.,-materials[key]*width]),'Q':np.zeros(3)}
        for i,rec in enumerate(src['records']):
            if rec['element']!=key:
                continue
            require(rec['kind']==('line' if frame else 'surface') and rec['case'] in ledger,
                    'Only uniform line and surface loads supported')
            q = np.asarray(rec['q'])
            require(q.shape==(3,) and np.isfinite(q).all(), 'Load vector')
            line[rec['case']] += q
            used.add(i)
        if not frame:
            x,y,z = np.asarray(e['xyz'])/100
            close(coords,[x,y,z],'Shell coordinates')
            area = np.linalg.norm(np.cross(y-x,z-x))/2
            require(area>0,'Shell area')
            for tag,q in line.items():
                ledger[tag][idx] += np.tile(np.r_[q*area/3,np.zeros(3)],3)
            continue
        close(coords,[e['from'],e['to']],'Frame coordinates')
        delta = coords[1]-coords[0]
        L = np.linalg.norm(delta)
        require(L>1e-8,'Frame length')
        close(L,e['lengthM'],'Length mismatch')
        axes = np.asarray(e['axes'])
        close(axes@axes.T,np.eye(3),'Axes')
        close(np.linalg.det(axes),1.,'Handedness')
        close(axes[0],delta/L,'Member axis')
        T = np.kron(np.eye(4),axes)
        fixed = np.zeros(12)
        applied = np.zeros(3)
        for tag,q in line.items():
            force = L*q/2
            moment = L*np.cross(delta,q)/12
            equivalent = np.r_[force,moment,force,-moment]
            ledger[tag][idx] += equivalent
            if tag in case.split('+'):
                fixed -= equivalent
                applied += q
        global_end = np.asarray(e['Kglobal']) @ u[idx] + fixed
        local_end = np.asarray(e['Klocal']) @ (T@u[idx]) + T@fixed
        close(T@global_end,local_end,'Local/global mismatch')
        fi,mi,fj,mj = global_end.reshape(4,3)
        close(fi+fj+applied*L,0.,'Member force balance')
        close(mi+mj+np.cross(delta,fj+applied*L/2),0.,'Member moment balance')
        result.append(dict(id=e['id'],element=key,I=(-local_end[:6]).tolist(),
                           J=local_end[6:].tolist()))
    require(len(used)==len(src['records']),'Unassigned load')
    for tag,v in ledger.items():
        require(np.asarray(src[tag]).shape==(n,), 'Load vector length')
        close(v,src[tag],tag+' load ledger')
    return result


if __name__=='__main__':
    root = Path(__file__).resolve().parents[1]
    for name in ['R1','L1','R5','W2-equal','W2-centered','W2-offset']:
        obj = json.loads((root/'v68t'/f'raw-{name}.json').read_text())
        src = json.loads((root/'v68tc'/f'load-{name}.json').read_text())
        sol, = [s for s in obj['r']['solutions'] if s['name']=='G+Q']
        close(sol['F'],np.add(src['G'],src['Q']),'Archived case')
        rows = recover(obj,src,'G+Q',sol['displacements'])
        print(name,len(rows),'frames',2*len(rows),'ends')
