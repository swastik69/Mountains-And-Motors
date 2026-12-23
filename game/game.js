/* GAME: loop, camera, controls, sound, screens */
(async()=>{
const {clamp,mix,sst}=G,$=q=>document.querySelector(q),V3=THREE.Vector3;
const load=t=>{$('#bar i').style.width=Math.round(t*100)+'%'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('gr2.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('gr2.'+k,JSON.stringify(v))}catch(e){}}};
const opt={mood:store.get('mood','morning'),easy:store.get('easy',true),lite:store.get('lite',false),mute:store.get('mute',false)};if(!G.MOODS[opt.mood])opt.mood='morning';
const cv=$('#gl');let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){throw new Error('This browser could not start 3D graphics (WebGL).')}
R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.3,9000);
/* soft studio-like reflections for paint and metal */
{const e=new THREE.Scene(),pm=new THREE.PMREMGenerator(R),g=new THREE.SphereGeometry(50,24,16),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50,k=new THREE.Color(y>0?'#fff3dc':'#c99a72').lerp(new THREE.Color(y>0?'#66b4ff':'#8a6b62'),Math.min(1,Math.abs(y)*1.6));c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 for(const[x,y,z,s]of[[-24,30,-14,9],[26,24,16,6]]){const b=new THREE.Mesh(new THREE.SphereGeometry(s,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.7,4.2)}));b.position.set(x,y,z);e.add(b)}
 scene.environment=pm.fromScene(e,.02).texture;scene.environmentIntensity=.55}
load(.05);await new Promise(r=>setTimeout(r,30));
G.buildSky0=0;await G.buildTerrain(scene,t=>load(.05+t*.55));load(.65);await new Promise(r=>setTimeout(r));
G.buildSky(scene);G.buildScenery(scene,opt.lite);load(.8);await new Promise(r=>setTimeout(r));
const B=G.buildBike(scene);const b=await G.initPhysics();load(1);b.place(16);
const sun=G.sun;sun.castShadow=true;{const c=sun.shadow.camera;c.left=c.bottom=-44;c.right=c.top=44;c.near=10;c.far=320}sun.shadow.bias=-.0006;sun.shadow.normalBias=.07;sun.shadow.radius=3.2;
let q=0;const quality=()=>{const lv=opt.lite?2:q;R.setPixelRatio(Math.min(devicePixelRatio||1,[2,1.5,1.15,1][lv]));sun.castShadow=lv<3;const sz=lv<2?2048:1024;if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}size()};
const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;G.portrait=h>w;cam.updateProjectionMatrix()};
addEventListener('resize',size);quality();
const mood=k=>{opt.mood=k;store.set('mood',k);G.setMood(k,R);document.querySelectorAll('#moods button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k===k))};

/* ---------- controls ---------- */
const c={steer:0,gas:false,brake:false,easy:opt.easy,pace:11,stop:false},keys={};let drag=null,tilt=null;
const pad=$('#pad');
pad.addEventListener('pointerdown',e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX,v:0};try{pad.setPointerCapture(e.pointerId)}catch(_){}$('#knob').style.cssText=`left:${e.clientX}px;top:${e.clientY}px;opacity:1`;$('#hint').classList.add('off')});
pad.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const r=Math.min(120,innerWidth*.2);let d=(e.clientX-drag.x)/r;if(Math.abs(d)>1){drag.x=e.clientX-Math.sign(d)*r;d=Math.sign(d)}drag.v=d;$('#knob i').style.transform=`translateX(${d*38}px)`});
for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(drag&&e.pointerId===drag.id){drag=null;$('#knob').style.opacity=0;$('#knob i').style.transform=''}});
const hold=(id,k)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();c[k]=true;e.classList.add('on');try{e.setPointerCapture(v.pointerId)}catch(_){}});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>{c[k]=false;e.classList.remove('on')});e.addEventListener('contextmenu',v=>v.preventDefault())};
hold('#gas','gas');hold('#brake','brake');
const gear=d=>{const g=clamp(b.gear+d,1,5);if(g!==b.gear){b.gear=g;snd.shift()}};$('#gu').onclick=()=>gear(1);$('#gd').onclick=()=>gear(-1);
addEventListener('keydown',e=>{keys[e.code]=1;if(/Arrow|Space/.test(e.code)&&state==='ride')e.preventDefault();if(state!=='ride')return;if(e.code==='KeyE')gear(1);if(e.code==='KeyQ')gear(-1);if(e.code==='Escape'||e.code==='KeyP')pause()});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;c.gas=c.brake=false});
let kSteer=0;
const readInput=dt=>{const k=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);kSteer+=(k-kSteer)*(1-Math.exp(-6*dt));let s=kSteer;if(drag)s=drag.v;else if(tilt!==null&&Math.abs(kSteer)<.05)s=clamp((Math.abs(tilt)<2?0:tilt-Math.sign(tilt)*2)/22,-1,1);c.steer=G.dbg.force??clamp(s,-1,1);
 return{...c,gas:c.gas||!!(keys.ArrowUp||keys.KeyW),brake:c.brake||!!(keys.ArrowDown||keys.KeyS||keys.Space)}};
