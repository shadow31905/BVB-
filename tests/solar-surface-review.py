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
def point(f,x,y):
    el=f.locator('#rf-canvas');el.scroll_into_view_if_needed();b=el.bounding_box();s=min(b['width']/1600,b['height']/900)
    return (b['x']+(b['width']-1600*s)/2+x*s,b['y']+(b['height']-900*s)/2+y*s)
def put(p,f,k,x,y,touch=False):
    n=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
    f.locator('#rf-search').fill(n)
    b=f.locator('#rf-list [data-rxelement="'+k+'"]')
    b.tap() if touch else b.click()
    X,Y=point(f,x,y);p.touchscreen.tap(X,Y) if touch else p.mouse.click(X,Y)
def globe_point(f,u,v):
    el=f.locator('#rf-globe');el.scroll_into_view_if_needed();b=el.bounding_box();r=min(b['width']*.38,b['height']*.44)
    return (b['x']+b['width']*.5+u*r,b['y']+b['height']*.53+v*r)
def shot(f,n):f.locator('#rx-panel').screenshot(path=str(OUT/('surface-'+n+'.png')))
def context(b,w=1280,h=720,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch)
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)));return c,p
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    for n,w,h,touch in [('desktop',1280,720,False),('portrait',390,844,True),('landscape',820,390,True)]:
        c,p=context(b,w,h,touch);f=enter(p)
        def click(id):
            el=f.locator(id);el.tap() if touch else el.click()
        def mark(u,v):
            x,y=globe_point(f,u,v);p.touchscreen.tap(x,y) if touch else p.mouse.click(x,y)
        click('#rf-pause');click('#rf-guide-action')
        for k in ['gravity','water','dust','stone']:put(p,f,k,800,450,touch)
        a=state(f)['field']['objects'][0];assert a['type']=='oceanworld'
        ident=a['id'];click('#rf-surface');assert state(f)['surface']['selected']==ident
        f.locator('#rf-globe').wait_for();p.wait_for_timeout(450);shot(f,n+'-ocean')
        click('#rf-tool-cold');mark(-.28,-.10);p.wait_for_timeout(350)
        st=state(f);assert st['field']['objects'][0]['type']=='iceworld' and st['field']['objects'][0]['id']==ident,st
        assert st['surface']['regions'][0][1][0]['tool']=='cold'
        assert len(st['field']['objects'])==1;shot(f,n+'-ice')
        if not touch:
            yaw=st['surface']['yaw'];X,Y=globe_point(f,0,0);p.mouse.move(X,Y);p.mouse.down();p.mouse.move(X+85,Y+20,steps=12);p.mouse.up()
            assert abs(state(f)['surface']['yaw']-yaw)>.3
        click('#rf-tool-heat');mark(.24,.17);p.wait_for_timeout(400)
        st=state(f);assert st['field']['objects'][0]['type']=='oceanworld';assert len(st['surface']['regions'][0][1])==2
        shot(f,n+'-heated')
        click('#rf-surface-back');assert state(f)['surface']['selected'] is None;assert f.locator('#rf-tool-attract').is_enabled()
        assert len(state(f)['field']['objects'])==1
        click('#ss-back');f.locator('[data-ssnew=reactions]').click();f.locator('#rf-canvas').wait_for()
        assert len(state(f)['surface']['regions'][0][1])==2 and state(f)['field']['objects'][0]['id']==ident
        print('PASS: same-object globe camera, cold/heat transformations, local marks, map return and persistence '+n,flush=True)
        c.close()
    b.close()
assert not errors,errors
print('PASS: spherical camera browser acceptance',flush=True)
