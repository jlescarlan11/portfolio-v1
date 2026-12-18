"""Original 120 BPM / 15-bar electronic score and designed transition sounds."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
SR=48000; DUR=30; BEAT=60/120
rng=np.random.default_rng(120)
mix=np.zeros((SR*DUR,2),dtype=np.float64)
def add(a,start,gain=1,pan=0):
 i=int(start*SR);n=min(len(a),len(mix)-i)
 if n<=0 or i<0:return
 if a.ndim==1:a=np.stack([a*np.sqrt((1-pan)/2),a*np.sqrt((1+pan)/2)],axis=1)
 mix[i:i+n]+=a[:n]*gain

def hz(m):return 440*2**((m-69)/12)
def filt(a,f,kind='lowpass'):return sosfilt(butter(2,f,fs=SR,btype=kind,output='sos'),a)
def synth(m,dur,kind='pluck'):
 t=np.arange(int(dur*SR))/SR;f=hz(m)
 if kind=='bass':
  a=np.sin(2*np.pi*f*t)+.32*np.sin(2*np.pi*2*f*t)+.12*np.sin(2*np.pi*3*f*t)
  env=(1-np.exp(-t*180))*np.exp(-t*5)
 elif kind=='pluck':
  a=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*k*2.3)/k**1.25 for k in range(1,7))
  env=(1-np.exp(-t*400))*np.exp(-t*7)
 else:
  a=sum(np.sin(2*np.pi*f*(1+det)*t) for det in [-.004,0,.004])/3+.25*np.sin(2*np.pi*f*2*t)
  env=np.minimum(t/.16,1)*np.minimum((dur-t)/.25,1)
 return a*env
# Drum palette: pitched analog kick, noise/sine clap, filtered metallic hats.
for b in range(60):
 st=b*BEAT;bar=b//4
 energy=.72 if bar<2 else (1 if bar<11 else .88)
 if bar in [0,7]:energy*=.7
 if bar<13:
  t=np.arange(int(.4*SR))/SR
  phase=2*np.pi*(47*t+95*.022*(1-np.exp(-t/.022)))
  kick=np.tanh(1.8*np.sin(phase))*np.exp(-t*13)+(rng.normal(size=len(t))*.08*np.exp(-t*120))
  add(kick,st,.63*energy)
  if b%4 in [1,3]:
   t=np.arange(int(.24*SR))/SR;noise=filt(rng.normal(size=len(t)),1400,'highpass')
   env=np.exp(-t*22)+.5*np.exp(-np.maximum(t-.015,0)*48)*(t>.015)
   add(noise*env,st,.19*energy)
  for sub in [0,.5]:
   t=np.arange(int(.1*SR))/SR
   h=filt(rng.normal(size=len(t)),7500,'highpass')*np.exp(-t*(60 if sub==0 else 35))
   add(h,st+sub*BEAT,.06*energy,(-1 if b%2 else 1)*.35)
  if bar>=2 and b%4==3:
   for sub in [.5,.75]:
    t=np.arange(int(.045*SR))/SR
    add(filt(rng.normal(size=len(t)),8500,'highpass')*np.exp(-t*80),st+sub*BEAT,.045,.55)
# Harmonic bed D minor -> Bb -> F -> C. Last cadence returns to D.
chords=[[50,57,62,65],[46,53,58,62],[41,48,57,60],[48,55,60,64]]
for bar in range(15):
 notes=chords[(bar//2)%4] if bar<13 else [50,57,62,65]
 start=bar*4*BEAT
 for j,m in enumerate(notes):
  pad=synth(m,4*BEAT+.6,'pad')
  # Sidechain breathing locked to every kick.
  tt=np.arange(len(pad))/SR
  pad*=.35+.65*(1-np.exp(-(tt%BEAT)*13))
  add(pad,start,.055,(-.5 if j%2 else .5))
 if bar>=2 and bar<13:
  root=notes[0]-12
  for k in [0,1.5,2,2.75,3.5]:add(synth(root,BEAT*.65,'bass'),start+k*BEAT,.31)
 for k in range(8):
  if bar==0 and k<4:continue
  n=notes[[0,2,1,3,2,1,3,2][k]]+12
  a=synth(n,.48)
  if bar<13:
   add(a,start+k*BEAT/2,.12,(-.65 if k%2 else .65))
   add(a,start+k*BEAT/2+BEAT*.75,.035,(.65 if k%2 else -.65))
# Musical lead answers during the project run.
melody=[74,77,81,79,77,74,72,69]
for k in range(26):
 st=8+k*BEAT
 a=synth(melody[(k//2)%8],.6)
 add(a,st,.12,np.sin(k)*.2);add(a,st+BEAT*.75,.036,-.3)
# Reverse risers, tonal impacts, stereo whooshes at scene changes.
for st in [4,8,12.5,17,21,22.5,24,26]:
 t=np.arange(int(.65*SR))/SR
 noise=filt(rng.normal(size=len(t)),2400,'highpass')
 env=(t/.65)**2
 a=noise*env*.12+np.sin(2*np.pi*(220*t+700*t*t))*env*.04
 add(a,st-.65,1,-.25)
 t=np.arange(int(.9*SR))/SR
 impact=np.sin(2*np.pi*(42*t+48*.08*(1-np.exp(-t/.08))))*np.exp(-t*8)
 add(impact,st,.55)
 wash=filt(rng.normal(size=len(t)),3800,'highpass')*np.exp(-t*9)
 add(wash,st,.11,.35)
# Brand resolve, long chord and clean tail.
for m in [50,57,62,65,74]:add(synth(m,3.3,'pad'),26,.105)
# Restrained dry UI clicks; no stock recording or external samples.
for st in [.25,.5,4.05,4.20,8.085,8.17,9.75,9.815,9.88,9.945,14.05,14.12,14.19,14.26,17.25,24.45,24.60,24.75,26.2]:
 t=np.arange(int(.035*SR))/SR
 a=(np.sin(2*np.pi*1700*t)+filt(rng.normal(size=len(t)),5000,'highpass')*.4)*np.exp(-t*160)
 add(a,st,.028,.15)
# Gentle stereo reverb from deterministic delays.
wet=mix.copy()
for delay,g in [(.073,.09),(.149,.08),(.263,.075),(.411,.04)]:
 n=int(delay*SR);wet[n:]+=mix[:-n,::-1]*g
# Soft bus saturation, peak normalization, short clean tail.
wet=np.tanh(wet*1.25)
wet/=max(np.max(np.abs(wet)),1e-6);wet*=.88
fade=np.minimum(np.arange(len(wet))/SR/.05,1)*np.minimum((DUR-np.arange(len(wet))/SR)/.7,1)
wet*=fade[:,None]
Path('video-production/v2/output').mkdir(parents=True,exist_ok=True)
write('video-production/v2/output/original-score.wav',SR,(wet*32767).astype(np.int16))
print('Original score: 30 seconds / 120 BPM / 15 bars / stereo 48 kHz')