/* tilt works only where the viewer allows motion (a phone browser, not inside the Claude app) */
const onTilt=e=>{if(e.gamma===null)return;const a=(screen.orientation&&screen.orientation.angle)||0;tilt=a===90?e.beta:a===270||a===-90?-e.beta:e.gamma};
(async()=>{try{if(!('DeviceOrientationEvent'in window)||!matchMedia('(pointer:coarse)').matches)return;const P=window.claude&&await window.claude.use('permissions');const st=P?await P.state('motion'):'granted';if(st==='unavailable'||st==='denied')return;
 const e=$('#tilt');e.hidden=false;e.onclick=async()=>{try{if(P&&st!=='granted')await P.request(['motion']);const D=DeviceOrientationEvent;if(D.requestPermission&&await D.requestPermission()!=='granted')throw 0;addEventListener('deviceorientation',onTilt);e.textContent='Checking tilt…';setTimeout(()=>{e.textContent=tilt===null?'Tilt not available here':'Tilt steering on'},1200)}catch(_){e.textContent='Tilt not available here'}}}catch(_){}})();

/* ---------- sound: a thumping single, wind, tyre crunch, a few birds ---------- */
const snd=(()=>{let A,m,eng,lp,o1,o2,wind,wg,am,crunch;const noiseBuf=()=>{const n=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return n};
 const blip=(f0,f1,t,g,type='sine',at=0)=>{if(!A)return;const o=A.createOscillator(),v=A.createGain(),T=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(f1,T+t);v.gain.setValueAtTime(0,T);v.gain.linearRampToValueAtTime(g,T+.012);v.gain.exponentialRampToValueAtTime(.0004,T+t);o.connect(v).connect(m);o.start(T);o.stop(T+t+.05)};let bird=3;
 return{start(){if(A){A.resume();return}try{A=new(window.AudioContext||webkitAudioContext)()}catch(e){return}m=A.createGain();m.gain.value=opt.mute?0:.8;m.connect(A.destination);
  eng=A.createGain();eng.gain.value=0;lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;o1=A.createOscillator();o1.type='sawtooth';o2=A.createOscillator();o2.type='square';const g2=A.createGain();g2.gain.value=.35;am=A.createGain();am.gain.value=.6;const lfo=A.createOscillator();lfo.type='sine';const lg=A.createGain();lg.gain.value=.4;lfo.connect(lg).connect(am.gain);snd.lfo=lfo;o1.connect(lp);o2.connect(g2).connect(lp);lp.connect(am).connect(eng).connect(m);o1.start();o2.start();lfo.start();
  const nb=noiseBuf();wind=A.createBufferSource();wind.buffer=nb;wind.loop=true;const wf=snd.wf=A.createBiquadFilter();wf.type='bandpass';wf.Q.value=.6;wf.frequency.value=400;wg=A.createGain();wg.gain.value=0;wind.connect(wf).connect(wg).connect(m);wind.start();
  const cs=A.createBufferSource();cs.buffer=nb;cs.loop=true;cs.playbackRate.value=.7;const cf=A.createBiquadFilter();cf.type='highpass';cf.frequency.value=1500;crunch=A.createGain();crunch.gain.value=0;cs.connect(cf).connect(crunch).connect(m);cs.start()},
 mute(v){if(m)m.gain.value=v?0:.8},shift(){blip(170,90,.09,.12,'square')},land(k){blip(90,38,.22,.35*k)},bell(){[880,1320,1760].forEach((f,i)=>blip(f,f*.995,1.6,.05,'sine',i*.14))},
 update(dt,on){if(!A)return;const T=A.currentTime,r=b.rpm,f=on?24+r*46+b.throttle*6:22;o1.frequency.setTargetAtTime(f*1.5,T,.06);o2.frequency.setTargetAtTime(f*.75,T,.06);snd.lfo.frequency.setTargetAtTime(f*.5,T,.06);lp.frequency.setTargetAtTime(190+r*380+b.throttle*260,T,.08);eng.gain.setTargetAtTime(on?.16+b.throttle*.09:0,T,.12);wg.gain.setTargetAtTime(on?.02+b.speed*.006+(b.ground?0:.05):.018,T,.3);snd.wf.frequency.setTargetAtTime(320+b.speed*34,T,.3);crunch.gain.setTargetAtTime(on&&b.ground?Math.min(.05,b.speed*.0032)*(b.off?1.7:1):0,T,.05);
  bird-=dt;if(bird<0){bird=4+Math.random()*8;const f0=2300+Math.random()*1300;for(let i=0;i<2+Math.random()*3;i++)blip(f0*(1+Math.random()*.15),f0*.8,.13,.022,'sine',i*.17)}}}})();

