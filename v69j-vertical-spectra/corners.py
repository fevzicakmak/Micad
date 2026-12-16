"""Check actual application ordinates at breakpoints and interval interiors."""
import json,subprocess
from pathlib import Path
import numpy as np
from spectra import parameters,envelopes

root = Path(__file__).resolve().parent.parent
app = (root/'v69j-vertical-review/index.html').read_text()
start = app.index('const vertical69j=(()=>{')
end = app.index('function panelVertical69j',start)
program = app[start:end]+"""
const cases=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(cases.map(([s,d,t])=>{
 const p=vertical69j.parameters(s,d);
 return [p,t.map(x=>vertical69j.ordinate(p,x))];
})));
"""
cases = []
for s,d in [(1,.4),(1.5,.15),(.5,1.2),(.5,3.),(.3,.03),(1.8,1.62)]:
    a,b,_ = parameters(s,d,1.)
    t = np.unique(np.r_[0,np.geomspace(.00001,3,301),a,b,
                        np.nextafter([a,b],0),np.nextafter([a,b],3)])
    cases.append([s,d,t.tolist()])
data = json.loads(subprocess.check_output(['node','-e',program],input=json.dumps(cases).encode()))
assert len(data)==len(cases)
for (s,d,values),(p,ordinates) in zip(cases,data):
    a,b,cap = parameters(s,d,1.)
    assert (p['TAD'],p['TBD'],p['TLD'],p['damping'])==(a,b,3,.05)
    t = np.asarray(values)
    sa = cap*np.interp(t,[0,a,b],[.4,1,1])*np.minimum(1,b/np.maximum(t,b))
    np.testing.assert_allclose(ordinates,sa,rtol=1e-13)
    for corner in (a,.75,3.):
        ratios,scale,_ = envelopes(3.,corner,1.,sds=s,sd1=d)
        for period,accel in zip(t,ordinates):
            w = 1+(ratios-1)/(1+(period/corner)**2)
            assert np.all(scale*np.sqrt(np.outer(w,w))>=accel-1e-12)
print('Application ordinates checked',sum(len(x[2]) for x in cases))
