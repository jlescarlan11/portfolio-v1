"""Frame-accurate 30s portfolio film. Offline compositor; no browser automation.
1920x1080 / 60fps / 128 BPM. Original project assets split into animated layers.
"""
from pathlib import Path
from functools import lru_cache
import math, argparse, subprocess, json, time
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parent; REPO=ROOT.parent; OUT=ROOT/'output'; AS=ROOT/'assets'
W,H=1920,1080; FPS=60; BEAT=60/128; BAR=4*BEAT; SCENE=2*BAR
INK=(10,13,20); WHITE=(242,241,234); BLUE=(80,120,255); CYAN=(127,230,244); MUTED=(138,151,177); ORANGE=(255,133,74)
PI=math.pi

def clamp(v,a=0,b=1):return min(max(v,a),b)
def ease(v):v=clamp(v);return 1-(1-v)**4
def smooth(v):v=clamp(v);return v*v*(3-2*v)
def spring(t):return 1-math.exp(-8*max(t,0))*math.cos(13*max(t,0)) if t>0 else 0
def mix(a,b,u):return a+(b-a)*u
@lru_cache(None)
def font(s,weight='display'):return ImageFont.truetype(str(AS/({'display':'Display.ttf','regular':'Regular.ttf','medium':'Medium.ttf'}[weight])),s)
@lru_cache(maxsize=1200)
def txt(s,size,color=WHITE,weight='display'):
 f=font(size,weight);b=f.getbbox(s);im=Image.new('RGBA',(max(1,b[2]-b[0]+6),max(1,b[3]-b[1]+6)))
 ImageDraw.Draw(im).text((3-b[0],3-b[1]),s,font=f,fill=color);return im

def place(im,asset,x,y,scale=1,opacity=1,angle=0):
 if scale<=.01 or opacity<=0:return
 if scale!=1:asset=asset.resize((max(1,int(asset.width*scale)),max(1,int(asset.height*scale))),Image.Resampling.BICUBIC)
 if angle:asset=asset.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
 if opacity<.995:
  asset=asset.copy();asset.putalpha(asset.getchannel('A').point(lambda a:int(a*clamp(opacity))))
 im.paste(asset,(int(x-asset.width/2),int(y-asset.height/2)),asset)

def text(im,s,x,y,size=70,color=WHITE,weight='display',scale=1,opacity=1,angle=0,center=False):
 a=txt(s,size,color,weight);place(im,a,x if center else x+a.width*scale/2,y+a.height*scale/2,scale,opacity,angle)

def reveal(im,s,x,y,size,u,color=WHITE,weight='display'):
 a=txt(s,size,color,weight);p=ease(u);n=int(a.height*p)
 if n>0:im.paste(a.crop((0,a.height-n,a.width,a.height)),(int(x),int(y+a.height-n)),a.crop((0,a.height-n,a.width,a.height)))

def rr(size,fill=INK,r=28,border=None):
 im=Image.new('RGBA',size);d=ImageDraw.Draw(im);d.rounded_rectangle((0,0,size[0]-1,size[1]-1),r,fill=fill,outline=border,width=2);return im

def load(name):return Image.open(REPO/'public'/name).convert('RGBA')
def rounded_crop(im,box,w,r=24):
 a=im.crop(box);a=a.resize((w,int(w*a.height/a.width)),Image.Resampling.LANCZOS)
 mask=Image.new('L',a.size);ImageDraw.Draw(mask).rounded_rectangle((0,0,a.width-1,a.height-1),r,fill=255);a.putalpha(mask);return a

