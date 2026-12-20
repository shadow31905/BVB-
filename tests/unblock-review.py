from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'unblock-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
PACKS=['classic','obstacles','locked','gates']
LEVELS={p:json.loads((ROOT/f'unblock-levels-{p}.json').read_text()) for p in PACKS}
ALL=[p for k in PACKS for p in LEVELS[k]]
KEY='bvbArcade:nexus:unblock:v1'
errors=[];results=[]
def mark(x): results.append(x);print('PASS:',x,flush=True)
def fixture(count):
    return {'records':{p['id']:{'stars':3,'time':30,'moves':p['optimal'],'plays':1} for p in ALL[:count]}}
def context_for(browser,w,h,touch=False,seed=0):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    if seed:
        v=json.dumps(json.dumps(fixture(seed)))
        c.add_init_script("if(window===top&&!localStorage.getItem('unblockQASeeded')){localStorage.setItem("+json.dumps(KEY)+","+v+");localStorage.setItem('unblockQASeeded','1')}")
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    return c,p
def home(page):
    page.goto(URL,wait_until='load',timeout=90000)
    page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(page):
    page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=page.frame_locator('.ngarcframe')
    f.locator('[data-game=unblock]').click(timeout=15000)
    f.locator('#ub-modes').wait_for()
    return f
def snap(f): return f.locator('#ub-panel').evaluate('()=>arcade.snapshot().unblock')
def pick(f,pack,index=0,mode='classic'):
    f.locator('[data-ubmode='+mode+']').click()
    f.locator('[data-ubpack='+pack+']').click()
    level=LEVELS[pack][index]
    f.locator('[data-ublevel="'+level['id']+'"]').click()
    f.locator('#ub-board').wait_for()
    return level
def points(f,level,i,to):
    board=f.locator('#ub-board')
    xy=board.evaluate("""(e,a)=>{const s=arcade.snapshot().unblock.game.pos,p=NexusUnblockLevels.find(x=>x.id===a.id),b=p.blocks[a.i],m=e.getScreenCTM();let x=4+(b.axis==='h'?s[a.i]+b.len/2:b.line+.5)*20,y=4+(b.axis==='v'?s[a.i]+b.len/2:b.line+.5)*20,d=(a.to-s[a.i])*20;return [[x,y],[x+(b.axis==='h'?d:0),y+(b.axis==='v'?d:0)]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x,p.y]})}""",{'id':level['id'],'i':i,'to':to})
    bb=board.bounding_box()
    local=board.evaluate('e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y}}')
    return [(x+bb['x']-local['x'],y+bb['y']-local['y']) for x,y in xy]
def drag(page,f,level,m,cdp=None):
    a,b=points(f,level,m['i'],m['to'])
    if cdp:
        def touch(kind,pt=None):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if pt is None else [{'x':pt[0],'y':pt[1],'id':0}]})
        touch('touchStart',a)
        for k in range(1,7): touch('touchMove',(a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6));page.wait_for_timeout(16)
        touch('touchEnd')
    else:
        page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=6);page.mouse.up()
def check_labels(f):
    bad=f.locator('#ub-board').evaluate("""e=>Array.from(e.querySelectorAll('[data-ublabel]')).filter(t=>{const a=e.querySelector('[data-ubarrow=\\"'+t.dataset.ublabel+'\\"]'),x=t.getBBox(),y=a.getBBox();return x.x<y.x+y.width&&x.x+x.width>y.x&&x.y<y.y+y.height&&x.y+x.height>y.y}).map(t=>t.dataset.ublabel)""")
    assert not bad,bad

def solve_ui(page,f,p,cdp=None):
    check_labels(f)
    for i,m in enumerate(p['solution']):
        drag(page,f,p,m,cdp)
        s=snap(f);assert s['game']['pos'][m['i']]==m['to'] and s['moves']==i+1,(p['id'],i,s)
    f.locator('#ub-result').wait_for()
    s=snap(f);assert s['finished'] and s['stars']==3 and s['moves']==p['optimal'],s
