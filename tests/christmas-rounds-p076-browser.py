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
  p.locator('#cx76RoundDock summary').click()
  p.locator('#cx76RoundDock [data-cx76-open="12"]').click()
  panel=p.locator('#cx76RoundPanel')
  assert panel.is_visible()
  assert panel.locator('[data-cx76-count]').inner_text()=='0/1'
  before=p.evaluate('Nexus60.session.world.t')
  p.wait_for_timeout(650)
  assert p.evaluate('Nexus60.session.world.t')>before
  h=panel.locator('[data-cx76-drag]').bounding_box()
  old=panel.bounding_box()
  p.mouse.move(h['x']+25,h['y']+12);p.mouse.down();p.mouse.move(h['x']-70,h['y']+45,steps=6);p.mouse.up()
  assert panel.bounding_box()['x']<old['x']-30
  grip=panel.locator('[data-cx76-resize]').bounding_box()
  old=panel.bounding_box()
  p.mouse.move(grip['x']+8,grip['y']+8);p.mouse.down();p.mouse.move(grip['x']-34,grip['y']-28,steps=6);p.mouse.up()
  assert panel.bounding_box()['width']<old['width']-20
  panel.locator('[data-cx76-min]').click();assert not panel.locator('.cx76-body').is_visible()
  panel.locator('[data-cx76-min]').click();assert panel.locator('.cx76-body').is_visible()
  panel.locator('[data-action="inspect-edge"]').click()
  assert panel.locator('[data-cx76-count]').inner_text()=='1/1'
  assert p.evaluate('NexusChristmasGifts69.inspect().revealed.includes(12)')
  assert p.evaluate('NexusChristmasGifts69.stars()')==0
  p.screenshot(path=str(out/'p076-live-puzzle.png'))
  panel.locator('[data-cx76-close]').click()
  p.wait_for_function("NexusChristmasRounds76.inspect().current?.active.includes(13)",timeout=30000)
  x,y=spot(13);p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(520);p.mouse.up()
  p.wait_for_function('NexusChristmasRounds76.has(13)')
  if not p.locator('#cx76RoundDock').evaluate('(e)=>e.open'):p.locator('#cx76RoundDock summary').click()
  p.locator('#cx76RoundDock [data-cx76-open="13"]').click()
  panel.locator('[data-action="activate-symbol"][data-index="0"]').click()
  panel.locator('[data-cx76-close]').click()
  assert p.evaluate('NexusChristmasGifts69.inspect().progress[13].values')==[0]
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  assert p.evaluate('NexusChristmasGifts69.stars()')==0
  p.screenshot(path=str(out/'p076-native-round.png'))
  p.locator('#matchQuit').click()
  p.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
  assert p.evaluate('NexusChristmasRounds76.has(12)&&NexusChristmasRounds76.has(13)')
  p.wait_for_function("document.querySelector('#cx71ReturnGifts [data-returned-gift=\"13\"]')")
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  assert p.evaluate('NexusChristmasRounds76.has(12)&&NexusChristmasRounds76.has(13)')
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  assert p.evaluate('NexusChristmasGifts69.inspect().progress[13].values')==[0]
  p.locator('#cx71ReturnGifts [data-returned-gift="13"]').click()
  assert panel.locator('[data-action="activate-symbol"][data-index="0"]').is_disabled()
  for i in [1,2]:panel.locator('[data-action="activate-symbol"][data-index="'+str(i)+'"]').click()
  assert panel.locator('[data-cx76-count]').inner_text()=='1/1'
  panel.locator('[data-cx76-collect]').click()
  p.locator('#cx70Puzzle [data-claim="13"]').click()
  p.locator('#cx70Puzzle header [data-close]').click()
  p.locator('#cx71ReturnGifts [data-returned-gift="12"]').click()
  p.locator('#cx70Puzzle [data-claim="12"]').click()
  p.locator('#cx70Puzzle header [data-close]').click()
  assert p.evaluate('NexusChristmasGifts69.stars()')==75
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed.sort((a,b)=>a-b)')==[12,13]
  p.locator('#cx71ReturnGifts [data-return-archive]').click()
  p.locator('#cx70Archive [data-cx76-practice="13"]').click()
  assert panel.is_visible()
  for i in [0,1,2]:panel.locator('[data-action="activate-symbol"][data-index="'+str(i)+'"]').click()
  assert 'Nie przyznano kolejnej nagrody' in panel.inner_text()
  assert p.evaluate('NexusChristmasGifts69.stars()')==75
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed.sort((a,b)=>a-b)')==[12,13]
  panel.locator('[data-cx76-close]').click()
  assert not errors,errors
  print('PASS P07.6 actual training: tap, hold, non-modal panel drag/resize/minimize, progress live and home, exact rewards and practice without duplicate',flush=True)
  b.close()
finally:server.shutdown()
