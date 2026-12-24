/* TRAFFIC + PEOPLE: oncoming trucks, jeeps, cars and bikes, villagers by the road. Everyone answers a wave. */
{
const K=G.K,{clamp,mix,sst,rnd}=G,L=(a)=>K.join(a),W=(x,z,r=.42,w=.28)=>[K.cyl(r,r,w,18,'#3a3550',x,r,z,0,0,Math.PI/2),K.cyl(r*.55,r*.55,w+.03,14,'#d9d5e6',x,r,z,0,0,Math.PI/2)];
const glass='#3f6f9c';K.RM[glass]=[.12,.1];K.RM['#fff6c8']=[.2,0];
const lamps=(w,y,z)=>[-1,1].flatMap(s=>[K.cyl(.15,.15,.08,16,'#d9d5e6',s*w,y,z+.03,Math.PI/2),K.cyl(.12,.12,.1,16,'#fff6c8',s*w,y,z,Math.PI/2)]);
const truck=(c,c2)=>L([K.box(2.1,1.5,1.7,c,0,1.55,-2.35),K.box(2.2,.5,1.5,c2,0,.72,-2.3),K.box(2.3,.42,1.6,c2,0,2.5,-2.35,.05),K.box(1.7,.72,.1,glass,0,1.9,-3.19),...[-1,1].map(s=>K.box(.08,.6,.85,glass,s*1.05,1.85,-2.4)),K.box(1.5,.36,.12,'#d9d5e6',0,1.05,-3.2),...lamps(.82,1.05,-3.24),K.box(2.2,.22,.28,'#fff3da',0,.52,-3.2),
 K.box(2.2,.24,4.1,'#4a4463',0,.86,.75),K.box(2.25,1.75,3.9,c2,0,1.9,.85),...[-1,1].flatMap(s=>[-.9,.1,1.1].map((z,i)=>K.box(.07,1.05,.72,['#ffb81f','#1fb5a6','#ff5a8a'][i],s*1.13,1.95,z+.7))),...[-1,1].map(s=>K.box(.09,.16,3.8,'#fff3da',s*1.13,2.72,.85)),K.box(1.6,.3,.5,'#ffb81f',0,2.86,-2.5,.1),
 K.mv(K.paint(new THREE.IcosahedronGeometry(.62,1),'#d8b47c',0,.2,3),-.4,2.9,.4,0,0,0,[1.3,.6,1.3]),K.mv(K.paint(new THREE.IcosahedronGeometry(.62,1),'#c9a06a',0,.2,3),.4,2.95,1.5,0,1,0,[1.2,.7,1.4]),
 ...W(-.92,-2.4,.5),...W(.92,-2.4,.5),...W(-.92,1.0,.5,.4),...W(.92,1.0,.5,.4),...W(-.92,2.05,.5,.4),...W(.92,2.05,.5,.4)]);
const jeep=(c)=>L([K.box(1.75,.75,3.9,c,0,.95,0),K.box(1.66,.78,2.35,'#fff3da',0,1.65,.55),K.box(1.5,.5,.08,glass,0,1.65,-.66,-.18),...[-1,1].map(s=>K.box(.06,.46,1.95,glass,s*.83,1.68,.6)),K.box(1.3,.34,.1,'#4a4463',0,1.0,-1.97),...lamps(.66,1.02,-1.98),K.box(1.8,.2,.2,'#4a4463',0,.62,-1.98),K.box(1.5,.08,1.9,'#4a4463',0,2.1,.6),K.box(.7,.34,.6,'#e2503f',-.25,2.3,.4),K.box(.6,.26,.7,'#4a7fe0',.35,2.26,.9),K.cyl(.36,.36,.2,16,'#3a3550',0,1.2,2.03,Math.PI/2),...W(-.8,-1.2),...W(.8,-1.2),...W(-.8,1.25),...W(.8,1.25)]);
const car=(c)=>L([K.box(1.55,.62,3.3,c,0,.72,0),K.mv(K.paint(new RoundedBoxGeometry(1.4,.72,1.95,3,.24),c,0,.1,1.3),0,1.22,.28),K.box(1.22,.42,.08,glass,0,1.27,-.68,-.42),...[-1,1].map(s=>K.box(.05,.36,1.4,glass,s*.7,1.27,.3)),K.box(.9,.2,.08,'#4a4463',0,.7,-1.65),...lamps(.56,.8,-1.65),K.box(1.56,.16,.16,'#d9d5e6',0,.48,-1.64),...W(-.7,-1.0,.34),...W(.7,-1.0,.34),...W(-.7,1.0,.34),...W(.7,1.0,.34)]);
/* simple villager: body and a separate waving arm */
const SKIN='#d9925f',person=(top,low,hat,kid)=>{const a=[K.mv(K.paint(new THREE.CylinderGeometry(.17,.27,.78,16),low,0,.14),0,.48,0),K.mv(K.paint(new THREE.CapsuleGeometry(.215,.3,6,16),top,0,.14,3),0,1.02,0),K.mv(K.paint(new THREE.IcosahedronGeometry(.215,3),SKIN,0,.08,3),0,1.55,0),K.tube([-.25,1.18,0],[-.32,.78,.02],.068,top,10,.06),K.mv(K.paint(new THREE.IcosahedronGeometry(.07,1),SKIN,0,0,3),-.33,.72,.02),
  ...[-1,1].map(s=>K.mv(K.paint(new THREE.IcosahedronGeometry(.032,1),'#2a1d33',0,0,3),s*.075,1.575,-.195,0,0,0,[.9,1.25,.6])),K.tube([-.055,1.475,-.2],[.055,1.475,-.2],.012,'#8c3f33',6),...[-1,1].map(s=>K.box(.13,.1,.24,'#6b4433',s*.1,.06,-.03))];
 if(hat==='topi')a.push(K.mv(K.paint(new THREE.CylinderGeometry(.16,.21,.17,16),'#e2412f',0,.05,1),.02,1.75,0,0,0,-.12));else if(hat==='shawl')a.push(K.mv(K.paint(new THREE.SphereGeometry(.245,20,12,0,6.2832,0,1.75),top,0,.1,3),0,1.575,.035,.5));else if(hat==='wool')a.push(K.mv(K.paint(new THREE.SphereGeometry(.228,20,10,0,6.2832,0,1.45),'#ffb81f',0,.1,3),0,1.6,.01,.12),K.mv(K.paint(new THREE.IcosahedronGeometry(.06,1),'#ff5a3c',0,0,3),0,1.85,.03));else a.push(K.mv(K.paint(new THREE.SphereGeometry(.228,20,10,0,6.2832,0,1.5),'#2a1d33',0,.05,3),0,1.585,.03,.35));
 const arm=L([K.tube([0,0,0],[0,.42,0],.068,top,10,.06),K.mv(K.paint(new THREE.IcosahedronGeometry(.082,2),SKIN,0,0,3),0,.5,0,0,0,0,[1,1.15,.6]),...[-1,0,1].map(i=>K.tube([i*.035,.54,0],[i*.055,.64,0],.02,SKIN,6))]);return[L(a),arm]};
G.buildTraffic=(scene,bike)=>{G.gates=G.gates||[];
 const veh=[],mk=(g,len,hw,name,sp)=>{const o=g.isObject3D?g:new THREE.Mesh(g,G.mat);if(!g.isObject3D)o.castShadow=o.receiveShadow=true;o.visible=false;scene.add(o);veh.push({o,len,hw,name,sp,on:false,v:0,said:0,flash:0,yaw:0,pit:0,stall:0})};
 mk(truck('#ff8a1f','#2f8fe0'),3.4,1.12,'truck',7);mk(jeep('#3fae5a'),2.1,.9,'jeep',9);mk(car('#ff5a5a'),1.8,.8,'car',9.5);mk(bike,1,.4,'bike',10);mk(truck('#ffc62e','#e2412f'),3.4,1.12,'truck',6.5);mk(jeep('#fff3da'),2.1,.9,'jeep',8.5);
 /* headlight flash quads */
 const fl=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),new THREE.MeshBasicMaterial({color:'#fffbe0',transparent:true,opacity:.85}));const fl2=fl.clone();fl.visible=fl2.visible=false;scene.add(fl,fl2);
 const looks=G._looks=G._looks||[['#e2412f','#fff3da','topi'],['#ff5aa0','#7a4fd0','shawl'],['#2f8fe0','#4a4463','wool'],['#ffb81f','#1f8f6a','hair'],['#1fb5a6','#ff8a1f','shawl'],['#8c5fe0','#3f63b8','topi']].map(a=>person(...a)),ppl=[];
 const folk=(s,u,k,kid=0,stall=0)=>{const q=G.at(s),x=q.x+Math.cos(q.h)*u,z=q.z+Math.sin(q.h)*u;if(G.nearest(x,z).d<4.3||!G.free(x,z))return;const y=G.H(x,z),g=new THREE.Group(),cy=G.clay('p'+k%6+'body'),two=n=>{const h=G.clay('p'+k%6+n),l=G.clay('p'+k%6+n+'_lo'),m=new THREE.Mesh(h,G.mat);m.userData.pl=[h,l];return m},b=cy?two('body'):new THREE.Mesh(looks[k%6][0],G.mat),a=cy?two('arm'):new THREE.Mesh(looks[k%6][1],G.mat),hd=cy?two('head'):null;a.position.set(cy?.235:.25,cy?1.13:1.2,0);b.castShadow=a.castShadow=true;g.add(b,a);if(hd){hd.position.y=1.22;hd.castShadow=true;g.add(hd)}g.position.set(x,y-.03,z);const f=-q.h+Math.sign(u)*-1.0+Math.PI;g.rotation.y=f;g.scale.setScalar(kid?.68:1.02);scene.add(g);ppl.push({g,a,b,hd,w:0,t:0,f,ph:rnd()*6,met:0,s,stall})};
 /* villagers stand along the village streets, a few more at the viewpoints */
 let pk=0;const every=G.lite?17:11;for(const v of G.villages)for(let i=0;i*every<v.half*2;i++){const s=v.s-v.half+4+i*every,sd=v.sides==='L'?-1:v.sides==='R'?1:(i*7+pk)%3?1:-1;folk(s,sd*(6.1+(i%3)*.3),pk++%6);if(i%3===1)folk(s+1.8,sd*6.7,pk++%6,1)}
 for(const c of G.cards)folk(c.s+7,(c.cam[1]>0?-1:1)*6.4,pk++%6);for(const r of G.roads)if(r.exit)folk(r.s0+52,(r.i%2?1:-1)*6.2,pk++%6);
 G.stalls.forEach(([,s,u],i)=>folk(s-.4,u+Math.sign(u)*.35,[0,5,2,4,5,1,0][i%7],0,1));
 const T=G.traffic={veh,ppl,next:3,near:null,waves:0};
 T.reset=()=>{T.hit=null;for(const v of veh){v.on=false;v.o.visible=false}T.next=2.5;for(const p of ppl)p.met=0};
 const V=new THREE.Vector3();
 /* move one vehicle along its road */
 const roll=(v,dt)=>{const nx=G.ahead(v.road,v.s,Math.max(0,v.v*dt),v.dir);if((nx.s>=nx.road.s1&&nx.dir>0&&!(nx.road.jn&&nx.road.jn[1]))||(nx.s<=nx.road.s0&&nx.dir<0&&!(nx.road.jn&&nx.road.jn[0]))){v.on=false;v.o.visible=false;return false}v.road=nx.road;v.dir=nx.dir;v.s=v.v<0?clamp(v.s+v.v*v.dir*dt,v.road.s0,v.road.s1):nx.s;const q=G.at(v.s),q2=G.ahead(v.road,v.s,3,v.dir),u=v.u*v.dir,x=q.x+Math.cos(q.h)*u,z=q.z+Math.sin(q.h)*u;v.o.position.set(x,q.y+.02,z);let e=q2.h-v.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));v.yaw+=e*(v.init?1:1-Math.exp(-6*dt));const pt=Math.atan2(q2.y-q.y,3);v.pit=mix(v.pit,pt,v.init?1:.1);v.init=0;
   v.o.rotation.set(0,-v.yaw,0);v.o.rotateX(v.pit);if(v.spin)v.spin(v.v*dt);
  return true};
 /* a friend who sits behind me sees the same traffic as I do */
 T.pack=()=>veh.map((v,i)=>v.on?[i,G.roads.indexOf(v.road),Math.round(v.s*10)/10,v.dir,Math.round(v.u*100)/100,Math.round(v.v*10)/10]:0).filter(Boolean);
 T.show=l=>{if(!Array.isArray(l))return;const seen=new Set();for(const q of l.slice(0,veh.length)){if(!Array.isArray(q)||q.length<6||!q.every(x=>typeof x==='number'&&isFinite(x)))continue;const v=veh[q[0]],r=G.roads[q[1]];if(!v||!r)continue;seen.add(v);const s=clamp(q[2],r.s0,r.s1);if(!v.on||v.road!==r||Math.abs(v.s-s)>9){const a=G.at(s);Object.assign(v,{on:true,road:r,s,yaw:a.h+(q[3]<0?Math.PI:0),said:2,flash:0,stall:0,init:1});v.o.visible=true}v.dir=q[3]<0?-1:1;v.er=s-v.s;v.u=clamp(q[4],-6,6);v.v=clamp(q[5],-5,25)}for(const v of veh)if(v.on&&!seen.has(v)){v.on=false;v.o.visible=false}};
 T.glide=dt=>{for(const v of veh)if(v.on){const e=(v.er||0)*Math.min(1,dt*4);v.er=(v.er||0)-e;v.s=clamp(v.s+e,v.road.s0,v.road.s1);roll(v,dt)}};
 /* returns a speed limit for the rider if somebody is in the way */
 T.step=(dt,t,b,wave,say,snd)=>{
  let block;T.near=null;T.shy=false;T.hit=null;let nd=1e9;
  if((T.next-=dt)<0){T.next=3.2+rnd()*4.2;const free=veh.filter(v=>!v.on);if(free.length&&!b.done){const v=free[Math.floor(rnd()*free.length)],a=G.ahead(b.road,b.s,190,b.dir);if(!a.road.exit&&Math.min(a.road.s1-a.s,a.s-a.road.s0)>16&&Math.hypot(a.x-b.p.x,a.z-b.p.z)>80&&!veh.some(q=>q.on&&q.road===a.road&&Math.abs(q.s-a.s)<26)){Object.assign(v,{on:true,road:a.road,dir:-a.dir,s:a.s,v:v.sp,said:0,toot:0,stall:0,yaw:a.h+Math.PI,u:-1.75,flash:0,init:1});v.o.visible=true}}}
  for(const v of veh){if(!v.on)continue;
   if(v.init){const q=G.at(v.s),u=v.u*v.dir;v.o.position.set(q.x+Math.cos(q.h)*u,q.y,q.z+Math.sin(q.h)*u)}
   let vt=v.sp;const dx=v.o.position.x-b.p.x,dz=v.o.position.z-b.p.z,dist=Math.hypot(dx,dz),fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw),al=dx*fx+dz*fz,lat=dx*Math.cos(b.yaw)+dz*Math.sin(b.yaw);
   const fwd=al>0&&!v.init,gap=al-v.len-1,touch=Math.abs(lat)<v.hw+.5,facing=Math.cos(v.yaw-b.yaw)<-.2,slow=b.vf<3.2||!!b.turn;
   if(facing&&al>-2&&dist<62&&v.road===b.road)T.shy=true;
   if(fwd&&dist<45&&b.u*b.dir>-.2&&v.road===b.road&&v.dir!==b.dir){v.uT=-2.35;T.shy=true;/* he brakes for you, but a truck does not stop in a moment */vt=Math.min(vt,slow?Math.max(0,gap*.5):mix(v.sp*.5,v.sp,clamp((gap-3)/15,0,1)));if(v.said<1&&dist<42){v.said=1;snd.horn(v.name);say(['Keep left!','Side! Side!','Left mein chalo!'][T.warn=((T.warn||0)+1)%3],v.o,v.name==='truck'?3.6:2.6)}}else v.uT=-1.75;
   /* measured along the road, so that a bend never counts as a hit */const same=v.road===b.road,ra=same?(v.s-b.s)*b.dir:al,rl=same?v.u*v.dir-b.u:lat;if(facing&&!slow&&!v.init&&!b.mercy&&ra<v.len+.62&&ra>-v.len*.8&&Math.abs(rl)<v.hw+(v.name==='bike'?.5:.34)&&dist<v.len+1.6&&v.v+b.vf>3&&Math.abs(v.o.position.y-b.vis)<2){T.hit=v;return}
   if(fwd&&touch&&gap<16&&(slow||!facing)){block=Math.min(block??99,Math.max(0,(gap-1)*.7),20);vt=Math.min(vt,Math.max(0,gap*.35));if(v.v<.4)v.stall+=dt}
   for(const g of G.gates)if(g.closed&&g.road===v.road){const e=(g.s-v.s)*v.dir;if(e>g.pad-3&&e<g.pad+26)vt=Math.min(vt,Math.max(0,(e-g.pad-v.len)*.7))}
   if(v.stall>1&&touch&&gap<11&&gap>-6){vt=-2.6;block=Math.max(block??0,gap>1.5?2:0)}else if(!touch)v.stall=0;
   v.v+=clamp(vt-v.v,-7*dt,2.4*dt);v.u=mix(v.u,v.uT||-1.75,1-Math.exp(-1.6*dt));
   if(!roll(v,dt))continue;
   if((al<-22&&dist>30)||dist>330){v.on=false;v.o.visible=false}
   if(al>2&&dist<42&&dist<nd){nd=dist;T.near=v}
   if(wave>.5&&al>-2&&dist<46&&v.said<2){v.said=2;v.flash=1.1;T.waves++;snd.horn(v.name,1);say(['Namaste!','Safe ride, bhai!','Julley!','Aram se!'][T.waves%4],v.o,v.name==='truck'?3.5:2.5)}
   if(v.flash>0){v.flash-=dt;const on=Math.sin(v.flash*22)>0,w=v.name==='truck'?.82:v.name==='jeep'?.66:.56,y=v.name==='truck'?1.05:.95,zf=-v.len-(v.name==='truck'?-.05:.0);if(v.name!=='bike'){for(const[m,s]of[[fl,1],[fl2,-1]]){m.visible=on&&v.flash>0;V.set(s*w,y,v.name==='truck'?-3.3:v.name==='jeep'?-2.05:-1.72);v.o.localToWorld(V);m.position.copy(V)}}}}
  T.folk(dt,t,b,wave,say,snd,nd);
  return block};
 T.folk=(dt,t,b,wave,say,snd,nd=1e9)=>{
  for(const p of ppl){const dx=p.g.position.x-b.p.x,dz=p.g.position.z-b.p.z,d=Math.hypot(dx,dz);p.g.visible=d<200;if(p.hd&&p.g.visible){const lo=d>26?1:0;if(p.lo!==lo){p.lo=lo;for(const m of[p.b,p.a,p.hd])m.geometry=m.userData.pl[lo]}}if(d>60)continue;if(p.hd){const br=Math.sin(t*1.7+p.ph);p.b.scale.set(1+br*.006,1+br*.004,1+br*.012);p.hd.position.y=1.22+br*.005;const tf=Math.atan2(-dx,-dz)+Math.PI;let he=Math.atan2(Math.sin(tf-p.g.rotation.y),Math.cos(tf-p.g.rotation.y));he=d<34?clamp(he,-1.05,1.05):Math.sin(t*.5+p.ph)*.5;p.hy=mix(p.hy||0,he,.07);p.hd.rotation.set(Math.sin(t*.9+p.ph)*.03-(p.w||0)*.06,p.hy,Math.sin(t*.7+p.ph*2)*.05+(p.w||0)*Math.sin(t*4+p.ph)*.05);p.b.rotation.z=Math.sin(t*.8+p.ph)*.012}const al=dx*Math.sin(b.yaw)-dz*Math.cos(b.yaw);
   if(al>1&&d<34&&d<nd){nd=d;T.near=p}
   if(!p.met&&wave>.5&&al>-1&&d<38){p.met=1;p.t=3.2;T.waves++;snd.hey();if(p.stall||T.waves%2){G.love&&G.love.kiss(p,b);say('Mwah!',p.g,2.3)}else say(['Namaste!','Hello!','Namaste ji!','Tashi delek!'][T.waves%4],p.g,2.3)}
   p.t=Math.max(0,p.t-dt);p.w=mix(p.w,p.t>0||(d<26&&p.ph>4)?1:0,.08);const k=p.w;p.a.rotation.set(0,0,mix(-2.95,-.35+Math.sin(t*8+p.ph)*.42,k));p.g.position.y+=0;
   /* turn to look at the rider */ const f=Math.atan2(-dx,-dz)+Math.PI;let e=Math.atan2(Math.sin(f-p.g.rotation.y),Math.cos(f-p.g.rotation.y));if(d<40)p.g.rotation.y+=e*.05}};
 return T};
}
