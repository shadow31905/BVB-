from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
errors=[];results=[]
def mark(x):results.append(x);print('PASS:',x,flush=True)
def context_for(browser,w=1280,h=720,touch=False,fixture=None):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    if fixture is not None:
        c.add_init_script("if(window===top&&!localStorage.getItem('stageIIQASeeded')){localStorage.setItem("+json.dumps(KEY)+","+json.dumps(json.dumps(fixture))+");localStorage.setItem('stageIIQASeeded','1')}")
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    return c,p
def home(p):
    p.goto(URL,wait_until='load',timeout=90000)
    p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    p.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(p):
    p.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=p.frame_locator('.ngarcframe')
    f.locator('[data-game='+GAME+']').click(timeout=15000)
    f.locator(PANEL).wait_for()
    return f
def snap(f):return f.locator(PANEL).evaluate('()=>arcade.snapshot().'+GAME)
def screenshot(f,name):f.locator(PANEL).screenshot(path=str(OUT/(name+'.png')))
def mobile(p,f):
    p.wait_for_function("""key=>{let e=document.querySelector('.ngarcframe.'+key+'-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""",arg=GAME,timeout=15000)
def match(p):
    home(p)
    p.locator('#orbit61 [data-planet=arena]').click()
    p.locator('[data-context06=progress]').click();p.locator('[data-rule06=classic]').click()
    p.locator('#matchStart').click();p.locator('[data-draft]').first.click()
    p.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    p.locator('#ngArc').click()
    f=p.frame_locator('.arc-frame');f.locator('[data-game='+GAME+']').click();f.locator(PANEL).wait_for()
    return f
def report():
    assert not errors,errors
    (OUT/'results.json').write_text(json.dumps({'tests':results,'page_errors':errors},indent=2))
    print('PASS: full browser suite',flush=True)
GAME='fruit';PANEL='#fn-panel';KEY='bvbArcade:nexus:fruit:v1';OUT=ROOT/'fruit-review';OUT.mkdir(exist_ok=True)
def start(f,mode='zen'):
    f.locator('[data-fntab=modes]').first.click();f.locator('[data-fnmode='+mode+']').click();f.locator('#fn-canvas').wait_for()
def tap(p,f,touch=False):
    b=f.locator('#fn-canvas').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    if touch:p.touchscreen.tap(x,y)
    else:p.mouse.click(x,y)
def cut_visible(p,f):
    # Use a frozen browser clock and the actual canvas projection.
    p.clock.install();p.clock.pause_at(p.evaluate('Date.now()')+100);p.clock.run_for(650)
    g=snap(f)['game'];a=next((x for x in g['fruits'] if x['kind']=='fruit' and 70<x['y']<460),None)
    assert a,g
    box=f.locator('#fn-canvas').bounding_box();sc=min(box['width']/720,box['height']/520);ox=(box['width']-720*sc)/2;oy=(box['height']-520*sc)/2
    x=box['x']+ox+a['x']*sc;y=box['y']+oy+a['y']*sc
    p.mouse.move(x-65*sc,y);p.mouse.down();p.mouse.move(x+65*sc,y,steps=6);p.mouse.up()
    assert snap(f)['game']['sliced']>=1,snap(f)
    screenshot(f,'cut')
    p.clock.resume()
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c,p=context_for(b);home(p);f=enter(p);screenshot(f,'menu')
    f.locator('[data-fntab=challenge]').click();assert f.locator('[data-fnlevel]').count()==100
    assert f.locator('[data-fnlevel="1"]').is_enabled() and f.locator('[data-fnlevel="2"]').is_disabled()
    screenshot(f,'challenges')
    f.locator('[data-fntab=trails]').click();assert f.locator('[data-fntrail]').count()==30;screenshot(f,'trails')
    f.locator('[data-fntab=scenes]').click();assert f.locator('[data-fnscene]').count()==10;f.locator('[data-fnscene="5"]').click()
    start(f);tap(p,f);cut_visible(p,f)
    f.locator('#fn-pause').click();s=snap(f)['game'];p.wait_for_timeout(350);assert snap(f)['game']['tick']==s['tick']
    f.locator('#fn-back').click();start(f);assert snap(f)['game']['sliced']==s['sliced']
    f.locator('#fn-back').click()
    for m in ['classic','arcade','training']:
        start(f,m);assert snap(f)['game']['c']['mode']==m;f.locator('#fn-back').click()
    mark('mouse swipe, geometric cut, resume, pause, 100 challenge locks, 30 trails, 10 scenes and five mode entries');c.close()
    c,p=context_for(b,fixture={'wallet':100000});home(p);f=enter(p);f.locator('[data-fntab=trails]').click();f.locator('[data-fntrail="29"]').click();assert snap(f)['equipped']==29 and 29 in snap(f)['owned'];c.close();mark('cosmetic purchase and selection')
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=context_for(b,w,h,True);home(p);f=enter(p);mobile(p,f);start(f,'training');tap(p,f,True);p.wait_for_timeout(300);assert snap(f)['game']['tick']>0;f.locator('#fn-pause').tap();screenshot(f,n);c.close();mark('real touch '+n)
    c,p=context_for(b);f=match(p);start(f,'training');tap(p,f);p.wait_for_timeout(150);p.locator('#ngArc').click();t=snap(f)['game']['tick'];p.wait_for_timeout(350);assert not snap(f)['active'] and snap(f)['game']['tick']==t;p.locator('#ngArc').click();assert snap(f)['active'];p.locator('#fightStart').click();p.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000);p.locator('#fightPause').click();assert p.evaluate('NexusCookieRoundPaused()');t=snap(f)['game']['tick'];p.wait_for_timeout(350);assert snap(f)['game']['tick']==t;mark('actual match hide/resume and round pause');c.close();b.close()
report()
