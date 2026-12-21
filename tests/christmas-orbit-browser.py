from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
out=root/'christmas-orbit-evidence';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  for name,w,h in [('desktop',1280,720),('portrait',390,844),('landscape',802,360)]:
   p=b.new_page(viewport={'width':w,'height':h})
   errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
   p.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   before=p.evaluate("JSON.stringify(NexusChristmas59.snapshot())")
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxTransit[open]').wait_for()
   p.wait_for_function('NexusChristmasTransit.inspect()?.frames>2')
   assert p.evaluate("""()=>{const d=document.querySelector('#cxTransit'),f=d.querySelector('footer').getBoundingClientRect();return getComputedStyle(document.documentElement).overflowY==='hidden'&&d.scrollHeight<=d.clientHeight+1&&f.bottom<=innerHeight+1}"""),name
   if name=='desktop':
    p.wait_for_timeout(3000);p.screenshot(path=str(out/'factory.png'))
    p.locator('#cxTransit .cw-clue').wait_for(state='visible',timeout=13000)
    assert p.evaluate('NexusChristmasSecrets.inspect().spawned')==[]
    p.screenshot(path=str(out/'clue.png'))
   p.locator('#cxOrbit[open]').wait_for(timeout=20000)
   assert p.evaluate("NexusChristmasTransit.last.status==='ready' && NexusChristmasTransit.last.completed===4")
   load=p.evaluate('NexusChristmasTransit.last')
   assert [e['units'] for e in load['history']]==list(range(1,10)),load
   assert load['visual']==12 and load['percent']==100 and load['frames']>=30,load
   assert 11900<=load['elapsedMs']<=12400,load
   assert load['stages']==list(range(10)),load
   assert load['clueMs']>=850,load
   assert load['frame']['elfCount']==10 and len(load['frame']['parcels'])==8,load
   assert p.evaluate('NexusChristmasSecrets.inspect().spawned')==[load['clueId']]
   assert p.evaluate("!document.documentElement.classList.contains('cxTransitActive')")
   assert all(a['ms']<=b['ms'] for a,b in zip(load['history'],load['history'][1:])),load
   print('PASS ordered cold loading '+name+' '+json.dumps(load),flush=True)
   p.wait_for_function('NexusChristmasOrbit.inspect().frames>5')
   s=p.evaluate('NexusChristmasOrbit.inspect()')
   assert s['planets']==['campaign','modes','arcade','rewards','market','puzzles'],s
   assert p.locator('#cxOrbit .xo-planet').count()==6
   # Planet artwork must be decoded; all seven controls must be inside viewport and non-overlapping.
   assert p.evaluate("""()=>[...document.querySelectorAll('#cxOrbit .xo-planet img')].every(i=>i.complete&&i.naturalWidth===256)""")
   boxes=[p.locator('#cxOrbit .xo-star').bounding_box()]+[p.locator('#cxOrbit .xo-planet').nth(i).bounding_box() for i in range(6)]
   for a in boxes:
    assert a['x']>=-1 and a['y']>=-1 and a['x']+a['width']<=w+1 and a['y']+a['height']<=h+1,a
   for i,a in enumerate(boxes):
    for c in boxes[i+1:]:
     ax=a['x']+a['width']/2;ay=a['y']+a['height']/2;cx=c['x']+c['width']/2;cy=c['y']+c['height']/2
     assert ((ax-cx)**2+(ay-cy)**2)**.5>=(a['width']+c['width'])*.38,(name,a,c)
   # Actual text labels must not overlap any other label or another body.
   labels=p.evaluate("""()=>[...document.querySelectorAll('#cxOrbit .xo-planet,#cxOrbit .xo-star')].map(e=>{let l=e.querySelector('.xo-label').getBoundingClientRect(),a=e.querySelector('img')?.getBoundingClientRect()||e.querySelector('.xo-starshape').getBoundingClientRect();return {id:e.dataset.xoPlanet||'star',label:{x:l.x,y:l.y,w:l.width,h:l.height},art:{x:a.x,y:a.y,w:a.width,h:a.height}}})""")
   def overlap(a,c):return min(a['x']+a['w'],c['x']+c['w'])-max(a['x'],c['x'])>1 and min(a['y']+a['h'],c['y']+c['h'])-max(a['y'],c['y'])>1
   for a in labels:
    l=a['label'];assert l['x']>=0 and l['y']>=0 and l['x']+l['w']<=w and l['y']+l['h']<=h,(name,a)
    for c in labels:
     if a['id']==c['id']:continue
     assert not overlap(l,c['label']),(name,'label collision',a,c)
     # Planet image includes transparent margins. Use the actual 86% sphere.
     art=dict(c['art'])
     if c['id']!='star':art.update(x=art['x']+art['w']*.07,y=art['y']+art['h']*.07,w=art['w']*.86,h=art['h']*.86)
     assert not overlap(l,art),(name,'label/body collision',a,c)
   p.screenshot(path=str(out/(name+'.png')))
   for sector in s['planets']:
    p.locator('#cxOrbit [data-xo-planet='+sector+']').click()
    assert p.evaluate('NexusChristmasOrbit.inspect().selected')==sector
    assert p.locator('#cxOrbit .xo-inspect').is_visible()
    p.locator('#cxOrbit .xo-inspect [data-xo-close]').click()
   p.locator('#cxOrbit [data-xo-star]').click()
   assert p.locator('#cxOrbit .xo-quick').is_visible()
   assert p.locator('#cxOrbit [data-xo-jump]').count()==6
   if name=='desktop':p.screenshot(path=str(out/'quick.png'))
   for sector,tab in [('rewards','path'),('market','shop'),('puzzles','expedition')]:
    p.locator('#cxOrbit [data-xo-jump='+sector+']').click()
    p.locator('#cxOrbit [data-xo-open]').click()
    p.locator('#christmas59[open]').wait_for()
    assert p.locator('#christmas59 [data-c59="tab:'+tab+'"]').get_attribute('aria-pressed')=='true'
    p.locator('#christmas59 [data-c59=close]').click()
    p.locator('#cxOrbit[open]').wait_for()
    p.locator('#cxOrbit [data-xo-star]').click()
   p.locator('#cxOrbit .xo-quick [data-xo-close]').click()
   assert p.evaluate("JSON.stringify(NexusChristmas59.snapshot())")==before
   p.locator('#cxOrbit [data-xo-motion]').click()
   f=p.evaluate('NexusChristmasOrbit.inspect().frames');p.wait_for_timeout(250)
   assert p.evaluate('NexusChristmasOrbit.inspect().frames')==f
   p.locator('#cxOrbit [data-xo-motion]').click()
   p.locator('#cxOrbit [data-xo-back]').click()
   p.locator('#cxTransit[open]').wait_for()
   if name=='desktop':
    p.wait_for_timeout(500);p.screenshot(path=str(out/'departure.png'))
   p.locator('#cxTransit').wait_for(state='hidden',timeout=10000)
   assert p.evaluate("NexusChristmasTransit.last.kind==='return'&&NexusChristmasTransit.last.status==='ready'")
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxTransit[open]').wait_for()
   secret_before=p.evaluate('NexusChristmasSecrets.inspect()')
   p.locator('#cxTransit [data-cancel]').click()
   assert not p.locator('#cxOrbit').is_visible()
   p.wait_for_timeout(900)
   assert not p.locator('#cxOrbit').is_visible()
   assert p.evaluate('NexusChristmasSecrets.inspect()')==secret_before
   assert p.evaluate("!document.documentElement.classList.contains('cxTransitActive')")
   # Retry after an injected decode failure; actual normal runs above are unmodified.
   if name=='desktop':
    p.evaluate("""()=>{const d=HTMLImageElement.prototype.decode;let fail=true;HTMLImageElement.prototype.decode=function(){if(fail&&this.closest('#cxOrbit')){fail=false;return Promise.reject(Error('test-decode'))}return d.call(this)}}""")
    p.locator('#orbit61 [data-planet=event]').click()
    p.locator('#cxTransit [data-retry]').wait_for(timeout=15000)
    assert not p.locator('#cxOrbit').is_visible()
    p.locator('#cxTransit [data-retry]').click()
    p.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=12000)
    p.locator('#cxTransit [data-skip]').click()
    p.locator('#cxTransit .cw-clue').wait_for(state='visible')
    assert p.evaluate('NexusChristmasSecrets.inspect()')==secret_before
    p.locator('#cxOrbit[open]').wait_for(timeout=5000)
    assert p.evaluate("NexusChristmasTransit.last.status==='ready' && NexusChristmasTransit.last.skipped && NexusChristmasTransit.last.clueMs>=850")
    assert len(p.evaluate('NexusChristmasSecrets.inspect().spawned'))==2
    p.locator('#cxOrbit [data-cw-hideout=o1]').click()
    assert p.evaluate('NexusChristmasSecrets.inspect().found')==['o1']
    p.locator('#cxOrbit [data-xo-planet=puzzles]').click()
    p.locator('#cxOrbit [data-xo-open]').click()
    p.locator('#christmas59[open]').wait_for()
    p.locator('#cxExpedition [data-cw-hideout=e1]').click()
    assert p.evaluate('NexusChristmasSecrets.inspect().found')==['o1','e1']
    p.locator('#christmas59 [data-c59=close]').click()
    p.locator('#cxOrbit [data-xo-back]').click()
    p.locator('#cxTransit').wait_for(state='hidden')
    p.emulate_media(reduced_motion='reduce')
    p.locator('#orbit61 [data-planet=event]').click()
    p.locator('#cxOrbit[open]').wait_for(timeout=15000)
    assert p.evaluate("!NexusChristmasTransit.last.animated && NexusChristmasTransit.last.units===9")
    print('PASS decode failure, retry, skip with real clue, both hiding zones, collection and reduced motion',flush=True)
    p.locator('#cxOrbit [data-xo-back]').click()
    p.locator('#orbit61 .o61-stage').wait_for(state='visible')
    p.emulate_media(reduced_motion='no-preference')
    # Abort after the actual hint has appeared; pending hideout must not spawn.
    secret_before=p.evaluate('NexusChristmasSecrets.inspect()')
    p.locator('#orbit61 [data-planet=event]').click()
    p.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=12000)
    p.locator('#cxTransit [data-skip]').click()
    p.locator('#cxTransit .cw-clue').wait_for(state='visible')
    p.locator('#cxTransit [data-cancel]').click()
    assert p.evaluate('NexusChristmasSecrets.inspect()')==secret_before
    p.wait_for_timeout(1100)
    assert not p.locator('#cxOrbit').is_visible()
    # Complete the full pool, use actual collection controls in both accessible zones.
    while len(p.evaluate('NexusChristmasSecrets.inspect().spawned'))<6:
     p.locator('#orbit61 [data-planet=event]').click()
     p.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=12000)
     p.locator('#cxTransit [data-skip]').click()
     p.locator('#cxOrbit[open]').wait_for(timeout=5000)
     p.locator('#cxOrbit [data-xo-back]').click()
     p.locator('#cxTransit').wait_for(state='hidden')
    assert len(p.evaluate('NexusChristmasSecrets.inspect().spawned'))==6
    p.reload(wait_until='load',timeout=120000)
    p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
    p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    assert len(p.evaluate('NexusChristmasSecrets.inspect().spawned'))==6
    assert p.evaluate('NexusChristmasSecrets.inspect().found')==['o1','e1']
    p.evaluate("""()=>{const old=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return this.closest('#cxOrbit')?new Promise(()=>{}):old.call(this)}}""")
    secret_before=p.evaluate('NexusChristmasSecrets.inspect()')
    p.locator('#orbit61 [data-planet=event]').click()
    p.locator('#cxTransit [data-retry]').wait_for(timeout=14500)
    assert p.evaluate("NexusChristmasTransit.inspect().elapsedMs<13000 && !NexusChristmasTransit.inspect().ready")
    assert p.evaluate('NexusChristmasSecrets.inspect()')==secret_before
    p.locator('#cxTransit [data-cancel]').click()
    print('PASS six unique spawned sites, reload, cancellation after hint and 12 second deadline on stalled decode',flush=True)
   assert not errors,errors
   results.append({'viewport':name,'planets':6,'quickRoutes':6,'legacyRoutes':3,'saveUnchanged':True,'errorCount':len(errors),'return':'ready','labelCollisions':0})
   print('PASS '+name+' six planets, quick navigation, legacy tabs, motion, departure, cancellation and save preservation',flush=True)
   p.close()
  b.close()
 (out/'results.json').write_text(json.dumps(results,indent=2))
finally:server.shutdown()
