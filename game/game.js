/* GAME: first-person ride, controls, forks with the bird's-eye camera, screens */
(async()=>{
const {clamp,mix,sst}=G,$=q=>document.querySelector(q),V3=THREE.Vector3;
const load=t=>{$('#bar i').style.width=Math.round(t*100)+'%'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('gr2.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('gr2.'+k,JSON.stringify(v))}catch(e){}}};
const opt={paint:store.get('paint','snow'),mood:store.get('mood','morning'),gfx:store.get('gfx','auto'),mute:store.get('mute',false)};if(!G.MOODS[opt.mood])opt.mood='morning';
const phone=matchMedia('(pointer:coarse)').matches,weak=(navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4,saved=store.get('tier',null);let tier=opt.gfx==='auto'?(saved??(phone?(weak?0:1):2)):opt.gfx|0,known=opt.gfx!=='auto'||saved!==null;
const cv=$('#gl');let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:tier>0,powerPreference:'high-performance'})}catch(e){throw new Error('This browser could not start 3D graphics (WebGL).')}
R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.12,9500);
/* soft studio-like reflections for paint and metal */
{const e=new THREE.Scene(),pm=new THREE.PMREMGenerator(R),g=new THREE.SphereGeometry(50,24,16),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50,k=new THREE.Color(y>0?'#fff3dc':'#c99a72').lerp(new THREE.Color(y>0?'#66b4ff':'#8a6b62'),Math.min(1,Math.abs(y)*1.6));c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 for(const[x,y,z,s]of[[-24,30,-14,9],[26,24,16,6]]){const b=new THREE.Mesh(new THREE.SphereGeometry(s,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.7,4.2)}));b.position.set(x,y,z);e.add(b)}
 scene.environment=pm.fromScene(e,.02).texture;scene.environmentIntensity=.55}
load(.05);await new Promise(r=>setTimeout(r,30));
await G.buildTerrain(scene,t=>load(.05+t*.6));load(.68);await new Promise(r=>setTimeout(r));
G.lite=tier===0;G.buildSky(scene);G.buildScenery(scene,tier===0);G.buildMoments(scene,cam);G.buildTrain(scene);G.buildAnimals(scene);G.buildNight(scene);load(.86);await new Promise(r=>setTimeout(r));
const B=G.buildBike(scene);B.poseArms(0,0);
/* the oncoming motorcyclist has a simpler bike */
const other=G.buildBiker(new THREE.Group()).root;{const m=G.mat.clone();G.hazeMat(m);m.onBeforeCompile=G.mat.onBeforeCompile;m.customProgramCacheKey=G.mat.customProgramCacheKey;m.color.set('#bfd0ff');other.traverse(o=>{if(o.isMesh&&o.material===G.mat)o.material=m})}
const T=G.buildTraffic(scene,other);
const b=await G.initPhysics();load(1);
G.buildRays(scene);G.paintShade();G.buildBlobs(scene);G.packAll(scene);await G.thin(B.root,tier===2?.55:tier?.4:.28,tier?.006:.012);G.freeze();
const sun=G.sun;sun.castShadow=true;{const c=sun.shadow.camera;c.left=c.bottom=-44;c.right=c.top=44;c.near=10;c.far=320}sun.shadow.bias=-.0006;sun.shadow.normalBias=.07;sun.shadow.radius=3.2;
/* quality: a level (low, medium, high) and a live drawing size inside it */
let ratio=1,TI=G.TIERS[tier];const maxR=()=>Math.min(devicePixelRatio||1,TI.r[1],phone?1.75:2);
const applyRatio=r=>{ratio=clamp(r,Math.min(TI.r[0],maxR()),maxR());R.setPixelRatio(ratio);size()};
const setTier=(t,r)=>{tier=t;TI=G.TIERS[t];G.setLook(scene,t,B.paintMat);sun.castShadow=TI.sh>0;if(TI.sh&&sun.shadow.mapSize.x!==TI.sh){sun.shadow.mapSize.set(TI.sh,TI.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}applyRatio(r??maxR())};
/* The game is always landscape. A phone held upright gets the whole stage turned by 90 degrees; a tall window gets a wide picture. */
const app=$('#app');let W=1,H=1,rot=false;
const size=()=>{const w=innerWidth,h=innerHeight;rot=h>w&&matchMedia('(pointer:coarse)').matches;if(rot){W=h;H=w}else if(h>w*1.02){W=w;H=Math.round(Math.max(w*.5625,Math.min(h,330)))}else{W=w;H=h}
 app.style.width=W+'px';app.style.height=H+'px';app.style.transform=`translate(-50%,-50%)${rot?' rotate(90deg)':''}`;app.style.setProperty('--w',W+'px');app.style.setProperty('--h',H+'px');app.classList.toggle('short',H<470);R.setSize(W,H,false);cam.aspect=W/H;G.portrait=false;cam.updateProjectionMatrix();if(state==='ride')B.setFP(B.fp,narrow());if(state==='map')setTimeout(drawMap,30)};
/* screen point -> stage point */
const loc=e=>{if(rot)return[e.clientY,innerWidth-e.clientX];const r=app.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const narrow=()=>clamp(cam.aspect*1.38,.62,1);
addEventListener('resize',size);let state='load';const coarse=phone;setTier(tier);
const mood=k=>{opt.mood=k;store.set('mood',k);G.setMood(k,R);document.querySelectorAll('#moods button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k===k))};

/* ---------- controls ---------- */
const c={steer:0,gas:false,brake:false,rev:false,slow:undefined,auto:false,stop:false,block:undefined},keys={};let drag=null,tilt=null,tiltZero=0,tiltOn=false;
const pad=$('#pad');let lk=null,lyaw=0,lpit=0;
pad.addEventListener('pointerdown',e=>{const[x,y]=loc(e);if(!tiltOn&&coarse&&x<W*.5){if(drag)return;drag={id:e.pointerId,x,v:0};$('#knob').style.cssText=`left:${x}px;top:${y}px;opacity:1`}else{if(lk)return;lk={id:e.pointerId,x,y,a:lyaw,b:lpit}}try{pad.setPointerCapture(e.pointerId)}catch(_){}$('#hint').classList.add('off')});
pad.addEventListener('pointermove',e=>{const[x,y]=loc(e);if(drag&&e.pointerId===drag.id){const r=Math.min(110,W*.13);let d=(x-drag.x)/r;if(Math.abs(d)>1){drag.x=x-Math.sign(d)*r;d=Math.sign(d)}drag.v=d;$('#knob i').style.transform=`translateX(${d*38}px)`}
 if(lk&&e.pointerId===lk.id){const still=b.speed<.4&&!stop;lk.ty=clamp(lk.a-(x-lk.x)/W*2.9,still?-2.6:-1.5,still?2.6:1.5);lk.tp=clamp(lk.b+(y-lk.y)/H*1.3,-.5,.62)}});
for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(drag&&e.pointerId===drag.id){drag=null;$('#knob').style.opacity=0;$('#knob i').style.transform=''}if(lk&&e.pointerId===lk.id)lk=null});
const hold=(id,k)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();c[k]=true;e.classList.add('on');try{e.setPointerCapture(v.pointerId)}catch(_){}});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>{c[k]=false;e.classList.remove('on')});e.addEventListener('contextmenu',v=>v.preventDefault())};
hold('#gas','gas');hold('#brake','brake');hold('#rev','rev');
let waveT=0,waveA=0;const wave=()=>{if(waveT<=0&&state==='ride')waveT=1.7};$('#wave').addEventListener('pointerdown',e=>{e.preventDefault();wave()});
addEventListener('keydown',e=>{if(/Arrow|Space/.test(e.code)&&state==='ride')e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(state!=='ride')return;if(e.code==='KeyQ'||e.code==='KeyF')wave();if(e.code==='KeyM')openMap();if(e.code==='KeyE'||e.code==='Enter')act();if(e.code==='Escape'&&stop){rideOn();return}if(e.code==='Escape'||e.code==='KeyP')pause()});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;c.gas=c.brake=c.rev=false});
let kS=0,sm=0;
const readInput=dt=>{const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);kS+=(k-kS)*(1-Math.exp(-5*dt));let s=kS;if(drag)s=drag.v;else if(tiltOn&&tilt!==null&&Math.abs(kS)<.05){const a=tilt-tiltZero;s=clamp((Math.abs(a)<1.5?0:a-Math.sign(a)*1.5)/20,-1,1)}sm+=(s-sm)*(1-Math.exp(-10*dt));c.steer=G.dbg.force??clamp(sm,-1,1);
 return{...c,gas:G.dbg.gas??(c.gas||!!(keys.ArrowUp||keys.KeyW)),rev:G.dbg.rev??(c.rev||!!keys.KeyR),brake:G.dbg.brake??(c.brake||!!(keys.ArrowDown||keys.KeyS||keys.Space))}};

