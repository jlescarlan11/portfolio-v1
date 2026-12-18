"""John Lester Escarlan — portfolio launch film.
30 s, 1920×1080, 60 fps. Frame deterministic; actual source pixels in independent layers.
"""
from pathlib import Path
from functools import lru_cache
import argparse, math, subprocess, time, json
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parent
REPO=ROOT.parent.parent
OUT=ROOT/'output'; AS=ROOT/'assets'
W,H,FPS=1920,1080,60
BLACK=(5,5,5); WHITE=(247,247,247); GRAY=(145,145,145); LINE=(55,55,55)
STARTS=[0,4,8,12.5,17,21,26,30]
LABELS=['INTRODUCTION','JOHN LESTER ESCARLAN','RENT N ROLL','PRICECRAFT','HEALTH','BUILD. SOLVE. SIMPLIFY.','LET’S TALK']

def clamp(x):return max(0,min(1,x))
def ease(x):return 1-(1-clamp(x))**4
def smooth(x):x=clamp(x);return x*x*(3-2*x)
def spring(x):return 1-math.exp(-7.5*max(0,x))*math.cos(10*max(0,x)) if x>0 else 0
def lerp(a,b,u):return a+(b-a)*u
@lru_cache(None)
def font(size,weight='medium'):return ImageFont.truetype(str(AS/('Poppins-Medium.ttf' if weight=='medium' else 'Poppins-Regular.ttf')),size)
@lru_cache(maxsize=900)
def letters(s,size,color=WHITE,weight='medium'):
 f=font(size,weight);b=f.getbbox(s);a=Image.new('RGBA',(max(1,b[2]-b[0]+8),max(1,b[3]-b[1]+8)))
 ImageDraw.Draw(a).text((4-b[0],4-b[1]),s,font=f,fill=color)
 return a

def paste(im,a,x,y,scale=1,opacity=1,angle=0,blur=0):
 if scale<.02 or opacity<=0:return
 if abs(scale-1)>.001:a=a.resize((max(1,round(a.width*scale)),max(1,round(a.height*scale))),Image.Resampling.BICUBIC)
 if angle:a=a.rotate(angle,Image.Resampling.BICUBIC,expand=True)
 if blur>.1:a=a.filter(ImageFilter.GaussianBlur(min(blur,4)))
 if opacity<.999:
  a=a.copy();a.putalpha(a.getchannel('A').point(lambda p:int(p*clamp(opacity))))
 im.paste(a,(round(x-a.width/2),round(y-a.height/2)),a)

def text(im,s,x,y,size=48,color=WHITE,weight='medium',opacity=1,center=False,scale=1):
 a=letters(s,size,color,weight);paste(im,a,x if center else x+a.width*scale/2,y+a.height*scale/2,scale,opacity)

def masktext(im,s,x,y,size,t,color=WHITE,delay=0,duration=.65):
 a=letters(s,size,color);p=ease((t-delay)/duration)
 if p==0:return
 # Text translates behind a fixed precise mask; blur is confined to moving glyphs.
 shift=round((1-p)*(a.height+12));b=Image.new('RGBA',(a.width,a.height+4));b.paste(a,(0,shift),a)
 if p<.8:b=b.filter(ImageFilter.GaussianBlur((1-p)*1.8))
 im.paste(b,(round(x),round(y)),b)

def rounded(a,r=10):
 a=a.copy().convert('RGBA');m=Image.new('L',a.size);ImageDraw.Draw(m).rounded_rectangle((0,0,a.width-1,a.height-1),r,fill=255);a.putalpha(m);return a

def load(p):return Image.open(REPO/'public'/p).convert('RGBA')
def crop(a,box,w=None,r=8):
 a=a.crop(box)
 if w:a=a.resize((w,round(w*a.height/a.width)),Image.Resampling.LANCZOS)
 return rounded(a,r)

