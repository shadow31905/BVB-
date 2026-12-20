from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='bvbArcade:nexus:bouncy:v1'
errors=[];captions=[]
# Reserve a logical CPU for the native recorder when the runner permits it.
cpus=sorted(os.sched_getaffinity(0));capture_prefix=[]
if len(cpus)>=4:
    os.sched_setaffinity(0,set(cpus[:-1]));capture_prefix=['taskset','-c',str(cpus[-1])]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('bouncy-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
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
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','bouncy_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','bouncy_capture.monitor','-t','155','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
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
        f.locator('[data-game=bouncy]').click(timeout=15000);f.locator('#bb-panel').wait_for();return f
    def snap(f):return f.locator('#bb-panel').evaluate('()=>arcade.snapshot().bouncy')
    def choose(f,m='campaign',id=1):
        f.locator('[data-bbtab='+m+']').click();a=f.locator('[data-bblevel="'+str(id)+'"]');a.evaluate("e=>e.closest('details').open=true");a.click();f.locator('#bb-canvas').wait_for();wait(500)
    def play(f):
        f.locator('#bb-canvas').focus()
        page.keyboard.press('ArrowRight')
        f.locator('#bb-canvas').evaluate("""cv=>{
          let token=window.__bbFilm=(window.__bbFilm||0)+1,last=null;
          const key=d=>d===-1?'ArrowLeft':'ArrowRight';
          const send=(type,d)=>{if(d)document.dispatchEvent(new KeyboardEvent(type,{code:key(d),key:key(d),bubbles:true,cancelable:true}))};
          const pump=()=>{if(token!==window.__bbFilm)return;let s=arcade.snapshot().bouncy.game;if(!s||['won','lost'].includes(s.status)){send('keyup',last);return}
          let c=NexusBouncy.controller({...s,time:s.tick*NexusBouncy.DT});if(c!==last){send('keyup',last);send('keydown',c);last=c}requestAnimationFrame(pump)};pump()
        }""")
    def result(f):
        f.locator('#bb-result').wait_for(timeout=30000)
        g=snap(f)['game'];assert g['status']=='won',g
        return g
    try:
        caption('NEXUS P06.4.3 • Bouncy Ball');wait(900);f=enter()
        caption('500 tras • dziesięć światów • siedem trudności');wait(1800)
        choose(f);caption('Automatyczne odbicia • sterowanie poziome • wszystkie gwiazdy')
        play(f);result(f);caption('Medal i odblokowanie kolejnego poziomu');wait(1600)
        f.locator('#bb-result-menu').click();choose(f,'time');caption('Próba czasowa • duch najlepszej trasy')
        play(f);result(f);wait(1200);f.locator('#bb-result-menu').click()
        f.locator('[data-bbtab=editor]').click();caption('Edytor • zmiana platformy, test, cofanie i eksport')
        f.locator('#bb-edw').fill('140');f.locator('#bb-edapply').click();wait(700)
        f.locator('#bb-edundo').click();f.locator('#bb-edredo').click();f.locator('#bb-edtest').click();wait(1200)
        f.locator('#bb-edexport').click();wait(1000);f.locator('#bb-edsave').click()
        f.locator('#bb-edplay').click();caption('Ręczne testowanie własnej trasy');play(f);result(f);wait(1000)
        f.locator('#bb-result-menu').click();f.locator('[data-bbtab=endless]').click();f.locator('[data-bbendless=new]').click();caption('Endless • nowa proceduralna trasa')
        play(f);result(f);wait(800);f.locator('#bb-result-menu').click();f.locator('#bb-back').click()
        caption('Profil QA • demonstracja ostatniego świata i platform specjalnych')
        fixture={'records':{str(i):{'ticks':1500,'medal':3} for i in range(1,500)}}
        ctx.add_init_script("if(window===top&&!sessionStorage.getItem('bbFilmDemoApplied')){localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(fixture))+");sessionStorage.setItem('bbFilmDemoApplied','1')}")
        home();f=enter();choose(f,'campaign',500);caption('Wymiar Omega • portale, bramy i dynamiczne platformy')
        play(f);result(f);wait(1800)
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
