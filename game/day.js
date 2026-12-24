/* DAY: time that moves. Night turns into first light, sunrise, morning, noon, golden hour, sunset, the blue hour, and night again.
   One full day takes eleven minutes of riding. The five buttons in the menu choose the hour you start in. */
{
const {clamp,mix,sst}=G,M=G.MOODS,LEN=660;
const more=(o,d)=>Object.assign({hm:.76,pk:[1,1,1],nt:0},o,d);
const first={ray:.08,sun:'#93a6ea',si:.75,sky:'#8d97de',gnd:'#5f4c76',hi:1.5,top:'#22357f',mid:'#7d78c2',hor:'#ffbda6',glow:'#ffa28e',haze:'#8c88c8',hs:'#e79fa6',low:'#bcaada',k:.00075,cloud:'#b9a5d6',ex:1.06},
 rise={ray:.5,sun:'#ffb37c',si:3.1,sky:'#c9b8ee',gnd:'#bb8d88',hi:1.7,top:'#4a7fd4',mid:'#f2b5bb',hor:'#ffdfa9',glow:'#ffd28c',haze:'#e0b6c0',hs:'#ffc99c',low:'#ffe4d4',k:.0008,cloud:'#ffd8d2',ex:1.05},
 noon={ray:.06,sun:'#fff4de',si:3.7,sky:'#a8ccff',gnd:'#c8a386',hi:1.5,top:'#1f7fe8',mid:'#62c1f6',hor:'#e2f3fb',glow:'#fff8e8',haze:'#86c6f4',hs:'#e6f0f6',low:'#eaf5fb',k:.00036,cloud:'#ffffff',ex:1},
 set={ray:.5,sun:"#ff8d55",si:3,sky:"#c0a6e0",gnd:"#b88088",hi:2,top:'#4450a6',mid:'#db8598',hor:'#ffb26e',glow:'#ffb870',haze:'#d093a2',hs:'#ffa376',low:'#f6bcaa',k:.0006,cloud:'#ffbba6',ex:1.08},
 blue={ray:.05,sun:'#8f97e0',si:.6,sky:'#828ad6',gnd:'#504578',hi:1.5,top:'#182563',mid:'#504f9f',hor:'#cc8fa9',glow:'#8d83bc',haze:'#5f62ac',hs:'#917cb4',low:'#8884c1',k:.0005,cloud:'#938ac4',ex:1.08};
/* [second, light, sun height, sun direction, name] */
const night=more(M.night,{hm:.74,pk:M.night.pk,nt:1}),KEYS=[
 [0,night,-20,300],[128,night,-20,86],
 [172,more(first,{nt:.4,pk:[1.5,1.16,1.3]}),-5,92],[212,more(rise,{hm:.8,pk:[1.6,1.12,.92]}),6,98],
 [268,more(M.morning,{hm:.74}),27,118],[392,more(noon),56,172],[474,more(M.morning,{hm:.74}),42,232],
 [526,more(M.golden,{hm:.74}),20,276],[572,more(set,{nt:.06,hm:.78,pk:[1.75,1.02,.8]}),4,286],
 [610,more(blue,{nt:.62,pk:[1.3,1.18,1.45]}),-8,292],[LEN,night,-20,300]];
const START={morning:262,golden:516,night:26,mist:236,rain:262},rad=Math.PI/180;
const D=G.day={p:START.morning,len:LEN,mist:0,run:true,late:0,
 /* start in the hour that was chosen */
 from(k){D.p=START[k]??START.morning;D.mist=k==='mist'?1:0;D.late=0;D.dirty=1},
 to(p){if(!Number.isFinite(p))return;D.p=((p%LEN)+LEN)%LEN;D.dirty=1},
 /* friends share one sky: the first rider in the room has the clock */
 sync(p){if(!Number.isFinite(p))return;let d=p-D.p;d-=Math.round(d/LEN)*LEN;if(Math.abs(d)>25)D.to(p);else D.late=d},
 step(dt){if(!D.run)return;let v=dt;if(D.late){const e=clamp(D.late,-dt*.6,dt*2);D.late-=e;v+=e}const q=D.name();D.p=(D.p+v)%LEN;if(D.mist>0)D.mist=Math.max(0,D.mist-dt/150);D.dirty=1;const n=D.name();if(n!==q)D.news=n},
 name(){const p=D.p;return p<128||p>=622?'Night':p<190?'First light':p<240?'Sunrise':p<330?'Morning':p<430?'Midday':p<496?'Afternoon':p<552?'Golden hour':p<592?'Sunset':'Blue hour'},
 /* the light of this very moment */
 pal(){const p=D.p;let i=0;while(i<KEYS.length-2&&p>=KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],t=clamp((p-a[0])/(b[0]-a[0]),0,1);
  const nt=mix(a[1].nt,b[1].nt,t);let el,az,md;
  if(nt>.5){/* the moon: up in the east after dusk, down in the west before dawn */const u=clamp(((p<300?p+LEN:p)-606)/(LEN+168-606),0,1);el=38;az=mix(-100,-136,u);md=[mix(24,-66,u),-7+Math.sin(Math.PI*u)*33]}
  else{let da=b[3]-a[3];if(Math.abs(da)>180)da-=360*Math.sign(da);const h=mix(a[2],b[2],t);let A=a[3]+da*t;if(a[1]===night)A=b[3];if(b[1]===night)A=a[3];A=A>180?A-360:A;el=Math.max(h,11);az=A;md=[A,h]}
  const o=G.blendPal(a[1],b[1],t,{el,az,md});/* sun and moon change over while neither of them throws a shadow */o.si*=mix(.1,1,sst(0,.13,Math.abs(nt-.5)));
  if(D.mist>0){const q=Object.assign({},G.moodPal('mist'),{nt:0});return G.blendPal(o,q,D.mist*(1-nt),{el,az,md})}return o}};
G.MOODS.golden.name='Golden';
}
