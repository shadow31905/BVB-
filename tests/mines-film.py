from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time,re
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
key='bvbArcade:nexus:mines:v1'
errors=[];captions=[]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('mines-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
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
    # Independent video and audio capture avoids cross-input timestamp synchronization.
    # Preserve the measured X11 timestamps; do not ask FFmpeg to duplicate or drop frames.
    # Keep the Pulse monitor active before video capture. Wait for actual PCM
    # packets, not merely for the audio process to have been spawned.
    silence=subprocess.Popen(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-re','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','pulse','mi_capture'],stdout=subprocess.DEVNULL,stderr=open('capture-silence.log','w'))
    audio=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats_period','0.1','-progress','capture-audio-progress.txt','-f','pulse','-wallclock','1','-i','mi_capture.monitor','-t','130','-af','aresample=async=1000:first_pts=0','-c:a','pcm_s16le','capture-audio.wav'],stdin=subprocess.PIPE,stderr=open('capture-audio.log','w'))
    deadline=time.monotonic()+15
    while time.monotonic()<deadline:
        p=Path('capture-audio-progress.txt')
        values=[line.partition('=')[2].strip() for line in (p.read_text().splitlines() if p.exists() else []) if line.startswith('out_time_us=') and line.partition('=')[2].strip().isdigit()]
        if values and int(values[-1])>=1200000: break
        if audio.poll() is not None: raise RuntimeError('Audio capture exited')
        time.sleep(.05)
    else: raise RuntimeError('No audio pre-roll received')
    rec=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','info','-debug_ts','-stats','-thread_queue_size','64','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-an','-t','115','-c:v','libx264','-preset','ultrafast','-threads','2','-crf','18','-enc_time_base','1:90000','-fps_mode','passthrough','-pix_fmt','yuv420p','capture.mp4'],stdin=subprocess.PIPE,stderr=open('capture.log','w'))
    started=time.monotonic()
    def caption(s): captions.append((time.monotonic()-started,s))
    def wait(ms): page.wait_for_timeout(ms)
    def enter():
        page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
        f=page.frame_locator('.ngarcframe')
        f.locator('[data-game=mines]').wait_for();wait(800)
        f.locator('[data-game=mines]').click();f.locator('#mi-levels').wait_for();wait(700)
        return f
    def snap(f): return f.locator('#mi-panel').evaluate('()=>arcade.snapshot().mines')
    def cell(f,i):return f.locator('[data-mi="'+str(i)+'"]')
    def field(f):return f.locator('#mi-panel').evaluate("""()=>{const s=arcade.snapshot().mines.game;return new NexusMines.MineGame(s.c,s.seed,s).field}""")
    def choose(f,i=1,mode='classic'):
        f.locator('[data-mimode='+mode+']').click();f.locator('[data-mitab=campaign]').click()
        f.locator('[data-milevel="'+str(i)+'"]').click();f.locator('#mi-board').wait_for();wait(500)
    def solve(f):
        if snap(f)['game']['first'] is None:cell(f,0).click()
        truth=field(f)
        # QA oracle picks the safe cells; all reveals are real mouse actions on the game.
        while snap(f)['game']['status']=='playing':
            s=snap(f)['game']
            i=next((i for i,v in enumerate(truth) if v>=0 and s['cells'][i]!=1),None)
            assert i is not None
            if s['cells'][i]==2:cell(f,i).click(button='right')
            cell(f,i).click();wait(45)
        assert snap(f)['game']['status']=='won'
        f.locator('#mi-result').wait_for();wait(1000)
    try:
        caption('NEXUS P06.3.6 • Minesweeper')
        wait(900);f=enter()
        caption('Kampania • 100 poziomów • dostępny wyłącznie poziom 1')
        assert f.locator('[data-milevel="2"]').is_disabled();wait(1400)
        choose(f)
        caption('Flaga → znak zapytania → pole zakryte')
        cell(f,0).click(button='right');wait(500);cell(f,0).click(button='right');wait(500);cell(f,0).click(button='right');wait(500)
        caption('Bezpieczne pierwsze pole • klasyczne losowanie')
        cell(f,0).click();wait(900)
        caption('Wskazówka wyjaśnia wniosek logiczny, nie ujawnia losowo min')
        f.locator('#mi-hint').click();wait(1700)
        f.locator('#mi-auto').check();wait(700);f.locator('#mi-auto').uncheck()
        caption('Rzeczywista rozgrywka • kontrolowany test odkrywania pól')
        solve(f);assert snap(f)['frontier']==1
        f.locator('#mi-result-menu').click()
        caption('Poziom 2 odblokowany po zwycięstwie')
        assert f.locator('[data-milevel="2"]').is_enabled() and f.locator('[data-milevel="3"]').is_disabled();wait(1100)
        choose(f,2);cell(f,0).click()
        caption('Błąd kończy próbę • poziom pozostaje zablokowany')
        cell(f,field(f).index(-1)).click();f.locator('#mi-result').wait_for();wait(1200)
        f.locator('#mi-result-menu').click();f.locator('[data-mitab=stats]').click()
        caption('Statystyki, rekordy i osiągnięcia');wait(1800)
        f.locator('[data-mitab=free]').click()
        f.locator('#mi-width').fill('5');f.locator('#mi-height').fill('5');f.locator('#mi-count').fill('3')
        f.locator('[data-mimode=relax]').click()
        caption('Własna plansza • parametry zależą od postępu kampanii')
        wait(1100);f.locator('#mi-launch').click()
        assert f.locator('#mi-play').is_visible(),f.locator('#mi-custom-error').inner_text()
        assert snap(f)['game']['c']['w']==5 and snap(f)['mode']=='relax'
        cell(f,0).click()
        caption('Relaksacyjny • bez wyświetlanego zegara');wait(1100);f.locator('#mi-back').click()
        f.locator('#mi-back').click()
        caption('Profil demonstracyjny • późniejsze rozmiary plansz')
        fixture={'records':{str(i):{'time':45,'clicks':20,'plays':1} for i in range(1,100)}}
        ctx.add_init_script("if(window===top&&!sessionStorage.getItem('miFilmDemoApplied')){localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(fixture))+");sessionStorage.setItem('miFilmDemoApplied','1')}")
        home();f=enter();assert snap(f)['frontier']==99
        for i,label in [(21,'12×12 • drugi poziom trudności'),(41,'16×16 • klasyczny rozmiar średni'),(61,'24×16 • ekspert'),(100,'30×16 • 99 min')]:
            caption(label);choose(f,i);cell(f,0).click();wait(1000);f.locator('#mi-hint').click();wait(600);f.locator('#mi-back').click()
        caption('Saper • pięć kategorii, dwa tryby, cztery minigry Arcade')
        f.locator('#mi-back').click();wait(1100)
        print('Actual gameplay captured:',time.monotonic()-started,'seconds')
    finally:
        if rec.poll() is None: rec.stdin.write(b'q\n');rec.stdin.flush()
        assert rec.wait(timeout=45)==0
        # Preserve a trailing audio margin for the final recorded frame.
        time.sleep(1.0)
        if audio.poll() is None: audio.stdin.write(b'q\n');audio.stdin.flush()
        assert audio.wait(timeout=45)==0
        silence.terminate()
        silence.wait(timeout=10)
    assert not errors,errors
    ctx.close()
duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','capture.mp4']))
def stamp(t):
    m=int(max(0,t)*1000);return '%02d:%02d:%02d,%03d'%(m//3600000,m//60000%60,m//1000%60,m%1000)
with open('captions.srt','w',encoding='utf-8') as f:
    for i,(start,label) in enumerate(captions):
        end=min(duration,captions[i+1][0] if i+1<len(captions) else duration)
        if end>start:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
