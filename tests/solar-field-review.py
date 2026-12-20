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
    f.locator('#rf-canvas').wait_for()
    return f
def state(f):return f.locator('#rx-panel').evaluate('()=>arcade.snapshot().solar.reactions')
def shot(f,n):f.locator('#rx-panel').screenshot(path=str(OUT/('field-'+n+'.png')))
def point(f,x,y):
    el=f.locator('#rf-canvas');b=el.bounding_box();s=min(b['width']/1600,b['height']/900)
    return (b['x']+(b['width']-1600*s)/2+x*s,b['y']+(b['height']-900*s)/2+y*s)
def select(f,k,touch=False):
    n=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
    f.locator('#rf-search').fill(n)
    b=f.locator('#rf-list [data-rxelement="'+k+'"]')
    b.tap() if touch else b.click()
def place(p,f,k,x,y,touch=False):
    select(f,k,touch);f.locator('#rf-canvas').scroll_into_view_if_needed();X,Y=point(f,x,y)
    p.touchscreen.tap(X,Y) if touch else p.mouse.click(X,Y)
def field(f):return state(f)['field']
def chain(p,f,seq,x,y):
    for k in seq:place(p,f,k,x,y)
    return field(f)
def drag(p,x,y,X,Y):
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(X,Y,steps=14);p.mouse.up()
def context(b,w=1280,h=720,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch)
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));return c,p
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c,p=context(b);home(p);f=enter(p);assert state(f)['tab']=='field'
    f.locator('#rf-pause').click()
    place(p,f,'dust',350,360);place(p,f,'water',350,360)
    assert len(field(f)['objects'])==2 and field(f)['objects'][0]['pending']
    place(p,f,'stone',350,360);shot(f,'three-components')
    place(p,f,'gravity',350,360);assert field(f)['objects'][0]['type']=='rockplanet'
    chain(p,f,['gravity','water','dust','stone'],1200,480)
    assert [o['type'] for o in field(f)['objects']]==['rockplanet','oceanworld']
    assert len(state(f)['multiHistory'])==2
    shot(f,'reverse-order')
    chain(p,f,['dust','water','metal'],760,180)
    assert len(field(f)['objects'])==5 and all(o['parent'] is None for o in field(f)['objects'])
    # Actual independent body drag onto the base.
    place(p,f,'stone',470,720);place(p,f,'dust',180,720)
    f.locator('#rf-hand').click();X,Y=point(f,180,720);x,y=point(f,470,720);drag(p,X,Y,x,y)
    assert any(o['type']=='regolith' for o in field(f)['objects'])
    # Actual palette drag onto empty board.
    f.locator('#rf-search').fill('Lód')
    el=f.locator('#rf-list [data-rxelement=ice]');el.scroll_into_view_if_needed();bb=el.bounding_box()
    X,Y=point(f,1050,750);drag(p,bb['x']+bb['width']/2,bb['y']+bb['height']/2,X,Y)
    assert any(o['type']=='ice' for o in field(f)['objects'])
    shot(f,'objects')
    f.locator('[data-rxtab=history]').click()
    assert f.locator('[data-rxhistory="dust+water+stone+gravity"]').count()==1
    assert f.locator('[data-rxhistory="gravity+water+dust+stone"]').count()==1
    f.locator('[data-rxtab=tree]').click();assert f.locator('[data-rxnode=rockplanet]').count()==1;shot(f,'graph')
    f.locator('[data-rxtab=field]').click()
    saved=field(f)['objects'];hist=state(f)['timeline']
    f.locator('#ss-back').click();f.locator('[data-ssnew=reactions]').click()
    assert field(f)['objects']==saved and state(f)['timeline']==hist
    t=field(f)['tick'];f.locator('#rf-step').click();assert field(f)['tick']==t+1
    f.locator('#rf-pause').click();p.wait_for_timeout(300);assert field(f)['tick']>t+1
    f.locator('#rf-pause').click();t=field(f)['tick'];p.wait_for_timeout(250);assert field(f)['tick']==t
    print('PASS: open-map actual placement, 4-component reversed outcomes, mismatch retains objects, mouse body and palette dragging, shared graph/history, persistence and pause/step',flush=True)
    c.close()
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=context(b,w,h,True);home(p);f=enter(p);f.locator('#rf-pause').tap()
        place(p,f,'water',800,450,True);place(p,f,'stone',800,450,True);place(p,f,'cold',800,450,True)
        assert len(field(f)['objects'])==1 and field(f)['objects'][0]['type']=='glacier',field(f)
        shot(f,n);print('PASS: actual field touch '+n,flush=True);c.close()
    b.close()
assert not errors,errors
print('PASS: open-field browser acceptance',flush=True)
