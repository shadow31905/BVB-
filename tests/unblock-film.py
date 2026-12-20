from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,time
root=Path('.')
url='http://127.0.0.1:8765/'+json.loads((root/'current.json').read_text())['entry']
packs=['classic','obstacles','locked','gates']
levels={k:json.loads((root/f'unblock-levels-{k}.json').read_text()) for k in packs}
all_levels=[p for k in packs for p in levels[k]]
key='bvbArcade:nexus:unblock:v1'
errors=[];captions=[]
with sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context('unblock-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--disable-dev-shm-usage','--disable-translate','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--autoplay-policy=no-user-gesture-required'])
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
    # Fast capture, separate final encode. CFR uses repetition only; no motion interpolation.
    rec=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','warning','-stats','-thread_queue_size','256','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-thread_queue_size','256','-f','pulse','-i','ub_capture.monitor','-t','115','-c:v','libx264','-preset','ultrafast','-threads','2','-crf','16','-r','30','-fps_mode','cfr','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','capture.mp4'],stdin=subprocess.PIPE,stderr=open('capture.log','w'))
    started=time.monotonic()
    def caption(s): captions.append((time.monotonic()-started,s))
    def wait(ms): page.wait_for_timeout(ms)
    def enter():
        page.locator('#orbit61 [data-planet=arcade]').click(timeout=15000)
        f=page.frame_locator('.ngarcframe')
        f.locator('[data-game=unblock]').wait_for();wait(800)
        f.locator('[data-game=unblock]').click();f.locator('#ub-modes').wait_for();wait(900)
        return f
    def snap(f): return f.locator('#ub-panel').evaluate('()=>arcade.snapshot().unblock')
    def pick(f,pack,index=0,mode='classic'):
        f.locator('[data-ubmode='+mode+']').click()
        f.locator('[data-ubpack='+pack+']').click()
        p=levels[pack][index]
        f.locator('[data-ublevel="'+p['id']+'"]').click();f.locator('#ub-board').wait_for();wait(500)
        return p
    def points(f,p,m):
        board=f.locator('#ub-board')
        xy=board.evaluate("""(e,a)=>{const s=arcade.snapshot().unblock.game.pos,p=NexusUnblockLevels.find(x=>x.id===a.id),b=p.blocks[a.i],m=e.getScreenCTM();let x=4+(b.axis==='h'?s[a.i]+b.len/2:b.line+.5)*20,y=4+(b.axis==='v'?s[a.i]+b.len/2:b.line+.5)*20,d=(a.to-s[a.i])*20;return [[x,y],[x+(b.axis==='h'?d:0),y+(b.axis==='v'?d:0)]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x,p.y]})}""",{'id':p['id'],'i':m['i'],'to':m['to']})
        bb=board.bounding_box();local=board.evaluate('e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y}}')
        return [(x+bb['x']-local['x'],y+bb['y']-local['y']) for x,y in xy]
    def drag(f,p,m,delay=32):
        a,b=points(f,p,m);page.mouse.move(*a);wait(60);page.mouse.down()
        for k in range(1,9):
            page.mouse.move(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8);wait(delay)
        page.mouse.up();wait(130)
    def solve(f,p):
        for i,m in enumerate(p['solution']):
            drag(f,p,m);assert snap(f)['moves']==i+1
        f.locator('#ub-result').wait_for();assert snap(f)['finished'];wait(1100)
    try:
        caption('NEXUS P06.3.5 • Unblock Me')
        wait(900);f=enter()
        caption('Nowy profil • wyłącznie pierwszy poziom jest dostępny')
        assert f.locator('[data-ublevel]').nth(1).is_disabled();wait(1400)
        p=pick(f,'classic')
        caption('Rzeczywiste przeciąganie • cofanie i ponawianie')
        drag(f,p,p['solution'][0]);f.locator('#ub-undo').click();wait(500);f.locator('#ub-redo').click();wait(500);f.locator('#ub-reset').click()
        solve(f,p);assert snap(f)['frontier']==1
        f.locator('#ub-result-menu').click()
        caption('Poziom 2 odblokowany po ukończeniu poziomu 1')
        assert f.locator('[data-ublevel]').nth(1).is_enabled() and f.locator('[data-ublevel]').nth(2).is_disabled();wait(1600)
        # Switch to disposable late-game fixture only to present every separate mechanic.
        f.locator('#ub-back').click()
        caption('Profil demonstracyjny • prezentacja późniejszych pakietów')
        fixture={'records':{p['id']:{'stars':3,'time':45,'moves':p['optimal'],'plays':1} for p in all_levels[:499]}}
        # Apply the demo fixture at the next document initialization, AFTER old-frame
        # pagehide handlers have persisted the original fresh-profile game.
        ctx.add_init_script("if(window===top&&!sessionStorage.getItem('ubFilmDemoApplied')){localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(fixture))+");sessionStorage.setItem('ubFilmDemoApplied','1')}")
        home();f=enter()
        assert snap(f)['frontier']==499, snap(f)['frontier']
        for pack,label in [('obstacles','Nieruchome stalowe przeszkody'),('locked','Pola zastrzeżone dla złotego rdzenia'),('gates','Bramy i aktywowane przełączniki')]:
            caption(label)
            p=pick(f,pack);solve(f,p);f.locator('#ub-result-menu').click();wait(400)
        p8=next(p for p in levels['classic'] if p['n']==8)
        caption('Plansza 8×8 • większe bloki i rzeczywisty solver')
        p=pick(f,'classic',levels['classic'].index(p8))
        f.locator('#ub-hint-next').click();wait(750);f.locator('#ub-hint-three').click();wait(750);f.locator('#ub-hint-full').click();wait(900)
        for m in p['solution'][:2]: drag(f,p,m)
        f.locator('#ub-back').click()
        for mode,label in [('relax','Relaksacyjny • bez zegara'),('timed','Na czas • odliczanie'),('daily','Codzienne wyzwanie'),('special','Próba NEXUS • limit ruchów, bez podpowiedzi')]:
            caption(label)
            if mode in ['relax','timed']: p=pick(f,'classic',0,mode)
            else:
                f.locator('[data-ubmode='+mode+']').click();wait(300);f.locator('#ub-launch').click();f.locator('#ub-board').wait_for();wait(400)
                p=next(x for x in all_levels if x['id']==snap(f)['levelId'])
            drag(f,p,p['solution'][0]);wait(700);f.locator('#ub-back').click()
        caption('500 poziomów • 7 kategorii trudności • 4 pakiety')
        f.locator('[data-ubmode=classic]').click();wait(700)
        f.locator('#ub-back').click();wait(900)
        print('Actual gameplay captured:',time.monotonic()-started,'seconds')
    finally:
        if rec.poll() is None: rec.stdin.write(b'q\n');rec.stdin.flush()
        assert rec.wait(timeout=45)==0
    assert not errors,errors
    ctx.close()
duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','capture.mp4']))
def stamp(t):
    m=int(max(0,t)*1000);return '%02d:%02d:%02d,%03d'%(m//3600000,m//60000%60,m//1000%60,m%1000)
with open('captions.srt','w',encoding='utf-8') as f:
    for i,(start,label) in enumerate(captions):
        end=min(duration,captions[i+1][0] if i+1<len(captions) else duration)
        if end>start:f.write(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n{label}\n\n')
