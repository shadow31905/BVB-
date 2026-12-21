from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1280,'height':720})
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
  page.locator('.nxintro').wait_for(state='hidden',timeout=30000)
  page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
  result=page.evaluate("""()=>{
    const initial=JSON.stringify(Object.entries(localStorage).sort());
    let seed=918273;
    const session=NexusSectorLoadingBattle.create({random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
    const first=session.newRound();
    let seen=new Set(),versions=new Set(),maps=new Set(),maxSkills=0,maxHits=0;
    for(let i=0;i<32;i++){
      const s=session.newRound();
      if(s.balls.length!==2||s.balls[0].id===s.balls[1].id||s.status!=='fight')throw Error('Invalid real round');
      maps.add(s.mapId);s.balls.forEach(b=>{seen.add(b.id);versions.add(b.version)});
      for(let j=0;j<240;j++){const v=session.advance(.25);maxSkills=Math.max(maxSkills,v.skills);maxHits=Math.max(maxHits,v.hits);if(session.previousRound)break;}
      if(session.previousRound && session.snapshot().round>first.round)break;
    }
    for(let i=0;i<32;i++){const s=session.newRound();maps.add(s.mapId);s.balls.forEach(b=>{seen.add(b.id);versions.add(b.version)})}
    if(maxSkills<1||maxHits<1||seen.size<2||versions.size!==2||maps.size<2)throw Error('Native mechanics/selection missing');
    if(!session.previousRound||session.previousRound.status!=='ended')throw Error('Next native round did not start after completion');
    const before=session.snapshot().t;session.advance(1/120);if(session.snapshot().t<=before)throw Error('No simulation advance');
    const saved=JSON.stringify(Object.entries(localStorage).sort());
    if(saved!==initial)throw Error('Demo modified persistent storage');
    let rejected=0;for(const dt of [-1,NaN,Infinity])try{session.advance(dt)}catch{rejected++}
    session.dispose();
    if(!session.disposed||session.snapshot()!==null||rejected!==3)throw Error('Lifecycle invalid');
    return {first,seen:seen.size,versions:[...versions],maps:maps.size,maxSkills,maxHits};
  }""")
  print('PASS native isolated round simulation',json.dumps(result,ensure_ascii=False),flush=True)
  page.locator('#orbit61 [data-planet=arena]').click()
  page.locator('[data-context06=progress]').wait_for(timeout=30000)
  render=page.evaluate("""()=>{
    const demo=NexusSectorLoadingBattle.create();demo.newRound();
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=500;
    if(!demo.render(canvas))throw Error('Full native battle renderer unavailable');
    const pixels=canvas.getContext('2d').getImageData(0,0,960,500).data;
    let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
    demo.dispose();return visible;
  }""")
  assert render>10000,render
  assert not errors,errors
  print('PASS native renderer and route continuity',render,flush=True)
  browser.close()
finally:server.shutdown()
