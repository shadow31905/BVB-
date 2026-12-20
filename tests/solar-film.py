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
        caption('NEXUS P06.4.4 • Solar Sandbox');wait(800);f=enter()
        caption('Sześć trybów • 20 scenariuszy i laboratorium reakcji');wait(1300)
        f.locator('[data-sstab=scenario]').first.click();wait(1500)
        f.locator('[data-ssscenario=solar]').click();caption('Układ Słoneczny • perspektywa 3D i rzeczywista grawitacja')
        f.locator('#ss-scale').select_option(str(86400*30));f.locator('#ss-pause').click();wait(4800)
        f.locator('#ss-view').click();caption('Widok orbitalny 2D • ruch w czasie symulacji');wait(3200)
        f.locator('#ss-pause').click();f.locator('[data-ssside=data]').click();caption('Dane fizyczne • energia, okres orbitalny i porównania')
        f.locator('#ss-predict').click();wait(2200);f.locator('#ss-back').click()
        scenario(f,'earth');caption('Ziemia i Słońce • edycja parametrów')
        f.locator('[data-ssside=edit]').click();f.locator('#ss-axis').locator('xpath=ancestor::details').evaluate('e=>e.open=true');f.locator('#ss-axis').fill('2');f.locator('#ss-orbit').click();wait(1000)
        f.locator('#ss-edit-undo').click();wait(800);f.locator('#ss-new-body').click();f.locator('#ss-preset').select_option('mars');f.locator('#ss-preset-fill').click();f.locator('#ss-px').fill('1.5');f.locator('#ss-apply').click();assert len(snap(f)['system']['bodies'])==3;wait(1800)
        f.locator('[data-ssside=save]').click();caption('Lokalna biblioteka • eksport i import układu')
        f.locator('#ss-save-name').fill('Układ demonstracyjny');f.locator('#ss-save').click();f.locator('#ss-export').click();wait(1400)
        f.locator('#ss-back').click();scenario(f,'circumbinary');caption('Układ podwójny • planeta orbitująca wokół dwóch gwiazd')
        f.locator('#ss-scale').select_option(str(86400*7));f.locator('#ss-pause').click();wait(4200);f.locator('#ss-back').click()
        scenario(f,'collision');caption('Zderzenia ciał • zachowanie pędu')
        f.locator('#ss-pause').click();wait(6000);assert len(snap(f)['system']['bodies'])==1;f.locator('#ss-back').click()
        f.locator('[data-sstab=education]').first.click();f.locator('[data-sslesson=period]').click();caption('Lekcja • okres orbitalny i prawo Keplera')
        f.locator('[data-ssside=edit]').click();f.locator('#ss-axis').locator('xpath=ancestor::details').evaluate('e=>e.open=true');f.locator('#ss-axis').fill('2');f.locator('#ss-orbit').click();wait(1900);assert 'education:period' in snap(f)['completed'];wait(1200)
        f.locator('#ss-back').click()
        f.locator('[data-sstab=modes]').first.click();f.locator('[data-ssnew=reactions]').click();f.locator('[data-rxtab=lab]').click()
        caption('Laboratorium reakcji • 16 składników startowych, 87 elementów i 168 reakcji')
        wait(1200)
        def select_rx(k):
            name=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
            f.locator('#rx-search').fill(name);f.locator('#rx-shelf [data-rxelement="'+k+'"]').click()
        select_rx('stone');select_rx('dust');f.locator('#rx-combine').click()
        caption('Skała + pył → regolit');wait(1900)
        f.locator('#rx-swap').click();f.locator('#rx-combine').click();caption('Pył + skała → skalny agregat');wait(1900)
        assert snap(f)['reactions']['last']['out']=='dustyrock'
        f.locator('#rx-use').click();select_rx('gravity');f.locator('#rx-combine').click()
        caption('Łańcuch reakcji • wykorzystaj wynik jako nową bazę');wait(1900)
        assert snap(f)['reactions']['last']['out']=='proto'
        f.locator('#rx-clear').click();select_rx('time');select_rx('metal');f.locator('#rx-combine').click()
        caption('Nieznana kombinacja pozostawia składniki bez zmian');wait(1200)
        f.locator('[data-rxtab=catalog]').click();caption('Katalog elementów • odkryte i ukryte');wait(1600)
        f.locator('[data-rxtab=tree]').click();caption('Interaktywne drzewo odkryć');f.locator('[data-rxnode=proto]').click();wait(1600)
        f.locator('[data-rxtab=history]').click();caption('Historia odkrytych kombinacji');wait(1400)
        f.locator('[data-rxtab=field]').click()
        caption('Otwarta przestrzeń eksperymentalna • niezależne obiekty i kontakt fizyczny')
        f.locator('#rf-pause').click();wait(1000)
        def field_point(x,y):
            b=f.locator('#rf-canvas').bounding_box();s=min(b['width']/1600,b['height']/900)
            return b['x']+(b['width']-1600*s)/2+x*s,b['y']+(b['height']-900*s)/2+y*s
        def put(k,x,y):
            n=f.locator('#rx-panel').evaluate('(el,k)=>NexusReactions.BY_ID[k].name',k)
            f.locator('#rf-search').fill(n);f.locator('#rf-list [data-rxelement="'+k+'"]').click()
            page.mouse.click(*field_point(x,y));wait(500)
        caption('Pył → woda → skała → grawitacja')
        for k in ['dust','water','stone','gravity']:put(k,360,360)
        assert snap(f)['reactions']['field']['objects'][0]['type']=='rockplanet';wait(1200)
        caption('Grawitacja → woda → pył → skała: inny rezultat')
        for k in ['gravity','water','dust','stone']:put(k,1120,440)
        assert snap(f)['reactions']['field']['objects'][1]['type']=='oceanworld';wait(1400)
        caption('Przesuwanie obiektów bezpośrednio na mapie')
        put('stone',600,720);put('dust',300,720);f.locator('#rf-hand').click()
        page.mouse.move(*field_point(300,720));page.mouse.down();page.mouse.move(*field_point(600,720),steps=14);page.mouse.up()
        assert any(o['type']=='regolith' for o in snap(f)['reactions']['field']['objects']);wait(1700)
        f.locator('#rf-pause').click();caption('Symulacja ruchu • przerwanie i wznowienie');wait(1500)
        f.locator('[data-rxtab=history]').click();caption('Zapis kolejności wszystkich odkrytych reakcji');wait(2000)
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
