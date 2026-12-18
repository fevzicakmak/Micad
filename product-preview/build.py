"""Build a self-contained MiniCad static/modal product preview without altering the legacy engine."""
from pathlib import Path
import hashlib
ROOT=Path(__file__).resolve().parents[1]
HERE=Path(__file__).resolve().parent
def build():
    engine=(ROOT/'v69j-vertical-review/index.html').read_text(encoding='utf-8')
    assert engine==(ROOT/'01_Guncel_Uygulama/index.html').read_text(encoding='utf-8'), 'Current engine changed; re-audit integration'
    i=engine.rfind('</html>')
    assert i>=0
    modules=[(ROOT/'v69j-vertical-shell-gravity'/p).read_text(encoding='utf-8') for p in ('live_gravity.js','active_gravity.js')]
    forms=[(HERE/p).read_text(encoding='utf-8') for p in ('modal_form.js','spectrum_form.js','static_form.js')]
    for s in [*modules,*forms]:
        assert '</script' not in s.lower(), 'Unexpected script terminator'
    # Worker captures its own current script, so both solver files must share one script.
    html=engine[:i]+'<script>'+ '\n'.join(modules)+'\n</script>\n'+''.join('<script>'+form+'\n</script>\n' for form in forms)+engine[i:]
    return html
if __name__=='__main__':
    p=HERE/'index.html'
    p.write_text(build(),encoding='utf-8')
    print(p,hashlib.sha256(p.read_bytes()).hexdigest())
