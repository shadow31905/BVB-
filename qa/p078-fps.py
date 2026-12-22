"""Measure real requestAnimationFrame intervals in the complete candidate, with animations enabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools, http.server, json, statistics, threading, math
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
out=root/'p078-evidence';out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
  for name,w,h in [('desktop',1280,720),('mobile-portrait-emulated',390,844),('mobile-landscape-emulated',802,360)]:
   p=b.new_page(viewport={'width':w,'height':h},has_touch=name!='desktop',reduced_motion='no-preference')
   p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(f'http://127.0.0.1:{server.server_port}/{entry}',wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=20000)
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxOrbit[open]').wait_for(timeout=25000)
   for key in ('campaign','modes','asteroids'):
    selector='[data-xo-asteroids]' if key=='asteroids' else f'[data-xo-planet={key}]'
    p.locator('#cxOrbit '+selector).click()
    p.locator('#cxOrbit .xo78-viewport').wait_for()
    p.wait_for_function("(key)=>NexusChristmasOrbit.inspect().inspection.textures.includes(key)",arg=key,timeout=20000)
    p.wait_for_timeout(1200)
    intervals=p.evaluate("""()=>new Promise(resolve=>{let start=null,last=null,frames=[];function tick(t){if(start===null)start=t;if(last!==null)frames.push(t-last);last=t;if(t-start>=5000)resolve(frames);else requestAnimationFrame(tick)}requestAnimationFrame(tick)})""")
    assert len(intervals)>0
    data={'viewport':name,'scene':key,'fps':round(len(intervals)*1000/sum(intervals),3),'p95_ms':round(sorted(intervals)[math.ceil(len(intervals)*.95)-1],3),'max_ms':round(max(intervals),3),'frames':len(intervals),'quality':p.evaluate('NexusChristmasOrbit.inspect().inspection.quality')}
    results.append(data);print(json.dumps(data),flush=True)
    p.screenshot(path=str(out/f'fps-{name}-{key}.png'))
    p.locator('#cxOrbit .xo-inspect [data-xo-close]').click()
   assert not errors,errors;p.close()
  b.close()
finally:
 server.shutdown();(out/'fps.json').write_text(json.dumps(results,indent=2))
assert len(results)==9
# 60Hz target: allow 2 FPS timing tolerance, not a claim about physical phones.
assert all(x['fps']>=58 and x['p95_ms']<=25 for x in results),results
print('PASS 60Hz target on CI browser at all three viewport sizes; physical device not measured')