# Actual product layers, not invented interface screens.
rent=load('project/rent-n-roll.jpg'); listing=load('project/rent-n-roll-listing.jpg'); price=load('project/pricecraft-results.png'); health=load('project/health-safety-check.png')
CAMERAS=[rounded_crop(rent,(x,207,x+292,514),390,22) for x in [30,333,636,939]]
RENTLOGO=rounded_crop(rent,(26,18,88,56),180,0)
GEAR=rounded_crop(listing,(30,248,646,612),620,20)
BOOK=rounded_crop(listing,(710,247,1218,680),480,20)
PRICEHERO=rounded_crop(price,(400,171,1296,366),920,24)
PRICEROWS=[rounded_crop(price,(400,y,1296,y+60),760,12) for y in [385,452]]
COST=rounded_crop(price,(400,570,1296,806),800,20)
PRICELOGO=rounded_crop(price,(13,8,227,53),350,0)
SAFETY=rounded_crop(health,(85,95,1355,758),650,30)
SAFETYTITLE=rounded_crop(health,(315,100,1115,212),510,0)
SAFETYBODY=rounded_crop(health,(155,280,1290,720),535,0)
PACU=load('project/pacu-logo.png');PACU=PACU.crop(PACU.getbbox());PACU.thumbnail((1000,650),Image.Resampling.LANCZOS)
# The white logo canvas is keyed for free-floating logo animation.
a=np.array(PACU);a[:,:,3]=(a[:,:,3].astype(float)*np.minimum(1,(255-np.min(a[:,:,:3],axis=2).astype(float))/180)).astype(np.uint8);PACU=Image.fromarray(a)
PORTRAIT=load('hero-dither.png'); p=np.array(PORTRAIT); p[:,:,3]=np.minimum(255,(255-p[:,:,:3].min(axis=2))*5).astype(np.uint8);PORTRAIT=Image.fromarray(p)
LOGOHEALTH=Image.open(AS/'health-logo.png').convert('RGBA');LOGOPRICE=Image.open(AS/'pricecraft-logo.png').convert('RGBA')
# Isolated graphical symbols adapted from each product's actual language.
def icon(kind,color=BLUE,size=160):
 im=Image.new('RGBA',(size,size));d=ImageDraw.Draw(im);s=size/160
 def L(pts,width=5):d.line([(int(x*s),int(y*s)) for x,y in pts],fill=color,width=int(width*s),joint='curve')
 if kind=='code':L([(52,45),(17,80),(52,115)]);L([(108,45),(143,80),(108,115)]);L([(92,32),(66,128)])
 if kind=='layers':
  for y in [40,65,90]:L([(20,y+17),(80,y-10),(140,y+17),(80,y+43),(20,y+17)],4)
 if kind=='database':
  d.ellipse((27*s,27*s,133*s,65*s),outline=color,width=int(5*s));L([(27,46),(27,113)]);L([(133,46),(133,113)])
  d.arc((27*s,73*s,133*s,116*s),0,180,fill=color,width=int(5*s));d.arc((27*s,91*s,133*s,136*s),0,180,fill=color,width=int(5*s))
 if kind=='shield':L([(80,18),(133,39),(129,86),(108,122),(80,144),(51,122),(31,86),(27,39),(80,18)]);L([(50,79),(72,101),(113,56)],7)
 if kind=='arrow':L([(28,120),(126,27)],8);L([(45,27),(126,27),(126,108)],8)
 if kind=='check':L([(36,79),(67,111),(127,49)],8)
 if kind=='bolt':L([(90,12),(35,92),(77,92),(66,149),(128,63),(83,63),(90,12)],5)
 if kind=='cross':d.rounded_rectangle((62*s,22*s,98*s,138*s),5*s,fill=color);d.rounded_rectangle((22*s,62*s,138*s,98*s),5*s,fill=color)
 return im
ICONS={k:icon(k) for k in ['code','layers','database','shield','arrow','check','bolt']}
# Textured static environment. Moving highlights remain independent of the film grain.
y,x=np.mgrid[0:H,0:W];rad=np.exp(-(((x-1400)/900)**2+((y-400)/620)**2)); bg=np.zeros((H,W,3),np.float32);bg[:]=INK;bg+=rad[:,:,None]*np.array([8,14,27]);
rng=np.random.default_rng(42);noise=rng.normal(0,.8,(H,W,1));BG=Image.fromarray(np.clip(bg+noise,0,255).astype(np.uint8))
LIGHTBG=Image.new('RGB',(W,H),(231,234,229))
@lru_cache(None)
def glow(color,r=400):
 sz=r*2;yy,xx=np.mgrid[0:sz,0:sz];al=np.exp(-((xx-r)**2+(yy-r)**2)/(r*.42)**2)*70
 im=np.zeros((sz,sz,4),np.uint8);im[:,:,:3]=color;im[:,:,3]=al.astype(np.uint8);return Image.fromarray(im)

