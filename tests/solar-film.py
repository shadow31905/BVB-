from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='bvbArcade:nexus:solar:v1'
errors=[];captions=[]
# Reserve a logical CPU for the native recorder when the runner permits it.
cpus=sorted(os.sched_getaffinity(0));capture_prefix=[]
if len(cpus)>=4:
    os.sched_setaffinity(0,set(cpus[:-1]));capture_prefix=['taskset','-c',str(cpus[-1])]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('solar-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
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
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','solar_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','solar_capture.monitor','-t','155','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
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
        f=page.frame_locator('.ngarcframe');f.locator('[data-game=solar]').click(timeout=15000);f.locator('#ss-panel').wait_for();return f
    def snap(f):return f.locator('#ss-panel').evaluate('()=>arcade.snapshot().solar')
    def scenario(f,id):
        f.locator('[data-sstab=scenario]').first.click();f.locator('[data-ssscenario='+id+']').click();f.locator('#ss-canvas').wait_for();wait(700)
    try:
        caption('NEXUS • SOLAR LAB | Przestrzeń eksperymentalna');wait(600);f=enter()
        f.locator('[data-ssnew=reactions]').click();f.locator('#rf-canvas').wait_for()
        def point(x,y):
            el=f.locator('#rf-canvas');el.scroll_into_view_if_needed();b=el.bounding_box();s=min(b['width']/1600,b['height']/900)
            return b['x']+(b['width']-1600*s)/2+x*s,b['y']+(b['height']-900*s)/2+y*s
        def put(k,x,y):
            n=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
            f.locator('#rf-search').fill(n);f.locator('#rf-list [data-rxelement="'+k+'"]').click()
            page.mouse.click(*point(x,y));wait(500)
        def click(x,y):page.mouse.click(*point(x,y))
        def play():return snap(f)['reactions']['play']
        f.locator('#rf-pause').click();caption('Samouczek 1/7 • wybierz i umieść skałę');wait(1600)
        put('stone',650,450);assert play()['stage']==1
        caption('Samouczek 2/7 • drugi niezależny obiekt');wait(1000)
        put('dust',350,450);assert play()['stage']==2
        caption('Samouczek 3/7 • przeciągnij pył na skałę');wait(1000)
        f.locator('#rf-hand').click();page.mouse.move(*point(350,450));page.mouse.down();page.mouse.move(*point(650,450),steps=18);page.mouse.up()
        assert play()['stage']==3;wait(1600)
        caption('Samouczek 4/7 • zastosuj pole grawitacyjne')
        f.locator('#rf-tool-gravity').click();wait(700);click(650,450);assert play()['stage']==4;wait(1200)
        caption('Samouczek 5/7 • obejrzyj rezultat z bliska')
        f.locator('#rf-focus').click();assert play()['stage']==5;wait(1800)
        caption('Samouczek 6/7 • wejdź na powierzchnię obiektu');f.locator('#rf-surface').click();assert play()['stage']==6;wait(1300)
        caption('Samouczek 7/7 • dotknij globu narzędziem');f.locator('#rf-tool-light').click();b=f.locator('#rf-globe').bounding_box();page.mouse.click(b['x']+b['width']*.50,b['y']+b['height']*.53);assert play()['guideDone'];wait(1600);f.locator('#rf-surface-back').click()
        f.locator('#rf-fit').click();f.locator('#rf-hand').click();f.locator('#rf-mission').select_option('reverse');f.locator('#rf-mission-start').click()
        caption('Eksperyment • te same składniki, inna kolejność');wait(1200)
        f.locator('#rf-hint').click();wait(1500)
        for k in ['dust','water','stone','gravity']:put(k,300,200)
        assert len(play()['seen'])==1;caption('Pył → woda → skała → grawitacja');wait(1500)
        for k in ['gravity','water','dust','stone']:put(k,1200,420)
        assert 'reverse' in play()['completed'];caption('Grawitacja → woda → pył → skała • dwa różne światy');wait(1800)
        f.locator('#rf-surface').click();caption('Ten sam obiekt • pełnoekranowa powierzchnia planety');wait(1800)
        def globe_point(u,v):
            el=f.locator('#rf-globe');el.scroll_into_view_if_needed();b=el.bounding_box();r=min(b['width']*.38,b['height']*.44)
            return b['x']+b['width']*.5+u*r,b['y']+b['height']*.53+v*r
        def mark(u,v):page.mouse.click(*globe_point(u,v))
        caption('Chłodzenie wybranego obszaru • reakcja całej planety')
        f.locator('#rf-tool-cold').click();mark(-.28,-.10)
        assert any(o['type']=='iceworld' for o in snap(f)['reactions']['field']['objects']);wait(2100)
        caption('Obrót globu • strefa pozostaje przypisana do powierzchni')
        X,Y=globe_point(0,0);page.mouse.move(X,Y);page.mouse.down();page.mouse.move(X+85,Y+20,steps=16);page.mouse.up();wait(1600)
        f.locator('#rf-tool-heat').click();mark(.24,.17)
        assert any(o['type']=='oceanworld' for o in snap(f)['reactions']['field']['objects'])
        caption('Ogrzewanie innego obszaru • powrót oceanu');wait(2200)
        assert any(len(marks)==2 for ident,marks in snap(f)['reactions']['surface']['regions'])
        f.locator('#rf-surface-back').click();caption('Powrót do wspólnej przestrzeni fizycznej');wait(1300)
        f.locator('#rf-fit').click();f.locator('#rf-tool-attract').click();click(800,400);f.locator('#rf-pause').click()
        caption('Swobodne eksperymentowanie • ruch i przyciąganie');wait(3800)
        f.locator('#rf-pause').click();f.locator('[data-rxtab=tree]').click();caption('Drzewo odkryć • rzeczywiste rezultaty eksperymentów');wait(2200)
        f.locator('[data-rxtab=history]').click();caption('Historia reakcji i zakończony eksperyment');wait(2200)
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
