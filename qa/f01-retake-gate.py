import json, pathlib, re, subprocess, sys, statistics, math
p=pathlib.Path('evidence')
def call(args):return subprocess.check_output(args,text=True)
def probe(path):return json.loads(call(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
def get_start(path):
 m=re.search(r'Duration:.*?start:\s*([0-9.]+)',path.read_text())
 if not m:raise ValueError('Missing source clock '+str(path))
 return float(m.group(1))
v=p/'raw-video.mkv';a=p/'raw-audio.wav'
pts=[]
for line in call(['ffprobe','-v','error','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','csv=p=0',str(v)]).splitlines():
 try:pts.append(float(line.split(',')[0]))
 except ValueError:pass
if len(pts)<2:raise ValueError('No captured frame sequence')
gaps=[b-a for a,b in zip(pts,pts[1:])];dur=pts[-1]-pts[0]+1/30
fps=len(pts)/dur;p95=sorted(gaps)[int(.95*(len(gaps)-1))]
clock={'frames':len(pts),'duration':dur,'actual_fps':fps,'p95_gap_ms':1000*p95,'max_gap_ms':1000*max(gaps),'non_increasing':sum(g<=0 for g in gaps)}
offset=get_start(p/'capture.log')-get_start(p/'audio-capture.log')
clock['audio_trim_seconds']=offset
(p/'capture-clock.json').write_text(json.dumps(clock,indent=2));print('ACQUISITION',json.dumps(clock),flush=True)
# Encode uncut. Audio is aligned to the recorded input clocks, not synthesized.
assert abs(offset)<5,('Input clocks disagree',offset)
bitrate=int(18_100_000*8/dur/1000)-96
assert bitrate>=160,('Insufficient bitrate for readable video',bitrate)
base=['ffmpeg','-y','-hide_banner','-i',str(v)]
audio_args=['-ss',str(offset),'-i',str(a)] if offset>=0 else ['-itsoffset',str(-offset),'-i',str(a)]
enc=['-map','0:v:0','-c:v','libx264','-preset','fast','-threads','3','-b:v',str(bitrate)+'k','-pix_fmt','yuv420p','-r','30','-fps_mode','cfr','-passlogfile','/tmp/nexus-f01-quality']
with (p/'encode-pass1.log').open('w') as log:subprocess.run(base+enc+['-pass','1','-an','-f','null','/dev/null'],stderr=log,check=True)
out=p/'NEXUS_F01_retake.mp4'
with (p/'encode-pass2.log').open('w') as log:subprocess.run(base+audio_args+enc+['-pass','2','-map','1:a:0','-c:a','aac','-b:a','96k','-t',str(dur),'-movflags','+faststart',str(out)],stderr=log,check=True)
info=probe(out);(p/'video-info.json').write_text(json.dumps(info,indent=2))
s=json.loads((p/'session.json').read_text())
errors=[]
if s.get('failures') or s.get('page_errors'):errors.append('Native session failed: '+str(s.get('failures'))+' '+str(s.get('page_errors')))
if fps<29.4 or p95>.05 or max(gaps)>.15 or min(gaps)<=0:errors.append('Irregular real acquisition timestamps')
if out.stat().st_size>20000000:errors.append('Over 20 MB')
vs=next(x for x in info['streams'] if x['codec_type']=='video')
if vs['avg_frame_rate']!='30/1':errors.append('Not 30 FPS')
if not any(x['codec_type']=='audio' for x in info['streams']):errors.append('Missing recorded audio')
counts=re.findall(r'\bdup=\s*(\d+)\s+drop=\s*(\d+)',(p/'encode-pass2.log').read_text())
dup,drop=map(int,counts[-1]) if counts else (0,0)
if (dup+drop)/len(pts)>.015:errors.append('Too much CFR resampling')
run=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(out),'-an','-vf','scale=320:200,freezedetect=n=-50dB:d=0.7,blackdetect=d=0.4:pix_th=0.08','-f','null','-'],capture_output=True,text=True,check=True)
(p/'visual-quality.log').write_text(run.stderr)
stages=s['stages'];fight=next((x['elapsed'] for x in stages if x['stage']=='round-start'),None);end=next((x['elapsed'] for x in stages if x['stage']=='F01-07-09 actual full BO1 result'),None)
if fight is None or end is None:errors.append('Missing completed match interval')
else:
 for x in re.findall(r'freeze_start: ([\d.]+)\s*\n.*?freeze_duration: ([\d.]+)\s*\n.*?freeze_end: ([\d.]+)',run.stderr):
  st,d,en=map(float,x)
  if min(en,end)-max(st,fight)>.7:errors.append('Frozen match image: '+str(x))
 for x in re.findall(r'black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)',run.stderr):
  st,en,d=map(float,x)
  if min(en,end)-max(st,fight)>.4:errors.append('Black match image: '+str(x))
audio_run=subprocess.run(['ffmpeg','-hide_banner','-i',str(out),'-vn','-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
(p/'audio-levels.log').write_text(audio_run.stderr)
m=re.search(r'mean_volume: (-?[0-9.]+) dB',audio_run.stderr)
if not m or float(m.group(1))<=-65:errors.append('Recorded audio is effectively silent')
for required in ['F01-02 clean account','F01-07-09 actual full BO1 result','F01-09 replay','F01-12 persisted match reward after reload','F01-10 six Christmas sector inspections','F01 uncut capture sequence finished']:
 if not any(x['stage']==required and x['status']=='PASS' for x in stages):errors.append('Missing '+required)
result={'accepted_recording_quality':not errors,'errors':errors,'clock':clock,'dup':dup,'drop':drop,'size':out.stat().st_size,'duration':dur,'notes':['Same game checkpoint; recording quality is separate from game acceptance. Campaign preview and repeat claim coverage remain limited.']}
(p/'quality.json').write_text(json.dumps(result,indent=2,ensure_ascii=False));print(json.dumps(result,indent=2))
sys.exit(bool(errors))