/* ---------- motion sensor: asked for before every first ride ---------- */
const limit=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const onTilt=e=>{if(e.beta===null||e.gamma===null)return;const r=Math.PI/180,be=e.beta*r,ga=e.gamma*r,a=(screen.orientation&&screen.orientation.angle)??window.orientation??0;
 const v=rot||a===90?Math.sin(be):a===270||a===-90?-Math.sin(be):Math.cos(be)*Math.sin(ga);tilt=Math.asin(clamp(v,-1,1))/r};
let perms=null,mState='prompt';const permReady=(async()=>{try{perms=window.claude?await limit(window.claude.use('permissions'),5000):null;if(perms){mState=await limit(perms.state('motion'),3000)||'unavailable'}else if(window.claude)mState='unavailable'}catch(_){mState='unavailable'}})();
const listen=async()=>{const D=window.DeviceOrientationEvent;if(!D)return false;if(D.requestPermission){try{if(await D.requestPermission()!=='granted')return false}catch(_){return false}}addEventListener('deviceorientation',onTilt);const t0=performance.now();while(tilt===null&&performance.now()-t0<1500)await new Promise(r=>setTimeout(r,60));tiltOn=tilt!==null;return tiltOn};
const say2=(h,p,btn)=>{$('#pH').textContent=h;$('#pP').textContent=p;$('#allow').hidden=!btn;if(btn)$('#allow').textContent=btn};
const blocked=()=>{say2('Motion sensor is blocked here',"This app does not let games read the phone's motion sensor. Copy the link and open it in Chrome or Safari to steer by tilting. Until then you can steer with your thumb.",'');$('#copy').hidden=false;$('#thumb').hidden=false};
const wide=()=>{if(!coarse)return;try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen({navigationUI:'hide'});p&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(_){}};
const askRide=async()=>{wide();snd.start();if(!coarse||tiltOn){begin();return}show('perm');$('#copy').hidden=$('#thumb').hidden=true;say2('Tilt your phone to steer','Turn your phone sideways. Ghat Rider needs your motion sensor. Tilt left to go left, tilt right to go right. Nothing is recorded.','Allow motion sensor');await permReady;if(mState==='unavailable'||mState==='denied')blocked()};
$('#allow').onclick=async()=>{/* iOS wants its own prompt straight from the tap */
 if(perms&&mState!=='granted'){store.set('ride',Date.now());try{await perms.request(['motion']);mState=await limit(perms.state('motion'),3000)}catch(_){mState='unavailable'}if(mState!=='granted'){blocked();return}}
 say2('Checking the sensor','Hold your phone the way you want to ride.','');if(await listen())begin();else blocked()};
$('#thumb').onclick=()=>begin();$('#copy').onclick=async()=>{const u=document.referrer&&/claude\.ai/.test(document.referrer)&&document.referrer.length>25?document.referrer:'https://claude.ai/artifact/BRgbeDyMvMtJVY9DuHH8Er';try{await navigator.clipboard.writeText(u);$('#copy').textContent='Link copied'}catch(_){$('#pP').textContent=u}};
const centre=()=>{if(tilt!==null)tiltZero=clamp(tilt,-25,25)};

