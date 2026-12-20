import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1]
out=Path('market062-stage2-review');out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':900},locale='pl-PL')
    pg=ctx.new_page()
    errors=[]
    pg.on('pageerror',lambda e: errors.append(str(e)))
    def ready(page):
        page.goto(url,wait_until='load',timeout=180000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=30000)
        page.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
        page.wait_for_function('window.NexusMarket062')
        if page.evaluate('window.NexusOrbit61.motion'):
            page.locator('#orbit61 [data-motion]').click()
    def enter(page,id):
        page.locator('#orbit61 [data-planet="'+id+'"]').click()
        page.locator('#page .p55hero').wait_for()
        assert page.evaluate('window.NexusPremium55.module')==id
    def home(page=pg):
        page.locator('#page #back:visible, .nghome:visible').first.click()
        page.locator('#orbit61 .o61-stage').wait_for()
    def act(a,page=pg):
        page.locator('[data-market="'+a+'"]:visible').first.click()
    def snap(page=pg):
        return page.evaluate('window.NexusMarket062.snapshot')
    def balance(page=pg):
        return page.evaluate('({coins:state.coins,gems:state.gems,arcade:state.arcadePoints,balls:[...state.balls],dupes:{...state.extras.dupes}})')
    def check(i,label,fn):
        try:
            fn()
            pg.screenshot(path=str(out/('%02d-%s.png'%(i,label))),full_page=True)
            results.append({'id':i,'test':label,'result':'PASS'})
            print('PASS',i,label,flush=True)
        except Exception as e:
            results.append({'id':i,'test':label,'result':'FAIL','error':str(e)})
            pg.screenshot(path=str(out/('%02d-failed.png'%i)),full_page=True)
            raise
        finally:
            (out/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
    ready(pg)
    key='bvb.qa.remaster.v35.nexus-test'
    # Existing save, not the user's account. Funds and ownership explicitly seeded for QA only.
    pg.evaluate("""k=>{let s=JSON.parse(localStorage.getItem(k));s.coins=12000;s.gems=500;s.arcadePoints=300;
    s.extras.testV8Initialized=true;s.extras.skins=[];s.extras.evolved=['fire'];s.extras.upgrades.fire=3;s.extras.dupes.fire=5;
    s.balls=[...new Set([...s.balls,...BVB.roster.filter(p=>p.rarity==='Zwykła'||p.rarity==='Rzadka').map(p=>p.id)])];
    delete s.extras.market062;localStorage.setItem(k,JSON.stringify(s));localStorage.removeItem(k+'.p06.archive')}""",key)
    ready(pg);enter(pg,'shop')
    def t1():
        assert pg.locator('#market062').is_visible()
        assert pg.locator('.m62-card').count()==6
        assert pg.locator('.m62-card svg').count()==6
        assert len(set(pg.locator('.m62-card svg').evaluate_all("(es)=>es.map(e=>e.dataset.style)")))==6
        assert pg.locator('[data-t8open]').count()==0
        assert pg.locator('.m62-tabs button').count()==5
        assert all(pg.evaluate('id=>NexusMarket062.quote(id).odds.length==2','c'+str(i)) for i in range(6))
    check(1,'real-chest-catalog',t1)
    def t2():
        act('odds:c0')
        assert pg.locator('.m62-modal[open] .m62-pool-group').count()==2
        q=pg.evaluate("NexusMarket062.quote('c0')")
        assert pg.locator('.m62-modal[open] .m62-pool article').count()==sum(len(g['items']) for g in q['odds'])
        assert all(abs(g['items'][0]['chance']*len(g['items'])-g['chance'])<1e-10 for g in q['odds'])
        act('close')
    check(2,'actual-odds-and-pool',t2)
    def buy(id,keep=True):
        act('buy:'+id);act('confirm:'+id)
        c=snap()['chests'][-1]
        assert c['status']=='stored'
        if keep:act('close')
        return c
    def t3():
        b=balance();act('buy:c0');act('close')
        assert balance()==b
        c=buy('c0');assert balance()['coins']==b['coins']-150 and balance()['balls']==b['balls']
        assert len(snap()['chests'])==1 and c['source']=='Sklep'
        ready(pg);enter(pg,'shop')
        assert snap()['chests'][0]['id']==c['id']
    check(3,'purchase-confirm-store-reload',t3)
    def t4():
        act('inventory')
        assert pg.locator('#archive06').is_visible()
        assert pg.locator('[data-p06="category:chests"]').get_attribute('aria-pressed')=='true'
        c=snap()['chests'][0]
        pg.locator('[data-item="chest:'+c['id']+'"] button').click()
        assert c['id'] in pg.locator('#p06Detail').inner_text()
        assert 'Sklep' in pg.locator('#p06Detail').inner_text()
        pg.locator('[data-p06="open-chest:'+c['id']+'"]').click()
        assert pg.locator('.m62-modal[open]').is_visible()
        assert snap()['chests'][0]['status']=='pending'
        reward=snap()['chests'][0]['reward']
        act('close')
        ready(pg);enter(pg,'collection')
        pg.locator('[data-p06="tab:inventory"]').click()
        pg.locator('[data-p06="category:chests"]').click()
        pg.locator('[data-item="chest:'+c['id']+'"] button').click()
        pg.locator('[data-p06="open-chest:'+c['id']+'"]').click()
        assert snap()['chests'][0]['reward']==reward
        assert pg.locator('#m62RewardPanel').is_visible()
        assert pg.locator('.m62-reward img').evaluate('(e)=>e.complete&&e.naturalWidth>0')
        act('claim:'+c['id']+':keep')
        assert balance()['dupes'][reward['id']]>=1
        act('close')
        pg.locator('[data-item="chest:'+c['id']+'"]').wait_for(state='detached',timeout=3000)
        assert snap()['chests'][0]['status']=='claimed'
    check(4,'inventory-open-interrupt-resume-keep',t4)
    def t5():
        home();enter(pg,'shop');c=buy('c0',False);act('open:'+c['id'])
        if pg.locator('[data-market="skip:'+c['id']+'"]').count():act('skip:'+c['id'])
        r=snap()['chests'][-1]['reward'];q=balance()['coins']
        act('claim:'+c['id']+':coins')
        assert balance()['coins']==q+(25 if r['rarity']=='Zwykła' else 45)
        assert pg.locator('.m62-success').is_visible();act('close')
        assert snap()['chests'][-1]['status']=='claimed'
    check(5,'immediate-open-duplicate-exchange',t5)
    def t6():
        act('tab:cosmetic');b=balance()['gems'];c=buy('cosmetic',False);act('open:'+c['id'])
        if pg.locator('[data-market="skip:'+c['id']+'"]').count():act('skip:'+c['id'])
        act('claim:'+c['id']+':take');act('close')
        assert balance()['gems']==b-80
        assert pg.evaluate('state.extras.skins.length')==1
        act('history')
        assert pg.locator('.m62-history [data-history=claimed]').count()==3
        assert pg.locator('.m62-history [data-history=acquired]').count()==3
        act('close')
    check(6,'cosmetic-earned-currency-and-history',t6)
    def t7():
        for label,size in [('portrait',{'width':390,'height':844}),('landscape',{'width':802,'height':360})]:
            phone=browser.new_page(viewport=size,has_touch=True,locale='pl-PL')
            phone.on('pageerror',lambda e:errors.append(str(e)))
            ready(phone);enter(phone,'shop')
            assert phone.locator('#market062').evaluate('(e)=>e.scrollWidth<=e.clientWidth+2 && e.getBoundingClientRect().right<=innerWidth+2'),label
            phone.screenshot(path=str(out/('07-'+label+'.png')),full_page=True)
            phone.close()
    check(7,'mobile-layout',t7)
    assert not errors,errors
    ctx.close();browser.close()