def box(im,rect,t=1,color=LINE,r=12,width=2):
 # Perimeter trace with a rounded rectangle at completion.
 x,y,x2,y2=rect;p=clamp(t);d=ImageDraw.Draw(im)
 if p>.995:d.rounded_rectangle(rect,r,outline=color,width=width);return
 pts=[(x+r,y),(x2-r,y),(x2,y+r),(x2,y2-r),(x2-r,y2),(x+r,y2),(x,y2-r),(x,y+r),(x+r,y)]
 lengths=[math.dist(a,b) for a,b in zip(pts,pts[1:])];remaining=sum(lengths)*p
 for a,b,length in zip(pts,pts[1:],lengths):
  if remaining<=0:break
  q=min(1,remaining/length);d.line([a,(lerp(a[0],b[0],q),lerp(a[1],b[1],q))],fill=color,width=width);remaining-=length

def icon(kind,size=64,color=WHITE):
 a=Image.new('RGBA',(size,size));d=ImageDraw.Draw(a);k=size/64;lw=max(1,round(size/28))
 def line(points):d.line([(x*k,y*k) for x,y in points],fill=color,width=lw,joint='curve')
 if kind=='arrow':line([(14,49),(49,14)]);line([(16,14),(49,14),(49,47)])
 if kind=='code':line([(23,15),(7,32),(23,49)]);line([(41,15),(57,32),(41,49)]);line([(37,9),(27,55)])
 if kind=='check':line([(12,32),(27,47),(53,18)])
 if kind=='flow':
  for x,y in [(4,23),(24,4),(44,23)]:d.rounded_rectangle((x*k,y*k,(x+16)*k,(y+16)*k),3*k,outline=color,width=lw)
  line([(12,23),(12,12),(24,12)]);line([(40,12),(52,12),(52,23)])
 if kind=='shield':line([(32,6),(53,15),(51,35),(44,48),(32,57),(20,48),(13,35),(11,15),(32,6)]);line([(22,31),(30,39),(43,24)])
 return a

RENT=load('project/rent-n-roll.jpg');LISTING=load('project/rent-n-roll-listing.jpg');PRICE=load('project/pricecraft-results.png');HEALTH=load('project/health-safety-check.png');PORTRAIT=load('hero-dither.png')
# Exact screenshot regions: navigation, category cards, booking, calculator metrics.
RNAV=crop(RENT,(0,0,1280,75),1400,6)
RTILES=[crop(RENT,(x,207,x+292,514),320,8) for x in [30,333,636,939]]
RPHOTO=crop(LISTING,(32,240,672,680),645,8)
RBOOK=crop(LISTING,(736,240,1248,714),520,8)
PHERO=crop(PRICE,(400,171,1296,366),960,10)
PMETRICS=[crop(PRICE,(400,y,1296,y+58),960,6) for y in [389,457]]
PCOST=crop(PRICE,(400,570,1296,810),960,10)
PLOGO=crop(PRICE,(8,7,228,51),250,0)
HHEAD=crop(HEALTH,(82,86,1355,233),1050,0)
HBODY=crop(HEALTH,(82,254,1355,750),1050,0)
HLOGO=Image.open(ROOT.parent/'assets/health-logo.png').convert('RGBA')
@lru_cache(None)
def resized(aid,w):
 return {'portrait':PORTRAIT,'rent':RENT,'listing':LISTING,'price':PRICE,'health':HEALTH}[aid].resize((w,round(w*{'portrait':PORTRAIT,'rent':RENT,'listing':LISTING,'price':PRICE,'health':HEALTH}[aid].height/{'portrait':PORTRAIT,'rent':RENT,'listing':LISTING,'price':PRICE,'health':HEALTH}[aid].width)),Image.Resampling.LANCZOS)

def card(im,a,x,y,w,angle=0,opacity=1,blur=0):
 paste(im,a,x,y,w/a.width,opacity,angle,blur)

