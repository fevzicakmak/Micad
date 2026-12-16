"""Discrete upper node-set equilibrium, not a geometric section stress integral."""
import numpy as np

def require(ok,msg):
    if not ok: raise ValueError(msg)

def resultant(x,w,origin):
    x=np.asarray(x,float); w=np.asarray(w,float); o=np.asarray(origin,float)
    require(x.ndim==2 and x.shape[1]==3 and w.shape==(len(x),6) and o.shape==(3,)
            and np.isfinite(x).all() and np.isfinite(w).all() and np.isfinite(o).all(),'Resultant inputs')
    return np.r_[w[:,:3].sum(axis=0),(w[:,3:]+np.cross(x-o,w[:,:3])).sum(axis=0)]

def check_balance(a,b,scale,msg):
    err=float(np.max(abs(a-b)/np.maximum(1,scale)))
    require(err<1e-7,f'{msg}: {err:.6g}')
    return err

def constraint_ledger(rows,multipliers,n,expected):
    """Recover each signed constraint force -C_i^T lambda_i."""
    require(rows is not None and multipliers is not None,'Constraint provenance required')
    lam=np.asarray(multipliers,float)
    require(lam.shape==(len(rows),) and np.isfinite(lam).all(),'Constraint multipliers')
    result=[]; total=np.zeros(n)
    for i,(row,value) in enumerate(zip(rows,lam)):
        require(row['rhs']==0 and row['terms'],'Homogeneous constraint required')
        coeff={}
        for t in row['terms']:
            d=t['dof']; c=t['coef']
            require(type(d) is int and 1<=d<=n and np.isfinite(c),'Constraint term')
            coeff[d-1]=coeff.get(d-1,0.)+c
        ids=np.array([d for d,c in coeff.items() if c!=0],dtype=int)
        require(len(ids)>0,'Empty constraint row')
        force=-value*np.array([coeff[d] for d in ids])
        total[ids]+=force
        result.append((i,ids,force))
    scale=np.zeros(n)
    for _,ids,force in result: scale[ids]+=abs(force)
    check_balance(total,expected,scale+abs(expected),'Constraint multiplier reconstruction')
    return result

