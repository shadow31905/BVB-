from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,os
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='nexus:matter:v1'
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
    def enter():
        page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
        f=page.frame_locator('.ngarcframe')
        f.locator('[data-game=matter]').click(timeout=15000)
        m=f.frame_locator('#mt-frame')
        m.locator('#screen').wait_for(timeout=15000)
        return f,m
    try:
        caption('NEXUS • MATTER | Symulacja pikselowa');wait(600);f,m=enter();wait(1600)
        if m.locator('#sound').get_attribute('aria-pressed')!='true':m.locator('#sound').click()
        def point(x,y):
            el=m.locator('#screen');el.scroll_into_view_if_needed();b=el.bounding_box();s=min(b['width']/320,b['height']/180)
            return b['x']+(b['width']-320*s)/2+x*s,b['y']+(b['height']-180*s)/2+y*s
        def put(k,x,y):
            m.locator('#all').click();m.locator('[data-mat="'+k+'"]').click();page.mouse.click(*point(x,y));wait(500)
        def scene(k):
            m.locator('#scenes').click();m.locator('[data-scene="'+k+'"]').click()
        caption('MATTER R4 • 150 materiałów');m.locator('#encyclopedia').click();wait(2000)
        m.locator('#encySearch').fill('Bramka');m.locator('[data-ency=gateXor]').click();wait(2100);m.locator('#encyClose').click()
        caption('Układy logiczne • przełączniki i czujniki');scene('logicR4');m.locator('#viewMode').select_option('signal');wait(1800)
        m.locator('[data-tool=toggle]').click();page.mouse.click(*point(60,19));wait(1400)
        assert m.locator('#screen').evaluate('()=>NexusMatter.engine.charge[NexusMatter.engine.idx(72,30)]')==1
        caption('Zmiana stanu bramki AND • lampa gaśnie');page.mouse.click(*point(60,19));wait(1400)
        assert m.locator('#screen').evaluate('()=>NexusMatter.engine.charge[NexusMatter.engine.idx(72,30)]')==0
        caption('Automatyka • urządzenia pracują jednocześnie');scene('factoryR4');m.locator('#viewMode').select_option('normal');wait(3800)
        assert m.locator('#screen').evaluate('()=>NexusMatter.engine.events.automation>0')
        caption('Paprocie i jagody • regulowany wiatr');scene('gardenR4');m.locator('#windDir').select_option('-1,0');m.locator('#windPower').fill('80');wait(4400)
        assert m.locator('#screen').evaluate('()=>NexusMatter.engine.events.germination>0')
        m.locator('#windDir').select_option('1,-1');wait(2000)
        caption('Budowanie własnych konstrukcji');scene('empty');m.locator('#pause').click()
        m.locator('#all').click();m.locator('[data-mat=wall]').click();m.locator('[data-tool=rect]').click()
        page.mouse.move(*point(38,60));page.mouse.down();page.mouse.move(*point(92,70),steps=12);page.mouse.up()
        m.locator('[data-tool=rect]').click();page.mouse.move(*point(38,70));page.mouse.down();page.mouse.move(*point(48,103),steps=12);page.mouse.up()
        m.locator('[data-tool=select]').click();page.mouse.move(*point(36,58));page.mouse.down();page.mouse.move(*point(94,105),steps=12);page.mouse.up();wait(600)
        m.locator('#copyArea').click();m.locator('#rotateArea').click();page.mouse.move(*point(165,65));wait(1300);page.mouse.click(*point(165,65));wait(1000)
        caption('Cofnięcie i ponowienie konstrukcji');m.locator('#undo').click();wait(700);m.locator('#redo').click();wait(800)
        caption('Biblioteka światów • osobne zapisy');m.locator('#worlds').click();m.locator('#worldName').fill('Konstrukcja R4');m.locator('#worldSave').click()
        m.locator('.world-row').filter(has_text='Konstrukcja R4').wait_for();wait(1400);m.locator('#worldClose').click()
        caption('Wiele procesów na jednej planszy');scene('parallel');m.locator('#viewMode').select_option('thermal');wait(2200);m.locator('#viewMode').select_option('normal');wait(2300)
        m.locator('#worlds').click();m.locator('#worldName').fill('Symulacja R4');m.locator('#worldSave').click()
        m.locator('.world-row').filter(has_text='Symulacja R4').wait_for();wait(1500)
        m.locator('.world-row').filter(has_text='Konstrukcja R4').locator('[data-world-action=load]').click();wait(1400)
        caption('Ponownie wczytany świat • pełny stan pikseli');m.locator('#save').click();wait(2000)
        f.locator('#mt-back').click();caption('NEXUS Arcade • MATTER R4');wait(1200)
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