def chrome(t,index,light=False):
 bg=WHITE if light else BLACK;fg=BLACK if light else WHITE;mut=(110,110,110) if light else GRAY;ln=(210,210,210) if light else LINE
 im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
 text(im,'John Lester Escarlan',112,62,23,mut,'regular')
 heading=f'{index+1:02d}   /   {LABELS[index]}'
 text(im,heading,1808-letters(heading,17,mut,'regular').width,67,17,mut,'regular')
 d.line((112,117,1808,117),fill=ln,width=1)
 d.line((112,985,1808,985),fill=ln,width=1)
 # Segmented bar quietly marks narrative; no decorative registration marks.
 for i in range(7):
  xx=112+i*45;d.line((xx,1013,xx+30,1013),fill=fg if i<=index else ln,width=2)
 text(im,'Full-Stack Software Engineer',1210,1001,20,mut,'regular')
 return im

def tag(im,s,x,y,t=1,light=False):
 fg=BLACK if light else WHITE;ln=(185,185,185) if light else (91,91,91)
 a=letters(s,20,fg,'regular');ww=a.width+34;hh=42
 if t>0:
  box(im,(x,y,x+ww,y+hh),ease(t),ln,8,1);text(im,s,x+17,y+10,20,fg,'regular',opacity=ease(t))

def intro(t,full):
 im=chrome(full,0)
 # Three words enter in quick musical succession, then hold as one statement.
 words=[('Hi,',112,254,206,0),('I’m',112,489,206,.25),('John.',559,489,206,.50)]
 outro=ease((t-3.5)/.5)
 for s,x,y,sz,delay in words:
  if outro==0:masktext(im,s,x,y,sz,t,delay=delay,duration=.65)
  else:
   a=letters(s,sz);paste(im,a,lerp(x+a.width/2,220 if s=='Hi,' else 580,outro),lerp(y+a.height/2,430,outro),lerp(1,.36,outro),1-outro,blur=outro*2)
 # Outline frame anticipates the portrait composition and becomes its crop.
 p=ease((t-1)/.8);b=(lerp(1480,1130,p),lerp(345,228,p),lerp(1544,1760,p),lerp(409,858,p))
 if t<3.5:
  box(im,b,ease((t-.95)/.85),(86,86,86),14,2)
  paste(im,icon('arrow',68),1450,543,1,ease((t-1.55)/.5))
 else:
  box(im,(1130,228,1760,858),1,(150,150,150),14,2)
 text(im,'Ideas become useful products.',119,792,30,GRAY,'regular',opacity=ease((t-1.4)/.6)*(1-outro))
 return im

def identity(t,full):
 im=chrome(full,1);d=ImageDraw.Draw(im)
 # Actual dithered texture kept on its native light ground; staggered masks resolve.
 portrait=resized('portrait',630);portrait=rounded(portrait,12)
 # Render into a 630 square frame without stretching source.
 py=543;ph=portrait.height
 for i in range(10):
  y0=round(i*ph/10);y1=round((i+1)*ph/10);a=portrait.crop((0,y0,portrait.width,y1));p=spring((t-i*.035)*1.65)
  paste(im,a,1445+(1-p)*(85 if i%2 else -85),py-ph/2+y0+a.height/2,1,ease((t-i*.035)/.35),blur=abs(1-p)*2)
 box(im,(1130,py-ph/2,1760,py+ph/2),ease(t/.5),(114,114,114),12,1)
 masktext(im,'John Lester',112,282,89,t,delay=.05)
 masktext(im,'Escarlan',112,393,112,t,delay=.20)
 masktext(im,'Full-Stack',119,566,44,t,delay=.5)
 masktext(im,'Software Engineer',119,626,44,t,delay=.6)
 text(im,'Thoughtful software. Practical impact.',119,758,28,GRAY,'regular',opacity=ease((t-.95)/.6))
 # Two discreet stack chips mirror the website vocabulary.
 tag(im,'TypeScript',119,849,t-1.25);tag(im,'React',290,849,t-1.37);tag(im,'Node.js',400,849,t-1.49)
 return im

