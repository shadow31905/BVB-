from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,sys,time,json
url=sys.argv[1]
profile=Path('/tmp/snake-film-profile')
(profile/'Default').mkdir(parents=True,exist_ok=True)
(profile/'Default'/'Preferences').write_text(json.dumps({'translate':{'enabled':False},'intl':{'accept_languages':'pl-PL,pl'},'profile':{'default_content_setting_values':{'notifications':2}}}))
with sync_playwright() as p:
 ctx=p.chromium.launch_persistent_context('/tmp/snake-film-profile',headless=False,no_viewport=True,locale='pl-PL',args=['--no-sandbox','--start-fullscreen','--window-position=0,0','--window-size=1280,720','--disable-translate','--lang=pl-PL','--disable-features=Translate,TranslateUI,TranslateSubFrames','--no-default-browser-check','--no-first-run'])
 page=ctx.pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url,wait_until='load',timeout=180000)
 page.locator('.nxintro').wait_for(state='hidden',timeout=60000)
 page.locator('#orbit61 .o61-stage').wait_for(timeout=90000)
 if page.evaluate('window.NexusOrbit61.motion'):page.locator('#orbit61 [data-motion]').click()
 page.bring_to_front();page.wait_for_timeout(500);subprocess.run(['xdotool','key','Escape']);page.wait_for_timeout(200)
 if page.evaluate('innerHeight')<700:subprocess.run(['xdotool','key','F11']);page.wait_for_timeout(1000)
 assert page.evaluate('innerHeight')>=700
 rec=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-thread_queue_size','512','-f','pulse','-i','nexus.monitor','-c:a','aac','-b:a','96k','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','2M','-bufsize','4M','-pix_fmt','yuv420p','-movflags','+faststart','NEXUS_Snake.mp4'],stdin=subprocess.PIPE)
 try:
  page.wait_for_timeout(1500)
  page.locator('#orbit61 [data-planet=arcade]').click()
  frame=page.frame_locator('iframe.ngarcframe')
  frame.locator('[data-game=snake]').click()
  f=page.locator('iframe.ngarcframe').element_handle().content_frame()
  frame.locator('#v54mode').select_option('classic')
  page.wait_for_timeout(1600)
  frame.locator('#playSelected08').click()
  # Use normal real-time simulation and actual arrow-key events. Choose safe moves based on live board.
  def play(seconds):
   until=time.monotonic()+seconds
   while time.monotonic()<until:
    st=f.evaluate('''()=>{let g=arcade.game;return {body:g.body,dir:g.dir,food:g.food.p,n:g.n,ended:arcade.ended,rate:g.rate,queue:g.queue}}''')
    if st['ended']:break
    b=st['body'];x,y=b[0];fx,fy=st['food'];n=st['n'];dx,dy=st['dir']
    choices=[]
    for k,a,c in [('ArrowUp',0,-1),('ArrowDown',0,1),('ArrowLeft',-1,0),('ArrowRight',1,0)]:
     if (a,c)==(-dx,-dy):continue
     xx,yy=x+a,y+c
     if 1<=xx<n-1 and 1<=yy<n-1 and [xx,yy] not in b[:-1]:
      choices.append((abs(xx-fx)+abs(yy-fy),k,a,c))
    if choices and not st['queue']:
     _,k,a,c=min(choices)
     if (a,c)!=(dx,dy):page.keyboard.press(k)
    page.wait_for_timeout(100)
  play(25)
  if not f.evaluate('arcade.ended'):frame.locator('#pause').click();page.wait_for_timeout(1300)
  frame.locator('#back').click()
  page.wait_for_timeout(1000)
 finally:
  if rec.poll() is None:rec.stdin.write(b'q\n');rec.stdin.flush()
  assert rec.wait(timeout=45)==0
 assert not errors,errors
 ctx.close()
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,avg_frame_rate,width,height','-show_entries','format=duration,size','-of','json','NEXUS_Snake.mp4']))
print(json.dumps(info))
assert Path('NEXUS_Snake.mp4').stat().st_size<=20000000 and any(v.get('avg_frame_rate')=='30/1' for v in info['streams']) and any(v.get('codec_name')=='aac' for v in info['streams'])
