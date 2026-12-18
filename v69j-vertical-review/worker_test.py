"""Real Chromium worker and mobile panel integration. No substitute solver."""
import os
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent

SETUP = """() => {
  M=validateProject(reference68a.project('R1'));
  fi=0;
  const t=verticalIntegration69j.template();
  t.static=reference68a.inputs();
  t.classes={};
  for(const e of t.static.elements){
    const key=e.key.split(':').slice(2).join(':');
    const el=M.floors.flatMap(f=>f.e).find(v=>v.id===key);
    if(!el)throw Error('fixture '+key);
    t.classes[e.key]=({Kolon:'column',Kiriş:'beam',Döşeme:'slab',Perde:'wall',Temel:'raft'})[el.type];
  }
  Object.assign(t,{confirm:true,source:'Synthetic worker regression',dts:'1',SDS:1,SD1:.4,modeCount:10});
  const host=document.createElement('div');
  document.body.append(host);
  panelVerticalIntegration69j(host);
  const button=label=>[...host.querySelectorAll('button')].find(x=>x.textContent.includes(label));
  const ta=host.querySelector('textarea'),out=host.querySelector('pre');
  ta.value=JSON.stringify(t);
  const load=button('JSON indir'),run=button('düşey tanı hesabı'),cancel=button('İptal');
  if(!host.querySelector('progress')||!load||!run||!cancel)throw Error('Missing worker controls');
  const state=window.panelTest={ta,run,cancel,load,out,phases:[],started:0,stopped:0,ticks:0,
    original:center65a.canonical(M),saved:JSON.stringify(M),blobs:[]};
  window.Worker=class extends Worker{
    constructor(...args){super(...args);state.started++;this.addEventListener('message',e=>{if(e.data.stage)state.phases.push(e.data.stage)})}
    terminate(){state.stopped++;return super.terminate()}
  };
  const create=URL.createObjectURL.bind(URL);
  URL.createObjectURL=blob=>{
    if(blob.type.startsWith('application/json'))state.blobs.push(blob);
    return create(blob);
  };
  setInterval(()=>{
    if(run.disabled&&!cancel.disabled){
      state.ticks++;
      // Cancel inside the same event-loop turn as the second live tick;
      // a fast Worker may finish before Python's next evaluation.
      if(state.cancelOnTick&&state.ticks>=2){
        const stopped=state.stopped;
        state.cancelOnTick=false;
        cancel.click();
        state.cancelSnapshot=state.stopped===stopped+1&&load.disabled&&!run.disabled;
      }
    }
  },10);
  state.start=()=>{
    const n=state.started;
    state.ticks=0;state.phases=[];
    run.click();
    if(!run.disabled||!load.disabled||cancel.disabled||state.started!==n+1)
      throw Error('Worker not running: '+out.textContent.slice(0,180));
  };
}"""


def main():
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if os.getenv("TEST_WEBKIT") else pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or
                                     shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width':390,'height':844})
        page.evaluate("""() => {const m=new Map();Object.defineProperty(window,'localStorage',
            {value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
        page.set_content((HERE/'index.html').read_text())
        page.evaluate(SETUP)

        def run(body):
            return page.evaluate('() => {const p=window.panelTest;'+body+'}')

        def wait():
            page.wait_for_function('() => !panelTest.run.disabled', timeout=180000)
            return run('return p.out.textContent.slice(0,180)')

        run('p.cancelOnTick=true;p.start()')
        page.wait_for_function('() => panelTest.cancelSnapshot!==undefined', timeout=10000)
        assert run('return p.cancelSnapshot===true&&p.stopped>=1&&p.load.disabled&&!p.run.disabled')
        print('responsive and cancelled', flush=True)
        assert run("""p.start();p.ta.value+=' ';p.ta.dispatchEvent(new Event('input'));
                      return p.load.disabled&&!p.run.disabled&&p.stopped>=2""")
        print('input invalidation', flush=True)
        run("p.start();M.floors[0].e[0].id+='-changed'")
        message = wait()
        assert run('return p.load.disabled&&p.blobs.length===0') and 'değiş' in message, message
        print('stale model rejected', message, flush=True)
        run('M=JSON.parse(p.saved);p.start()')
        message = wait()
        assert run('return !p.load.disabled && p.ticks>0'), message
        parity = page.evaluate("""async () => {
          const p=panelTest,shown=JSON.parse(p.out.textContent);
          p.load.click();
          if(p.blobs.length!==1)throw Error('Download missing');
          const actual=JSON.parse(await p.blobs[0].text());
          const expected=verticalIntegration69j.active(JSON.parse(p.ta.value));
          return {
            stages:p.phases.join()==='1,2,3,4,5,6',same:JSON.stringify(actual)===JSON.stringify(expected),
            summary:shown.modelHash===actual.modelHash&&shown.totalMassT===actual.totalMassT,
            unchanged:center65a.canonical(M)===p.original,
            locked:[shown,actual].every(x=>x.realDesignAllowed===false&&
              x.rcDesignAllowed===false&&x.combinationTransferAllowed===false&&
              x.substructure.designAllowed===false),
            ticks:p.ticks
          };
        }""")
        print(parity, flush=True)
        assert all(parity.values())
        assert run("""M.floors[0].e[0].id+='-changed';p.load.click();
                      return p.load.disabled&&p.blobs.length===1""")
        assert run("""window.Worker=undefined;p.run.click();
                      return p.load.disabled&&!p.run.disabled&&p.out.textContent.includes('Web Worker')""")
        browser.close()


if __name__ == '__main__':
    main()

