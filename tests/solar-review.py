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
GAME='solar';PANEL='#ss-panel';KEY='bvbArcade:nexus:solar:v1';OUT=ROOT/'solar-review';OUT.mkdir(exist_ok=True)
def start(f):
    f.locator('[data-sstab=modes]').first.click();f.locator('[data-ssnew=solar]').click();f.locator('#ss-canvas').wait_for()
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    c,p=context_for(b);home(p);f=enter(p);screenshot(f,'menu')
    f.locator('[data-sstab=scenario]').first.click();assert f.locator('[data-ssscenario]').count()==20;screenshot(f,'scenarios')
    start(f);assert len(snap(f)['system']['bodies'])==12;screenshot(f,'system')
    f.locator('#ss-view').click();assert not snap(f)['view3'];screenshot(f,'orbital');f.locator('#ss-view').click()
    f.locator('#ss-step').click();assert snap(f)['system']['t']>0
    f.locator('#ss-pause').click();t=snap(f)['system']['t'];p.wait_for_timeout(400);assert snap(f)['system']['t']>t;f.locator('#ss-pause').click();t=snap(f)['system']['t'];p.wait_for_timeout(350);assert snap(f)['system']['t']==t
    f.locator('[data-ssside=edit]').click();f.locator('#ss-new-body').click();f.locator('#ss-preset').select_option('mars');f.locator('#ss-preset-fill').click();f.locator('#ss-name').fill('Test Mars');f.locator('#ss-px').fill('2.5');f.locator('#ss-apply').click();assert len(snap(f)['system']['bodies'])==13
    f.locator('#ss-edit-undo').click();assert len(snap(f)['system']['bodies'])==12;screenshot(f,'editor')
    f.locator('[data-ssside=data]').click();assert f.locator('#ss-object-data').inner_text();f.locator('#ss-predict').click();screenshot(f,'data')
    f.locator('[data-ssside=save]').click();f.locator('#ss-save-name').fill('Test układu');f.locator('#ss-save').click();assert 'Test układu' in snap(f)['saves'];f.locator('#ss-export').click();assert json.loads(f.locator('#ss-json').input_value())['format']=='nexus-solar-v1';f.locator('#ss-import').click();assert len(snap(f)['system']['bodies'])==12
    f.locator('#ss-back').click();f.locator('[data-sstab=education]').first.click();assert f.locator('[data-sslesson]').count()==5;f.locator('[data-sslesson=period]').click()
    f.locator('[data-ssside=edit]').click();f.locator('#ss-axis').locator('xpath=ancestor::details').evaluate('e=>e.open=true');f.locator('#ss-axis').fill('2');f.locator('#ss-orbit').click();p.wait_for_timeout(300);assert 'education:period' in snap(f)['completed'];screenshot(f,'lesson')
    mark('20 scenarios, 3D and orbital projection, step/run/pause, SI editor, undo, trajectory, charts, library and lesson completion');c.close()
    for n,w,h in [('portrait',390,844),('landscape',820,390)]:
        c,p=context_for(b,w,h,True);home(p);f=enter(p);mobile(p,f);start(f);f.locator('#ss-step').tap();assert snap(f)['system']['t']>0;f.locator('#ss-view').tap();assert not snap(f)['view3'];screenshot(f,n);mark('actual touch '+n);c.close()
    c,p=context_for(b);f=match(p);start(f);f.locator('#ss-pause').click();p.wait_for_timeout(200);p.locator('#ngArc').click();t=snap(f)['system']['t'];p.wait_for_timeout(350);assert not snap(f)['active'] and snap(f)['system']['t']==t;p.locator('#ngArc').click();assert snap(f)['active'];p.locator('#fightStart').click();p.wait_for_function("window.Nexus60?.session?.world?.status==='fight'",timeout=25000);p.locator('#fightPause').click();assert p.evaluate('NexusCookieRoundPaused()');t=snap(f)['system']['t'];p.wait_for_timeout(350);assert snap(f)['system']['t']==t;mark('actual match hide/resume and round pause');c.close();b.close()
report()
