from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
out=root/'christmas-evidence';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  p=b.new_page(viewport={'width':1280,'height':720})
  errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
  p.evaluate("""()=>{const d=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return d.call(this).then(()=>new Promise(r=>setTimeout(r,1000)))}}""")
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#cxTransit[open]').wait_for()
  p.wait_for_function('NexusChristmasTransit.inspect()?.frames>2')
  p.screenshot(path=str(out/'factory.png'))
  p.locator('#christmas59[open]').wait_for(timeout=20000)
  assert p.evaluate("NexusChristmasTransit.last.status==='ready' && NexusChristmasTransit.last.completed===4")
  p.locator('#christmas59 [data-c59="tab:expedition"]').click()
  p.locator('#cxExpedition').wait_for()
  p.screenshot(path=str(out/'planet.png'))
  key=p.evaluate("Object.keys(localStorage).find(k=>k.endsWith('.christmas.2026'))")
  before=p.evaluate("NexusChristmas59.snapshot()")
  assert p.locator('#cxExpedition [data-cx=submit]').count()==0
  assert p.locator('#cxExpedition .cx-gift').count()==0
  p.locator('#cxExpedition [data-cx="inspect:p2"]').click()
  assert 'Najpierw' in p.locator('.cx-result').inner_text()
  for clue in ['bells','ornaments','star','letter-0','letter-1','letter-2','clock']:p.locator(f'#cxExpedition [data-cx="clue:{clue}"]').click()
  for i,steps in enumerate([1,2,3,2,2],1):
   for _ in range(steps):p.locator(f'#cxExpedition [data-cx="inspect:p{i}"]').click()
   p.locator(f'#cxExpedition [data-cx="gift:p{i}"]').click()
  after=p.evaluate("NexusChristmas59.snapshot()")
  assert len(after['expedition']['found'])==5 and after['coins']==before['coins']+150,(before,after)
  assert p.locator('#cxExpedition .cx-gift').count()==0
  assert len(p.evaluate("NexusChristmas59.snapshot().expedition.clues"))==7
  p.screenshot(path=str(out/'planet-found.png'))
  p.locator('#christmas59 [data-c59=close]').click()
  p.locator('#cxTransit[open]').wait_for()
  p.screenshot(path=str(out/'return.png'))
  p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
  assert p.evaluate("NexusChristmasTransit.last.kind==='return'&&NexusChristmasTransit.last.status==='ready'")
  p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  # Fixture: previously earned mission claims; only the test changes this save.
  p.evaluate("""()=>{const k=Object.keys(localStorage).find(k=>k.endsWith('.christmas.2026')),d=JSON.parse(localStorage.getItem(k));d.claimed=['m1-1','m1-2','m1-3','m1-4','m1-5'];localStorage.setItem(k,JSON.stringify(d))}""")
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
  p.locator('#orbit61 [data-planet=event]').click()
  p.locator('#christmas59[open]').wait_for(timeout=20000)
  p.locator('#christmas59 [data-c59="tab:expedition"]').click()
  def puzzle(id):p.locator(f'#cxExpedition [data-cx="puzzle:{id}"]').click()
  def click(action):p.locator(f'#cxExpedition [data-cx="{action}"]').click()
  puzzle('bells')
  click('hint')
  assert p.locator('[data-cx=hint]').is_disabled()
  click('bell:1')
  click('submit')
  assert 'Niepoprawne' in p.locator('.cx-result').inner_text()
  click('retry')
  for i in [0,4,2,6,1,7,3,5]:click('bell:'+str(i))
  click('submit')
  assert 'Rozwiązano' in p.locator('.cx-result').inner_text()
  coins=p.evaluate("NexusChristmas59.snapshot().coins")
  click('submit')
  assert p.evaluate("NexusChristmas59.snapshot().coins")==coins
  puzzle('ornaments')
  perm=list(range(10))
  for i,w in enumerate([6,1,8,3,0,9,4,2,7,5]):
   j=perm.index(w)
   if i!=j:click('orn:'+str(i));click('orn:'+str(j));perm[i],perm[j]=perm[j],perm[i]
  click('submit')
  puzzle('star')
  for i,k in enumerate([1,3,0,2,1]):
   for j in range(k):click('turn:'+str(i))
  for a,z in [(0,2),(0,3),(1,3),(1,4),(2,4)]:click('node:'+str(a));click('node:'+str(z))
  click('submit')
  p.screenshot(path=str(out/'star.png'))
  puzzle('letter')
  p.locator('[data-cx-answer]').fill('GWIAZDA POLNOCNA')
  click('submit')
  puzzle('clock')
  for _ in range(3):click('hour:-1')
  for _ in range(6):click('minute:5')
  click('submit')
  final=p.evaluate("NexusChristmas59.snapshot()")
  assert len(final['expedition']['solved'])==5 and final['expedition']['puzzleComplete'] and final['coins']==after['coins']+600,final
  p.screenshot(path=str(out/'clock.png'))
  p.reload(wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
  persisted=p.evaluate("NexusChristmas59.snapshot()")
  assert persisted['expedition']==final['expedition'] and persisted['coins']==final['coins']
  assert not errors,errors
  (out/'results.json').write_text(json.dumps({'planetGifts':5,'puzzles':5,'coinsBefore':before['coins'],'coinsAfter':final['coins'],'persisted':True,'errors':errors},indent=2))
  print('PASS native event entry, factory, planet gifts, clues, all five puzzles, rewards, replay, reload and return',flush=True)
  b.close()
finally:server.shutdown()
