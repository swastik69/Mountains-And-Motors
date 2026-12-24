"""The theme: 16 bars at 96 beats a minute in D. A whistled tune over guitar, strings, voices and hand drums."""
from synth import *
BT=60/96;BAR=4*BT
MEL=[ # bar by bar: (beats, note) ; - is a rest
 [(.5,'F#5'),(.5,'A5'),(1.5,'D6'),(.5,'C#6'),(1,'D6')],[(1,'E6'),(.5,'C#6'),(2,'A5'),(.5,'-')],[(.5,'B5'),(.5,'C#6'),(1.5,'D6'),(.5,'C#6'),(1,'B5')],[(1,'A5'),(.5,'B5'),(2,'D6'),(.5,'-')],
 [(.5,'F#5'),(.5,'A5'),(1.5,'D6'),(.5,'E6'),(1,'F#6')],[(1.5,'E6'),(.5,'C#6'),(1.5,'A5'),(.5,'-')],[(.5,'B5'),(.5,'D6'),(1,'G6'),(.5,'F#6'),(.5,'E6'),(1,'D6')],[(3,'E6'),(.5,'-'),(.5,'E6')],
 [(1.5,'F#6'),(.5,'E6'),(1,'D6'),(.5,'C#6'),(.5,'D6')],[(1,'B5'),(2.5,'D6'),(.5,'-')],[(1.5,'A6'),(.5,'F#6'),(1,'D6'),(1,'F#6')],[(2.5,'E6'),(.5,'-'),(1,'E6')],
 [(1.5,'F#6'),(.5,'E6'),(1,'D6'),(.5,'C#6'),(.5,'D6')],[(1.5,'G6'),(.5,'F#6'),(1,'D6'),(1,'B5')],[(.5,'A5'),(.5,'B5'),(1,'C#6'),(1,'E6'),(1,'C#6')],[(3,'D6'),(1,'-')]]
CH=['D','A','Bm','G','D','A','G','A','Bm','G','D','A','Bm','G','A','D']
GT={'D':['D3','A3','D4','F#4','A4'],'A':['A2','E3','A3','C#4','E4'],'Bm':['B2','F#3','B3','D4','F#4'],'G':['G2','D3','G3','B3','G4']}
BS={'D':'D2','A':'A1','Bm':'B1','G':'G1'};ST={'D':['D3','A3','F#4'],'A':['C#3','A3','E4'],'Bm':['B2','F#3','D4'],'G':['G2','B3','D4']};VO={'D':['A4','D5','F#5'],'A':['A4','C#5','E5'],'Bm':['B4','D5','F#5'],'G':['B4','D5','G5']}
def line(bars,t0=0,stretch=1.0,oct_=1):
    o=[];t=t0
    for b in bars:
        for l,n in MEL[b]:
            if n!='-':o.append((t,l*BT*stretch*.965,hz(n)*oct_))
            t+=l*BT*stretch
    return o