/* ---------- sound: a thumping single, wind, tyre crunch, a few birds ---------- */
let wet=0,ford=null,beep=0,stop=null;const quiet=()=>stop&&stop.phase!=='slow'&&stop.e>.3;
const snd=(()=>{let A,m,eng,lp,o1,o2,wind,wg,am,crunch;const noiseBuf=()=>{const n=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return n};
 const blip=(f0,f1,t,g,type='sine',at=0)=>{if(!A)return;const o=A.createOscillator(),v=A.createGain(),T=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(f1,T+t);v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.012);v.gain.exponentialRampToValueAtTime(.0004,T+t);o.connect(v).connect(m);o.start(T);o.stop(T+t+.05)};let bird=3,nz=null,crick=0;
 return{nb:null,noise(f,Q,t,g,at=0,f1=f){if(!A||!nz)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain(),T=A.currentTime+at;s.buffer=nz;s.loop=true;b.type='bandpass';b.Q.value=Q;b.frequency.setValueAtTime(f,T);b.frequency.exponentialRampToValueAtTime(f1,T+t);v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.015);v.gain.exponentialRampToValueAtTime(.0004,T+t);s.connect(b).connect(v).connect(m);s.start(T,Math.random());s.stop(T+t+.05)},chuff(g){if(g>.004)snd.noise(620,.8,.2,g*2.2,0,260)},whistle(k){for(const[f,a,d]of[[587,0,.32],[880,.0,.32],[587,.42,1.1],[880,.42,1.1],[740,.42,1.1]])blip(f,f*.985,d,.05*k,'triangle',a);snd.noise(2400,2,1.1,.05*k,.42)},ding(){blip(1240,1236,.32,.045,'sine');blip(2480,2470,.2,.015,'sine')},bleat(){const f=430+Math.random()*190;for(let i=0;i<7;i++)blip(f*(i%2?1.09:1),f*.97,.075,.028,'sawtooth',i*.062)},cowbell(){blip(640,630,.35,.03,'square');blip(965,955,.25,.018,'square',.01)},monkey(){for(let i=0;i<4;i++)blip(430+i*70,720+i*60,.11,.05,'triangle',i*.15)},rustle(){for(let i=0;i<4;i++)snd.noise(3600,.7,.12,.07,i*.13)},sip(){for(let i=0;i<5;i++)blip(520+i*60+Math.random()*80,760+i*50,.07,.018,'triangle',i*.075);blip(1900,1700,.5,.02,'sine',.75)},click(){blip(2400,500,.035,.12,'square');blip(1500,300,.05,.1,'square',.07)},song(){const n=[[0,293.7,5],[0,440,5],[1.6,587.3,4],[3.2,659.3,3.6],[4.6,880,4.4],[4.6,220,6],[6.4,740,3.4],[8,587.3,5],[8,293.7,6],[9.6,659.3,3],[10.8,880,5],[10.8,440,6],[10.8,587.3,6],[13,987.8,3],[14.2,1174.7,5],[14.2,587.3,6],[14.2,293.7,6]];if(!A)return;for(const[a,f,d]of n){const T=A.currentTime+a,o=A.createOscillator(),v=A.createGain(),l=A.createOscillator(),lg=A.createGain();o.type='triangle';o.frequency.value=f;l.frequency.value=4.6;lg.gain.setValueAtTime(0,T);lg.gain.linearRampToValueAtTime(f*.006,T+1.1);l.connect(lg).connect(o.frequency);v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(f<450?.05:.036,T+.5);v.gain.linearRampToValueAtTime(.0001,T+d);o.connect(v).connect(m);o.start(T);l.start(T);o.stop(T+d+.1);l.stop(T+d+.1)}},start(){if(A){A.resume();return}try{A=new(window.AudioContext||webkitAudioContext)()}catch(e){return}m=A.createGain();m.gain.value=opt.mute?0:.8;m.connect(A.destination);
  eng=A.createGain();eng.gain.value=0;lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;o1=A.createOscillator();o1.type='sawtooth';o2=A.createOscillator();o2.type='square';const g2=A.createGain();g2.gain.value=.35;am=A.createGain();am.gain.value=.6;const lfo=A.createOscillator();lfo.type='sine';const lg=A.createGain();lg.gain.value=.4;lfo.connect(lg).connect(am.gain);snd.lfo=lfo;o1.connect(lp);o2.connect(g2).connect(lp);lp.connect(am).connect(eng).connect(m);o1.start();o2.start();lfo.start();
  const nb=nz=noiseBuf();wind=A.createBufferSource();wind.buffer=nb;wind.loop=true;const wf=snd.wf=A.createBiquadFilter();wf.type='bandpass';wf.Q.value=.6;wf.frequency.value=400;wg=A.createGain();wg.gain.value=0;wind.connect(wf).connect(wg).connect(m);wind.start();
  const cs=A.createBufferSource();cs.buffer=nb;cs.loop=true;cs.playbackRate.value=.7;const cf=A.createBiquadFilter();cf.type='highpass';cf.frequency.value=1500;crunch=A.createGain();crunch.gain.value=0;cs.connect(cf).connect(crunch).connect(m);cs.start();const rs=A.createBufferSource();rs.buffer=nb;rs.loop=true;rs.playbackRate.value=.55;const rf=A.createBiquadFilter();rf.type='lowpass';rf.frequency.value=820;snd.rg=A.createGain();snd.rg.gain.value=0;rs.connect(rf).connect(snd.rg).connect(m);rs.start()},
 mute(v){if(m)m.gain.value=v?0:.8},shift(){blip(170,90,.09,.12,'square')},land(k){blip(90,38,.22,.35*k)},hey(){[523,659,784].forEach((f,i)=>blip(f,f*1.02,.16,.07,'triangle',i*.09))},horn(n,soft){const f=n==='truck'?230:n==='bike'?520:380,q=soft?.05:.08;for(const k of n==='truck'?[0,.2,.34,.48]:[0,.17]){blip(f*(1+k*.5),f*(1+k*.5),.13,q,'square',k);blip(f*1.26*(1+k*.5),f*1.26*(1+k*.5),.13,q*.7,'square',k)}},bell(){[880,1320,1760].forEach((f,i)=>blip(f,f*.995,1.6,.05,'sine',i*.14))},
 update(dt,on){if(!A)return;const T=A.currentTime,r=b.rpm,f=on?24+r*46+b.throttle*6:22;o1.frequency.setTargetAtTime(f*1.5,T,.06);o2.frequency.setTargetAtTime(f*.75,T,.06);snd.lfo.frequency.setTargetAtTime(f*.5,T,.06);lp.frequency.setTargetAtTime(190+r*380+b.throttle*260,T,.08);eng.gain.setTargetAtTime(on&&!quiet()?.16+b.throttle*.09:0,T,.12);wg.gain.setTargetAtTime(on?.02+b.speed*.006+(b.ground?0:.05):.018,T,.3);snd.wf.frequency.setTargetAtTime(320+b.speed*34,T,.3);crunch.gain.setTargetAtTime(on&&b.ground?Math.min(.05,b.speed*.0032)*1:0,T,.05);
  snd.rg.gain.setTargetAtTime(on?wet*.34:0,T,.35);if(ford)crunch.gain.setTargetAtTime(Math.min(.2,.03+b.speed*.03),T,.04);if(b.vf<-.2&&(beep-=dt)<0){beep=.62;blip(980,980,.16,.045,'square')}
  const nite=G.haze.nt.value>.5;if(nite&&(crick-=dt)<0){crick=.55+Math.random()*.5;for(let i=0;i<4;i++)blip(4350,4300,.035,.007,'sine',i*.05)}bird-=dt;if(bird<0&&nite){bird=9+Math.random()*10;blip(410,385,.35,.035,'sine');blip(395,360,.6,.03,'sine',.5)}else if(bird<0){bird=(quiet()?1.5:4)+Math.random()*(quiet()?3:8);const f0=2300+Math.random()*1300;for(let i=0;i<2+Math.random()*3;i++)blip(f0*(1+Math.random()*.15),f0*.8,.13,.022,'sine',i*.17)}}}})();


