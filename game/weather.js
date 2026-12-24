/* WEATHER: passing showers with a wet road, umbrellas for the villagers, and a rainbow when the sun comes back */
{
const {clamp,mix,sst}=G,K=G.K,V3=THREE.Vector3,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),R=Math.random;
const RAIN={el:33,az:-98,ray:.03,sun:'#dfe6f2',si:1.05,sky:'#c3d3ea',gnd:'#9c90a8',hi:2.15,top:'#6f97c4',mid:'#a6c3d8',hor:'#dbe4e2',glow:'#eef2f2',haze:'#abc6d6',hs:'#d5dedd',low:'#dbe6ea',k:.0021,cloud:'#c3cfe0',ex:1,hm:.8,pk:[1,1,1],nt:0};
const WETN={ray:.02,sun:'#8fa6e8',si:.8,sky:'#5168b4',gnd:'#332c5c',hi:1.35,top:'#0c1540',mid:'#1f2f6c',hor:'#3d4d90',glow:'#7f95d6',haze:'#2a3a7a',hs:'#35478c',low:'#46589c',k:.0012,cloud:'#6d7cba',ex:1.08,hm:.78,pk:[1.2,1.3,1.6],nt:1};
G.MOODS.rain=Object.assign({},G.MOODS.morning,{name:'Rain'});
G.WX={r:0,wet:0,bow:0,az:0};
G.haze.wetK={value:0};
/* the light of the moment: the chosen time of day, greyed by however hard it rains */
G.skyPal=()=>{const a=G.day.pal(),r=G.WX.r;if(r<=0)return a;const n=a.nt,w=n<=0?RAIN:n>=1?WETN:G.blendPal(RAIN,WETN,n,a);return G.blendPal(a,w,r*mix(G.day.mist>.3?.5:/hour|Sun/.test(G.day.name())?.74:.9,1,n),a)};
G.buildWeather=scene=>{
 const X=G.WX;
 /* drops: short chunky streaks that fall past the rider, moved entirely on the graphics chip */
 const N=[340,760,1250],g=new THREE.InstancedBufferGeometry(),sd=new Float32Array(N[2]*4).map(()=>R());g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('sd',new THREE.InstancedBufferAttribute(sd,4));g.instanceCount=0;
 const U={uT:{value:0},uC:{value:new V3()},uV:{value:new V3()},am:{value:0},nr:{value:1.3},nt:G.haze.nt},rain=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 sd;uniform highp float uT;uniform vec3 uC,uV;uniform float am,nr;varying vec2 q;varying float a;void main(){vec3 bx=vec3(20.,13.,20.);float sp=13.+sd.w*4.;vec3 p=sd.xyz*bx+vec3(uT*1.4,-uT*sp,0.);vec3 w=uC+mod(p-uC,bx)-bx*.5;vec3 v=w-cameraPosition;float d=length(v);vec3 dr=normalize(vec3(1.4,-sp,0.)-uV*.6),s=normalize(cross(dr,v));vec3 P=w+dr*position.y*(.34+.42*sd.w)+s*position.x*max(.0085,d*.0021);q=vec2(position.x,position.y);a=am*smoothstep(nr,nr+1.6,d)*smoothstep(11.,7.,d);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:'uniform float nt;varying vec2 q;varying float a;void main(){gl_FragColor=vec4(mix(vec3(.93,.97,1.),vec3(.62,.72,1.),nt),a*(1.-q.x*q.x)*smoothstep(0.,.35,q.y)*smoothstep(1.,.86,q.y));\n#include <colorspace_fragment>\n}'}));
 rain.frustumCulled=false;rain.renderOrder=6;rain.visible=false;scene.add(rain);
 /* snow: on the high passes a shower falls as slow, turning flakes, and a few are always in the air */
 const FN=[420,900,1500],fg=new THREE.InstancedBufferGeometry(),fsd=new Float32Array(FN[2]*4).map(()=>R());fg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));fg.setIndex([0,1,2,0,2,3]);fg.setAttribute('sd',new THREE.InstancedBufferAttribute(fsd,4));fg.instanceCount=0;
 const FU={uT:{value:0},uC:U.uC,am:{value:0},nt:G.haze.nt},flakes=new THREE.Mesh(fg,new THREE.ShaderMaterial({uniforms:FU,transparent:true,depthWrite:false,vertexShader:`attribute vec4 sd;uniform highp float uT;uniform vec3 uC;uniform float am;varying vec2 q;varying float a;void main(){vec3 bx=vec3(24.,12.,24.);float sp=1.1+sd.w*1.1;vec3 p=sd.xyz*bx+vec3(uT*.9+sin(uT*(.7+sd.x)+sd.y*40.)*.5,-uT*sp,cos(uT*(.6+sd.z)+sd.x*40.)*.5);vec3 w=uC+mod(p-uC,bx)-bx*.5;vec4 m=viewMatrix*vec4(w,1.);float d=-m.z;float s=max(.034+.05*sd.w*sd.w,d*.0034);float c=cos(uT*sd.x*3.+sd.y*6.),n=sin(uT*sd.x*3.+sd.y*6.);vec2 k=mat2(c,n,-n,c)*position.xy;m.xy+=k*s;q=position.xy;a=am*smoothstep(.6,2.,d)*smoothstep(13.,8.,d);gl_Position=projectionMatrix*m;if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:'uniform float nt;varying vec2 q;varying float a;void main(){float r=length(q);gl_FragColor=vec4(mix(mix(vec3(.74,.84,.97),vec3(1.),smoothstep(.95,.35,r)),vec3(.78,.85,1.),nt),a*smoothstep(1.,.6,r));\n#include <colorspace_fragment>\n}'}));
 flakes.frustumCulled=false;flakes.renderOrder=6;flakes.visible=false;scene.add(flakes);X.sn=0;X.hi=0;
 /* rings where drops land on the road */
 const SN=46,sg=new THREE.RingGeometry(.62,1,12).rotateX(-Math.PI/2),sm=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:'#eef8ff',transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),SN),sp=Array.from({length:SN},()=>({t:9,x:0,y:0,z:0,k:1}));sm.frustumCulled=false;sm.visible=false;sm.renderOrder=3;scene.add(sm);
 /* one umbrella shape, a colour for each villager */
 const cap=(s)=>{const a=[];for(let i=0;i<8;i++){const c=new THREE.SphereGeometry(s,3,4,i*Math.PI/4,Math.PI/4,0,1.12);a.push(c)}return a};
 const um=K.join([...cap(.66).map((c,i)=>K.mv(K.paint(c,i%2?'#ffffff':'#b9b4c6',0,.05,3),0,1.62,0,0,0,0,[1,.72,1])),...cap(.645).map(c=>{c=c.toNonIndexed();c.scale(1,1,-1);return K.mv(K.paint(c,'#8d86a3',0,0,3),0,1.612,0,0,0,0,[1,.72,1])}),K.tube([0,.74,0],[0,2.14,0],.018,'#f1e6d2',7),K.mv(K.paint(new THREE.IcosahedronGeometry(.035,1),'#ffd23e',0,0,3),0,2.16,0)]);
 const ppl=G.traffic.ppl.filter(p=>!p.stall),ub=new THREE.InstancedMesh(um,G.mat,ppl.length),cols=['#e2412f','#ffb81f','#2b8fe8','#17a598','#ff5aa0','#7a4fd0','#ff8a1f'],uk=ppl.map(()=>0);ppl.forEach((_,i)=>ub.setColorAt(i,new THREE.Color(cols[(i*3+1)%7])));ub.frustumCulled=false;ub.visible=false;ub.castShadow=false;scene.add(ub);
 /* the rainbow: a broad arch standing in the valley, and a faint second one outside it */
 const bg=new THREE.RingGeometry(.8,1.4,96,1,0,Math.PI),bu={k:{value:0}},bow=new THREE.Mesh(bg,new THREE.ShaderMaterial({uniforms:bu,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float k;varying vec2 p;vec3 sp(float x){vec3 c=mix(vec3(.62,.36,1.),vec3(.25,.55,1.),smoothstep(0.,.22,x));c=mix(c,vec3(.28,.92,.62),smoothstep(.24,.42,x));c=mix(c,vec3(1.,.93,.30),smoothstep(.44,.60,x));c=mix(c,vec3(1.,.58,.20),smoothstep(.62,.76,x));return mix(c,vec3(1.,.27,.30),smoothstep(.78,.94,x));}
 void main(){float r=length(p),x=(r-.86)/.14,y=(1.33-r)/.13;float a=smoothstep(-.12,.12,x)*smoothstep(1.1,.88,x)*.68,b=smoothstep(-.1,.3,y)*smoothstep(1.1,.7,y)*.2;vec3 c=x<1.2?sp(clamp(x,0.,1.)):sp(clamp(y,0.,1.));float f=smoothstep(.02,.5,p.y);gl_FragColor=vec4(c*1.08,(x<1.2?a:b)*f*k);\n#include <colorspace_fragment>\n}`}));bow.frustumCulled=false;bow.visible=false;bow.renderOrder=3;bow.scale.setScalar(800);scene.add(bow);

 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),v=new V3(),s=new V3(),L=new THREE.Matrix4(),pc=new V3(),vel=new V3();let phase='dry',left=26,lastR=0,skyT=0,lastM='',ev=null,evT=0,first=true,was=false,si=0,acc=0,bt=99,T=0;
 const span=(a,b)=>a+R()*(b-a);
 Object.assign(X,{reset(){phase=G.mood==='rain'?'rain':'dry';left=G.mood==='rain'?span(60,75):span(22,30);first=true;ev=null;X.r=X.wet=phase==='rain'?1:0;X.bow=0;bt=99;lastR=2},
  start(){phase='rain';left=span(38,48);ev='rain'},stop(){if(phase==='rain')left=0},
  event(){evT=0;const e=ev;ev=null;return e},peek:()=>ev,
  name:()=>X.sn>.2&&X.hi>.6&&X.r>.3?'Snowfall':X.bow>.4?'Rainbow':X.r>.4&&G.dawn.t<0?'Rain':null});Object.defineProperty(X,'phase',{configurable:true,get:()=>phase});
 /* dt: seconds, st: 'ride' | 'menu' | other, e: how far a chai or photo stop is in */
 X.step=(dt,st,b,cam,tier,e,rend)=>{T+=dt;if(st==='ride')G.day.step(dt);if(ev){if((evT+=dt)>14){ev=null;evT=0}}else evT=0;const rm=G.mood==='rain',dawn=G.dawn.on;
  if(st==='ride'){if(X.lead!==undefined){/* riding with friends: the first rider in the room has the weather */if(X.lead&&phase!=='rain'&&!dawn){X.start();left=1e9}else if(!X.lead&&phase==='rain')left=0;else left=1e9}left-=dt;const near=b.road.exit;
   if(phase==='rain'&&(left<=0||dawn)){phase='dry';left=rm?span(48,56):span(130,190);first=false;if(!dawn&&G.haze.nt.value<.5){const h=G.ahead(b.road,b.s,150,b.dir);let a=Math.atan2(h.x-b.p.x,-(h.z-b.p.z));const su=Math.atan2(G.haze.sunDir.value.x,-G.haze.sunDir.value.z),d=wrap(a-su);if(Math.abs(d)<1.05)a=su+(d<0?-1.05:1.05);X.az=a;bt=0;ev='bow'}}
   else if(phase==='dry'&&left<=0&&!b.done){if(dawn||near)left=8;else X.start()}}
  const to=st==='menu'?(rm?1:0):phase==='rain'?1:0,sp1=st==='menu'?1.2:dawn?3:6;X.r=clamp(X.r+Math.sign(to-X.r)*Math.min(Math.abs(to-X.r),dt/sp1),0,1);
  X.wet=st==='menu'?X.r:clamp(X.wet+(X.r>.25?dt/9:-dt/50),0,1);G.haze.wetK.value=X.wet;
  bt+=dt;X.bow=st==='menu'||dawn?Math.max(0,X.bow-dt*2):sst(1.5,8,bt)*sst(58,48,bt)*(1-G.haze.nt.value)*(G.mood==='mist'?.7:1);if(X.r>.98)X.bow=0;
  G.skyU.cv.value=X.r;
  /* light: only touched while it is changing. The sunrise reads G.skyPal itself */
  if(dawn)lastR=-1;else if(G.day.dirty&&(skyT+=dt)>.12||lastM!==G.mood||Math.abs(X.r-lastR)>.006||(X.r!==lastR&&(X.r===0||X.r===1))){G.applyPal(G.skyPal(),rend);G.day.dirty=skyT=0;lastR=X.r;lastM=G.mood}
  /* above the snow line the same shower is snow */
  {const y=st==='menu'?-1e9:b.p.y,to=sst(-34,-6,y-(G.region.pal.snow??1e9));X.hi+=(to-X.hi)*(1-Math.exp(-.5*dt));X.sn=X.hi*Math.max(X.r,.38);flakes.visible=X.sn>.02;if(flakes.visible){fg.instanceCount=Math.ceil(FN[tier]*(.15+.85*X.sn));FU.uT.value=T;FU.am.value=Math.min(1,.55+X.sn*.5)*sst(0,.12,X.sn);cam.getWorldDirection(v);const cp=cam.position;U.uC.value.set(cp.x+v.x*7,cp.y+1,cp.z+v.z*7)}}
  /* drops */
  rain.visible=X.r*(1-X.hi)>.02;if(rain.visible){g.instanceCount=Math.ceil(N[tier]*(.25+.75*X.r));U.uT.value=T;const cp=cam.position;if(was&&dt>0){vel.copy(cp).sub(pc).divideScalar(dt);if(vel.length()>30)vel.set(0,0,0);U.uV.value.lerp(vel,.2)}pc.copy(cp);cam.getWorldDirection(v);U.uC.value.set(cp.x+v.x*5,cp.y+1.5,cp.z+v.z*5);U.am.value=X.r*(1-X.hi)*mix(.8,.62,G.haze.nt.value);U.nr.value=mix(1.2,4.6,e)}was=rain.visible;
  sm.visible=X.r*(1-X.hi)>.1&&st!=='menu';if(sm.visible){acc+=dt*X.r*(tier?95:55);while(acc>1){acc--;const q=sp[si++%SN],a=G.ahead(b.road,b.s,1.5+R()*R()*17,b.dir),u=(R()-.5)*6.4;q.t=0;q.x=a.x+Math.cos(a.h)*u;q.y=a.y+.035;q.z=a.z+Math.sin(a.h)*u;q.k=.7+R()*.7}Q.identity();for(let i=0;i<SN;i++){const q=sp[i];q.t+=dt;const l=q.t/.36,z=l<1?(.03+l*.14)*q.k:0;M.compose(v.set(q.x,q.y,q.z),Q,s.set(z,1,z));sm.setMatrixAt(i,M)}sm.instanceMatrix.needsUpdate=true}
  /* umbrellas pop open one after another */
  const open=X.r>.3;let any=false;ppl.forEach((p,i)=>{uk[i]=clamp(uk[i]+(open&&X.r>.3+(i%5)*.12?dt*3.2:-dt*1.6),0,1);if(uk[i]>0)any=true});ub.visible=any;if(any){ppl.forEach((p,i)=>{const k=p.g.visible?uk[i]:0;if(!k){M.makeScale(0,0,0)}else{const o=k<1?1+Math.sin(k*Math.PI)*.18:1,f=k*o;p.g.updateMatrix();Q.setFromEuler(E.set(.10,0,-.05+Math.sin(T*1.3+i)*.03));L.compose(v.set(-.33,.06,-.27),Q,s.set(Math.max(.05,f),mix(.86,1,k),Math.max(.05,f)));M.multiplyMatrices(p.g.matrix,L)}ub.setMatrixAt(i,M)});ub.instanceMatrix.needsUpdate=true}
  /* rainbow */
  bow.visible=X.bow>.01;if(bow.visible){bu.k.value=X.bow;const a=X.az;bow.position.set(cam.position.x+Math.sin(a)*1500,cam.position.y-215,cam.position.z-Math.cos(a)*1500);bow.rotation.set(0,-a,0)}
 }};
}
