"""F01 actual native navigation, no synthetic game state and no cuts."""
import functools,hashlib,http.server,json,os,pathlib,subprocess,threading,time,traceback
from playwright.sync_api import sync_playwright
root=pathlib.Path.cwd()
out=root/'evidence';out.mkdir(exist_ok=True)
entry=root/'game.html'
expected='6f003b5769ed935a7417f4f1bf014f65ca02ef406c7d552c9255d0c8582c82c5'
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
def click(sel,first=False,delay=650,timeout=20000):
 a=p.locator(sel)
 if first:a=a.first
 a.wait_for(state='visible',timeout=timeout)
 a.scroll_into_view_if_needed()
 a.click(timeout=timeout)
 p.wait_for_timeout(delay)
def visible(sel):return p.locator(sel).first.is_visible()
def ready():
 p.wait_for_function("document.documentElement.dataset.r01Boot==='ready'",timeout=120000)
 p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
def snapshot():
 return p.evaluate('NexusProfile061.snapshot')
def orbit():
 p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
def wait_loading():
 p.locator('#nxSectorLoading').wait_for(state='hidden',timeout=30000)
 p.locator('#nxSectorExpanded').wait_for(state='hidden',timeout=30000)
def back():
 if visible('#ngarcback'):click('#ngarcback')
 elif visible('#back'):click('#back')
 else:click('.nghome')
 orbit();p.wait_for_timeout(500)
def room(key):
 click(f'#orbit61 [data-planet="{key}"]')
 if key=='arcade':
  p.locator('#page .ngarcframe').wait_for(state='visible',timeout=30000)
  p.frame_locator('#page .ngarcframe').locator('#catalog').wait_for(state='attached',timeout=30000)
 elif key=='arena':p.locator('#matchLobby').wait_for(state='visible',timeout=30000)
 elif key=='collection':p.locator('#archive06').wait_for(state='visible',timeout=30000)
 else:p.locator('#page #roomContent').wait_for(state='visible',timeout=30000)
 wait_loading()
 p.wait_for_timeout(1800)
def phase():
 return p.evaluate("document.body.dataset.phase||''")
def step(name,fn,recover=None):
 try:fn();log(name)
 except Exception as e:
  log(name,'FAIL',str(e));failed.append(name)
  try:shot('error-'+str(len(stages)))
  except Exception:pass
  if recover:
   recover()
  else:raise
cursor=r"""document.addEventListener('DOMContentLoaded',()=>{
let d=document.createElement('div');d.setAttribute('aria-hidden','true');
d.style.cssText='position:fixed;left:0;top:0;width:17px;height:17px;border-radius:50%;border:2px solid #fff;background:#1bc5ed55;box-shadow:0 0 6px #000;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);display:none';
document.documentElement.append(d);
const move=e=>{d.style.display='block';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'};
document.addEventListener('pointermove',move,true);
document.addEventListener('pointerdown',e=>{move(e);d.animate([{outline:'2px solid #ffdc72',outlineOffset:'0px'},{outline:'2px solid #ffdc7200',outlineOffset:'18px'}],{duration:420})},true);
},{once:true});"""

def recover_home():
 # Actual visible controls only, no forcing page state.
 if visible('#nxSectorExpanded [data-back]'):click('#nxSectorExpanded [data-back]')
 if visible('#nxSectorLoading [data-back]'):click('#nxSectorLoading [data-back]')
 if not visible('#orbit61 .o61-stage'):back()
 orbit()
def visit_main(key):
 room(key);shot('main-'+key)
 if key=='collection':
  tab='#archive06 [data-p06="tab:inventory"]'
  click(tab);wait_loading()
  p.wait_for_function("NexusCollection06.snapshot.tab==='inventory'",timeout=25000)
  shot('main-inventory');log('F01-05 actual inventory')
  p.wait_for_timeout(800)
 if key=='settings':
  shot('R01-manual-quality-control')
 p.wait_for_timeout(1800);back()
def sun():
 click('#orbit61 [data-planet="sun"]');p.locator('#o61-updates[open]').wait_for();shot('main-sun')
 p.wait_for_timeout(800);click('#o61-updates [data-close]');orbit()
