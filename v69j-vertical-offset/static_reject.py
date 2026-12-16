"""Confirm that sign, moment and reaction mistakes in the archive are detected."""
from unittest.mock import patch,Mock
from contextlib import redirect_stdout
import io,json
from static_check import ROOT,audit

model='R1'
paths=[ROOT/'v68t/raw-R1.json',ROOT/'v68tc/load-R1.json']
original=[p.read_text() for p in paths]
for mistake in ('G','Q','moment','support','source'):
    data,src=map(json.loads,original)
    case=next(x for x in data['r']['solutions'] if x['name']=='G+Q')
    if mistake in ('G','Q'):
        src[mistake]=[-x for x in src[mistake]]
    elif mistake=='moment':
        src['G'][4]+=1
    elif mistake=='support':
        case['support']['force'][2]+=1
    else:
        src['records'][0]['q'][2]=1
    with patch('static_check.json',Mock(loads=Mock(side_effect=[data,src]))),redirect_stdout(io.StringIO()):
        try:
            audit(model)
        except AssertionError:
            continue
    raise AssertionError(mistake)
print('5 corrupted static records rejected')