/* ---------- screens ---------- */
let state='menu',t=0,secI=-1,toastT=0,fade=0,ended=0;
const show=n=>{state=n;document.body.dataset.s=n};
const toast=(a,d='')=>{const e=$('#toast');e.querySelector('b').textContent=a;e.querySelector('span').textContent=d;e.classList.add('on');toastT=2.6};
const setMode=v=>{opt.easy=c.easy=v;store.set('easy',v);document.querySelectorAll('#mode button').forEach(e=>e.setAttribute('aria-pressed',(e.dataset.k==='easy')===v));document.body.dataset.m=v?'easy':'rider';$('#modeNote').textContent=v?'The bike cruises by itself. Slide your thumb to steer and enjoy the view.':'You work the throttle, brake and five gears. Slide your thumb to steer.'};
$('#moods').innerHTML=Object.entries(G.MOODS).map(([k,m])=>`<button data-k="${k}">${m.name}</button>`).join('');
$('#moods').onclick=e=>{if(e.target.dataset.k)mood(e.target.dataset.k)};$('#mode').onclick=e=>{if(e.target.dataset.k)setMode(e.target.dataset.k==='easy')};
const begin=()=>{snd.start();b.place(16);b.jumps=0;b.best=0;secI=-1;ended=0;c.stop=false;show('ride');camInit=1;$('#hint').classList.remove('off');setTimeout(()=>$('#hint').classList.add('off'),6000)};
const pause=()=>{if(state==='ride'){show('pause');c.gas=c.brake=false}};
$('#ride').onclick=begin;$('#again').onclick=begin;$('#restart').onclick=begin;$('#pauseB').onclick=pause;$('#resume').onclick=()=>show('ride');for(const e of document.querySelectorAll('.toMenu'))e.onclick=()=>{b.place(16);show('menu')};
const lbl=()=>{$('#lite').textContent=opt.lite?'Graphics: light':'Graphics: full';$('#mute').textContent=opt.mute?'Sound: off':'Sound: on'};$('#lite').onclick=()=>{opt.lite=!opt.lite;store.set('lite',opt.lite);quality();lbl()};$('#mute').onclick=()=>{opt.mute=!opt.mute;store.set('mute',opt.mute);snd.mute(opt.mute);lbl()};lbl();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

