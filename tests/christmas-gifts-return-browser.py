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
  p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def boot():
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  def enter():
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxOrbit[open]').wait_for(timeout=20000)
   p.wait_for_function("NexusChristmasTransit.last?.kind==='entry' && NexusChristmasTransit.last.status==='ready'")
  def leave():
   p.locator('#cxOrbit [data-xo-back]').click()
   p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
  def gift(i):return p.locator('#cx71ReturnGifts [data-returned-gift="'+str(i)+'"]')
  def detail(i):
   gift(i).click();p.locator('#cx70Puzzle[open]').wait_for()
  def close():p.locator('#cx70Puzzle header [data-close]').click()
  def progress(expected):
   assert p.locator('#cx70Puzzle .cx70-task-count').inner_text()==expected
  def expedition():
   p.locator('#cxOrbit [data-xo-planet=puzzles]').click()
   p.locator('#cxOrbit [data-xo-open]').click()
   p.locator('#christmas59[open] #cxExpedition .cx-map').wait_for()
  def close_expedition():p.locator('#christmas59 [data-c59=close]').click()
  boot()
  assert not p.locator('#cx71ReturnGifts').count()
  # Cancelled entry never publishes a parcel.
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#cxTransit[open] [data-cancel]').click()
  p.locator('#cxTransit').wait_for(state='hidden')
  assert not p.locator('#cx71ReturnGifts').count()
  assert p.evaluate('NexusChristmasSecrets.inspect().spawned.length')==0
  enter();assert not p.locator('#cx71ReturnGifts').count();leave()
  gift(1).wait_for();assert not gift(2).count()
  detail(1);progress('0/1');assert p.locator('#cx70Puzzle [data-claim-locked]').is_disabled();close()
  p.screenshot(path=str(out/'returned-first-parcel.png'))
  enter();assert not gift(2).count()
  expedition()
  p.locator('#cxExpedition [data-cx70-object="2"]').click()
  p.locator('#cx70Puzzle [data-action="light"]').click();progress('1/2');close()
  close_expedition();leave()
  gift(2).wait_for();detail(2);progress('1/2')
  assert p.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
  assert 'Odszukaj ujawniony' in p.locator('#cx70Puzzle .cx70-task-list').inner_text()
  assert float(p.locator('#cx70Puzzle .cx70-progress-preview svg').evaluate("(e)=>getComputedStyle(e).opacity"))>.22
  assert p.locator('#cx70Puzzle .cx71-readonly .cx70-board').is_visible()
  assert p.locator('#cx70Puzzle .cx71-readonly button:not([disabled])').count()==0
  p.screenshot(path=str(out/'returned-partial-puzzle.png'));close()
  boot();detail(2);progress('1/2');close()
  enter();expedition()
  p.locator('#cxExpedition [data-cx70-object="2"]').click()
  progress('1/2');p.locator('#cx70Puzzle [data-action="inspect-shadow"]').click();progress('2/2')
  # Solve in its authentic location, but leave before collecting it.
  assert p.locator('#cx70Puzzle [data-claim="2"]').is_enabled();close()
  close_expedition();leave()
  assert gift(2).get_attribute('data-ready')=='true';detail(2);progress('2/2')
  assert p.locator('#cx70Puzzle [data-claim="2"]').is_enabled()
  p.locator('#cx70Puzzle [data-claim="2"]').click()
  assert p.evaluate('NexusChristmasGifts69.stars()')==100
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[2]
  close();assert not gift(2).count()
  boot();assert not gift(2).count();assert p.evaluate('NexusChristmasGifts69.stars()')==100
  p.locator('#cx71ReturnGifts [data-return-archive]').click()
  p.locator('#cx70Archive [data-archive-replay="2"]').click();close()
  assert p.evaluate('NexusChristmasGifts69.stars()')==100
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[2]
  # The bell clue must not be leaked, but once found it remains readable on home orbit.
  enter();expedition()
  p.locator('#cxExpedition [data-cx70-object="8"]').click();close()
  close_expedition();leave();detail(8)
  assert 'Najpierw zbadaj tablicę' in p.locator('#cx70Puzzle .cx71-readonly').inner_text()
  assert 'Wzór:' not in p.locator('#cx70Puzzle .cx71-readonly').inner_text();close()
  enter();expedition();p.locator('#cxExpedition [data-cx="clue:bells"]').click()
  close_expedition();leave();detail(8)
  assert 'Wzór:' in p.locator('#cx70Puzzle .cx71-readonly').inner_text()
  assert p.locator('#cx70Puzzle [data-action]').count()==0
  p.screenshot(path=str(out/'returned-discovered-clue.png'));close()
  assert p.evaluate('NexusChristmasGifts69.stars()')==100
  print('PASS discovered bell clue retained on main orbit; hidden answer not leaked before discovery',flush=True)
  assert not errors,errors
  print('PASS returned parcels: cancellation, genuine departure, no premature display, partial progress, reload, remote claim and replay without duplicate rewards',flush=True)
  p.close();b.close()
finally:server.shutdown()
