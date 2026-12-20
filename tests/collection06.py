# P06: 24 separate acceptance checks against the actual game.
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, traceback

url=sys.argv[1]
out=Path('p06-review');out.mkdir(exist_ok=True)
report=[]
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':900},locale='pl-PL')
    page=ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def ready(pg):
        pg.locator('.nxintro').wait_for(state='hidden',timeout=30000)
        pg.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
        pg.wait_for_function('window.NexusCollection06 && window.NexusOrbit61',timeout=60000)
    def enter(pg):
        pg.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
        # Use the actual motion toggle for deterministic navigation, rather than force-clicking moving targets.
        if pg.evaluate('window.NexusOrbit61.motion'):
            pg.locator('#orbit61 [data-motion]').click()
            assert not pg.evaluate('window.NexusOrbit61.motion')
        pg.locator('#orbit61 [data-planet=collection]').click(timeout=15000)
        pg.locator('#archive06').wait_for()
        assert pg.evaluate('window.NexusPremium55.module')=='collection'
    def click(action,pg=page):
        pg.locator('#archive06 [data-p06="'+action+'"]:visible').first.click()
    def tab(name,pg=page):
        click('tab:'+name,pg)
    def select(id,value,pg=page):
        pg.locator('#'+id).select_option(value)
    def snap(pg=page):
        return pg.evaluate('window.NexusCollection06.snapshot')
    def entries(pg=page):
        return pg.evaluate('window.NexusCollection06.entries')
    def ensure_clear():
        tab('collection')
        click('clear')
        select('p06Size','auto')
    def check(n,name,fn,shot=True):
        try:
            fn()
            if shot:page.screenshot(path=str(out/('%02d-%s.png'%(n,name))),animations='disabled')
            report.append({'id':n,'name':name,'technical':'PASS','visual':'REVIEW_REQUIRED'})
            print('PASS',n,name,flush=True)
        except Exception as e:
            report.append({'id':n,'name':name,'technical':'FAIL','error':str(e)})
            page.screenshot(path=str(out/('%02d-failure.png'%n)))
            raise
        finally:
            (out/'checks.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    page.goto(url,wait_until='load',timeout=180000)
    ready(page)
    # Seed a disposable saved profile with real existing identifiers. No changes to player saves.
    key='bvb.qa.remaster.v35.nexus-test'
    page.evaluate("""k=>{let s=JSON.parse(localStorage.getItem(k));s.coins=32100;s.gems=456;
       s.extras.evolved=['fire'];s.extras.dupes.fire=7;s.extras.upgrades.fire=3;
       s.extras.skins=['Lazur'];s.extras.testV8Skins=['fire~0'];s.extras.equipped={fire:'Lazur'};
       s.upgrade.ballStats.fire={rounds:24,wins:15,losses:9,draws:0,damage:1500,seconds:720,skills:11};
       localStorage.setItem(k,JSON.stringify(s));localStorage.removeItem(k+'.p06.archive');
    }""",key)
    page.reload(wait_until='load',timeout=180000);ready(page);enter(page)
    try:
        def t1():
            assert page.locator('#archive06 .p06-head').is_visible()
            assert not page.evaluate('window.NexusPremium55.architectureActive')
            assert page.locator('.cityGallery,.cityGalleryStage,#cityGalleryDemo,#cityGalleryTurn').count()==0
            assert len(page.locator('.p06-card').evaluate_all("(els)=>[...new Set(els.map(e=>getComputedStyle(e).getPropertyValue('--rare').trim()))]"))>=6
        check(1,'premium-archive',t1)
        def t2():
            page.locator('#colSearch').fill('ognista')
            tab('inventory');page.locator('#colSearch').fill('lodowa')
            tab('collection');assert page.locator('#colSearch').input_value()=='ognista'
            tab('inventory');assert page.locator('#colSearch').input_value()=='lodowa'
            click('clear');tab('collection');click('clear')
        check(2,'independent-tabs',t2)
        def t3():
            assert page.locator('.p06-layout').evaluate("(e)=>getComputedStyle(e).display")=='grid'
            assert page.locator('#p06Detail').is_visible()
            assert page.locator('#archive06').evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
        check(3,'responsive-desktop',t3)
        def t4():
            c=page.locator('[data-card=fire]')
            assert c.locator('img').count()==1 and 'HP' in c.inner_text() and 'DMG' in c.inner_text()
            assert c.locator('img').evaluate('(e)=>e.complete&&e.naturalWidth>0')
            assert 'V2' in c.inner_text()
            assert page.locator('.p06-card').count()==snap()['catalog']
        check(4,'actual-card-assets',t4)
        def t5():
            widths=[]
            for size in ['small','medium','large','auto']:
                select('p06Size',size)
                widths.append(page.locator('[data-card=fire]').evaluate('(e)=>e.getBoundingClientRect().width'))
            assert widths[0]<widths[1]<widths[2],widths
        check(5,'four-card-sizes',t5)
        def t6():
            click('pick:fire');click('zoom:1');assert page.locator('#p06Zoom').inner_text()=='125%'
            art=page.locator('#p06Art');art.scroll_into_view_if_needed()
            r=art.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+32,y+24,steps=6);page.mouse.up()
            assert 'translate(32px, 24px)' in page.locator('#p06Image').evaluate('(e)=>e.style.transform')
            assert 'rotate' not in page.locator('#p06Image').evaluate('(e)=>e.style.transform')
            click('reset-view');assert page.locator('#p06Zoom').inner_text()=='100%'
        check(6,'real-2d-pan-zoom',t6)
        def t7():
            click('version:1');a=page.locator('#p06Image img').get_attribute('src')
            click('version:2');b=page.locator('#p06Image img').get_attribute('src')
            assert a and b and a!=b
            assert 'FORMA V2' in page.locator('.p06-art-label').inner_text()
            assert snap()['collection']['version']==2
        check(7,'V1-V2-real-portraits',t7)
        def t8():
            for n in ['overview','stats','ability','unlock']:
                click('detail:'+n);assert page.locator('#p06Info').inner_text().strip()
            click('detail:overview')
        check(8,'detail-tabs',t8)
        def t9():
            click('detail:stats')
            s=page.locator('#p06Info').inner_text()
            assert 'Bazowy' in s and 'Aktualny' in s and '24' in s and '15' in s and '1500' in s.replace('\u202f','').replace('\u00a0',''),s
            assert page.locator('.p06-table tbody tr').count()==4
        check(9,'saved-combat-statistics',t9)
        def t10():
            click('compare')
            d=page.locator('#p06Compare[open]')
            assert d.is_visible() and d.locator('.p06-table tbody tr').count()==4
            assert d.locator('#p06CmpA').input_value()==d.locator('#p06CmpB').input_value()
            select('p06CmpB','ice');assert d.locator('#p06CmpB').input_value()=='ice'
            assert 'Różnica' in d.inner_text()
            d.screenshot(path=str(out/'10-comparison-dialog.png'))
            click('compare-close')
        check(10,'both-comparison-modes',t10)
        def t11():
            assert page.locator('#archive06 [data-p06*=demo],#detailDemo,#cityGalleryDemo,#demoCanvas02').count()==0
            assert 'Demonstracja zdolności' not in page.locator('#archive06').inner_text()
        check(11,'no-ability-demo',t11)
        def t12():
            ensure_clear()
            page.locator('#colSearch').fill('???')
            assert page.locator('.p06-card').count()==snap()['unrevealed']
            assert page.locator('.p06-card img').count()==0
            page.locator('#colSearch').fill('ognista')
            assert page.locator('[data-card=fire]').count()==1
            assert page.locator('.p06-secret').count()==0
            page.locator('#colSearch').fill('fala ognia');assert page.locator('[data-card=fire]').count()==1
            click('clear')
        check(12,'search-and-secret-masking',t12)
        def t13():
            r=next(x['rarity'] for x in entries() if x['key']=='fire')
            select('colRarity',r);select('p06Form','2');select('colOwned','owned')
            assert page.locator('[data-card=fire]').count()==1
            assert all(x['owned'] and x['rarity']==r and 2 in x['forms'] for x in entries() if x['key'] in page.locator('.p06-card').evaluate_all('(es)=>es.map(e=>e.dataset.card)'))
            click('clear')
        check(13,'combined-filters',t13)
        def t14():
            for n in ['name','rarity','maxHP','damage','speed','cooldown','wins','rounds','skills','totalDamage']:
                select('colSort',n);assert page.locator('.p06-card').count()==snap()['catalog']
            select('colSort','wins');assert page.locator('.p06-card').first.get_attribute('data-card')=='fire'
            click('clear')
        check(14,'all-sort-options',t14)
        def t15():
            click('pick:fire');click('fav:fire')
            assert 'Ognista' in page.locator('.p06-favorite-list').inner_text()
            click('favorite');assert page.locator('[data-card=fire]').count()==1
            page.reload(wait_until='load',timeout=180000);ready(page);enter(page)
            assert snap()['collection']['favorite'] and page.locator('[data-card=fire]').count()==1
            click('clear')
        check(15,'favorites-persistence',t15)
        def t16():
            mystery=page.locator('.p06-secret')
            assert mystery.count()==snap()['unrevealed']>0
            for el in mystery.all():
                assert el.locator('img,canvas').count()==0
                assert set(el.inner_text().split())=={'???'}
                assert el.get_attribute('data-card').startswith('unknown-')
            click('pick:'+mystery.first.get_attribute('data-card'))
            assert page.locator('#p06Detail img').count()==0 and '???' in page.locator('#p06Detail').inner_text()
        check(16,'all-unrevealed-secret-entries',t16)
        def t17():
            ensure_clear();assert page.locator('.p06-card').count()==snap()['catalog']
            tab('inventory');click('category:balls');click('clear')
            assert page.locator('.p06-card').count()==snap()['owned']<snap()['catalog']
            assert all(x['owned'] for x in entries() if x['key'] in page.locator('.p06-card').evaluate_all('(es)=>es.map(e=>e.dataset.card)'))
        check(17,'catalog-versus-owned',t17)
        def t18():
            click('category:forms');assert page.locator('[data-card=fire]').count()==1
            click('category:dupes');assert 'Duplikaty: 7' in page.locator('[data-card=fire]').inner_text()
            click('category:skins');assert page.locator('[data-item="legacy:Lazur"]').count()==1
            assert page.locator('[data-item="preview:fire~0"]').count()==1
            assert page.locator('[data-item]').count()==sum(k.startswith(('legacy:','preview:','rush:')) for k in snap()['actualItems'])
            click('category:cosmetics');assert page.locator('[data-item]').count()==sum(k.startswith(('emblem:','christmas:','title:')) for k in snap()['actualItems'])
        check(18,'real-inventory-categories',t18)
        def t19():
            tab('collection');click('clear');click('pick:fire');click('detail:skins')
            a=page.locator('[data-skin="legacy:Lazur"]');b=page.locator('[data-skin="preview:fire~0"]')
            assert 'Wyposażony' in a.inner_text() and 'Posiadany' in b.inner_text()
            assert b.locator('[data-p06^="equip:"]').count()==0
            b.locator('canvas[data-loaded=true]').wait_for(timeout=20000)
            click('skin:preview:fire~0');assert page.locator('#p06Image canvas[data-loaded=true]').count()==1
            click('base-skin');assert page.locator('#p06Image img').count()==1
            click('equip:legacy:Lazur');assert 'Wyposażony' not in page.locator('[data-skin="legacy:Lazur"]').inner_text()
            click('equip:legacy:Lazur');assert 'Wyposażony' in page.locator('[data-skin="legacy:Lazur"]').inner_text()
        check(19,'skin-ownership-and-preview',t19)
        def t20():
            # A real saved unlock in a disposable profile; baseline was captured before it.
            target=next(x['key'] for x in entries() if not x['secret'] and not x['owned'])
            page.evaluate("([k,id])=>{let s=JSON.parse(localStorage.getItem(k));s.balls.push(id);localStorage.setItem(k,JSON.stringify(s))}",[key,target])
            page.reload(wait_until='load',timeout=180000);ready(page);enter(page)
            ensure_clear();click('new')
            assert page.locator('[data-card="'+target+'"] .p06-new').count()==1
            click('pick:'+target);assert page.locator('[data-card="'+target+'"]').count()==0
            click('clear')
        check(20,'real-new-unlock-tracking',t20)
        def t21():
            click('pick:fire');click('detail:unlock')
            assert 'Zdobywanie' in page.locator('#p06Info').inner_text()
            assert page.locator('#p06Info [data-p06^="room:"]').count()>0
            click('room:evolution');assert page.evaluate('window.NexusPremium55.module')=='evolution'
            page.locator('#page #back:visible, .nghome:visible').first.click();enter(page)
        check(21,'unlock-navigation',t21)
        def t22():
            for mode,size in [('portrait',{'width':390,'height':844}),('landscape',{'width':802,'height':360})]:
                phone=browser.new_page(viewport=size,has_touch=True,locale='pl-PL')
                phone.on('pageerror',lambda e:errors.append(str(e)))
                phone.goto(url,wait_until='load',timeout=180000);ready(phone);enter(phone)
                assert phone.locator('#archive06').evaluate("(e)=>e.getBoundingClientRect().right<=innerWidth+2")
                click('pick:fire',phone);d=phone.locator('#p06Mobile[open]');assert d.is_visible()
                assert d.evaluate("(e)=>e.getBoundingClientRect().width<=innerWidth+2 && e.getBoundingClientRect().height<=innerHeight+2")
                d.screenshot(path=str(out/('22-'+mode+'-detail.png')))
                click('close',phone)
                phone.screenshot(path=str(out/('22-'+mode+'-catalog.png')))
                phone.close()
        check(22,'mobile-both-orientations',t22)
        def t23():
            page.emulate_media(reduced_motion='reduce')
            click('pick:fire');click('version:1')
            assert page.locator('#p06Image img').evaluate("(e)=>getComputedStyle(e).animationName")=='none'
            page.emulate_media(reduced_motion='no-preference')
        check(23,'reduced-motion',t23)
        def t24():
            ensure_clear();click('pick:fire');click('version:2')
            select('colSort','wins');select('p06Size','small')
            page.locator('#p06List').evaluate('(e)=>e.scrollTop=180');page.wait_for_timeout(300)
            before=snap()['collection'];assert before['scroll']>0
            page.reload(wait_until='load',timeout=180000);ready(page);enter(page)
            after=snap()['collection']
            for k in ['selected','version','sort','size','scroll']:assert before[k]==after[k],(k,before[k],after[k])
            assert page.evaluate('JSON.parse(localStorage.getItem("bvb.qa.remaster.v35.nexus-test")).coins')==32100
        check(24,'view-state-and-progress-preservation',t24)
        assert not errors,errors
    finally:
        (out/'checks.json').write_text(json.dumps({'checks':report,'js_errors':errors},indent=2,ensure_ascii=False))
        ctx.close();browser.close()
