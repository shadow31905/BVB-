from pathlib import Path
from playwright.sync_api import sync_playwright
import json,threading,functools,http.server,statistics,base64,subprocess,re,math,argparse
parser=argparse.ArgumentParser();parser.add_argument('--suite',choices=['av','performance','all'],default='all');opts=parser.parse_args()
root=Path(__file__).resolve().parent.parent
entry=json.loads((root/'current.json').read_text())['entry']
out=root/'sector-loading-av-results';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
report=[]
instrument="""({capture,seed})=>{
 const nativeDecode=HTMLImageElement.prototype.decode;
 let release;const gate=new Promise(r=>release=r);
 HTMLImageElement.prototype.decode=function(){return nativeDecode.call(this).then(()=>gate)};
 window.releaseAV=()=>{release();HTMLImageElement.prototype.decode=nativeDecode;};
 const log=window.avLog={frames:[],raf:[],audio:[],stress:0,recorders:[],errors:[]};
 let painter=window.NexusPaintBattle;
 const wrap=fn=>typeof fn!=='function'?fn:function(canvas,...args){
   if(!canvas.closest('#nxSectorLoading'))return fn.call(this,canvas,...args);
   const start=performance.now(),ok=fn.call(this,canvas,...args);
   if(log.stress){const until=start+log.stress;while(performance.now()<until){}}
   if(ok)log.frames.push({at:performance.now(),ms:performance.now()-start});
   return ok;
 };
 let current=wrap(painter);
 Object.defineProperty(window,'NexusPaintBattle',{configurable:true,get:()=>current,set:v=>{current=wrap(v)}});
 // Seed the workload only in the test page, not in production.
 let rng=seed>>>0;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const connect=AudioNode.prototype.connect,taps=new WeakMap();
 if(capture)AudioNode.prototype.connect=function(destination,...args){
   const result=connect.call(this,destination,...args);
   if(destination!==this.context.destination||!document.querySelector('#nxSectorLoading'))return result;
   try {
     let tap=taps.get(this.context);
     if(!tap){
       const ac=this.context,analyser=ac.createAnalyser(),stream=ac.createMediaStreamDestination();
       analyser.fftSize=1024;connect.call(analyser,stream);
       const rec=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[];
       rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
       rec.start(100);tap={analyser,rec,chunks,ac};taps.set(ac,tap);log.recorders.push(tap);
     }
     connect.call(this,tap.analyser,...args);
   }catch(e){log.errors.push(String(e))}
   return result;
 };
 const buf=new Float32Array(1024);let lastAudioSample=-Infinity;
 function sample(t){
   if(document.querySelector('#nxSectorLoading')){
     log.raf.push(t);
     if(capture&&t-lastAudioSample>=50){lastAudioSample=t;
     for(const tap of log.recorders){
       tap.analyser.getFloatTimeDomainData(buf);
       let peak=0,sum=0;for(const x of buf){peak=Math.max(peak,Math.abs(x));sum+=x*x;}
       log.audio.push({t,peak,rms:Math.sqrt(sum/buf.length)});
     }}
   }
   requestAnimationFrame(sample);
 }
 requestAnimationFrame(sample);
 window.finishAudio=async()=>{
   const outputs=[];
   for(const tap of log.recorders){
     if(tap.rec.state!=='inactive')await new Promise(r=>{tap.rec.addEventListener('stop',r,{once:true});tap.rec.stop()});
     const blob=new Blob(tap.chunks,{type:'audio/webm'}),data=await new Promise(r=>{const rd=new FileReader();rd.onload=()=>r(rd.result.split(',')[1]);rd.readAsDataURL(blob)});
     outputs.push(data);
   }return outputs;
 };
}"""
def percentile(values,q):
 if not values:return 0
 s=sorted(values);return s[min(len(s)-1,math.ceil(q*len(s))-1)]
def metrics(samples):
 if len(samples)<3:return {'frames':len(samples),'fps':0}
 samples=[x for x in samples if x>=samples[0]+300]
 d=[b-a for a,b in zip(samples,samples[1:])]
 if not d:return {'frames':len(samples),'fps':0}
 return {'frames':len(samples),'fps':round(1000/statistics.mean(d),2),'median_ms':round(statistics.median(d),2),'p95_ms':round(percentile(d,.95),2),'max_ms':round(max(d),2),'over_50ms':sum(x>50 for x in d)}
def audio_metrics(path):
 r=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
 def val(k):
  m=re.search(k+r':\s*(-?[\d.]+) dB',r.stderr);return float(m.group(1)) if m else None
 return {'mean_dbfs':val('mean_volume'),'peak_dbfs':val('max_volume')}