def project_header(im,title,status,index,t,light=False):
 fg=BLACK if light else WHITE
 masktext(im,title,112,159,65,t,fg,duration=.45)
 tag(im,status,1530 if len(status)<15 else 1420,169,t-.15,light)

# Component rectangles partition each source image faithfully.
def assemble(im,src,x,y,w,t,delay=0):
 scale=w/src.width;h=src.height*scale
 boxes=[(0,0,src.width,72),(0,72,src.width,190),(0,190,src.width//2,src.height),(src.width//2,190,src.width,src.height)]
 for i,b in enumerate(boxes):
  a=src.crop(b);p=spring((t-delay-i*.085)*2);cx=x+(b[0]+b[2]-src.width)/2*scale;cy=y+(b[1]+b[3]-src.height)/2*scale
  paste(im,a,cx+(1-p)*(-160 if i%2 else 160),cy+(1-p)*140,scale,ease((t-delay-i*.085)/.32),blur=abs(1-p)*2)
 box(im,(x-w/2,y-h/2,x+w/2,y+h/2),ease((t-delay)/.6),(90,90,90),8,1)

def rent(t,full):
 im=chrome(full,2);project_header(im,'Rent N Roll','Pre-launch',2,t)
 if t<1.75:
  assemble(im,RENT,960,597,1350,t)
  text(im,'Camera rentals, from discovery to return.',112,920,27,GRAY,'regular',opacity=ease((t-.35)/.4))
 else:
  q=ease((t-1.75)/.65)
  card(im,RENT,960,597,1350,0,1-q)
  # Exact camera cards peel out of the source coordinates into an editorial row.
  for i,a in enumerate(RTILES):
   p=spring((t-1.75-i*.065)*1.8);x=lerp(470.625+i*319.57,280+i*305,q);yy=lerp(597.53,560,q)+(1-p)*65
   card(im,a,x,yy,lerp(307.97,270,q),lerp(0,(i-1.5)*.4,q),blur=abs(1-p)*1.5)
  # Booking panel retains sample price, location, notice and calendar pixels.
  p=spring((t-1.92)*1.6);card(im,RBOOK,1570,577+(1-p)*380,385,0,ease((t-1.9)/.4))
  text(im,'One booking.',112,755,49,WHITE,opacity=q)
  text(im,'Every step connected.',112,823,49,WHITE,opacity=q)
  text(im,'Listings • verification • payments • handoff • return',112,915,24,GRAY,'regular',opacity=ease((t-2.35)/.45))
  box(im,(1334,345,1790,809),ease((t-2.05)/.7),(75,75,75),10,1)
 return im

def price(t,full):
 im=chrome(full,3,True);project_header(im,'PriceCraft','Live PWA',3,t,True)
 if t<1.55:
  assemble(im,PRICE,960,600,1280,t)
 else:
  q=ease((t-1.55)/.7)
  card(im,PRICE,960,600,1280,0,1-q)
  masktext(im,'From costs',112,341,76,t-1.55,BLACK)
  masktext(im,'to clarity.',112,440,76,t-1.70,BLACK)
  text(im,'Recipe pricing.',119,598,30,(105,105,105),'regular',opacity=q)
  text(im,'Offline-capable workflows.',119,647,30,(105,105,105),'regular',opacity=q)
  card(im,PLOGO,242,788,245,0,q)
  # Real UI layers, staggered into a legible calculator result stack.
  parts=[(PHERO,410,478.67,0),(PMETRICS[0],567,611.56,.07),(PMETRICS[1],642,672,.14),(PCOST,798,853.33,.21)]
  for a,y,source_y,delay in parts:
   p=clamp(spring((t-1.55-delay)*1.65));card(im,a,lerp(1073.78,1270,p),lerp(source_y,y,p),lerp(796.44,970,p),0,1,blur=abs(1-p)*.7)
  box(im,(755,282,1785,941),ease((t-1.8)/.8),(184,184,184),12,1)
 return im

def health(t,full):
 im=chrome(full,4);project_header(im,'HEALTH','Hackathon project',4,t)
 masktext(im,'Safety first.',112,349,83,t,delay=.12)
 text(im,'Deterministic checks before',119,510,29,GRAY,'regular',opacity=ease((t-.5)/.5))
 text(im,'assisted triage.',119,555,29,GRAY,'regular',opacity=ease((t-.62)/.5))
 text(im,'Supported records stay offline.',119,672,28,WHITE,'regular',opacity=ease((t-.85)/.5))
 # The source is a safety modal, and is presented as that modal, not an invented phone.
 xx=1285;yy=596;ww=925
 # Header and explanatory body arrive independently, then join the native warning card.
 p=spring(t*1.65);head=HHEAD;body=HBODY
 frame=Image.new('RGBA',(1020,530),(255,255,255,255));frame=rounded(frame,14)
 paste(im,frame,xx,yy,ww/frame.width,ease(t/.4))
 card(im,head,xx,427+(1-p)*-180,ww*.91,0,ease(t/.4),blur=abs(1-p)*1.2)
 q=spring((t-.25)*1.6);card(im,body,xx,650+(1-q)*220,ww*.91,0,ease((t-.2)/.45),blur=abs(1-q)*1.3)
 box(im,(xx-ww/2-18,yy-256,xx+ww/2+18,yy+256),ease((t-.5)/.75),(92,92,92),14,1)
 paste(im,HLOGO,1690,260,.10,ease((t-.75)/.5))
 tag(im,'Project & Technical Lead',119,825,t-1.1)
 return im

def capabilities(t,full):
 im=chrome(full,5);d=ImageDraw.Draw(im)
 # Each short sentence receives a hold, then translates through a shared mask.
 phases=[(0,1.5,'Build useful','products.','code'),(1.5,3,'Solve production','problems.','shield'),(3,5,'Simplify repetitive','workflows.','flow')]
 for st,en,a,b,kind in phases:
  if st<=t<en:
   u=t-st
   masktext(im,a,112,329,90,u)
   masktext(im,b,112,445,112,u,delay=.10)
   p=spring(u*1.6)
   box(im,(1400,345,1740,685),ease(u/.7),(95,95,95),16,2)
   paste(im,icon(kind,172),1570+(1-p)*50,515,lerp(.85,1,p),ease(u/.45))
   if kind=='flow':
    # A minimal capability diagram; only documented actions, no invented product UI.
    labels=['Capture','Review','Automate']
    for i,lab in enumerate(labels):
     q=ease((u-.45-i*.15)/.6);x=119+i*354
     box(im,(x,738,x+310,823),q,(75,75,75),10,1);text(im,lab,x+29,764,28,WHITE,'regular',opacity=q)
     if i<2:d.line((x+318,780,x+345,780),fill=GRAY,width=1)
   else:text(im,'Full-stack features' if kind=='code' else 'Thoughtful fixes. Reliable delivery.',119,713,31,GRAY,'regular',opacity=ease((u-.4)/.5))
   # Soft secondary line follows the chapter's principle.
   d.line((119,906,119+1550*ease((u-.15)/1),906),fill=(86,86,86),width=1)
 return im

def endcard(t,full):
 im=Image.new('RGB',(W,H),BLACK);d=ImageDraw.Draw(im)
 # The whole end card is settled by 26.75s and held to the last frame.
 p=ease((t+.15)/.65)
 text(im,'John Lester Escarlan',960,288+(1-p)*18,47,WHITE,'medium',opacity=p,center=True)
 text(im,'Full-Stack Software Engineer',960,358+(1-p)*14,28,GRAY,'regular',opacity=p,center=True)
 url='johnlesterescarlan.pro';url_x=(W-letters(url,99).width)/2
 masktext(im,url,url_x,480,99,t,duration=.65)
 d.line((252,620,1668,620),fill=LINE,width=1)
 q=ease((t-.2)/.45);bx=741;by=703
 box(im,(bx,by,bx+438,by+82),q,(204,204,204),11,2)
 text(im,'Discuss a project.',bx+33,by+26,28,WHITE,'regular',opacity=q)
 paste(im,icon('arrow',36),bx+385,by+42,1,q)
 text(im,'Let’s build something useful.',960,915,24,GRAY,'regular',opacity=p,center=True)
 return im

SCENES=[intro,identity,rent,price,health,capabilities,endcard]
def raw(t):
 i=max(0,min(6,next((j-1 for j,v in enumerate(STARTS) if v>t),6)));u=t-STARTS[i]
 return SCENES[i](u,t)

def frame(t):
 # Continuous paper/ink shutter across chapters, with thin carried edge.
 i=next((j for j in range(7) if STARTS[j]<=t<STARTS[j+1]),6)
 boundary=STARTS[i+1]
 im=SCENES[i](t-STARTS[i],t)
 if i<6 and boundary-t<.28:
  q=smooth((.28-(boundary-t))/.28)
  nxt=SCENES[i+1](0,boundary)
  # Revealing the next scene through an animated rectangular aperture.
  if i in [2,3]:
   edge=round(W*q);im.paste(nxt.crop((0,0,edge,H)),(0,0));ImageDraw.Draw(im).line((edge,0,edge,H),fill=WHITE if i==3 else BLACK,width=3)
  else:
   edge=round(H*q);im.paste(nxt.crop((0,0,W,edge)),(0,0));ImageDraw.Draw(im).line((0,edge,W,edge),fill=(145,145,145),width=2)
 return im

def preview():
 times=[.9,2.5,5.2,7.1,9.1,10.8,13.45,15.3,18.25,20.3,21.8,23.3,25.1,26.9,29.8]
 sheet=Image.new('RGB',(1440,5*298),(24,24,24));d=ImageDraw.Draw(sheet)
 for i,t in enumerate(times):
  a=frame(t);a.save(OUT/f'frame-{t:05.2f}.jpg',quality=96);a.thumbnail((480,270));x=(i%3)*480;y=(i//3)*298;sheet.paste(a,(x,y));d.text((x+14,y+276),f'{t:05.2f}s',fill=WHITE)
 sheet.save(OUT/'storyboard.jpg',quality=96);frame(28).save(OUT/'poster.jpg',quality=97)
 print('Preview ready',flush=True)

def render():
 ff=imageio_ffmpeg.get_ffmpeg_exe();p=subprocess.Popen([ff,'-y','-hide_banner','-loglevel','warning','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','60','-i','-','-an','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'picture.mp4')],stdin=subprocess.PIPE)
 st=time.time()
 try:
  for f in range(1800):
   p.stdin.write(frame(f/60).tobytes())
   if f%120==0:print(f'{f}/1800 frames; {time.time()-st:.1f}s',flush=True)
 finally:p.stdin.close()
 if p.wait():raise RuntimeError('Video encoding failed')
 print('Render complete',flush=True)

def mux():
 ff=imageio_ffmpeg.get_ffmpeg_exe();dest=OUT/'John-Lester-Escarlan-Portfolio-Launch-1080p60.mp4'
 subprocess.run([ff,'-y','-hide_banner','-loglevel','warning','-i',str(OUT/'picture.mp4'),'-i',str(OUT/'original-score.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000','-af','loudnorm=I=-15:TP=-1.5:LRA=8','-t','30','-movflags','+faststart','-metadata','title=John Lester Escarlan — Portfolio Launch','-metadata','artist=John Lester Escarlan','-metadata','comment=Original score. Actual portfolio assets. Poppins typography. Monochrome editorial motion design.',str(dest)],check=True)
 print(dest,flush=True)

if __name__=='__main__':
 OUT.mkdir(exist_ok=True);p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');p.add_argument('--render',action='store_true');p.add_argument('--mux',action='store_true');args=p.parse_args()
 if args.preview:preview()
 if args.render:render()
 if args.mux:mux()
