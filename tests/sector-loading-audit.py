from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  errors=[]
  def open_page(width=1280,height=720):
   p=browser.new_page(viewport={'width':width,'height':height})
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=30000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   return p
  def home(p):
   p.locator('#back').click()
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  def arena(p):
   p.locator('#orbit61 [data-planet=arena]').click()
   p.locator('#nxSectorLoading').wait_for()
   p.wait_for_function("NexusSectorLoading.inspect()?.completed===2",timeout=30000)
  def wait_ready(p):
   p.locator('#nxSectorLoading').wait_for(state='detached',timeout=30000)
   p.locator('[data-context06=progress]').wait_for()
   last=p.evaluate('NexusSectorLoading.last')
   assert last['status']=='ready' and last['completed']==4 and not last['error'] and not last['renderError'],last
   return last
  p=open_page()
  p.locator('#orbit61 [data-planet=settings]').click()
  panel=p.locator('#nxSectorLoadingSettings')
  panel.wait_for()
  assert panel.locator('input').count()==6
  panel.locator('[name=fps]').select_option('120')
  panel.locator('[name=transition]').select_option('short')
  assert p.evaluate("NexusSectorLoading.settings.fps")== '120'
  home(p)
  # Delay initial image promises only; do not extend the real navigation gate when rerolling.
  p.evaluate("""()=>{const old=HTMLImageElement.prototype.decode;window.restoreDecode=()=>HTMLImageElement.prototype.decode=old;let until=performance.now()+800;HTMLImageElement.prototype.decode=function(){const wait=performance.now()<until;return old.call(this).then(()=>wait?new Promise(r=>setTimeout(r,6000)):undefined)};window.loadingSound={fx:0,music:0};const src=AudioBufferSourceNode.prototype.start,osc=OscillatorNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.loadingSound.fx++;return src.apply(this,args)};OscillatorNode.prototype.start=function(...args){window.loadingSound.music++;return osc.apply(this,args)}}""")
  arena(p)
  p.wait_for_function("NexusSectorLoading.inspect()?.frames>2",timeout=15000)
  before=p.evaluate("NexusSectorLoading.inspect()")
  p.wait_for_timeout(1000)
  p.locator('#nxSectorLoading [data-shuffle]').click()
  p.wait_for_function("NexusSectorLoading.inspect()?.switches===1",timeout=3000)
  after=p.evaluate("NexusSectorLoading.inspect()")
  assert after['completed']==2 and after['switches']==1,after
  p.locator('#nxSectorLoading [data-info]').click()
  assert 'CD ' in p.locator('#nxSectorLoading [data-tip]').inner_text()
  result=wait_ready(p)
  assert result['switches']==1 and result['frames']>5 and result['targetFPS'] in (30,60,120),result
  sound=p.evaluate("loadingSound")
  # Test music starts and genuine native combat audio separately.
  assert sound['music']>=4,sound
  native_audio=p.evaluate("""async()=>{
    const ctx=new AudioContext();await ctx.resume();
    const d=NexusSectorLoadingBattle.create();d.newRound();
    let prior=loadingSound.fx;
    for(let i=0;i<1500&&loadingSound.fx===prior;i++){d.advance(.05);d.audio(ctx);}
    const count=loadingSound.fx-prior;d.dispose();await ctx.close();return count;
  }""")
  assert native_audio>0,(native_audio,sound)
  print('PASS reroll without delaying navigation, original music and native battle audio',result,sound,native_audio,flush=True)
  home(p)
  # Inject decode failure; both retries must be real failures with actionable diagnostic.
  p.evaluate("""()=>{restoreDecode();const old=HTMLImageElement.prototype.decode;window.restoreDecode=()=>HTMLImageElement.prototype.decode=old;HTMLImageElement.prototype.decode=function(){return Promise.reject(new Error('TEST_RESOURCE_FAILURE'))}}""")
  p.locator('#orbit61 [data-planet=arena]').click()
  p.locator('#nxSectorLoading [data-retry]').wait_for(timeout=30000)
  assert 'TEST_RESOURCE_FAILURE' in p.locator('#nxSectorLoading [data-error]').inner_text()
  assert p.evaluate('NexusSectorLoading.inspect().attempts')==2
  p.evaluate('()=>{restoreDecode();}')
  p.locator('#nxSectorLoading [data-retry]').click()
  result=wait_ready(p)
  print('PASS automatic retry, explicit diagnostic and successful manual retry',result,flush=True)
  home(p)
  p.locator('#orbit61 [data-planet=settings]').click()
  panel=p.locator('#nxSectorLoadingSettings');panel.wait_for()
  assert panel.locator('[name=fps]').input_value()=='120'
  panel.locator('[name=demo]').uncheck()
  panel.locator('[name=music]').uncheck()
  panel.locator('[name=fx]').uncheck()
  panel.locator('[name=tips]').uncheck()
  panel.locator('[name=transition]').select_option('off')
  home(p)
  p.evaluate("""()=>{const old=HTMLImageElement.prototype.decode;window.restoreDecode=()=>HTMLImageElement.prototype.decode=old;HTMLImageElement.prototype.decode=function(){return old.call(this).then(()=>new Promise(r=>setTimeout(r,1500)))}}""")
  # A disabled demonstration must not spawn a world. Lobby may have no image promises, so read state if the loader is still visible.
  p.locator('#orbit61 [data-planet=arena]').click()
  p.locator('[data-context06=progress]').wait_for()
  p.locator('#nxSectorLoading').wait_for(state='detached',timeout=30000)
  assert p.evaluate('NexusSectorLoading.last.frames')==0
  home(p)
  p.locator('#orbit61 [data-planet=settings]').click();panel=p.locator('#nxSectorLoadingSettings');panel.wait_for()
  panel.locator('[name=enabled]').uncheck()
  home(p)
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=30000);p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
  assert p.evaluate('NexusSectorLoading.settings.enabled') is False
  p.locator('#orbit61 [data-planet=arena]').click();p.locator('[data-context06=progress]').wait_for()
  assert not p.locator('#nxSectorLoading').count()
  print('PASS persistent user settings and optional demonstration/loader',flush=True)
  p.close()
  for width,height in [(390,844),(820,390)]:
   p=open_page(width,height)
   p.evaluate("""()=>{const old=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return old.call(this).then(()=>new Promise(r=>setTimeout(r,3500)))}}""")
   arena(p)
   for sel in ['canvas','[data-back]','[data-shuffle]','progress']:
    bounds=p.locator('#nxSectorLoading '+sel).bounding_box()
    assert bounds and bounds['x']>=-1 and bounds['y']>=-1 and bounds['x']+bounds['width']<=width+1 and bounds['y']+bounds['height']<=height+1,(width,height,sel,bounds)
   p.locator('#nxSectorLoading [data-back]').click()
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
   p.close()
   print('PASS viewport',width,height,flush=True)
  assert not errors,errors
  browser.close()
finally:server.shutdown()
