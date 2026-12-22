from pathlib import Path
from playwright.sync_api import sync_playwright
import json, threading, functools, http.server, statistics, math
root=Path(__file__).resolve().parent.parent
cfg=json.loads((root/'current.json').read_text())
target=root/cfg['entry']
src=target.read_text(encoding='utf-8')
def swap(a,b):
 global src
 assert src.count(a)==1,(a[:120],src.count(a))
 src=src.replace(a,b,1)
# Instrument the actual frame loop, without changing its render, physics, or replay.
swap("function frame(now){if(disposed)return;", """window.__p076perf={rows:[],last:null,enabled:false,mode:'async',parts:{}};
function frame(now){if(disposed)return;""")
swap("let ct60=performance.now(),step60=0;while(acc>=BVB.STEP&&world.status==='fight')", "let ct60=performance.now(),step60=0;const pf=window.__p076perf;const prev=pf.last;pf.last=now;while(acc>=BVB.STEP&&world.status==='fight')")
swap("battleSound();window.NexusV53?.music(world);updateHUD();paint();captureReplay03(world,canvas)", """const afterPhysics=performance.now();battleSound();window.NexusV53?.music(world);updateHUD();const beforePaint=performance.now();paint();const afterPaint=performance.now();captureReplay03(world,canvas);const afterReplay=performance.now();if(pf.enabled&&prev!==null&&pf.rows.length<20000)pf.rows.push({frame:now-prev,physics:afterPhysics-ct60,hudAudio:beforePaint-afterPhysics,paint:afterPaint-beforePaint,replay:afterReplay-afterPaint,t:world.t,steps:step60,...pf.parts})""")
# Controlled diagnostic variants only; the actual game build remains unchanged in production.
swap("function captureReplay03(w,canvas,force=false){if(!w||!canvas||w.t<0)return;", "function captureReplay03(w,canvas,force=false){if(!w||!canvas||w.t<0||(!force&&window.__p076perf?.mode==='none'))return;")
swap("max:w.balls.map((b,i)=>w.teamMax(i))},force);}", "max:w.balls.map((b,i)=>w.teamMax(i))},force||window.__p076perf?.mode==='sync');}")
swap("function paint(){ctx.setTransform(1,0,0,1,0,0);", "function paint(){const fp=window.__p076perf;const a76=performance.now();ctx.setTransform(1,0,0,1,0,0);")
swap("phase,round,countdown,paused,m);ctx.save();path(world.polygon());", "phase,round,countdown,paused,m);const b76=performance.now();ctx.save();path(world.polygon());")
swap("for(const n of world.neutrals)orb(n);for(const b of [...world.balls,...(world.children||[])])if(b.hp>0)orb(b);", "const c76=performance.now();for(const n of world.neutrals)orb(n);for(const b of [...world.balls,...(world.children||[])])if(b.hp>0)orb(b);")
swap("fx44CombatPaint();for(const f of world.fx)", "fx44CombatPaint();const d76=performance.now();for(const f of world.fx)")
swap("V30.overlay(ctx,world,ping);Visual60.finish(ctx,world);}", "V30.overlay(ctx,world,ping);Visual60.finish(ctx,world);if(fp?.enabled)fp.parts={terrain:b76-a76,effects:c76-b76,balls:d76-c76,finish:performance.now()-d76};}")
target.write_text(src,encoding='utf-8')
out=root/'christmas-p070-evidence';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
def stats(values):
 a=sorted(values)
 return {'mean':statistics.mean(a),'p95':a[math.ceil(.95*len(a))-1],'max':a[-1]}
results=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  for event in [True]:
   ctx=browser.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce')
   p=ctx.new_page();p.set_default_timeout(20000)
   errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
   if event:
    p.locator('#orbit61 [data-planet=event]').click()
    p.locator('#cxOrbit[open]').wait_for(timeout=20000)
    p.locator('#cxOrbit [data-xo-back]').click()
    p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
   for index,mapid in enumerate([2,5,3,8]):
    for mode in (['sync','async','none'] if index%2==0 else ['async','sync','none']):
     p.evaluate("(mode)=>{__p076perf.mode=mode}",mode)
     p.evaluate("(map)=>NexusQueueTraining({a:'fire',b:'ice',map,va:1,vb:1,speed:1,cd:1,hp:1,damage:1,move:1,infinite:true,seed:7612+map})",mapid)
     p.wait_for_function("window.Nexus60?.session?.match?.phase==='aim'",timeout=60000)
     p.locator('#fightStart').click()
     p.wait_for_function("Nexus60.session?.world?.status==='fight'",timeout=30000)
     p.wait_for_function("Nexus60.session.world.t>=2",timeout=60000)
     p.evaluate("()=>{__p076perf.rows=[];__p076perf.last=null;__p076perf.enabled=true}")
     p.wait_for_function("Nexus60.session.world.t>=10",timeout=120000)
     rows=p.evaluate("()=>{__p076perf.enabled=false;return __p076perf.rows}")
     assert len(rows)>20,(mapid,event,len(rows))
     row={'map':mapid,'event':event,'mode':mode,'samples':len(rows),'fps':1000/statistics.mean([x['frame'] for x in rows])}
     for key in ['frame','physics','hudAudio','paint','replay','terrain','effects','balls','finish']:row[key]=stats([x[key] for x in rows])
     row['slowReplayFrames']=sum(x['replay']>8 for x in rows)
     row['slowFrames']=sum(x['frame']>25 for x in rows)
     results.append(row)
     (out/'p076-paired-profile.json').write_text(json.dumps(results,indent=2))
     print('PROFILE '+json.dumps(row),flush=True)
     p.locator('#matchQuit').click()
     p.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
   assert not errors,errors
   ctx.close()
  browser.close()
 assert len(results)==12
 print('PASS paired diagnostic: same Chromium runner and seeds, 4 arenas, sync/async/no-recording comparison; no-recording is diagnostic only',flush=True)
finally:server.shutdown()
