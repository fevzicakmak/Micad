"""Export a single previously captured diagnostic without authorizing combinations."""
import argparse,json,gzip
from pathlib import Path
from matching import match

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('packet',type=Path)
    parser.add_argument('model')
    parser.add_argument('expected',help='SHA-256 from a separately retained capture manifest')
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    report=match(json.loads(args.packet.read_text()),args.model,args.expected)
    if report['status']!='MATCHED_DIAGNOSTIC':
        parser.error(report['reason'])
    payload=json.dumps(report,allow_nan=False,separators=(',',':')).encode()
    with args.output.open('xb') as stream:
        stream.write(gzip.compress(payload,mtime=0))
