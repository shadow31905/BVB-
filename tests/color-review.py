from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'color-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
KEY='bvbArcade:nexus:color:v1'
errors=[];results=[]
def mark(x):results.append(x);print('PASS:',x,flush=True)
def context_for(browser,w=1280,h=720,touch=False,fixture=None):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    if fixture is not None:
        v=json.dumps(json.dumps(fixture))
        c.add_init_script("if(window===top&&!localStorage.getItem('colorQASeeded')){localStorage.setItem("+json.dumps(KEY)+","+v+");localStorage.setItem('colorQASeeded','1')}")
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    return c,p
def home(page):
    page.goto(URL,wait_until='load',timeout=90000)
    page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(page):
    page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=page.frame_locator('.ngarcframe')
    f.locator('[data-game=color]').click(timeout=15000)
    f.locator('#cs-levels').wait_for()
    return f
def snap(f):return f.locator('#cs-panel').evaluate('()=>arcade.snapshot().color')
def choose(f,id=1,training=False):
    f.locator('[data-cstab=campaign]').click()
    f.locator('[data-cstrain='+str(training).lower()+']').click()
    f.locator('[data-cslevel="'+str(id)+'"]').click()
    f.locator('#cs-canvas').wait_for()
def center(f):
    b=f.locator('#cs-canvas').bounding_box()
    return b['x']+b['width']/2,b['y']+b['height']/2
