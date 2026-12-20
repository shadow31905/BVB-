from pathlib import Path
import json, math
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'flow-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
PACKS=['classic','obstacles','bridges','portals']
LEVELS={p:json.loads((ROOT/f'flow-levels-{p}.json').read_text()) for p in PACKS}
KEY='bvbArcade:nexus:flow:v1'
errors=[];results=[]
def mark(x): results.append(x);print('PASS:',x,flush=True)
def seed_all():
    return {'records':{p['id']:{'stars':3,'time':30,'moves':len(p['pairs']),'plays':1} for pack in PACKS for p in LEVELS[pack][:10]}}
def context_for(browser,w,h,touch=False,seed=False):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    if seed:
        v=json.dumps(json.dumps(seed_all()))
        c.add_init_script("if(window===top&&!localStorage.getItem('flowQASeeded')){localStorage.setItem("+json.dumps(KEY)+","+v+");localStorage.setItem('flowQASeeded','1')}")
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    return c,p
def home(page):
    page.goto(URL,wait_until='load',timeout=90000)
    page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(page):
    page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    frame=page.frame_locator('.ngarcframe')
    frame.locator('[data-game=flow]').click(timeout=15000)
    frame.locator('#f-modes').wait_for()
    return frame
def snap(f):
    return f.locator('#flow-panel').evaluate('()=>arcade.snapshot().flow')
def pick(f,pack,index=0):
    f.locator('[data-fmode=classic]').click()
    f.locator('[data-fpack='+pack+']').click()
    level=LEVELS[pack][index]
    f.locator('[data-flevel="'+level['id']+'"]').click()
    f.locator('#f-board').wait_for()
    return level
def points(f,level,route):
    # Compute screen coordinates from actual SVG transform, including iframe offset.
    board=f.locator('#f-board')
    xy=board.evaluate("""(e,a)=>{const level=NexusFlowLevels.find(p=>p.id===a.id),g=NexusFlowCore.graph(level),m=e.getScreenCTM();return a.route.map(v=>{const n=g.nodes[v],p=new DOMPoint(3+(n.x+.5)*20,3+(n.y+.5)*20).matrixTransform(m);return [p.x,p.y]})}""",{'id':level['id'],'route':route})
    bb=board.bounding_box()
    local=board.evaluate('e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y}}')
    return [(x+bb['x']-local['x'],y+bb['y']-local['y']) for x,y in xy]
def drag(page,f,level,route,cdp=None):
    xy=points(f,level,route)
    if cdp:
        def touch(kind,pt=None):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if pt is None else [{'x':pt[0],'y':pt[1],'id':0}]})
        touch('touchStart',xy[0])
        for pt in xy[1:]: touch('touchMove',pt);page.wait_for_timeout(24)
        touch('touchEnd')
    else:
        page.mouse.move(*xy[0]);page.mouse.down()
        for pt in xy[1:]: page.mouse.move(*pt);page.wait_for_timeout(12)
        page.mouse.up()
def solve_ui(page,f,level,cdp=None):
    for i,route in enumerate(level['solution']):
        drag(page,f,level,route,cdp)
        state=snap(f);assert state['linked']==i+1,(level['id'],i,state['linked'],state['game']['paths'][i],route)
    f.locator('#f-result').wait_for()
    state=snap(f);assert state['finished'] and state['stars']==3 and state['coverage']==1,state