def arrange(bars,tail=3.0,full=lambda i:1.0,lead=1.0):
    """bars: list of bar numbers to play in order. Returns dry and send busses."""
    T=len(bars)*BAR;n=int((T+tail)*SR);dry=np.zeros((2,n));snd=np.zeros((2,n));I=lambda t:t
    for i,b in enumerate(bars):
        t=i*BAR;c=CH[b];k=full(b);hi=b>=8
        # guitar: a rolling pick, with strums on the lift
        G=[hz(x) for x in GT[c]];pat=[0,2,3,1,4,3,2,3]
        for j,p in enumerate(pat):
            for q,g,pn in((G[p],.30 if j%4==0 else .19,-.35),):
                s=string(q,1.5,.42,.9962);tt=t+j*BT/2+rng.normal(0,.005);add(dry,s,tt,g*(.7+.3*k),pn);add(snd,s,tt,g*.35,pn)
        if hi or k>1:
            for bt,g,up in((0,.17,0),(1.5,.11,1),(2,.15,0),(3,.10,0),(3.5,.12,1)):
                for m,q in enumerate(G[::-1] if up else G):s=string(q*2 if m>1 else q,.7,.62,.994);add(dry,s,t+bt*BT+m*.011,g*.8,.42);add(snd,s,t+bt*BT+m*.011,g*.25,.42)
        b0=hz(BS[c]);add(dry,bass(b0,BT*1.4,.40),t);add(dry,bass(b0,BT*.45,.24),t+1.5*BT);add(dry,bass(b0*1.4983 if c!='A' else b0*2,BT*1.3,.32),t+2*BT)
        S=strings([hz(x) for x in ST[c]],BAR,.34 if hi else .24,.55,2100 if hi else 1300);i0=int(t*SR);m=min(S.shape[1],n-i0);dry[:,i0:i0+m]+=S[:,:m]*.8;snd[:,i0:i0+m]+=S[:,:m]*.7
        if hi:
            V=choir([hz(x)/2 for x in VO[c]]+[hz(VO[c][0])],BAR,1.5,.3,'a');m=min(V.shape[1],n-i0);dry[:,i0:i0+m]+=V[:,:m]*.55;snd[:,i0:i0+m]+=V[:,:m]*.9
        elif b>=4:
            V=choir([hz(x)/2 for x in VO[c]],BAR,1.3,.5,'o');m=min(V.shape[1],n-i0);dry[:,i0:i0+m]+=V[:,:m]*.4;snd[:,i0:i0+m]+=V[:,:m]*.7
        # hands and feet
        for bt in range(4):
            tt=t+bt*BT
            if bt in(0,2):x=kick(.55 if hi else .36);add(dry,x,tt)
            if bt in(1,3) and (b>=4):x=clap(.42 if hi else .26);add(dry,x,tt+.004,1,.15);add(snd,x,tt,.55)
            for h in(0,.5):add(dry,shaker(.10 if h else .06),tt+h*BT,1,-.5)
        if hi:add(dry,tom(98,.30),t+2.5*BT,1,.3);add(dry,tom(82,.34),t+3.5*BT,1,-.3);add(snd,tom(82,.2),t+3.5*BT)
        if b in(7,15):
            for q,h in enumerate((2,2.5,3,3.25,3.5,3.75)):add(dry,tom(82+q*9,.16+q*.05),t+h*BT,1,(-1)**q*.4)
        if b in(0,4,8,12):x=bell(hz('D6' if c=='D' else 'B5'),.055);add(dry,x,t,1,.5);add(snd,x,t,1,.5)
    w=whistle(line(bars),T+tail,.40*lead);w=lpf(w,9500);add(dry,w,0,1,-.03);add(snd,w,0,.62,.05)
    hh=[i for i,b in enumerate(bars) if b>=8]
    if hh:# a second whistler a third or so below joins on the lift
        low={'F#6':'D6','E6':'C#6','D6':'B5','C#6':'A5','A6':'F#6','G6':'D6','B5':'G5','A5':'E5'};o=[]
        for i in hh:
            t=i*BAR
            for l,nn in MEL[bars[i]]:
                if nn!='-':
                    q=low[nn];c=CH[bars[i]]
                    if c=='D' and nn=='D6':q='A5'
                    if c=='A' and nn=='E6':q='C#6'
                    if c=='G' and nn=='D6':q='B5'
                    if c=='A' and nn in('C#6',):q='A5'
                    o.append((t+.012,l*BT*.95,hz(q)))
                t+=l*BT
        w=whistle(o,T+tail,.16*lead,.012,.07);add(dry,w,0,1,.45);add(snd,w,0,.7,.45)
    return dry,snd,T
if __name__=='__main__':
    H=room(2.6);dry,snd,T=arrange(list(range(16)));L=int(round(T*SR));x=fold(dry,L);r=fold(wet(snd,H),L);x=master(x+r*.55)
    pre=int(.4*SR);y=np.concatenate([x[:,-pre:],x,x[:,:pre]],1);save(y,'theme.wav');print('loop',T,'s, peak',np.abs(x).max(),'rms',np.sqrt((x**2).mean()))