# Small-region homography yields real perspective on every product component.
def card(im,a,cx,cy,w,tilt=0,rot=0,opacity=1,shadow=True):
 if w<2 or opacity<=0:return
 h=w*a.height/a.width
 base=np.array([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],np.float32)
 z=base[:,0]*math.sin(tilt);base[:,0]*=math.cos(tilt);persp=1/(1+z/1500);base*=persp[:,None]
 rotm=np.array([[math.cos(rot),-math.sin(rot)],[math.sin(rot),math.cos(rot)]],np.float32);pts=base@rotm.T
 mn=pts.min(axis=0)-4;mx=pts.max(axis=0)+4;ww,hh=np.ceil(mx-mn).astype(int)
 if ww>3600 or hh>2600:return
 dst=pts-mn;src=np.array([[0,0],[a.width,0],[a.width,a.height],[0,a.height]],np.float32)
 mat=cv2.getPerspectiveTransform(src,dst.astype(np.float32));ar=cv2.warpPerspective(np.asarray(a),mat,(int(ww),int(hh)),flags=cv2.INTER_LINEAR)
 if opacity<1:ar[:,:,3]=(ar[:,:,3]*clamp(opacity)).astype(np.uint8)
 layer=Image.fromarray(ar);px=int(cx+mn[0]);py=int(cy+mn[1])
 if shadow:
  sh=Image.new('RGBA',(int(ww)+60,int(hh)+60));mask=Image.fromarray(ar[:,:,3]).filter(ImageFilter.GaussianBlur(14));sh.paste((0,0,0,90),(30,30,int(ww)+30,int(hh)+30),mask);im.paste(sh,(px-30,py-10),sh)
 im.paste(layer,(px,py),layer)

def ring(im,cx,cy,r,t,color=BLUE,flat=.62):
 d=ImageDraw.Draw(im);pts=[]
 for i in range(120):
  a=i/119*2*PI;px=r*math.cos(a);py=r*math.sin(a)*flat
  pts.append((cx+px*math.cos(t)-py*math.sin(t),cy+px*math.sin(t)+py*math.cos(t)))
 d.line(pts,fill=color,width=2)
 for k in range(3):
  a=t*1.4+k*PI*2/3;px=r*math.cos(a);py=r*math.sin(a)*flat
  q=(cx+px*math.cos(t)-py*math.sin(t),cy+px*math.sin(t)+py*math.cos(t));d.ellipse((q[0]-6,q[1]-6,q[0]+6,q[1]+6),fill=color)

def framebase(t,index,label,light=False):
 im=(LIGHTBG if light else BG).copy();d=ImageDraw.Draw(im);fg=INK if light else MUTED
 # Precision registration marks and minimal progress track.
 for xx in [80,W-80]:
  for yy in [135,H-112]:d.line((xx-9,yy,xx+9,yy),fill=fg,width=1);d.line((xx,yy-9,xx,yy+9),fill=fg,width=1)
 text(im,'JOHN LESTER ESCARLAN',100,52,21,fg,'medium')
 text(im,f'{index+1:02d} / 08     {label}',1330,52,19,fg,'regular')
 d.line((100,1020,1820,1020),fill=(57,65,78) if not light else (184,194,199),width=2)
 d.line((100,1020,100+1720*t/30,1020),fill=BLUE,width=3)
 text(im,'FULL-STACK SOFTWARE ENGINEER',100,1040,14,fg,'medium');text(im,'johnlesterescarlan.pro',1530,1040,14,fg,'regular')
 return im

