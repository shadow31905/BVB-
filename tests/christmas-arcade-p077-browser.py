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
  p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce',has_touch=True)
  p.set_default_timeout(20000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def boot():
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  boot()
  def enter_arcade():
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxOrbit[open]').wait_for(timeout=20000)
   p.locator('#cxOrbit [data-xo-planet=arcade]').click()
   p.locator('#cxOrbit [data-xo-open]').click()
   p.locator('#cx70Sector iframe').wait_for()
   return p.locator('#cx70Sector iframe').element_handle().content_frame()
  def stack_info(f):
   return f.evaluate('NexusChristmasArcade77.inspect().stack')
  def play5(f):
   f.wait_for_function('window.arcade?.snapshot()?.running===true')
   assert stack_info(f)['site'] is None
   result=f.evaluate("""async()=>{for(let i=0;i<5;i++){let deadline=performance.now()+15000;await new Promise((ok,fail)=>{function loop(){let s=arcade.snapshot();if(s.ended)return fail(Error('Stack ended'));if(Math.abs(s.moving.offset)<.10){document.getElementById('drop').click();return ok()}if(performance.now()>deadline)return fail(Error('Stack time'));requestAnimationFrame(loop)}loop()})}return arcade.snapshot().score}""")
   assert result==5,result
   f.wait_for_function('NexusChristmasArcade77.inspect().stack.target!==null')
   f.wait_for_timeout(650)
   return stack_info(f)
  def miss(f):
   f.wait_for_function("()=>{const s=arcade.snapshot(),m=s.moving;return !s.ended&&Math.abs(m.offset)>(m.axis==='x'?s.top.w:s.top.d)+.1}")
   f.locator('#drop').evaluate('(e)=>e.click()')
   f.locator('#overlay').wait_for(state='visible')
   assert f.evaluate('arcade.snapshot().ended') is True
   f.locator('#again').tap()
  def reward():
   return p.locator('#cx70Sector [data-cx70-arcade-reward]')
  def claim(i):
   reward().click()
   p.locator('#cx70Puzzle [data-claim="'+str(i)+'"]').click()
   if p.locator('#cx70Puzzle [data-skip-open]').count():p.locator('#cx70Puzzle [data-skip-open]').click()
   p.locator('#cx70Puzzle header [data-close]').click()
  def saved():
   return p.evaluate('NexusChristmasSectors70.inspect().secrets')
  f=enter_arcade()
  assert not p.locator('#cx70Sector [data-cx70-object]').count()
  assert not p.evaluate('NexusChristmasSectors70.canAccess(19)')
  p.evaluate('NexusChristmasGiftUI70.openPuzzle(19)')
  assert not p.locator('#cx70Puzzle[open]').count()
  assert reward().is_disabled()
  first=play5(f)
  assert reward().is_disabled()
  miss(f)
  second=play5(f)
  assert second['attempt']==first['attempt']+1
  assert second['site']!=first['site'],(first,second)
  target=second['target']
  f.locator('#canvas').tap(position={'x':target['x'],'y':target['y']})
  p.wait_for_function('NexusChristmasSectors70.canAccess(19)')
  assert f.evaluate('arcade.snapshot().score')==5
  p.wait_for_function("!document.querySelector('#cx70Sector [data-cx70-arcade-reward]').disabled")
  record=saved()['found']['19']
  assert record['attempt']==second['attempt']
  f.locator('#canvas').screenshot(path=str(out/'p077-stack-restart-touch.png'))
  miss(f)
  assert saved()['found']['19']==record
  assert reward().is_enabled()
  assert stack_info(f)['site'] is None
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[]
  claim(19)
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[19]
  assert reward().is_disabled()
  print('PASS P07.7 actual Stack restart, changed site, trusted touch, durable clue, no early or duplicate reward',flush=True)
  print('P07.7 native Stack frame metrics '+json.dumps({k:second[k] for k in ['frames','fps','p95ms','maxMs']}),flush=True)
  p.locator('#cx70Sector [data-sector-index="1"]').click()
  f=p.locator('#cx70Sector iframe').element_handle().content_frame()
  f.locator('[data-flevel="classic-001"]').click(timeout=30000)
  f.locator('#f-board').wait_for()
  def info():
   return f.evaluate('NexusChristmasArcade77.inspect().flow')
  first=info()
  assert not first['available']
  assert not p.evaluate('NexusChristmasSectors70.canAccess(20)')
  assert reward().is_disabled()
  f.locator('#f-reset').click()
  second=info()
  assert second['attempt']==first['attempt']+1 and second['cell']!=first['cell']
  paths=[[18,17,22],[0,5],[6,11,16,21],[10,15,20],[4,3,8],[1,2,7,12,13],[9,14,19,24,23]]
  def draw(path):
   f.locator('#f-board').scroll_into_view_if_needed()
   box=p.locator('#cx70Sector iframe').bounding_box()
   pts=f.evaluate("""cells=>cells.map(c=>{let m=document.querySelector('#f-board').getScreenCTM(),p=new DOMPoint(3+(c%5+.5)*20,3+(Math.floor(c/5)+.5)*20).matrixTransform(m);return [p.x,p.y]})""",path)
   p.mouse.move(box['x']+pts[0][0],box['y']+pts[0][1]);p.mouse.down()
   for x,y in pts[1:]:p.mouse.move(box['x']+x,box['y']+y,steps=6)
   p.mouse.up()
  ordered=sorted(paths,key=lambda a:second['cell'] not in a)
  for path in ordered:
   draw(path)
   if info()['available']:break
  assert info()['available'] and not f.evaluate('arcade.snapshot().flow.finished')
  assert f.evaluate('arcade.snapshot().flow.linked')>=2
  f.locator('#f-board').scroll_into_view_if_needed()
  box=p.locator('#cx70Sector iframe').bounding_box()
  q=f.evaluate('()=>{const s=NexusChristmasArcade77.inspect().flow;const p=new DOMPoint(s.x,s.y).matrixTransform(document.querySelector("#f-board").getScreenCTM());return [p.x,p.y]}')
  p.touchscreen.tap(box['x']+q[0],box['y']+q[1])
  p.wait_for_function('NexusChristmasSectors70.canAccess(20)')
  assert reward().is_disabled()
  record=saved()['found']['20']
  f.locator('#f-reset').click()
  third=info()
  assert third['attempt']==second['attempt']+1 and third['cell']!=second['cell']
  assert not third['available']
  assert saved()['found']['20']==record
  assert reward().is_disabled()
  for path in paths:draw(path)
  assert f.evaluate('arcade.snapshot().flow.finished') is True
  p.wait_for_function("!document.querySelector('#cx70Sector [data-cx70-arcade-reward]').disabled")
  f.locator('#cx77-flow-review').click()
  f.locator('#f-board').screenshot(path=str(out/'p077-flow-restart-touch.png'))
  reward().click()
  for j,n in enumerate([2,1,0]):
   for _ in range(n):p.locator('#cx70Puzzle [data-action="rotate"][data-index="'+str(j)+'"]').click()
  p.locator('#cx70Puzzle [data-claim="20"]').click()
  if p.locator('#cx70Puzzle [data-skip-open]').count():p.locator('#cx70Puzzle [data-skip-open]').click()
  p.locator('#cx70Puzzle header [data-close]').click()
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[19,20]
  assert reward().is_disabled()
  before=saved()
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[19,20]
  assert saved()['found']==before['found']
  assert p.evaluate('NexusChristmasSectors70.canAccess(19)&&NexusChristmasSectors70.canAccess(20)')
  assert not errors,errors
  print('PASS P07.7 actual Flow board progress, touch discovery before completion, reset changes contact, persisted clue, full solve and no duplicate on reload',flush=True)
  # The ordinary Arcade uses the same native bundle without the seasonal opt-in.
  attempts=saved()['attempts']
  p.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
  normal=p.frame_locator('.ngarcframe')
  normal.locator('[data-game=stack]').click(timeout=15000)
  normal.locator('#canvas').wait_for()
  assert normal.locator('#canvas').evaluate("()=>typeof NexusChristmasArcade77==='undefined'")
  normal.locator('#menu').click()
  normal.locator('[data-game=flow]').click(timeout=15000)
  normal.locator('[data-flevel="classic-001"]').click()
  normal.locator('#f-board').wait_for()
  assert normal.locator('#f-board').evaluate("()=>typeof NexusChristmasArcade77==='undefined'")
  assert not normal.locator('#cx77-flow-review').is_visible()
  assert not normal.locator('#cx77-flow-result').is_visible()
  assert saved()['attempts']==attempts
  assert p.evaluate('NexusChristmasGifts69.inspect().claimed')==[19,20]
  assert not errors,errors
  print('PASS P07.7 ordinary native Arcade remains non-seasonal; no hidden markers, altered attempts or duplicate rewards',flush=True)
  b.close()
finally:server.shutdown()
