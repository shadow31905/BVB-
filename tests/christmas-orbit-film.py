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
    before=page.evaluate('JSON.stringify(NexusChristmas59.snapshot())')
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
        caption('NEXUS P06.8 · Menu główne');wait(1800)
        # Actual coordinate click; moving orbital elements must not trigger Playwright stability waits.
        loc=page.locator('#orbit61 [data-planet=event]')
        box=loc.bounding_box();assert box
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2,steps=12);wait(350)
        box=loc.bounding_box();page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
        caption('')
        page.locator('#cxTransit[open]').wait_for(timeout=5000)
        wait(1300);page.screenshot(path='christmas-factory.png')
        page.wait_for_function('NexusChristmasTransit.inspect()?.visual>4.5')
        page.screenshot(path='christmas-wrapping.png')
        page.wait_for_function('NexusChristmasTransit.inspect()?.visual>8.5')
        page.screenshot(path='christmas-sort.png')
        page.locator('#cxTransit .cw-clue').wait_for(state='visible',timeout=13000)
        page.screenshot(path='christmas-clue.png')
        page.locator('#cxOrbit[open]').wait_for(timeout=30000)
        measurements['normal']=page.evaluate('NexusChristmasTransit.last')
        assert measurements['normal']['status']=='ready' and measurements['normal']['visual']==12,measurements
        assert [x['units'] for x in measurements['normal']['history']]==list(range(1,10))
        caption('Christmas Event · gotowa świąteczna Orbita');wait(4200)
        page.screenshot(path='christmas-orbit.png')
        caption('Gwiazda · szybka nawigacja')
        click(page.locator('#cxOrbit [data-xo-star]'))
        assert page.locator('#cxOrbit .xo-quick').is_visible()
        page.screenshot(path='christmas-quick.png');wait(1800)
        click(page.locator('#cxOrbit .xo-quick [data-xo-close]'))
        caption('Powrót na główną Orbitę')
        page.locator('#cxOrbit [data-xo-back]').click()
        page.locator('#cxTransit[open]').wait_for(timeout=5000)
        wait(450);page.screenshot(path='christmas-return.png')
        page.locator('#cxTransit').wait_for(state='hidden')
        page.locator('#orbit61 .o61-stage').wait_for(state='visible')
        measurements['return']=page.evaluate('NexusChristmasTransit.last')
        caption('Ponowne wejście · zasoby w pamięci');wait(1200)
        box=loc.bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2,steps=12);wait(250)
        box=loc.bounding_box();page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
        caption('')
        page.locator('#cxTransit [data-skip]').wait_for(state='visible',timeout=12000)
        wait(1400);page.locator('#cxTransit [data-skip]').click()
        page.locator('#cxTransit .cw-clue').wait_for(state='visible')
        page.screenshot(path='christmas-clue-skipped.png')
        page.locator('#cxOrbit[open]').wait_for(timeout=5000)
        measurements['cached']=page.evaluate('NexusChristmasTransit.last')
        assert measurements['cached']['status']=='ready' and measurements['cached']['skipped'] and measurements['cached']['clueMs']>=850
        caption('Christmas Event · pominięcie z zachowaną wskazówką');wait(2800)
        assert page.evaluate('JSON.stringify(NexusChristmas59.snapshot())')==before
        Path('christmas-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS: actual cold and cached entry, ordered production, original save',json.dumps(measurements),flush=True)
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
