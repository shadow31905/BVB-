"""Independent screen and audio capture; mux original captured streams without frame interpolation."""
import array,json,subprocess,time
from pathlib import Path
class RecordArcade:
 def __init__(self,filename):
  self.out=Path(filename)
  self.video=self.out.with_suffix('.capture.mp4')
  self.pcm=self.out.with_suffix('.capture.pcm')
  self.progress=self.out.with_suffix('.progress.txt')
  self.soundfile=self.pcm.open('wb')
  self.audio_start=time.monotonic()
  self.audio=subprocess.Popen(['parecord','--raw','--device=nexus.monitor','--format=s16le','--rate=48000','--channels=2','--latency-msec=20'],stdout=self.soundfile)
  time.sleep(.15)
  self.video_start=time.monotonic()
  self.rec=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-progress',str(self.progress),'-thread_queue_size','512','-f','x11grab','-draw_mouse','1','-framerate','30','-video_size','1280x720','-i',':99','-an','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','2M','-bufsize','4M','-pix_fmt','yuv420p','-r','30','-fps_mode','cfr',str(self.video)],stdin=subprocess.PIPE)
 def finish(self):
  try:
   if self.rec.poll() is None:self.rec.stdin.write(b'q\n');self.rec.stdin.flush()
   assert self.rec.wait(timeout=45)==0,'screen capture failed'
  finally:
   if self.audio.poll() is None:self.audio.terminate()
   self.audio.wait(timeout=15);self.soundfile.close()
  stats=dict(line.split('=',1) for line in self.progress.read_text().splitlines() if '=' in line)
  frames=int(stats.get('frame','0'));dup=int(stats.get('dup_frames','0'));drop=int(stats.get('drop_frames','0'))
  print('Captured frames:',frames,'repeats:',dup,'dropped:',drop,flush=True)
  assert frames>0 and (dup+drop)<=max(3,frames*.05),stats
  samples=array.array('h');samples.frombytes(self.pcm.read_bytes())
  peak=max((abs(x) for x in samples),default=0);print('Real audio peak:',peak,flush=True)
  assert peak>30,'actual recorded audio was silent'
  delay=max(0,self.video_start-self.audio_start)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(self.video),'-f','s16le','-ar','48000','-ac','2','-ss',str(delay),'-i',str(self.pcm),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','96k','-af','apad','-shortest','-movflags','+faststart',str(self.out)],check=True)
  self.video.unlink();self.pcm.unlink()
