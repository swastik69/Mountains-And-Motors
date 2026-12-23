/* TOY TRAIN: a narrow track beside Chitrey road, two tunnels, a level crossing, and a little steam train full of waving people */
{
const {clamp,mix,sst,rnd}=G,K=G.K,V3=THREE.Vector3,S=n=>G.sec(n).s0,J=a=>K.join(a);
/* ---------- the line: out of the cliff, along the village, over the road, away into the wood ---------- */
const s0=G.falls.find(f=>f.name==='Silver Falls').s+19,sc=S('Chitrey fork')-14,s1=S('Chitrey fork')+15,U=8.4,raw=[];
const uAt=s=>{let u=U+(1-sst(s0-2,s0+26,s))*5;const t=clamp((s-(sc-20))/40,0,1);return mix(u,-U,t*t*(3-2*t))};
for(let s=s0;s<=s1;s+=2){const q=G.at(s),u=uAt(s);raw.push([q.x+Math.cos(q.h)*u,q.y,q.z+Math.sin(q.h)*u])}
{const a=raw[0],b=raw[2],l=Math.hypot(a[0]-b[0],a[2]-b[2]),dx=(a[0]-b[0])/l,dz=(a[2]-b[2])/l,pre=[];for(let i=13;i>0;i--)pre.push([a[0]+dx*i*2,a[1]-i*.02,a[2]+dz*i*2]);raw.unshift(...pre)}
{const n=raw.length,a=raw[n-3],b=raw[n-1];let h=Math.atan2(b[0]-a[0],-(b[2]-a[2])),x=b[0],z=b[2];const y=b[1];for(let i=1;i<=46;i++){if(i<19)h-=.074;x+=Math.sin(h)*2;z-=Math.cos(h)*2;raw.push([x,y+Math.min(i,16)*.02,z])}}
for(let q=0;q<5;q++)for(let i=1;i<raw.length-1;i++)raw[i][1]=(raw[i-1][1]+raw[i][1]*2+raw[i+1][1])/4;
const L=G.rail={x:[],y:[],z:[],h:[],n:0};{let c=0,nx=0;for(let i=0;i<raw.length-1;i++){const a=raw[i],b=raw[i+1],d=Math.hypot(b[0]-a[0],b[2]-a[2]);while(nx<c+d){const t=(nx-c)/d;L.x.push(mix(a[0],b[0],t));L.y.push(mix(a[1],b[1],t));L.z.push(mix(a[2],b[2],t));nx+=1}c+=d}L.n=L.x.length;for(let i=0;i<L.n;i++){const a=Math.max(0,i-2),b=Math.min(L.n-1,i+2);L.h.push(Math.atan2(L.x[b]-L.x[a],-(L.z[b]-L.z[a])))}}
const at=a=>{const f=clamp(a,0,L.n-1.001),i=f|0,t=f-i;let dh=L.h[i+1]-L.h[i];dh=Math.atan2(Math.sin(dh),Math.cos(dh));return{x:mix(L.x[i],L.x[i+1],t),y:mix(L.y[i],L.y[i+1],t),z:mix(L.z[i],L.z[i+1],t),h:L.h[i]+dh*t}};
let bx=[1e9,-1e9,1e9,-1e9];for(let i=0;i<L.n;i++){bx=[Math.min(bx[0],L.x[i]),Math.max(bx[1],L.x[i]),Math.min(bx[2],L.z[i]),Math.max(bx[3],L.z[i])]}
const nr={d:0,i:0},near=(x,z)=>{nr.d=1e9;if(x<bx[0]-12||x>bx[1]+12||z<bx[2]-12||z>bx[3]+12)return nr;for(let i=0;i<L.n;i++){const d=(x-L.x[i])**2+(z-L.z[i])**2;if(d<nr.d){nr.d=d;nr.i=i}}nr.d=Math.sqrt(nr.d);return nr};
/* tunnels start where the hill is tall enough to hide a train */
let A0=26,A1=L.n-26;
{const top=i=>G.H(L.x[i],L.z[i])-L.y[i];G.railH=null;for(let i=26;i>12;i--)if(top(i)>4.6){A0=i;break}for(let i=L.n-60;i<L.n-22;i++){A1=i;if(top(i)>4.4)break}}
L.A0=A0;L.A1=A1;L.sc=sc;L.ac=(()=>{const q=G.at(sc);return near(q.x,q.z).i})();
const arcOf=s=>{const q=G.at(clamp(s,s0,s1)),u=uAt(clamp(s,s0,s1));return near(q.x+Math.cos(q.h)*u,q.z+Math.sin(q.h)*u).i};
G.onRail=(x,z,r)=>{const q=near(x,z);return q.d<r&&q.i>A0-3&&q.i<A1+3};
G.railH=(x,z,h,D)=>{const q=near(x,z);if(q.d>7||q.i<A0||q.i>A1)return h;return mix(h,L.y[q.i]-.3,sst(6.4,2.6,q.d)*sst(4.9,6.3,D))};
G.railSide=s=>s>s0-6&&s<s1+20?Math.sign(uAt(clamp(s,s0,s1))):0;
const gate=G.gates=[{road:G.road('B'),s:sc,closed:false,pad:9}];

/* ---------- models ---------- */
const BL='#2f7fe0',DB='#24418f',CR='#fff3da',RD='#e2412f',GO='#ffc02e',DK='#3a3550',ST='#d9d5e6';
const wheel=(x,z,r=.3)=>[K.cyl(r,r,.12,16,DK,x,r,z,0,0,Math.PI/2),K.cyl(r*.62,r*.62,.15,12,RD,x,r,z,0,0,Math.PI/2)];
const ball=(r,c,x,y,z,d=1,s=[1,1,1])=>K.mv(K.paint(new THREE.IcosahedronGeometry(r,d),c,0,.12,3),x,y,z,0,0,0,s);
const loco=()=>J([K.box(1.25,.22,3.5,DK,0,.52,0),K.cyl(.5,.5,2.1,24,BL,0,1.12,-.55,Math.PI/2),K.cyl(.54,.54,.42,24,DK,0,1.12,-1.7,Math.PI/2),K.cyl(.4,.4,.1,20,ST,0,1.12,-1.93,Math.PI/2),ball(.07,GO,0,1.12,-2,1),
 ...[-1,1].map(s=>K.box(.34,.72,1.5,BL,s*.52,1.0,-.35)),...[-1,1].map(s=>K.box(.03,.08,1.3,GO,s*.7,1.2,-.35)),...[-.95,-.1].map(z=>K.cyl(.515,.515,.07,24,GO,0,1.12,z-.35,Math.PI/2)),
 K.cyl(.17,.13,.62,16,DK,0,1.85,-1.62),K.cyl(.24,.17,.16,16,'#e08a3c',0,2.2,-1.62),K.cyl(.2,.24,.34,16,GO,0,1.72,-.7),ball(.2,GO,0,1.9,-.7,2,[1,.7,1]),
 K.box(1.5,.85,1.35,BL,0,1.05,1.05),K.box(1.5,.12,.12,CR,0,1.5,.42),...[-1,1].flatMap(s=>[-1,1].map(z=>K.box(.1,.75,.1,BL,s*.68,1.85,1.05+z*.58))),K.box(1.78,.12,1.75,RD,0,2.28,1.05,0),K.box(1.2,.08,1.8,'#c8331f',0,2.36,1.05),
 K.box(1.5,.2,.16,RD,0,.5,-1.95),...[-2,-1,0,1,2].map(i=>K.box(.12,.34,.34,RD,i*.27,.28,-2.05,.5)),...[-1,1].map(s=>K.cyl(.11,.11,.14,14,ST,s*.5,.6,-2.06,Math.PI/2)),
 K.cyl(.17,.17,.2,18,GO,0,1.72,-2.0,Math.PI/2),K.cyl(.13,.13,.06,18,'#fff6c8',0,1.72,-2.11,Math.PI/2),...[-1.25,-.35,.55].flatMap(z=>[...wheel(-.6,z,.34),...wheel(.6,z,.34)]),...[-1,1].map(s=>K.box(.05,.09,2.0,ST,s*.7,.4,-.35)),
 /* driver */ball(.19,'#d9925f',-.3,1.98,.95,2),K.cyl(.17,.2,.12,14,DB,-.3,2.14,.95),K.mv(K.paint(new THREE.CapsuleGeometry(.2,.25,4,12),'#3f63b8',0,.1,3),-.3,1.6,.98)]);
const TOP=['#e2412f','#ffb81f','#ff5aa0','#1fb5a6','#8c5fe0','#2f8fe0','#3fae5a'],PX=[-1.25,0,1.25];
const coach=(c,k)=>{const a=[K.box(1.35,.2,4.0,DK,0,.5,0),K.box(1.6,.72,3.95,c,0,.95,0),K.box(1.64,.09,4.0,CR,0,1.33,0),K.box(1.64,.12,4.0,c,0,2.08,0),K.box(1.42,.72,3.7,'#ffe08a',0,1.7,0),K.box(1.92,.12,4.3,CR,0,2.2,0),K.box(1.5,.12,4.2,'#f0e0c0',0,2.29,0)];
 for(const s of[-1,1]){for(const z of[-1.92,-.64,.64,1.92])a.push(K.box(.1,.74,.13,c,s*.76,1.7,z));a.push(K.box(.03,.1,3.6,GO,s*.82,.9,0));PX.forEach((z,i)=>{const t=TOP[(k*3+i+(s>0?2:0))%7];a.push(K.mv(K.paint(new THREE.CapsuleGeometry(.19,.16,4,10),t,0,.12,3),s*.74,1.5,z),ball(.17,'#d9925f',s*.79,1.84,z,2),K.mv(K.paint(new THREE.SphereGeometry(.18,12,7,0,6.2832,0,1.5),(i+k)%3?'#2a1d33':t,0,.05,3),s*.79,1.87,z))})}
 for(const z of[-1.35,1.35])a.push(...wheel(-.6,z,.27),...wheel(.6,z,.27));a.push(K.box(.14,.1,.7,DK,0,.55,-2.2));return J(a)};
/* extrude a cross-section [across, up] along the line */
const sweep=(pr,col,lo,hi,lift)=>{const p=[],ix=[],m=pr.length;let k=0;for(let i=lo;i<=hi;i++){const h=L.h[i],d=G.nearest(L.x[i],L.z[i]).d,y=L.y[i]+lift(d);for(const[a,b]of pr)p.push(L.x[i]+Math.cos(h)*a,y+b,L.z[i]+Math.sin(h)*a);if(i<hi)for(let q=0;q<m-1;q++){const A=k*m+q;ix.push(A,A+1,A+m,A+1,A+m+1,A+m)}k++}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g=K.paint(g,col,0,0,.7);const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getY(i);if(s<0){const P=g.attributes.position;for(let i=0;i<P.count;i+=3){for(const A of[P,n]){const x=A.getX(i),y=A.getY(i),z=A.getZ(i);A.setXYZ(i,A.getX(i+1),A.getY(i+1),A.getZ(i+1));A.setXYZ(i+1,x,y,z)}}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}return g};
const portal=()=>{const a=[],s='#cfc4da',d='#a898c4';for(const q of[-1,1])a.push(K.box(1.1,3.6,1.5,s,q*1.75,1.3,0),K.box(1.3,.4,1.7,d,q*1.75,-.2,0),K.box(1.7,3.2,1.2,d,q*2.9,.9,.4));for(let i=0;i<9;i++){const u=Math.PI*(i/8);a.push(K.box(.62,.75,1.7,i%2?s:'#fffaf0',Math.cos(u)*1.55,2.35+Math.sin(u)*1.25,0,0,0,u-Math.PI/2))}a.push(K.box(4.8,1.3,1.4,s,0,4.05,.15),K.box(5.2,.32,1.8,'#fffaf0',0,4.8,.1),K.box(2.9,4.2,.1,'#1d1830',0,1.5,.5));return J(a)};

G.buildTrain=scene=>{
 const add=(m,x,y,z,ry,far)=>{m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);if(far)G.near.push([m,m.position.clone(),far]);return m},mk=(g,sh=true)=>{const m=new THREE.Mesh(g,G.mat);m.castShadow=sh;m.receiveShadow=true;return m};
 const mid=at(L.n/2),c=new V3(mid.x,mid.y,mid.z),track=new THREE.Group();
 track.add(mk(sweep([[-1.75,-.5],[-1.15,.0],[1.15,.0],[1.75,-.5]],'#a597ae',A0-2,A1+2,d=>d<5.9?-.5:0),false));for(const q of[-.42,.42])track.add(mk(sweep([[q-.05,-.08],[q-.05,.15],[q+.05,.15],[q+.05,-.08]],ST,A0-2,A1+2,()=>0),false));
 const sl=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new V3(0,1,0);for(let a=A0-1;a<A1+1;a+=.8){const p=at(a);if(G.nearest(p.x,p.z).d<5.3)continue;sl.push(M.compose(new V3(p.x,p.y+.03,p.z),Q.setFromAxisAngle(Y,-p.h),new V3(1,1,1)).clone())}
 {const im=new THREE.InstancedMesh(K.paint(new THREE.BoxGeometry(1.45,.1,.24),'#8a5a3c',0,.1),G.mat,sl.length);sl.forEach((m,i)=>im.setMatrixAt(i,m));im.receiveShadow=true;im.computeBoundingSphere();track.add(im)}
 scene.add(track);G.near.push([track,c,330]);
 for(const[a,f]of[[A0,0],[A1,Math.PI]]){const p=at(a);add(mk(portal()),p.x,p.y-.15,p.z,-p.h+Math.PI-f,300)}
 /* level crossing: half barriers, lamps and a sign on each side */
 const post=J([K.cyl(.09,.11,3.2,12,CR,0,1.4,0),K.box(.62,.62,.62,'#fffaf0',0,.2,0),K.box(1.15,.2,.1,CR,0,3.05,.06,0,0,.75),K.box(1.15,.2,.1,CR,0,3.05,.06,0,0,-.75),K.box(.9,.34,.12,DK,0,2.3,.1)]),armG=J([...[0,1,2,3,4,5,6].map(i=>K.box(.68,.16,.09,i%2?CR:RD,.45+i*.67,0,0)),K.box(.5,.34,.2,DK,-.25,0,0)]);
 const on=new THREE.MeshBasicMaterial({color:'#ff3020'}),off=new THREE.MeshLambertMaterial({color:'#5a2430'}),bulb=new THREE.SphereGeometry(.12,12,8),arms=[],lamps=[];
 for(const q of[-1,1]){const p=G.at(sc+q*9.2),u=q*5.15,g=new THREE.Group();g.add(mk(post));const arm=mk(armG);arm.position.set(.02,1.05,.16);g.add(arm);arms.push(arm);for(const k of[-1,1]){const l=new THREE.Mesh(bulb,off);l.position.set(k*.24,2.3,.17);g.add(l);lamps.push([l,k])}add(g,p.x+Math.cos(p.h)*u,p.y,p.z+Math.sin(p.h)*u,-p.h+(q>0?Math.PI:0),220)}
 /* the train */
 const W=G.hazeMat,cars=[mk(loco()),mk(coach('#e2503f',0)),mk(coach('#2f9f8f',1)),mk(coach('#e8952a',2))],off0=[0,4.35,8.75,13.15];for(const m of cars){m.visible=false;scene.add(m)}
 const armP=J([K.tube([0,0,0],[0,.4,0],.05,'#fff3da',7,.045),ball(.075,'#d9925f',0,.46,0)]),wv=new THREE.InstancedMesh(armP,G.mat,18);wv.frustumCulled=false;wv.visible=false;scene.add(wv);
 const pm=W(new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.62,depthWrite:false,emissive:'#8fa0c0',emissiveIntensity:.25}));G.emis.push([pm,.25]);const N=26,smoke=new THREE.InstancedMesh(K.paint(new THREE.IcosahedronGeometry(1,2),'#ffffff',0,.1,3),pm,N),sp=Array.from({length:N},()=>({t:9}));smoke.frustumCulled=false;scene.add(smoke);let si=0,sT=0,bellT=0,lift=0;
 const X=G.train={a:-1,v:0,on:false,runs:0,cool:0,waved:0,said:0};X.reset=()=>{X.on=false;X.runs=0;X.cool=0;X.waved=0;for(const m of cars)m.visible=false;wv.visible=false;gate[0].closed=false};
 const E=new THREE.Euler(),sv=new V3(),pv=new V3();
 /* returns a speed limit for the rider at the crossing */
 G.stepTrain=(dt,t,b,wave,say,snd)=>{let slow;const B=b.road===gate[0].road,s=b.s;X.cool-=dt;
  if(!X.on&&B&&X.cool<0&&(X.runs?s>s0&&s<s1:s>s0-34&&s<sc-10)){X.on=true;X.runs++;X.a=A0-1;X.v=5;X.waved=0;X.said=0;sT=0;for(const m of cars)m.visible=true;wv.visible=true;snd.whistle(1)}
  const g=gate[0];
  if(X.on){let vt=6.2;if(B&&X.a<L.ac-26&&s<sc-14)vt=clamp(5.8+(arcOf(s)+10-X.a)*.4,4.4,9.6);
   const D=sc-s,tail=X.a-15.5;g.closed=X.a>L.ac-34&&tail<L.ac+5;
   if(B&&Math.abs(D)<8&&X.a<L.ac-7&&X.a>L.ac-24)vt=0;/* the driver waits if you are on the rails */
   X.v+=clamp(vt-X.v,-4*dt,1.6*dt);X.a+=X.v*dt;
   if(g.closed&&B&&D>7&&D<48)slow=Math.sqrt(3.4*Math.max(0,D-11));
   if(X.said<1&&X.a>L.ac-40){X.said=1;snd.whistle(.8)}
   if(X.a-17>A1){X.on=false;X.cool=30;g.closed=false;for(const m of cars)m.visible=false;wv.visible=false}
   const dist=Math.hypot(cars[0].position.x-b.p.x,cars[0].position.z-b.p.z);
   if(wave>.5&&dist<34&&!X.waved){X.waved=1;snd.hey();G.traffic.waves++;say('Toot toot!',cars[0],3.1);snd.whistle(.7)}
   if((sT-=dt*Math.max(.4,X.v))<0){sT=1.5;snd.chuff(clamp(1-dist/75,0,1)*.2);const p=cars[0].position,h=L.h[clamp(X.a|0,0,L.n-1)];if(X.a>A0+1&&X.a<A1){const e=sp[si++%N];Object.assign(e,{t:0,x:p.x+Math.sin(h)*1.62,y:p.y+2.35,z:p.z-Math.cos(h)*1.62,vx:Math.sin(h)*X.v*.3+(rnd()-.5)*.4,vz:-Math.cos(h)*X.v*.3+(rnd()-.5)*.4,s:.3+rnd()*.16})}}
   cars.forEach((m,i)=>{const c=X.a-off0[i],f=at(c+1.25),r=at(c-1.25);m.position.set((f.x+r.x)/2,(f.y+r.y)/2+.13+Math.sin(t*9+i*2)*.012,(f.z+r.z)/2);m.rotation.set(Math.atan2(f.y-r.y,2.5),-Math.atan2(f.x-r.x,-(f.z-r.z)),Math.sin(t*3.1+i)*.012,'YXZ');m.visible=c>A0-2.4&&c<A1+2.4});
   {let k=0;const up=X.waved||dist<26?1:0;X.w=mix(X.w||0,up,.06);for(let i=1;i<4;i++)for(const s of[-1,1])PX.forEach((z,q)=>{const m=cars[i],a=X.w*(-.5+Math.sin(t*9+q*2+i)*.45)+(1-X.w)*-2.7;M.compose(pv.set(s*.86,1.55,z+.2),Q.setFromEuler(E.set(0,0,s*a)),sv.setScalar(m.visible?1:0));m.updateMatrix();M.premultiply(m.matrix);wv.setMatrixAt(k++,M)});wv.instanceMatrix.needsUpdate=true}}
  lift=mix(lift,g.closed?0:1.32,1-Math.exp(-2.2*dt));arms.forEach(a=>a.rotation.z=lift);const bl=g.closed&&Math.sin(t*8)>0;for(const[l,k]of lamps)l.material=g.closed&&(bl===k>0)?on:off;if(g.closed&&(bellT-=dt)<0&&B&&Math.abs(sc-s)<70){bellT=.42;snd.ding()}
  return slow};
 G.animSmoke=dt=>{let any=false;sp.forEach((e,i)=>{e.t+=dt;const l=e.t/2.6;let s=0;if(l<1){any=true;e.x+=e.vx*dt;e.z+=e.vz*dt;e.y+=(1.5-l*.7)*dt;s=e.s*(1+l*3.4)*(1-l*l*l)}M.compose(pv.set(e.x||0,e.y||0,e.z||0),Q.identity(),sv.set(s,s*.9,s));smoke.setMatrixAt(i,M)});smoke.visible=any;if(any)smoke.instanceMatrix.needsUpdate=true};
};
}
