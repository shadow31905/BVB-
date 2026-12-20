import json,sys,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('snake061-review');out.mkdir(exist_ok=True)
url=sys.argv[1]
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1440,'height':900})
 page=context.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url,wait_until='load',timeout=180000)
 page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
 page.locator('#orbit61 .o61-stage').wait_for(timeout=90000)
 if page.evaluate('window.NexusOrbit61.motion'):page.locator('#orbit61 [data-motion]').click()
 page.locator('#orbit61 [data-planet=arcade]').click()
 frame=page.frame_locator('iframe.ngarcframe')
 frame.locator('[data-game=snake]').wait_for(timeout=45000)
 f=page.locator('iframe.ngarcframe').element_handle().content_frame()
 assert f.evaluate('arcade.roster.length')==19
 f.evaluate('window.__arcadeTestClock=true;arcade.setHostActive(true,"practice")')
 def start(mode='classic',d=1,theme=1):
  f.evaluate("""([mode,d,theme])=>{arcade.configure({mode,level:theme});arcade.setDifficulty(d);arcade.start('snake')}""",[mode,d,theme])
 def step(n=1):
  f.evaluate("""n=>{for(let i=0;i<n&&!arcade.ended;i++)arcade.step(1/120)}""",n)
 def move(key):
  f.evaluate('k=>{arcade.press(k);arcade.release(k)}',key)
 def test(name,fn):
  fn();print('PASS',name,flush=True)
 def mechanics():
  for d,(size,speed) in enumerate(zip([20,18,16,14,12],[4,6,8,10,12])):
   start(d=d)
   assert f.evaluate('arcade.game.n')==size and f.evaluate('arcade.game.rate')==speed
   f.evaluate("arcade.game.food={p:[arcade.game.body[0][0]+1,arcade.game.body[0][1]],type:0}")
   step(120//speed+3)
   assert f.evaluate('arcade.score')==10 and f.evaluate('arcade.game.body.length')==4
   assert f.evaluate('arcade.game.effects61.length')>0
   assert f.evaluate("document.getElementById('game').width")==1600
  start();move('ArrowLeft');assert f.evaluate('arcade.game.queue.length')==0
  move('ArrowUp');move('ArrowLeft');step(21);assert f.evaluate('arcade.game.dir.join()')=='0,-1'
  step(21);assert f.evaluate('arcade.game.dir.join()')=='-1,0'
  start();f.evaluate("arcade.game.body=[[17,9],[16,9],[15,9]];arcade.game.prev=arcade.game.body.map(p=>[...p]);arcade.game.food={p:[0,0],type:0}")
  step(22);assert f.evaluate('arcade.ended')
  start();f.evaluate("arcade.game.body=[[6,6],[6,7],[7,7],[7,6],[7,5],[6,5]];arcade.game.prev=arcade.game.body.map(p=>[...p]);arcade.game.dir=[0,-1];arcade.game.food={p:[0,0],type:0}");step(22)
  assert f.evaluate('!arcade.ended') # moving onto vacated tail is valid
  start();f.evaluate("arcade.game.body=[[6,6],[6,7],[7,7],[7,6],[7,5],[6,5]];arcade.game.prev=arcade.game.body.map(p=>[...p]);arcade.game.dir=[1,0];arcade.game.food={p:[0,0],type:0}");step(22)
  assert f.evaluate('arcade.ended')
  start('endless');f.evaluate("arcade.game.body=[[17,9],[16,9],[15,9]];arcade.game.prev=arcade.game.body.map(p=>[...p]);arcade.game.food={p:[3,3],type:0}")
  step(22);assert f.evaluate('!arcade.ended&&arcade.game.body[0][0]===0')
 test('five difficulties, growth, turn queue, wall/body/tail collisions, wrap',mechanics)
 def pause_record():
  start();f.evaluate("localStorage.setItem('bvbArcade:v54:practice:snake:1:classic:4','999')")
  start();assert frame.locator('#best').inner_text()=='999'
  before=f.evaluate('JSON.stringify(arcade.game.body)');frame.locator('#pause').click();step(120);assert f.evaluate('JSON.stringify(arcade.game.body)')==before
  frame.locator('#resume').click();step(24);assert f.evaluate('JSON.stringify(arcade.game.body)')!=before
  f.evaluate('arcade.setHostActive(false,"practice")');before=f.evaluate('JSON.stringify(arcade.game.body)');step(240);assert f.evaluate('JSON.stringify(arcade.game.body)')==before
  f.evaluate('arcade.setHostActive(true,"practice")')
  assert f.evaluate("localStorage.getItem('bvbArcade:v54:practice:snake:1:classic:4')")=='999'
 test('pause, host deactivation, original record key',pause_record)
 def sprint():
  start('sprint',0);f.evaluate("arcade.game.update=()=>{}") # isolate the native 60s timer from wall collisions
  f.evaluate('()=>{for(let i=0;i<610&&!arcade.ended;i++)nx57Step(.1);arcade.game.draw(ctx)}')
  assert f.evaluate('arcade.ended && arcade.elapsed>=59.99')
 test('native sprint time limit (timer isolated)',sprint)
 def visuals():
  for theme in range(1,7):
   start('classic',1,theme)
   f.evaluate("arcade.game.body=[[11,8],[10,8],[9,8],[8,8],[8,9],[8,10],[7,10],[6,10],[5,10]];arcade.game.prev=arcade.game.body.map(p=>[...p]);arcade.game.food={p:[14,8],type:0};arcade.game.eaten=6;arcade.step(1/120)")
   colors=f.evaluate("""()=>{let p=ctx.getImageData(0,0,1600,880).data,lcd=0,ink=0,other=0;for(let i=0;i<p.length;i+=4){if(p[i]===168&&p[i+1]===183&&p[i+2]===124)lcd++;if(p[i]===37&&p[i+1]===53&&p[i+2]===31)ink++;if(Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])>100)other++}return {lcd,ink,other}}""")
   assert colors['lcd']>550000 and colors['ink']>5000 and colors['other']==0,colors
   frame.locator('#game').screenshot(path=str(out/f'snake-theme-{theme}.png'))
  f.evaluate("arcade.menu();arcade.start('pacman')")
  assert f.evaluate("document.getElementById('game').width")==800
  f.evaluate("arcade.menu()")
 test('classic LCD captures and canvas reset for other game',visuals)
 def viewport_fit():
  for width,height in [(1440,900),(1280,720),(390,844),(802,360)]:
   page.set_viewport_size({'width':width,'height':height})
   start('classic',1,1)
   frame.locator('#game').wait_for()
   fit=f.evaluate("""()=>{const r=cvs.getBoundingClientRect(),s=cvs.closest('.stage').getBoundingClientRect(),h=innerHeight;const board={l:r.left+205*r.width/800,r:r.left+595*r.width/800,t:r.top+25*r.height/440,b:r.top+415*r.height/440};return {w:innerWidth,h,s:{l:s.left,r:s.right,t:s.top,b:s.bottom},board,ok:board.l>=s.left-1&&board.r<=s.right+1&&board.t>=s.top-1&&board.b<=s.bottom+1&&board.t>=0&&board.b<=h+1}}""")
   assert fit['ok'],fit
   frame.locator('.stage').screenshot(path=str(out/f'fit-{width}x{height}.png'))
  page.set_viewport_size({'width':1440,'height':900})
 test('complete board visible at desktop and mobile frame sizes',viewport_fit)
 # Keep other games intact; native constructors and initial renders for the whole catalogue.
 def catalogue():
  for id in f.evaluate('arcade.roster'):
   f.evaluate('id=>{arcade.menu();arcade.configure({mode:"classic",level:1});arcade.start(id)}',id)
   assert f.evaluate('!!arcade.game')
   step(3)
 test('all nineteen native minigames start',catalogue)
 assert not errors,errors
 context.close();browser.close()
