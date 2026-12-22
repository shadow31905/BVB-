from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
cfg=json.loads((root/'current.json').read_text())
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
  p.set_default_timeout(20000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  p.evaluate("""()=>NexusQueueTraining({a:'fire',b:'ice',map:2,va:1,vb:1,speed:1,cd:1,hp:.5,damage:2,move:1,infinite:false,seed:7612})""")
  p.wait_for_function("window.Nexus60?.session?.match?.phase==='aim'",timeout=60000)
  p.locator('#fightStart').click()
  p.locator('#matchResult').wait_for(state='visible',timeout=120000)
  p.wait_for_function("window.NexusReplay76Diagnostics?.inspect()?.pending===0",timeout=30000)
  stats=p.evaluate('NexusReplay76Diagnostics.inspect()')
  assert stats['failed']==0 and stats['finished']==stats['accepted'] and stats['retained']>=2,stats
  assert stats['retained']<=440
  assert all(f['mime'].startswith('data:image/webp') for f in stats['frames']),stats
  times=[f['t'] for f in stats['frames']]
  assert times==sorted(times)
  assert all(len(f['hp'])==2 and len(f['max'])==2 for f in stats['frames'])
  p.locator('#replayLast03').click()
  p.wait_for_function("document.querySelector('#rpImage03')?.naturalWidth>0")
  dimensions=p.evaluate("()=>[document.querySelector('#rpImage03').naturalWidth,document.querySelector('#rpImage03').naturalHeight,document.querySelector('#fightCanvas').width,document.querySelector('#fightCanvas').height]")
  assert dimensions[:2]==dimensions[2:],dimensions
  p.locator('#rpSeek03').evaluate("(e)=>{e.value=e.max;e.dispatchEvent(new Event('input',{bubbles:true}))}")
  p.wait_for_function("document.querySelector('#rpImage03')?.complete&&document.querySelector('#rpImage03').naturalWidth>0")
  assert float(p.locator('#rpInfo03').inner_text().split(' s')[0])==round(times[-1],1)
  p.locator('#rpPlay03').click();p.locator('#rpClose03').click()
  assert not errors,errors
  print('PASS native replay: '+json.dumps({'frames':stats['retained'],'encoded':stats['finished'],'failed':stats['failed'],'dimensions':dimensions[:2],'last_t':times[-1]}),flush=True)
  b.close()
finally:server.shutdown()
