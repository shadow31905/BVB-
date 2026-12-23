"""Controlled engine/render benchmark: identical seed/balls/map; not a natural account match."""
import functools,http.server,threading,pathlib,os,json,hashlib,traceback
from playwright.sync_api import sync_playwright
root=pathlib.Path.cwd(); out=root/'evidence'; out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
results=[]
def click(p,sel):p.locator(sel).first.click(timeout=30000)
js="""async ({seed,quality,forced,map})=>{
 const w=V30Lab.sequence(seed,'ice','stone',map,forced),cv=document.querySelector('#fightCanvas');
 BVBV45.quality(quality);
 for(let i=0;i<384&&w.status==='fight';i++)w.step();
 if(w.status!=='fight')throw Error('World ended during warmup');
 const counters={},proto=CanvasRenderingContext2D.prototype,original={};
 for(const k of ['drawImage','createRadialGradient','createLinearGradient','fill','stroke','fillText','strokeText','clip','clearRect','fillRect','save','restore']){
  original[k]=proto[k];proto[k]=function(...args){
   const id=this.canvas.id||'offscreen',key=id+':'+k;
   if(!counters[key])counters[key]={calls:0,ms:0};
   const t=performance.now();try{return original[k].apply(this,args)}finally{counters[key].calls++;counters[key].ms+=performance.now()-t}
  };
 }
 const times=[],state=()=>({t:w.t,status:w.status,balls:w.balls.map(b=>[b.x,b.y,b.hp,b.vx,b.vy,b.activations]),result:w.result});
 const start=state();let prev=null;
 try{
  for(let n=0;n<30&&w.status==='fight';n++){
   await new Promise(resolve=>requestAnimationFrame(resolve));const t=performance.now(),dt=prev===null?null:t-prev;prev=t;
   w.step();if(w.status==='fight')w.step();const step=performance.now()-t;
   const a=performance.now();NexusPaintBattle(cv,w);const paint=performance.now()-a;
   times.push({dt,step,paint});
  }
 }finally{for(const k of Object.keys(original))proto[k]=original[k]}
 const dt=times.map(x=>x.dt).filter(x=>x!==null),sum=a=>a.reduce((s,x)=>s+x,0),avg=a=>sum(a)/Math.max(1,a.length);
 return {start,end:state(),frames:times.length,fps:dt.length*1000/sum(dt),step_ms:avg(times.map(x=>x.step)),paint_ms:avg(times.map(x=>x.paint)),p95_ms:dt.sort((a,b)=>a-b)[Math.floor(.95*(dt.length-1))],counters,cache:window.NexusR02Render?.raster.inspect(),times}
}"""
try:
 with sync_playwright() as pw:
  b=getattr(pw,os.environ['NEXUS_BROWSER']).launch()
  for name in ['game-v3.html','game.html']:
   c=b.new_context(viewport={'width':1280,'height':720});p=c.new_page();errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   try:
    p.goto(origin+'/'+name,wait_until='commit',timeout=120000)
    p.wait_for_function("document.documentElement.dataset.r01Boot==='ready'",timeout=120000)
    click(p,'#orbit61 [data-planet=arena]');p.locator('#matchLobby').wait_for(state='visible',timeout=60000)
    p.locator('#nxSectorLoading').wait_for(state='hidden',timeout=30000)
    click(p,'[data-rule06=classic]');click(p,'#series60 [data-format="1"]');click(p,'[data-context06=progress]');click(p,'[data-map06="0"]');click(p,'#matchStart')
    click(p,'#matchDraft:not([hidden]) #draftCards button[data-draft]')
    p.wait_for_function("document.body.dataset.phase==='aim'",timeout=60000)
    for scenario in [{'seed':2308234126,'quality':'low','forced':12,'map':0},{'seed':37968857,'quality':'high','forced':12,'map':0}]:
     data=p.evaluate(js,scenario)
     row={'version':name,'sha256':hashlib.sha256((root/name).read_bytes()).hexdigest(),'scenario':scenario,'data':data,'errors':errors[:]};results.append(row)
     print(json.dumps({k:v for k,v in row.items() if k!='data'}|{'summary':{k:v for k,v in data.items() if k not in ['times','counters','start','end']},'top':sorted(data['counters'].items(),key=lambda x:-x[1]['ms'])[:12]},ensure_ascii=False),flush=True)
     p.screenshot(path=str(out/(name+'-'+scenario['quality']+'.png')))
    if name=='game.html':
     # QA-only compositing isolation. Never included in the distributable HTML.
     diagnostic=[]
     sc={'seed':2308234126,'quality':'low','forced':12,'map':0}
     for selector in ['#v32Module','#fightCanvas','#fightCanvas,#v32Module']:
      style=p.add_style_tag(content=selector+'{visibility:hidden!important}')
      try:
       d=p.evaluate(js,sc);diagnostic.append({'hidden':selector,'data':d})
       print('COMPOSITOR DIAGNOSTIC',selector,json.dumps({k:v for k,v in d.items() if k not in ['times','counters','start','end']}),flush=True)
      finally:style.evaluate('(element)=>element.remove()')
     (out/'compositor-diagnostic.json').write_text(json.dumps(diagnostic,indent=2))
    assert not errors,errors
   except Exception as e:
    traceback.print_exc();results.append({'version':name,'error':str(e)})
    try:p.screenshot(path=str(out/(name+'-failure.png')))
    except Exception:pass
   finally:c.close()
  b.close()
finally:
 server.shutdown();(out/'profile.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
for q in ['low','high']:
 rows=[r for r in results if r.get('scenario',{}).get('quality')==q]
 assert len(rows)==2,results
 assert all(r['data']['start']==rows[0]['data']['start'] and r['data']['end']==rows[0]['data']['end'] for r in rows),('Physics state changed',q)
print('PASS controlled world state equality across baseline and candidate',flush=True)