def audit(nodes,parts,classes,internal,F,vertical,constraint,horizontal,rows=None,multipliers=None):
    """For a node set S above a cut, sum elastic nodal resisting forces.

    K_el u on S = F + R_vertical + R_constraint + R_horizontal on S.
    Fully contained elements have zero rigid-body resultant. Crossing elements'
    selected nodal forces form a discrete cut (not physical stress at z).
    F is the assembled consistent nodal load, not exact clipped body load.
    """
    n=len(F)
    require(n>0 and n%6==0,'DOF count')
    idx=np.asarray([p['dofs'] for p in nodes])
    xyz=np.asarray([p['xyzM'] for p in nodes],float)
    require(idx.shape==(len(nodes),6) and np.issubdtype(idx.dtype,np.integer)
            and np.array_equal(np.sort(idx.ravel()),np.arange(1,n+1)),'Node DOF coverage')
    require(xyz.shape==(len(nodes),3) and np.isfinite(xyz).all(),'Node coordinates')
    vectors=[np.asarray(v,float) for v in (F,vertical,constraint,horizontal)]
    require(all(v.shape==(n,) and np.isfinite(v).all() for v in vectors),'Nodal vectors')
    lookup={tuple(d):i for i,d in enumerate(idx)}
    if rows is None and multipliers is None:
        require(not np.any(vectors[2]),'Nonzero constraints require row provenance')
        rows=[]; multipliers=[]
    ledger=constraint_ledger(rows,multipliers,n,vectors[2])
    require(len(internal)==len(parts)==len({p['id'] for p in parts}),'Part coverage')
    items=[]; assembled=np.zeros(n)
    for p in parts:
        d=np.asarray(p['dofs'])
        require(p['kind'] in ('frame','shell') and d.shape==((12,) if p['kind']=='frame' else (18,))
                and np.issubdtype(d.dtype,np.integer) and len(set(d))==len(d),'Part DOFs')
        ii=np.asarray([lookup[tuple(t)] for t in d.reshape(-1,6)])
        f=np.asarray(internal[p['id']],float)
        require(f.shape==d.shape and np.isfinite(f).all(),'Element elastic forces')
        w=f.reshape(-1,6); x=xyz[ii]; o=x[0]
        r=resultant(x,w,o)
        terms=np.c_[w[:,:3],w[:,3:]+np.cross(x-o,w[:,:3])]
        check_balance(r,np.zeros(6),abs(terms).sum(axis=0),'Element rigid resultant '+p['id'])
        assembled[d-1]+=f
        items.append((p,ii,w))
    expected=sum(vectors)
    scale=sum(abs(v) for v in vectors)+abs(assembled)
    nodal_error=check_balance(assembled,expected,scale,'Whole model nodal equilibrium')
    zlevels=sorted(set(np.round(xyz[:,2],9)))
    levels=[(a+b)/2 for a,b in zip(zlevels,zlevels[1:]) if b-a>1e-7]
    require(levels,'No nonempty elevation intervals')
    out=[]
    for z in levels:
        selected=xyz[:,2]>z
        require(np.min(abs(xyz[:,2]-z))>1e-8 and selected.any() and not selected.all(),'Cut level')
        origin=np.array([0.,0.,z]); mask=idx[selected]-1; xs=xyz[selected]
        external=[resultant(xs,v[mask],origin) for v in vectors]
        total=sum(external)
        # Absolute term sums, not cancelled resultants, set the mixed-unit scale.
        terms=[]
        for v in vectors:
            w=v[mask]
            terms.append(abs(np.c_[w[:,:3],w[:,3:]+np.cross(xs-origin,w[:,:3])]).sum(axis=0))
        crossing={}; contained=np.zeros(6); contained_abs=np.zeros(6); cross_abs=np.zeros(6)
        details=[]
        for p,ii,w in items:
            take=selected[ii]
            if not take.any(): continue
            x=xyz[ii][take]; q=w[take]
            rr=resultant(x,q,origin)
            ss=abs(np.c_[q[:,:3],q[:,3:]+np.cross(x-origin,q[:,:3])]).sum(axis=0)
            if take.all():
                contained+=rr; contained_abs+=ss
                continue
            cls=classes[p['element']]
            key=p['kind']+':'+cls
            crossing.setdefault(key,np.zeros(6))
            crossing[key]+=rr; cross_abs+=ss
            details.append(dict(id=p['id'],element=p['element'],kind=p['kind'],cls=cls,
                                selectedNodeDOFs=idx[ii[take]].tolist(),resisting=rr.tolist()))
        selected_dof=np.zeros(n,dtype=bool); selected_dof[mask.ravel()]=True
        cross_rows=[]; grouped={k:np.zeros(n) for k in ('crossing','upperOnly','lowerOnly')}
        for i,ids,force in ledger:
            take=selected_dof[ids]
            kind='upperOnly' if take.all() else 'lowerOnly' if not take.any() else 'crossing'
            grouped[kind][ids]+=force
            if kind=='crossing':
                cross_rows.append(i)
        constraint_parts={k:resultant(xs,v[mask],origin) for k,v in grouped.items()}
        check_balance(sum(constraint_parts.values()),external[2],
                      sum(abs(v) for v in constraint_parts.values())+terms[2],
                      'Constraint group reconstruction')
        topology=('ELEMENT_AND_CONSTRAINT' if cross_rows else 'ELEMENT_ONLY') if details else (
                  'CONSTRAINT_ONLY' if cross_rows else 'NO_TRANSFER_PATH')
        cut=sum(crossing.values(),np.zeros(6))
        denom=sum(terms)+cross_abs+contained_abs
        err=check_balance(cut+contained,total,denom,'Discrete upper-node cut')
        contained_error=check_balance(contained,np.zeros(6),contained_abs,'Contained elements resultant')
        discrete_error=check_balance(cut,total,denom,'Crossing elements vs upper-node loads/reactions')
        # Reference shift for combined force and moment, independent of element classification.
        delta=np.array([.31,-.27,.19])
        shifted=sum(resultant(xs,v[mask],origin+delta) for v in vectors)
        predicted=np.r_[total[:3],total[3:]-np.cross(delta,total[:3])]
        check_balance(shifted,predicted,denom+abs(shifted),'Reference moment shift')
        out.append(dict(zM=float(z),originM=origin.tolist(),selectedNodes=int(selected.sum()),
                        topology=topology,geometricElementCount=len(details),
                        crossingConstraintRows=cross_rows,
                        selectedConstraintByTopology={k:v.tolist() for k,v in constraint_parts.items()},
                        crossingByClass={k:v.tolist() for k,v in crossing.items()},crossingResisting=cut.tolist(),
                        external=dict(zip(('equivalentNodalLoads','verticalContact','constraints','horizontalSprings'),
                                          [r.tolist() for r in external])),
                        externalTotal=total.tolist(),containedResidual=contained.tolist(),
                        equilibriumResidual=err,containedResidualScaled=contained_error,
                        discreteResidual=discrete_error,parts=details,
                        scope='DISCRETE_NODE_SET_NOT_GEOMETRIC_SECTION'))
    return dict(nodalResidual=nodal_error,cuts=out,designAllowed=False,geometricSectionVerified=False)
