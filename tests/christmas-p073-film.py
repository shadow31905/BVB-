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
    ctx=pw.chromium.launch_persistent_context('christmas-p073-film-review-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def home():
        page.goto(url,wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    # Browser presentation zoom: same native game and controls, larger text for recording only.
    ctx.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{document.documentElement.lang='pl';document.documentElement.setAttribute('translate','no');const meta=document.createElement('meta');meta.name='google';meta.content='notranslate';document.head.append(meta);const s=document.createElement('style');s.textContent='#cx70Puzzle,#cx70Archive,#cx70Sector{width:min(980px,95vw)!important;max-height:90dvh!important}#cx70Puzzle .cx70-note,#cx70Puzzle .cx70-reference,#cx70Puzzle .cx70-task-list li,#cx70Puzzle .cx70-task-hints,#cx70Puzzle .cx71-readonly summary{font-size:17px!important;line-height:1.45!important}#cx70Puzzle .cx70-task-list li small{font-size:13px!important}#cx70Puzzle button{font-size:16px!important}#cx70Puzzle .cx70-task-count{font-size:28px!important}#cx71ReturnGifts .cx71-return-count{font-size:15px!important}#cx70Puzzle .cx70-board svg{max-height:205px!important}#cx70Puzzle .cx70-progress-preview{width:82px;height:82px}#cx70Archive .cx70-record small{font-size:14px!important}#cx70Archive .cx70-record b{font-size:16px!important}';document.head.append(s)})""")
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
        def claim(i,expected):
            click(page.locator('#cx70Puzzle [data-claim="'+str(i)+'"]'))
            page.wait_for_function("NexusChristmasGifts69.inspect().claimed.includes("+str(i)+")")
            page.wait_for_function("!NexusChristmasGiftUI70.inspect().opening")
            assert page.evaluate('NexusChristmasGifts69.stars()')==expected
            hold(5500);close()
        def turn(values):
            for j,n in enumerate(values):
                for _ in range(n):act('rotate',j)
        def return_panel(i):
            opened(i,True)
            page.locator('#cx70Puzzle .cx70-task-panel').scroll_into_view_if_needed()
            hold(6000)
        def scene(text):caption(text)
        scene('01 | Główna orbita przed dostawą: brak prezentów')
        hold(5000)
        scene('02 | Warsztat: rzeczywista animacja produkcji i wskazówka')
        event(True)
        assert not page.locator('#cx71ReturnGifts').count()
        hold(3500)
        scene('03 | Powrót: pierwszy zamknięty prezent pojawia się na orbicie')
        leave();parcel(1).wait_for();hold(5000)
        scene('04 | Lodowy lampion: treść, licznik 0/1 i blokada otwierania')
        return_panel(1);progress('0/1')
        assert page.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
        page.locator('#cx70Puzzle .cx71-readonly').scroll_into_view_if_needed()
        hold(6000);close()
        scene('05 | Ponowne wejście i rozwiązanie lodowego lampionu')
        event();opened(1);hold(4500);turn([1,3,2]);progress('1/1');hold(5000);close()
        expedition();opened(2)
        scene('06 | Zimowa latarenka: pierwsza z dwóch zagadek')
        progress('0/2');hold(4500);act('light');progress('1/2');hold(6500)
        close();exit_expedition();leave()
        scene('07 | Główna orbita: dwa prezenty i ich różny postęp')
        hold(4500);return_panel(2);progress('1/2')
        assert page.locator('#cx70Puzzle [data-claim-locked]').is_disabled()
        page.locator('#cx70Puzzle .cx71-readonly').scroll_into_view_if_needed()
        hold(6000);close()
        scene('08 | Lodowy Strażnik i 150 gwiazd — odbiór na orbicie')
        opened(1,True);progress('1/1');claim(1,150)
        assert not parcel(1).count()
        scene('09 | Fioletowy kryształ: trzy segmenty i nagroda Ametyst')
        event();opened(3);hold(5000);turn([2,0,1]);progress('1/1');claim(3,150)
        scene('10 | Zimowa latarenka: odnalezienie cienia i komplet 2/2')
        expedition();opened(2);progress('1/2');act('inspect-shadow');progress('2/2');hold(5000);claim(2,250)
        scene('11 | Drewniany most: odkrycie ukrytego elementu')
        opened(7);hold(5500);act('inspect-span');progress('1/1');claim(7,325)
        exit_expedition();leave()
        scene('12 | Śnieżny kryształ: trzy warstwy szronu')
        event();expedition();opened(4);progress('0/3');hold(4500)
        for layer in range(3):
            for i in range(12):page.locator('#cx70Puzzle [data-wipe="'+str(i)+'"]').press('Enter')
            progress(str(layer+1)+'/3');hold(2800)
        scene('13 | Nagroda: Lodowa Krystalizacja')
        claim(4,325);exit_expedition();leave()
        scene('14 | Złota gwiazdka: dopasowanie pięciu ramion')
        event();opened(5);hold(5500);turn([1,3,0,2,1]);progress('1/1');claim(5,325)
        scene('15 | Arena I: trzy ukryte znaki')
        click(page.locator('#cxOrbit [data-xo-planet=modes]'))
        click(page.locator('#cxOrbit [data-xo-open]'))
        page.locator('#cx70Sector[open]').wait_for()
        hold(3500);opened(13);hold(4500)
        for i in range(3):act('activate-symbol',i);hold(750)
        progress('1/1');claim(13,325)
        click(page.locator('#cx70Sector header [data-close]'));leave()
        scene('16 | Archiwum: odebrane nagrody i powtórka bez duplikacji')
        click(page.locator('#cx71ReturnGifts [data-return-archive]'));hold(4500)
        click(page.locator('#cx70Archive [data-archive-replay="1"]'))
        page.wait_for_function("!NexusChristmasGiftUI70.inspect().opening")
        hold(5000);close()
        assert page.evaluate('NexusChristmasGifts69.stars()')==325
        scene('17 | Ponowne uruchomienie: zapis pozostaje nienaruszony')
        page.reload(wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#nx57Boot').wait_for(state='hidden',timeout=15000)
        assert not parcel(1).count()
        assert page.evaluate('NexusChristmasGifts69.stars()')==325
        actual=page.evaluate('NexusChristmasGifts69.inspect().claimed')
        assert set(actual)=={1,2,3,4,5,7,13},actual
        click(page.locator('#cx71ReturnGifts [data-return-archive]'))
        hold(6000)
        page.locator('#cx70Archive [data-details="4"]').click()
        progress('3/3');hold(6000)
        measurements={'claimed':actual,'stars':325,'errors':errors,'chapters':captions}
        Path('christmas-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS: seven actual gift interactions, delivery, partial progress, claim, replay and reload',json.dumps(measurements),flush=True)
    finally:
        if rec.poll() is None:rec.stdin.write(b'q\n');rec.stdin.flush()
        assert rec.wait(timeout=45)==0
        time.sleep(1.0)
        if audio.poll() is None:audio.stdin.write(b'q\n');audio.stdin.flush()
        assert audio.wait(timeout=45)==0
        silence.terminate();silence.wait(timeout=10)
    assert not errors,errors
    ctx.close()
assert len(captions)==17,captions
duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','capture.mp4']))
def stamp(t):
    m=int(max(0,t)*1000);return '%02d:%02d:%02d,%03d'%(m//3600000,m//60000%60,m//1000%60,m%1000)
with open('captions.srt','w',encoding='utf-8') as f:
    for i,(start,label) in enumerate(captions):
        end=min(duration,captions[i+1][0] if i+1<len(captions) else duration)
        if end>start and label:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
