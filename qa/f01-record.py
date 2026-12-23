"""F01: native HTML, clean context, actual GUI actions, continuous X11/Pulse capture."""
import functools,hashlib,http.server,json,os,pathlib,subprocess,threading,time,traceback
from playwright.sync_api import sync_playwright
root=pathlib.Path.cwd(); out=root/'f01-evidence';out.mkdir(exist_ok=True)
entry=root/'NEXUS_R01_iter2.html'
expected='fad5b7b9d5d8e701419db84e5d3193e568e36115cffb1b13bff80382423b4da7'
assert hashlib.sha256(entry.read_bytes()).hexdigest()==expected
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{entry.name}'
stages=[];errors=[];failed=[];rec=None;start=None;p=None
def log(name,status='PASS',detail=None):
 row={'stage':name,'status':status,'detail':detail,'elapsed':round(time.monotonic()-start,3) if start else 0}
 stages.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
def shot(name):
 p.screenshot(path=str(out/(name+'.png')))
def click(sel,first=False,delay=300):
 a=p.locator(sel)
 if first:a=a.first
 a.wait_for(state='visible',timeout=25000)
 a.scroll_into_view_if_needed()
 a.click(timeout=25000)
 p.wait_for_timeout(delay)
def ready():
 p.wait_for_function("document.documentElement.dataset.r01Boot==='ready'",timeout=120000)
 p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
def snapshot():
 return p.evaluate('NexusProfile061.snapshot')
def orbit():
 p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=45000)
def room(key):
 click(f'#orbit61 [data-planet="{key}"]')
 p.locator('#page:not([hidden]) #roomContent').wait_for(state='visible',timeout=45000)
 p.locator('#nxSectorLoading').wait_for(state='hidden',timeout=45000)
def back():
 click('#back')
 orbit()
def optional(name,fn):
 try:fn();log(name)
 except Exception as e:
  log(name,'FAIL',str(e));failed.append(name)
  try:shot('error-'+name.replace(' ','-'))
  except Exception:pass
  raise
