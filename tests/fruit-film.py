from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='bvbArcade:nexus:fruit:v1'
errors=[];captions=[]
# Reserve a logical CPU for the native recorder when the runner permits it.
cpus=sorted(os.sched_getaffinity(0));capture_prefix=[]
if len(cpus)>=4:
    os.sched_setaffinity(0,set(cpus[:-1]));capture_prefix=['taskset','-c',str(cpus[-1])]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('fruit-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def home():
        page.goto(url,wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=15000)
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    home()
    page.bring_to_front();page.wait_for_timeout(500)
    subprocess.run(['xdotool','key','Escape'],check=True)
    if page.evaluate('innerHeight')<700:
        subprocess.run(['xdotool','key','F11'],check=True);page.wait_for_timeout(1000)
    if page.evaluate('innerHeight')<700:
        subprocess.run(['wmctrl','-r',':ACTIVE:','-b','add,fullscreen'],check=True);page.wait_for_timeout(1000)
    dims=page.evaluate('({w:innerWidth,h:innerHeight})')
    assert dims['w']>=1260 and dims['h']>=700,dims
    page.mouse.move(8,8)
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','fruit_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','fruit_capture.monitor','-t','155','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
    deadline=time.monotonic()+15
    while time.monotonic()<deadline:
        p=Path('capture-audio-progress.txt')
        values=[line.partition('=')[2].strip() for line in (p.read_text().splitlines() if p.exists() else []) if line.startswith('out_time_us=') and line.partition('=')[2].strip().isdigit()]
        if values and int(values[-1])>=1200000: break
        if audio.poll() is not None: raise RuntimeError('Audio capture exited')
        time.sleep(.05)
    else: raise RuntimeError('No audio pre-roll received')
    rec=subprocess.Popen(capture_prefix+['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats','-thread_queue_size','64','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-an','-t','140','-c:v','libx264','-preset','ultrafast','-threads','1','-crf','18','-enc_time_base','1:90000','-fps_mode','passthrough','-pix_fmt','yuv420p','capture.mp4'],stdin=subprocess.PIPE,stderr=open('capture.log','w'))
    subprocess.run(['sudo','renice','-n','-8','-p',str(rec.pid)],check=False,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    started=time.monotonic()
    def caption(s):captions.append((time.monotonic()-started,s))
    def wait(ms):page.wait_for_timeout(ms)
    def enter():
        page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
        f=page.frame_locator('.ngarcframe')
        f.locator('[data-game=fruit]').click(timeout=15000)
        f.locator('#fn-panel').wait_for()
        return f
    def snap(f):return f.locator('#fn-panel').evaluate('()=>arcade.snapshot().fruit')
    def start(f,m):
        f.locator('[data-fntab=modes]').click()
        f.locator('[data-fnmode='+m+']').click()
        f.locator('#fn-canvas').wait_for();wait(500)
    def play(f):
        f.locator('#fn-canvas').evaluate("""cv=>{
          let token=window.__fnFilm=(window.__fnFilm||0)+1,ptr=71,last=null;
          const send=(type,a)=>{let r=cv.getBoundingClientRect(),s=Math.min(r.width/720,r.height/520),ox=(r.width-720*s)/2,oy=(r.height-520*s)/2;
            cv.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'mouse',pointerId:ptr,button:0,buttons:type==='pointerup'?0:1,clientX:r.left+ox+a[0]*s,clientY:r.top+oy+a[1]*s}))};
          let started=false,at=0;
          const pump=t=>{if(token!==window.__fnFilm)return;let g=arcade.snapshot().fruit.game;if(!g||['won','lost'].includes(g.status))return;
            if(!started){send('pointerdown',[360,300]);send('pointerup',[360,300]);started=true}
            if(t-at>75){at=t;const clear=(a,b)=>!g.fruits.some(q=>q.kind==='trap'&&NexusFruit.segmentHit([a[0]-q.x,a[1]-q.y],[b[0]-q.x,b[1]-q.y],42,42)!==null);
              let a=g.fruits.find(q=>q.kind==='fruit'&&q.y>80&&q.y<430&&q.x>85&&q.x<635);
              if(a){for(let ang of [0,Math.PI/2,Math.PI/4]){let dx=Math.cos(ang)*65,dy=Math.sin(ang)*65,A=[a.x-dx,a.y-dy],B=[a.x+dx,a.y+dy];if(!clear(A,B))continue;send('pointerdown',A);send('pointermove',B);send('pointerup',B);break}}
            }requestAnimationFrame(pump)
          };requestAnimationFrame(pump)
        }""")
    def stop(f):f.locator('#fn-panel').evaluate('()=>window.__fnFilm=(window.__fnFilm||0)+1')
    try:
        caption('NEXUS P06.4.2 • Fruit Ninja');wait(900);f=enter()
        caption('Pięć trybów • klasyczny, Zen, Arcade, trening i wyzwania');wait(1700)
        f.locator('[data-fntab=challenge]').click();caption('100 wyzwań • liniowy postęp');wait(1800)
        f.locator('[data-fntab=scenes]').click();caption('Dziesięć autorskich scenerii');wait(1000)
        f.locator('[data-fnscene="5"]').click();f.locator('[data-fntab=trails]').click();caption('Trzydzieści śladów gestu');wait(1500)
        start(f,'zen');caption('Zen • realne przecięcia siatek 3D i fizyka fragmentów')
        # A real click authorizes audio; the controller only emits pointer input.
        f.locator('#fn-canvas').click();play(f);wait(12500);stop(f)
        assert snap(f)['game']['sliced']>0
        f.locator('#fn-pause').click();caption('Pauza • stan rozgrywki zachowany');wait(1300)
        f.locator('#fn-back').click();start(f,'arcade');caption('Arcade • bonusy i kombinacje')
        f.locator('#fn-canvas').click();play(f);wait(15500);stop(f);assert snap(f)['game']['sliced']>0
        f.locator('#fn-back').click();f.locator('[data-fntab=challenge]').click();f.locator('[data-fnlevel="1"]').click()
        caption('Wyzwanie 1 • zdobywanie punktów precyzyjnymi gestami')
        f.locator('#fn-canvas').click();play(f);wait(14000);stop(f)
        f.locator('#fn-back').click();f.locator('[data-fntab=stats]').click();caption('Rekordy, osiągnięcia i atlas 24 owoców');wait(2000)
        print('Actual gameplay captured:',time.monotonic()-started,'seconds')
    finally:
        if rec.poll() is None:rec.stdin.write(b'q\n');rec.stdin.flush()
        assert rec.wait(timeout=45)==0
        time.sleep(1.0)
        if audio.poll() is None:audio.stdin.write(b'q\n');audio.stdin.flush()
        assert audio.wait(timeout=45)==0
        silence.terminate();silence.wait(timeout=10)
    assert not errors,errors
    ctx.close()
duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','capture.mp4']))
def stamp(t):
    m=int(max(0,t)*1000);return '%02d:%02d:%02d,%03d'%(m//3600000,m//60000%60,m//1000%60,m%1000)
with open('captions.srt','w',encoding='utf-8') as f:
    for i,(start,label) in enumerate(captions):
        end=min(duration,captions[i+1][0] if i+1<len(captions) else duration)
        if end>start:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
