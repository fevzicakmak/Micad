"""Real browser acceptance: form -> existing worker -> inspect/download, no design unlock."""
import os, json, shutil
from playwright.sync_api import sync_playwright, expect
from build import build
def prepare_form(form):
    for key,val in {'source':'Sentetik tarayıcı kabul testi','h':'200','psi':'.3','bulkE':'30000','bulkNu':'.2','bulkGamma':'25','bulkLineG':'0','bulkLineQ':'0','bulkSurfaceG':'1','bulkSurfaceQ':'2'}.items():
        form.locator(f'input[data-field="{key}"]').first.fill(val)
    form.get_by_role('button',name='Dolu ortak değerleri elemanlara uygula').click()
    form.locator('input[data-field="mass"]').check()
    form.locator('input[data-field="confirm"]').check()
    for key,val in {'ks':'20000','kx':'10000','ky':'10000'}.items():
        form.locator(f'input[data-field="{key}"]').fill(val)
    form.get_by_role('button',name='Analiz girdilerini hazırla').click()

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(build())
        page.evaluate("()=>{activeId=null;M=validateProject(reference68a.project('R1'));fi=0;render()}")
        page.locator('#miniProductStaticOpen').click()
        form=page.locator('#miniStaticInputForm')
        expect(form).to_be_visible()
        expect(page.locator('#active-gravity-69j')).to_be_hidden()
        page.get_by_role('button',name='Analiz girdilerini hazırla',exact=True).click()
        expect(page.locator('#miniProductStatic [role=status]').first).to_contain_text('Eksik/geçersiz')
        prepare_form(form)
        p=page.locator('#active-gravity-69j')
        expect(p).to_be_visible()
        assert page.locator('#miniProductStatic #punching-report-69j').count()==0
        expect(p.get_by_role('textbox',name='Aktif proje analiz girdileri',exact=True)).to_be_hidden()
        expect(p.get_by_role('button',name='Aktif proje girdi şablonu',exact=True,include_hidden=True)).to_be_hidden()
        p.get_by_role('button',name='G / G+Q deney durumlarını hazırla',exact=True).click()
        cases=json.loads(p.get_by_role('textbox',name='Aktif statik yük durumları JSON').input_value())
        assert cases==[{'id':'G','G':1,'Q':0},{'id':'GQ','G':1,'Q':1}]
        p.get_by_role('button',name='Aktif projeyi statik çöz',exact=True).click()
        download=p.get_by_role('button',name='Aktif statik tanı JSON indir',exact=True)
        expect(download).to_be_enabled(timeout=120000)
        summary=p.locator('[data-product-summary="single"]')
        expect(summary).to_be_visible()
        expect(summary).to_contain_text('En büyük mutlak düşey deplasman')
        expect(summary).to_contain_text('Kesin tasarım kapalı')
        with page.expect_download() as d:
            download.click()
        doc=json.loads(d.value.path().read_text())
        assert doc['designAllowed'] is False and doc['equilibriumError']<1e-7
        assert len(doc['frames']) and len(doc['shells'])
        p.get_by_role('button',name='Tekil statik sonucu incele',exact=True).click()
        expect(page.locator('#active-static-inspector-69j')).to_be_visible(timeout=30000)
        # Exercise the actual multi-case Worker, download and result inspector.
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        batch_download=p.get_by_role('button',name='Yük durumları tanı JSON indir',exact=True)
        expect(batch_download).to_be_enabled(timeout=120000)
        batch_summary=p.locator('[data-product-summary="batch"]')
        expect(batch_summary).to_be_visible()
        expect(batch_summary).to_contain_text('G · G=1 / Q=0')
        expect(batch_summary).to_contain_text('GQ · G=1 / Q=1')
        expect(batch_summary).to_contain_text('Kesin tasarım kapalı')
        with page.expect_download() as d:
            batch_download.click()
        batch_doc=json.loads(d.value.path().read_text())
        assert batch_doc['designAllowed'] is False and batch_doc['cases']==cases
        assert [r['caseId'] for r in batch_doc['results']]==['G','GQ']
        assert all(r['designAllowed'] is False and 0<=r['equilibriumError']<1e-7 for r in batch_doc['results'])
        p.get_by_role('button',name='Çoklu statik sonuçları incele',exact=True).click()
        inspector=p.locator('#active-static-inspector-69j')
        ready=inspector.get_by_role('button',name='MPC bağlantı tepkilerini incele (aday)',exact=True)
        expect(ready).to_be_enabled(timeout=30000)
        case=inspector.get_by_role('combobox',name='İnceleme yük durumu',exact=True)
        expect(case).to_have_value('G')
        case.select_option('GQ')
        expect(ready).to_be_enabled(timeout=30000)
        expect(case).to_have_value('GQ')
        element=inspector.get_by_role('combobox',name='İnceleme elemanı',exact=True)
        alternate=element.locator('option').evaluate_all('(opts)=>opts.find(o=>!o.selected).value')
        element.select_option(alternate)
        expect(ready).to_be_enabled(timeout=30000)
        expect(element).to_have_value(alternate)
        expect(case).to_have_value('GQ')
        # Editing only the batch invalidates its receipt/inspection, not the single.
        batch_input=p.get_by_role('textbox',name='Aktif statik yük durumları JSON')
        batch_input.fill(json.dumps([{'id':'Q','G':0,'Q':1}]))
        expect(batch_download).to_be_disabled()
        expect(batch_summary).to_be_hidden()
        expect(inspector).to_be_hidden()
        expect(download).to_be_enabled()
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        expect(p.locator('pre[role=status]').nth(1)).to_contain_text('G/Q katsayı sınırı')
        expect(batch_download).to_be_disabled()
        form.locator('input[data-field="psi"]').fill('.4')
        expect(p).to_be_hidden()
        # Role queries exclude hidden ancestors by default; verify actual DOM state.
        for name in ['Aktif statik tanı JSON indir','Yük durumları tanı JSON indir','Tekil statik sonucu incele','Çoklu statik sonuçları incele']:
            hidden_button=p.get_by_role('button',name=name,exact=True,include_hidden=True)
            expect(hidden_button).to_have_count(1)
            expect(hidden_button).to_be_disabled()
            expect(hidden_button).to_be_hidden()
        expect(summary).to_be_hidden()
        expect(batch_summary).to_be_hidden()
        expect(inspector).to_be_hidden()
        expect(p.locator('..')).to_be_hidden()
        # Launch and leave in the same event turn, so a pending Worker must be terminated synchronously.
        for action in ['Güncel projeden form oluştur','Modele dön']:
            prepare_form(form)
            expect(p).to_be_visible()
            lifecycle=page.evaluate('''action=>{
                const panel=document.querySelector('#miniProductStatic #active-gravity-69j');
                const button=(root,name)=>Array.from(root.querySelectorAll('button')).find(b=>b.textContent===name);
                const old=Worker.prototype.terminate;let terminated=0;
                Worker.prototype.terminate=function(){terminated++;return old.call(this)};
                try{
                    button(panel,'Aktif projeyi statik çöz').click();
                    const running=!button(panel,'Statik hesabı iptal et').disabled;
                    button(document.querySelector('#miniProductStatic'),action).click();
                    return {running,terminated,detached:!panel.isConnected};
                }finally{Worker.prototype.terminate=old}
            }''',action)
            assert lifecycle['running'] and lifecycle['terminated']>=1 and lifecycle['detached'],lifecycle
            if action=='Modele dön':
                expect(page.locator('#miniProductStatic')).to_be_hidden()
                page.locator('#miniProductStaticOpen').click()
            expect(form).to_be_visible()
            expect(p).to_be_hidden()
            expect(form.locator('input[data-field="source"]').first).to_have_value('')
            assert page.locator('#miniProductStatic [data-product-summary]:visible').count()==0
        page.get_by_role('button',name='Modele dön',exact=True).click()
        expect(page.locator('#miniProductStatic')).to_be_hidden()
        browser.close()
        print('R1 mobile viewport: single/batch worker, locked downloads, case/element inspection, Q-only rejection, scoped invalidation, synchronous Worker cleanup and fresh reopen')
if __name__=='__main__': main()