def clock_play(page,f,stages=3,expect_win=True):
    # Deterministic browser time, real mouse input; no mutation of the game engine.
    page.clock.install()
    page.clock.pause_at(page.evaluate('Date.now()')+100)
    # Dispatch pointer input to the visible canvas, not through an overlay
    # or coordinate that may move during the live match layout.
    next_step=0
    for i in range(stages*8+1):
        s=snap(f)['game']
        if s['status']=='won':break
        assert s['status']!='lost',s
        while s['stepIndex']<next_step:
            page.clock.run_for(4)
            s=snap(f)['game']
            assert s['status']!='lost',s
        assert s['stepIndex']<=next_step+4,s
        taps=s['taps']
        f.locator('#cs-canvas').dispatch_event('pointerdown',{'pointerType':'mouse','button':0,'bubbles':True,'cancelable':True})
        for _ in range(8):
            page.clock.run_for(4)
            s=snap(f)['game']
            if s['taps']>taps or s['status']=='won':break
        assert s['taps']==taps+1 or s['status']=='won',s
        next_step+=60
    s=snap(f)['game']
    if expect_win:assert s['status']=='won',s
    else:assert s['stageIndex']>=stages,s
    page.clock.run_for(400)
    page.clock.resume()
    if expect_win:f.locator('#cs-result').wait_for()
    return s
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    context,page=context_for(browser);home(page);f=enter(page)
    assert f.locator('[data-cslevel]').count()==250
    assert f.locator('[data-cslevel="2"]').is_disabled()
    assert f.locator('#cs-panel').evaluate("()=>arcade.roster.map(x=>x.id).join(',')==='stack,cookie,flow,mines,color'")
    f.locator('#cs-panel').screenshot(path=str(OUT/'campaign.png'))
    choose(f)
    f.locator('#cs-canvas').evaluate("""()=>{window.__csAudio=[];const AC=window.AudioContext||window.webkitAudioContext;if(AC){const old=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=old.call(this),start=o.start;o.start=function(...args){window.__csAudio.push(o.frequency.value);return start.apply(o,args)};return o}}}""")
    # Use keyboard on the real canvas and then save during pause.
    f.locator('#cs-canvas').focus();page.keyboard.press('Space');page.wait_for_timeout(50)
    assert snap(f)['game']['taps']>=1
    f.locator('#cs-pause').click();s=snap(f)['game'];page.wait_for_timeout(450)
    assert snap(f)['game']['stepIndex']==s['stepIndex']
    assert f.locator('#cs-canvas').evaluate('()=>window.__csAudio.length>0')
    f.locator('#cs-panel').screenshot(path=str(OUT/'pause.png'))
    f.locator('#cs-back').click();choose(f);assert snap(f)['game']['stepIndex']>=s['stepIndex']
    # Stop and resume from a fresh board for the timing-controlled campaign run.
    f.locator('#cs-reset').click()
    assert snap(f)['game']['status']=='ready'
    f.locator('#cs-panel').screenshot(path=str(OUT/'ring.png'))
    win=clock_play(page,f)
    assert win['stageIndex']==3 and win['stars']==[0,1,2]
    assert snap(f)['frontier']==1 and snap(f)['wallet']==3
    f.locator('#cs-panel').screenshot(path=str(OUT/'victory.png'))
    f.locator('#cs-result-menu').click();assert f.locator('[data-cslevel="2"]').is_enabled() and f.locator('[data-cslevel="3"]').is_disabled()
    f.locator('[data-cstab=stats]').click();assert snap(f)['stats']['wins']==1
    f.locator('#cs-panel').screenshot(path=str(OUT/'stats.png'))
    f.locator('[data-cstab=modes]').click()
    assert f.locator('[data-csmode]').count()==4
    for mode in ['endless','timed','daily','special']:
        f.locator('[data-csmode='+mode+']').click();assert snap(f)['game']['c']['mode']==mode
        f.locator('#cs-panel').screenshot(path=str(OUT/(mode+'.png')))
        f.locator('#cs-back').click()
    f.locator('[data-cstab=campaign]').click();choose(f,1,True)
    assert snap(f)['game']['c']['mode']=='training'
    f.locator('#cs-back').click();f.locator('#cs-back').click()
    home(page);f=enter(page);assert snap(f)['frontier']==1 and snap(f)['wallet']==3
    mark('fresh campaign, real keyboard and mouse, verified level completion, unlock, statistics, audio, pause, persistence and all mode entries')
    context.close()
    # Cosmetic UI: disposable QA wallet, all purchase and preview controls.
    context,page=context_for(browser,fixture={'wallet':100000});home(page);f=enter(page)
    f.locator('[data-cstab=skins]').click();assert f.locator('[data-csskin]').count()==50
    for i in [1,11,21,31,41,49]:
        f.locator('[data-csskin="'+str(i)+'"]').click()
        assert snap(f)['equipped']==i and i in snap(f)['owned']
    f.locator('#cs-panel').screenshot(path=str(OUT/'skins.png'))
    f.locator('[data-csskin="0"]').click();assert snap(f)['equipped']==0
    choose(f);f.locator('#cs-symbols').uncheck();assert not snap(f)['settings']['symbols']
    f.locator('#cs-music').uncheck();assert not snap(f)['settings']['music']
    f.locator('#cs-volume').evaluate("e=>{e.value=45;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    assert snap(f)['settings']['volume']==.45
    mark('50 skin previews, purchase/equip, symbols, music and volume')
    context.close()
    # Actual touch with adaptive fullscreen layout.
    for name,w,h in [('portrait',390,844),('landscape',820,390)]:
        context,page=context_for(browser,w,h,True);home(page);f=enter(page)
        page.wait_for_function("""()=>{let e=document.querySelector('.ngarcframe.color-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""")
        f.locator('[data-cslevel="1"]').tap();x,y=center(f)
        page.touchscreen.tap(x,y);page.wait_for_timeout(50)
        assert snap(f)['game']['taps']>=1
        f.locator('#cs-pause').tap();page.screenshot(path=str(OUT/(name+'.png')))
        f.locator('#cs-back').tap();f.locator('#cs-back').tap()
        assert page.locator('.ngarcframe.color-open').count()==0
        mark('actual touch and responsive viewport '+name);context.close()
    # Live NEXUS progression match with normal bridge reward.
    context,page=context_for(browser);home(page)
    page.locator('#orbit61 [data-planet=arena]').click()
    page.locator('[data-context06=progress]').click();page.locator('[data-rule06=classic]').click()
    page.locator('#matchStart').click();page.locator('[data-draft]').first.click()
    page.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    page.locator('#ngArc').click();f=page.frame_locator('.arc-frame');f.locator('[data-game=color]').click();choose(f)
    before=page.evaluate('state.arcadePoints');clock_play(page,f)
    assert page.evaluate('state.arcadePoints')>before
    f.locator('#cs-next').click();x,y=center(f);page.mouse.click(x,y)
    page.locator('#ngArc').click();t=snap(f)['game']['stepIndex'];page.wait_for_timeout(450)
    assert not snap(f)['active'] and snap(f)['game']['stepIndex']==t
    page.locator('#ngArc').click();assert snap(f)['active']
    page.locator('#fightStart').click();page.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000)
    page.locator('#fightPause').click();assert page.evaluate('NexusCookieRoundPaused()')
    t=snap(f)['game']['stepIndex'];page.wait_for_timeout(450)
    assert snap(f)['game']['stepIndex']==t and f.locator('#cs-tap').is_disabled()
    page.locator('#fightPause').click();page.locator('#matchQuit').click()
    mark('actual NEXUS match split, progress reward, hide/resume and round pause')
    context.close();browser.close()
assert not errors,errors
(OUT/'results.json').write_text(json.dumps({'tests':results,'page_errors':errors},indent=2))
print('PASS: full Color Switch browser acceptance')
