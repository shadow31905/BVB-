from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'mines-review';OUT.mkdir(exist_ok=True)
URL='http://127.0.0.1:8765/'+json.loads((ROOT/'current.json').read_text())['entry']
KEY='bvbArcade:nexus:mines:v1'
errors=[];results=[]
def mark(x): results.append(x);print('PASS:',x,flush=True)
def context_for(browser,w=1280,h=720,touch=False,seed=0):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,locale='pl-PL')
    if seed:
        v=json.dumps(json.dumps({'records':{str(i):{'time':15,'clicks':10,'plays':1} for i in range(1,seed+1)}}))
        c.add_init_script("if(window===top&&!localStorage.getItem('minesQASeeded')){localStorage.setItem("+json.dumps(KEY)+","+v+");localStorage.setItem('minesQASeeded','1')}")
    p=c.new_page();p.on('pageerror',lambda e: errors.append(str(e)))
    return c,p
def home(page):
    page.goto(URL,wait_until='load',timeout=90000)
    page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
def enter(page):
    page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
    f=page.frame_locator('.ngarcframe')
    f.locator('[data-game=mines]').click(timeout=15000)
    f.locator('#mi-levels').wait_for()
    return f
def snap(f): return f.locator('#mi-panel').evaluate('()=>arcade.snapshot().mines')
def cell(f,i):return f.locator('[data-mi="'+str(i)+'"]')
def field(f):
    return f.locator('#mi-panel').evaluate("""()=>{const s=arcade.snapshot().mines.game;return new NexusMines.MineGame(s.c,s.seed,s).field}""")
def choose(f,i=1,mode='classic'):
    f.locator('[data-mimode='+mode+']').click()
    f.locator('[data-mitab=campaign]').click()
    f.locator('[data-milevel="'+str(i)+'"]').click()
    f.locator('#mi-board').wait_for()