/* ---------- screens ---------- */
let t=0,secI=null,toastT=0,fade=0,ended=0,far=0;
const show=n=>{state=n;document.body.dataset.s=n};
const toast=(a,d='')=>{const e=$('#toast');e.querySelector('b').textContent=a;e.querySelector('span').textContent=d;e.classList.add('on');toastT=2.8};
const paint=k=>{if(!G.LIVERIES[k])k='snow';opt.paint=k;store.set('paint',k);B.livery(k);document.querySelectorAll('#paint button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k===k))};
$('#paint').innerHTML=Object.entries(G.LIVERIES).map(([k,l])=>`<button data-k="${k}" aria-label="${l.name} paint" style="background:linear-gradient(145deg,${l.a} 52%,${l.c} 52% 62%,${l.b} 62%)"></button>`).join('');$('#paint').onclick=e=>{if(e.target.dataset.k)paint(e.target.dataset.k)};paint(opt.paint);if(document.fonts)document.fonts.load("800 84px 'Baloo 2'").then(()=>B.livery(opt.paint)).catch(()=>{});
$('#moods').innerHTML=Object.entries(G.MOODS).map(([k,m])=>`<button data-k="${k}">${m.name}</button>`).join('');$('#moods').onclick=e=>{if(e.target.dataset.k)mood(e.target.dataset.k)};
const home=()=>{if(G.mood&&G.mood!==opt.mood)G.setMood(opt.mood,R);G.train.reset();G.animals.reset();endStop();skip=null;G.dawn.reset();lyaw=lpit=0;b.place(G.roads[0],14);B.setFP(false);camMode=null;camInit=1;fork=null;c.auto=c.stop=false;$('#fork').classList.remove('on')};
const begin=()=>{home();T.reset();T.waves=0;chais=0;shots=0;b.jumps=0;ended=0;secI=null;far=0;waveT=0;centre();show('ride');B.setFP(true,narrow());bird(0);$('#hint').textContent=tiltOn?'Tilt to steer, drag to look around':coarse?'Left thumb steers, right thumb looks around':'Arrow keys: steer, accelerate, brake. R to reverse, F to wave, M for map, drag to look';$('#hint').classList.remove('off');setTimeout(()=>$('#hint').classList.add('off'),9000)};
const pause=()=>{if(state==='ride'){$('#fps').textContent=`Smoothness: ${Math.min(120,Math.round(1000/ft))} frames a second, ${TI.name.toLowerCase()} graphics`;show('pause');c.gas=c.brake=c.rev=false;document.querySelectorAll('.pedal').forEach(e=>e.classList.remove('on'))}};
$('#ride').onclick=askRide;$('#again').onclick=$('#restart').onclick=begin;$('#pauseB').onclick=pause;$('#resume').onclick=()=>{centre();show('ride')};for(const e of document.querySelectorAll('.toMenu'))e.onclick=()=>{home();show('menu')};
const lbl=()=>{$('#lite').textContent='Graphics: '+(opt.gfx==='auto'?'auto':G.TIERS[opt.gfx].name.toLowerCase());$('#mute').textContent=opt.mute?'Sound: off':'Sound: on'};$('#lite').onclick=()=>{opt.gfx=opt.gfx==='auto'?0:opt.gfx===2?'auto':opt.gfx+1;store.set('gfx',opt.gfx);setTier(opt.gfx==='auto'?(store.get('tier',null)??(phone?1:2)):opt.gfx);gov.reset();lbl()};$('#mute').onclick=()=>{opt.mute=!opt.mute;store.set('mute',opt.mute);snd.mute(opt.mute);lbl()};lbl();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

/* ---------- routes: signs at each fork, map choice, and the choice while riding ---------- */
let fork=null,mapBack='ride';
const forkOf=()=>{const r=b.road;return r.nx.length>1?r:null};
const choose=(r,id)=>{G.pick[r.id]=id;for(const e of document.querySelectorAll('[data-pick]'))e.setAttribute('aria-pressed',G.pick[e.dataset.fork]===e.dataset.pick)};
const forkBtns=r=>[...r.nx].sort((a,b)=>a.side-b.side).map(n=>`<button class="way ${n.dir}" data-fork="${r.id}" data-pick="${n.id}" aria-pressed="${G.pick[r.id]===n.id}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="${n.side<0?(n.dir==='up'?'M19 19 6 6M6 15V6h9':'M19 5 6 18M6 9v9h9'):(n.dir==='up'?'M5 19 18 6M18 15V6H9':'M5 5l13 13M18 9v9H9')}"/></svg><span><b>${n.name}</b>${n.dir==='up'?'Uphill':'Downhill'}</span></button>`).join('');
document.addEventListener('click',e=>{const w=e.target.closest('[data-pick]');if(!w||w.disabled)return;choose(G.road(w.dataset.fork),w.dataset.pick);if(state==='map')drawMap()});
const forks=()=>{const r=forkOf(),left=r?r.s1-b.s:1e9;
 if(r&&left<150&&fork!==r){fork=r;$('#ways').innerHTML=forkBtns(r);$('#fork').classList.add('on');snd.bell()}
 if(fork===r&&r){$('#forkD').textContent=`Choose your road, ${Math.max(0,Math.round(left/10)*10)} m`;
  /* leaning clearly to one side near the fork also chooses that road */
  if(left<34&&left>13&&Math.abs(c.steer)>.4){const n=r.nx.find(n=>n.side===Math.sign(c.steer));if(n&&G.pick[r.id]!==n.id)choose(r,n.id)}
  if(left<13&&!birdOn&&b.vf>.2){$('#fork').classList.remove('on');bird(1)}}
 if(b.newRoad){b.newRoad=0;if(b.road.dir)toast(b.road.name,b.road.dir==='up'?'Uphill road':'Downhill road')}};
const drawMap=()=>{const l=G.fullMap($('#mapC'),b),o=$('#mapL');o.innerHTML='';for(const h of l){const par=G.roads.find(q=>q.next.includes(h.r.id)),e=document.createElement('button');e.className='way '+h.r.dir;e.dataset.fork=par.id;e.dataset.pick=h.r.id;e.setAttribute('aria-pressed',G.pick[par.id]===h.r.id);e.innerHTML=`<span><b>${h.r.name}</b>${h.r.dir==='up'?'Uphill':'Downhill'}</span>`;const passed=state==='map'&&mapBack==='ride'&&(G.route().indexOf(b.road)>G.route().indexOf(par)||b.road===h.r||(birdOn&&fork===par));e.disabled=passed;e.style.left=h.x+'px';e.style[h.sd<0?'top':'bottom']='8px';o.append(e)}
 $('#mapT').textContent=mapBack==='ride'?`${(remain()/1000).toFixed(1)} km to Tumling`:'Plan your route to Tumling'};
const openMap=()=>{mapBack=state;show('map');c.gas=c.brake=c.rev=false;requestAnimationFrame(drawMap)};
$('#mini').onclick=openMap;$('#plan').onclick=openMap;$('#mapX').onclick=()=>{if(mapBack==='ride')centre();show(mapBack)};
const remain=()=>{let d=b.road.s1-b.s-26,r=b.road;while(r=G.nextRoad(r))d+=r.len;return Math.max(0,d)};

/* glowing arrows that show the chosen road from the sky */
const chev=(()=>{const sh=new THREE.Shape();sh.moveTo(0,1.5);sh.lineTo(2.2,-.5);sh.lineTo(2.2,-2);sh.lineTo(0,-.1);sh.lineTo(-2.2,-2);sh.lineTo(-2.2,-.5);const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#fff04a',transparent:true,side:THREE.DoubleSide,depthTest:false}),46);m.frustumCulled=false;m.visible=false;m.renderOrder=5;scene.add(m);return m})();
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),sv=new V3(),pv=new V3(),Yx=new V3(0,1,0);
const arrows=(r,s)=>{for(let i=0;i<46;i++){const a=G.ahead(r,s,14+i*10);Q.setFromAxisAngle(Yx,-a.h);sv.setScalar(1.55);M.compose(pv.set(a.x,a.y+.9,a.z),Q,sv);chev.setMatrixAt(i,M)}chev.instanceMatrix.needsUpdate=true};

/* ---------- postcards: kept on this device, one picture for each viewpoint ---------- */
const album=(()=>{const got={};for(const c of G.cards){const v=store.get('card.'+c.id,null);if(v&&v.img)got[c.id]=v}
 return{got,count:()=>Object.keys(got).length,save(id,img){got[id]={img,mood:G.dawn.t>=0?'Sunrise':G.MOODS[G.mood].name,at:Date.now()};store.set('card.'+id,got[id])}}})();G.has=id=>!!album.got[id];
const cardN=()=>{$('#album').textContent=`Postcards ${album.count()}/${G.cards.length}`};cardN();
let albumBack='menu';const openAlbum=()=>{albumBack=state;show('album');$('#aBig').hidden=true;$('#aT').textContent=`Postcards, ${album.count()} of ${G.cards.length}`;const o=$('#aL');o.innerHTML='';for(const c of G.cards){const g=album.got[c.id],e=document.createElement(g?'button':'div');e.className='pc'+(g?'':' no');const f=document.createElement('i'),n=document.createElement('b'),h=document.createElement('span');if(g){const m=document.createElement('img');m.src=g.img;m.alt='';f.append(m);e.onclick=()=>big(c)}else f.innerHTML='<svg width="30" height="26" viewBox="0 0 30 26"><path d="M4 6h5l2-3h8l2 3h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="15" cy="14" r="4.600" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';n.textContent=g?c.name:c.name;h.textContent=g?g.mood:'On '+c.hint;e.append(f,n,h);o.append(e)}};
const big=c=>{$('#aBig').hidden=false;$('#aImg').src=album.got[c.id].img;$('#aName').textContent=c.name;$('#aWhere').textContent=`${c.hint}, ${album.got[c.id].mood.toLowerCase()}`};
$('#aBig').onclick=()=>{$('#aBig').hidden=true};$('#album').onclick=$('#album2').onclick=$('#album3').onclick=openAlbum;$('#albumX').onclick=()=>show(albumBack);

/* ---------- stops: pull over for chai or a photo ---------- */
let skip=null,chais=0,shots=0,offer=null;
const spotAhead=()=>{if(stop||birdOn||b.vf<0||b.done||fade)return null;let o=null,m=58;for(const q of G.spots)if(q.road===b.road&&q!==skip){const d=q.s-b.s;if(d>5&&d<m){m=d;o=q}}return o};
const setOffer=o=>{if(o===offer)return;offer=o;$('#act').classList.toggle('on',!!o);if(o){$('#act').dataset.k=o.kind;$('#actL').textContent=o.kind==='chai'?'Stop for chai':G.has(o.id)?'New photo':'Take a photo'}};
const act=()=>{if(stop&&stop.phase==='in'){if(stop.e>.9){if(stop.o.kind==='chai')sip();else if($('#shot').hidden)shoot();else rideOn()}}else if(offer&&!stop){stop={o:offer,phase:'slow',e:0,level:1,sip:9,sips:0};setOffer(null);snd.bell();toast(stop.o.kind==='chai'?'Chai stop':stop.o.name,'Pulling over')}};
$('#act').addEventListener('pointerdown',e=>{e.preventDefault();act()});
const arrive=()=>{stop.phase='in';lyaw=lpit=0;lk=null;document.body.classList.add('still');const c=stop.o.kind==='chai';$('#chaiUI').hidden=!c;$('#photoUI').hidden=c;$('#shot').hidden=true;if(c){$('#sip').textContent='Take a sip';toast('Chai, '+stop.o.name,'Hot, sweet and full of ginger')}else toast(stop.o.name,'Drag to aim')};
const endStop=()=>{stop=null;offer=null;$('#act').classList.remove('on');document.body.classList.remove('still');G.cup.visible=false};
const rideOn=()=>{if(stop&&stop.phase==='in'){skip=stop.o;stop.phase='out';lk=null;$('#shot').hidden=true}};
$('#leave').onclick=$('#leave2').onclick=$('#shotGo').onclick=rideOn;
const sip=()=>{if(stop.sip<2.1)return;if(stop.level<=.02){stop.level=1;stop.sips=0;$('#sip').textContent='Take a sip';snd.bell();return}stop.sip=0;stop.from=stop.level;stop.to=Math.max(0,stop.level-.25);if(!stop.sips++)chais++;snd.sip()};
$('#sip').onclick=()=>stop&&stop.phase==='in'&&sip();
const shoot=()=>{if(!stop||stop.phase!=='in'||stop.e<.9)return;R.render(scene,cam);const h=cv.height*.78,w=Math.min(cv.width,h*1.5),o=document.createElement('canvas');o.width=480;o.height=320;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,0,0,480,320);const img=o.toDataURL('image/jpeg',.84),fresh=!G.has(stop.o.id);album.save(stop.o.id,img);if(fresh)shots++;cardN();snd.click();
 const f=$('#flash');f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .5s';f.style.opacity=0}));$('#shotI').src=img;$('#shotN').textContent=stop.o.name;$('#shotC').textContent=album.count()===G.cards.length?'You have every postcard!':`Postcard ${album.count()} of ${G.cards.length}`;setTimeout(()=>{if(stop&&stop.phase==='in')$('#shot').hidden=false},260)};
$('#shutter').onclick=shoot;$('#shotX').onclick=()=>{$('#shot').hidden=true};
/* called from the ride at 60 steps a second */
const stops=i=>{if(stop){const d=stop.o.s-b.s;if(stop.phase==='slow'){if(i.gas||i.rev||b.road!==stop.o.road){endStop();return}c.slow=Math.min(c.slow??99,Math.sqrt(2.7*Math.max(0,d-.2)));if(d<.9||(b.speed<.25&&d<4))arrive()}else{i.gas=i.rev=false;i.steer=0}}
 else setOffer(spotAhead())};

/* ---------- camera: rider's eyes, and a smooth trip to the sky and back ---------- */
let camInit=1,camMode=null,birdOn=false,bT=0,bDur=5.4,bFrom=0;const eye=new V3(),look=new V3(),sky=new V3(),skyL=new V3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m4=new THREE.Matrix4(),cp=new V3(),ct=new V3();let cy=0,cpit=0,croll=0,fov=60,shake=0,eY=0;
const bird=(kind)=>{birdOn=true;bT=kind?0:1.25;bDur=kind?5.6:5.4;c.auto=true;bFrom=kind;const r=b.road,a=G.ahead(r,b.s,kind?150:105),o=G.at(b.s);let ax=a.x,az=a.z,ay=a.y;if(kind){ax=a.x*.62;az=a.z}
 const H=kind?(G.portrait?285:210):(G.portrait?120:95);skyL.set(ax,ay,az);sky.set(ax*.7,ay+H,az+H*(kind?.72:1.0));arrows(r,b.s);chev.visible=true;$('#birdL').textContent=kind?`${G.nextRoad(r).name}, ${G.nextRoad(r).dir==='up'?'uphill':'downhill'}`:'To Tumling';document.body.classList.add('bird')};
const ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);
const camera=dt=>{const p=b.p,k=r=>camInit?1:1-Math.exp(-r*dt);
 if(state==='menu'||state==='perm'||(state==='map'&&mapBack==='menu')||state==='album'){const a=b.yaw+Math.PI+2.55+Math.sin(t*.13)*.3,d=G.portrait?6.6:5.6;cp.set(p.x+Math.sin(a)*d,b.vis+1.25,p.z-Math.cos(a)*d);ct.set(p.x,b.vis+(G.portrait?.5:1),p.z);if(!G.portrait){ct.x+=Math.cos(b.yaw+.4)*1.75;ct.z+=Math.sin(b.yaw+.4)*1.75}cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(ct);fov=G.portrait?52:40}
 else{let dy=b.yaw-cy;dy=Math.atan2(Math.sin(dy),Math.cos(dy));cy+=dy*k(13);cpit+=(b.pitch-cpit)*k(8);croll+=(b.lean-croll)*k(8);
  /* eye point rides with the bike body, a touch smoothed so bumps stay soft */
  const ez=.52,ey=1.64;eye.set(0,ey+b.dip*.5,ez);B.body.localToWorld(eye);if(camInit)eY=eye.y;eY+=(eye.y-eY)*k(16);eye.y=mix(eye.y,eY,.8);
  shake=Math.max(0,shake-dt*2.4);eye.y+=Math.sin(t*37)*b.speed*.00012+Math.sin(t*50)*shake*.012;
  {const f=1-Math.exp(-(lk?14:3.4)*dt);const keep=stop&&stop.phase==='in';lyaw+=((lk?lk.ty??lyaw:keep?lyaw:0)-lyaw)*f;lpit+=((lk?lk.tp??lpit:keep?lpit:0)-lpit)*f}
  const h=cy+clamp(b.rate*.42,-.2,.2)+lyaw,pt=cpit*.92-.085+lpit;look.set(eye.x+Math.sin(h)*Math.cos(pt),eye.y+Math.sin(pt),eye.z-Math.cos(h)*Math.cos(pt));m4.lookAt(eye,look,Yx);q1.setFromRotationMatrix(m4).multiply(q2.setFromAxisAngle(pv.set(0,0,1),-croll*.5));
  const f0=57+sst(9,18,b.speed)*6;let f1=f0;cam.position.copy(eye);cam.quaternion.copy(q1);
  if(stop&&stop.phase!=='slow'){stop.e=clamp(stop.e+(stop.phase==='out'?-1:1)*dt/1.7,0,1);const e=ease(stop.e),v=G.standAt(stop.o,b),h2=v.h+lyaw,p2=v.pit+lpit+(stop.sip<2.2?Math.sin(Math.PI*clamp(stop.sip/2.1,0,1))*.07:0);
   look.set(v.p.x+Math.sin(h2)*Math.cos(p2),v.p.y+Math.sin(p2),v.p.z-Math.cos(h2)*Math.cos(p2));m4.lookAt(v.p,look,Yx);q2.setFromRotationMatrix(m4);cam.position.lerpVectors(eye,v.p,e);cam.position.y+=Math.sin(e*Math.PI)*.5;cam.quaternion.copy(q1).slerp(q2,e);f1=mix(f0,v.fov,e);const fp=e<.04;if(B.fp!==fp)B.setFP(fp,narrow());
   stop.sip+=dt;if(stop.sip<2.1){stop.level=mix(stop.from,stop.to,sst(.7,1.3,stop.sip))}else if(stop.level<=.02&&stop.sips)$('#sip').textContent='One more glass';if(stop.o.kind==='chai')G.animCup(t,e,stop.sip/2.1,stop.level);
   if(stop.phase==='out'&&stop.e<=0){endStop();if(!B.fp)B.setFP(true,narrow());centre()}else if(!document.body.classList.contains('still'))document.body.classList.add('still')}
  if(birdOn){bT+=dt;const u=1.25,d=1.5,e=bT<u?ease(bT/u):bT>bDur-d?ease((bDur-bT)/d):1;m4.lookAt(sky,skyL,Yx);q2.setFromRotationMatrix(m4);
   cam.position.lerpVectors(eye,sky,e);cam.position.y+=Math.sin(e*Math.PI)*12;cam.quaternion.copy(q1).slerp(q2,sst(0,.55,e));f1=mix(f0,G.portrait?66:52,e);const fp=e<.012;if(B.fp!==fp)B.setFP(fp,narrow());chev.material.opacity=e;
   if(bT>=bDur){birdOn=false;c.auto=false;chev.visible=false;if(!B.fp)B.setFP(true,narrow());document.body.classList.remove('bird');centre()}}
  fov=camInit||birdOn||(stop&&stop.phase!=='slow')?f1:fov+(f1-fov)*k(2.2)}
 if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}camInit=0};

/* ---------- pose + dust ---------- */
let di=0,dt0=0,wa=0;
const pose=dt=>{B.root.position.set(b.p.x,b.vis,b.p.z);B.root.rotation.set(0,-b.yaw,0);B.lean.rotation.set(0,0,-b.lean);B.body.rotation.set(b.pitch,0,0);
 const st=b.steer;B.fork.rotation.set(0,-st*.36*(1-Math.min(.5,b.speed*.026)),0);wa-=(b.vf??b.speed)*dt/.35;B.fw.rotation.x=B.rw.rotation.x=wa;
 B.rider.position.y=.94+b.dip+(b.ground?0:.05)+(state==='ride'?0:Math.sin(t*2)*.004);B.rider.rotation.set(clamp(-b.pitch*.32,-.24,.24)+b.dip*-.7,0,b.lean*.18);B.man.visible=!B.fp&&!(stop&&stop.o.kind==='chai')&&cam.position.distanceToSquared(B.root.position)<2500;if(B.man.visible){const H=B.man.userData.head;H.rotation.set(.16+Math.sin(t*1.7)*.012,state==='menu'?Math.sin(t*.45)*.3+.12:stop&&stop.o.kind==='photo'?-clamp(Math.sign(stop.o.cam[1])*.75,-1,1)+Math.sin(t*.8)*.06:-st*.35,0);B.man.position.y=b.dip*.5+(state==='ride'?0:Math.sin(t*2)*.003)}
 waveT-=dt;const w=waveT>0?1:0;waveA+=(w-waveA)*(1-Math.exp(-9*dt));B.poseArms(waveA<.01?0:waveA,t);
 B.dial(b.speed*3.6,b.vf<-.15||c.rev?'R':b.speed<.3?'N':b.gear);B.root.updateMatrixWorld(true);
 dt0-=dt;if(b.ground&&b.speed>5&&dt0<0&&state==='ride'&&!B.fp){dt0=.05;const e=B.dp[di++%B.dp.length],fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw);Object.assign(e,{t:0,x:b.p.x-fx*.85,y:b.vis+.08,z:b.p.z-fz*.85,vx:fx*2.2,vy:.7+Math.random()*.7,vz:fz*2.2,s:.04+Math.random()*.04})}
 B.dp.forEach((e,i)=>{e.t+=dt;const l=e.t/.75;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;const s=l>1?0:e.s*(.5+l*1.6)*(1-l*l);sv.set(s,s,s);M.compose(pv.set(e.x,e.y,e.z),Q.identity(),sv);B.dust.setMatrixAt(i,M)});B.dust.instanceMatrix.needsUpdate=true};
