"""Run previous isolated-beam suite against the new combined HTML without modifying old results."""
from pathlib import Path
p=Path(__file__).parent
old=p.parent/'v69j-vertical-local/test.py'
source=old.read_text()
a="page.set_content((p/'index.html').read_text())"; b="(p/'summary.json').write_text"
assert source.count(a)==source.count(b)==1
source=source.replace(a,f"page.set_content(Path({str(p/'index.html')!r}).read_text())").replace(b,f"Path({str(p/'previous-local-regression.json')!r}).write_text")
exec(compile(source,str(old),'exec'),{'__file__':str(old),'__name__':'__main__'})
