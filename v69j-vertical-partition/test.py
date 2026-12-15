"""Reference integration on unsplit physical members, independent of nodal loads."""
import math
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MODELS = ['R1', 'L1', 'R5', 'W2-equal', 'W2-centered', 'W2-offset']
RUN = """([r,raw,src])=>{
    const api=verticalIntegration69j, a=api.prepare(r,raw,src);
    const rows=api.inventory(r,raw,'1').rows;
    const target=rows.filter(x=>x.cls==='beam').at(-1);
    if(!target) throw Error('Missing beam');
    target.status='LOCAL_CANDIDATE';
    const sub=verticalSubstructure69j.extract(a,rows);
    const sys=sub.systems.find(s=>s.seed===target.element);
    const result=verticalPartition69j.run(a,src,sub);
    if(result.designAllowed!==false) throw Error('Design lock');
    return JSON.stringify({local:sys.elements, parts:a.els.map(e=>e.element),
        ledger:result.systems.find(s=>s.seed===target.element)});
}"""


def integrate(raw, src, elements):
    density = {x['element']: x['gammaKNm3'] for x in src['materials']}
    G, Q = [], []
    for part in raw:
        key = part['element']
        if key not in elements:
            continue
        if part['kind'] == 'frame':
            measure = math.dist(part['from'], part['to'])
            volume = measure * part['section']['widthM'] * part['section']['depthM']
            kind = 'line'
        else:
            x, y, z = part['xyz']
            a, b, c = math.dist(x,y), math.dist(y,z), math.dist(z,x)
            p = (a+b+c)/2
            measure = math.sqrt(p*(p-a)*(p-b)*(p-c))/10000
            volume = measure * part['tCm']/100
            kind = 'surface'
        G.append(density[key] * volume)
        for load in src['records']:
            if load['element'] == key:
                assert load['kind'] == kind and load['mass'] is True
                {'G':G,'Q':Q}[load['case']].append(-load['q'][2]*measure)
    return math.fsum(G), math.fsum(Q)


def check(obj, src, local, parts, ledger):
    mass = obj['r']['mass']
    for side, keys in [('local', set(local)), ('external', set(parts)-set(local))]:
        G, Q = integrate(obj['raw'], src, keys)
        weight = (G + mass['psi']*Q)/mass['gravity']
        actual = ledger[side]
        assert actual['parts'] == sum(k in keys for k in parts)
        for field, ref in [('GkN', G), ('QkN', Q), ('massT', weight)]:
            assert math.isclose(actual[field], ref, rel_tol=1e-9, abs_tol=1e-9), (field, actual[field], ref)
        print(obj['r']['id'], side, G, Q, weight, flush=True)


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE / 'index.html').read_text())
        for model in MODELS:
            obj = json.loads((ROOT / 'v68t' / f'raw-{model}.json').read_text())
            src = json.loads((ROOT / 'v68tc' / f'load-{model}.json').read_text())
            check(obj, src, **json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src])))
            if model == 'R1':
                # Exchange 1 kN/m³ of beam self weight for an equivalent G line load.
                beam = next(x for x in obj['raw'] if obj['r']['classes'][x['element']] == 'beam')
                key = beam['element']
                material = next(x for x in src['materials'] if x['element'] == key)
                material['gammaKNm3'] -= 1
                src['records'].append(dict(element=key, case='G', kind='line', mass=True,
                                           source='Synthetic G split', q=[0,0,-beam['section']['areaM2']]))
                check(obj, src, **json.loads(page.evaluate(RUN, [obj['r'], obj['raw'], src])))
        browser.close()


if __name__ == '__main__':
    main()