const cull=()=>{{const cx=cam.position.x,cz=cam.position.z,a=TI.land,z1=a*2;for(const l of G.land){const d=Math.hypot(l.x-cx,l.z-cz)-(birdOn?90:0),n=d<a?0:d<z1?1:2;if(l.g){const w=l.g[n?1:0];if(l.m[0].geometry!==w)l.m[0].geometry=w}else if(l.n!==n){l.n=n;l.m.forEach((m,i)=>m.visible=i===n)}}for(const m of G.props)m.visible=(m.position.x-cx)**2+(m.position.z-cz)**2<(birdOn?250000:tier?44000:26000)}const x=birdOn?mix(b.p.x,skyL.x,.6):b.p.x,z=birdOn?mix(b.p.z,skyL.z,.6):b.p.z,D=birdOn?430:TI.trees,sm=birdOn?60:TI.small;for(const o of G.segs){const w=o.userData.p||(o.userData.p=G.at(o.userData.s)),d=Math.hypot(w.x-x,w.z-z);o.visible=d<D;if(o.visible)for(const m of o.children){const u=m.userData;if(u.small)m.visible=d<(u.n?sm*.8:sm);if(u.n)m.count=Math.ceil(u.n*TI.grass*(d>sm*.45?.6:1));if(u.lod){const w=u.lod[birdOn||d>(u.small||u.k[0]==='f'?TI.lod*.72:TI.lod)?1:0];if(m.geometry!==w)m.geometry=w;m.castShadow=birdOn||d<120}}}};
const drops=(()=>{const n=54,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:'#e2f8ff',emissive:'#7fc8e0',emissiveIntensity:.5,transparent:true,opacity:.85}),n);m.frustumCulled=false;scene.add(m);const p=Array.from({length:n},()=>({t:9}));let k=0;return{hit(v){const fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw);for(let q=0;q<2;q++)for(const s of[-1,1]){const r=Math.random,e=p[k++%n],a=.5+r()*.9;Object.assign(e,{t:0,x:b.p.x+fx*.8,y:b.vis+.1,z:b.p.z+fz*.8,vx:-fz*s*a*v*.45+fx*v*(.5+r()*.5),vy:1.2+r()*v*.42,vz:fx*s*a*v*.45+fz*v*(.5+r()*.5),s:.012+r()*.026})}},
 step(dt){p.forEach((e,i)=>{e.t+=dt;if(e.t<1){e.vy-=8.5*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt}const s=e.t<1?e.s*(1-e.t*.6):0;sv.set(s,s*1.3,s);M.compose(pv.set(e.x||0,e.y||0,e.z||0),Q.identity(),sv);m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true}}})();
