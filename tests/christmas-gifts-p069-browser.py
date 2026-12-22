from pathlib import Path
from playwright.sync_api import sync_playwright
import json, threading, functools, http.server
root=Path(__file__).resolve().parent.parent
cfg=json.loads((root/'current.json').read_text(encoding='utf-8'))
assert cfg['releaseReady'] is False
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  for name,w,h in [('desktop',1280,720),('mobile-portrait',390,844),('mobile-landscape',802,360)]:
   p=b.new_page(viewport={'width':w,'height':h},has_touch=name!='desktop',is_mobile=name!='desktop')
   errors=[];p.on('pageerror',lambda e: (errors.append(str(e)),print('PAGEERROR',str(e),flush=True)))
   p.goto('http://127.0.0.1:8765/'+cfg['entry'],wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=60000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   assert not errors,errors
   p.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
   assert p.evaluate("NexusChristmasGifts69.inspect().claimed.length===0 && NexusChristmasGifts69.stars()===0 && !NexusChristmasGifts69.claim")
   assert not p.locator('#cx71ReturnGifts').count()
   before=p.evaluate("JSON.stringify(NexusChristmasGifts69.inspect())")
   p.locator('#orbit61 [data-planet=event]').click()
   p.locator('#cxTransit[open]').wait_for()
   assert p.evaluate("JSON.stringify(NexusChristmasGifts69.inspect())")==before
   p.locator('#cxOrbit[open]').wait_for(timeout=20000)
   assert p.evaluate("NexusChristmasTransit.last.status==='ready' && NexusChristmasTransit.last.completed===4 && NexusChristmasTransit.last.visual===12 && NexusChristmasTransit.last.ready===true")
   assert p.evaluate("NexusChristmasSecrets.inspect().spawned.length===1")
   assert not p.locator('#cx71ReturnGifts').count()
   assert p.evaluate("JSON.stringify(NexusChristmasGifts69.inspect())")==before
   p.locator('#cxOrbit [data-xo-planet=puzzles]').click()
   p.locator('#cxOrbit [data-xo-open]').click()
   p.locator('#christmas59[open] #cxExpedition .cx-map').wait_for()
   assert p.locator('#cxExpedition .cx-map [data-cx74-feature]').count()==8
   assert p.locator('#cxExpedition .cx-map [data-cx74-natural] svg').count()==0
   assert p.locator('#cxExpedition .cx-map [data-cx70-object="6"]').count()==0
   p.locator('#cxExpedition .cx-map [data-cx70-object="7"]').click(trial=True)
   assert p.locator('#cxExpedition .cx-map [data-cx74-natural][title]').count()==0
   p.locator('#christmas59 [data-c59=close]').click()
   p.locator('#cxOrbit [data-xo-back]').click()
   p.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
   p.locator('#cx71ReturnGifts [data-returned-gift="1"]').wait_for(state='visible')
   assert p.locator('#cx71ReturnGifts [data-returned-gift]').count()==1
   p.locator('#cx71ReturnGifts [data-returned-gift="1"]').click()
   p.locator('#cx70Puzzle[open]').wait_for()
   assert p.locator('#cx70Puzzle .cx70-task-count').inner_text()=='0/1'
   assert p.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
   assert 'Dopasuj trzy segmenty' in p.locator('#cx70Puzzle .cx70-task-list').inner_text()
   assert p.locator('#cx70Puzzle .cx71-readonly .cx70-reference').is_visible()
   assert p.locator('#cx70Puzzle [data-action]').count()==0
   assert p.locator('#cx70Puzzle .cx71-readonly button:not([disabled])').count()==0
   p.locator('#cx70Puzzle header [data-close]').click()
   assert p.evaluate("JSON.stringify(NexusChristmasGifts69.inspect())")==before
   assert not errors,errors
   print('PASS actual NEXUS build '+name+': boot, complete entry, real spawn, Expedition, return, no unexpected new reward',flush=True)
   p.close()
  b.close()
finally:server.shutdown()
