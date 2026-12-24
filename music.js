/* MUSIC AND HORN: a small slow tune for bamboo flute and plucked strings, written for this game and played live by the browser, and a horn that comes back from the hills */
{
const {clamp}=G;
/* D major pentatonic. A melody note is [eighth of the phrase, length, scale step] */
const SC=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99,880],
 PH={A:[[0,3,3],[3,1,4],[4,2,3],[6,3,2],[9,3,1],[12,3,2],[15,1,1],[16,2,0],[18,5,1]],
  E:[[0,3,3],[3,1,4],[4,2,3],[6,3,5],[9,3,4],[12,2,3],[14,1,2],[15,3,1],[18,6,0]],
  B:[[0,3,5],[3,3,6],[6,2,5],[8,1,4],[9,3,3],[12,3,4],[15,1,5],[16,2,4],[18,6,3]],
  C:[[0,4,7],[4,2,6],[6,3,5],[9,3,4],[12,2,3],[14,1,4],[15,3,3],[18,6,2]]},
 CH={D:[146.83,220,293.66,369.99],Bm:[123.47,185,246.94,293.66],G:[98,196,246.94,293.66],A:[110,220,277.18,329.63]},
 HM={A:['D','Bm','G','A'],E:['D','G','A','D'],B:['G','D','G','A'],C:['Bm','G','A','D'],_:['D','G','D','A']},
 FORM=['_','A','E','_','B','E','C','E','-','-'],PAT=[[0,0,.9],[1,1,.4],[2,2,.55],[3,3,.7],[4,2,.45],[5,1,.4]];
G.buildMusic=(A,out)=>{
 const mg=A.createGain();mg.gain.value=0;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;mg.connect(lp).connect(out);
 /* a soft room: two crossing echoes */
 const send=A.createGain();send.gain.value=.34;const d1=A.createDelay(1),d2=A.createDelay(1),f1=A.createGain(),f2=A.createGain(),dl=A.createBiquadFilter();d1.delayTime.value=.31;d2.delayTime.value=.43;f1.gain.value=.36;f2.gain.value=.36;dl.type='lowpass';dl.frequency.value=1900;send.connect(d1);d1.connect(dl);dl.connect(f1).connect(d2);d2.connect(f2).connect(d1);d1.connect(mg);d2.connect(mg);
 const bus=A.createGain();bus.connect(mg);bus.connect(send);
 /* a plucked string, worked out once */
 const string=(f,len,br)=>{const sr=A.sampleRate,n=Math.round(sr/f),b=A.createBuffer(1,Math.floor(sr*len),sr),o=b.getChannelData(0),l=new Float32Array(n);let y=0,m=0;for(let i=0;i<n;i++){y+=(Math.random()*2-1-y)*br;l[i]=y;m+=y/n}for(let i=0;i<n;i++)l[i]-=m;let p=0,pk=0;for(let i=0;i<o.length;i++){const q=(p+1)%n,v=l[p];o[i]=v*Math.min(1,(o.length-i)/(sr*.3));l[p]=(v*.5+l[q]*.5)*.9975;p=q;pk=Math.max(pk,Math.abs(o[i]))}for(let i=0;i<o.length;i++)o[i]/=pk||1;return{b,f:sr/(n+.5)}};
 const lo=string(146.83,2.4,.32),hi=string(293.66,1.8,.42);
 const pluck=(f,g,T)=>{const w=f<230?lo:hi,s=A.createBufferSource(),v=A.createGain();s.buffer=w.b;s.playbackRate.value=f/w.f;v.gain.value=g;s.connect(v).connect(bus);s.start(T);s.stop(T+2.6)};
 const pad=(c,T,d)=>{for(const[f,x]of[[c[1],-3],[c[2],4]]){const o=A.createOscillator(),v=A.createGain(),l=A.createBiquadFilter();o.type='triangle';o.frequency.value=f;o.detune.value=x;l.type='lowpass';l.frequency.value=620;v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(.05,T+d*.4);v.gain.linearRampToValueAtTime(0,T+d*1.25);o.connect(l).connect(v).connect(mg);o.start(T);o.stop(T+d*1.3)}};
 const flute=(f,T,d,g,from)=>{const o=A.createOscillator(),h=A.createOscillator(),v=A.createGain(),hg=A.createGain(),l=A.createOscillator(),lg=A.createGain();o.type='sine';h.type='triangle';hg.gain.value=.3;for(const q of[o,h]){q.frequency.setValueAtTime(from||f*.965,T);q.frequency.exponentialRampToValueAtTime(f,T+(from?.09:.06))}l.frequency.value=4.8+Math.random()*.5;lg.gain.setValueAtTime(0,T);lg.gain.setValueAtTime(0,T+Math.min(.3,d*.4));lg.gain.linearRampToValueAtTime(f*.0065,T+Math.min(.75,d*.9));l.connect(lg);lg.connect(o.frequency);lg.connect(h.frequency);
  v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.09);v.gain.linearRampToValueAtTime(g*.72,T+d*.7);v.gain.linearRampToValueAtTime(0,T+d+.16);o.connect(v);h.connect(hg).connect(v);v.connect(bus);for(const q of[o,h,l]){q.start(T);q.stop(T+d+.2)}};
 const drum=(T,g)=>{const o=A.createOscillator(),v=A.createGain();o.frequency.setValueAtTime(150,T);o.frequency.exponentialRampToValueAtTime(74,T+.1);v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.006);v.gain.exponentialRampToValueAtTime(.0004,T+.3);o.connect(v).connect(mg);o.start(T);o.stop(T+.34)};
 let at=0,i=0,e8=.34,ph='_',fi=0,round=0,prev=0,lv=0,duck=0;
 const eighth=(T,o)=>{const k=i%24,bar=(k/6)|0,q=k%6;if(k===0){ph=FORM[fi%FORM.length];if(++fi%FORM.length===0)round++;e8=o.night?.41:o.rain?.37:.34}
  const rest=ph==='-',c=CH[HM[rest?'_':ph][bar]],hu=()=>T+Math.random()*.014;
  if(q===0&&(bar%2===0||!rest))pad(c,T,e8*(rest?12:6));
  for(const[a,n,g]of PAT)if(a===q&&!(rest&&(a&&a!==3))&&!(o.night&&(a===1||a===5))&&!(o.rain&&a===4))pluck(c[n],g*(rest?.1:.135)*(.85+Math.random()*.3),hu());
  if(PH[ph]){const m=PH[ph].find(n=>n[0]===k);if(m){const f=SC[m[2]]*(o.night?.5:1),d=m[1]*e8;if(round%2===0||o.night)flute(f,T,d*.94,o.night?.13:.092,prev&&Math.random()<.4?prev:0);else{pluck(f,.24,T);if(d>.9&&Math.random()<.5)pluck(f,.1,T+d*.66)}prev=f}
   if((ph==='B'||ph==='C')&&!o.night){if(q===0)drum(T,.13);if(q===3)drum(T,.075);if(q===5&&bar%2)drum(T,.045)}}i++};
 return{duck(s){duck=s},
  /* call often. T: sound clock, o: {on, vol, night, rain} */
  step(T,dt,o){duck=Math.max(0,duck-dt);const to=o.on?o.vol*(duck>0?.08:1):0;if(Math.abs(to-lv)>.004){lv=to;mg.gain.setTargetAtTime(to,T,to<.01?.25:.9)}if(!o.on){at=0;return}if(at<T-.5||!at){at=T+.25;i=Math.floor(i/24)*24}let n=0;while(at<T+.45&&n++<8){eighth(at,o);at+=e8}}}};

