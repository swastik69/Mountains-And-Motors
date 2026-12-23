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
G.buildTraffic=(scene,bike)=>{
 const veh=[],mk=(g,len,hw,name,sp)=>{const o=g.isObject3D?g:new THREE.Mesh(g,G.mat);if(!g.isObject3D)o.castShadow=o.receiveShadow=true;o.visible=false;scene.add(o);veh.push({o,len,hw,name,sp,on:false,v:0,said:0,flash:0,yaw:0,pit:0,stall:0})};
 mk(truck('#ff8a1f','#2f8fe0'),3.4,1.12,'truck',7);mk(jeep('#3fae5a'),2.1,.9,'jeep',9);mk(car('#ff5a5a'),1.8,.8,'car',9.5);mk(bike,1,.4,'bike',10);mk(truck('#ffc62e','#e2412f'),3.4,1.12,'truck',6.5);mk(jeep('#fff3da'),2.1,.9,'jeep',8.5);
 /* headlight flash quads */
 const fl=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),new THREE.MeshBasicMaterial({color:'#fffbe0',transparent:true,opacity:.85}));const fl2=fl.clone();fl.visible=fl2.visible=false;scene.add(fl,fl2);
 const looks=[['#e2412f','#fff3da','topi'],['#ff5aa0','#7a4fd0','shawl'],['#2f8fe0','#4a4463','wool'],['#ffb81f','#1f8f6a','hair'],['#1fb5a6','#ff8a1f','shawl'],['#8c5fe0','#3f63b8','topi']].map(a=>person(...a)),ppl=[];
 const folk=(s,u,k,kid=0,stall=0)=>{const q=G.at(s),x=q.x+Math.cos(q.h)*u,z=q.z+Math.sin(q.h)*u;if(G.nearest(x,z).d<4.3||G.onRail(x,z,1.7))return;const y=G.H(x,z),g=new THREE.Group(),cy=G.clay('p'+k%6+'body'),two=n=>{const h=G.clay('p'+k%6+n),l=G.clay('p'+k%6+n+'_lo'),m=new THREE.Mesh(h,G.mat);m.userData.pl=[h,l];return m},b=cy?two('body'):new THREE.Mesh(looks[k%6][0],G.mat),a=cy?two('arm'):new THREE.Mesh(looks[k%6][1],G.mat),hd=cy?two('head'):null;a.position.set(cy?.235:.25,cy?1.13:1.2,0);b.castShadow=a.castShadow=true;g.add(b,a);if(hd){hd.position.y=1.22;hd.castShadow=true;g.add(hd)}g.position.set(x,y-.03,z);const f=-q.h+Math.sign(u)*-1.0+Math.PI;g.rotation.y=f;g.scale.setScalar(kid?.68:1.02);scene.add(g);ppl.push({g,a,b,hd,w:0,t:0,f,ph:rnd()*6,met:0,s,stall})};
 const S=n=>G.sec(n).s0;[[24,6.2,0],[26,7.1,3,1],[S('Tonglu fork')+9,-6.1,1],[S('Tonglu fork')+4,-6.6,2],[S('Ridge Pass')+48,6.4,2],[S('Ridge Pass')+50,7,0,1],[S('Tea Valley')+10,-8.9,4],[S('Tea Valley')+17,-6.3,5],[S('Tea Valley')+38,-9.2,1],[S('Tea Valley village')-12,-6,0],[S('Tea Valley village')+4,-6.1,3,1],[S('Tea Valley village')+6,-6.8,4],[S('Tea Valley village')+34,-6.2,2],[S('Phoolgaon')-6,6.2,1],[S('Phoolgaon')+12,-6.3,3],[S('Phoolgaon')+14,-6.9,0,1],[S('Phoolgaon')+34,6.4,4],[S('Phoolgaon')+52,-6.2,5],[S('Rhododendron wood')+30,-6.2,5],[S('Prayer flag pass')+24,6.4,1],[S('Chitrey fork')+18,6.2,3],[S('Chitrey fork')+22,6.6,0,1],[S('Kanchenjunga View')+44,-6.2,4],[S('Kanchenjunga View')+46,-6.9,2,1],[S('Pine Forest')+40,-6.3,5],[S('Woodcutters hamlet')+18,-6.2,0],[S('Woodcutters hamlet')+40,-6.4,3,1],[S('Tumling')+18,-6.1,2],[S('Tumling')+30,6.2,1],[S('Tumling')+33,6.8,3,1],[S('Tumling')+62,-6.2,4],[S('Tumling')+90,6.2,0],[S('Tumling')+92,-6.3,5,1]].forEach(a=>folk(...a));
 G.stalls.forEach(([,s,u],i)=>folk(s-.4,u+Math.sign(u)*.35,[0,5,2,4,5,1,0][i],0,1));
 const back=(r)=>{const rt=G.route(),i=rt.indexOf(r);if(i>0)return rt[i-1];return i===0?null:G.roads.find(q=>q.next.includes(r.id))};
 const T=G.traffic={veh,ppl,next:3,near:null,waves:0};
 T.reset=()=>{for(const v of veh){v.on=false;v.o.visible=false}T.next=2.5;for(const p of ppl)p.met=0};
 const V=new THREE.Vector3();
 /* returns a speed limit for the rider if somebody is in the way */
 T.step=(dt,t,b,wave,say,snd)=>{
  let block;T.near=null;let nd=1e9;
  if((T.next-=dt)<0){T.next=3.2+rnd()*4.2;const free=veh.filter(v=>!v.on);if(free.length&&!b.done){const v=free[Math.floor(rnd()*free.length)],a=G.ahead(b.road,b.s,190);if(a.road.s1-a.s>(a.road.id==='C'?75:12)&&Math.hypot(a.x-b.p.x,a.z-b.p.z)>90&&!veh.some(q=>q.on&&q.road===a.road&&Math.abs(q.s-a.s)<26)){Object.assign(v,{on:true,road:a.road,s:a.s,v:v.sp,said:0,toot:0,stall:0,yaw:a.h+Math.PI,u:1.75,flash:0,init:1});v.o.visible=true}}}
  for(const v of veh){if(!v.on)continue;
   if(v.init){const q=G.at(v.s);v.o.position.set(q.x+Math.cos(q.h)*v.u,q.y,q.z+Math.sin(q.h)*v.u)}
   let vt=v.sp;const dx=v.o.position.x-b.p.x,dz=v.o.position.z-b.p.z,dist=Math.hypot(dx,dz),fx=Math.sin(b.yaw),fz=-Math.cos(b.yaw),al=dx*fx+dz*fz,lat=dx*Math.cos(b.yaw)+dz*Math.sin(b.yaw);
   const fwd=al>0&&!v.init,gap=al-v.len-1,touch=Math.abs(lat)<v.hw+.5;
   if(fwd&&dist<45&&b.u>-.2&&v.road===b.road){v.uT=2.35;vt=Math.min(vt,Math.max(0,gap*.5));if(v.said<1&&dist<34){v.said=1;snd.horn(v.name);say('Keep left',v.o,v.name==='truck'?3.6:2.6)}}else v.uT=1.75;
   if(fwd&&touch&&gap<16){block=Math.min(block??99,Math.max(0,(gap-1)*.7),20);vt=Math.min(vt,Math.max(0,gap*.35));if(v.v<.4)v.stall+=dt}
   for(const g of G.gates)if(g.closed&&g.road===v.road){const e=v.s-g.s;if(e>g.pad-3&&e<g.pad+26)vt=Math.min(vt,Math.max(0,(e-g.pad-v.len)*.7))}
   if(v.stall>1&&touch&&gap<11&&gap>-6){vt=-2.6;block=Math.max(block??0,gap>1.5?2:0)}else if(!touch)v.stall=0;
   v.v+=clamp(vt-v.v,-7*dt,2.4*dt);v.u=mix(v.u,v.uT||1.75,1-Math.exp(-1.6*dt));
   v.s=Math.min(v.road.s1,v.s-v.v*dt);if(v.s<v.road.s0){const p=back(v.road);if(!p){v.on=false;v.o.visible=false;continue}v.s=p.s1-(v.road.s0-v.s);v.road=p}
   const q=G.at(v.s),q2=G.at(Math.max(v.road.s0,v.s-3)),x=q.x+Math.cos(q.h)*v.u,z=q.z+Math.sin(q.h)*v.u;v.o.position.set(x,q.y+.02,z);let e=q2.h+Math.PI-v.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));v.yaw+=e*(v.init?1:1-Math.exp(-6*dt));const pt=Math.atan2(q2.y-q.y,3);v.pit=mix(v.pit,pt,v.init?1:.1);v.init=0;
   v.o.rotation.set(0,-v.yaw,0);v.o.rotateX(v.pit);if(v.spin)v.spin(v.v*dt);
   if((al<-22&&dist>30)||dist>330){v.on=false;v.o.visible=false}
   if(al>2&&dist<42&&dist<nd){nd=dist;T.near=v}
   if(wave>.5&&al>-2&&dist<46&&v.said<2){v.said=2;v.flash=1.1;T.waves++;snd.horn(v.name,1);say(['Namaste!','Safe ride, bhai!','Julley!','Aram se!'][T.waves%4],v.o,v.name==='truck'?3.5:2.5)}
   if(v.flash>0){v.flash-=dt;const on=Math.sin(v.flash*22)>0,w=v.name==='truck'?.82:v.name==='jeep'?.66:.56,y=v.name==='truck'?1.05:.95,zf=-v.len-(v.name==='truck'?-.05:.0);if(v.name!=='bike'){for(const[m,s]of[[fl,1],[fl2,-1]]){m.visible=on&&v.flash>0;V.set(s*w,y,v.name==='truck'?-3.3:v.name==='jeep'?-2.05:-1.72);v.o.localToWorld(V);m.position.copy(V)}}}}
  for(const p of ppl){const dx=p.g.position.x-b.p.x,dz=p.g.position.z-b.p.z,d=Math.hypot(dx,dz);p.g.visible=d<200;if(p.hd&&p.g.visible){const lo=d>26?1:0;if(p.lo!==lo){p.lo=lo;for(const m of[p.b,p.a,p.hd])m.geometry=m.userData.pl[lo]}}if(d>60)continue;if(p.hd){const br=Math.sin(t*1.7+p.ph);p.b.scale.set(1+br*.006,1+br*.004,1+br*.012);p.hd.position.y=1.22+br*.005;const tf=Math.atan2(-dx,-dz)+Math.PI;let he=Math.atan2(Math.sin(tf-p.g.rotation.y),Math.cos(tf-p.g.rotation.y));he=d<34?clamp(he,-1.05,1.05):Math.sin(t*.5+p.ph)*.5;p.hy=mix(p.hy||0,he,.07);p.hd.rotation.set(Math.sin(t*.9+p.ph)*.03-(p.w||0)*.06,p.hy,Math.sin(t*.7+p.ph*2)*.05+(p.w||0)*Math.sin(t*4+p.ph)*.05);p.b.rotation.z=Math.sin(t*.8+p.ph)*.012}const al=dx*Math.sin(b.yaw)-dz*Math.cos(b.yaw);
   if(al>1&&d<34&&d<nd){nd=d;T.near=p}
   if(!p.met&&wave>.5&&al>-1&&d<38){p.met=1;p.t=3.2;T.waves++;snd.hey();say(['Namaste!','Hello!','Namaste ji!','Tashi delek!'][T.waves%4],p.g,2.3)}
   p.t=Math.max(0,p.t-dt);p.w=mix(p.w,p.t>0||(d<26&&p.ph>4)?1:0,.08);const k=p.w;p.a.rotation.set(0,0,mix(-2.95,-.35+Math.sin(t*8+p.ph)*.42,k));p.g.position.y+=0;
   /* turn to look at the rider */ const f=Math.atan2(-dx,-dz)+Math.PI;let e=Math.atan2(Math.sin(f-p.g.rotation.y),Math.cos(f-p.g.rotation.y));if(d<40)p.g.rotation.y+=e*.05}
  return block};
 return T};
}