def visible(f,s):
    return f.locator(s).evaluate("""e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    context,page=context_for(browser,1280,720)
    home(page);f=enter(page)
    assert f.locator('[data-fmode]').count()==5
    assert f.locator('[data-fpack]').count()==4
    assert f.locator('[data-flevel]').count()==125
    assert f.locator('[data-flevel]').nth(1).is_disabled()
    f.locator('#flow-panel').screenshot(path=str(OUT/'catalog.png'))
    # Actual pointer interactions and save/restore before finishing.
    level=pick(f,'classic')
    route=level['solution'][0]
    drag(page,f,level,route[:2]);before=snap(f)['game']['paths']
    assert len(before[0])==2
    f.locator('#f-undo').click();assert snap(f)['game']['paths'][0]==[]
    f.locator('#f-redo').click();assert snap(f)['game']['paths']==before
    f.locator('#f-pause').click();t=snap(f)['game']['seconds'];page.wait_for_timeout(400);assert snap(f)['game']['seconds']==t
    f.locator('#f-pause').click();f.locator('#f-back').click()
    pick(f,'classic');assert snap(f)['game']['paths']==before
    # Fresh replay for 3-star efficiency.
    f.locator('#f-reset').click();f.locator('#f-back').click()
    page.evaluate("localStorage.removeItem("+json.dumps(KEY)+")")
    home(page);f=enter(page);level=pick(f,'classic')
    f.locator('#f-board').evaluate("""()=>{window.__flowAudio=[];const AC=window.AudioContext||window.webkitAudioContext;if(AC){const old=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=old.call(this),start=o.start;o.start=function(...args){window.__flowAudio.push(o.frequency.value);return start.apply(o,args)};return o}}}""")
    solve_ui(page,f,level)
    assert f.locator('#f-board').evaluate('()=>window.__flowAudio.length>0')
    f.locator('#flow-panel').screenshot(path=str(OUT/'classic-result.png'))
    assert snap(f)['records'][level['id']]['stars']==3
    f.locator('#f-next').click();assert snap(f)['levelId']==LEVELS['classic'][1]['id']
    f.locator('#f-hint-next').click();assert snap(f)['game']['hints']==1
    assert f.locator('.flow-hint').count()>0
    f.locator('#f-hint-segment').click();assert snap(f)['game']['hints']==2
    f.locator('#f-hint-route').click();assert snap(f)['linked']>=1
    f.locator('#f-back').click();f.locator('#f-hints-enabled').uncheck()
    pick(f,'classic',1);assert f.locator('#f-hint-next').is_disabled()
    f.locator('#f-back').click();f.locator('#f-hints-enabled').check()
    f.locator('#f-back').click();f.locator('[data-game=flow]').wait_for()
    home(page);f=enter(page);assert f.locator('[data-flevel]').nth(1).is_enabled()
    pick(f,'classic',1);assert snap(f)['linked']>=1
    mark('desktop pointer, completion, stars, unlock, undo/redo, pause, persistence, three hints, hint disable, audio output')
    context.close()
    # Independent QA profile unlocks mechanics without changing production save.
    context,page=context_for(browser,1280,720,seed=True)
    home(page);f=enter(page)
    for pack in PACKS:
        level=pick(f,pack)
        f.locator('#flow-panel').screenshot(path=str(OUT/(pack+'-initial.png')))
        solve_ui(page,f,level)
        f.locator('#f-result-menu').click()
    for mode in ['timed','endless','daily','special']:
        f.locator('[data-fmode='+mode+']').click();f.locator('#f-launch').click()
        s=snap(f);assert s['mode']==mode and s['levelId']
        p=next(x for arr in LEVELS.values() for x in arr if x['id']==s['levelId'])
        if mode=='special': assert f.locator('#f-hint-route').is_disabled()
        if mode=='timed':
            # Verify real countdown movement.
            before=f.locator('#f-time').inner_text();page.wait_for_timeout(1300)
            assert f.locator('#f-time').inner_text()!=before
        if mode in ['endless','special']:
            solve_ui(page,f,p);f.locator('#f-next').click();assert snap(f)['score']==1 and snap(f)['levelId']!=p['id']
        f.locator('#flow-panel').screenshot(path=str(OUT/(mode+'.png')))
        f.locator('#f-back').click()
    mark('all four mechanics via actual pointer, five modes, timed countdown, endless and special progression')
    context.close()
    for name,w,h in [('portrait',390,844),('landscape',820,390)]:
        context,page=context_for(browser,w,h,touch=True,seed=True)
        home(page);f=enter(page)
        page.wait_for_function("""()=>{let e=document.querySelector('.ngarcframe.flow-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""")
        level=pick(f,'classic')
        for s in ['#f-back','#f-pause','#f-sound','#f-board','#f-undo','#f-redo','#f-hint-next','#f-hint-route']:
            assert visible(f,s),(name,s)
        cdp=context.new_cdp_session(page)
        drag(page,f,level,level['solution'][0],cdp)
        assert snap(f)['linked']==1
        page.screenshot(path=str(OUT/(name+'.png')))
        f.locator('#f-sound').tap();assert f.locator('#f-sound').get_attribute('aria-pressed')=='false'
        f.locator('#f-sound').tap();assert f.locator('#f-sound').get_attribute('aria-pressed')=='true'
        f.locator('#f-back').tap();f.locator('#f-back').tap();f.locator('[data-game=flow]').wait_for()
        assert page.locator('.ngarcframe.flow-open').count()==0
        mark('mobile real touch drag, full viewport, sound toggle and exit '+name)
        context.close()
    browser.close()
assert not errors,errors
(OUT/'results.json').write_text(json.dumps({'tests':results,'page_errors':errors},indent=2))
print('PASS: Flow Free full browser acceptance')
