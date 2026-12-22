from pathlib import Path
import json,subprocess,statistics,math,re
def probe(path,*args):
    return json.loads(subprocess.check_output(['ffprobe','-v','error',*args,'-of','json',path]))
v=probe('capture.mp4','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp_time')
pts=[float(f['best_effort_timestamp_time']) for f in v['frames']]
assert len(pts)>300,'too few captured frames'
dt=[b-a for a,b in zip(pts,pts[1:])]
duration=pts[-1]-pts[0]
rate=(len(pts)-1)/duration
p99=sorted(dt)[math.ceil(len(dt)*.99)-1]
info={'frames':len(pts),'source_fps':rate,'source_duration':duration,'median_gap_ms':statistics.median(dt)*1000,'p99_gap_ms':p99*1000,'max_gap_ms':max(dt)*1000,'min_gap_ms':min(dt)*1000}
log=Path('capture.log').read_text()
info['duplicated_by_encoder']=max([int(v) for v in re.findall(r'dup=\s*(\d+)',log)] or [0])
info['dropped_by_encoder']=max([int(v) for v in re.findall(r'drop=\s*(\d+)',log)] or [0])
Path('native-capture-quality.json').write_text(json.dumps(info,indent=2))
print(info,flush=True)
assert info['duplicated_by_encoder']==0 and info['dropped_by_encoder']==0,info
# Do not hide frame drops; retain the raw PTS when the capture is not close to 30 Hz.
native30 = 29.85<=rate<=30.15 and min(dt)>=.016 and p99<=.045 and max(dt)<=.055
info['stable_native30']=native30
Path('native-capture-quality.json').write_text(json.dumps(info,indent=2))
# Normalize only the already verified capture cadence. One output frame per
# actually recorded input frame, without interpolation or generated frames.
def first_packet_time(path,kind):
    # Both X11 and PulseAudio deliver microsecond wallclock timestamps.
    m=re.search(r'demuxer ->[^\n]*type:'+kind+r'\b[^\n]*?\bpkt_pts:(-?\d+)',Path(path).read_text())
    assert m,('missing raw timestamp',path)
    stamp=int(m.group(1))/1000000
    assert 1700000000<stamp<2000000000,('not a wallclock timestamp',stamp)
    return stamp
audio_start=first_packet_time('capture-audio.log','audio')
video_start=first_packet_time('capture.log','video')
offset=video_start-audio_start
audio=probe('capture-audio.wav','-show_entries','format=duration')
audio_duration=float(audio['format']['duration'])
sync={'audio_start':audio_start,'video_start':video_start,'audio_lead_seconds':offset,'audio_duration':audio_duration,'video_duration':(len(pts)/30 if native30 else duration+statistics.median(dt)),'audio_tail_seconds':audio_duration-offset-(len(pts)/30 if native30 else duration+statistics.median(dt))}
Path('capture-offset.json').write_text(json.dumps(sync,indent=2))
print(sync,flush=True)
assert 0.3<=offset<=15 and sync['audio_tail_seconds']>=0.05,sync
encode=['ffmpeg','-y','-v','error','-i','capture.mp4','-ss',str(offset),'-i','capture-audio.wav','-map','0:v:0','-map','1:a:0','-vf',('setpts=N/(30*TB),' if native30 else '')+"scale=1280:680:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:0:color=0x071321,subtitles=captions.srt:force_style='FontName=DejaVu Sans,FontSize=18,PrimaryColour=&H00F3F4F7,OutlineColour=&H00081220,BackColour=&H00121B29,BorderStyle=3,Outline=1,Shadow=0,Alignment=2,MarginV=5'",'-c:v','libx264','-preset','fast','-crf','14','-maxrate','4500k','-bufsize','9000k','-enc_time_base','1:30' if native30 else '1:90000','-fps_mode','passthrough','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-t',str(len(pts)/30 if native30 else duration+statistics.median(dt)),'-movflags','+faststart','NEXUS_P0720_Deszcz_Prezentow.mp4']
subprocess.run(encode,check=True)
if Path('NEXUS_P0720_Deszcz_Prezentow.mp4').stat().st_size>19_800_000:
    seconds=len(pts)/30 if native30 else duration+statistics.median(dt)
    target=max(300,int(19_100_000*8/seconds/1000)-112)
    i=encode.index('-crf')
    encode[i:i+2]=['-b:v',str(target)+'k']
    encode[encode.index('-maxrate')+1]=str(int(target*3))+'k'
    encode[encode.index('-bufsize')+1]=str(target*6)+'k'
    # Two-pass allocation preserves detail on moving frames and spends fewer bits on static text.
    pass1=encode[:-1]+['-pass','1','-passlogfile','p073-film-pass','-an','-f','null','/dev/null']
    subprocess.run(pass1,check=True)
    subprocess.run(encode[:-1]+['-pass','2','-passlogfile','p073-film-pass',encode[-1]],check=True)

final=probe('NEXUS_P0720_Deszcz_Prezentow.mp4','-show_entries','stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames,duration:format=duration,size')
Path('christmas-film-info.json').write_text(json.dumps(final,indent=2))
video=next(v for v in final['streams'] if v['codec_type']=='video')
audio=next(v for v in final['streams'] if v['codec_type']=='audio')
assert int(video['nb_frames'])==len(pts) and (not native30 or video['avg_frame_rate']=='30/1'),final
assert (video['width'],video['height'])==(1280,720) and audio['codec_name']=='aac',final
assert abs(float(video['duration'])-float(audio['duration']))<.35,final
assert int(final['format']['size'])<=20000000,final
print('PASS: one-to-one actual frames, original audio and 20 MB limit',final)
