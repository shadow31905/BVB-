from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
out=root/'sector-expansion-evidence';out.mkdir(exist_ok=True)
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
  result=p.evaluate("""async()=>{const before=localStorage.getItem('bvb.qa.remaster.v35.nexus-test'),rows=[];for(const game of NexusSectorExpansion.arcadeGames){const demo=NexusSectorExpansion.create('arcade',{game,random:()=>.42});await demo.ready;const cv=document.createElement('canvas');cv.width=960;cv.height=500;const c=cv.getContext('2d');for(let i=0;i<300;i++)demo.tick(1/60);demo.draw(c,5);const s=demo.snapshot();rows.push({game,...s,pixel:c.getImageData(480,250,1,1).data[3]})}return {rows,saveUnchanged:before===localStorage.getItem('bvb.qa.remaster.v35.nexus-test')}}""")
  print('ARCADE CORE RESULT',json.dumps(result),flush=True)
  assert result['saveUnchanged'] and len(result['rows'])==5 and all(x['actions']>0 and x['pixel']==255 for x in result['rows']),result
  p.evaluate("""()=>{const decode=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return decode.call(this).then(()=>new Promise(r=>setTimeout(r,2200)))}}""")
  rows=[]
  for sector in ['arcade','collection','inventory','shop','lab']:
   selector='#orbit61 [data-inventory]' if sector=='inventory' else '#orbit61 [data-planet='+sector+']'
   p.locator(selector).click()
   p.locator('#nxSectorExpanded').wait_for(state='visible',timeout=15000)
   p.wait_for_function('NexusSectorExpansion.inspect()?.completed===2',timeout=15000)
   p.wait_for_function('NexusSectorExpansion.inspect()?.frames>1',timeout=15000)
   snap=p.evaluate('NexusSectorExpansion.inspect()')
   assert snap['sector']==sector and not snap['renderError'],snap
   p.screenshot(path=str(out/(sector+'.png')))
   p.locator('#nxSectorExpanded').wait_for(state='detached',timeout=30000)
   last=p.evaluate('NexusSectorExpansion.last')
   assert last['status']=='ready' and last['completed']==4 and last['frames']>0 and not last['renderError'],last
   if sector=='inventory':
    assert p.evaluate("NexusCollection06.snapshot.tab==='inventory'")
    assert all(x in p.evaluate("NexusCollection06.previewItems.map(x=>x.id)") for x in last['preview']['shown'])
   if sector=='collection':assert p.evaluate("NexusCollection06.snapshot.tab==='collection'")
   rows.append(last);print('SECTOR RESULT',json.dumps(last),flush=True)
   if sector=='arcade':p.locator('#ngarcback').click()
   else:p.locator('#back').click()
   p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  p.locator('#orbit61 [data-planet=shop]').click()
  p.locator('#nxSectorExpanded [data-back]').click()
  p.locator('#orbit61 .o61-stage').wait_for(state='visible')
  p.wait_for_timeout(2600)
  assert p.evaluate("NexusSectorExpansion.last.status==='cancelled'")
  assert not errors,errors
  (out/'results.json').write_text(json.dumps({'arcade':result,'sectors':rows,'cancel':'PASS'},indent=2))
  print('PASS five sector routes, five native arcade cores, destination readiness, cancellation and ownership',flush=True)
  b.close()
finally:server.shutdown()
