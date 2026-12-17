"""Real browser acceptance: form -> existing worker -> inspect/download, no design unlock."""
import os, json, shutil
from playwright.sync_api import sync_playwright, expect
from build import build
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
        for key,val in {'source':'Sentetik tarayıcı kabul testi','h':'200','psi':'.3','bulkE':'30000','bulkNu':'.2','bulkGamma':'25','bulkLineG':'0','bulkLineQ':'0','bulkSurfaceG':'1','bulkSurfaceQ':'2'}.items():
            form.locator(f'input[data-field="{key}"]').first.fill(val)
        form.get_by_role('button',name='Dolu ortak değerleri elemanlara uygula').click()
        form.locator('input[data-field="mass"]').check()
        form.locator('input[data-field="confirm"]').check()
        for key,val in {'ks':'20000','kx':'10000','ky':'10000'}.items():
            form.locator(f'input[data-field="{key}"]').fill(val)
        form.get_by_role('button',name='Analiz girdilerini hazırla').click()
        p=page.locator('#active-gravity-69j')
        expect(p).to_be_visible()
        expect(p.get_by_role('textbox',name='Aktif proje analiz girdileri',exact=True)).to_be_hidden()
        expect(p.get_by_role('button',name='Aktif proje girdi şablonu',exact=True,include_hidden=True)).to_be_hidden()
        p.get_by_role('button',name='G / Q / G+Q deney durumlarını hazırla',exact=True).click()
        cases=json.loads(p.get_by_role('textbox',name='Aktif statik yük durumları JSON').input_value())
        assert cases==[{'id':'G','G':1,'Q':0},{'id':'Q','G':0,'Q':1},{'id':'GQ','G':1,'Q':1}]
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
        form.locator('input[data-field="psi"]').fill('.4')
        expect(p).to_be_hidden()
        expect(download).to_be_disabled()
        expect(summary).to_be_hidden()
        expect(p.locator('..')).to_be_hidden()
        page.get_by_role('button',name='Modele dön',exact=True).click()
        expect(page.locator('#miniProductStatic')).to_be_hidden()
        browser.close()
        print('R1 mobile viewport: form, worker, downloaded locked result, inspector, invalidation')
if __name__=='__main__': main()