let wt=0;const nature=dt=>{G.animWater(t,b.p.x,b.p.z);G.animSmoke(dt);G.animBirds(t,b.p.x,b.vis,b.p.z,b.yaw);drops.step(dt);if((wt-=dt)<0){wt=.2;let d=G.riverAt(b.p.x,b.p.z).d-5;for(const f of G.falls)d=Math.min(d,Math.hypot(f.x-b.p.x,f.z-b.p.z)*.8-5);wet=clamp(1-d/42,0,1)**1.6;
  const c=cam.position,L=TI.near;for(const[m,p,far]of G.near){const d2=c.distanceToSquared(p);m.visible=d2<(birdOn?620*620:far*far*L*L);const u=m.userData.lod;if(u){const at=(m.userData.at||130)*(tier===2?1:tier?.8:.62),w=u[birdOn||d2>at*at?1:0];if(m.geometry!==w)m.geometry=w}}}};
const world=()=>{G.wind.value=t;G.clouds.position.x=Math.sin(t*.01)*60;G.sky.position.copy(cam.position);G.stepSky(cam);G.riderU.value.copy(b.p);
 const d=G.haze.sunDir.value,tx=88/sun.shadow.mapSize.x,fx=b.p.x+Math.sin(b.yaw)*30,fz=b.p.z-Math.cos(b.yaw)*30;sun.target.position.set(Math.round(fx/tx)*tx,Math.round(b.vis/tx)*tx,Math.round(fz/tx)*tx);sun.position.copy(sun.target.position).addScaledVector(d,150);G.stepNight(b,cam,H*R.getPixelRatio());G.stepBlobs(!sun.castShadow,b,T);cull()};

