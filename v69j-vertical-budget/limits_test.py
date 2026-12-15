"""Exercise worker cleanup with a stalled worker and a delayed valid message."""
from pathlib import Path
import os
import runpy
import shutil
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SETUP = runpy.run_path(str(HERE.parent/'v69j-vertical-worker'/'worker_test.py'))['SETUP']

MOCK = """() => {
  const revoked = window.revoked = [];
  const revoke = URL.revokeObjectURL.bind(URL);
  URL.revokeObjectURL = url => {revoked.push(url); revoke(url)};
  window.Worker = class {
    constructor(url){this.url=url;window.stalled=this;this.terminations=0}
    addEventListener(){}
    postMessage({model,input}){
      const hash=x=>hash65a(center65a.canonical(x));
      const callback=this.onmessage;
      const data={modelHash:hash(model),inputHash:hash(input),summary:'LATE',
                  blob:new Blob(['{}'],{type:'application/json'})};
      this.late=()=>callback({data});
    }
    terminate(){this.terminations++}
  };
}"""


def main():
    html = (HERE/'index.html').read_text()
    assert 'timeMs:180000' in html
    html = html.replace('timeMs:180000','timeMs:8e2   ')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        for scenario in ('mutation', 'detach', 'timeout'):
            page = browser.new_page(viewport={'width':390,'height':844})
            page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
                {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
            page.set_content(html)
            page.evaluate(MOCK)
            page.evaluate(SETUP)
            page.evaluate("""scenario=>{
              const p=panelTest;
              p.start();
              if(!stalled.late)throw Error('Missing worker job');
              if(scenario==='mutation') M.floors[0].e[0].id+='-changed';
              if(scenario==='detach') p.run.closest('section').remove();
            }""", scenario)
            page.wait_for_function('() => stalled.terminations>0', timeout=5000)
            result = page.evaluate("""() => {
              const p=panelTest, message=p.out.textContent;
              M=JSON.parse(p.saved);
              stalled.late();
              return {message,once:stalled.terminations===1,
                revoked:revoked.filter(url=>url===stalled.url).length===1,
                ignored:p.out.textContent===message&&p.load.disabled,
                idle:!p.run.disabled&&p.cancel.disabled};
            }""")
            print(scenario, result, flush=True)
            assert all(result[k] for k in ['once','revoked','ignored','idle'])
            msg = result['message'].lower()
            if scenario == 'mutation':
                assert 'değiş' in msg
            if scenario == 'timeout':
                assert any(x in msg for x in ['süre','zaman'])
            page.close()
        browser.close()


if __name__ == '__main__':
    main()