def splittext(im,s,x,y,size,u,color=WHITE):
 cursor=x
 for i,ch in enumerate(s):
  a=txt(ch,size,color);p=spring((u-i*.026)*1.45)
  place(im,a,cursor+a.width/2,y+a.height/2+(1-p)*150,1,clamp((u-i*.026)*5),angle=(1-p)*8)
  cursor+=font(size).getlength(ch)

def scene0(t,full):
 im=framebase(full,0,'INTRODUCTION');d=ImageDraw.Draw(im);p=ease(t/.85)
 place(im,glow(BLUE,650),960,480,1,.7)
 # Radiating orbital architecture resolves into the editorial title.
 for k in range(5):ring(im,960,510,(145+k*73)*(1+.12*math.exp(-t*2)),t*.22+k*.6,tuple(int(v*(.3+k*.12)) for v in BLUE),flat=.64)
 if t<1.55:
  sc=1+.05*math.sin(t*2*PI/BEAT)*math.exp(-t)
  text(im,'BUILD',960,367,178,WHITE,center=True,scale=sc,opacity=p)
  text(im,'WITH INTENT.',960,550,92,CYAN,center=True,opacity=ease((t-.22)/.65))
  text(im,'IDEAS → INTERFACES → IMPACT',960,750,24,MUTED,'medium',center=True,opacity=ease((t-.65)/.6))
 else:
  q=t-1.55
  reveal(im,'Hi, I’m John.',190,310,142,q/.55)
  reveal(im,'I build what’s next.',190,480,98,(q-.23)/.55,CYAN)
  text(im,'ENGINEERING × DESIGN × AUTOMATION',196,650,27,MUTED,'medium',opacity=ease((q-.45)/.6))
  place(im,ICONS['arrow'],1540,530,1.5+.1*math.sin(t*3),ease(q/.6),angle=-q*18)
 return im

def scene1(t,full):
 im=framebase(full,1,'THE ENGINEER');p=spring(t*1.5)
 place(im,glow(BLUE,600),1450,600,1,.75)
 for k in range(3):ring(im,1430,520,290+k*70,t*.17+k*.5,(41+20*k,63+27*k,110+30*k),flat=.94)
 # Portrait arrives as independently delayed horizontal slices.
 portrait=PORTRAIT.resize((850,850),Image.Resampling.LANCZOS)
 for k in range(12):
  sl=portrait.crop((0,k*70,850,min(850,(k+1)*70)));q=ease((t-k*.045)/.65)
  place(im,sl,1410+(1-q)*(320 if k%2 else -320),200+k*70+sl.height/2,1,q)
 splittext(im,'JOHN',140,245,171,t-.05)
 splittext(im,'LESTER',140,420,171,t-.17)
 splittext(im,'ESCARLAN',140,595,128,t-.29,CYAN)
 reveal(im,'Full-Stack Software Engineer',149,792,37,(t-.55)/.5,WHITE,'medium')
 for i,s in enumerate(['PRODUCT FEATURES','PRODUCTION FIXES','TESTED AUTOMATION']):
  q=ease((t-.9-i*.13)/.5);text(im,s,150+i*257,898+(1-q)*55,18,MUTED,'medium',opacity=q)
 # Light moving scan line catches the portrait texture.
 if t<1.9:ImageDraw.Draw(im).line((1020,250+t*350,1740,250+t*350),fill=CYAN,width=2)
 return im

