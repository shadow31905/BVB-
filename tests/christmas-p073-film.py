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
    ctx=pw.chromium.launch_persistent_context('christmas-p073-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def home():
        page.goto(url,wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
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
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','matter_capture.monitor','-t','155','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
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
        def event(full=False):
            click(page.locator('#orbit61 [data-planet=event]'))
            page.locator('#cxTransit[open]').wait_for(timeout=5000)
            if not full:
                page.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=12000)
                click(page.locator('#cxTransit [data-skip]'))
            page.locator('#cxOrbit[open]').wait_for(timeout=20000)
            page.wait_for_function("NexusChristmasTransit.last?.kind==='entry' && NexusChristmasTransit.last.status==='ready'")
        def leave():
            click(page.locator('#cxOrbit [data-xo-back]'))
            page.locator('#cxTransit').wait_for(state='hidden',timeout=15000)
        def parcel(i):
            return page.locator('#cx71ReturnGifts [data-returned-gift="'+str(i)+'"]')
        def opened(i,home=False):
            click(parcel(i) if home else page.locator('[data-cx70-object="'+str(i)+'"]').filter(visible=True))
            page.locator('#cx70Puzzle[open]').wait_for()
        def progress(expected):
            actual=page.locator('#cx70Puzzle .cx70-task-count').inner_text()
            assert actual==expected,(expected,actual)
        def close():
            click(page.locator('#cx70Puzzle header [data-close]'))
        def act(name,index=None):
            loc='#cx70Puzzle [data-action="'+name+'"]'
            if index is not None:loc+='[data-index="'+str(index)+'"]'
            page.locator(loc).click()
            wait(200)
        def expedition():
            click(page.locator('#cxOrbit [data-xo-planet=puzzles]'))
            click(page.locator('#cxOrbit [data-xo-open]'))
            page.locator('#christmas59[open] #cxExpedition .cx-map').wait_for()
        def exit_expedition():
            click(page.locator('#christmas59 [data-c59=close]'))
        caption('1. Przed wejściem: na głównej orbicie nie ma prezentów.')
        wait(1800)
        caption('2. Rzeczywista animacja warsztatu i dostarczenie wskazówki.')
        event(True)
        assert not page.locator('#cx71ReturnGifts').count()
        caption('3. Powrót z wydarzenia: pojawia się zamknięty prezent.')
        leave();parcel(1).wait_for();wait(1500)
        opened(1,True);progress('0/1')
        assert page.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
        caption('4. Treść zagadki oraz licznik X/Y bez wchodzenia na event.')
        wait(3400)
        close()
        caption('5. Kolejna dostawa: pominięcie animacji zachowuje wskazówkę.')
        event()
        opened(1)
        caption('6. Rozwiązanie pierwszej zagadki w prawdziwej grze.')
        for j,n in enumerate([1,3,2]):
            for _ in range(n):act('rotate',j)
        progress('1/1');wait(1000);close()
        expedition();opened(2)
        caption('7. Częściowy postęp: rozpalamy latarenkę, licznik 1/2.')
        progress('0/2');act('light');progress('1/2');wait(1700)
        close();exit_expedition();leave()
        caption('8. Dwa prezenty: pierwszy gotowy, drugi częściowo rozwiązany.')
        wait(1300)
        opened(2,True);progress('1/2')
        assert page.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
        caption('9. Zachowana wskazówka i stan zagadki na głównej orbicie.')
        page.locator('#cx70Puzzle .cx71-readonly').scroll_into_view_if_needed()
        wait(3300);close()
        opened(1,True);progress('1/1')
        caption('10. Odbiór nagrody na orbicie — bez ponownego wejścia.')
        click(page.locator('#cx70Puzzle [data-claim="1"]'))
        page.wait_for_function("NexusChristmasGifts69.inspect().claimed.includes(1)")
        wait(3800)
        assert page.evaluate('NexusChristmasGifts69.stars()')==150
        assert page.locator('#cx70Puzzle .cx70-reward').count()==2
        close();assert not parcel(1).count()
        caption('11. Archiwum: powtórka nie przyznaje ponownie nagrody.')
        click(page.locator('#cx71ReturnGifts [data-return-archive]'))
        click(page.locator('#cx70Archive [data-archive-replay="1"]'))
        wait(3500);close()
        assert page.evaluate('NexusChristmasGifts69.stars()')==150
        caption('12. Ponowne uruchomienie: odebrana nagroda i postęp pozostają.')
        page.reload(wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
        parcel(2).wait_for();opened(2,True);progress('1/2')
        assert not parcel(1).count()
        assert page.evaluate('NexusChristmasGifts69.stars()')==150
        wait(3500)
        measurements={'claimed':page.evaluate('NexusChristmasGifts69.inspect().claimed'),'stars':150,'partial':'1/2','errors':errors}
        Path('christmas-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS: actual gameplay, delivery, partial progress, claim, replay and reload',json.dumps(measurements),flush=True)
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
        if end>start and label:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
