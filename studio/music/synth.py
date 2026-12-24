"""Instruments for the Mountains & Motors theme, all worked out from scratch."""
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter,fftconvolve
SR=44100;rng=np.random.default_rng(7)
N={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
def hz(n):return 440*2**((N[n[:-1]]+12*(int(n[-1])+1)-69)/12)
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lpf(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hpf(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def smooth(x,t):
    a=np.exp(-1/(SR*t));return lfilter([1-a],[1,-a],x,zi=[a*x[0]])[0]
def whistle(notes,total,g=1.0,vib=.011,breath=.055,human=.012):
    """notes: (start s, length s, frequency). One breathy line, with slides between close notes, as a person whistles."""
    n=int(total*SR);f=np.zeros(n);a=np.zeros(n);v=np.zeros(n);prev=None
    for k,(s,l,q) in enumerate(notes):
        s=max(0,s+rng.normal(0,human*.5));i,j=int(s*SR),min(n,int((s+l)*SR));m=j-i
        if m<=0:continue
        t=np.arange(m)/SR;nx=notes[k+1][0] if k+1<len(notes) else 1e9;leg=prev is not None and s-prev[0]<.07
        f0=prev[1] if leg else q*.93;gl=.036 if leg else .03
        c=q*(1+rng.normal(0,.0012));f[i:j]=c+(f0-c)*np.exp(-t/gl);e=np.minimum(1,t/(.018 if leg else .045));r=.10 if nx-(s+l)>.05 else .035
        e=e*np.clip((l-t)/r,0,1)**.7;e*=.80+.20*np.sin(np.pi*np.clip(t/max(l,.01),0,1))
        a[i:j]=np.maximum(a[i:j],e*(.88+.12*rng.random()));v[i:j]=np.clip((t-.16)/.35,0,1);prev=(s+l,q)
    k=0
    for i in range(1): 
        z=f==0;ix=np.where(~z,np.arange(n),0);np.maximum.accumulate(ix,out=ix);f=f[ix];f[f==0]=notes[0][2]
    f=smooth(f,.006);a=smooth(a,.006);T=np.arange(n)/SR
    vr=5.4+.5*np.sin(T*.9);w=np.sin(2*np.pi*np.cumsum(vr)/SR);drift=smooth(rng.normal(0,1,n),.12);drift/=drift.std()+1e-9
    F=f*(1+vib*v*w+.0022*drift);ph=2*np.pi*np.cumsum(F)/SR
    trem=1+.10*v*np.sin(2*np.pi*np.cumsum(vr)/SR+.8)
    x=np.sin(ph)+.045*np.sin(2*ph+.4)+.012*np.sin(3*ph)
    nz=smooth(rng.normal(0,1,n),.0009);nz/=nz.std();nq=smooth(rng.normal(0,1,n),.0009);nq/=nq.std()
    br=(nz*np.sin(ph)+nq*np.cos(ph))*breath;air=bp(rng.normal(0,1,n),1800,7000)*.012
    return g*a*trem*(x+br+air)
_ks={}
def string(f,l,br=.4,dec=.9965,g=1.0):
    key=(round(f,2),br,dec);
    if key not in _ks:
        L=int(SR*3.2);p=SR/f;n=int(p-.5);fr=p-.5-n;b=rng.uniform(-1,1,n);b=lfilter([br],[1,-(1-br)],b);b-=b.mean();x=np.zeros(L);x[:n]=b
        # string with fractional tuning: y[t]=x[t]+dec*(half sum of y[t-n], y[t-n-1])
        c=np.zeros(n+3);c[0]=1;h=np.convolve([.5,.5],[1-fr,fr])*dec
        for i,v in enumerate(h):c[n+i]-=v
        y=lfilter([1],c,x);y=y/np.abs(y).max();_ks[key]=y
    y=_ks[key][:int(SR*min(l,3.2))].copy();k=min(len(y),int(.05*SR));y[-k:]*=np.linspace(1,0,k);return y*g
def add(out,x,t,g=1.0,pan=0.0):
    i=int(t*SR);
    if i>=out.shape[1]:return
    if i<0:x=x[-i:];i=0
    x=x[:out.shape[1]-i];out[0,i:i+len(x)]+=x*g*np.sqrt((1-pan)/2)*1.2;out[1,i:i+len(x)]+=x*g*np.sqrt((1+pan)/2)*1.2
def env(n,a,d,s,r,l):
    t=np.arange(n)/SR;e=np.minimum(1,t/a)*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d));return e*np.clip((l+r-t)/r,0,1)
def strings(fs,l,g=.1,a=.5,cut=1500):
    n=int((l+.9)*SR);t=np.arange(n)/SR;x=np.zeros((2,n))
    for f in fs:
        for d in(-7,-3,2,6):
            q=f*2**(d/1200)*(1+.0022*np.sin(2*np.pi*(4.6+d*.05)*t+d));p=np.cumsum(q)/SR+rng.random();s=2*(p%1)-1;c=0 if d in(-7,2) else 1;x[c]+=s*.8;x[1-c]+=s*.35
    e=np.clip(t/a,0,1)**1.3*np.clip((l+.9-t)/.9,0,1);return np.stack([lpf(c,cut)*e for c in x])*g/max(1,len(fs))
def choir(fs,l,g=.1,a=.35,vow='a'):
    """soft voices: a pulse shaped by vowel resonances"""
    n=int((l+.8)*SR);t=np.arange(n)/SR;x=np.zeros((2,n));F={'a':[(760,110,1),(1180,120,.55),(2650,200,.22)],'o':[(430,80,1),(780,100,.45),(2500,200,.10)]}[vow]
    for i,f in enumerate(fs):
        for d in(-9,0,8):
            q=f*2**(d/1200)*(1+.006*np.sin(2*np.pi*(5+.2*i+d*.02)*t+i+d)*np.clip(t/.6,0,1));p=np.cumsum(q)/SR+rng.random();s=(p%1);pu=np.where(s<.3,np.sin(np.pi*s/.3),0)-.19;c=.5+.4*np.sign(d);x[0]+=pu*c;x[1]+=pu*(1-c)
    y=np.zeros_like(x)
    for c in(0,1):
        for f,b,k in F:y[c]+=bp(x[c],f-b,f+b,1)*k
    y+=np.stack([bp(rng.normal(0,1,n),1500,5000,1) for _ in(0,1)])*.02
    return y*np.clip(t/a,0,1)*np.clip((l+.8-t)/.8,0,1)*g/max(1,len(fs))
def kick(g=1):t=np.arange(int(.42*SR))/SR;return g*np.sin(2*np.pi*(52*t+34*(1-np.exp(-t*28))/28*2.2))*np.exp(-t*8.5)+g*.12*hpf(rng.normal(0,1,len(t)),900)*np.exp(-t*160)
def tom(f=92,g=1):t=np.arange(int(.7*SR))/SR;return g*np.sin(2*np.pi*(f*t+f*.5*(1-np.exp(-t*22))/22))*np.exp(-t*5.2)+g*.08*lpf(rng.normal(0,1,len(t)),1500)*np.exp(-t*60)
def clap(g=1):
    n=int(.28*SR);t=np.arange(n)/SR;x=bp(rng.normal(0,1,n),900,4200);e=np.zeros(n)
    for d in(0,.010,.021,.030):e+=np.where(t>=d,np.exp(-(t-d)*(190 if d<.03 else 26)),0)
    return g*x*e
def shaker(g=1):n=int(.09*SR);t=np.arange(n)/SR;return g*hpf(rng.normal(0,1,n),5200)*np.sin(np.pi*np.clip(t/.08,0,1))**2
def bell(f,g=1,l=1.8):t=np.arange(int(l*SR))/SR;return g*(np.sin(2*np.pi*f*t)*np.exp(-t*3)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*7)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14))*np.minimum(1,t/.002)
def bass(f,l,g=1):n=int((l+.12)*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*f*t)+.38*np.sin(4*np.pi*f*t+.3)*np.exp(-t*3)+.14*np.sin(6*np.pi*f*t)*np.exp(-t*6);return g*x*np.minimum(1,t/.008)*np.exp(-t*.9)*np.clip((l+.12-t)/.12,0,1)
def room(sec=2.4,bright=5200):
    n=int(sec*SR);t=np.arange(n)/SR;h=np.stack([lpf(rng.normal(0,1,n),bright)*np.exp(-t*6.9/sec) for _ in(0,1)]);h[:,:int(.018*SR)]=0;return h/np.sqrt((h**2).sum(1,keepdims=True))
def wet(x,h):return np.stack([fftconvolve(x[c],h[c]) for c in(0,1)])
def fold(x,L):
    """wrap everything after the loop end back to the beginning, so the loop has no seam"""
    y=x[:,:L].copy();r=x[:,L:]
    while r.shape[1]>0:k=min(L,r.shape[1]);y[:,:k]+=r[:,:k];r=r[:,k:]
    return y
def master(x,pk=.89,drive=1.25):
    x=np.stack([hpf(c,32) for c in x]);r=np.sqrt(np.mean(x**2));x=x*(.155/r)*drive;x=np.tanh(x*1.05)/1.05;return x*pk/np.abs(x).max()
def save(x,p):
    import wave;d=(np.clip(x.T,-1,1)*32767).astype('<i2')
    with wave.open(p,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d.tobytes())