def match():
 before=snapshot()
 room('arena');shot('arena-lobby')
 click('[data-rule06=classic]');click('#series60 [data-format="3"]');click('#series60 [data-format="1"]')
 click('[data-context06=progress]');click('[data-diff06="1"]');click('[data-diff06="0"]')
 click('[data-map06="1"]');click('[data-map06="0"]')
 assert p.locator('#series60 [data-format="1"]').get_attribute('aria-pressed')=='true'
 assert p.locator('[data-context06=progress]').get_attribute('aria-pressed')=='true'
 log('F01-06 configuration changed to actual Classic BO1 progression')
 shot('configured-BO1');click('#matchStart')
 for n in range(1,7):
  p.locator('#matchDraft:not([hidden]) #draftCards button[data-draft]').first.wait_for(state='visible',timeout=45000)
  shot(f'draft-{n}');click('#matchDraft:not([hidden]) #draftCards button[data-draft]',first=True)
  p.wait_for_function("document.body.dataset.phase==='aim'",timeout=45000)
  shot(f'aim-{n}')
  if visible('#aim') and p.locator('#aim').is_enabled():
   p.locator('#aim').focus();p.keyboard.press('ArrowRight');p.keyboard.press('ArrowRight')
  click('#fightStart');p.wait_for_function("document.body.dataset.phase==='fight'",timeout=30000)
  log('round-start',detail=n)
  # Observe the actual visible canvas and frame updates during normal combat.
  observe=p.evaluate("""()=>new Promise(resolve=>{let samples=[],last=0,t0=performance.now(),raf=0;let c=document.querySelector('#fightCanvas'),b=document.createElement('canvas');b.width=64;b.height=34;let g=b.getContext('2d',{willReadFrequently:true});function f(t){raf++;if(t-last>=250){last=t;const r=c.getBoundingClientRect();g.drawImage(c,0,0,64,34);let d=g.getImageData(0,0,64,34).data,h=2166136261,bright=0;for(let i=0;i<d.length;i+=4){h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16,16777619)>>>0;if(d[i]+d[i+1]+d[i+2]>60)bright++}samples.push({ms:t-t0,hash:h,bright,rect:{x:r.x,y:r.y,w:r.width,h:r.height},phase:document.body.dataset.phase});}if(t-t0>=5000||document.body.dataset.phase!=='fight')resolve({samples,raf,elapsed:t-t0});else requestAnimationFrame(f)}requestAnimationFrame(f)})""")
  log('F01 combat canvas observation',detail=observe)
  real=[x for x in observe['samples'] if x['phase']=='fight']
  if len(real)<3 or len(set(x['hash'] for x in real))<min(4,len(real)) or any(x['bright']<50 for x in real):
   log('F01 combat image quality','FAIL',observe);failed.append('combat-canvas')
  elif any(x['rect']['w']<500 or x['rect']['h']<240 or x['rect']['y']<0 or x['rect']['y']+x['rect']['h']>720 for x in real):
   log('F01 combat image bounds','FAIL',observe);failed.append('combat-bounds')
  else:log('F01 combat image readable and changing',detail={'samples':len(real),'fps':observe['raf']*1000/max(1,observe['elapsed'])})
  if phase()=='fight' and visible('#fightPause') and p.locator('#fightPause').is_enabled():
   click('#fightPause',delay=250)
   if phase()=='fight' and 'Wznów' in p.locator('#fightPause').inner_text():
    shot(f'pause-{n}');p.wait_for_timeout(600);click('#fightPause')
  shot(f'fight-{n}')
  p.wait_for_function("['complete','draft'].includes(document.body.dataset.phase)",timeout=180000)
  if visible('#matchResult'):break
 assert visible('#matchResult'),'No complete BO1 result after six rounds'
 shot('match-result')
 result=snapshot();log('F01-07-09 actual full BO1 result',detail={'title':p.locator('#matchResultTitle').inner_text(),'before':before,'after':result})
 assert result['matches']==before['matches']+1 and result['coins']>before['coins'],result
 if visible('#replayLast03'):
  click('#replayLast03')
  p.wait_for_function("document.querySelector('#rpPlay03')&&!document.querySelector('#rpPlay03').disabled",timeout=30000)
  click('#rpPlay03');p.wait_for_timeout(3500);shot('replay');click('#rpClose03');log('F01-09 replay')
 else:failed.append('replay');log('F01-09 replay','FAIL','Replay unavailable')
 click('#matchExit');orbit()
 p.reload(wait_until='commit',timeout=120000);ready()
 assert snapshot()['coins']==result['coins'] and snapshot()['matches']==result['matches'],snapshot()
 log('F01-12 persisted match reward after reload',detail=snapshot());shot('persisted-profile')
 return result
