from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'solar-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
errors=[]
def enter(p):
    p.goto(URL,wait_until='load',timeout=90000)
    p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    p.locator('.nxintro').wait_for(state='hidden',timeout=15000)
    p.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=p.frame_locator('.ngarcframe')
    f.locator('[data-game=solar]').click(timeout=15000)
    f.locator('[data-ssnew=reactions]').click()
    f.locator('#rf-canvas').wait_for()
    return f
def state(f):return f.locator('#rx-panel').evaluate('()=>arcade.snapshot().solar.reactions')
def shot(f,n):f.locator('#rx-panel').screenshot(path=str(OUT/('play-'+n+'.png')))
def point(f,x,y):
    el=f.locator('#rf-canvas');el.scroll_into_view_if_needed();b=el.bounding_box();s=min(b['width']/1600,b['height']/900)
    return (b['x']+(b['width']-1600*s)/2+x*s,b['y']+(b['height']-900*s)/2+y*s)
def put(p,f,k,x,y,touch=False):
    n=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
    f.locator('#rf-search').fill(n)
    b=f.locator('#rf-list [data-rxelement="'+k+'"]')
    b.tap() if touch else b.click()
    X,Y=point(f,x,y);p.touchscreen.tap(X,Y) if touch else p.mouse.click(X,Y)
def click(p,f,x,y,touch=False):
    X,Y=point(f,x,y);p.touchscreen.tap(X,Y) if touch else p.mouse.click(X,Y)
def drag(p,x,y,X,Y):
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(X,Y,steps=14);p.mouse.up()
def context(b,w=1280,h=720,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch)
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));return c,p
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c,p=context(b);f=enter(p)
    assert state(f)['play']['stage']==0 and 'Samouczek' in f.locator('#rf-guide-title').inner_text()
    f.locator('#rf-pause').click();shot(f,'welcome')
    put(p,f,'stone',650,450);assert state(f)['play']['stage']==1
    put(p,f,'dust',350,450);assert state(f)['play']['stage']==2
    shot(f,'two-bodies')
    f.locator('#rf-hand').click();a=point(f,350,450);z=point(f,650,450);drag(p,*a,*z)
    assert state(f)['play']['stage']==3,state(f)
    f.locator('#rf-tool-gravity').click();click(p,f,650,450)
    assert state(f)['play']['stage']==4,state(f)
    f.locator('#rf-focus').click();assert state(f)['play']['stage']==5;shot(f,'focus')
    f.locator('#rf-surface').click();assert state(f)['play']['stage']==6
    f.locator('#rf-tool-light').click();b0=f.locator('#rf-globe').bounding_box();p.mouse.click(b0['x']+b0['width']*.50,b0['y']+b0['height']*.53)
    assert state(f)['play']['guideDone'];f.locator('#rf-surface-back').click()
    f.locator('#rf-fit').click();f.locator('#rf-hand').click()
    f.locator('#rf-mission').select_option('reverse');f.locator('#rf-mission-start').click()
    f.locator('#rf-hint').click();assert f.locator('#rf-mission-hint').is_visible()
    for k in ['dust','water','stone','gravity']:put(p,f,k,300,200)
    assert len(state(f)['play']['seen'])==1
    for k in ['gravity','water','dust','stone']:put(p,f,k,1200,420)
    assert 'reverse' in state(f)['play']['completed'],state(f)
    shot(f,'two-worlds')
    f.locator('#rf-tool-cold').click();click(p,f,1200,420)
    assert any(o['type']=='iceworld' for o in state(f)['field']['objects'])
    f.locator('#rf-tool-heat').click();click(p,f,1200,420)
    assert any(o['type']=='oceanworld' for o in state(f)['field']['objects'])
    f.locator('#rf-focus').click();shot(f,'planet-closeup')
    f.locator('#rf-fit').click();f.locator('#rf-tool-attract').click();click(p,f,800,400)
    assert any(abs(o['vx'])+abs(o['vy'])>0 for o in state(f)['field']['objects'])
    f.locator('#rf-tool-stop').click();click(p,f,650,450)
    a=next(o for o in state(f)['field']['objects'] if o['type']=='asteroid');assert a['vx']==a['vy']==0
    f.locator('#ss-back').click();f.locator('[data-ssnew=reactions]').click()
    assert state(f)['play']['guideDone'] and 'reverse' in state(f)['play']['completed']
    f.locator('#rf-guide-action').click();assert state(f)['play']['stage']==0
    f.locator('#rf-guide-action').click();assert state(f)['play']['guideDone']
    print('PASS: real seven-step tutorial, tool contact, focus, multi-order mission, heat/cold transformation, forces, persistence and restart/skip',flush=True)
    c.close()
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=context(b,w,h,True);f=enter(p);f.locator('#rf-pause').tap()
        put(p,f,'stone',800,450,True);assert state(f)['play']['stage']==1
        f.locator('#rf-guide-action').tap()
        f.locator('#rf-tool-gravity').tap();click(p,f,800,450,True)
        assert any(o['type']=='asteroid' for o in state(f)['field']['objects'])
        f.locator('#rf-focus').tap();shot(f,n);print('PASS: touch tools and onboarding '+n,flush=True);c.close()
    b.close()
assert not errors,errors
print('PASS: Solar Lab guided browser acceptance',flush=True)
