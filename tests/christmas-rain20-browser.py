from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
cfg=json.loads((root/'current.json').read_text())
out=root/'christmas-p070-evidence';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox'])
  p=b.new_page(viewport={'width':1280,'height':800},has_touch=True)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:8765/'+cfg['entry'],timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=20000)
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#cxOrbit[open]').wait_for(timeout=30000)
  p.evaluate("NexusChristmasSectors70.open('arcade',2)")
  assert p.evaluate('NexusChristmasOrbit.inspect().renderSuspended') is True
  frames=p.evaluate('NexusChristmasOrbit.inspect().frames');p.wait_for_timeout(200);assert p.evaluate('NexusChristmasOrbit.inspect().frames')==frames
  f=p.frame_locator('#cx70Sector iframe')
  f.locator('#start').click(timeout=30000)
  cv=f.locator('#board');box=cv.bounding_box()
  p.touchscreen.tap(box['x']+box['width']*.75,box['y']+box['height']*.85)
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('NexusRain20.snapshot().x>400')
  # First create one catch through native pointer movement, then deliberately miss.
  h.wait_for_function("NexusRain20.snapshot().items.some(x=>x.kind!=='trap')")
  import time
  deadline=time.monotonic()+25
  while time.monotonic()<deadline:
   q=h.evaluate('NexusRain20.snapshot()')
   if q['game']['combo']>=1:break
   items=sorted([i for i in q['items'] if i['kind']!='trap'],key=lambda i:(478-i['y']-i['size']/2)/i['v'])
   if items:
    box=cv.bounding_box();p.mouse.move(box['x']+box['width']*items[0]['x']/720,box['y']+box['height']*.85)
   p.wait_for_timeout(30)
  else:raise AssertionError('No real catch')
  q=h.evaluate('NexusRain20.snapshot()');lives=q['game']['lives'];points=q['game']['score']
  h.wait_for_function("NexusRain20.snapshot().items.some(x=>x.kind!=='trap')")
  items=h.evaluate("NexusRain20.snapshot().items.filter(x=>x.kind!=='trap').sort((a,b)=>(478-a.y-a.size/2)/a.v-(478-b.y-b.size/2)/b.v)")
  x=.98 if items[0]['x']<360 else .02
  box=cv.bounding_box();p.mouse.move(box['x']+box['width']*x,box['y']+box['height']*.85)
  h.wait_for_function("(n)=>NexusRain20.snapshot().game.lives<n",arg=lives,timeout=15000)
  q=h.evaluate('NexusRain20.snapshot()');assert q['game']['combo']==0 and q['game']['lives']==lives-1 and q['game']['score']>=points,q
  assert 'seria przerwana' in f.locator('#loss').inner_text()
  print('PASS native miss breaks streak: '+json.dumps(q['game']),flush=True)
  f.locator('#pause').click();t=h.evaluate('NexusRain20.snapshot().game.seconds');p.wait_for_timeout(500);assert h.evaluate('NexusRain20.snapshot().game.seconds')==t
  f.locator('#pause').click()
  p.screenshot(path=str(out/'p0720-rain-live.png'))
  print('RAIN PERF '+json.dumps(h.evaluate('NexusRain20.performance()')),flush=True)
  # Native input only: allow misses to end round, then verify persisted result and restart.
  f.locator('#overlay').wait_for(state='visible',timeout=100000)
  s=h.evaluate('NexusRain20.snapshot()');assert s['game']['ended'] and s['save']['games']==1,s
  f.locator('#start').click();assert h.evaluate('NexusRain20.snapshot().save.games')==1
  p.locator('#cx70Sector [data-sector-index="0"]').click()
  assert p.evaluate('NexusChristmasOrbit.inspect().renderSuspended') is False
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('window.arcade?.snapshot()?.running===true',timeout=30000)
  p.locator('#cx70Sector [data-sector-index="2"]').click()
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('window.NexusRain20?.snapshot()?.save.games===1')
  assert not errors,errors
  print('PASS native Christmas Rain touch, pause, real round ending, save, restart, classic Stack Tower preserved',flush=True)
  b.close()
finally:server.shutdown()
