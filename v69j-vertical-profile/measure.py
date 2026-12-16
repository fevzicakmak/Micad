"""One Linux process per run, memory measured from /proc after exec."""
from pathlib import Path
import os,sys,time,json
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
os.environ['MKL_NUM_THREADS']='1'
import numpy as np


def memory(key):
    line = next(x for x in Path('/proc/self/status').read_text().splitlines()
                if x.startswith(key+':'))
    return int(line.split()[1])


if __name__=='__main__':
    method,path = sys.argv[1:]
    root = Path(__file__).resolve().parent.parent
    sys.path.insert(0,str(root/'v69j-vertical-sparse'))
    from sparse_bands import assess as sparse
    from bands import assess as dense
    with np.load(path,allow_pickle=False) as data:
        args = [data[k] for k in ('K','M','V','guard','B','f','g','browser')]
    args[6] = float(args[6])
    run = dict(dense=dense,sparse=sparse)[method]
    before = memory('VmRSS')
    start = time.perf_counter()
    result = run(*args)
    elapsed = time.perf_counter()-start
    peak = memory('VmHWM')
    assert not result['designAllowed'] and not result['combinationTransferAllowed']
    assert np.isfinite(result['total']).all() and peak>=before>0 and elapsed>0
    print(json.dumps(dict(beforeKiB=before,peakKiB=peak,seconds=elapsed,tail=result['tail'].tolist())))