# Purely visual QA overlay in test context, not production HTML or state.
cursor=r"""document.addEventListener('DOMContentLoaded',()=>{
let d=document.createElement('div');d.setAttribute('aria-hidden','true');
d.style.cssText='position:fixed;left:0;top:0;width:17px;height:17px;border-radius:50%;border:2px solid #fff;background:#1bc5ed55;box-shadow:0 0 6px #000;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);display:none';
document.documentElement.append(d);
const move=e=>{d.style.display='block';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'};
document.addEventListener('pointermove',move,true);
document.addEventListener('pointerdown',e=>{move(e);d.animate([{outline:'2px solid #ffdc72',outlineOffset:'0px'},{outline:'2px solid #ffdc7200',outlineOffset:'18px'}],{duration:420})},true);
},{once:true});"""
try:
 with sync_playwright() as pw:
  b=pw.firefox.launch(headless=False,args=['--kiosk'],firefox_user_prefs={'media.autoplay.default':0})
  c=b.new_context(viewport={'width':1280,'height':720},reduced_motion='no-preference')
  c.add_init_script(cursor)
  p=c.new_page();p.set_default_timeout(25000);p.on('pageerror',lambda e:errors.append(str(e)))
  with (out/'capture.log').open('w') as capture:
   rec=subprocess.Popen(['ffmpeg','-hide_banner','-y','-thread_queue_size','1024','-f','x11grab','-framerate','30','-video_size','1280x800','-i',os.environ['DISPLAY'],'-thread_queue_size','1024','-f','pulse','-i','nexus_capture.monitor','-c:v','libx264','-preset','ultrafast','-crf','20','-pix_fmt','yuv420p','-c:a','pcm_s16le','-fps_mode','cfr','-r','30',str(out/'raw.mkv')],stdin=subprocess.PIPE,stdout=capture,stderr=capture)
   start=time.monotonic()
   try:
    time.sleep(1);assert rec.poll() is None
    res=p.goto(url,wait_until='commit',timeout=120000);assert res and res.ok
    log('F01-01 opening native HTML')
    ready();snap=snapshot();assert snap['coins']==300,snap
    log('F01-02 clean account',snap);shot('01-orbit')
    log('F01-03 actual loading completion',p.evaluate('NexusR01.inspect()'))
    planets=p.locator('#orbit61 .o61-planet').evaluate_all("els=>els.map(e=>e.dataset.planet)")
    log('F01-04 visible main planets',detail=planets)
    for key in ['lab','arcade','collection','puzzles','profile','shop','settings']:
     room(key);shot('main-'+key);p.wait_for_timeout(650);log('planet '+key)
     back()
    # Full result and persistent rewards require progression mode, not test mode.
    room('arena');shot('arena-lobby')
    click('[data-rule06=classic]');click('#series60 [data-format="3"]');click('#series60 [data-format="1"]')
    click('[data-context06=progress]');click('[data-diff06="1"]');click('[data-diff06="0"]')
    click('[data-map06="1"]');click('[data-map06="0"]')
    assert p.locator('#series60 [data-format="1"]').get_attribute('aria-pressed')=='true'
    log('F01-06 actual changed match settings')
    shot('configured-BO1');click('#matchStart')
    for n in range(1,5):
     p.locator('#matchDraft:not([hidden]) #draftCards button[data-draft]').first.wait_for(state='visible',timeout=45000)
     shot(f'draft-{n}');click('#matchDraft:not([hidden]) #draftCards button[data-draft]',first=True)
     p.wait_for_function("document.body.dataset.phase==='aim'",timeout=60000)
     shot(f'aim-{n}')
     p.locator('#aim').focus();p.keyboard.press('ArrowRight');p.keyboard.press('ArrowRight')
     click('#fightStart');p.wait_for_function("document.body.dataset.phase==='fight'",timeout=45000)
     log('actual round started',detail=n)
     p.wait_for_timeout(1000)
     if p.locator('#fightPause').is_enabled() and p.locator('#fightPause').is_visible():
      click('#fightPause');shot(f'pause-{n}');p.wait_for_timeout(500);click('#fightPause')
     shot(f'fight-{n}')
     p.wait_for_function("document.body.dataset.phase==='complete'||document.body.dataset.phase==='draft'||document.body.dataset.phase==='result'",timeout=150000)
     p.wait_for_function("document.body.dataset.phase==='complete'||document.body.dataset.phase==='draft'",timeout=45000)
     if p.locator('#matchResult').is_visible():break
    assert p.locator('#matchResult').is_visible(),'BO1 did not finish in four rounds'
    shot('match-result');result=snapshot();log('F01-07-09 actual match result',detail={'title':p.locator('#matchResultTitle').inner_text(),'profile':result})
    assert result['matches']==snap['matches']+1 and result['coins']>300,result
    if p.locator('#replayLast03').is_visible():
     click('#replayLast03');p.wait_for_function("document.querySelector('#rpPlay03')&&!document.querySelector('#rpPlay03').disabled",timeout=45000)
     click('#rpPlay03');p.wait_for_timeout(2400);shot('replay');click('#rpClose03');log('F01-09 replay')
    else:
     log('F01-09 replay','FAIL','Replay button missing');failed.append('replay')
    click('#matchExit');orbit()
    p.reload(wait_until='commit',timeout=120000);ready()
    assert snapshot()['coins']==result['coins'] and snapshot()['matches']==result['matches'],snapshot()
    log('F01-12 reload persisted reward exactly once',detail=snapshot());shot('persisted-profile')
    click('#orbit61 [data-planet=event]');p.locator('#cxOrbit[open]').wait_for(timeout=45000)
    shot('christmas-orbit')
    for key in ['campaign','modes','arcade','rewards','market','puzzles']:
     click(f'#cxOrbit [data-xo-planet="{key}"]')
     p.locator('#cxOrbit .xo78-viewport').wait_for(state='visible',timeout=30000)
     shot('christmas-'+key);p.wait_for_timeout(650)
     click('#cxOrbit .xo-inspect [data-xo-close]')
     log('Christmas sector preview '+key)
    click('#cxOrbit [data-xo-back]');orbit();shot('final-orbit')
    log('F01-10 six sector previews visited; not full module walkthrough')
    c.storage_state(path=str(out/'final-storage.json'))
    log('F01-14 uncut capture sequence finished')
   except Exception as e:
    traceback.print_exc();log('session','FAIL',str(e));failed.append('session')
    try:shot('failure')
    except Exception:pass
   finally:
    if rec.poll() is None:
     rec.communicate(input=b'q\n',timeout=30)
    c.close();b.close()
finally:
 server.shutdown()
 (out/'session.json').write_text(json.dumps({'sha256':expected,'stages':stages,'page_errors':errors,'failures':failed,'complete_scope':False,'notes':['sector inspections are previews, not full module tours','pointer ring is a test overlay','match reward reload check is not a separate double-claim attempt']},indent=2,ensure_ascii=False))
assert not failed and not errors,(failed,errors)
