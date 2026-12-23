"""R01.4 targeted real native browser regression, without recording overhead."""
import functools,http.server,threading,pathlib,os,json,hashlib,time,traceback
from playwright.sync_api import sync_playwright
root=pathlib.Path.cwd(); out=root/'evidence'; out.mkdir(exist_ok=True)
entry=root/'game.html'; expected='619aeb31e7700e8b117a8955f9a5122ba4fd2355211da71e1c84a3deafb2c466'
assert hashlib.sha256(entry.read_bytes()).hexdigest()==expected
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{entry.name}'
results=[];errors=[]
def check(name,passed,detail=None):
 row={'name':name,'passed':bool(passed),'detail':detail};results.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
def ready(p):
 p.wait_for_function("document.documentElement.dataset.r01Boot==='ready'",timeout=120000)
 p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
def click(p,sel):
 p.locator(sel).first.click(timeout=30000)
def snap(p):return p.evaluate('NexusProfile061.snapshot')
def shot(p,name):p.screenshot(path=str(out/(name+'.png')))
try:
 with sync_playwright() as pw:
  b=getattr(pw,os.environ.get('NEXUS_BROWSER','firefox')).launch()
  p=b.new_page(viewport={'width':1280,'height':720})
  p.on('pageerror',lambda e:errors.append(str(e)))
  try:
   p.goto(url,wait_until='commit',timeout=120000);ready(p)
   before=snap(p);check('fresh 300 coins',before['coins']==300,before)
   check('six decorative loops registered in actual HTML',p.evaluate('NexusR026Idle.inspect().registered')==6,p.evaluate('NexusR026Idle.inspect()'))
   click(p,'#orbit61 [data-planet=arena]')
   p.locator('#matchLobby').wait_for(state='visible',timeout=60000)
   p.locator('#nxSectorLoading').wait_for(state='hidden',timeout=30000)
   click(p,'[data-rule06=classic]');click(p,'#series60 [data-format="1"]');click(p,'[data-context06=progress]');click(p,'[data-map06="0"]')
   check('BO1 progression selected',p.locator('#series60 [data-format="1"]').get_attribute('aria-pressed')=='true' and p.locator('[data-context06=progress]').get_attribute('aria-pressed')=='true')
   click(p,'#matchStart')
   for rnd in range(1,7):
    click(p,'#matchDraft:not([hidden]) #draftCards button[data-draft]')
    p.wait_for_function("document.body.dataset.phase==='aim'",timeout=60000)
    shot(p,f'aim-{rnd}');click(p,'#fightStart')
    # The GUI enters phase "fight" during countdown. Measure only a running world.
    p.wait_for_function("window.V30Lab?.world().status==='fight'&&document.body.dataset.phase==='fight'",timeout=60000)
    shot(p,f'fight-{rnd}')
    check('actual match suspends decorative loops',p.evaluate('NexusR026Idle.inspect().suspended&&NexusR026Idle.inspect().pending===0'),p.evaluate('NexusR026Idle.inspect()'))
    # Sample actual animation cadence without a synchronous canvas readback in the same sampling loop.
    cadence=p.evaluate("""()=>new Promise(resolve=>{let samples=[],last=null,start=performance.now(),w=V30Lab.world(),t0=w.t;function f(now){if(last!==null)samples.push(now-last);last=now;if(now-start>=4000||V30Lab.world()!==w||w.status!=='fight'||document.body.dataset.phase!=='fight')resolve({samples,elapsed:now-start,worldElapsed:w.t-t0,seed:w.seed,quality:document.querySelector('#fightCanvas').dataset.r02Quality});else requestAnimationFrame(f)}requestAnimationFrame(f)})""")
    (out/f'cadence-{rnd}.json').write_text(json.dumps(cadence,indent=2))
    iv=cadence['samples'];fps0=len(iv)*1000/sum(iv) if iv else 0;p950=sorted(iv)[int(.95*(len(iv)-1))] if iv else 999
    check(f'round {rnd} real cadence no readback',fps0>=58 and p950<=25,{'fps':fps0,'p95_ms':p950,'seed':cadence['seed'],'quality':cadence.get('quality'),'worldElapsed':cadence['worldElapsed'],'elapsed':cadence['elapsed']})
    check(f'round {rnd} fixed simulation time',cadence['worldElapsed']>=0 and abs(cadence['worldElapsed']-cadence['elapsed']/1000)<=.5,{'worldElapsed':cadence['worldElapsed'],'wallElapsed':cadence['elapsed']/1000})
    check('R02 tier available',cadence.get('quality') in ['low','medium','high','ultra'],cadence.get('quality'))
    print('RASTER',p.evaluate('NexusR02Render.raster.inspect()'),flush=True)
    # A short round can finish during cadence measurement; its outcome still needs checking.
    if p.evaluate("V30Lab.world().status")!='fight':
     check('actual pixel continuity measurement available',False,'round ended before readback test')
     p.wait_for_function("['complete','draft'].includes(document.body.dataset.phase)",timeout=180000)
     if p.locator('#matchResult').is_visible():break
     continue
    data=p.evaluate("""()=>new Promise(resolve=>{
      const cv=document.querySelector('#fightCanvas'),mod=document.querySelector('#v32Module'),
       small=document.createElement('canvas');small.width=128;small.height=67;const g=small.getContext('2d',{willReadFrequently:true});
      const start=performance.now();let last=null,lastSample=-1e9,intervals=[],samples=[];
      function f(now){
        let w=V30Lab.world();if(last!==null)intervals.push(now-last);last=now;
        if(now-lastSample>=500){lastSample=now;const r=cv.getBoundingClientRect(),q=document.querySelector('.hud585-events').getBoundingClientRect();
         g.drawImage(cv,0,0,128,67);let d=g.getImageData(0,0,128,67).data,hash=2166136261,bright=0;
         for(let i=0;i<d.length;i+=4){hash=Math.imul(hash^(d[i]|d[i+1]<<8|d[i+2]<<16),16777619)>>>0;if(d[i]+d[i+1]+d[i+2]>60)bright++}
         samples.push({ms:now-start,t:w.t,status:w.status,hash,bright,hidden:mod.hidden,x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,controlsBottom:q.bottom,balls:w.balls.map(b=>[b.x,b.y,b.hp])})
        }
        if(now-start>=6000||w.status!=='fight'||document.body.dataset.phase!=='fight')resolve({samples,intervals,viewport:{w:innerWidth,h:innerHeight}});else requestAnimationFrame(f);
      }requestAnimationFrame(f)
    })""")
    (out/f'round-{rnd}.json').write_text(json.dumps(data,indent=2))
    live=[x for x in data['samples'] if x['status']=='fight']; intervals=data['intervals']
    check(f'round {rnd} real world and rendered image advance',len(live)>=3 and live[-1]['t']>live[0]['t'] and len({x['hash'] for x in live})>=3,{'samples':len(live),'world_seconds':live[-1]['t']-live[0]['t'] if live else 0,'hashes':len({x['hash'] for x in live})})
    check(f'round {rnd} stable viewport and visible controls',bool(live) and all(x['w']>=790 and x['y']>=0 and x['bottom']<=720 and x['controlsBottom']<=720 and x['bright']>=100 for x in live) and all(max(x[k] for x in live)-min(x[k] for x in live)<=1 for k in ['x','y','w','h']),{'bounds':[{k:x[k] for k in ['x','y','w','h','controlsBottom','hidden']} for x in live]})
    fps=len(intervals)*1000/sum(intervals) if intervals else 0
    p95=sorted(intervals)[int(.95*(len(intervals)-1))] if intervals else 999
    print('READBACK-LOADED CADENCE',{'fps':fps,'p95_ms':p95,'samples':len(intervals)},flush=True)
    p.wait_for_function("['complete','draft'].includes(document.body.dataset.phase)",timeout=180000)
    if p.locator('#matchResult').is_visible():break
   check('actual BO1 completed',p.locator('#matchResult').is_visible())
   after=snap(p);shot(p,'match-result')
   check('match reward exactly once',after['matches']==before['matches']+1 and after['coins']>before['coins'],after)
   if p.locator('#replayLast03').is_visible():
    click(p,'#replayLast03');p.wait_for_function("document.querySelector('#rpPlay03')&&!document.querySelector('#rpPlay03').disabled",timeout=30000);click(p,'#rpPlay03');p.wait_for_timeout(2000);shot(p,'replay');click(p,'#rpClose03');check('native replay opens',True);check('replay no reward changes',snap(p)==after);diag=p.evaluate('NexusReplay76Diagnostics.inspect()');check('native final replay fully encoded',bool(diag) and diag['pending']==0 and diag['failed']==0 and len(diag['frames'])>=2 and all(b['t']>=a['t'] for a,b in zip(diag['frames'],diag['frames'][1:])) and abs(diag['frames'][-1]['t']-p.evaluate('V30Lab.world().t'))<.02,diag)
   else:check('native replay',False)
   click(p,'#matchExit');p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=30000)
   p.wait_for_function('!NexusR026Idle.inspect().suspended&&NexusR026Idle.inspect().pending===6',timeout=20000)
   check('all six loops resume on actual return to orbit',True,p.evaluate('NexusR026Idle.inspect()'))
   p.reload(wait_until='commit',timeout=120000);ready(p)
   check('reward persists after reload',snap(p)['coins']==after['coins'] and snap(p)['matches']==after['matches'])
   check('no page errors',not errors,errors);check('caches cleared after exit/reload',all(p.evaluate('NexusR02Render.raster.inspect()')[k]==0 for k in ['images','glows','layers']));print('CACHE AFTER MATCH',p.evaluate('NexusR02Render.raster.inspect()'),flush=True)
  except Exception as e:
   traceback.print_exc();check('native execution',False,str(e))
   try:shot(p,'failure')
   except Exception:pass
  finally:b.close()
finally:
 server.shutdown();(out/'results.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
assert results and all(r['passed'] for r in results),[r['name'] for r in results if not r['passed']]
