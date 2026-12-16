"""Independent response-spectrum and signed modal CQC checks for raw browser results."""
import numpy as np


def check(result, axis, inputs):
    assert axis in ('X','Y','Z') and result['axis'] == axis
    p, modes = result['profile'], result['modal']
    sds, sd1 = inputs['SDS'], inputs['SD1']
    assert np.isfinite([sds,sd1]).all() and sds > 0 and 0 < sd1/sds <= 6
    assert p['SDS'] == sds and p['SD1'] == sd1 and modes

    def series(key):
        x = np.asarray([m[key] for m in modes], dtype=float)
        assert x.shape == (len(modes),) and np.isfinite(x).all()
        return x

    t = series('periodS')
    assert np.all(t > 0)
    np.testing.assert_allclose(series('T'),t,rtol=1e-11)
    np.testing.assert_allclose(series('lambda'),(2*np.pi/t)**2,rtol=1e-10)
    tb = sd1/sds
    if axis == 'Z':
        assert np.all(t <= 3.) and p['damping'] == .05
        np.testing.assert_allclose([p['TAD'],p['TBD'],p['TLD']], [tb/15,tb/3,3.])
        elastic = sds*np.interp(t,[0,tb/15,tb/3],[.32,.8,.8])*np.minimum(1,tb/(3*t))
        reduction = np.ones_like(t)
    else:
        importance = {'BKS1':1.5,'BKS2':1.2,'BKS3':1.}[inputs['BKS']]
        system = inputs['system'+axis]
        r,d = {'A11':(8.,3.), 'A15':(7.,2.5)}[system]
        assert p['BKS'] == inputs['BKS'] and p[axis]['system'] == system
        np.testing.assert_allclose([p['TA'],p['TB'],p['TL'],p['I'],p[axis]['R'],p[axis]['D']],
                                   [tb/5,tb,6.,importance,r,d])
        elastic = sds*np.interp(t,[0,tb/5,tb],[.4,1.,1.])*np.minimum(1,tb/t)*np.minimum(1,6/t)
        reduction = np.interp(t,[0,tb],[d,r/importance])
        np.testing.assert_allclose(series('Sae'),elastic,rtol=1e-10)
    np.testing.assert_allclose(series('Ra'),reduction,rtol=1e-10)
    np.testing.assert_allclose(series('SaR'),elastic/reduction,rtol=1e-10)

    # Equal-damping CQC in half-log period ratios. Preserve modal signs.
    h = .5*np.subtract.outer(np.log(t),np.log(t))
    rho = 1/(np.cosh(h)*(1+(np.sinh(h)/.05)**2))
    if 'correlation' in result:
        np.testing.assert_allclose(result['correlation'],rho,rtol=1e-10,atol=1e-13)
    components = stations = 0
    worst = 0.
    for record in result['records']:
        width = {'frame':6,'shell':8}[record['kind']]
        assert len(record['stations']) == (2 if width == 6 else 3)
        for station in record['stations']:
            a = np.asarray(station['vectors'],dtype=float)
            observed = np.asarray(station['cqc'],dtype=float)
            assert a.shape == (len(t),width) and observed.shape == (width,)
            assert np.isfinite(a).all() and np.isfinite(observed).all() and np.all(observed>=0)
            variance = np.sum(a*(rho @ a),axis=0)
            assert np.all(variance >= -1e-10*np.maximum(1,np.sum(a*a,axis=0)))
            predicted = np.sqrt(np.maximum(0,variance))
            np.testing.assert_allclose(observed,predicted,rtol=1e-7,atol=1e-9,
                                       err_msg=f"{axis} {record['id']} {station['at']}")
            worst = max(worst,float(np.max(np.abs(observed-predicted))))
            components += width
            stations += 1
    assert stations
    return dict(stations=stations,components=components,maxError=worst)
