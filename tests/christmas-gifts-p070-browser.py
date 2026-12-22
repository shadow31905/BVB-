from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
cfg=json.loads((root/'current.json').read_text())
out=root/'christmas-p070-evidence';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
key='bvb.qa.remaster.v35.nexus-test'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGEERROR',str(e),flush=True)))
  def boot():
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   assert not errors,errors
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
  def inspect():return p.evaluate('NexusChristmasGifts69.inspect()')
  def profile():return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
  def enter():
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxOrbit[open]').wait_for(timeout=20000)
   assert p.evaluate("NexusChristmasTransit.last.status==='ready' && NexusChristmasTransit.last.ready===true")
  def leave():
   p.locator('#cxOrbit [data-xo-back]').click()
   p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  def open_sector(name):
   p.locator('#cxOrbit [data-xo-planet='+name+']').click()
   p.locator('#cxOrbit [data-xo-open]').click()
  def expedition():
   open_sector('puzzles')
   p.locator('#christmas59[open] #cxExpedition .cx-map').wait_for()
  def close_expedition():
   p.locator('#christmas59 [data-c59=close]').click()
   p.locator('#cxOrbit[open]').wait_for()
  def click_obj(i):
   p.locator('[data-cx70-object="'+str(i)+'"]').filter(visible=True).click()
  def open_gift(i):
   click_obj(i)
   p.locator('#cx70Puzzle[open]').wait_for()
  def action(a,index=None):
   q='#cx70Puzzle [data-action="'+a+'"]'
   if index is not None:q+='[data-index="'+str(index)+'"]'
   p.locator(q).click()
  def rotate(values):
   for j,n in enumerate(values):
    for _ in range(n):action('rotate',j)
  def sequence(values):
   for j in values:action('press',j)
  def progress(done,total=None):
   panel=p.locator('#cx70Puzzle [data-cx70-progress]')
   assert int(panel.get_attribute('data-completed'))==done
   if total is not None:assert int(panel.get_attribute('data-total'))==total
   assert panel.locator('.cx70-task-list li').count()==int(panel.get_attribute('data-total'))
   return int(panel.get_attribute('data-total'))
  def claim(i):
   panel=p.locator('#cx70Puzzle [data-cx70-progress]')
   progress(int(panel.get_attribute('data-total')))
   p.locator('#cx70Puzzle [data-claim="'+str(i)+'"]').click()
   assert i in inspect()['claimed'],(i,inspect(),p.locator('#cx70Puzzle').inner_text())
   if p.locator('#cx70Puzzle [data-skip-open]').count():p.locator('#cx70Puzzle [data-skip-open]').click()
   p.locator('#cx70Puzzle header [data-close]').click()
   print('PASS UI gift '+str(i),flush=True)
  def close_puzzle():p.locator('#cx70Puzzle header [data-close]').click()
  boot()
  initial=profile()
  if initial is None:initial={'coins':0,'gems':0,'balls':['fire','ice','electric','stone','poison'],'extras':{'skins':[]}}
  assert inspect()['claimed']==[]
  # Preserve real delivery order; verify loading never pre-grants a reward.
  for i in range(1,7):
   enter()
   assert len(p.evaluate('NexusChristmasSecrets.inspect().spawned'))==i
   assert inspect()['claimed']==[]
   if i<6:leave()
  assert p.locator('[data-cx70-object="1"]').is_enabled()
  assert not p.locator('[data-cx70-object="6"]').count()
  # Real controls, no direct ledger mutation or fabricated unlock.
  open_gift(1);progress(0,1);action('rotate',0);progress(0,1);close_puzzle()
  open_gift(1);rotate([0,3,2]);claim(1)
  open_gift(3);rotate([2,0,1]);claim(3)
  open_gift(5);rotate([1,3,0,2,1]);claim(5)
  expedition()
  scene=p.locator('#cxExpedition .cx-map [data-cx74-landscape]')
  assert scene.locator('[data-cx74-feature]').count()==8
  assert scene.locator('path').count()>170
  assert p.locator('#cxExpedition [data-cx75-art="winter-valley"]').count()==1
  assert p.locator('#cxExpedition [data-cx75-art] path').count()>2000
  assert p.locator('#cxExpedition .cx-map .cx-point').first.evaluate('(e)=>getComputedStyle(e).color')=='rgba(0, 0, 0, 0)'
  p.locator('#cxExpedition .cx-map').screenshot(path=str(out/'p075-winter-valley.png'))
  assert p.locator('#cxExpedition .cx-map [data-cx74-natural] svg').count()==0
  p.locator('#cxExpedition .cx-map').screenshot(path=str(out/'p074-expedition-before.png'))
  scenery=scene.inner_html()
  open_gift(2);progress(0,2);action('light');progress(1,2);close_puzzle()
  open_gift(2);progress(1,2);action('inspect-shadow');claim(2)
  open_gift(4)
  for layer in range(3):
   for i in range(12):p.locator('#cx70Puzzle [data-wipe="'+str(i)+'"]').press('Enter')
   progress(layer+1,3)
  claim(4)
  open_gift(7);action('inspect-span');claim(7)
  p.locator('#cxExpedition [data-cx="clue:bells"]').click()
  open_gift(8);sequence([0,0,0,0,0,0,0,0]);assert not p.locator('#cx70Puzzle [data-claim]').count();action('reset');sequence([0,4,2,6,1,7,3,5]);claim(8)
  open_gift(10);sequence([2,0,1]);claim(10)
  assert scene.inner_html()==scenery
  assert not p.locator('[data-cx70-object="6"]').count()
  p.locator('#cxExpedition .cx-map').screenshot(path=str(out/'p074-expedition-after.png'))
  print('PASS P07.4 natural expedition scenery remains unchanged after claiming; no overlay gift icons',flush=True)
  close_expedition()
  open_sector('modes')
  p.locator('#cx70Sector[open]').wait_for()
  def verify_wall(index):
   layer=p.locator('#cx70Sector [data-cx74-border]')
   assert layer.count()==1
   host=p.locator('#cx70Sector .cx70-scene')
   assert host.locator('[data-cx70-object],[data-cx74-natural]').count()==0
   assert 'tylko podczas rzeczywistej rundy' in p.locator('#cx70Sector [data-cx70-sector-status]').inner_text()
   assert layer.evaluate('(c)=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)')
   host.screenshot(path=str(out/('p076-arena-preview-'+str(index)+'.png')))
  for j in range(4):
   if j:p.locator('#cx70Sector [data-sector-index="'+str(j)+'"]').click()
   verify_wall(j+1)
  assert not any(i in inspect()['claimed'] for i in range(12,19))
  p.locator('#cx70Sector header [data-close]').click()
  leave()
  perf=[]
  panel=p.locator('#cx76RoundPanel')
  def actual_round(map_id,targets,seed):
   p.evaluate("""([map,seed])=>NexusQueueTraining({a:'fire',b:'ice',map,va:1,vb:1,speed:1,cd:1,hp:1,damage:1,move:1,infinite:true,seed})""",[map_id,seed])
   p.locator('#fightCanvas').wait_for(timeout=60000)
   p.wait_for_function("window.Nexus60?.session?.match?.phase==='aim'",timeout=60000)
   assert p.evaluate('Nexus60.session.world.mapId')==map_id
   p.locator('#fightStart').click()
   p.wait_for_function("Nexus60.session?.world?.status==='fight'",timeout=30000)
   for i,gesture in targets:
    p.locator('#fightCanvas').scroll_into_view_if_needed()
    p.wait_for_function("([map,id])=>{const c=NexusChristmasRounds76.inspect().current;return c?.frame?.map===map&&c.active.includes(id)}",arg=[map_id,i],timeout=45000)
    q=p.evaluate('NexusChristmasRounds76.inspect().current');z=q['targets'][str(i)];m=q['camera'];box=p.locator('#fightCanvas').bounding_box()
    x=box['x']+(z['x']*m['sx']+m['x'])*box['width']/960;y=box['y']+(z['y']*m['sy']+m['y'])*box['height']/500
    if gesture=='hold':
     p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(550);p.mouse.up()
    elif gesture=='double':
     p.mouse.click(x,y);p.wait_for_timeout(160)
     assert not p.evaluate('i=>NexusChristmasRounds76.has(i)',i)
     p.mouse.click(x,y)
    else:p.mouse.click(x,y)
    p.wait_for_function('i=>NexusChristmasRounds76.has(i)',arg=i,timeout=10000)
    assert p.evaluate("Nexus60.session.world.status==='fight'")
    assert i not in inspect()['claimed']
    print('PASS native arena discovery '+str(i)+' '+gesture,flush=True)
   p.wait_for_timeout(1200)
   q=p.evaluate('NexusChristmasRounds76.inspect().current')
   assert q['geometryError'] is None,q
   assert q['render'] and q['render']['samples']>=20,q
   perf.append({'map':map_id,**q['render']})
   p.screenshot(path=str(out/('p076-live-arena-'+str(map_id)+'.png')))
   p.locator('#matchQuit').click()
   p.locator('#orbit61 .o61-stage').wait_for(timeout=60000)
  actual_round(2,[(12,'tap'),(13,'hold')],7612)
  actual_round(5,[(14,'tap'),(15,'double')],7614)
  actual_round(3,[(16,'tap'),(17,'hold')],7616)
  actual_round(8,[(18,'double')],7618)
  assert p.evaluate('Object.keys(NexusChristmasRounds76.inspect().saved.found).map(Number).sort((a,b)=>a-b)')==list(range(12,19))
  print('MEASURED native canvas rendering cadence: '+json.dumps(perf),flush=True)
  (out/'p076-render-metrics.json').write_text(json.dumps(perf,indent=2))
  def live_action(a,index=None):
   q='[data-action="'+a+'"]'
   if index is not None:q+='[data-index="'+str(index)+'"]'
   panel.locator(q).click()
  for i in range(12,19):
   p.locator('#cx71ReturnGifts [data-returned-gift="'+str(i)+'"]').click()
   panel.wait_for(state='visible')
   if i==12:live_action('inspect-edge')
   if i==13:
    for j in range(3):live_action('activate-symbol',j)
   if i==14:live_action('inspect-ornament')
   if i==15:
    for j,n in enumerate([2,1,0]):
     for _ in range(n):live_action('rotate',j)
   if i==16:
    for j in [1,2,0]:live_action('press',j)
   if i==17:
    for j in [0,1]:live_action('inspect-zone',j)
    for j in [2,0,1,3]:live_action('press',j)
   if i==18:
    for j in [0,1]:live_action('inspect-half',j)
    live_action('join')
   panel.locator('[data-cx76-collect]').click()
   claim(i)
  p.screenshot(path=str(out/'p076-arena-rewards.png'))
  enter()
  open_sector('arcade')
  click_obj(19)
  f=p.locator('#cx70Sector iframe').element_handle().content_frame()
  f.wait_for_function("window.arcade?.snapshot()?.running===true",timeout=30000)
  result=f.evaluate("""async()=>{for(let i=0;i<5;i++){let deadline=performance.now()+12000;await new Promise((ok,fail)=>{function loop(){let s=arcade.snapshot();if(s.ended)return fail(Error('Stack ended'));if(Math.abs(s.moving.offset)<.10){document.getElementById('drop').click();return ok()}if(performance.now()>deadline)return fail(Error('Stack time'));requestAnimationFrame(loop)}loop()})}return arcade.snapshot().score}""")
  assert result>=5,result
  p.locator('#cx70Sector [data-cx70-arcade-reward]').wait_for()
  p.wait_for_function("!document.querySelector('#cx70Sector [data-cx70-arcade-reward]').disabled")
  p.locator('#cx70Sector [data-cx70-arcade-reward]').click();claim(19)
  p.locator('#cx70Sector [data-sector-index="1"]').click()
  f=p.locator('#cx70Sector iframe').element_handle().content_frame()
  f.locator('[data-flevel="classic-001"]').click(timeout=30000)
  f.locator('#f-board').wait_for()
  f.locator('#f-board').scroll_into_view_if_needed()
  box=p.locator('#cx70Sector iframe').bounding_box()
  paths=[[18,17,22],[0,5],[6,11,16,21],[10,15,20],[4,3,8],[1,2,7,12,13],[9,14,19,24,23]]
  for path in paths:
   pts=f.evaluate("""cells=>cells.map(c=>{let m=document.querySelector('#f-board').getScreenCTM(),p=new DOMPoint(3+(c%5+.5)*20,3+(Math.floor(c/5)+.5)*20).matrixTransform(m);return [p.x,p.y]})""",path)
   p.mouse.move(box['x']+pts[0][0],box['y']+pts[0][1]);p.mouse.down()
   for x,y in pts[1:]:p.mouse.move(box['x']+x,box['y']+y,steps=6)
   p.mouse.up()
  assert f.evaluate('arcade.snapshot().flow.finished') is True
  p.wait_for_function("!document.querySelector('#cx70Sector [data-cx70-arcade-reward]').disabled")
  p.locator('#cx70Sector [data-cx70-arcade-reward]').click();rotate([2,1,0]);claim(20)
  p.locator('#cx70Sector header [data-close]').click()
  expedition()
  open_gift(9);action('inspect-drift',0);assert not p.locator('#cx70Puzzle [data-claim]').count();action('inspect-drift',2);claim(9)
  open_gift(11);rotate([1,3,0,2,1])
  for a,z in [(0,2),(0,3),(1,3),(1,4),(2,4)]:action('link-node',a);action('link-node',z)
  claim(11)
  assert not p.locator('[data-cx70-object="6"]').count()
  p.locator('#christmas59 [data-cx70-history]').click()
  p.locator('#cx70Archive [data-details="6"]').click()
  progress(5,7);assert not p.locator('#cx70Puzzle [data-claim]').count()
  assert 'Połącz pięć' in p.locator('#cx70Puzzle [data-cx70-progress]').inner_text()
  close_puzzle();p.locator('#christmas59 [data-cx70-history]').click()
  p.locator('#cx70Archive [data-final]').click()
  for i,frag in enumerate([1,8,13,14,19]):action('fragment',frag);action('slot',i)
  progress(6,7);close_puzzle()
  p.locator('#cxExpedition [data-cx70-object="6"]').wait_for()
  open_gift(6);claim(6)
  assert len(inspect()['claimed'])==20
  final=profile()
  assert final['coins']==initial['coins']+7800,(initial,final)
  assert final['gems']==initial['gems']+1350,(initial,final)
  assert p.evaluate('NexusChristmasGifts69.stars()')==1575
  assert len(set(final['balls'])-set(initial['balls']))==9
  assert len(set(final['extras']['skins'])-set(initial['extras']['skins']))==8
  p.locator('#christmas59 [data-cx70-history]').click()
  p.locator('#cx70Archive [data-archive-replay="6"]').click()
  p.screenshot(path=str(out/'final-rewards.png'))
  assert profile()==final
  close_puzzle();close_expedition();leave()
  boot()
  assert len(inspect()['claimed'])==20
  # Every collected parcel retains readable native puzzle content without active controls.
  for i in range(1,21):
   p.locator('#cx71ReturnGifts [data-return-archive]').click()
   p.locator('#cx70Archive [data-details="'+str(i)+'"]').click()
   section=p.locator('#cx70Puzzle .cx71-readonly')
   section.locator('summary').click()
   assert section.locator('.cx71-readonly-body').is_visible(),i
   assert p.locator('#cx70Puzzle [data-action],#cx70Puzzle [data-wipe]').count()==0,i
   assert section.locator('button:not([disabled])').count()==0,i
   close_puzzle()
  print('PASS all twenty native puzzle descriptions retained in main-orbit archive',flush=True)
  assert p.evaluate('NexusChristmasGifts69.stars()')==1575
  after=profile()
  assert after['coins']==final['coins'] and after['gems']==final['gems']
  assert set(after['balls'])==set(final['balls']),{'lost_balls':sorted(set(final['balls'])-set(after['balls'])),'unexpected_balls':sorted(set(after['balls'])-set(final['balls']))}
  assert set(after['extras']['skins'])==set(final['extras']['skins']),{'lost_skins':sorted(set(final['extras']['skins'])-set(after['extras']['skins'])),'unexpected_skins':sorted(set(after['extras']['skins'])-set(final['extras']['skins']))}
  print('PASS reload: all owned balls and skins preserved',flush=True)
  assert not errors,errors
  print('PASS all twenty native gift interactions, actual Stack and Flow, exact rewards, replay and reload',flush=True)
  (out/'results.json').write_text(json.dumps({'claimed':inspect()['claimed'],'coins':7800,'crystals':1350,'stars':1575,'newBalls':9,'newSkins':8,'errors':errors},indent=2))
  p.close();b.close()
finally:server.shutdown()
