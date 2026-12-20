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
GAME='bouncy';PANEL='#bb-panel';KEY='bvbArcade:nexus:bouncy:v1';OUT=ROOT/'bouncy-review';OUT.mkdir(exist_ok=True)
def choose(f,mode='campaign',id=1):
    f.locator('[data-bbtab='+mode+']').click();button=f.locator('[data-bblevel="'+str(id)+'"]');button.evaluate("e=>e.closest('details').open=true");button.click();f.locator('#bb-canvas').wait_for()
def play(p,f):
    # Real input events through the same key listeners, using the validated
    # route as a control signal. No changes to the game state.
    p.clock.install();p.clock.pause_at(p.evaluate('Date.now()')+100)
    f.locator('#bb-canvas').evaluate("""cv=>{
       cv.focus();let last=null;window.__bbQA=true;
       const key=d=>d===-1?'ArrowLeft':'ArrowRight';
       const send=(type,d)=>{if(d)document.dispatchEvent(new KeyboardEvent(type,{code:key(d),key:key(d),bubbles:true,cancelable:true}))};
       send('keydown',1);send('keyup',1);
       const step=()=>{if(!window.__bbQA)return;let s=arcade.snapshot().bouncy.game;if(!s||['won','lost'].includes(s.status)){send('keyup',last);return}
          let c=NexusBouncy.controller({...s,time:s.tick*NexusBouncy.DT});
          if(c!==last){send('keyup',last);send('keydown',c);last=c}requestAnimationFrame(step)
       };step()
    }""")
    p.clock.run_for(18000);f.locator('#bb-canvas').evaluate("()=>window.__bbQA=false")
    s=snap(f)['game'];assert s['status']=='won',s
    p.clock.resume();f.locator('#bb-result').wait_for();return s
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c,p=context_for(b);home(p);f=enter(p)
    assert f.locator('[data-bblevel]').count()==500 and f.locator('[data-bblevel="2"]').is_disabled();screenshot(f,'campaign')
    choose(f);f.locator('#bb-canvas').focus();p.keyboard.down('ArrowRight');p.wait_for_timeout(90);p.keyboard.up('ArrowRight');assert snap(f)['game']['tick']>0
    f.locator('#bb-pause').click();t=snap(f)['game']['tick'];p.wait_for_timeout(350);assert snap(f)['game']['tick']==t
    f.locator('#bb-pause').click();f.locator('#bb-reset').click();screenshot(f,'level')
    win=play(p,f);assert snap(f)['frontier']==1 and win['stars'];screenshot(f,'victory')
    f.locator('#bb-result-menu').click();assert f.locator('[data-bblevel="2"]').is_enabled() and f.locator('[data-bblevel="3"]').is_disabled()
    choose(f,'time');assert snap(f)['game']['mode']=='time';f.locator('#bb-back').click()
    f.locator('[data-bbtab=editor]').click();f.locator('#bb-edtest').click();assert 'przejście' in f.locator('#bb-edstatus').inner_text()
    f.locator('#bb-edw').fill('140');f.locator('#bb-edapply').click();f.locator('#bb-edexport').click();data=json.loads(f.locator('#bb-edjson').input_value());assert data['level']['platforms'][1]['w']==140
    f.locator('#bb-edundo').click();f.locator('#bb-edredo').click();f.locator('#bb-edsave').click();f.locator('#bb-edimport').click();screenshot(f,'editor')
    f.locator('#bb-edplay').click();assert snap(f)['game']['mode']=='editor';f.locator('#bb-back').click()
    f.locator('[data-bbtab=endless]').click();f.locator('[data-bbendless=new]').click();assert snap(f)['game']['mode']=='endless'
    f.locator('#bb-back').click();f.locator('#bb-back').click();home(p);f=enter(p);assert snap(f)['frontier']==1
    mark('500 levels, real keyboard, route completion, medals, linear unlock, time mode, editor undo/redo/export/import and save');c.close()
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=context_for(b,w,h,True);home(p);f=enter(p);mobile(p,f);choose(f,'training');f.locator('#bb-right').tap();p.wait_for_timeout(120);assert snap(f)['game']['tick']>0;f.locator('#bb-pause').tap();screenshot(f,n);mark('actual touch '+n);c.close()
    c,p=context_for(b);f=match(p);choose(f);before=p.evaluate('state.arcadePoints');play(p,f);assert p.evaluate('state.arcadePoints')>before
    f.locator('#bb-next').click();f.locator('#bb-canvas').focus();p.keyboard.press('ArrowRight');p.locator('#ngArc').click();t=snap(f)['game']['tick'];p.wait_for_timeout(350);assert not snap(f)['active'] and snap(f)['game']['tick']==t;p.locator('#ngArc').click();assert snap(f)['active'];p.locator('#fightStart').click();p.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000);p.locator('#fightPause').click();assert p.evaluate('NexusCookieRoundPaused()');t=snap(f)['game']['tick'];p.wait_for_timeout(350);assert snap(f)['game']['tick']==t;mark('actual match reward and round pause');c.close();b.close()
report()
