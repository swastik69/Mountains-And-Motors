"""Sound for the opening film: 10 s of office, then 20 s of the theme's big half, cut to the picture"""
from theme import *
import theme
rng=np.random.default_rng(3);TOT=30.6;n=int(TOT*SR);dry=np.zeros((2,n));snd=np.zeros((2,n));H=room(2.6);small=room(.5,4200)
fx=np.zeros((2,n));fw=np.zeros((2,n))
t=np.arange(n)/SR
# ---- the office: rain on glass, a humming tube, the clock, keys, two falls of paper, the telephone
off=np.clip((9.7-t)/.8,0,1)*np.clip(t/.25,0,1)
rain=np.stack([bp(rng.normal(0,1,n),500,6500,1) for _ in(0,1)])*.016;fx+=rain*off
fx+=np.stack([(np.sin(2*np.pi*100*t)+.5*np.sin(2*np.pi*200*t+1)+.25*np.sin(2*np.pi*300*t))*.007]*2)*off
def tick(f):m=int(.05*SR);q=np.arange(m)/SR;return (np.sin(2*np.pi*f*q)*np.exp(-q*160)+.5*hpf(rng.normal(0,1,m),3000)*np.exp(-q*400))
for i in range(19):add(fx,tick(1900 if i%2 else 1500),i*.5+.05,.10,.3);add(fw,tick(1500),i*.5+.05,.05,.3)
def key():m=int(.05*SR);q=np.arange(m)/SR;return bp(rng.normal(0,1,m),900,5200)*np.exp(-q*120)+.4*np.sin(2*np.pi*210*q)*np.exp(-q*90)
for i in range(64):
    x=rng.uniform(.1,5.4);add(fx,key(),x,rng.uniform(.03,.08),rng.uniform(-.9,.9))
def thump():
    m=int(.5*SR);q=np.arange(m)/SR;return .9*np.sin(2*np.pi*(70*q+60*(1-np.exp(-q*30))/30))*np.exp(-q*13)+.55*lpf(rng.normal(0,1,m),1400)*np.exp(-q*26)
def flutter(l=.8):m=int(l*SR);q=np.arange(m)/SR;return hpf(rng.normal(0,1,m),1800)*(.5+.5*np.sin(2*np.pi*17*q+3*np.sin(q*9)))**3*np.exp(-q*3.2)
for T,p in((1.0,-.35),(2.0,.4)):add(fx,thump(),T,.62,p);add(fw,thump(),T,.35,p);add(fx,flutter(),T+.05,.09,p)
def phone_(l):
    m=int(l*SR);q=np.arange(m)/SR;return (np.sin(2*np.pi*1180*q)+np.sin(2*np.pi*1420*q)+.4*np.sin(2*np.pi*2830*q))*(.5+.5*np.sign(np.sin(2*np.pi*21*q)))*np.clip(q/.005,0,1)*np.clip((l-q)/.05,0,1)
for k in range(2,6):
    s=max(1.35,k*1.0-1+0) if k==2 else k-1.0
    if s<5.5:add(fx,lpf(phone_(.62),4200),max(s,1.35),.034,.1);add(fw,lpf(phone_(.62),4200),max(s,1.35),.03,.1)
# low worried note under it, rising as he holds his head
def drone(f,a,b,g):
    m=int((b-a)*SR);q=np.arange(m)/SR;x=sum(np.sin(2*np.pi*f*h*q+h)/h for h in(1,2,3))*np.sin(np.pi*np.clip(q/(b-a),0,1))**.7;return lpf(x,600)*g
add(fx,drone(73.4,.2,5.6,.05),.2);add(fx,drone(77.8,3.0,5.55,.06),3.0)
for T in(3.55,4.25,4.95):# steam
    m=int(.42*SR);q=np.arange(m)/SR;x=bp(rng.normal(0,1,m),2200,8000)*np.clip(q/.03,0,1)*np.exp(-q*7);add(fx,x,T,.30,-.6);add(fx,x[::1],T+.012,.30,.6)
# ---- the little motorcycle: the hook, whistled alone and slowly, the way one hums to oneself
hk=[(5.85,.42,hz('F#5')),(6.30,.42,hz('A5')),(6.76,1.02,hz('D6')),(7.84,.36,hz('C#6')),(8.22,1.25,hz('D6'))]
w=whistle(hk,TOT,.30,.010,.10);dry[0]+=w*.9;dry[1]+=w*.9;snd[0]+=w*.75;snd[1]+=w*.75
S=strings([hz('D3'),hz('A3'),hz('F#4')],3.6,.30,1.6,1500);add(dry,S[0],5.9,.55,-.4);add(dry,S[1],5.9,.55,.4);add(snd,S[0],5.9,.5);add(snd,S[1],5.9,.5)
V=choir([hz('D4'),hz('A4')],2.4,1.2,1.4,'o');add(snd,V[0],7.6,.7,-.4);add(snd,V[1],7.6,.7,.4)
for k,q in enumerate(('D5','F#5','A5','D6','F#6','A6')):x=bell(hz(q),.05);add(dry,x,7.95+k*.16,1,(-1)**k*.5);add(snd,x,7.95+k*.16,1.3)
# a breath of wind that swells into the clouds
m=int(1.6*SR);q=np.arange(m)/SR/1.6;x=np.stack([bp(rng.normal(0,1,m),300,3800,1) for _ in(0,1)])*(q**2.6)*.42;add(dry,x[0],8.55,1,-.5);add(dry,x[1],8.55,1,.5);x2=x[:,::-1]*.6;add(dry,x2[0],10.12,.9,-.5);add(dry,x2[1],10.12,.9,.5)
# ---- the dream: bars 9 to 16 of the theme
d2,s2,T2=arrange([8,9,10,11,12,13,14,15],tail=TOT-30);i0=int(10*SR);k=min(d2.shape[1],n-i0);D0=np.zeros((2,n));S0=np.zeros((2,n));D0[:,i0:i0+k]=d2[:,:k];S0[:,i0:i0+k]=s2[:,:k]
# ---- the motorcycle
def engine(ts,rp,g):
    T=np.arange(int((ts[-1]-ts[0])*SR))/SR;r=np.interp(T+ts[0],ts,rp);v=np.interp(T+ts[0],ts,g);ph=np.cumsum(r)/SR;p=(ph%1);x=np.exp(-p*9)*np.sin(2*np.pi*p*2.2)+.35*(2*((ph*2)%1)-1)*np.exp(-p*3);x=lpf(x,1500)+.25*lpf(rng.normal(0,1,len(T)),900)*np.exp(-p*6);return lpf(x,2600)*v