def visible(f,s):
    return f.locator(s).evaluate("""e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    context,page=context_for(browser,1280,720)
    home(page);f=enter(page)
    assert f.locator('[data-ubmode]').count()==5
    assert f.locator('[data-ubpack]').count()==4
    assert f.locator('[data-ublevel]').count()==125
    assert f.locator('[data-ublevel]').nth(1).is_disabled()
    assert f.locator('[data-ubpack=obstacles]').is_disabled()
    assert snap(f)['frontier']==0
    f.locator('#ub-panel').screenshot(path=str(OUT/'catalog-locked.png'))
    level=pick(f,'classic')
    f.locator('#ub-board').evaluate("""()=>{window.__ubAudio=[];const AC=window.AudioContext||window.webkitAudioContext;if(AC){const old=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=old.call(this),start=o.start;o.start=function(...args){window.__ubAudio.push(o.frequency.value);return start.apply(o,args)};return o}}}""")
    m=level['solution'][0];drag(page,f,level,m)
    before=snap(f)['game']['pos'];assert before[m['i']]==m['to']
    f.locator('#ub-undo').click();assert snap(f)['game']['pos']==level['start']
    f.locator('#ub-redo').click();assert snap(f)['game']['pos']==before
    f.locator('#ub-pause').click();t=snap(f)['game']['seconds'];page.wait_for_timeout(350);assert snap(f)['game']['seconds']==t
    f.locator('#ub-pause').click();f.locator('#ub-back').click()
    pick(f,'classic');assert snap(f)['game']['pos']==before
    f.locator('#ub-reset').click()
    solve_ui(page,f,level);assert snap(f)['frontier']==1
    assert f.locator('#ub-board').evaluate('()=>window.__ubAudio.length>0')
    f.locator('#ub-panel').screenshot(path=str(OUT/'classic-result.png'))
    f.locator('#ub-next').click();assert snap(f)['levelId']==ALL[1]['id']
    f.locator('#ub-hint-next').click();assert snap(f)['game']['hints']==1 and f.locator('#ub-hint-list div').count()==1
    f.locator('#ub-hint-three').click();assert 1<=f.locator('#ub-hint-list div').count()<=3
    f.locator('#ub-hint-full').click();assert f.locator('#ub-hint-list div').count()==ALL[1]['optimal']
    f.locator('#ub-volume').evaluate("e=>{e.value=40;e.dispatchEvent(new Event('input',{bubbles:true}))}");assert abs(snap(f)['volume']-.4)<.001
    f.locator('#ub-back').click();f.locator('#ub-enable-hints').uncheck()
    pick(f,'classic',1);assert f.locator('#ub-hint-next').is_disabled()
    # Keyboard: select the first known legal move, then one cell in its direction.
    p=ALL[1];m=p['solution'][0];b=p['blocks'][m['i']]
    board=f.locator('#ub-board');board.focus()
    for _ in range(m['i']): board.press('e')
    direction=1 if m['to']>p['start'][m['i']] else -1
    board.press(('ArrowRight' if direction>0 else 'ArrowLeft') if b['axis']=='h' else ('ArrowDown' if direction>0 else 'ArrowUp'))
    assert snap(f)['game']['pos'][m['i']]==p['start'][m['i']]+direction
    f.locator('#ub-back').click();f.locator('#ub-enable-hints').check()
    f.locator('#ub-back').click();f.locator('[data-game=unblock]').wait_for()
    home(page);f=enter(page);assert f.locator('[data-ublevel]').nth(1).is_enabled() and f.locator('[data-ublevel]').nth(2).is_disabled()
    pick(f,'classic',1);assert snap(f)['moves']==1 and snap(f)['volume']==.4
    mark('fresh progression, mouse drag, optimal stars, undo/redo, pause, persistence, three hints, keyboard, volume and audio')
    context.close()
    # 124 completed levels: next package is still locked until the boundary board is solved.
    context,page=context_for(browser,1280,720,seed=124)
    home(page);f=enter(page);assert f.locator('[data-ubpack=obstacles]').is_disabled()
    p=pick(f,'classic',124);solve_ui(page,f,p);assert snap(f)['frontier']==125
    f.locator('#ub-next').click();assert snap(f)['levelId']==ALL[125]['id']
    f.locator('#ub-back').click();assert f.locator('[data-ubpack=obstacles]').is_enabled()
    assert f.locator('[data-ubpack=locked]').is_disabled()
    mark('strict package boundary 125 → 126 through real completion')
    context.close()
    # Separate demonstration profile, never a change to real player progression.
    context,page=context_for(browser,1280,720,seed=499)
    home(page);f=enter(page)
    for pack in PACKS:
        level=pick(f,pack)
        f.locator('#ub-panel').screenshot(path=str(OUT/(pack+'-initial.png')))
        solve_ui(page,f,level)
        f.locator('#ub-result-menu').click()
    big=next(p for p in ALL if p['n']==8)
    f.locator('[data-ubmode=classic]').click();f.locator('[data-ubpack='+big['pack']+']').click();f.locator('[data-ublevel="'+big['id']+'"]').click()
    f.locator('#ub-panel').screenshot(path=str(OUT/'8x8.png'));solve_ui(page,f,big);f.locator('#ub-result-menu').click()
    for mode in ['relax','timed','daily','special']:
        if mode in ['relax','timed']: p=pick(f,'classic',0,mode)
        else:
            f.locator('[data-ubmode='+mode+']').click();f.locator('#ub-launch').click()
            p=next(x for x in ALL if x['id']==snap(f)['levelId'])
        assert snap(f)['mode']==mode
        if mode=='relax': assert f.locator('#ub-time').inner_text()=='—'
        if mode=='timed':
            t=f.locator('#ub-time').inner_text();page.wait_for_timeout(1300);assert f.locator('#ub-time').inner_text()!=t
        if mode=='special': assert f.locator('#ub-hint-full').is_disabled()
        f.locator('#ub-panel').screenshot(path=str(OUT/(mode+'.png')))
        solve_ui(page,f,p);f.locator('#ub-result-menu').click()
    mark('all four mechanics and 8×8 using actual mouse; five modes including real countdown and special restrictions')
    context.close()
    for name,w,h in [('portrait',390,844),('landscape',820,390)]:
        context,page=context_for(browser,w,h,touch=True)
        home(page);f=enter(page)
        page.wait_for_function("""()=>{let e=document.querySelector('.ngarcframe.unblock-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""")
        p=pick(f,'classic')
        for s in ['#ub-back','#ub-pause','#ub-sound','#ub-board','#ub-undo','#ub-redo','#ub-hint-next','#ub-hint-full','#ub-volume']:
            assert visible(f,s),(name,s)
        cdp=context.new_cdp_session(page)
        drag(page,f,p,p['solution'][0],cdp);assert snap(f)['moves']==1
        page.screenshot(path=str(OUT/(name+'.png')))
        f.locator('#ub-sound').tap();assert f.locator('#ub-sound').get_attribute('aria-pressed')=='false'
        f.locator('#ub-sound').tap();assert f.locator('#ub-sound').get_attribute('aria-pressed')=='true'
        f.locator('#ub-back').tap();f.locator('#ub-back').tap();f.locator('[data-game=unblock]').wait_for()
        assert page.locator('.ngarcframe.unblock-open').count()==0
        mark('actual touch movement, full viewport, controls, sound toggle and exit '+name)
        context.close()
    # Real match split: use the game draft and Arcade bridge, not a simulated parent.
    context,page=context_for(browser,1280,720)
    home(page)
    page.locator('#orbit61 [data-planet=arena]').click()
    page.locator('#matchLobby').wait_for()
    page.locator('[data-context06=progress]').click()
    assert page.locator('#matchMode').input_value()=='progress'
    page.locator('[data-rule06=classic]').click()
    assert page.locator('#rule03').input_value()=='classic'
    page.locator('#matchStart').click()
    page.locator('[data-draft]').first.click()
    page.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    page.locator('#ngArc').click()
    f=page.frame_locator('.arc-frame')
    f.locator('[data-game=unblock]').click()
    level=pick(f,'classic')
    points_before=page.evaluate('state.arcadePoints')
    solve_ui(page,f,level)
    assert page.evaluate('state.arcadePoints')>points_before
    f.locator('#ub-next').click()
    page.locator('#ngArc').click()
    t=snap(f)['game']['seconds']
    page.wait_for_timeout(450)
    assert not snap(f)['active'] and snap(f)['game']['seconds']==t
    page.locator('#ngArc').click()
    assert snap(f)['active']
    page.locator('#fightStart').click()
    page.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000)
    page.locator('#fightPause').click()
    assert page.evaluate('NexusCookieRoundPaused()')
    t=snap(f)['game']['seconds'];page.wait_for_timeout(400)
    assert snap(f)['game']['seconds']==t and f.locator('#ub-hint-next').is_disabled()
    page.locator('#fightPause').click()
    page.locator('#matchQuit').click()
    mark('actual match split, progress reward, hide/resume, real round pause')
    context.close()
    browser.close()
assert not errors,errors
(OUT/'results.json').write_text(json.dumps({'tests':results,'page_errors':errors},indent=2))
print('PASS: Unblock Me full browser acceptance')