/* ---------- speech bubble that follows a person or vehicle ---------- */
let bub=null;const say=(s,o,h)=>{bub={o,h,t:2.3};$('#bub').textContent=s};
const bubble=dt=>{const e=$('#bub');if(!bub||(bub.t-=dt)<0||birdOn){e.style.opacity=0;bub=null;return}pv.copy(bub.o.position);pv.y+=bub.h;pv.project(cam);if(pv.z>1||Math.abs(pv.x)>1.25){e.style.opacity=0;return}e.style.opacity=Math.min(1,bub.t*3);e.style.transform=`translate(${clamp((pv.x+1)/2*W,80,W-80)}px,${clamp((1-pv.y)/2*H,46,H*.62)}px) translate(-50%,-100%)`};

/* ---------- ride logic ---------- */
const ride=()=>{const i=readInput(1/60);if(stop&&stop.phase!=='slow'){i.gas=i.rev=i.brake=false;i.steer=0;i.stop=true}if(bT<3.6&&birdOn&&!bFrom)i.stop=true;b.step(i);far+=b.speed/60;c.block=b.vf<-.05?undefined:T.step(1/60,t,b,waveA,say,snd);if(stop&&stop.o.kind==='photo'){/* keep the road clear for the picture */T.next=Math.max(T.next,3);if(stop.phase!=='slow'){const v=G.standAt(stop.o,b).p;for(const o of T.veh)if(o.on)o.o.visible=Math.hypot(o.o.position.x-v.x,o.o.position.z-v.z)>16}}else for(const o of T.veh)if(o.on)o.o.visible=true;ford=G.inFord(b.s);if(ford&&b.speed>.8&&Math.random()<.5)drops.hit(b.speed);{const r=b.road,near=(r.nx.length>1&&r.s1-b.s<50)||(r.dir&&b.s-r.s0<60),bk=G.broken(b.s);c.slow=ford?5:bk>.4?6.2:near&&!i.gas?6.8:G.dawn.on&&!i.gas?(G.dawn.t>=0&&G.dawn.t<26?4.6:7):undefined;{const u=waveA,a=G.stepTrain(1/60,t,b,u,say,snd),e=G.stepAnimals(1/60,t,b,u,say,snd,toast);for(const v of[a,e])if(v!==undefined)c.slow=Math.min(c.slow??99,v)}stops(i);if(bk>.3&&b.speed>1)shake=Math.max(shake,bk*.22)}if(c.block!==undefined&&birdOn)c.block=Math.max(c.block,4);
 if(b.wentBack){b.wentBack=0;fork=null}if(b.airEvt){b.airEvt=0;shake=b.landed;snd.land(.3+b.landed*.6)}
 forks();const z=G.secAt(b.s);if(z!==secI){secI=z;if(z.name&&!birdOn&&!stop&&!(G.dawn.on&&z.name==='Kanchenjunga View')&&!(fork===b.road)){toast(z.name,Math.round(3070+b.p.y)+' m');if(/pass|village|top|view|tumling/i.test(z.name))snd.bell()}}
 if(b.lost>=1&&!fade)fade=.001;c.stop=b.done;
 if(b.done&&b.speed<.3&&!ended){ended=1;const r=G.route();$('#eVia').textContent=`${r[1].name} and ${r[3].name}`;$('#eKm').textContent=(far/1000).toFixed(1)+' km';$('#eWave').textContent=T.waves;$('#eChai').textContent=chais;$('#ePanda').textContent=G.animals.found?'Found':'Hidden';$('#eCard').textContent=`${album.count()} of ${G.cards.length}`;snd.bell();setTimeout(()=>{if(state==='ride')show('end')},900)}};
