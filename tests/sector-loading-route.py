from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox'])
  p=b.new_page(viewport={'width':1280,'height':720})
  errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=30000)
  p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
  # Delay actual decode completion in test ONLY; production never inserts a loading wait.
  p.evaluate("""()=>{const old=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return old.call(this).then(()=>new Promise(r=>setTimeout(r,3000)))}}""")
  p.locator('#orbit61 [data-planet=arena]').click()
  p.locator('#nxSectorLoading').wait_for()
  p.wait_for_function("NexusSectorLoading.inspect()?.completed===2 && NexusSectorLoading.inspect()?.frames>1",timeout=30000)
  first=p.evaluate("NexusSectorLoading.inspect()")
  p.wait_for_timeout(650)
  second=p.evaluate("NexusSectorLoading.inspect()")
  assert second['round']['t']>first['round']['t'] and second['frames']>first['frames'],(first,second)
  assert len(second['round']['balls'])==2
  p.locator('#nxSectorLoading [data-info]').click()
  assert 'Umiejętności:' in p.locator('#nxSectorLoading [data-tip]').inner_text()
  p.locator('#nxSectorLoading').wait_for(state='detached',timeout=30000)
  p.locator('[data-context06=progress]').wait_for()
  result=p.evaluate('NexusSectorLoading.last')
  assert result['status']=='ready' and result['completed']==4 and result['frames']>1,result
  print('PASS native loading UI, actual asynchronous asset gate, live round and correct destination',result,flush=True)
  p.locator('#back').click()
  p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  p.locator('#orbit61 [data-planet=arena]').click()
  p.locator('#nxSectorLoading').wait_for()
  p.locator('#nxSectorLoading [data-back]').click()
  p.locator('#nxSectorLoading').wait_for(state='detached')
  p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  assert p.evaluate("NexusSectorLoading.last.status")== 'cancelled'
  p.wait_for_timeout(3500)
  assert p.locator('#orbit61 .o61-stage').is_visible()
  assert not errors,errors
  print('PASS cancellation and no late route completion',flush=True)
  b.close()
finally:server.shutdown()
