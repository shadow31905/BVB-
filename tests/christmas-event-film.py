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
    ctx=pw.chromium.launch_persistent_context('matter-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
    page=ctx.pages[0] if ctx.pages else ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    def home():
        page.goto(url,wait_until='load',timeout=90000)
        page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=60000)
    home()
    # Test fixture only: a fresh profile with five completed mission claims to show unlocked puzzles.
    page.evaluate("""()=>{localStorage.setItem('bvb.qa.remaster.v35.nexus-test.christmas.2026',JSON.stringify({claimed:['m1-1','m1-2','m1-3','m1-4','m1-5']}))}""")
    home()
    assert page.evaluate('NexusChristmas59.snapshot().claimed.length===5')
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
        caption('CHRISTMAS 2026 • Menu → Event, normalne ładowanie');wait(1800)
        click(page.locator('#orbit61 [data-planet=event]'))
        page.locator('#christmas59[open]').wait_for(timeout=20000)
        assert page.evaluate("NexusChristmasTransit.last.status==='ready'")
        measurements['normal']=page.evaluate('NexusChristmasTransit.last')
        caption('Karnet i nagrody sezonowe • 100 poziomów obecnego buildu');wait(1800)
        caption('Event → Menu • zimowy przelot')
        page.locator('#christmas59 [data-c59=close]').click()
        page.locator('#cxTransit[open]').wait_for(timeout=5000)
        page.locator('#cxTransit').wait_for(state='hidden')
        page.locator('#orbit61 .o61-stage').wait_for(state='visible')
        wait(1000)
        caption('Menu → Event • kontrolowane wydłużenie odczytu grafik')
        page.evaluate("""()=>{const decode=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return decode.call(this).then(()=>new Promise(r=>setTimeout(r,3000)))}}""")
        click(page.locator('#orbit61 [data-planet=event]'))
        page.locator('#cxTransit[open]').wait_for()
        page.wait_for_function('NexusChristmasTransit.inspect()?.frames>30')
        page.screenshot(path='christmas-factory.png')
        page.locator('#christmas59[open]').wait_for(timeout=20000)
        measurements['factory']=page.evaluate('NexusChristmasTransit.last')
        caption('Misje • progresja sezonowa');click(page.locator('[data-c59="tab:missions"]'));wait(900)
        caption('Jarmark • wymiana pierników');click(page.locator('[data-c59="tab:shop"]'));wait(900)
        caption('Ekspedycja • mapa zimowego miasteczka');click(page.locator('[data-c59="tab:expedition"]'));wait(1400)
        def act(s,delay=180):
            page.locator('#cxExpedition [data-cx="'+s+'"]').click(timeout=15000)
            wait(delay)
        def puzzle(s):act('puzzle:'+s,600)
        caption('Pod mostem • odkrycie i odbiór ukrytego prezentu')
        act('inspect:p1',700);act('gift:p1',1000)
        caption('Dzwonnica • wskazówka i kolejne odkrycie')
        act('clue:bells',600);act('inspect:p2',350);act('inspect:p2',350);act('gift:p2',750)
        caption('Melodia świąt • osiem dzwonków; zapis testowy z odblokowanymi misjami')
        puzzle('bells')
        for i in [0,4,2,6,1,7,3,5]:act('bell:'+str(i),300)
        act('submit',900)
        assert 'Rozwiązano' in page.locator('.cx-result').inner_text()
        caption('Zaginione ozdoby • zamiana miejsc według wzoru z pracowni')
        act('clue:ornaments',600)
        perm=list(range(10))
        for i,w in enumerate([6,1,8,3,0,9,4,2,7,5]):
            j=perm.index(w)
            if i!=j:
                act('orn:'+str(i),160);act('orn:'+str(j),160);perm[i],perm[j]=perm[j],perm[i]
        act('submit',800)
        caption('Tajemnica Gwiazdy • obracanie fragmentów i tworzenie połączeń')
        act('clue:star',600)
        for i,k in enumerate([1,3,0,2,1]):
            for j in range(k):act('turn:'+str(i),140)
        for a,z in [(0,2),(0,3),(1,3),(1,4),(2,4)]:act('node:'+str(a),150);act('node:'+str(z),150)
        act('submit',800)
        caption('List Mikołaja • trzy fragmenty ukryte na mapie')
        for i in range(3):act('clue:letter-'+str(i),550)
        page.locator('[data-cx-answer]').press_sequentially('GWIAZDA POLNOCNA',delay=85)
        act('submit',800)
        caption('Magiczny zegar • ustawienie wskazówek')
        act('clue:clock',600)
        for _ in range(3):act('hour:-1',180)
        for _ in range(6):act('minute:5',160)
        act('submit',900)
        final=page.evaluate('NexusChristmas59.snapshot()')
        assert len(final['expedition']['solved'])==5 and final['expedition']['puzzleComplete'],final
        assert len(final['expedition']['found'])==2,final
        measurements['final']=final
        page.screenshot(path='christmas-clock.png')
        caption('Event → Menu • przelot przez zimowy krajobraz')
        page.locator('#christmas59 [data-c59=close]').click()
        page.locator('#cxTransit[open]').wait_for(timeout=5000)
        page.screenshot(path='christmas-return.png')
        page.locator('#cxTransit').wait_for(state='hidden')
        page.locator('#orbit61 .o61-stage').wait_for(state='visible')
        measurements['return']=page.evaluate('NexusChristmasTransit.last')
        assert measurements['return']['status']=='ready'
        caption('NEXUS • powrót na orbitę');wait(1800)
        Path('christmas-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS: actual event entry, factory, two discoveries, five solved puzzles and return',json.dumps(measurements),flush=True)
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