/* ---------- camera ---------- */
let camInit=1;const cp=new V3(),ct=new V3(),want=new V3(),look=new V3();let cy=0,cpit=0,fov=58,shake=0;
const camera=(dt)=>{const p=b.p,k=r=>camInit?1:1-Math.exp(-r*dt);
 if(state==='menu'){const a=b.yaw+Math.PI+2.55+Math.sin(t*.13)*.3,d=G.portrait?6.6:5.6;want.set(p.x+Math.sin(a)*d,b.vis+(G.portrait?1.0:1.25),p.z-Math.cos(a)*d);look.set(p.x,b.vis+(G.portrait?.5:1.0),p.z);if(!G.portrait){look.x+=Math.cos(b.yaw+.4)*1.5;look.z+=Math.sin(b.yaw+.4)*1.5}cp.copy(want);ct.copy(look);fov=G.portrait?52:40}
 else{let dy=b.yaw-cy;dy=Math.atan2(Math.sin(dy),Math.cos(dy));cy+=dy*k(3.6);cpit+=(clamp(b.pitch,-.42,.34)-cpit)*k(2.6);
  const D=G.portrait?5.5:5.2,H=G.portrait?2.45:2.1,fx=Math.sin(cy),fz=-Math.cos(cy);
  want.set(p.x-fx*D,b.vis+H-Math.sin(cpit)*D*.82,p.z-fz*D);const gh=G.H(want.x,want.z)+1.25;if(want.y<gh)want.y=gh;
  look.set(p.x+fx*5,b.vis+1.15+Math.sin(cpit)*5*.8,p.z+fz*5);
  if(camInit){cp.copy(want);ct.copy(look)}cp.x+=(want.x-cp.x)*k(11);cp.z+=(want.z-cp.z)*k(11);cp.y+=(want.y-cp.y)*k(6);ct.x+=(look.x-ct.x)*k(12);ct.z+=(look.z-ct.z)*k(12);ct.y+=(look.y-ct.y)*k(7);
  fov+=((G.portrait?66:54)+sst(8,24,b.speed)*12-fov)*k(2.5)}
 shake=Math.max(0,shake-dt*2.4);const rum=(b.ground&&state==='ride'?b.speed*.0007*(b.off?2.4:1):0)+shake*.09;
 cam.position.set(cp.x+Math.sin(t*41)*rum,cp.y+Math.sin(t*53)*rum,cp.z);cam.lookAt(ct);cam.rotateZ(state==='menu'?0:-b.lean*.1);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}camInit=0};

/* ---------- pose + dust ---------- */
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),sv=new V3();let di=0,dt0=0,wa=0;
const pose=dt=>{B.root.position.set(b.p.x,b.vis,b.p.z);B.root.rotation.set(0,-b.yaw,0);B.lean.rotation.set(0,0,-b.lean);B.body.rotation.set(b.pitch,0,0);
 const st=b.steer;B.fork.rotation.set(0,-st*.34*(1-Math.min(.6,b.speed*.035)),0);wa-=b.speed*dt/.35;B.fw.rotation.x=wa;B.rw.rotation.x=wa;
 B.rider.position.y=.94+b.dip+(b.ground?0:.05)+(state==='ride'?0:Math.sin(t*2)*.004);B.rider.rotation.set(clamp((b.acc||0)*-.012-b.pitch*.32-(b.ground?0:.1),-.24,.24)+b.dip*-.7,0,b.lean*.18);B.head.rotation.set(clamp(-b.pitch*.3,-.2,.2),-st*.35,b.lean*.45);
 dt0-=dt;if(b.ground&&b.speed>5&&dt0<0&&state==='ride'){dt0=.05;const e=B.dp[di++%B.dp.length],fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw);Object.assign(e,{t:0,x:b.p.x-fx*.85,y:b.vis+.08,z:b.p.z-fz*.85,vx:fx*2.2+(Math.random()-.5)*1.4,vy:.7+Math.random()*.7,vz:fz*2.2+(Math.random()-.5)*1.4,s:.03+Math.min(.05,b.speed*.003)+Math.random()*.03+b.landed*.14});b.landed*=.6}
 B.dp.forEach((e,i)=>{e.t+=dt;const l=e.t/.75;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;e.vy*=.96;const s=l>1?0:e.s*(.5+l*1.6)*(1-l*l);sv.set(s,s,s);M.compose(ct2.set(e.x,e.y,e.z),Q,sv);B.dust.setMatrixAt(i,M)});B.dust.instanceMatrix.needsUpdate=true};