def scene2(t,full):
 im=framebase(full,2,'RENT N ROLL');d=ImageDraw.Draw(im)
 reveal(im,'Rent N Roll',120,175,110,t/.5)
 text(im,'CAMERA RENTALS, FROM DISCOVERY TO RETURN.',128,308,24,MUTED,'medium',opacity=ease((t-.25)/.5))
 place(im,RENTLOGO,1680,230,.9,ease(t/.6))
 # Actual category tiles arrive individually with inertial overshoot and depth.
 for k,a in enumerate(CAMERAS):
  p=spring((t-k*.115)*1.8);x=315+k*425; yy=570+(1-p)*660
  tilt=(1-p)*.8+.06*math.sin(t*1.3+k);rot=(1-p)*(-.24 if k%2 else .24)
  w=350+10*math.sin(t*PI*2/BEAT)*math.exp(-t*1.4)
  if t>2.1:
   q=ease((t-2.1)/.72);x=mix(x,[-670,-420,2260,2480][k],q);yy-=q*170;rot+=q*(k-1.5)*.15
  card(im,a,x,yy,w,tilt,rot,clamp(t*4-k*.25))
  if t<2.35:text(im,['DSLR','MIRRORLESS','CAMCORDER','ACTION CAM'][k],x,790+(1-p)*300,22,WHITE,'medium',center=True,opacity=clamp(t*4-k*.25))
 if t>2.1:
  q=spring((t-2.1)*1.6)
  card(im,GEAR,730,615+(1-q)*650,630, .12*math.sin(t),-.045,ease((t-2.1)/.3))
  card(im,BOOK,1390,607+(1-q)*650,510,-.13,.045,ease((t-2.25)/.3))
  text(im,'ONE BOOKING. EVERY STEP.',128,905,35,CYAN,opacity=ease((t-2.45)/.45))
 else:
  liney=908;steps=['DISCOVER','VERIFY','BOOK','HANDOFF','RETURN']
  for k,s in enumerate(steps):
   q=ease((t-.75-k*.12)/.4);x=156+k*350
   d.ellipse((x-8,liney-8,x+8,liney+8),fill=BLUE if q>.9 else (46,57,80))
   if k<4:d.line((x+15,liney,x+320*q,liney),fill=BLUE,width=2)
   text(im,s,x+25,liney-12,20,MUTED,'medium',opacity=q)
 return im

def scene3(t,full):
 im=framebase(full,3,'PRICECRAFT',True);d=ImageDraw.Draw(im)
 reveal(im,'PriceCraft',120,160,112,t/.45,INK)
 text(im,'COSTS INTO CLARITY.',128,297,28,(91,107,121),'medium',opacity=ease((t-.2)/.4))
 card(im,PRICELOGO,1575,224,340,-.05,math.sin(t)*.03,ease(t/.5))
 p=spring(t*1.6)
 card(im,PRICEHERO,1120,515+(1-p)*640,1030,-.13+.09*math.sin(t*.8),-.025,ease(t/.5))
 # Independent metric strips stagger into the interface stack.
 for k,a in enumerate(PRICEROWS):
  q=spring((t-.35-k*.14)*1.7);card(im,a,1130,740+k*100+(1-q)*470,990,-.07+k*.05,.015*(k*2-1),ease((t-.3-k*.14)/.35))
 # Radial cost breakdown is reconstructed from the actual displayed batch costs.
 cx,cy=330,635;r=156;values=[433/633,150/633,50/633];colors=[BLUE,(61,177,179),ORANGE];a0=-90
 for k,(v,c) in enumerate(zip(values,colors)):
  end=a0+v*360*ease((t-.5-k*.14)/1.0)
  d.arc((cx-r,cy-r,cx+r,cy+r),a0,end,fill=c,width=27);a0+=v*360
 text(im,'₱633',cx,cy-36,66,INK,center=True);text(im,'BATCH COST',cx,cy+47,18,(91,107,121),'medium',center=True)
 for k,(lab,v,c) in enumerate(zip(['INGREDIENTS','LABOR','OVERHEAD'],['₱433','₱150','₱50'],colors)):
  q=ease((t-.9-k*.1)/.4);d.ellipse((139,835+k*40,149,845+k*40),fill=c);text(im,lab,168,831+k*40,17,(74,88,104),'medium',opacity=q);text(im,v,416,827+k*40,23,INK,'medium',opacity=q)
 if t>2.65:
  # A tipped detailed-cost layer flies past the camera on the last musical fill.
  q=ease((t-2.65)/.7);card(im,COST,1180,1400-q*480,1020,-.13,.025,ease((t-2.65)/.4))
 return im