let hudT=0;const hud=dt=>{if((hudT-=dt)>0)return;hudT=tier?.05:.1;if(state==='ride'){G.miniMap($('#miniC'),b);$('#dist').textContent=(remain()/1000).toFixed(1)+' km';$('#wave').classList.toggle('near',(!!T.near||G.animals.near)&&waveT<=0)}};
/* the ride is worked out 60 times a second; screens run at 60, 90 or 120. Draw the bike between the last two steps so it always glides */
const was={x:0,y:0,z:0,yaw:0,vis:0,pitch:0,lean:0,dip:0,steer:0,ok:false},now={},keep=()=>{was.x=b.p.x;was.y=b.p.y;was.z=b.p.z;for(const k of['yaw','vis','pitch','lean','dip','steer'])was[k]=b[k];was.ok=true};
const glide=on=>{if(on){now.on=false;if(state!=='ride'||!was.ok)return;const a=clamp(ac*60,0,1),dx=b.p.x-was.x,dz=b.p.z-was.z;if(dx*dx+dz*dz>4)return;now.on=true;now.x=b.p.x;now.y=b.p.y;now.z=b.p.z;b.p.x=was.x+dx*a;b.p.y=mix(was.y,now.y,a);b.p.z=was.z+dz*a;for(const k of['yaw','vis','pitch','lean','dip','steer']){now[k]=b[k];b[k]=mix(was[k],b[k],a)}}else if(now.on){b.p.x=now.x;b.p.y=now.y;b.p.z=now.z;for(const k of['yaw','vis','pitch','lean','dip','steer'])b[k]=now[k]}};
let last=0,ac=0,ft=16;
/* the governor: watches the frame time, first trims the drawing size, then the level, and settles on a steady 30 if 60 cannot be held */
const gov=(()=>{let s=0,n=0,good=0,ban=0,raised=0,half=false;return{get half(){return half},reset(){s=n=good=0;half=false},
 tick(raw){if(raw>250||document.hidden)return;s+=Math.min(raw,120);if(++n<40)return;const a=s/n;s=n=0;const T=half?36:20.5,t=performance.now(),lo=Math.min(TI.r[0],maxR()),auto=opt.gfx==='auto';
  if(a>T){good=0;if(raised){raised=0;ban=t+90000}if(ratio>lo+.01){applyRatio(ratio*(a>T*1.7?.72:.86));return}if(auto&&tier>0){setTier(tier-1);store.set('tier',tier);return}if(!half&&a>21&&tier===0){half=true;return}}
  else if(++good>9&&t>ban&&!half&&ratio<maxR()-.01){good=0;raised=1;applyRatio(ratio*1.1)}else if(good>6)raised=0}}})();
const frame=dt=>{t+=dt;if(state==='ride'){ac=Math.min(ac+dt,.1);while(ac>=1/60){keep();ride();ac-=1/60}if(fade){fade+=dt*2.2;if(fade>=1&&b.lost){b.place(b.road,Math.max(b.road.s0+2,b.s-12));camInit=1}if(fade>=2)fade=0;$('#fade').style.opacity=fade?1-Math.abs(1-fade):0}}
 if(toastT>0&&(toastT-=dt)<=0)$('#toast').classList.remove('on');if(state!=='pause'&&!(state==='map'&&mapBack==='ride')&&!(state==='album'&&albumBack!=='menu')&&state!=='end'){glide(1);pose(dt);camera(dt)}else now.on=false;{const ev=state==='pause'||state==='map'||state==='album'?0:G.stepDawn(dt,b,R);if(ev===1)snd.song();if(ev===2&&!stop){toast('Kanchenjunga','First light, 8,586 m')}}nature(dt);world();hud(dt);bubble(dt);snd.update(dt,state==='ride');glide(0)};
let sh=0;R.shadowMap.autoUpdate=false;const loop=n=>{requestAnimationFrame(loop);if(G.manual)return;const raw=n-last;if(gov.half&&raw<30)return;last=n;const dt=Math.min(.05,raw/1000||.016);frame(dt);sh^=1;if(sun.castShadow&&(sh||tier===2&&!phone))R.shadowMap.needsUpdate=true;R.render(scene,cam);if(raw<200){ft=mix(ft,raw,.04);gov.tick(raw)}};
/* a phone that runs out of graphics memory drops the picture: say so and offer a lighter start */
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();store.set('tier',0);G.manual=1;const d=$('#lost');d.hidden=false});$('#lostB').onclick=()=>location.reload();
G.dbg={setTier,get tier(){return tier},get ratio(){return ratio},gov,applyRatio,b,c,begin,show,mood,frame,R,scene,cam,T,B,bird,wave,openMap,opt,choose,get bird_(){return birdOn},skipBird(){bT=bDur},stepOnly:n=>{for(let i=0;i<n;i++)ride()},act,rideOn,openAlbum,album,shoot,get stop_(){return stop},get offer_(){return offer},shot(){for(let i=0;i<30;i++)frame(1/60);R.shadowMap.needsUpdate=true;R.render(scene,cam)}};
mood(opt.mood);home();frame(.016);R.shadowMap.needsUpdate=true;R.render(scene,cam);G.warm(R,scene,cam);
/* first visit: time a few real frames and pick the level that this phone can hold */
if(!known&&!G.manual){const gl=R.getContext(),px=new Uint8Array(4),go=()=>{R.shadowMap.needsUpdate=sun.castShadow;R.render(scene,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};go();const t0=performance.now();let k=0;while(k<4&&performance.now()-t0<450){go();k++}const ms=(performance.now()-t0)/k;const t=ms<(phone?9:16)?2:ms<26?1:0;if(t!==tier)setTier(t);if(ms>34)applyRatio(ratio*.8);store.set('tier',tier)}
document.body.classList.add('ready');show('menu');requestAnimationFrame(loop);
/* allowing the sensor reloads the page: carry straight on */
if(Date.now()-store.get('ride',0)<60000){store.set('ride',0);await permReady;if(mState==='granted')askRide()}
})().catch(e=>window.fail(e&&e.message||e));
