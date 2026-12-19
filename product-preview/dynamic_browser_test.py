"""Browser acceptance of live project modal + elastic-spectrum diagnostic."""
import json, os, shutil
from playwright.sync_api import sync_playwright, expect
from build import build
from browser_test import prepare_form

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(build())
        page.evaluate("()=>{activeId=null;M=validateProject(reference68a.project('R1'));fi=0;render()}")
        page.locator('#miniProductStaticOpen').click()
        form=page.locator('#miniStaticInputForm')
        panel=page.locator('#miniProductDynamic')
        expect(panel).to_be_hidden()
        prepare_form(form)
        expect(panel).to_be_visible()
        run=panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True)
        download=panel.get_by_role('button',name='Dinamik tanı JSON indir',exact=True)
        status=panel.get_by_role('status')
        run.click()
        expect(status).to_contain_text('RED:')
        expect(download).to_be_disabled()
        def fill_dynamic():
            for key,val in {'modeCount':'4','SDS':'1','SD1':'.4','source':'Sentetik spektrum tarayıcı testi'}.items():
                panel.locator(f'input[data-dynamic="{key}"]').fill(val)
            panel.locator('input[data-dynamic="confirm"]').check()
            panel.locator('input[data-dynamic="eccentric"]').check()
        fill_dynamic()
        run.click()
        expect(download).to_be_enabled(timeout=240000)
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Kesin tasarım kapalı')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('4. mod')
        with page.expect_download() as d:
            download.click()
        doc=json.loads(d.value.path().read_text())
        assert doc['scope']=='ACTIVE_PROJECT_MODAL_ELASTIC_DIAGNOSTIC'
        story=doc['storyResponse']
        assert story['status']=='ELASTIC_STORY_RESPONSE_DIAGNOSTIC',story
        assert story['modeCount']==4 and story['designAllowed'] is False
        acts=doc['modalElementActions']
        assert acts['status']=='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC' and acts['modeCount']==4,acts.get('reason')
        assert acts['partCount']==176 and acts['elementCount']==10
        expect(panel.locator('[data-modal-action-panel]')).to_be_visible()
        column=next(v for v in acts['elements'] if v['cls']=='column')
        panel.locator('select[data-modal-inspect="element"]').select_option(column['key'])
        panel.locator('select[data-modal-inspect="station"]').select_option('1')
        panel.locator('select[data-modal-inspect="axis"]').select_option('Y')
        panel.locator('select[data-modal-inspect="mode"]').select_option('1')
        expect(panel.locator('[data-modal-action-values]')).to_contain_text('Mz')
        expect(panel.locator('[data-modal-action-values]')).to_contain_text('Mod 2')
        expect(download).to_be_enabled()
        combo=doc['combinationCandidates']
        assert combo['status']=='MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES',combo.get('reason')
        assert combo['candidateCount']==64512 and combo['matchedCaseCount']==2
        assert combo['simultaneousVector'] is False and combo['combinedContactVerified'] is False
        expect(panel.locator('[data-combination-panel]')).to_be_visible()
        panel.locator('select[data-modal-inspect="comboCase"]').select_option('G09')
        panel.locator('select[data-modal-inspect="comboComponent"]').select_option('N')
        expected=next(p for p in combo['records'] if p['id']==column['partIds'][0])['stations'][1]['components'][0]['baselines'][1]
        rng=panel.locator('[data-combination-values] [data-combo-min]')
        assert abs(float(rng.get_attribute('data-combo-min'))-expected['min'])<1e-9
        expect(panel.locator('[data-combination-values]')).to_contain_text('Tek bileşen adayı')
        expect(download).to_be_enabled()
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Elastik kat kesiti ve göreli uç ötelemesi')
        for ax in story['directions']:
            assert len(ax['stories'])==1 and ax['stories'][0]['shear']['cqcKN']>0
            assert ax['stories'][0]['drift']['maxDeltaM']>0
        assert len(doc['modes'])==4 and doc['designAllowed'] is False
        assert doc['massPartition']['status']=='SOURCE_OWNER_PARTITION_DIAGNOSTIC'
        assert doc['massPartition']['raftMassT']>0 and doc['massPartition']['upperMassT']>0
        assert abs(doc['massPartition']['raftMassT']+doc['massPartition']['upperMassT']-doc['massPartition']['wholeMassT'])<1e-7
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Kaynak eleman kütle dökümü')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('üstyapı elastik atalet')
        assert doc['physicalLevels']['status']=='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC'
        assert doc['physicalLevels']['baseDefinition']=='RAFT_TOP_GEOMETRIC_REFERENCE_NOT_CODE_BASE'
        assert doc['physicalLevels']['designAllowed'] is False and doc['physicalLevels']['maxNodeErrorT']<1e-7
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Fiziksel kat seviyesi kütle envanteri')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Kolon')
        assert doc['modalCoverage']['adequacyConfirmed'] is False
        assert all(not v['threshold95Reached'] for v in doc['modalCoverage']['upper'])
        assert doc['eccentric']['fullShiftAuthorized'] is False
        assert doc['eccentric']['status']=='PARTIAL_RIGID_SLAB_ECCENTRIC_DIAGNOSTIC', doc['eccentric']
        assert [v['id'] for v in doc['eccentric']['cases']]==['RIGID_ZERO','EX+','EX-','EY+','EY-']
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Modal kapsam taraması')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Kısmi ±%5 dışmerkezlik')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('EX+')
        assert [r['axis'] for r in doc['spectrum']['directions']]==['X','Y']
        assert all(m['residual']<1e-6 for m in doc['modes'])
        panel.locator('input[data-dynamic="SDS"]').fill('1.1')
        expect(download).to_be_disabled()
        expect(panel.locator('[data-dynamic-summary]')).to_be_hidden()
        # The explicit cancel control must also synchronously terminate its Worker.
        canceled=page.evaluate('''()=>{
            const p=document.querySelector('#miniProductDynamic'),b=t=>[...p.querySelectorAll('button')].find(x=>x.textContent===t),old=Worker.prototype.terminate;
            let terminated=0;Worker.prototype.terminate=function(){terminated++;return old.call(this)};
            try{b('Dinamik tanıyı çalıştır').click();const running=!b('Dinamik hesabı iptal et').disabled;b('Dinamik hesabı iptal et').click();return {running,terminated}}
            finally{Worker.prototype.terminate=old}
        }''')
        assert canceled['running'] and canceled['terminated']==1,canceled
        expect(download).to_be_disabled()
        expect(status).to_contain_text('iptal')
        # Static edits invalidate dynamic results and synchronously stop running jobs.
        for action in ['dynamic','static','static-bubbling','static-change','refresh','close']:
            if action!='dynamic':
                prepare_form(form)
                fill_dynamic()
            lifecycle=page.evaluate('''action=>{
                const p=document.querySelector('#miniProductDynamic'),old=Worker.prototype.terminate;
                let terminated=0;Worker.prototype.terminate=function(){terminated++;return old.call(this)};
                const btn=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent===t);
                try{
                    btn(p,'Dinamik tanıyı çalıştır').click();
                    const running=!btn(p,'Dinamik hesabı iptal et').disabled;
                    if(action==='dynamic'){
                        const f=p.querySelector('input[data-dynamic="SDS"]');
                        f.value='1.2';f.dispatchEvent(new Event('input'));
                    }else if(action.startsWith('static')){
                        const f=document.querySelector('#miniStaticInputForm input[data-field="psi"]');
                        f.value='.4';f.dispatchEvent(new Event(action==='static-change'?'change':'input',{bubbles:action==='static-bubbling'}));
                    }else btn(document.querySelector('#miniProductStatic'),action==='refresh'?'Güncel projeden form oluştur':'Modele dön').click();
                    return {action,running,terminated};
                }finally{Worker.prototype.terminate=old}
            }''',action)
            assert lifecycle['running'] and lifecycle['terminated']>=1,lifecycle
            if action=='dynamic':
                expect(panel).to_be_visible()
                expect(panel.locator('[data-dynamic-summary]')).to_be_hidden()
                expect(download).to_be_disabled()
            else:
                expect(panel).to_be_hidden()
            if action=='close':
                page.locator('#miniProductStaticOpen').click()
                expect(panel).to_be_hidden()
                expect(form.locator('input[data-field="source"]').first).to_have_value('')
        # A separate real Worker on a wall-frame model with two slabs per story.
        multi=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        multi.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        multi.set_content(build())
        multi.evaluate("()=>{activeId=null;M=validateProject(reference68e.project('W2-offset'));fi=0;render()}")
        multi.locator('#miniProductStaticOpen').click()
        multi_form=multi.locator('#miniStaticInputForm')
        multi_form.locator('input[data-field="connectionConfirm"]').check()
        multi_form.locator('input[data-field="connectionSource"]').fill('Sentetik monolitik referans')
        prepare_form(multi_form)
        panel=multi.locator('#miniProductDynamic')
        expect(panel).to_be_visible()
        panel.get_by_role('button',name='B3 düşey süreklilik ön kontrolü',exact=True).click()
        expect(panel.locator('[data-b3-preflight]')).to_contain_text('16 düşey eleman')
        fill_dynamic()
        expect(panel.locator('[data-b3-preflight]')).to_be_hidden()
        panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True).click()
        dl=panel.get_by_role('button',name='Dinamik tanı JSON indir',exact=True)
        expect(dl).to_be_enabled(timeout=240000)
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('2 döşeme')
        with multi.expect_download() as d:
            dl.click()
        multidoc=json.loads(d.value.path().read_text())
        ph=multidoc['physicalLevels']
        assert ph['status']=='PHYSICAL_LEVEL_TRIBUTARY_DIAGNOSTIC',ph
        assert ph['designAllowed'] is False and ph['levelsM']==[0,3.2,6.2]
        assert ph['baseUpperMassT']>0 and ph['levelMassT']>0
        assert all('wall' in r['byClass'] and 'column' in r['byClass'] and 'beam' in r['byClass'] for r in ph['rows'] if r['floor'] is not None)
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Perde')
        ex=multidoc['eccentric']
        assert ex['status']=='PARTIAL_RIGID_SLAB_ECCENTRIC_DIAGNOSTIC',ex
        assert ex['fullShiftAuthorized'] is False and ex['designAllowed'] is False
        assert len(ex['floorMass'])==2 and all(len(x['slabKeys'])==2 and x['bridges'][0]['type']=='SHARED_BEAM_MPC' for x in ex['floorMass'])
        assert len(ex['cases'])==5 and ex['physicalConstraintError']<1e-9
        assert 0<ex['massAudit']['matchedUpperRatio']<1
        # Adaptive mode uses a real Worker and invalidates downloads on cap edit.
        panel.locator('input[data-dynamic="eccentric"]').uncheck()
        panel.locator('input[data-dynamic="adaptive"]').check()
        panel.locator('input[data-dynamic="maxModeCount"]').fill('8')
        panel.locator('input[data-dynamic="reduction"]').check()
        panel.locator('input[data-dynamic="scale"]').check()
        panel.locator('input[data-dynamic="physicalBase"]').check()
        panel.locator('input[data-dynamic="baseZM"]').fill('0')
        panel.locator('input[data-dynamic="baseSource"]').fill('Synthetic no-basement reference')
        panel.locator('input[data-dynamic="effects"]').check()
        panel.locator('input[data-dynamic="separateEffects"]').check()
        panel.locator('select[data-dynamic="effectsDTS"]').select_option('3')
        for key,value in dict(verticalSource='Synthetic DTS 3',snowSource='Synthetic roof pressure',earthSource='Synthetic normal earth pressure').items():
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
        for field in panel.locator('input[data-dynamic^="snow:"]').all():
            field.fill('.6' if field.get_attribute('data-dynamic').startswith('snow:1:') else '0')
        for field in panel.locator('input[data-dynamic^="hx:"], input[data-dynamic^="hy:"]').all():
            field.fill('0')
        panel.locator('input[data-dynamic^="hy:"]').first.fill('-.05')
        for key,value in dict(I='1.2',RX='8',DX='3',RY='7',DY='2.5',reductionSource='Synthetic effective coefficients',TpX='.9',TpAX='.25',TpY='.12',TpAY='.4',scaleSource='Synthetic periods').items():
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
        panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True).click()
        expect(dl).to_be_enabled(timeout=240000)
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Otomatik mod sayısı taraması')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Eksik mod elastik atalet sınırı')
        with multi.expect_download() as d:
            dl.click()
        auto=json.loads(d.value.path().read_text())
        assert auto['adaptiveModal']['selectedCount']==8 and len(auto['modes'])==8,auto['adaptiveModal']
        assert [a['retained'] for a in auto['adaptiveModal']['attempts']]==[4,8]
        assert auto['adaptiveModal']['status']=='MODE_LIMIT_REACHED'
        assert auto['missingMode']['thresholdsReached'] is False and auto['designAllowed'] is False
        assert auto['eccentric']['status']=='NOT_REQUESTED'
        assert auto['storyResponse']['status']=='ELASTIC_STORY_RESPONSE_DIAGNOSTIC'
        assert auto['storyResponse']['modeCount']==8
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Azaltılmış yatay spektrum')
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Geometrik taban ölçek adayları')
        reduced=auto['reduction']
        assert reduced['status']=='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC',reduced.get('reason')
        assert reduced['elementActions']['status']=='REDUCED_MODAL_ELEMENT_STATISTICS'
        assert reduced['scaleApplied'] is False
        for a in reduced['directions']:
            assert len(a['modes'])==8 and all(x['Ra']>=1 for x in a['modes'])
            assert a['scale']['status']=='CONDITIONAL_GEOMETRIC_BASE_SCALE'
            assert [v['gammaE'] for v in a['scale']['candidates']]==[.8,.9]
        base=auto['physicalBase']
        scaled=auto['scaledCombinationCandidates']
        assert base['status']=='DECLARED_NO_BASEMENT_PHYSICAL_CUT',base.get('reason')
        assert scaled['status']=='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',scaled.get('reason')
        assert not scaled['designAllowed'] and not scaled['combinationTransferAllowed']
        assert all(p['cls']!='raft' for p in scaled['records'])
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('fiziksel taban kesiti')
        effects=auto['additionalEffects']
        extended=auto['extendedEffectCandidates']
        assert effects['status']=='DECLARED_ADDITIONAL_STATIC_EFFECTS',effects.get('reason')
        assert effects['sourceAudit']['resultS'][2]<0 and effects['sourceAudit']['resultH'][1]<0
        assert auto['snowMass']['status']=='DECLARED_SNOW_MASS_DIAGNOSTIC' and auto['snowMass']['addedMassT']>0
        assert all(c['status']=='STATIC_EFFECTS_CONTACT_MATCHED' for c in effects['cases'])
        assert extended['status']=='CONDITIONAL_4_11_4_12_COMPONENT_CANDIDATES',extended.get('reason')
        assert extended['matchedCaseCount']==2 and not extended['designAllowed']
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('yaklaşık düşey deprem')
        actions=auto['modalElementActions']
        assert actions['status']=='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',actions.get('reason')
        assert actions['modeCount']==8 and actions['partCount']==396
        wall=next(v for v in actions['elements'] if v['cls']=='wall')
        panel.locator('select[data-modal-inspect="element"]').select_option(wall['key'])
        panel.locator('select[data-modal-inspect="part"]').select_option(wall['partIds'][-1])
        panel.locator('select[data-modal-inspect="station"]').select_option('2')
        panel.locator('select[data-modal-inspect="axis"]').select_option('Y')
        panel.locator('select[data-modal-inspect="mode"]').select_option('3')
        expect(panel.locator('[data-modal-action-values]')).to_contain_text('Nxx')
        expect(panel.locator('[data-modal-action-values]')).to_contain_text('Mod 4')
        expect(panel.locator('[data-modal-action-values]')).to_contain_text('Azaltılmış CQC')
        combo=auto['combinationCandidates']
        assert combo['status']=='MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES' and combo['candidateCount']==142080
        panel.locator('select[data-modal-inspect="comboCase"]').select_option('G09')
        panel.locator('select[data-modal-inspect="comboComponent"]').select_option('Nxx')
        expected=next(p for p in combo['records'] if p['id']==wall['partIds'][-1])['stations'][2]['components'][0]['baselines'][1]
        rng=panel.locator('[data-combination-values] [data-combo-max]')
        assert abs(float(rng.get_attribute('data-combo-max'))-expected['max'])<1e-8
        expect(panel.locator('[data-combination-values]')).to_contain_text('en büyük aday')
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('gamma-0.9')
        val=next(p for p in scaled['records'] if p['id']==wall['partIds'][-1])['stations'][2]['components'][0]['baselines'][1]['branches'][1]
        assert abs(float(rng.get_attribute('data-combo-max'))-val['max'])<1e-8
        expect(panel.locator('[data-combination-values]')).to_contain_text('Koşullu azaltılmış')
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('EXT:gamma-0.9')
        ev=next(p for p in extended['records'] if p['id']==wall['partIds'][-1])['stations'][2]['components'][0]['baselines'][1]['branches'][1]
        assert abs(float(rng.get_attribute('data-combo-max'))-ev['max'])<1e-8
        expect(panel.locator('[data-combination-values]')).to_contain_text('4.11/4.12 ek statik etkilerle')
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('EFFECT_STATIC')
        expect(panel.locator('[data-combination-values]')).to_contain_text('yatay deprem hariç')
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('EXT:gamma-0.9')
        raft=next(v for v in actions['elements'] if v['cls']=='raft')
        panel.locator('select[data-modal-inspect="element"]').select_option(raft['key'])
        expect(panel.locator('[data-combination-values]')).to_contain_text('Koşullu ölçekli aday yok')
        panel.locator('select[data-modal-inspect="element"]').select_option(wall['key'])
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('ELASTIC')
        expect(dl).to_be_enabled()
        for ax in auto['storyResponse']['directions']:
            assert len(ax['stories'])==2
            for row in ax['stories']:
                assert row['shear']['status']=='DISCRETE_SECTION_ELASTIC_DIAGNOSTIC'
                assert row['drift']['status']=='PAIRED_VERTICAL_ENDPOINT_ELASTIC_DIAGNOSTIC'
                assert len(row['drift']['pairs'])==12
                assert row['shear']['cqcKN']>0 and row['drift']['maxDeltaM']>0
        panel.locator('input[data-dynamic^="snow:"]').first.fill('.1')
        expect(dl).to_be_disabled()
        expect(panel.locator('[data-dynamic-summary]')).to_be_hidden()
        # Real Worker: six direction records, matched 4.11/4.12 envelope,
        # direct selection in station inspector, excluded beam, stale input.
        panel.locator('input[data-dynamic="eccentric"]').check()
        panel.locator('input[data-dynamic="fullEccentric"]').check()
        panel.locator('input[data-dynamic="fullEccentricSource"]').fill('Synthetic confirmed footprint and tributary mass')
        panel.locator('input[data-dynamic="driftLimit"]').check()
        panel.locator('input[data-dynamic="driftDD2"]').check()
        panel.locator('input[data-dynamic="driftSameSite"]').check()
        for key,value in dict(driftSDS='.5',driftSD1='.10',driftDD3Source='Synthetic DD3 same site',driftMaterialSource='Synthetic RC',driftConnectionSource='Synthetic documented detail').items():
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
        panel.locator('select[data-dynamic="driftConnection"]').select_option('FLEXIBLE_DOCUMENTED')
        panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True).click()
        expect(panel.get_by_role('status')).to_contain_text('RED:')
        expect(dl).to_be_disabled()
        panel.locator('input[data-dynamic="driftFlexibleProof"]').check()
        panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True).click()
        expect(dl).to_be_enabled(timeout=240000)
        expect(panel.locator('[data-dynamic-summary]')).to_contain_text('Tüm kat paylarıyla ±%5')
        with multi.expect_download() as d:
            dl.click()
        final=json.loads(d.value.path().read_text())
        fe=final['fullEccentric']
        ee=final['eccentricEnvelope']
        assert fe['status']=='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC',fe.get('reason')
        b3=final['b3']
        assert b3['status']=='CONDITIONAL_B3_GEOMETRY_DIAGNOSTIC',b3.get('reason')
        assert b3['checkedCount']==16 and not b3['normativeIrregularityVerified']
        expect(panel.locator('[data-b3-geometry]')).to_contain_text('16 düşey eleman')
        amp=fe['a1Amplification']
        assert not amp['designAllowed'] and not amp['normVerified']
        expect(panel.locator('[data-a1-amplification]')).to_contain_text('4.7.4')
        if amp['status']=='CONDITIONAL_AMPLIFIED_EQUIVALENT_STATIC_DIAGNOSTIC':
            assert {v['id'] for v in amp['cases']}=={'AEX+','AEX-','AEY+','AEY-'}
            assert not amp['modalAmplificationApplied']
            for row in amp['plan']['rows']:
                eta=max(v['eta'] for v in row['cases'])
                assert abs(row['factor']-((eta/1.2)**2 if eta>1.2 else 1))<1e-9
            expect(panel.locator('[data-a1-amplification]')).to_contain_text('Dbi')
        else:
            assert amp['status']=='BLOCKED' and amp['reason']
            expect(panel.locator('[data-a1-amplification]')).to_contain_text('A1 büyütme engellendi')

        assert ee['status']=='CONDITIONAL_ECCENTRIC_COMPONENT_ENVELOPE',ee.get('reason')
        assert ee['basis']=='EXTENDED_4_11_4_12' and ee['matchedCaseCount']==2
        assert len(fe['caseSummaries'])==5 and fe['modeCount']==len(final['modes'])==8
        assert {v['id'] for v in fe['caseDirections']}=={'EX0','EY0','EX+','EX-','EY+','EY-'}
        assert all(v['cls'] in ('column','wall') for v in ee['records'])
        assert not ee['designAllowed'] and not ee['simultaneousVector']
        es,ms=final['eccentricStory'],final['modalSufficiency']
        assert es['status']=='CONDITIONAL_ECCENTRIC_STORY_ENVELOPE',es.get('reason')
        assert es['driftLimitStatus']=='CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC'
        drift=final['driftLimit']
        assert drift['status']=='CONDITIONAL_DRIFT_LIMIT_DIAGNOSTIC',drift.get('reason')
        assert not drift['designAllowed'] and not drift['normVerified']
        for a in drift['directions']:
            lam=.25 if a['axis']=='X' else .5
            assert abs(a['lambda']-lam)<1e-8
            origin=next(v for v in es['directions'] if v['axis']==a['axis'])
            for st,src in zip(a['stories'],origin['stories']):
                for b,z in zip(st['branches'],src['branches']):
                    assert abs(b['weightedRatio']-lam*z['maxEffectiveRatio'])<1e-8
                    assert b['limitRatio']==.016
                    assert abs(b['utilization']-b['weightedRatio']/.016)<1e-8
        so=final['secondOrder']
        assert so['status']=='CONDITIONAL_SECOND_ORDER_INDICATOR',so.get('reason')
        assert not so['designAllowed'] and not so['normVerified']
        assert final['verticalRequirement']['status']=='DECLARED_DTS_OUTSIDE_4_4_3_1'
        expect(panel.locator('[data-vertical-requirement]')).to_contain_text('4.4.3.1')
        expect(panel.locator('[data-second-order]')).to_contain_text('İkinci mertebe göstergesi')
        expect(panel.locator('[data-second-order]')).to_contain_text('βII iç kuvvetlere uygulanmadı')
        for direction in so['directions']:
            for branch in direction['branches']:
                values=[r['theta'] for ca in branch['cases'] for r in ca['stories']]
                assert len(branch['cases'])==4 and len(values)==8
                assert abs(max(values)-branch['thetaMax'])<1e-9
                for ca in branch['cases']:
                    for row in ca['stories']:
                        expected=row['avgReducedDeltaM']*row['cumulativeWeightKN']/(row['scaledShearKN']*row['heightM'])
                        assert abs(expected-row['theta'])<1e-9
        assert not es['normativeIrregularityVerified'] and len(es['irregularityCases'])==6
        assert ms['status']=='DIAGNOSTIC_INCOMPLETE' and len(ms['directions'])==8 and not ms['allChecksReached']
        expect(panel.locator('[data-eccentric-story]')).to_contain_text('A1/B2')
        expect(panel.locator('[data-drift-limit]')).to_contain_text('DD-3 / DD-2')
        expect(panel.locator('[data-drift-limit]')).to_contain_text('kesin tasarım kapalı')
        expect(panel.locator('[data-modal-sufficiency]')).to_contain_text('eksik veya yetersiz')
        panel.locator('select[data-modal-inspect="element"]').select_option(wall['key'])
        panel.locator('select[data-modal-inspect="part"]').select_option(wall['partIds'][-1])
        panel.locator('select[data-modal-inspect="station"]').select_option('2')
        panel.locator('select[data-modal-inspect="comboCase"]').select_option('G09')
        panel.locator('select[data-modal-inspect="comboComponent"]').select_option('Nxx')
        panel.locator('select[data-modal-inspect="comboScale"]').select_option('ECC:gamma-0.9')
        ev=next(p for p in ee['records'] if p['id']==wall['partIds'][-1])['stations'][2]['components'][0]['baselines'][1]['branches'][1]
        rng=panel.locator('[data-combination-values] [data-combo-max]')
        assert abs(float(rng.get_attribute('data-combo-max'))-ev['max'])<1e-8
        expect(panel.locator('[data-combination-values]')).to_contain_text('Koşullu ±%5 zarfı')
        beam=next(v for v in actions['elements'] if v['cls']=='beam')
        panel.locator('select[data-modal-inspect="element"]').select_option(beam['key'])
        expect(panel.locator('[data-combination-values]')).to_contain_text('özgün esnek çözümü kullanın')
        panel.locator('input[data-dynamic="driftSD1"]').fill('.11')
        expect(dl).to_be_disabled()
        expect(panel.locator('[data-dynamic-summary]')).to_be_hidden()
        browser.close()
        print('W2-offset Chromium: full tributary eccentricity, 5 modal solves, 6 directions, locked 4.11/4.12 column/wall envelope, beam exclusion, DD3/connection evidence, locked drift limit and stale DD3 invalidation')
        print('W2-offset Chromium: adaptive 4→8, reduced spectrum, conditional base and additional 4.11/4.12 candidates, locked JSON, snow edit invalidation')
        print('W2-offset Chromium: 2×2 slab connection proof, five experimental modal cases and locked JSON')
        print('R1 Chromium: real modal/spectrum Worker, locked JSON download, missing-input rejection, spectrum and static edit invalidation (including non-bubbling input/change), explicit cancel and refresh/close Worker termination')
if __name__=='__main__':main()
