"""Independent incidence and G/Q checks on six synthetic 3D reference meshes."""
import json
import math
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MODELS = ['R1', 'L1', 'R5', 'W2-equal', 'W2-centered', 'W2-offset']

RUN = """([r,raw,source])=>{
    const api=verticalIntegration69j, a=api.prepare(r,raw,source), {m}=a;
    const {rows}=api.inventory(r,raw,'1');
    const run=rs=>verticalSubstructure69j.extract(a,rs);
    const natural=run(rows);
    // Explicit topology probes only. These statuses have no regulatory meaning.
    const forced=run(rows.map(x=>({...x,status:'LOCAL_CANDIDATE'})));
    return {
        union:forced.unionMassT, emptyMass:natural.unionMassT,
        natural:natural.systems.map(x=>x.seed),
        expected:rows.filter(x=>x.status==='LOCAL_CANDIDATE').map(x=>x.element),
        systems:forced.systems.map(({seed,elements,parts,nodeIds,massT,springs,interfaces,internalRows})=>
            ({seed,elements,parts,nodeIds,massT,springs,interfaces,internalRows})),
        els:a.els.map(({id,element,dofs})=>({id,element,dofs})),
        nodes:m.nodes, equations:m.rows, G:Array.from(m.F.G), Q:Array.from(m.F.Q)
    };
}"""


def same(actual, expected):
    assert len(actual) == len(expected) and set(actual) == expected


def check(data, r):
    mass = r['mass']
    contacts = next(s['contacts'] for s in r['solutions'] if s['name'] == 'G+Q')
    supports = [s['dof'] for s in r['horizontal'] + contacts]
    if not data['natural']:
        assert data['emptyMass'] == 0
    assert math.isclose(data['union'], mass['totalMassT'], rel_tol=1e-8)
    same(data['natural'], set(data['expected']))
    nodes = data['nodes']
    owner = {d: n['id'] for n in nodes for d in n['dofs']}
    weights = {}
    for n in nodes:
        i = n['dofs'][2] - 1
        weights[n['id']] = -(data['G'][i] + mass['psi'] * data['Q'][i]) / mass['gravity']
    assert math.isclose(math.fsum(weights.values()), mass['totalMassT'], rel_tol=1e-8)
    equations = [{t['dof'] for t in row['terms'] if t['coef'] != 0}
                 for row in data['equations']]
    members = {}
    for part in data['els']:
        members.setdefault(part['element'], set()).update(part['dofs'])
    same([s['seed'] for s in data['systems']], set(members))
    cuts = 0
    for s in data['systems']:
        core = members[s['seed']]
        touched = core.union(*(q for q in equations if core & q))
        elements = {e for e, ds in members.items() if ds & touched}
        same(s['elements'], elements)
        same(s['parts'], {p['id'] for p in data['els'] if p['element'] in elements})
        local = set().union(*(members[e] for e in elements))
        assert sorted(x['dof'] for x in s['springs']) == sorted(d for d in supports if d in local)
        ids = {owner[d] for d in local}
        same(s['nodeIds'], ids)
        assert math.isclose(s['massT'], math.fsum(weights[i] for i in ids),
                            rel_tol=1e-9, abs_tol=1e-10)
        same(s['internalRows'], {i for i, q in enumerate(equations) if q <= local})
        outside = {owner[d] for e, ds in members.items() if e not in elements for d in ds}
        shared = [x['nodeId'] for x in s['interfaces'] if x['kind'] == 'SHARED_NODE']
        same(shared, ids & outside)
        boundary = [x for x in s['interfaces'] if x['kind'] == 'MPC']
        same([x['row'] for x in boundary],
             {i for i, q in enumerate(equations) if q & local and q - local})
        for cut in boundary:
            q = equations[cut['row']]
            same(cut['insideDofs'], q & local)
            same(cut['outsideDofs'], q - local)
        cuts += len(boundary)
    return len(members), cuts


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE / 'index.html').read_text())
        total = 0
        for model in MODELS:
            obj = json.loads((ROOT / 'v68t' / f'raw-{model}.json').read_text())
            src = json.loads((ROOT / 'v68tc' / f'load-{model}.json').read_text())
            data = page.evaluate(RUN, [obj['r'], obj['raw'], src])
            systems, cuts = check(data, obj['r'])
            print(model, 'natural:', len(data['natural']), 'forced:', systems,
                  'MPC cuts:', cuts, flush=True)
            total += cuts
        assert total > 0
        browser.close()


if __name__ == '__main__':
    main()
