from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='nexus:matter:r6'
errors=[];captions=[]
# Reserve a logical CPU for the native recorder when the runner permits it.
cpus=sorted(os.sched_getaffinity(0));capture_prefix=[]
if len(cpus)>=4:
    os.sched_setaffinity(0,set(cpus[:-1]));capture_prefix=['taskset','-c',str(cpus[-1])]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('christmas-rain20-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def home():
        page.goto(url,wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    # Browser presentation zoom: same native game and controls, larger text for recording only.
    # Presentation only: keep native controls and complete playfield within the 720p frame.
    # Presentation only: a separate bottom strip for labels; no overlay over the game.
    ctx.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{document.documentElement.lang='pl';document.documentElement.setAttribute('translate','no');if(window===window.top){const s=document.createElement('style');s.textContent='#cx70Sector{max-height:calc(94dvh - 40px)!important;width:min(1150px,96vw)!important;margin:8px auto auto!important}#cx70Sector[data-rain-active=true] .cx70-arcade-scene{height:480px!important}';document.head.append(s)}})""")
    home()
    page.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
    if page.evaluate('window.NexusOrbit61.motion'):page.locator('#orbit61 [data-motion]').click()
    assert not page.locator('#cx71ReturnGifts').count()
    page.bring_to_front();page.wait_for_timeout(500)
    subprocess.run(['xdotool','key','Escape'],check=True)
    if page.evaluate('innerHeight')<700:
        subprocess.run(['xdotool','key','F11'],check=True);page.wait_for_timeout(1000)
    if page.evaluate('innerHeight')<700:
        subprocess.run(['wmctrl','-r',':ACTIVE:','-b','add,fullscreen'],check=True);page.wait_for_timeout(1000)
    dims=page.evaluate('({w:innerWidth,h:innerHeight})')
    assert dims['w']>=1260 and dims['h']>=700,dims
    page.mouse.move(8,8)
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','matter_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','matter_capture.monitor','-t','340','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
    deadline=time.monotonic()+15
    while time.monotonic()<deadline:
        p=Path('capture-audio-progress.txt')
        values=[line.partition('=')[2].strip() for line in (p.read_text().splitlines() if p.exists() else []) if line.startswith('out_time_us=') and line.partition('=')[2].strip().isdigit()]
        if values and int(values[-1])>=1200000: break
        if audio.poll() is not None: raise RuntimeError('Audio capture exited')
        time.sleep(.05)
    else: raise RuntimeError('No audio pre-roll received')
    rec=subprocess.Popen(capture_prefix+['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats','-thread_queue_size','64','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-an','-t','320','-c:v','libx264','-preset','ultrafast','-threads','1','-crf','18','-enc_time_base','1:90000','-fps_mode','passthrough','-pix_fmt','yuv420p','capture.mp4'],stdin=subprocess.PIPE,stderr=open('capture.log','w'))
    subprocess.run(['sudo','renice','-n','-8','-p',str(rec.pid)],check=False,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    started=time.monotonic()
    def caption(s):captions.append((time.monotonic()-started,s))
    def hold(ms=6500):page.wait_for_timeout(ms)
    def wait(ms):page.wait_for_timeout(ms)
    def click(loc):
        loc.scroll_into_view_if_needed()
        box=loc.bounding_box()
        if box:
            page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2,steps=14)
            wait(350)
        loc.click(timeout=15000)
        wait(500)
    def enter():
        f=page.frame_locator('.ngarcframe')
        click(f.locator('[data-game=matter]'))
        m=f.frame_locator('#mt-frame')
        m.locator('#screen').wait_for(timeout=15000)
        return f,m
    def allowed(m,v):
        deadline=time.monotonic()+8
        while time.monotonic()<deadline:
            if m.locator('#screen').evaluate('()=>NexusMatter.snapshot().hostAllowed')==v:return
            wait(80)
        raise AssertionError('MATTER host gate: '+str(v))
    measurements={}
    try:
        caption('01 | Christmas Event – wejście do sektora Arcade')
        click(page.locator('#orbit61 [data-planet=event]'))
        page.locator('#cxTransit[open]').wait_for(timeout=10000)
        page.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=15000)
        click(page.locator('#cxTransit [data-skip]'))
        page.locator('#cxOrbit[open]').wait_for(timeout=30000)
        hold(2000)
        click(page.locator('#cxOrbit [data-xo-planet=arcade]'))
        click(page.locator('#cxOrbit [data-xo-open]'))
        click(page.locator('#cx70Sector [data-sector-index="2"]'))
        f=page.frame_locator('#cx70Sector iframe')
        h=page.locator('#cx70Sector iframe').element_handle().content_frame()
        h.wait_for_function('window.NexusRain20')
        caption('02 | Deszcz prezentów – zasady, trzy trudności i pięć wyzwań')
        hold(7000)
        f.locator('#difficulty').select_option('normal')
        click(f.locator('#start'))
        cv=f.locator('#board')
        box=cv.bounding_box()
        assert box and box['width']>=350 and box['height']>=250,box
        assert box['x']>=0 and box['y']>=0 and box['x']+box['width']<=1280 and box['y']+box['height']<=720,box
        caption('03 | Najpierw złap prezent, następnie celowo pomiń kolejny')
        # Use actual mouse events for every action. Observe engine state read-only.
        def play_until(condition,aim=True,seconds=25):
            deadline=time.monotonic()+seconds
            while time.monotonic()<deadline:
                q=h.evaluate('NexusRain20.snapshot()')
                if condition(q):return q
                items=[it for it in q['items'] if it['kind']!='trap']
                if items and aim:
                    item=min(items,key=lambda it:(478-it['y']-it['size']/2)/it['v'])
                    page.mouse.move(box['x']+box['width']*item['x']/720,box['y']+box['height']*.86)
                page.wait_for_timeout(30)
            raise AssertionError('Condition not reached')
        q=play_until(lambda q:q['game']['combo']>=2)
        q=play_until(lambda q:any(i['kind']!='trap' for i in q['items']))
        before=q['game'].copy()
        item=min((i for i in q['items'] if i['kind']!='trap'),key=lambda i:(478-i['y']-i['size']/2)/i['v'])
        page.mouse.move(box['x']+box['width']*(.98 if item['x']<360 else .02),box['y']+box['height']*.86)
        q=play_until(lambda q:q['game']['lives']<before['lives'],False)
        assert q['game']['combo']==0 and q['game']['lives']==before['lives']-1 and q['game']['score']==before['score'],(before,q)
        caption('04 | Błąd naprawiony: −1 szansa, seria 0, punkty bez zmian')
        f.locator('#pause').click()
        hold(5000)
        f.locator('#pause').click()
        caption('05 | Powrót do gry – następny prezent rozpoczyna nową serię')
        q=play_until(lambda q:q['game']['combo']>=1)
        snap=play_until(lambda q:q['game']['ended'],True,100)
        snap=h.evaluate('NexusRain20.snapshot()')
        assert snap['game']['finished'] and snap['save']['games']==1 and snap['game']['misses']>=1,snap
        assert snap['game']['score']>=500 and snap['game']['maxCombo']>=10,snap
        caption('06 | Wynik końcowy, rekord i automatyczny zapis wyzwań')
        hold(8000)
        f.locator('#goals').scroll_into_view_if_needed()
        hold(6000)
        caption('07 | Zapis wyniku po ponownym otwarciu minigry')
        click(page.locator('#cx70Sector [data-sector-index="0"]'))
        click(page.locator('#cx70Sector [data-sector-index="2"]'))
        h=page.locator('#cx70Sector iframe').element_handle().content_frame()
        h.wait_for_function('window.NexusRain20?.snapshot()?.save.games===1')
        saved=h.evaluate('NexusRain20.snapshot().save')
        assert saved==snap['save'],(saved,snap['save'])
        hold(6500)
        measurements={'game':snap['game'],'save':saved,'fps':snap['fps'],'loss_before':before,'performance':q.get('fps'),'errors':errors,'chapters':captions,'capture_mode':'actual browser pointer inputs; automated player demonstration'}
        Path('christmas-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS native Christmas Rain film',json.dumps(measurements),flush=True)
    finally:
        if rec.poll() is None:rec.stdin.write(b'q\\n');rec.stdin.flush()
        assert rec.wait(timeout=45)==0
        time.sleep(1.0)
        if audio.poll() is None:audio.stdin.write(b'q\\n');audio.stdin.flush()
        assert audio.wait(timeout=45)==0
        silence.terminate();silence.wait(timeout=10)
    assert not errors,errors
    ctx.close()
assert len(captions)==7,captions
duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','capture.mp4']))
def stamp(t):
    m=int(max(0,t)*1000);return '%02d:%02d:%02d,%03d'%(m//3600000,m//60000%60,m//1000%60,m%1000)
with open('captions.srt','w',encoding='utf-8') as f:
    for i,(start,label) in enumerate(captions):
        end=min(duration,captions[i+1][0] if i+1<len(captions) else duration)
        if end>start and label:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
