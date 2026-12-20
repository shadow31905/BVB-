from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'solar-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
errors=[]
def home(p):
    p.goto(URL,wait_until='load',timeout=90000)
    p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    p.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(p):
    p.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=p.frame_locator('.ngarcframe')
    f.locator('[data-game=solar]').click(timeout=15000)
    f.locator('[data-ssnew=reactions]').click()
    f.locator('#rx-panel').wait_for();f.locator('[data-rxtab=lab]').click()
    return f
def snap(f):return f.locator('#rx-panel').evaluate('()=>arcade.snapshot().solar')
def state(f):return snap(f)['reactions']
def card(f,k):
    f.locator('#rx-search').fill('')
    f.locator('#rx-filter').select_option('')
    name=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
    f.locator('#rx-search').fill(name)
    return f.locator('#rx-shelf [data-rxelement="'+k+'"]')
def slots(f,a,b):
    f.locator('#rx-clear').click()
    card(f,a).click();card(f,b).click()
    assert state(f)['slots']==[a,b],state(f)
def finish(f):
    f.locator('#rx-combine').click()
    f.locator('#rx-combine').wait_for(state='visible')
    f.locator('#rx-panel').evaluate("()=>new Promise((resolve,reject)=>{let t=performance.now();function p(){if(!NexusReactionUI.snapshot().animating)resolve();else if(performance.now()-t>5000)reject(Error('animation stalled'));else requestAnimationFrame(p)}p()})")
    return state(f)
def drag(p,a,b):
    a.scroll_into_view_if_needed();b.scroll_into_view_if_needed()
    A=a.bounding_box();B=b.bounding_box()
    p.mouse.move(A['x']+A['width']/2,A['y']+A['height']/2);p.mouse.down()
    p.mouse.move(B['x']+B['width']/2,B['y']+B['height']/2,steps=12);p.mouse.up()
