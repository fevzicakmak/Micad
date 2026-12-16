"""Run existing browser contact solver and compare with independent Python results."""
import json,os,shutil,sys
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HERE=Path(__file__).resolve().parent

def compare(a,b):
    assert a['contactActiveDofs']==b['contactActiveDofs'] and a['open']==b['open']
    assert not a['designAllowed'] and not a['normativeCombinationVerified']
    np.testing.assert_allclose(a['displacements'],b['displacements'],rtol=1e-6,atol=1e-8)
    np.testing.assert_allclose(a['constraintReactions'],b['constraintReactions'],rtol=1e-6,atol=1e-4)
    for key,fields in [('frames',('I','J')),('shells',('stations',))]:
        m={r['id']:r for r in b[key]}
        assert len(m)==len(a[key]) and set(m)=={r['id'] for r in a[key]}
        for r in a[key]:
            z=m[r['id']]
            for f in fields:
                if f=='stations':
                    assert [s['at'] for s in r[f]]==[s['at'] for s in z[f]]
                    np.testing.assert_allclose([s['values'] for s in r[f]],[s['values'] for s in z[f]],rtol=1e-6,atol=1e-4)
                else:
                    np.testing.assert_allclose(r[f],z[f],rtol=1e-6,atol=1e-4)
    return float(np.max(abs(np.array(a['displacements'])-b['displacements'])))

def main(src,out):
    ref=json.loads(Path(src).read_text()); results=[]
    engine=(ROOT/'v69j-vertical-review/index.html').read_text()
    module=(HERE/'live_gravity.js').read_text()
    # Append a separate script, preserving existing worker source offsets.
    assert engine.endswith('</script></html>\n') or engine.rstrip().endswith('</script></html>')
    index=engine.rfind('</html>')
    html=engine[:index]+'<script>'+module+'\n</script>'+engine[index:]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page()
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(html)
        for m in ref['models']:
            name=m['model']
            obj=json.loads((ROOT/'v68t'/f'raw-{name}.json').read_text())
            src=json.loads((ROOT/'v68tc'/f'load-{name}.json').read_text())
            for b in m['cases']:
                a=page.evaluate("([r,raw,s,g,q])=>liveGravity69j.run(r,raw,s,g,q)",[obj['r'],obj['raw'],src,b['weights']['G'],b['weights']['Q']])
                delta=compare(a,b)
                results.append(dict(model=name,weights=b['weights'],maxDisplacementDelta=delta,assembly=a['assemblyResidual']))
                print(name,b['weights'],'live browser displacement delta',delta,flush=True)
        page.evaluate("()=>liveGravity69j.mount(document.body)")
        p=page.locator('#live-gravity-69j')
        assert p.get_by_role('button',name='Tanı JSON indir').is_disabled()
        p.get_by_label('G katsayısı').fill('0')
        p.get_by_role('button',name='Canlı statik çöz').click()
        assert p.locator('pre').inner_text().startswith('RED:')
        assert p.get_by_role('button',name='Tanı JSON indir').is_disabled()
        browser.close()
    Path(out).write_text(json.dumps(dict(scope='LIVE_REFERENCE_DIAGNOSTIC',designAllowed=False,results=results),allow_nan=False))
    # Separate candidate artifact; do not replace active app.
    (HERE/'live-gravity-candidate.html').write_text(html[:html.rfind('</html>')]+'<script>liveGravity69j.mount(document.body);</script></html>')
if __name__=='__main__': main(*sys.argv[1:])
