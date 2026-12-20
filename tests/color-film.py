from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='bvbArcade:nexus:color:v1'
errors=[];captions=[]
# Reserve a logical CPU for the native recorder when the runner permits it.
cpus=sorted(os.sched_getaffinity(0));capture_prefix=[]
if len(cpus)>=4:
    os.sched_setaffinity(0,set(cpus[:-1]));capture_prefix=['taskset','-c',str(cpus[-1])]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('color-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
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
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','cs_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','cs_capture.monitor','-t','155','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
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
        f.locator('[data-game=color]').wait_for();wait(500)
        f.locator('[data-game=color]').click();f.locator('#cs-levels').wait_for();wait(400)
        return f
    def snap(f):return f.locator('#cs-panel').evaluate('()=>arcade.snapshot().color')
    def choose(f,id=1,training=False):
        f.locator('[data-cstab=campaign]').click()
        f.locator('[data-cstrain='+str(training).lower()+']').click()
        f.locator('[data-cslevel="'+str(id)+'"]').click()
        f.locator('#cs-canvas').wait_for();wait(500)
    def stop_player(f):f.locator('#cs-panel').evaluate('()=>{window.__csFilmToken=(window.__csFilmToken||0)+1}')
    def play(f,stages=None):
        # The test driver sends ordinary pointer input. Physics, collision,
        # stars, result, progression and rendering are all the running game.
        # No game fields are modified and the browser clock is not virtualized.
        f.locator('#cs-canvas').evaluate("""(canvas,target)=>{
            let token=window.__csFilmToken=(window.__csFilmToken||0)+1,next=0;
            const pump=()=>{if(token!==window.__csFilmToken)return;
                const s=arcade.snapshot().color,g=s.game;
                if(!g||g.status==='won'||g.status==='lost'||target!==null&&g.stageIndex>=target)return;
                if(g.stepIndex>=next){canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse',button:0}));next+=NexusColor.HOP}
                requestAnimationFrame(pump)
            };pump()
        }""",stages)
    def wait_terminal(f,seconds=25):
        f.locator('#cs-result').wait_for(timeout=seconds*1000)
        return snap(f)['game']
    try:
        caption('NEXUS P06.4.1 • Color Switch');wait(700);f=enter()
        caption('250 poziomów • 7 kategorii trudności • liniowa kampania')
        assert f.locator('[data-cslevel="2"]').is_disabled();wait(1400)
        choose(f)
        caption('Kontrolowana demonstracja • impuls i zgodność koloru')
        play(f)
        g=wait_terminal(f);assert g['status']=='won',g
        assert snap(f)['frontier']==1
        caption('Gwiazdy • zmiana koloru • wynik i odblokowanie');wait(1800)
        f.locator('#cs-result-menu').click()
        assert f.locator('[data-cslevel="2"]').is_enabled() and f.locator('[data-cslevel="3"]').is_disabled();wait(800)
        choose(f,2);caption('Jeden nieudany skok kończy próbę')
        f.locator('#cs-canvas').click();g=wait_terminal(f,8);assert g['status']=='lost'
        wait(1000);f.locator('#cs-result-menu').click()
        f.locator('[data-cstab=modes]').click()
        caption('Endless • na czas • codzienne wyzwanie • tryb specjalny');wait(1700)
        f.locator('[data-csmode=endless]').click();caption('Endless • proceduralna wspinaczka')
        play(f,3);wait(6500);stop_player(f);f.locator('#cs-back').click()
        f.locator('[data-cstab=campaign]').click();choose(f,1,True)
        caption('Trening • punkty kontrolne i powrót po błędzie');play(f,1);wait(2400);stop_player(f)
        wait(2400);f.locator('#cs-back').click()
        f.locator('[data-cstab=stats]').click();caption('Statystyki, rekordy i osiągnięcia');wait(1500)
        f.locator('#cs-back').click()
        caption('Profil demonstracyjny • pełna garderoba i trudniejsze układy')
        fixture={'campaign':{str(i):{'time':20,'taps':64,'score':3+int((min(7,((i-1)*7)//250+1))*.8)+(i-1)%3,'plays':1} for i in range(1,250)},'wallet':100000}
        ctx.add_init_script("if(window===top&&!sessionStorage.getItem('csFilmDemoApplied')){localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(fixture))+");sessionStorage.setItem('csFilmDemoApplied','1')}")
        home();f=enter();assert snap(f)['frontier']==249
        f.locator('[data-cstab=skins]').click();caption('50 skórek • osobne ślady • zakup za gwiazdy')
        wait(1200)
        for id in [5,17,29,38,49]:
            f.locator('[data-csskin="'+str(id)+'"]').click();wait(400)
        choose(f,250);caption('Poziom 250 • geometrie Omega • indywidualny ślad')
        play(f);g=wait_terminal(f,30);assert g['status']=='won',g
        wait(1600);f.locator('#cs-result-menu').click()
        f.locator('[data-cstab=modes]').click();f.locator('[data-csmode=special]').click()
        caption('Tryb specjalny • limit 72 impulsów')
        play(f);g=wait_terminal(f,30);assert g['status']=='won',g
        wait(1300);f.locator('#cs-result-menu').click();f.locator('#cs-back').click()
        caption('Color Switch • część rzeczywistej gry NEXUS');wait(1000)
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
