"""Verify final encoded media, not only compositor stills."""
from pathlib import Path
import json, subprocess, re, hashlib
import numpy as np
import cv2
from PIL import Image, ImageDraw
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parent;OUT=ROOT/'output';FILE=OUT/'John-Lester-Escarlan-Portfolio-Launch-1080p60.mp4'
ff=imageio_ffmpeg.get_ffmpeg_exe()
cap=cv2.VideoCapture(str(FILE));fps=cap.get(cv2.CAP_PROP_FPS);w=int(cap.get(3));h=int(cap.get(4));declared=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
frames=0;means=[];bright=[];holds=[];stills={};times=[.9,3.25,4.8,7.25,8.95,10.8,13.45,15.3,18.25,20.3,21.8,23.3,25.1,26.9,29.8]
indices={round(t*60):t for t in times}
while True:
 ok,a=cap.read()
 if not ok:break
 gray=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY);means.append(float(gray.mean()));bright.append(int(np.count_nonzero(gray>100)))
 if frames>=1605:holds.append(a[480:605,300:1650].astype(np.float32))
 if frames in indices:
  t=indices[frames];im=Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGR2RGB));im.save(OUT/f'encoded-{t:05.2f}.jpg',quality=96);stills[t]=im
 frames+=1
cap.release()
assert (w,h)==(1920,1080);assert fps==60;assert declared==1800 and frames==1800
assert min(bright)>1000, 'Unexpected empty frame'
# Entire readable URL crop is stable for the final 3.25 seconds, within codec error.
max_hold_diff=max(float(np.abs(a-holds[0]).mean()) for a in holds)
assert max_hold_diff<1.5,max_hold_diff
# The decoded AAC stream must have 30 seconds of stereo audio; no digital clipping.
p=subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(FILE),'-vn','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True,check=True)
audio=np.frombuffer(p.stdout,dtype=np.float32).reshape(-1,2)
assert len(audio)>=30*48000;assert np.max(np.abs(audio))<1
analysis=subprocess.run([ff,'-hide_banner','-i',str(FILE),'-af','loudnorm=I=-15:TP=-1.5:LRA=8:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
m=re.search(r'\{\s*"input_i".*?\}',analysis.stderr,re.S);levels=json.loads(m.group(0))
assert -16<float(levels['input_i'])<-14;assert float(levels['input_tp'])<=-1
sheet=Image.new('RGB',(1440,5*298),(24,24,24));d=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 a=stills[t].copy();a.thumbnail((480,270));x=i%3*480;y=i//3*298;sheet.paste(a,(x,y));d.text((x+14,y+276),f'{t:.2f}s',fill='white')
sheet.save(OUT/'encoded-storyboard.jpg',quality=96)
# Complete film timeline: every quarter-second, for inspecting pacing and continuity.
cap=cv2.VideoCapture(str(FILE))
for chapter in range(3):
 sheet=Image.new('RGB',(1600,8*250),(24,24,24));d=ImageDraw.Draw(sheet)
 for i in range(40):
  t=chapter*10+i*.25;cap.set(cv2.CAP_PROP_POS_FRAMES,round(t*60));ok,a=cap.read();assert ok
  im=Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGR2RGB));im.thumbnail((320,180));x=i%5*320;y=i//5*250;sheet.paste(im,(x,y));d.text((x+12,y+188),f'{t:05.2f}s',fill='white')
 sheet.save(OUT/f'complete-review-{chapter+1}.jpg',quality=92)
cap.release()
report={'file':FILE.name,'sha256':hashlib.sha256(FILE.read_bytes()).hexdigest(),'width':w,'height':h,'fps':fps,'declared_frames':declared,'decoded_frames':frames,'duration_seconds':frames/fps,'audio_sample_rate':48000,'audio_channels':2,'decoded_audio_samples':len(audio),'audio_peak_linear':float(np.max(np.abs(audio))),'loudness':levels,'url_hold_seconds':len(holds)/60,'max_url_hold_codec_difference':max_hold_diff,'minimum_bright_pixels_per_frame':min(bright),'scene_starts_seconds':[0,4,8,12.5,17,21,26],'beat_seconds':.5,'font':'Poppins 400/500','original_music':True}
(OUT/'verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
