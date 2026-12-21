from pathlib import Path
import json, threading, functools, http.server
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
server=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--no-sandbox'])
  p=browser.new_page(viewport={'width':1280,'height':720})
  p.goto('http://127.0.0.1:8766/'+entry,wait_until='load',timeout=120000)
  p.locator('.nxintro').wait_for(state='hidden',timeout=30000)
  result=p.evaluate("""async()=>{
    const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a;};
    const src=make(2304,1200),g=src.getContext('2d');
    const gr=g.createLinearGradient(0,0,2304,1200);gr.addColorStop(0,'#2f87b5');gr.addColorStop(.55,'#ac3b12');gr.addColorStop(1,'#0c1826');
    g.fillStyle=gr;g.fillRect(0,0,2304,1200);
    for(let i=0;i<60;i++){g.fillStyle='rgba(200,225,230,.3)';g.fillRect(i*37,i*17,9,23);}
    const img=new Image();img.src=src.toDataURL();await img.decode();
    const a=make(960,500),b=make(960,500),x=a.getContext('2d'),y=b.getContext('2d'),cache=NexusSectorLoadingTextures.install(b);
    const render=(c,alpha=1)=>{c.fillStyle='#06101b';c.fillRect(0,0,960,500);c.save();c.beginPath();c.rect(25,25,910,450);c.clip();c.globalAlpha=alpha;c.drawImage(img,0,0,960,500);c.restore();};
    render(x);render(y);render(y);
    let av=x.getImageData(0,0,960,500).data,bv=y.getImageData(0,0,960,500).data,max=0,sum=0;
    for(let i=0;i<av.length;i++){const d=Math.abs(av[i]-bv[i]);max=Math.max(max,d);sum+=d;}
    const pixel={max,mean:sum/av.length},first=cache.stats();
    render(x,.7);render(y,.7);av=x.getImageData(0,0,960,500).data;bv=y.getImageData(0,0,960,500).data;max=0;sum=0;
    for(let i=0;i<av.length;i++){const d=Math.abs(av[i]-bv[i]);max=Math.max(max,d);sum+=d;}
    const alphaPixel={max,mean:sum/av.length},alphaStats=cache.stats();
    const baseline=y.drawImage; y.save();y.rotate(.1);y.drawImage(img,0,0,960,500);y.restore();
    const transformed=cache.stats();
    for(let w=800;w<=820;w++)y.drawImage(img,0,0,w,450);
    const bounded=cache.stats();cache.dispose();const closed=cache.stats();
    return {pixel,first,alphaPixel,alphaStats,transformed,bounded,closed,restored:y.drawImage!==baseline};
  }""")
  print('TEXTURE RESULT',json.dumps(result),flush=True)
  assert result['pixel']['max']<=3 and result['pixel']['mean']<=.15,result
  assert result['first']['hits']==1 and result['first']['misses']==1,result
  assert result['alphaPixel']=={'max':0,'mean':0} and result['alphaStats']==result['first'],result
  assert result['transformed']==result['first'],result
  assert result['bounded']['entries']<=12 and result['bounded']['bytes']<=24*1024*1024 and result['bounded']['evictions']>0,result
  assert result['closed']['entries']==0 and result['closed']['bytes']==0 and result['closed']['closed'] and result['restored'],result
  print('PASS texture cache fidelity, transform fallback, LRU bound and disposal',flush=True)
  browser.close()
finally:server.shutdown()
