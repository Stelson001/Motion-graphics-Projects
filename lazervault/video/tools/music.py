# Temporary music bed: warm Afro-house-leaning groove, 104 BPM, structured to the story beats.
import numpy as np, wave
from scipy.signal import butter, sosfilt
SR=44100; BPM=104; B=60/BPM; DUR=67.5
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def lp(x,fc,o=2): return sosfilt(butter(o,fc,'low',fs=SR,output='sos'),x)
def hp(x,fc,o=2): return sosfilt(butter(o,fc,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def add(x,t0,g=1.0,pan=0.0):
    i=int(t0*SR); 
    if i>=N: return
    x=x[:N-i]; L[i:i+len(x)]+=x*g*(1-max(0,pan)); R[i:i+len(x)]+=x*g*(1+min(0,pan))
def tt(d): return np.arange(int(SR*d))/SR
m2f=lambda m: 440*2**((m-69)/12)
# sections
DROP=13.75; BREAK_A=52.0; BREAK_B=55.4; OUT=60.29
def env_adsr(d,a,r): t=tt(d); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/r); return np.clip(e,0,1)
# chords (Am-key, bright): Fmaj7, G6, Em7, Am9
CH=[[53,57,60,64],[55,59,62,64],[52,55,59,62],[57,60,64,71]]
BASS=[41,43,40,45]
bar=4*B
def pad(notes,d,bright):
    t=tt(d); x=np.zeros(len(t))
    for n in notes:
        for det in (-0.08,0.0,0.08):
            f=m2f(n+12)*(1+det/100*3); ph=rng.random()*6
            x+= (2*((f*t+ph)%1)-1)*0.5
    x=lp(x,600+2400*bright); return x*env_adsr(d,0.6,0.8)*0.05
# pads through whole piece
t=0.0; k=0
while t<DUR:
    d=2*bar; br=0.15 if t<7.25 else (0.45 if t<DROP else 0.7)
    if BREAK_A<=t<BREAK_B: br=0.35
    g=0.55 if t<7.25 else 1.0
    if t>=OUT: break
    add(pad(CH[k%4],d+0.8,br),t,g,pan=0.0); t+=d; k+=1
# final resolve chord C maj9
add(pad([48,55,59,62,64],7.5,0.8)*1.4,OUT-0.05,1.0)
# kick
def kick():
    t=tt(0.45); f=48+110*np.exp(-t*28); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7.5); x[:200]+=rng.standard_normal(200)*0.3*np.linspace(1,0,200); return x*0.9
def shaker(): x=hp(rng.standard_normal(int(SR*0.07)),6000)*np.exp(-tt(0.07)*55); return x*0.18
def hat(): x=hp(rng.standard_normal(int(SR*0.04)),8000)*np.exp(-tt(0.04)*90); return x*0.16
def clap():
    x=bp(rng.standard_normal(int(SR*0.25)),900,3500); e=np.exp(-tt(0.25)*22); 
    for o in (0.0,0.012,0.024): e+= (tt(0.25)>o)*np.exp(-np.maximum(0,tt(0.25)-o)*120)*0.5
    return x*e*0.22
def logdrum(n):
    t=tt(0.5); f=m2f(n)*(1+0.6*np.exp(-t*30)); x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.35*np.sin(2*np.pi*np.cumsum(2.02*f)/SR)
    return lp(x*np.exp(-t*6),900)*0.42
def marimba(n):
    t=tt(0.6); f=m2f(n); x=np.sin(2*np.pi*f*t)*np.exp(-t*7)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*30); return x*0.12
def pluck(n):
    t=tt(0.3); f=m2f(n); x=(2*((f*t)%1)-1); return lp(x,1400)*np.exp(-t*14)*0.07
beats=np.arange(0,DUR,B)
for bi,bt in enumerate(beats):
    if bt>=OUT+0.01: break
    barI=int(bt//bar); chord=CH[(barI//2)%4]; beat=bi%4
    intro=bt<7.25; whatif=7.25<=bt<DROP; brk=BREAK_A<=bt<BREAK_B; build=BREAK_B<=bt<OUT
    # hook: ticking hats + muted plucks (uneasy)
    if intro:
        add(hat(),bt,1.2); add(hat(),bt+B/2,0.7)
        add(pluck(chord[beat%4]+12),bt,1.0,pan=0.3 if beat%2 else -0.3)
        continue
    if whatif:
        add(shaker(),bt,0.8); add(shaker(),bt+B/2,0.5)
        add(marimba(chord[beat%4]+12),bt,0.8,pan=0.25 if beat%2 else -0.25)
        if bt>DROP-2*B: 
            for q in range(4): add(kick()*0.5,bt+q*B/4,0.4+0.15*q)
        continue
    if brk:
        add(marimba(chord[beat%4]+12),bt,0.7,pan=0.3 if beat%2 else -0.3); add(shaker(),bt,0.5); continue
    # groove
    add(kick(),bt,1.0)
    for q in range(4): add(shaker(),bt+q*B/4,1.0 if q%2 else 0.55, pan=0.2)
    if beat in (1,3): add(clap(),bt,1.0)
    # log drum bass syncopation
    bn=BASS[(barI//2)%4]
    for off,o in ((0,0),(0.75,0),(1.5,12),(2.5,0),(3.25,7)):
        if beat==int(off) : add(logdrum(bn+o),bt+(off-int(off))*B,1.0)
    # marimba arp 8ths
    for q in range(2):
        n=chord[(beat*2+q)%4]+12+(12 if (beat*2+q)%5==0 else 0)
        add(marimba(n),bt+q*B/2,0.9,pan=0.35 if q else -0.35)
# outro: final marimba sparkle
for i,n in enumerate([72,76,79,83,84]): add(marimba(n),OUT+0.1+i*0.12,1.2,pan=(i-2)*0.2)
mix=np.stack([L,R],1)
fade=np.ones(N); fi=int(0.4*SR); fade[:fi]=np.linspace(0,1,fi); fo=int(2.5*SR); fade[-fo:]=np.linspace(1,0,fo)**2; mix*=fade[:,None]
# glue: gentle soft clip + normalise
mix=np.tanh(mix*1.6)/np.tanh(1.6); mix/=np.max(np.abs(mix))+1e-9; mix*=0.85
with wave.open('public/music.wav','w') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
print('music ok')