def event():
 click('#orbit61 [data-planet="event"]')
 p.locator('#cxOrbit[open]').wait_for(state='visible',timeout=60000)
 shot('christmas-orbit');p.wait_for_timeout(1400)
 for key in ['campaign','modes','arcade','rewards','market','puzzles']:
  click(f'#cxOrbit [data-xo-planet="{key}"]')
  p.locator('#cxOrbit .xo78-viewport').wait_for(state='visible',timeout=25000)
  shot('christmas-'+key);p.wait_for_timeout(2000)
  if visible('#cxOrbit .xo-inspect [data-xo-open]'):
   click('#cxOrbit .xo-inspect [data-xo-open]')
   if key in ['modes','arcade']:
    p.locator('#cx70Sector[open]').wait_for(state='visible',timeout=25000)
    p.wait_for_timeout(900)
    shot('christmas-'+key+'-module')
    for j in range(1,4 if key=='modes' else 3):
     click(f'#cx70Sector [data-sector-index="{j}"]')
     p.wait_for_timeout(900)
     shot('christmas-'+key+'-'+str(j))
    click('#cx70Sector [data-close]')
   else:
    p.locator('#christmas59[open]').wait_for(state='visible',timeout=25000)
    p.wait_for_timeout(900);shot('christmas-'+key+'-module')
    click('#christmas59 [data-c59="close"]')
   p.locator('#cxOrbit[open]').wait_for(state='visible',timeout=20000)
   log('Christmas '+key+' existing native module')
  else:
   click('#cxOrbit .xo-inspect [data-xo-close]')
   log('Christmas '+key+' existing preview only',status='LIMITED')
  p.wait_for_timeout(350)
 shot('christmas-final-orbit')
 log('F01-10 six Christmas sector inspections')
try:
 with sync_playwright() as pw:
  b=pw.firefox.launch(headless=False,args=['--kiosk'],firefox_user_prefs={'media.autoplay.default':0})
  c=b.new_context(viewport={'width':1280,'height':720},reduced_motion='no-preference')
  c.add_init_script(cursor)
  p=c.new_page();p.set_default_timeout(20000);p.on('pageerror',lambda e:errors.append(str(e)))
  with (out/'capture.log').open('w') as capture, (out/'audio-capture.log').open('w') as audio_log:
   # The two acquisition clocks are recorded independently. No CFR coercion at input.
   audio=subprocess.Popen(['ffmpeg','-hide_banner','-y','-f','pulse','-i','nexus_capture.monitor','-c:a','pcm_s16le',str(out/'raw-audio.wav')],stdin=subprocess.PIPE,stdout=audio_log,stderr=audio_log)
   time.sleep(0.7)
   rec=subprocess.Popen(['ffmpeg','-hide_banner','-y','-f','x11grab','-framerate','30','-video_size','1280x800','-i',os.environ['DISPLAY'],'-an','-c:v','libx264','-preset','ultrafast','-threads','2','-crf','18','-pix_fmt','yuv420p','-enc_time_base','1:1000','-fps_mode','passthrough',str(out/'raw-video.mkv')],stdin=subprocess.PIPE,stdout=capture,stderr=capture)
   start=time.monotonic()
   try:
    time.sleep(1);assert rec.poll() is None and audio.poll() is None
    res=p.goto(url,wait_until='commit',timeout=120000);assert res and res.ok
    log('F01-01 opening native HTML')
    ready();snap=snapshot();assert snap['coins']==300,snap
    assert int(''.join(x for x in p.locator('#coins').inner_text() if x.isdigit()))==300
    log('F01-02 clean account',detail=snap);shot('01-orbit')
    log('F01-03 actual loading completion',detail=p.evaluate('NexusR01.inspect()'))
    p.wait_for_timeout(1300)
    step('F01-04 sun updates',sun,recover_home)
    for key in ['lab','arcade','collection','puzzles','profile','shop','settings']:
     step('main planet '+key,lambda k=key:visit_main(k),recover_home)
    match()
    event()
    p.wait_for_timeout(2000)
    c.storage_state(path=str(out/'final-storage.json'))
    log('F01 uncut capture sequence finished')
   except Exception as e:
    traceback.print_exc();log('session','FAIL',str(e));failed.append('session')
    try:shot('failure')
    except Exception:pass
   finally:
    if rec.poll() is None:rec.communicate(input=b'q\n',timeout=30)
    if audio.poll() is None:audio.communicate(input=b'q\n',timeout=30)
    assert rec.returncode==0 and audio.returncode==0,(rec.returncode,audio.returncode)
    c.close();b.close()
finally:
 server.shutdown()
 (out/'session.json').write_text(json.dumps({'sha256':expected,'stages':stages,'page_errors':errors,'failures':failed,'notes':['No synthetic game state; click-ring overlay only.','Christmas campaign has a preview only in this checkpoint.','Reload reward check does not exercise a second explicit reward claim.']},indent=2,ensure_ascii=False))
assert not failed and not errors,(failed,errors)