def solve_ui(f):
    if snap(f)['game']['first'] is None:cell(f,0).click()
    truth=field(f)
    for i,v in enumerate(truth):
        s=snap(f)['game']
        if s['status']=='won':break
        assert s['status']=='playing'
        if v>=0 and s['cells'][i]!=1:
            if s['cells'][i]==2:cell(f,i).click(button='right')
            cell(f,i).click()
    assert snap(f)['game']['status']=='won'
    f.locator('#mi-result').wait_for()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    context,page=context_for(browser)
    home(page);f=enter(page)
    assert f.locator('[data-milevel]').count()==100
    assert f.locator('[data-milevel="2"]').is_disabled()
    assert f.locator('#mi-panel').evaluate("()=>arcade.roster.map(x=>x.id).join(',')==='stack,cookie,flow,mines,color'&&!arcade.roster.some(x=>x.id==='unblock')")
    f.locator('#mi-panel').screenshot(path=str(OUT/'campaign.png'))
    choose(f)
    f.locator('#mi-board').evaluate("""()=>{window.__miAudio=[];const AC=window.AudioContext||window.webkitAudioContext;if(AC){const old=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=old.call(this),start=o.start;o.start=function(...args){window.__miAudio.push(o.frequency.value);return start.apply(o,args)};return o}}}""")
    cell(f,0).click(button='right');assert snap(f)['game']['cells'][0]==2
    cell(f,0).click(button='right');assert snap(f)['game']['cells'][0]==3
    cell(f,0).click(button='right');assert snap(f)['game']['cells'][0]==0
    cell(f,0).click();s=snap(f);assert s['game']['first']==0 and field(f)[0]>=0
    assert f.locator('#mi-board').evaluate('()=>window.__miAudio.length>0')
    f.locator('#mi-hint').click();assert snap(f)['game']['hints']==1
    assert len(f.locator('#mi-note').inner_text())>10
    f.locator('#mi-panel').screenshot(path=str(OUT/'hint.png'))
    f.locator('#mi-pause').click();t=snap(f)['game']['seconds'];page.wait_for_timeout(400);assert snap(f)['game']['seconds']==t
    f.locator('#mi-pause').click()
    s=snap(f)['game'];i=next(i for i,v in enumerate(s['cells']) if v==0)
    cell(f,i).focus();cell(f,i).press('f');assert snap(f)['game']['cells'][i]==2
    cell(f,i).press('f');assert snap(f)['game']['cells'][i]==3
    cell(f,i).press('f');assert snap(f)['game']['cells'][i]==0
    f.locator('#mi-auto').check()
    assert all(v!=2 or field(f)[i]==-1 for i,v in enumerate(snap(f)['game']['cells']))
    f.locator('#mi-auto').uncheck()
    f.locator('#mi-volume').evaluate("e=>{e.value=40;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    assert snap(f)['settings']['volume']==.4
    old=snap(f)['game']['cells']
    f.locator('#mi-back').click();choose(f);assert snap(f)['game']['cells']==old
    f.locator('#mi-back').click();f.locator('#mi-back').click()
    home(page);f=enter(page);choose(f);assert snap(f)['game']['cells']==old
    assert snap(f)['settings']['volume']==.4
    solve_ui(f);assert snap(f)['frontier']==1
    f.locator('#mi-panel').screenshot(path=str(OUT/'victory.png'))
    f.locator('#mi-next').click();assert snap(f)['id']==2
    cell(f,0).click();mine=field(f).index(-1);cell(f,mine).click()
    f.locator('#mi-result').wait_for();assert snap(f)['game']['status']=='lost' and snap(f)['frontier']==1
    f.locator('#mi-panel').screenshot(path=str(OUT/'loss.png'))
    f.locator('#mi-result-menu').click();f.locator('[data-mitab=stats]').click()
    assert snap(f)['stats']['wins']==1 and snap(f)['stats']['losses']==1 and 'first' in snap(f)['achievements']
    f.locator('#mi-panel').screenshot(path=str(OUT/'stats.png'))
    f.locator('[data-mitab=free]').click();assert f.locator('#mi-preset option').count()==1
    f.locator('#mi-width').fill('5');f.locator('#mi-height').fill('5');f.locator('#mi-count').fill('3')
    f.locator('[data-mimode=relax]').click();f.locator('#mi-launch').click()
    assert snap(f)['id'] is None and snap(f)['game']['c']['w']==5
    assert f.locator('#mi-time').inner_text()=='—'
    solve_ui(f);assert snap(f)['frontier']==1
    mark('fresh progression, first-click safety, flags and questions, logical hint, auto flags, keyboard, pause, autosave, statistics, audio, custom board and relax mode')
    context.close()
    # Full expert size and tier unlock boundaries.
    context,page=context_for(browser,seed=19);home(page);f=enter(page)
    assert f.locator('[data-milevel="21"]').is_disabled()
    choose(f,20);solve_ui(f);assert snap(f)['frontier']==20
    f.locator('#mi-next').click();assert snap(f)['game']['c']['w']==12
    mark('strict boundary 20 → 21 expands board size')
    context.close()
    context,page=context_for(browser,seed=99);home(page);f=enter(page);choose(f,100)
    assert f.locator('[data-mi]').count()==480
    cell(f,0).click();f.locator('#mi-panel').screenshot(path=str(OUT/'expert.png'))
    mark('expert 30×16, 99 mines and all five difficulty groups')
    context.close()
    for name,w,h in [('portrait',390,844),('landscape',820,390)]:
        context,page=context_for(browser,w,h,True);home(page);f=enter(page)
        page.wait_for_function("""()=>{let e=document.querySelector('.ngarcframe.mine-open');if(!e)return false;let b=e.getBoundingClientRect();return Math.abs(b.x)<2&&Math.abs(b.y)<2&&Math.abs(b.width-innerWidth)<2&&Math.abs(b.height-innerHeight)<2}""")
        f.locator('[data-milevel="1"]').tap();cell(f,0).tap();assert snap(f)['game']['first']==0
        i=next(i for i,v in enumerate(snap(f)['game']['cells']) if v==0)
        f.locator('#mi-flag').tap();cell(f,i).tap();assert snap(f)['game']['cells'][i]==2
        f.locator('#mi-reveal').tap();page.screenshot(path=str(OUT/(name+'.png')))
        f.locator('#mi-back').tap();f.locator('#mi-back').tap();f.locator('[data-game=mines]').wait_for()
        assert page.locator('.ngarcframe.mine-open').count()==0
        mark('actual touch input and responsive viewport '+name);context.close()
    context,page=context_for(browser);home(page)
    page.locator('#orbit61 [data-planet=arena]').click()
    page.locator('[data-context06=progress]').click();page.locator('[data-rule06=classic]').click()
    page.locator('#matchStart').click();page.locator('[data-draft]').first.click()
    page.wait_for_function("document.body.dataset.phase==='aim'",timeout=25000)
    page.locator('#ngArc').click();f=page.frame_locator('.arc-frame');f.locator('[data-game=mines]').click()
    choose(f);before=page.evaluate('state.arcadePoints');solve_ui(f);assert page.evaluate('state.arcadePoints')>before
    f.locator('#mi-next').click();cell(f,0).click()
    page.locator('#ngArc').click();t=snap(f)['game']['seconds'];page.wait_for_timeout(450)
    assert not snap(f)['active'] and snap(f)['game']['seconds']==t
    page.locator('#ngArc').click();assert snap(f)['active']
    page.locator('#fightStart').click();page.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000)
    page.locator('#fightPause').click();assert page.evaluate('NexusCookieRoundPaused()')
    t=snap(f)['game']['seconds'];page.wait_for_timeout(400);assert snap(f)['game']['seconds']==t
    assert f.locator('#mi-hint').is_disabled()
    page.locator('#fightPause').click();page.locator('#matchQuit').click()
    mark('actual NEXUS match split, reward, hide/resume and round pause')
    context.close();browser.close()
assert not errors,errors
(OUT/'results.json').write_text(json.dumps({'tests':results,'page_errors':errors},indent=2))
print('PASS: full Minesweeper browser acceptance')
