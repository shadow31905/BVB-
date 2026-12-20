from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
out=Path('pacman061-review');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(sys.argv[1],wait_until='load',timeout=180000)
 page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
 page.locator('#orbit61 .o61-stage').wait_for(timeout=90000)
 if page.evaluate('window.NexusOrbit61.motion'):page.locator('#orbit61 [data-motion]').click()
 page.locator('#orbit61 [data-planet=arcade]').click()
 fr=page.frame_locator('iframe.ngarcframe')
 fr.locator('[data-game=pacman]').wait_for(timeout=45000)
 f=page.locator('iframe.ngarcframe').element_handle().content_frame()
 f.evaluate('window.__arcadeTestClock=true;arcade.setHostActive(true,"practice")')
 def start(mode='classic',d=1,level=1):
  f.evaluate("""([mode,d,level])=>{arcade.configure({mode,level});arcade.setDifficulty(d);arcade.start('pacman')}""",[mode,d,level])
 def test(label,fn):
  fn();print('PASS',label,flush=True)
 def topology():
  for n in range(1,16):
   start('level',1,n)
   a=f.evaluate("""()=>{let q=[[13,19]],seen=new Set([19*PM_N+13]);for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let dir=0;dir<4;dir++){let p=pmNext(x,y,dir);if(!p)continue;let k=p[1]*PM_N+p[0];if(!seen.has(k)){seen.add(k);q.push(p)}}}return {round:arcade.game.round,missing:[...arcade.game.dots.keys()].filter(k=>!seen.has(k)),house:pmPath(13,11,13,9,true),tunnel:pmNext(0,12,1),dots:arcade.game.total}}""")
   assert a['round']==n and not a['missing'] and a['house']>=0 and a['tunnel']==[27,12] and a['dots']>200,a
  for d in range(5):
   start('challenge',d)
   assert f.evaluate('arcade.game.lives')==1
  start()
  assert f.evaluate('arcade.game.lives')==3
 test('15 reachable layouts, tunnel, ghost gate, five difficulties and challenge',topology)
 def scoring():
  start()
  a=f.evaluate("""()=>{let g=arcade.game;g.p=PM_CENTER(1,3);g.consume();return {score:arcade.score,fright:g.fright,eaten:g.eaten,effects:g.visual61.length}}""")
  assert a['score']==50 and a['fright']>0 and a['eaten']==1 and a['effects']==10,a
  f.evaluate("""()=>{let g=arcade.game;g.p=PM_CENTER(2,1);g.consume()}""")
  assert f.evaluate('arcade.score')==60
  assert f.evaluate('arcade.game.eaten')==2
  f.evaluate("""()=>{let g=arcade.game;g.p=PM_CENTER(13,14);g.fruitTime=9;g.consume()}""")
  assert f.evaluate('arcade.score')>=160
  # Native movement and four target functions are unchanged.
  f.evaluate("""()=>{let g=arcade.game;g.p=PM_CENTER(13,19);g.mode='chase';g.p.dir=3;g.desired=3;g.ready=0;g.pelletPause=0;g.ghosts.forEach((a,i)=>{a.releaseAt=100;a.status='house'});g.tick(.1)}""")
  assert f.evaluate('arcade.game.p.moving')
  assert f.evaluate('new Set(arcade.game.ghosts.map(g=>arcade.game.target(g).join(","))).size')>=3
 test('power pellet, normal pellet, bonus and native movement',scoring)
 def transitions():
  start()
  f.evaluate("""()=>{let g=arcade.game;g.ready=0;g.p=PM_CENTER(13,19);g.ghosts=[Object.assign(PM_CENTER(13,19),{i:0,status:'active',dir:3})];g.tick(1/120)}""")
  assert f.evaluate('arcade.game.lives')==2
  assert f.evaluate('arcade.game.death')>0
  start()
  f.evaluate("""()=>{let g=arcade.game;g.ready=0;g.fright=5;g.p=PM_CENTER(13,19);g.ghosts[0]=Object.assign(PM_CENTER(13,19),{i:0,status:'active',dir:3});g.ghosts.slice(1).forEach(a=>a.releaseAt=100);g.tick(1/120)}""")
  assert f.evaluate('arcade.game.ghosts[0].status')=='eyes'
  assert f.evaluate('arcade.score')>=200
  start('level');f.evaluate("""()=>{let g=arcade.game;g.ready=0;g.dots=new Map([[19*PM_N+13,'.']]);g.p=PM_CENTER(13,19);g.consume();g.tick(2)}""")
  assert f.evaluate('arcade.ended')
  start();f.evaluate("""()=>{let g=arcade.game;g.ready=0;g.dots=new Map([[19*PM_N+13,'.']]);g.p=PM_CENTER(13,19);g.consume();g.tick(2)}""")
  assert f.evaluate('arcade.game.round')==2
 test('loss of life, frightened collision, level completion and next round',transitions)
 def records():
  f.evaluate("localStorage.setItem('bvbArcade:v54:practice:pacman:1:classic:4','9999')")
  start();assert fr.locator('#best').inner_text()=='9999'
  before=f.evaluate('arcade.game.time');fr.locator('#pause').click();f.evaluate('arcade.step(.1)');assert f.evaluate('arcade.game.time')==before
  fr.locator('#resume').click();f.evaluate('arcade.step(.1)');assert f.evaluate('arcade.game.time')>before
  f.evaluate('arcade.setHostActive(false,"practice")');before=f.evaluate('arcade.game.time');f.evaluate('arcade.step(.1)');assert f.evaluate('arcade.game.time')==before
  f.evaluate('arcade.setHostActive(true,"practice")')
  assert f.evaluate("localStorage.getItem('bvbArcade:v54:practice:pacman:1:classic:4')")=='9999'
 test('pause, inactive host, existing record key',records)
 def visuals():
  for n in [1,4,7,10,13]:
   start('level',1,n);f.evaluate('arcade.game.ready=0;arcade.game.fright=0;arcade.game.draw(ctx)')
   assert f.evaluate('cvs.width===1600&&cvs.height===880')
   colors=f.evaluate("""()=>{let p=ctx.getImageData(0,0,1600,880).data,black=0,blue=0,yellow=0,side=0;for(let i=0;i<p.length;i+=4){const x=(i/4)%1600;if(p[i]===0&&p[i+1]===0&&p[i+2]===0)black++;else if(x<350||x>1250)side++;if(p[i]===37&&p[i+1]===73&&p[i+2]===237)blue++;if(p[i]===255&&p[i+1]===223&&p[i+2]===0)yellow++}return {black,blue,yellow,side}}""")
   assert colors['black']>1100000 and colors['blue']>5000 and colors['yellow']>100 and colors['side']==0,colors
   fr.locator('#game').screenshot(path=str(out/f'round-{n}.png'))
  f.evaluate('arcade.game.fright=4;arcade.game.draw(ctx)')
  fr.locator('#game').screenshot(path=str(out/'power.png'))
  for w,h in [(1280,720),(390,844),(802,360)]:
   page.set_viewport_size({'width':w,'height':h});start()
   fit=f.evaluate("""()=>{let r=cvs.getBoundingClientRect(),s=cvs.closest('.stage').getBoundingClientRect();let l=r.left+176*r.width/800,b=r.top+420*r.height/440,rr=r.left+624*r.width/800,t=r.top+20*r.height/440;return {l,b,rr,t,s:[s.left,s.top,s.right,s.bottom],ok:l>=s.left-1&&rr<=s.right+1&&t>=s.top-1&&b<=s.bottom+1&&t>=0&&b<=innerHeight+1}}""")
   assert fit['ok'],fit
   fr.locator('.stage').screenshot(path=str(out/f'fit-{w}x{h}.png'))
  page.set_viewport_size({'width':1440,'height':900})
 test('classic palette, native maze layouts, power state and mobile fit',visuals)
 def sprite_pixels():
  start('classic',1,1)
  a=f.evaluate("""()=>{let g=arcade.game;g.ready=0;g.time=.1;g.p=PM_CENTER(13,19);g.p.dir=3;g.draw(ctx);let x=(176+13.5*16)*2,y=(20+19.5*16)*2,p=ctx.getImageData(x-8,y-4,6,8).data;let holes=0;for(let i=0;i<p.length;i+=4)if(p[i]!==255||p[i+1]!==223||p[i+2]!==0)holes++;return {holes}}""")
  assert a['holes']==0,a
 test('contiguous pixel sprite fill without unintended transparent gaps',sprite_pixels)
 def other():
  for id in f.evaluate('arcade.roster'):
   f.evaluate('id=>{arcade.menu();arcade.configure({mode:"classic",level:1});arcade.start(id);arcade.step(1/120)}',id)
   assert f.evaluate('!!arcade.game')
   assert f.evaluate('cvs.width')==(1600 if id in ['pacman','snake'] else 800)
 test('all nineteen native minigames start and canvas size restored',other)
 assert not errors,errors
 browser.close()