def screenshot(f,n):f.locator('#rx-panel').screenshot(path=str(OUT/('reaction-'+n+'.png')))
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c=browser.new_context(viewport={'width':1280,'height':720})
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    home(p);f=enter(p);assert len(state(f)['known'])==16 and snap(f)['mode']=='reactions' and snap(f).get('system') is None
    screenshot(f,'initial')
    f.locator('#rx-panel').evaluate("""()=>{window.__rxNotes=0;let AC=window.AudioContext||window.webkitAudioContext,old=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){window.__rxNotes++;return old.call(this)}}""")
    slots(f,'stone','dust')
    f.locator('#rx-combine').click();p.wait_for_timeout(300)
    assert state(f)['animating'];screenshot(f,'animation')
    p.wait_for_timeout(1300);assert not state(f)['animating'] and state(f)['last']['out']=='regolith'
    assert f.locator('#rx-panel').evaluate('()=>window.__rxNotes>=3')
    f.locator('#rx-swap').click();assert finish(f)['last']['out']=='dustyrock'
    screenshot(f,'reverse')
    f.locator('#rx-use').click();assert state(f)['slots']==['dustyrock',None]
    card(f,'gravity').click();assert finish(f)['last']['out']=='proto'
    slots(f,'time','metal');before=state(f);after=finish(f);assert after['last']['status']=='none' and after['history']==before['history'] and after['known']==before['known']
    assert 'Brak reakcji' in f.locator('#rx-status').inner_text()
    # Direct drag B onto A. Both visible on the first inventory page.
    f.locator('#rx-search').fill('');f.locator('#rx-filter').select_option('')
    a=f.locator('#rx-shelf [data-rxelement=ice]');b=f.locator('#rx-shelf [data-rxelement=dust]')
    drag(p,b,a);p.wait_for_timeout(1300)
    assert state(f)['last']['out']=='comet',state(f)
    # Drag to an explicit slot, preserving direction and allowing manual start.
    f.locator('#rx-clear').click();f.locator('#rx-search').fill('')
    drag(p,f.locator('#rx-shelf [data-rxelement=stone]'),f.locator('[data-rxslot="0"]'))
    assert state(f)['slots'][0]=='stone',state(f)
    f.locator('[data-rxtab=catalog]').click();assert f.locator('#rx-page [data-rxelement]').count()==87
    assert f.locator('#rx-page [data-rxelement=archive]').is_disabled()
    f.locator('#rx-page [data-rxelement=comet]').click();assert 'Kometa' in f.locator('.rx-detail').inner_text();screenshot(f,'catalog')
    f.locator('[data-rxtab=tree]').click();assert f.locator('[data-rxnode]').count()==len(state(f)['known'])
    f.locator('[data-rxnode=comet]').click();assert 'Kometa' in f.locator('.rx-detail').inner_text();screenshot(f,'tree')
    f.locator('[data-rxtab=history]').click();assert f.locator('[data-rxhistory]').count()==len(state(f)['history']);screenshot(f,'history')
    saved=state(f)['history'];f.locator('[data-rxhistory]').first.click();assert f.locator('#rx-work').is_visible()
    f.locator('#ss-back').click();assert not f.locator('#rx-panel').is_visible()
    f.locator('[data-ssnew=solar]').click();assert len(snap(f)['system']['bodies'])==12
    f.locator('#ss-back').click();f.locator('[data-ssnew=reactions]').click();f.locator('[data-rxtab=lab]').click();assert state(f)['history']==saved
    home(p);f=enter(p);assert state(f)['history']==saved
    print('PASS: actual pointer drag, ordered reverse reactions, chain, no reaction, animation, audio oscillators, catalog, graph, history, reload and independent orbital mode',flush=True)
    c.close()
    # Unlock via a disposable QA history produced by the real engine. Exercise
    # every visual family through the ordinary chamber controls and animation.
    c=browser.new_context(viewport={'width':1280,'height':720});p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));home(p);f=enter(p)
    f.locator('#rx-panel').evaluate("""()=>{let R=NexusReactions,l=new R.Lab();while(l.count<R.ELEMENTS.length){let before=l.count;for(let r of R.RECIPES)if(l.has(r.a)&&l.has(r.b)&&!l.has(r.out))l.combine(r.a,r.b);if(before===l.count)throw Error('catalog unreachable')}localStorage.setItem('bvbArcade:nexus:solar:reactions:v1',JSON.stringify(l.snapshot()))}""")
    f.locator('#ss-back').click();f.locator('[data-ssnew=reactions]').click();f.locator('[data-rxtab=lab]').click()
    family=f.locator('#rx-panel').evaluate("""()=>{let seen=new Set(),out=[];for(let r of NexusReactions.RECIPES)if(!seen.has(r.style)){seen.add(r.style);out.push(r)}return out}""")
    assert len(family)>=10
    for r in family:
        slots(f,r['a'],r['b']);v=finish(f);assert v['last']['out']==r['out'],v
    print('PASS: all '+str(len(family))+' result animation families via actual chamber controls',flush=True)
    c.close()
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c=browser.new_context(viewport={'width':w,'height':h},has_touch=True);p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));home(p);f=enter(p)
        card(f,'stone').tap();card(f,'dust').tap();f.locator('#rx-combine').tap();p.wait_for_timeout(1400)
        assert state(f)['last']['out']=='regolith';screenshot(f,n)
        print('PASS: actual touch '+n,flush=True);c.close()
    c=browser.new_context(viewport={'width':1280,'height':720});p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));home(p)
    p.locator('#orbit61 [data-planet=arena]').click();p.locator('[data-context06=progress]').click();p.locator('[data-rule06=classic]').click()
    p.locator('#matchStart').click();p.locator('[data-draft]').first.click();p.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    p.locator('#ngArc').click();f=p.frame_locator('.arc-frame');f.locator('[data-game=solar]').click();f.locator('[data-ssnew=reactions]').click();f.locator('[data-rxtab=lab]').click()
    slots(f,'stone','dust');p.locator('#ngArc').click();assert not snap(f)['active'];p.locator('#ngArc').click();assert snap(f)['active']
    p.locator('#fightStart').click();p.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000);p.locator('#fightPause').click()
    assert p.evaluate('NexusCookieRoundPaused()');f.locator('#rx-combine').wait_for();p.wait_for_timeout(200)
    assert f.locator('#rx-combine').is_disabled();assert state(f)['attempts']==0
    p.locator('#fightPause').click();p.wait_for_timeout(200);assert f.locator('#rx-combine').is_enabled()
    print('PASS: actual match host hide/resume, round-pause gate',flush=True);c.close();browser.close()
assert not errors,errors
print('PASS: reaction browser acceptance',flush=True)