/* two friendly notes, then the same call from three hillsides, each later, duller and softer */
G.buildHorn=(A,out)=>{const dry=A.createGain();dry.gain.value=1;dry.connect(out);const taps=[[.42,.40,1500,-.75],[.93,.25,1050,.8],[1.62,.15,720,-.3],[2.5,.07,520,.4]].map(([t,g,f,p])=>{const d=A.createDelay(4),v=A.createGain(),l=A.createBiquadFilter();d.delayTime.value=t;v.gain.value=g;l.type='lowpass';l.frequency.value=f;dry.connect(d);let z=d.connect(l).connect(v);if(A.createStereoPanner){const s=A.createStereoPanner();s.pan.value=p;z=z.connect(s)}z.connect(out);return{d,v,t,g}});
 return{input:dry,room(k){for(const q of taps){q.d.delayTime.value=q.t*k;q.v.gain.value=q.g*(k<.7?.55:1)}},
  beep(T,l=.2,p=1,q=1){for(const[f,g0]of[[466,.085],[587,.07]]){const g=g0*q;const o=A.createOscillator(),o2=A.createOscillator(),v=A.createGain(),l2=A.createBiquadFilter();o.type='square';o2.type='triangle';o.frequency.value=f*p;o2.frequency.value=f*p*1.004;l2.type='lowpass';l2.frequency.value=2300;v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.014);v.gain.setValueAtTime(g,T+l-.03);v.gain.linearRampToValueAtTime(0,T+l+.03);o.connect(l2);o2.connect(l2);l2.connect(v).connect(dry);for(const q of[o,o2]){q.start(T);q.stop(T+l+.05)}}}}};

/* THE THEME: a whistled tune that plays in the films and on the first screen, and steps back when the rider takes over */
G.buildTheme=(A,out)=>{let buf=null,src=null,lv=0,asked=false;const g=A.createGain();g.gain.value=0;g.connect(out);
 const load=()=>{if(asked||!window.THEME)return;asked=true;const u=Uint8Array.from(atob(window.THEME),c=>c.charCodeAt(0));window.THEME=null;const ok=b=>{buf=b;if(lv>0)play()};try{const p=A.decodeAudioData(u.buffer,ok,()=>{});p&&p.catch&&p.catch(()=>{})}catch(e){}};
 const play=()=>{if(src||!buf)return;src=A.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=.43;src.loopEnd=40.43;src.connect(g);src.start(0,.43)};
 return{get level(){return lv},get on(){return!!src},
  /* v: how loud, tau: how gently. At silence the tune stops, and starts from its first bar the next time */
  level_(v,tau=.9){load();if(Math.abs(v-lv)<.003)return;lv=v;const T=A.currentTime;g.gain.cancelScheduledValues(T);g.gain.setTargetAtTime(v,T,tau);if(v>0)play();else if(src){const q=src;src=null;q.stop(T+tau*5)}},
  poke(){load();if(lv>0)play()}}};
}
