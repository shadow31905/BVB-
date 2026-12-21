from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'matter-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
KEY='nexus:matter:r6'
errors=[]
def home(page):
    page.goto(URL,wait_until='load',timeout=90000)
    page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(page,outer='.ngarcframe'):
    if outer=='.ngarcframe':page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=page.frame_locator(outer);f.locator('[data-game=matter]').click(timeout=15000)
    m=f.frame_locator('#mt-frame');m.locator('#screen').wait_for(timeout=15000)
    return f,m
def state(m):return m.locator('#screen').evaluate('()=>NexusMatter.snapshot()')
def tick(m):return m.locator('#screen').evaluate('()=>NexusMatter.engine.tick')
def wait_allowed(m,v):
    import time
    deadline=time.monotonic()+6
    while time.monotonic()<deadline:
        if m.locator('#screen').evaluate('()=>NexusMatter.snapshot().hostAllowed')==v:return
        time.sleep(.08)
    raise AssertionError('Host gate did not change: '+str(v))
def mark(s):print('PASS: '+s,flush=True)
def draw(p,m,mat,x,y,touch=False):
    m.locator('#all').click()
    m.locator('#search').fill('')
    b=m.locator('[data-mat="'+mat+'"]');b.tap() if touch else b.click()
    el=m.locator('#screen');el.scroll_into_view_if_needed();box=el.bounding_box();s=min(box['width']/320,box['height']/180)
    X=box['x']+(box['width']-320*s)/2+x*s;Y=box['y']+(box['height']-180*s)/2+y*s
    p.touchscreen.tap(X,Y) if touch else p.mouse.click(X,Y)
