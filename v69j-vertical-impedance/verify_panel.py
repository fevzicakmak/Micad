from pathlib import Path
import json
for name in ('R1','L1','R5','Long'):
    result=json.loads(Path(__file__).with_name(f'active-{name}.json').read_text())
    data=result['impedance']
    assert result['locked'] and result['panelInvalidation'] and result['unchanged']
    assert not data['skipped']
    assert len(data['systems'])==result['systems']==(2 if name=='Long' else 0)
    for item in data['systems']:
        assert [x['hz'] for x in item['cases']]==[0,0.5]
        for case in item['cases']:
            assert case['status']=='CONDENSED' and case['exteriorCount']>0 and case['residual']<1e-6
print('4 panel checks passed')