try:
 with sync_playwright() as pw:
  recorded=[('60-mixed','60','mixed',0,False,True,714),('60-capacity','60','fx',0,True,True,911),('120-uncapped','120','fx',0,True,True,814),('120-stress','120','mute',26,False,True,620),('30-music','30','music',0,False,True,402),('60-repeat','60','mixed',0,False,True,314),('60-mobile-portrait','60','mixed',0,False,True,515),('60-mobile-landscape','60','mixed',0,False,True,920)]
  clean=[('60-clean-desktop-a','60','mixed',0,False,False,714),('60-clean-desktop-b','60','mixed',0,False,False,314),('60-clean-mobile-portrait','60','mixed',0,False,False,515),('60-clean-mobile-landscape','60','mixed',0,False,False,920)]
  cases=(recorded if opts.suite in ('av','all') else [])+(clean if opts.suite in ('performance','all') else [])
  for name,limit,mode,stress,uncapped,capture,seed in cases:
   args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']
   if uncapped:args+=['--disable-frame-rate-limit','--disable-gpu-vsync']
   browser=pw.chromium.launch(args=args)
   width,height=(390,844) if name.endswith('portrait') else (820,390) if name.endswith('landscape') else (1280,720)
   p=browser.new_page(viewport={'width':width,'height':height},has_touch='mobile' in name)
   errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
   prefs={'enabled':True,'demo':True,'fx':mode in ('mixed','fx'),'music':mode in ('mixed','music'),'tips':True,'adaptive':True,'fps':limit,'transition':'off'}
   p.add_init_script('localStorage.setItem("nexus:sector-loading:p065",'+json.dumps(json.dumps(prefs))+')')
   p.goto('http://127.0.0.1:8765/'+entry,wait_until='load',timeout=120000)
   p.locator('.nxintro').wait_for(state='hidden',timeout=30000)
   p.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
   p.evaluate(instrument,{'capture':capture,'seed':seed})
   p.evaluate(f'avLog.stress={stress}')
   # Measure without changing simulation rate or injecting visual shortcuts.
   p.locator('#orbit61 [data-planet=arena]').click()
   p.wait_for_function('NexusSectorLoading.inspect()?.completed===2 && NexusSectorLoading.inspect()?.frames>2',timeout=30000)
   p.wait_for_timeout(5300)
   state=p.evaluate('NexusSectorLoading.inspect()')
   raw=p.evaluate('()=>({frames:avLog.frames,raf:avLog.raf,audio:avLog.audio,errors:avLog.errors})')
   blobs=p.evaluate('finishAudio()')
   p.screenshot(path=str(out/(name+'.png')))
   p.evaluate('()=>{releaseAV();}')
   p.locator('#nxSectorLoading').wait_for(state='detached',timeout=30000)
   p.locator('[data-context06=progress]').wait_for()
   last=p.evaluate('NexusSectorLoading.last')
   assert last['status']=='ready' and not last['error'] and not last['renderError'],last
   assert not raw['errors'] and not errors,(raw['errors'],errors)
   fm=metrics([x['at'] for x in raw['frames']]);rm=metrics(raw['raf'])
   assert fm['frames']>=10 and state['round']['simulationSeconds']>1,(fm,state)
   assert fm['fps']<=int(limit)*1.12,(name,fm)
   if stress:assert state['targetFPS']==30,(name,state)
   if mode=='mute' or not capture:assert not blobs and not raw['audio'],(name,len(blobs))
   sound=[]
   for i,blob in enumerate(blobs):
    path=out/(name+'-'+str(i)+'.webm');path.write_bytes(base64.b64decode(blob));sound.append(audio_metrics(path))
   if capture and mode in ('mixed','music'):
    assert sound and any(s['mean_dbfs'] is not None and s['mean_dbfs']>-70 and s['peak_dbfs']<0 for s in sound),(name,sound)
   if mode=='fx' and sound:
    assert all(s['peak_dbfs'] is not None and s['peak_dbfs']<0 for s in sound),sound
   row={'case':name,'requested_fps':int(limit),'target_fps':state['targetFPS'],'render':fm,'browser_raf':rm,'render_cost_p95_ms':round(percentile([x['ms'] for x in raw['frames']],.95),2),'audio':sound,'audio_peak':round(max((x['peak'] for x in raw['audio']),default=0),5),'simulation_seconds':state['round']['simulationSeconds'],'hits':state['round']['hits'],'skills':state['round']['skills'],'uncapped':uncapped,'loader_callbacks':state['frameCallbacks'],'loader_skipped':state['skippedFrames'],'loader_refresh_ms':state.get('refreshMs')}
   row['viewport']=[width,height];row['capture_audio']=capture;row['seed']=seed;row['textures']=state['textures'];row['balls']=state['round']['balls'];row['map']=state['round']['map']
   if not capture:
    # Operational tolerance for a 60 Hz headless runner: no systematic frame loss,
    # 95% of frame intervals within 25 ms and mean near 60 FPS.
    row['60fps_acceptance']={'mean_at_least_57':fm['fps']>=57,'p95_at_most_25ms':fm['p95_ms']<=25,'skipped_at_most_5_percent':state['skippedFrames']<=max(1,state['frameCallbacks']*.05)}
    row['60fps_pass']=all(row['60fps_acceptance'].values())
   report.append(row);print('AV RESULT',json.dumps(row),flush=True)
   (out/'report.json').write_text(json.dumps(report,indent=2))
   browser.close()
  checks=[r for r in report if '60fps_pass' in r]
  print('60 FPS acceptance',json.dumps([{k:r[k] for k in ('case','60fps_acceptance','60fps_pass')} for r in checks]),flush=True)
  assert all(r['60fps_pass'] for r in checks), '60 FPS acceptance failed: '+str([r['case'] for r in checks if not r['60fps_pass']])
  print('PASS sector loader '+opts.suite+' suite: '+str(len(report))+' cases',flush=True)
finally:server.shutdown()
