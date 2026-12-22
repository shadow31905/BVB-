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
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
  p.set_default_timeout(20000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#cxOrbit[open]').wait_for(timeout=20000)
  p.locator('#cxOrbit [data-xo-back]').click()
  p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  p.evaluate("""()=>NexusQueueTraining({a:'fire',b:'ice',map:2,va:1,vb:1,speed:1,cd:1,hp:1,damage:1,move:1,infinite:true,seed:7612})""")
  p.locator('#fightCanvas').wait_for(timeout=60000)
  p.wait_for_function("window.Nexus60?.session?.match?.phase==='aim'",timeout=60000)
  assert p.evaluate('Nexus60.session.world.mapId')==2
  p.locator('#fightStart').click()
  p.wait_for_function("Nexus60.session?.world?.status==='fight'",timeout=30000)
  p.wait_for_function("NexusChristmasRounds76.inspect().current?.active.includes(12)",timeout=30000)
  def spot(i):
   q=p.evaluate('NexusChristmasRounds76.inspect().current')
   z=q['targets'][str(i)];m=q['camera'];box=p.locator('#fightCanvas').bounding_box()
   return box['x']+(z['x']*m['sx']+m['x'])*box['width']/960,box['y']+(z['y']*m['sy']+m['y'])*box['height']/500
  box=p.locator('#fightCanvas').bounding_box()
  p.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
  assert p.evaluate('NexusChristmasRounds76.inspect().saved.found')=={}
  x,y=spot(12);p.mouse.click(x,y)
  p.wait_for_function('NexusChristmasRounds76.has(12)')
  assert p.evaluate('Nexus60.session.world.status')=='fight'
  p.wait_for_function("NexusChristmasRounds76.inspect().current?.active.includes(13)",timeout=30000)
  x,y=spot(13);p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(520);p.mouse.up()
  p.wait_for_function('NexusChristmasRounds76.has(13)')
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  assert p.evaluate('NexusChristmasGifts69.stars()')==0
  p.screenshot(path=str(out/'p076-native-round.png'))
  p.locator('#matchQuit').click()
  p.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
  assert p.evaluate('NexusChristmasRounds76.has(12)&&NexusChristmasRounds76.has(13)')
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  assert p.evaluate('NexusChristmasRounds76.has(12)&&NexusChristmasRounds76.has(13)')
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  assert not errors,errors
  print('PASS P07.6 actual training: hidden tap and hold, no reward or combat interruption, durable discovery after reload',flush=True)
  b.close()
finally:server.shutdown()