# 12.5 he hops on (lands at 14.3), 15.0 headlight and kick, 16.25 away
add(fx,flutter(.4),13.5,.05);add(fx,thump(),14.32,.30)
for T in(14.86,15.10):x=lpf(rng.normal(0,1,int(.16*SR)),900)*np.exp(-np.arange(int(.16*SR))/SR*22);add(fx,x,T,.55)
e=engine([15.12,15.35,15.7,16.2,16.5,17.3,18.6,20,22.4,25,27.4,30],[16,62,34,30,70,58,44,52,46,58,62,70],[0,.55,.32,.26,.60,.42,.20,.22,.12,.18,.22,.0]);add(fx,e,15.12,.55);add(fw,e,15.12,.12)
def horn_(l):m=int(l*SR);q=np.arange(m)/SR;return lpf(np.sign(np.sin(2*np.pi*466*q))*.6+np.sign(np.sin(2*np.pi*587*q))*.5,2400)*np.clip(q/.012,0,1)*np.clip((l-q)/.03,0,1)
for T,l in((17.72,.12),(17.90,.26)):add(fx,horn_(l),T,.075);add(fw,horn_(l),T,.09)
# ---- the village: happy hey's and clapping hands
def hey(f,l=.34):
    m=int(l*SR);q=np.arange(m)/SR;f0=f*(1+.22*np.sin(np.pi*np.clip(q/l,0,1))-.05*q/l);p=np.cumsum(f0)/SR%1;s=np.where(p<.32,np.sin(np.pi*p/.32),0)-.2;x=np.zeros(m);u=np.clip(q/(l*.5),0,1)
    for a,b,k in((560,430,1),(1850,2150,.7),(2600,2900,.3)):x+=bp(s,(a+b)/2*.86,(a+b)/2*1.14,1)*k
    return x*np.clip(q/.03,0,1)*np.clip((l-q)/.14,0,1)
for i in range(46):
    T=rng.uniform(17.4,24.6);far=.5 if T>22.6 else 1;x=hey(rng.choice([165,185,220,262,294,330,370]),rng.uniform(.24,.46));p=rng.uniform(-.9,.9);g=rng.uniform(.10,.24)*far;add(fx,x,T,g,p);add(fw,x,T,g*.8,p)
for i in range(150):T=rng.uniform(17.5,24.4);x=clap(.12);add(fx,x,T,rng.uniform(.2,.75)*(.5 if T>22.6 else 1),rng.uniform(-.95,.95));add(fw,x,T,.25)
# the falls and the open sky
wf=np.stack([bp(rng.normal(0,1,n),250,3000,1) for _ in(0,1)])*np.interp(t,[24.6,25.3,27.3,27.9],[0,.05,.075,0]);fx+=wf
# ---- mix
mus=(dry+wet(snd,H)[:,:n]*.55);th=D0+wet(S0,H)[:,:n]*.55;r=np.sqrt((th[:,int(12*SR):int(28*SR)]**2).mean());th*=.19/r;r2=np.sqrt((mus[:,int(6*SR):int(9*SR)]**2).mean());mus*=.085/r2
sf=fx+wet(fw,small)[:,:n]*.5;x=mus+th*np.interp(t,[0,9.98,10.0],[0,0,1])+sf*np.interp(t,[0,11,13],[1.15,1.15,1.8]);x*=np.interp(t,[0,.05,29.2,30.4],[0,1,1,0]);x=np.tanh(x*1.1)/1.1;x*=.92/np.abs(x).max();save(x,'intro.wav')
for a,b in((0,3),(3,5.6),(5.6,8),(8,10),(10,15),(15,17.5),(17.5,25),(25,30)):print(a,b,'rms %.3f'%np.sqrt((x[:,int(a*SR):int(b*SR)]**2).mean()),'fx/mus %.2f'%(np.sqrt((sf[:,int(a*SR):int(b*SR)]**2).mean())/max(1e-6,np.sqrt(((mus+th)[:,int(a*SR):int(b*SR)]**2).mean()))))