def ctx(b,w=1280,h=800,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));return c,p
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    c,p=ctx(b);home(p);f,m=enter(p);wait_allowed(m,True)
    p.wait_for_timeout(1500)
    assert 'matter' in f.locator('#mt-panel').evaluate('()=>arcade.roster.map(x=>x.id)')
    m.locator('#pause').click();m.locator('#clear').click()
    draw(p,m,'sand',80,70);draw(p,m,'water',200,70)
    m.locator('#speed').select_option('2');m.locator('#viewMode').select_option('thermal')
    m.locator('#save').click();assert m.locator('#saveState').inner_text()=='Zapis lokalny ✓'
    saved=state(m);assert saved['paused'];assert m.locator('#screen').evaluate('()=>{const s=NexusMatter.snapshot(),u=NexusMatter.unpack(JSON.parse(NexusMatter.serialize(s)));return Object.keys(s.engine).every(k=>JSON.stringify(s.engine[k])===JSON.stringify(u.engine[k]))}');assert p.evaluate('(k)=>!!localStorage.getItem(k)',KEY)
    p.screenshot(path=str(OUT/'matter-in-nexus.png'))
    f.locator('#mt-back').click();f.locator('[data-game=matter]').wait_for();f.locator('[data-game=matter]').click();wait_allowed(m,True)
    assert state(m)['engine']==saved['engine']
    home(p);f,m=enter(p);wait_allowed(m,True);assert state(m)==saved
    mark('real NEXUS catalog, native localStorage, close/reopen and full reload')
    # R4 UI and real IndexedDB within the actual nested Arcade iframe.
    m.locator('#encyclopedia').click()
    assert m.locator('[data-ency]').count()==220
    m.locator('#encySearch').fill('Bramka')
    assert set(m.locator('[data-ency]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.ency)'))=={'gateAnd','gateOr','gateNot','gateXor'}
    m.locator('#encySearch').fill('NAND')
    assert m.locator('[data-ency=gateNand]').count()==1
    m.locator('#encySearch').fill('Bramka')
    m.locator('[data-ency=gateXor]').click()
    assert 'dokładnie jedno' in m.locator('#encyDetail').inner_text()
    p.screenshot(path=str(OUT/'matter-r61-encyclopedia.png'))
    m.locator('#encyClose').click()
    m.locator('#windDir').select_option('1,0')
    m.locator('#windPower').fill('75')
    assert state(m)['engine']['windX']==.75
    m.locator('#worlds').click()
    m.locator('#worldName').fill('Plan testowy A')
    m.locator('#worldSave').click()
    m.locator('.world-row').filter(has_text='Plan testowy A').wait_for()
    m.locator('#worldClose').click()
    m.locator('#clear').click()
    draw(p,m,'sand',150,70)
    m.locator('#worlds').click()
    m.locator('#worldName').fill('Plan testowy B')
    m.locator('#worldSave').click()
    m.locator('.world-row').filter(has_text='Plan testowy B').wait_for()
    assert m.locator('.world-row').count()==2
    p.screenshot(path=str(OUT/'matter-r61-worlds.png'))
    m.locator('#worldClose').click()
    m.locator('#save').click()
    home(p);f,m=enter(p);wait_allowed(m,True)
    m.locator('#worlds').click()
    row=m.locator('.world-row').filter(has_text='Plan testowy A')
    row.wait_for()
    assert m.locator('.world-row').count()==2
    m.locator('#worldName').fill('Zmieniona nazwa A')
    row.locator('[data-world-action=rename]').click()
    row=m.locator('.world-row').filter(has_text='Zmieniona nazwa A')
    row.wait_for()
    with p.expect_download() as dl:row.locator('[data-world-action=export]').click()
    file=OUT/'matter-r61-world-export.json';dl.value.save_as(file)
    row.locator('[data-world-action=load]').click()
    m.locator('#worldDrawer').wait_for(state='hidden')
    assert state(m)['engine']['windX']==.75
    assert m.locator('#screen').evaluate('()=>NexusMatter.engine.count()[Matter.ID.water]')>0
    m.locator('#clear').click()
    m.locator('#importFile').set_input_files(file)
    p.wait_for_timeout(500)
    assert state(m)['engine']['windX']==.75
    assert m.locator('#screen').evaluate('()=>NexusMatter.engine.count()[Matter.ID.water]')>0
    m.locator('#worlds').click()
    m.locator('.world-row').filter(has_text='Plan testowy B').wait_for()
    p.once('dialog',lambda d:d.accept())
    m.locator('.world-row').filter(has_text='Plan testowy B').locator('[data-world-action=delete]').click()
    m.locator('.world-row').filter(has_text='Plan testowy B').wait_for(state='detached')
    assert m.locator('.world-row').count()==1
    m.locator('#worldClose').click()
    mark('R4 actual IndexedDB: 2 worlds, reload, rename, export/import, individual deletion, wind and 220 encyclopedia entries')
    # R6.1 actual in-game memory example, through the nested Arcade UI.
    m.locator('#r6Open').click();m.locator('#r6Demo2').click()
    m.locator('#r6ResetView').click()
    p.wait_for_timeout(500)
    def ram():
        return m.locator('#screen').evaluate("()=>{let e=NexusMatter.engine,i=e.idx(140,120);return [e.mem(i).byteMem?.[12],e.events.memoryWrite||0]}")
    assert ram()==[0,0],ram()
    m.locator('[data-tool=toggle]').click()
    el=m.locator('#screen');el.scroll_into_view_if_needed();box=el.bounding_box();sc=min(box['width']/320,box['height']/180)
    p.mouse.click(box['x']+(box['width']-320*sc)/2+140.5*sc,box['y']+(box['height']-180*sc)/2+133.5*sc)
    p.wait_for_timeout(500)
    assert ram()==[65,1],ram()
    f.locator('#mt-back').click();f.locator('[data-game=matter]').click();wait_allowed(m,True)
    assert ram()==[65,1],ram()
    mark('R6.1 memory writes through actual Arcade controls and survives close/reopen')
    m.locator('#scenes').click();m.locator('[data-scene=parallel]').click()
    p.wait_for_timeout(2600);p.screenshot(path=str(OUT/'matter-parallel.png'))
    m.locator('#pause').click();m.locator('#viewMode').select_option('thermal');p.screenshot(path=str(OUT/'matter-thermal.png'))
    c.close()
    for name,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=ctx(b,w,h,True);home(p);f,m=enter(p);wait_allowed(m,True)
        p.wait_for_function("""()=>{let e=document.querySelector('.ngarcframe.matter-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""")
        m.locator('#pause').tap();m.locator('#clear').tap();draw(p,m,'sand',160,90,True)
        assert m.locator('#screen').evaluate('()=>NexusMatter.engine.count()[Matter.ID.sand]')>0
        m.locator('#undo').tap();assert m.locator('#screen').evaluate('()=>NexusMatter.engine.count()[Matter.ID.sand]')==0
        m.locator('#redo').tap();assert m.locator('#screen').evaluate('()=>NexusMatter.engine.count()[Matter.ID.sand]')>0
        p.screenshot(path=str(OUT/('matter-'+name+'.png')))
        f.locator('#mt-back').tap();assert p.locator('.ngarcframe.matter-open').count()==0
        mark('actual touch and full viewport '+name);c.close()
    c,p=ctx(b);home(p)
    p.locator('#orbit61 [data-planet=arena]').click()
    p.locator('[data-context06=progress]').click();p.locator('[data-rule06=classic]').click()
    p.locator('#matchStart').click();p.locator('[data-draft]').first.click()
    p.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    p.locator('#ngArc').click();f,m=enter(p,'.arc-frame');wait_allowed(m,True)
    p.wait_for_timeout(600);p.locator('#ngArc').click();wait_allowed(m,False);t=tick(m);p.wait_for_timeout(500);assert tick(m)==t
    p.locator('#ngArc').click();wait_allowed(m,True);p.wait_for_timeout(500);assert tick(m)>t
    p.locator('#fightStart').click();p.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000)
    p.locator('#fightPause').click();assert p.evaluate('NexusCookieRoundPaused()');wait_allowed(m,False);t=tick(m);p.wait_for_timeout(500);assert tick(m)==t
    assert m.locator('main').evaluate('(e)=>e.inert')
    p.screenshot(path=str(OUT/'matter-match-pause.png'))
    p.locator('#fightPause').click();wait_allowed(m,True);p.wait_for_timeout(400);assert tick(m)>t
    p.locator('#matchQuit').click()
    mark('actual match hide/resume, round-pause simulation and input lock');c.close();b.close()
assert not errors,errors
print('PASS: full MATTER integration acceptance',flush=True)
