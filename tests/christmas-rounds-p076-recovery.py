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
  ctx=b.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce',has_touch=True)
  p=ctx.new_page();p.set_default_timeout(20000)
  errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGEERROR',str(e),flush=True)))
  def boot():
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  boot()
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#cxOrbit[open]').wait_for(timeout=20000)
  p.locator('#cxOrbit [data-xo-back]').click()
  p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
  p.evaluate("""()=>NexusQueueTraining({a:'fire',b:'ice',map:5,va:1,vb:1,speed:1,cd:1,hp:1,damage:1,move:1,infinite:true,seed:7614})""")
  p.locator('#fightCanvas').wait_for(timeout=60000)
  p.wait_for_function("window.Nexus60?.session?.match?.phase==='aim'",timeout=60000)
  p.locator('#fightStart').click()
  p.wait_for_function("NexusChristmasRounds76.inspect().current?.active.includes(14)",timeout=30000)
  q=p.evaluate('NexusChristmasRounds76.inspect().current')
  z=q['targets']['14'];m=q['camera'];box=p.locator('#fightCanvas').bounding_box()
  x=box['x']+(z['x']*m['sx']+m['x'])*box['width']/960
  y=box['y']+(z['y']*m['sy']+m['y'])*box['height']/500
  p.mouse.click(x,y)
  p.wait_for_function('NexusChristmasRounds76.has(14)')
  assert p.evaluate("Nexus60.session.world.status==='fight'")
  assert not p.evaluate("""(JSON.parse(localStorage.getItem('nexus.christmas.returned-gifts.v1')||'{}').returned||[]).includes(14)""")
  assert '14' not in p.evaluate('NexusChristmasGifts69.inspect().progress')
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  # Simulate the real user reloading the tab without quitting or finishing.
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  p.locator('#cx71ReturnGifts [data-returned-gift="14"]').wait_for()
  assert p.evaluate("""(JSON.parse(localStorage.getItem('nexus.christmas.returned-gifts.v1')||'{}').returned||[]).includes(14)""")
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  p.set_viewport_size({'width':390,'height':844})
  p.locator('#cx71ReturnGifts [data-returned-gift="14"]').tap()
  panel=p.locator('#cx76RoundPanel')
  assert panel.is_visible()
  def inside():
   bb=panel.bounding_box();v=p.evaluate('({w:innerWidth,h:innerHeight})')
   assert bb['x']>=0 and bb['y']>=0 and bb['x']+bb['width']<=v['w']+1 and bb['y']+bb['height']<=v['h']+1,(bb,v)
  inside()
  p.screenshot(path=str(out/'p076-recovery-mobile.png'))
  panel.locator('[data-cx76-min]').tap()
  assert not panel.locator('.cx76-body').is_visible()
  panel.locator('[data-cx76-min]').tap();inside()
  panel.locator('[data-action="inspect-ornament"]').tap()
  assert panel.locator('[data-cx76-count]').inner_text()=='1/1'
  panel.locator('[data-cx76-collect]').tap()
  p.locator('#cx70Puzzle [data-claim="14"]').tap()
  p.locator('#cx70Puzzle header [data-close]').tap()
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[14]
  p.locator('#cx71ReturnGifts [data-return-archive]').tap()
  p.locator('#cx70Archive [data-cx76-practice="14"]').tap()
  assert panel.is_visible()
  panel.locator('[data-action="inspect-ornament"]').tap()
  assert 'Nie przyznano kolejnej nagrody' in panel.inner_text()
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[14]
  assert not errors,errors
  print('PASS interrupted round reload, durable discovery, mobile-size touch puzzle, archive replay without duplicate',flush=True)
  b.close()
finally:server.shutdown()
