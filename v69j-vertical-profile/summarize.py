from pathlib import Path
from statistics import median
import json,sys

def summarize(path):
    records = [json.loads(line) for line in Path(path).read_text().splitlines()]
    expected = {'R1','L1','R5','W2-centered','W2-offset','W2-equal'}
    assert len(records)==6 and {r['model'] for r in records}==expected
    print('| Model | SD | Yoğun MiB | Seyrek MiB | Yoğun sn | Seyrek sn |')
    print('|---|---:|---:|---:|---:|---:|')
    for r in records:
        data = r['runs']
        assert set(data)=={'dense','sparse'}
        values = []
        for key,scale in [('peakKiB',1024),('seconds',1)]:
            for method in ('dense','sparse'):
                runs = data[method]
                assert len(runs)==3
                assert all(x['peakKiB']>=x['beforeKiB']>0 and x['seconds']>0 for x in runs)
                values.append(median(x[key] for x in runs)/scale)
        print('|',r['model'],'|',r['n'],'|',' | '.join(f'{x:.3f}' for x in values),'|')

if __name__=='__main__':
    summarize(sys.argv[1])