def scene4(t,full):
 im=framebase(full,4,'HEALTH');d=ImageDraw.Draw(im)
 place(im,glow((49,170,155),650),1360,600,1,.8)
 reveal(im,'Built for',120,232,109,t/.5)
 reveal(im,'real life.',120,361,143,(t-.17)/.5,CYAN)
 text(im,'HEALTH  /  CIVIC HEALTH APP',130,553,25,MUTED,'medium',opacity=ease((t-.4)/.4))
 text(im,'SAFETY FIRST.',130,635,38,WHITE,'medium',opacity=ease((t-.65)/.4))
 text(im,'SUPPORTED RECORDS. OFFLINE.',130,696,28,MUTED,'regular',opacity=ease((t-.8)/.4))
 # Actual safety screen floats in a mobile-format product frame.
 p=spring(t*1.4)
 phone=rr((625,785),(21,29,37),54,(72,98,105));panel=rr((571,380),(255,255,255),23);phone.paste(panel,(27,239),panel)
 place(phone,SAFETYTITLE,312,285,1,ease((t-.45)/.5))
 place(phone,SAFETYBODY,312,455+(1-ease((t-.6)/.5))*55,1,ease((t-.6)/.5))
 dd=ImageDraw.Draw(phone);dd.rounded_rectangle((245,20,380,32),7,fill=(63,81,87))
 logo=LOGOHEALTH.copy();logo.thumbnail((275,140));phone.paste(logo,((625-logo.width)//2,63),logo)
 ImageDraw.Draw(phone).line((215,755,410,755),fill=(103,122,131),width=5)
 card(im,phone,1370,568+(1-p)*950,605,-.1+.08*math.sin(t),.032*math.sin(t*.8),ease(t/.5))
 for k in range(3):ring(im,1380,575,390+k*40,t*.13+k*.8,(30+5*k,86+17*k,94+18*k),flat=.78)
 # Safety icon and offline data layers assemble outside the phone.
 for k,(kind,pos) in enumerate([('shield',(1005,800)),('database',(1730,435)),('check',(1720,835))]):
  q=spring((t-.55-k*.2)*1.5);tile=rr((140,140),(22,43,47),26,(66,108,114));ii=icon(kind,CYAN,100);tile.paste(ii,(20,20),ii);card(im,tile,pos[0],pos[1]+(1-q)*300,130,-.2*math.sin(t+k),.1*math.sin(t+k),ease((t-.5-k*.2)/.4))
 text(im,'TOP 15 / 200+ TEAMS',130,853,51,WHITE,opacity=ease((t-1.2)/.6));text(im,'NAGA CITY MAYORAL HACKATHON',132,926,19,MUTED,'medium',opacity=ease((t-1.35)/.5))
 return im

def scene5(t,full):
 im=framebase(full,5,'CLIENT DELIVERY');d=ImageDraw.Draw(im)
 reveal(im,'Systems that',120,172,100,t/.5)
 reveal(im,'work together.',120,287,112,(t-.16)/.5)
 # Actual PACU logo, isolated from its white canvas.
 card(im,PACU,1370,590,660,-.12*math.sin(t),-.025, ease((t-.2)/.55),False)
 text(im,'PHARMACY EDUCATION PLATFORM',1070,857,23,ORANGE,'medium',opacity=ease((t-.55)/.5))
 labels=['WORDPRESS','AIRTABLE','CUSTOM FULL STACK'];centers=[(250,585),(585,585),(920,585)]
 for k,(lab,(cx,cy)) in enumerate(zip(labels,centers)):
  q=spring((t-.4-k*.14)*1.6)
  if k<2:
   end=mix(cx+80,centers[k+1][0]-80,ease((t-.8-k*.2)/.6));d.line((cx+80,cy,end,cy),fill=BLUE,width=4)
  tile=rr((160,160),(21,29,47),35,(66,87,124));ii=ICONS[['layers','database','code'][k]].resize((104,104));tile.paste(ii,(28,28),ii)
  card(im,tile,cx,cy+(1-q)*420,160,.18*math.sin(t+k),0,ease((t-.4-k*.14)/.4));text(im,lab,cx,695,20,MUTED,'medium',center=True,opacity=ease((t-.65-k*.14)/.4))
 # Workflow pulses travel between platform layers.
 for k in range(2):
  u=(t/BEAT*.5-k*.25)%1;cx=mix(330+k*335,505+k*335,u);d.ellipse((cx-7,578,cx+7,592),fill=CYAN)
 text(im,'STUDY. READ. REVIEW.',126,836,43,WHITE,opacity=ease((t-1.05)/.5))
 text(im,'Learner tools + administration + subscription access',130,900,25,MUTED,'regular',opacity=ease((t-1.3)/.55))
 return im

def scene6(t,full):
 im=framebase(full,6,'ENGINEERING IN MOTION');d=ImageDraw.Draw(im)
 # A fast musical sequence then a node-network crescendo.
 if t<1.875:
  words=['DESIGN.','BUILD.','CONNECT.','SHIP.'];i=min(3,int(t/BEAT));local=t-i*BEAT
  p=ease(local/.16);a=txt(words[i],190,WHITE);sc=1+.1*(1-p)
  place(im,a,960,497+(1-p)*150,sc,p,angle=(1-p)*-6)
  text(im,['INTERFACES WITH INTENT','FULL-STACK FEATURES','SYSTEMS + WORKFLOWS','TESTED DELIVERY'][i],960,740,26,CYAN,'medium',center=True,opacity=p)
  for k in range(12):
   ang=k*PI/6+t*.6;r=355+70*math.sin(k+t);xx=960+math.cos(ang)*r*1.7;yy=520+math.sin(ang)*r
   place(im,ICONS[['code','layers','database','bolt'][k%4]],xx,yy,.34,p*.65,angle=t*15)
 else:
  q=t-1.875
  reveal(im,'Less repetition.',120,197,113,q/.4)
  reveal(im,'More possibility.',120,326,113,(q-.14)/.4,CYAN)
  text(im,'JOB PIPELINE  /  7 N8N WORKFLOWS',130,499,25,MUTED,'medium',opacity=ease((q-.25)/.4))
  labels=['DISCOVER','GENERATE','ALERT','REVIEW','ARCHIVE','ANALYZE','RECOMMEND']
  for k,lab in enumerate(labels):
   xx=185+k*253; yy=685+(30 if k%2 else -30);p=spring((q-k*.07)*1.9)
   if k<6:d.line((xx+55,yy,xx+198,685+(30 if (k+1)%2 else -30)),fill=(57,94,178),width=3)
   tile=rr((105,105),(20,31,54),23,(70,112,220));ii=ICONS[['layers','code','bolt','check','database','layers','arrow'][k]].resize((67,67));tile.paste(ii,(19,19),ii)
   card(im,tile,xx,yy+(1-p)*320,105,.1*math.sin(t+k),0,ease((q-k*.07)/.3));text(im,lab,xx,792,16,MUTED,'medium',center=True,opacity=ease((q-.35-k*.06)/.3))
  for k in range(6):
   u=(q/BEAT+k*.25)%1;xx=185+k*253+55+143*u; yy=mix(685+(30 if k%2 else -30),685+(30 if (k+1)%2 else -30),u);d.ellipse((xx-5,yy-5,xx+5,yy+5),fill=CYAN)
  text(im,'AUTOMATE THE WORK. KEEP HUMAN JUDGMENT.',130,913,29,WHITE,'medium',opacity=ease((q-.7)/.4))
 return im

def scene7(t,full):
 im=framebase(full,7,'LET’S BUILD');d=ImageDraw.Draw(im)
 place(im,glow(BLUE,700),960,590,1,.9)
 for k in range(4):ring(im,960,485,320+k*75,t*.14+k*.65,(35+10*k,52+12*k,98+20*k),flat=.85)
 reveal(im,'Your next idea.',280,274,125,t/.6)
 reveal(im,'Let’s build it.',280,417,125,(t-.2)/.6,CYAN)
 # URL is held for more than two seconds and resolves into a real call to action.
 p=spring((t-.55)*1.5);a=rr((1370,137),(239,242,237),30);dd=ImageDraw.Draw(a)
 text(a,'johnlesterescarlan.pro',46,32,65,INK,'medium');ic=icon('arrow',INK,88);a.paste(ic,(1246,25),ic)
 card(im,a,960,716+(1-p)*300,1370,0,0,ease((t-.55)/.4))
 text(im,'JOHN LESTER ESCARLAN',960,916,25,WHITE,'medium',center=True,opacity=ease((t-.8)/.6))
 return im

SCENES=[scene0,scene1,scene2,scene3,scene4,scene5,scene6,scene7]
def frame(t):
 i=min(7,int(t/SCENE));local=t-i*SCENE;im=SCENES[i](local,t)
 # Music-aligned graphic aperture wipes, carrying momentum across the cut.
 tail=SCENE-local
 if i<7 and tail<.24:
  q=smooth((.24-tail)/.24);d=ImageDraw.Draw(im)
  # Diagonal oversized shutter: colored leading edge + ink coverage.
  xx=-600+q*3300;d.polygon([(xx-200,0),(xx+300,0),(xx+900,H),(xx+400,H)],fill=BLUE)
  d.polygon([(-1,0),(xx-200,0),(xx+400,H),(-1,H)],fill=INK)
 if i>0 and local<.18:
  q=ease(local/.18);d=ImageDraw.Draw(im);xx=q*2900-500
  d.polygon([(xx,0),(W+1,0),(W+1,H),(xx+600,H)],fill=INK)
 # Transient subtle exposure bloom on downbeats, not a flashing strobe.
 pulse=max(0,1-(t%BEAT)/.09)*.018
 if pulse>0:im=Image.blend(im,Image.new('RGB',(W,H),WHITE),pulse)
 return im

def previews():
 times=[1.0,2.65,5.6,8.85,10.5,13.0,16.7,20.4,23.2,25.1,28.2]
 sheet=Image.new('RGB',(1440,math.ceil(len(times)/3)*300),(5,8,13));d=ImageDraw.Draw(sheet)
 for i,t in enumerate(times):
  im=frame(t);im.save(OUT/f'frame-{t:05.2f}.jpg',quality=94);im.thumbnail((480,270));sheet.paste(im,((i%3)*480,(i//3)*300));d.text(((i%3)*480+12,(i//3)*300+274),f'{t:05.2f}s',fill=WHITE)
 sheet.save(OUT/'storyboard.jpg',quality=95)
 frame(28.2).save(OUT/'poster.jpg',quality=96)
 print('Storyboard ready',flush=True)

def render(start=0,end=1800,name='silent.mp4'):
 ff=imageio_ffmpeg.get_ffmpeg_exe()
 cmd=[ff,'-y','-hide_banner','-loglevel','warning','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/name)]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE);st=time.time()
 try:
  for f in range(start,end):
   p.stdin.write(frame(f/FPS).tobytes())
   if f%120==0:print(f'{f}/{end} frames / {time.time()-st:.1f}s',flush=True)
 finally:p.stdin.close()
 if p.wait():raise RuntimeError('Encoder failed')
 print(f'Render finished {time.time()-st:.1f}s',flush=True)

def mux():
 ff=imageio_ffmpeg.get_ffmpeg_exe();dest=OUT/'John-Lester-Escarlan-Showreel-1080p.mp4'
 subprocess.run([ff,'-y','-hide_banner','-i',str(OUT/'silent.mp4'),'-i',str(OUT/'original-score.wav'),'-c:v','copy','-af','loudnorm=I=-14:TP=-1.2:LRA=8','-c:a','aac','-b:a','320k','-ar','48000','-t','30','-movflags','+faststart','-metadata','title=John Lester Escarlan — Build with Intent','-metadata','artist=John Lester Escarlan','-metadata','comment=Original 128 BPM score; actual portfolio assets; frame-synchronized motion design',str(dest)],check=True)
 print(dest)
if __name__=='__main__':
 OUT.mkdir(exist_ok=True);p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');p.add_argument('--render',action='store_true');p.add_argument('--mux',action='store_true');a=p.parse_args()
 if a.preview:previews()
 if a.render:render()
 if a.mux:mux()
