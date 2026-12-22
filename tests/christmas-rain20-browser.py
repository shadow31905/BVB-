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
  f=p.frame_locator('#cx70Sector iframe')
  f.locator('#start').click(timeout=30000)
  cv=f.locator('#board');box=cv.bounding_box()
  p.touchscreen.tap(box['x']+box['width']*.75,box['y']+box['height']*.85)
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('NexusRain20.snapshot().x>400')
  f.locator('#pause').click();t=h.evaluate('NexusRain20.snapshot().game.seconds');p.wait_for_timeout(500);assert h.evaluate('NexusRain20.snapshot().game.seconds')==t
  f.locator('#pause').click()
  p.screenshot(path=str(out/'p0720-rain-live.png'))
  # Native input only: allow misses to end round, then verify persisted result and restart.
  f.locator('#overlay').wait_for(state='visible',timeout=100000)
  s=h.evaluate('NexusRain20.snapshot()');assert s['game']['ended'] and s['save']['games']==1,s
  f.locator('#start').click();assert h.evaluate('NexusRain20.snapshot().save.games')==1
  p.locator('#cx70Sector [data-sector-index="0"]').click()
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('window.arcade?.snapshot()?.running===true',timeout=30000)
  p.locator('#cx70Sector [data-sector-index="2"]').click()
  h=p.locator('#cx70Sector iframe').element_handle().content_frame()
  h.wait_for_function('window.NexusRain20?.snapshot()?.save.games===1')
  assert not errors,errors
  print('PASS native Christmas Rain touch, pause, real round ending, save, restart, classic Stack Tower preserved',flush=True)
  b.close()
finally:server.shutdown()
