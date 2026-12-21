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
        caption('NEXUS • Orbita — normalne wejście do sektora Graj');wait(2300)
        click(page.locator('#orbit61 [data-planet=arena]'))
        page.locator('#nxSectorLoading').wait_for(state='detached',timeout=20000)
        page.locator('#matchLobby').wait_for(state='visible',timeout=15000)
        normal=page.evaluate('NexusSectorLoading.last')
        assert normal and normal['status']=='ready' and normal['completed']==4 and not normal['renderError'],normal
        measurements['normal']=normal
        caption('Graj • wczytano rzeczywiste lobby');wait(2200)
        back=page.locator('#back')
        if back.count() and back.is_visible():click(back)
        else:
            back=page.get_by_role('button',name='Centrum dowodzenia',exact=False)
            if back.count() and back.first.is_visible():click(back.first)
            else:page.evaluate('NexusOrbit61.show("orbit")')
        page.locator('#orbit61 .o61-stage').wait_for(state='visible',timeout=15000)
        caption('Druga próba • test dłuższego ładowania zasobów');wait(1800)
        page.evaluate("""()=>{const decode=HTMLImageElement.prototype.decode;let release;const gate=new Promise(r=>release=r);HTMLImageElement.prototype.decode=function(){return decode.call(this).then(()=>gate)};window.releaseFilm=()=>{release();HTMLImageElement.prototype.decode=decode}}""")
        click(page.locator('#orbit61 [data-planet=arena]'))
        page.wait_for_function('NexusSectorLoading.inspect()?.completed===2&&NexusSectorLoading.inspect()?.frames>2',timeout=15000)
        caption('Rzeczywista runda BVB • normalna prędkość 1×');before=page.evaluate('NexusSectorLoading.inspect()');wait(5200)
        during=page.evaluate('NexusSectorLoading.inspect()')
        assert during['frames']>before['frames']+20 and during['round']['t']>before['round']['t']+3 and not during['renderError'],during
        page.screenshot(path='graj-loading.png')
        measurements['demonstration']=during
        caption('Zasoby gotowe • przejście do Graj')
        page.evaluate('releaseFilm()')
        page.locator('#nxSectorLoading').wait_for(state='detached',timeout=15000)
        page.locator('#matchLobby').wait_for(state='visible')
        last=page.evaluate('NexusSectorLoading.last')
        assert last['status']=='ready' and last['completed']==4 and not last['renderError'],last
        measurements['last']=last
        caption('Graj • wybór trybu rozgrywki');wait(2800)
        page.screenshot(path='graj-lobby.png')
        Path('graj-recording.json').write_text(json.dumps(measurements,indent=2))
        print('PASS: native menu to Graj, normal and controlled resource delay',json.dumps(measurements),flush=True)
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
