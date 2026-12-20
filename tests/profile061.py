import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1]
out=Path('profile061-review');out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':900})
    pg=ctx.new_page()
    errors=[]
    pg.on('pageerror',lambda e: errors.append(str(e)))
    def ready(page):
        page.goto(url,wait_until='load',timeout=180000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=30000)
        page.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
    def enter(page):
        page.locator('#orbit61 [data-planet=profile]').click()
        page.locator('#profile061').wait_for()
    def tab(t,page=pg):
        page.locator('[data-p61tab="'+t+'"]').click()
        assert page.locator('[data-p61panel="'+t+'"]').is_visible()
        assert page.locator('.p61-body:visible').count()==1
    def check(i,label,fn):
        try:
            fn()
            pg.wait_for_timeout(450)
            pg.screenshot(path=str(out/('%02d-%s.png'%(i,label))),full_page=True)
            results.append({'id':i,'test':label,'result':'PASS'})
            print('PASS',i,label,flush=True)
        except Exception as e:
            results.append({'id':i,'test':label,'result':'FAIL','error':str(e)})
            pg.screenshot(path=str(out/('%02d-failed.png'%i)))
            raise
        finally:
            (out/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
    ready(pg)
    key='bvb.qa.remaster.v35.nexus-test'
    pg.evaluate("""k=>{let s=JSON.parse(localStorage.getItem(k));s.name='QA Profil';s.level=12;s.xp=333;s.coins=4321;s.gems=456;s.progress.matches=20;s.progress.wins=12;s.progress.losses=8;s.progress.roundWins=31;s.progress.bestStreak=4;s.progress.earned=['first'];s.progress.history=[{label:'QA mecz',coins:150,gems:4,xp:30}];s.upgrade.notices=['QA powiadomienie'];let d=new Date();let day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');s.upgrade.missions[day+':dailyrounds']={n:3,claimed:false};localStorage.setItem(k,JSON.stringify(s));localStorage.removeItem(k+'.profile061')}""",key)
    ready(pg);enter(pg)
    def identity():
        tab('overview')
        assert pg.locator('.p61-identity h2').inner_text()=='QA Profil'
        assert '333' in pg.locator('.p61-xp').inner_text()
        assert pg.locator('.p61-xp [role=progressbar]').get_attribute('aria-valuemax')=='650'
        assert '60.0%' in pg.locator('.p61-grid').nth(1).inner_text()
        assert pg.locator('.p61-next img').evaluate('(e)=>e.complete&&e.naturalWidth>0')
    check(1,'real-player-overview',identity)
    def name():
        pg.locator('#playerName').fill('QA NEXUS')
        pg.locator('#playerName').press('Tab')
        assert pg.locator('.p61-identity h2').inner_text()=='QA NEXUS'
        ready(pg);enter(pg)
        assert pg.locator('#playerName').input_value()=='QA NEXUS'
    check(2,'name-save-reload',name)
    def progress():
        tab('progress')
        assert pg.locator('.p61-milestone').count()==6
        assert pg.locator('.p61-ach-grid [data-ach]').count()==6
        assert pg.locator('[data-ach=first]').get_attribute('data-done')=='true'
        assert pg.locator('.p61-milestone img').evaluate_all('(es)=>es.every(e=>e.complete&&e.naturalWidth>0)')
    check(3,'actual-level-rewards-and-achievements',progress)
    def missions():
        tab('missions')
        before=pg.evaluate('window.NexusProfile061.snapshot.coins')
        btn=pg.locator('[data-mission="0"]')
        assert btn.is_enabled()
        btn.click()
        assert pg.locator('[data-p61panel=missions]').is_visible()
        assert pg.evaluate('window.NexusProfile061.snapshot.coins')==before+45
        assert pg.locator('[data-mission="0"]').is_disabled()
        ready(pg);enter(pg)
        assert pg.locator('[data-mission="0"]').is_disabled()
        assert pg.evaluate('window.NexusProfile061.snapshot.coins')==before+45
    check(4,'native-mission-claim-no-duplicate',missions)
    def history():
        tab('history')
        assert 'QA mecz' in pg.locator('.p61-history').inner_text()
        assert '+150 monet' in pg.locator('.p61-history').inner_text()
        assert 'Szczegółowa historia walk' in pg.locator('[data-p61panel=history]').inner_text()
        assert pg.locator('[data-p61panel=history] .cityProfile').count()==1
        assert pg.locator('#roomContent > .cityProfile').count()==0
    check(5,'real-history',history)
    def notices():
        tab('notices')
        assert 'QA powiadomienie' in pg.locator('[data-p61panel=notices]').inner_text()
        pg.locator('#clearNotice').click()
        assert 'QA powiadomienie' not in pg.locator('[data-p61panel=notices]').inner_text()
    check(6,'native-notice-clear',notices)
    def advanced():
        tab('advanced')
        assert pg.locator('[data-p61panel=advanced] .v53box [data-id]').count()==4
        assert pg.locator('[data-p61panel=advanced] .c59entry').count()>=1
        pg.locator('[data-p61panel=advanced] [data-id="cos"]').click()
        assert pg.locator('dialog[open]').count()>0
        pg.keyboard.press('Escape')
        assert pg.locator('.v53dlg[open]').count()==0
        assert pg.locator('#profile061').is_visible()
    check(7,'existing-emblems-and-season',advanced)
    def restore():
        tab('history')
        ready(pg);enter(pg)
        assert pg.locator('[data-p61panel=history]').is_visible()
        pg.locator('[data-p61tab=history]').focus()
        pg.keyboard.press('ArrowRight')
        assert pg.locator('[data-p61panel=notices]').is_visible()
    check(8,'remembered-tab-keyboard',restore)
    def inner_height(page): return page.evaluate('innerHeight')
    def mobile():
        for label,viewport in [('portrait',{'width':390,'height':844}),('landscape',{'width':802,'height':360})]:
            phone=browser.new_page(viewport=viewport,has_touch=True)
            phone.on('pageerror',lambda e:errors.append(str(e)))
            ready(phone);enter(phone)
            for t in ['overview','progress','missions','history','notices','advanced']:
                tab(t,phone)
                assert phone.locator('#profile061').evaluate('(e)=>e.getBoundingClientRect().right<=innerWidth+2 && e.scrollWidth<=e.clientWidth+2'),(label,t)
                phone.wait_for_timeout(350)
                if label=='landscape':
                    top=phone.locator('[data-p61panel="'+t+'"]').evaluate('(e)=>e.getBoundingClientRect().top')
                    assert top<=inner_height(phone)-75,(label,t,top)
                phone.screenshot(path=str(out/('09-'+label+'-'+t+'.png')))
            phone.close()
    check(9,'mobile-orientations',mobile)
    assert not errors,errors
    ctx.close();browser.close()