const ct2=new V3();
const cull=()=>{const x=b.p.x,z=b.p.z;for(const o of G.segs){const w=o.userData.p||(o.userData.p=G.at(o.userData.s)),d=Math.hypot(w.x-x,w.z-z);o.visible=d<(opt.lite||q>1?260:400);if(o.visible)for(const m of o.children)if(m.userData.small)m.visible=d<(opt.lite||q>1?95:150)}};
const world=()=>{G.wind.value=t;G.clouds.rotation.y=0;G.clouds.position.x=Math.sin(t*.01)*60;G.sky.position.copy(cam.position);
 const d=G.haze.sunDir.value,tx=88/sun.shadow.mapSize.x,fx=b.p.x+Math.sin(cy||b.yaw)*22,fz=b.p.z-Math.cos(cy||b.yaw)*22;sun.target.position.set(Math.round(fx/tx)*tx,Math.round(b.vis/tx)*tx,Math.round(fz/tx)*tx);sun.position.copy(sun.target.position).addScaledVector(d,150);cull()};

/* ---------- ride logic ---------- */
const ride=()=>{const i=readInput(1/60);b.step(i);if(b.airEvt){b.airEvt=0;shake=b.landed;snd.land(.4+b.landed*.6);if(b.lastAir>.45)toast('Airborne',b.lastAir.toFixed(1)+' s')}else if(b.landed>.25&&shake<.1){shake=b.landed*.6}
 const q=G.secAt(b.s),j=G.sections.indexOf(q);if(j!==secI){secI=j;if(q.name){toast(q.name,Math.round(3070+b.p.y)+' m');if(/pass|village|top/i.test(q.name))snd.bell()}}
 if(b.lost>=1&&!fade)fade=.001;if(b.s>G.LEN-34)c.stop=true;
 if(c.stop&&b.speed<.3&&!ended){ended=1;$('#eTop').textContent=Math.round(3070+b.p.y)+' m';$('#eDown').textContent=Math.round(G.at(16).y-b.p.y)+' m';$('#eAir').textContent=b.best?b.best.toFixed(1)+' s':'None';snd.bell();setTimeout(()=>show('end'),700)}};
const hud=()=>{$('#spd').textContent=Math.round(b.speed*3.6);$('#alt').textContent=Math.round(3070+b.p.y)+' m';$('#prog i').style.width=clamp(b.s/(G.LEN-34)*100,0,100)+'%';$('#gn').textContent=b.gear};
let last=0,ac=0,ft=16,fc=0;
const frame=dt=>{t+=dt;if(state==='ride'){ac=Math.min(ac+dt,.1);while(ac>=1/60){ride();ac-=1/60}if(fade){fade+=dt*2.4;if(fade>=1&&b.lost){b.place(Math.max(16,b.s-14));camInit=1}if(fade>=2)fade=0;$('#fade').style.opacity=fade?1-Math.abs(1-fade):0}}
 if(toastT>0&&(toastT-=dt)<=0)$('#toast').classList.remove('on');if(state!=='pause'){pose(dt);camera(dt)}world();hud();snd.update(dt,state==='ride')};
const loop=n=>{requestAnimationFrame(loop);if(G.manual)return;const dt=Math.min(.05,(n-last)/1000||.016),raw=n-last;last=n;frame(dt);R.render(scene,cam);
 if(raw<200)ft=mix(ft,raw,.04);if(++fc>110&&!opt.lite&&q<3&&ft>27){q++;fc=0;ft=18;quality()}};
mood(opt.mood);setMode(opt.easy);
G.dbg={b,c,begin,show,mood,setMode,frame,R,scene,cam,stepOnly:n=>{for(let i=0;i<n;i++)ride()},shot(){camInit=1;frame(.001);for(let i=0;i<2;i++)frame(.001);R.render(scene,cam)},opt};
frame(.016);R.render(scene,cam);document.body.classList.add('ready');show('menu');requestAnimationFrame(loop);
})().catch(e=>window.fail(e&&e.message||e));
