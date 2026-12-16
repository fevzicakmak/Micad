from pathlib import Path
import json,sys
from offset import match,digest
from numeric import check

ROOT=Path(__file__).resolve().parents[1]


def verify(directory):
    manifest=json.loads((directory/'manifest.json').read_text())
    assert set(manifest)=={'R1','R5','L1','W2-equal','W2-offset','W2-centered'}
    for name,expected in manifest.items():
        packet=json.loads((directory/f'{name}.json').read_text())
        sources=[json.loads((ROOT/path).read_text()) for path in
                 (f'v68t/raw-{name}.json',f'v68tc/load-{name}.json')]
        assert digest(sources)==packet['sourceSHA256']
        inputs=packet['inputs']
        checks=[check(v,k[0],inputs) for k,v in packet['axes'].items()]
        packet['axes']['Y-']['records'].reverse()
        for row in packet['axes']['Z']['records']:
            row['stations'].reverse()
        report=match(packet,name,expected)
        assert report['status']=='MATCHED_DIAGNOSTIC',report.get('reason')
        assert not report['combinationTransferAllowed'] and not report['combinationRows']
        assert not report['designAllowed'] and not report['simultaneousSignedActions']
        rows={tuple(x['key']):x for x in report['stations']}
        assert all(c['stations']==len(rows)==len(report['stations']) for c in checks)
        for axis,v in packet['axes'].items():
            assert report["modes"][axis]==[(m["periodS"],m["lambda"]) for m in v["modal"]]
            if axis!="Z":
                assert report["offsets"][axis]==v["offsets"]
            for rec in v['records']:
                identity=tuple(rec[k] for k in ('id','parent','element','cls','kind'))
                for s in rec['stations']:
                    channel=rows[identity+(s['at'],)]['channels'][axis]
                    assert channel['signedModal']==s['vectors'] and channel['cqc']==s['cqc']
        print(name,len(rows),'matched stations',sum(c['components'] for c in checks),
              'axis components',max(c['maxError'] for c in checks),'max CQC error',flush=True)


if __name__=='__main__':
    verify(Path(sys.argv[1]))
