"""Verify that the extended solver reproduces full-basis cuts at the same indices."""
import json
from pathlib import Path
import numpy as np
p=Path(__file__).resolve().parent
models={r['model']:r for r in json.loads((p/'results.json').read_text())}
logs=(p/'comparison.log').read_text().splitlines()
assert len(models)==len(logs)==6
for line in logs:
    tokens=line.split()
    r=models.pop(tokens[0])
    ends=np.array(r['cuts'])
    error=np.array(r['errors']).max(axis=1)
    assert np.isfinite(error).all() and error[-1]<1e-6
    j=np.where(ends<48)[0][-1]
    assert int(tokens[6])==ends[j]
    observed=float(line.split('expanded max ')[1].split()[0])
    assert abs(observed-error[j])<1e-5,(observed,error[j])
    print(r['model'],ends[j],observed,r['stable1pct'])
