from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,sys,time,json
profile=Path('/tmp/maze-film-profile')
(profile/'Default').mkdir(parents=True,exist_ok=True)
(profile/'Default'/'Preferences').write_text(json.dumps({'translate':{'enabled':False},'intl':{'accept_languages':'pl-PL,pl'},'profile':{'default_content_setting_values':{'notifications':2}}}))
with sync_playwright() as p:
 ctx=p.chromium.launch_persistent_context('/tmp/maze-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--disable-translate','--lang=pl-PL','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run'])
 page=ctx.pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(sys.argv[1],wait_until='load',timeout=180000)
 page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
 page.locator('#orbit61 .o61-stage').wait_for(timeout=90000)
 if page.evaluate('window.NexusOrbit61.motion'):page.locator('#orbit61 [data-motion]').click()
 page.bring_to_front();page.wait_for_timeout(500);subprocess.run(['xdotool','key','Escape']);page.wait_for_timeout(200)
 if page.evaluate('innerHeight')<700:subprocess.run(['xdotool','key','F11']);page.wait_for_timeout(1000)
 assert page.evaluate('innerHeight')>=700
 rec=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-thread_queue_size','512','-f','pulse','-i','nexus.monitor','-c:a','aac','-b:a','96k','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','2M','-bufsize','4M','-pix_fmt','yuv420p','-movflags','+faststart','NEXUS_PacMan.mp4'],stdin=subprocess.PIPE)
 try:
  page.wait_for_timeout(1000);page.locator('#orbit61 [data-planet=arcade]').click()
  fr=page.frame_locator('iframe.ngarcframe');fr.locator('[data-game=pacman]').wait_for()
  f=page.locator('iframe.ngarcframe').element_handle().content_frame()
  def play(seconds):
   until=time.monotonic()+seconds
   while time.monotonic()<until:
    # Choose a legal turn from live native maze state; send actual keyboard events.
    a=f.evaluate("""()=>{let g=arcade.game;if(!g||arcade.ended)return null;let p=g.p,x=p.moving?p.toX:p.x,y=p.moving?p.toY:p.y;let best=null,q=[[x,y,-1,0]],seen=new Set([y*PM_N+x]);for(let i=0;i<q.length;i++){let [a,b,dir,n]=q[i];if(n&&g.dots.has(b*PM_N+a)){best=dir;break}for(let d=0;d<4;d++){let z=pmNext(a,b,d);if(!z)continue;let k=z[1]*PM_N+z[0];if(seen.has(k))continue;seen.add(k);q.push([z[0],z[1],dir<0?d:dir,n+1])}}return {dir:best,ready:g.ready,death:g.death}}""")
    if a is None:break
    if a['dir'] is not None and not a['ready'] and not a['death']:page.keyboard.press(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'][a['dir']])
    page.wait_for_timeout(85)
  for n in [1,4]:
   fr.locator('[data-game=pacman]').click()
   fr.locator('#v54mode').select_option('level')
   fr.locator('#v54level').fill(str(n));fr.locator('#v54level').dispatch_event('change')
   page.wait_for_timeout(500);fr.locator('#playSelected08').click()
   play(22 if n==1 else 12)
   fr.locator('#back').click()
  page.wait_for_timeout(800)
 finally:
  if rec.poll() is None:rec.stdin.write(b'q\n');rec.stdin.flush()
  assert rec.wait(timeout=45)==0
 assert not errors,errors
 ctx.close()
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,avg_frame_rate,width,height','-show_entries','format=duration,size','-of','json','NEXUS_PacMan.mp4']))
print(json.dumps(info))
assert Path('NEXUS_PacMan.mp4').stat().st_size<=20000000 and any(v.get('avg_frame_rate')=='30/1' for v in info['streams']) and any(v.get('codec_name')=='aac' for v in info['streams'])
