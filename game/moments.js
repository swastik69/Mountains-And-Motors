/* MOMENTS: chai stops, postcard viewpoints and the Kanchenjunga sunrise (places, small models, light) */
{
const {clamp,mix,sst,rnd}=G,V3=THREE.Vector3,K=G.K,C=h=>new THREE.Color(h);
const S=n=>G.sec(n).s0,R=id=>G.road(id);
/* chai stalls: [place name, distance along the network, side offset] */
G.stalls=[['Tonglu fork',S('Tonglu fork')+6,-8.6],['Tea Valley',S('Tea Valley')+30,-8.6],['Ridge Pass foot',R('U1').s1-46,-8.6],['Chitrey',S('Chitrey fork')+16,8.6],['Woodcutters hamlet',S('Woodcutters hamlet')+64,-8.6],['Below the clouds',R('U2').s1-46,8.6],['Tumling',S('Tumling')+40,-8.4]];
const falls=n=>G.falls.find(f=>f.name===n).s;
/* twelve postcards. cam and look are [metres along the road, metres to the right, height] from where the bike stops */
G.cards=[
 {id:'falls1',name:'Laughing Falls',hint:'Tonglu road',s:falls('Laughing Falls')-11,cam:[-5.6,2.6,1.5],look:[6,-3.4,3.1]},
 {id:'fork1',name:'Two gates',hint:'Tonglu road',s:R('A').s1-34,cam:[-6,-3,2],look:[10,.4,2]},
 {id:'falls2',name:'Ridge Falls',hint:'Ridge Pass',s:falls('Ridge Falls')-11,cam:[-5.6,2.6,1.5],look:[6,-3.4,3.1]},
 {id:'ridge',name:'Ridge Pass',hint:'Ridge Pass',s:S('Ridge Pass')+72,cam:[-6.5,2.4,1.9],look:[7,-1.6,2.2]},
 {id:'hairpin',name:'Four hairpins',hint:'Tea Valley',s:S('Hairpin 1')-16,cam:[-6,3.2,2.6],look:[8,-3,1]},
 {id:'bridge',name:'The red bridge',hint:'Tea Valley',s:S('Wild river road')+26,cam:[-5.4,-3.2,2],look:[6,5,1.8]},
 {id:'teahouse',name:'Tea Valley village',hint:'Tea Valley',s:S('Tea Valley village')+2,cam:[-6,3,1.7],look:[7,-4,2.1]},
 {id:'phool',name:'Phoolgaon',hint:'Chitrey road',s:S('Phoolgaon')+14,cam:[-6,2.8,1.7],look:[7,-3.4,2.1]},
 {id:'kanch',name:'First light on Kanchenjunga',hint:'Kanchenjunga View',s:S('Kanchenjunga View')+82,cam:[-6.4,-3,1.6],look:[8,-.4,3.2]},
 {id:'cloudf',name:'Cloud Falls',hint:'Kanchenjunga View',s:falls('Cloud Falls')-11,cam:[-5.6,-2.8,1.5],look:[6,3.4,3.3]},
 {id:'pines',name:'River in the pines',hint:'Pine Forest',s:S('Pine Forest')+18,cam:[-5.4,-3.2,2],look:[6,5,1.8]},
 {id:'tumling',name:'Tumling at last',hint:'Tumling road',s:S('Tumling')+18,cam:[-6,-3,1.7],look:[7,3,2.1]}];
const roadOf=s=>G.roads.find(r=>s>=r.s0&&s<=r.s1);
G.spots=[...G.stalls.map(([name,s,u])=>({kind:'chai',name,at:s,u,s:s+4.6,road:roadOf(s)})),...G.cards.map(c=>Object.assign(c,{kind:'photo',road:roadOf(c.s)}))];
const pt=(s,u,h)=>{const q=G.at(s);return new V3(q.x+Math.cos(q.h)*u,q.y+h,q.z+Math.sin(q.h)*u)};
const MASSIF=.12;
/* where the camera stands and looks for a stop: position, heading, pitch, field of view */
G.standAt=(o,b)=>{if(o.view)return o.view;let p,h,pit,fov;
 if(o.kind==='chai'){const q=G.at(o.at-2.7);p=pt(o.at-2.7,o.u-Math.sign(o.u)*2.7,1.42);const hb=Math.atan2(b.p.x-p.x,-(b.p.z-p.z));let d=MASSIF-hb;d=Math.atan2(Math.sin(d),Math.cos(d));h=hb+clamp(d,-.36,.36);pit=.015;fov=50}
 else{p=pt(o.s+o.cam[0],o.cam[1],o.cam[2]);const g=G.H(p.x,p.z)+1;if(p.y<g)p.y=g;const l=pt(o.s+o.look[0],o.look[1],o.look[2]),dx=l.x-p.x,dz=l.z-p.z;h=Math.atan2(dx,-dz);pit=Math.atan2(l.y-p.y,Math.hypot(dx,dz));fov=52}
 return o.view={p,h,pit,fov}};

/* wooden viewpoint boards with a camera on them */
G.buildMoments=(scene,cam)=>{
 const post=K.join([K.tube([0,-.4,0],[0,2.5,0],.07,'#96613f',10),K.mv(K.paint(new THREE.IcosahedronGeometry(.12,1),'#ffb81f',0,0,3),0,2.58,0)]);
 const tm=G.textMat((c,w,h)=>{c.fillStyle='#2b8fe8';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#fff';c.beginPath();c.roundRect(64,92,128,86,18);c.roundRect(104,74,48,30,8);c.fill();c.fillStyle='#2b8fe8';c.beginPath();c.arc(128,134,30,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(128,134,17,0,7);c.fill()},256,256);
 for(const o of G.cards){const u=(o.cam[1]>0?5.7:-5.7)*(o.id==='fork1'?-1:1),v=pt(o.s-15,u,0),q=G.at(o.s-15),g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.07),tm);b.position.y=1.95;g.add(new THREE.Mesh(post,G.mat),b);g.position.copy(v);g.rotation.y=-q.h;g.traverse(m=>m.castShadow=true);scene.add(g);G.near.push([g,v,150])}

 /* a glass of cutting chai in a gloved hand, fixed to the camera */
 const cup=G.cup=new THREE.Group(),glass=new THREE.Group();cup.add(glass);cam.add(cup);scene.add(cam);cup.visible=false;
 const chai=new THREE.Mesh(new THREE.CylinderGeometry(.034,.027,.085,24),new THREE.MeshStandardMaterial({color:'#c8743a',roughness:.3,emissive:'#7a3810',emissiveIntensity:.35}));
 const foam=new THREE.Mesh(new THREE.CylinderGeometry(.0338,.0338,.004,24),new THREE.MeshStandardMaterial({color:'#eebf86',roughness:.7,emissive:'#7a4a20',emissiveIntensity:.25}));
 const gm=new THREE.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.26,roughness:.06,metalness:0,side:THREE.DoubleSide,depthWrite:false}),wall=new THREE.Mesh(new THREE.CylinderGeometry(.04,.031,.12,24,1,true),gm);wall.renderOrder=4;
 const rm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.1,transparent:true,opacity:.75}),rim=new THREE.Mesh(new THREE.TorusGeometry(.04,.0022,8,32),rm);rim.rotation.x=Math.PI/2;rim.position.y=.06;const base=new THREE.Mesh(new THREE.CylinderGeometry(.031,.029,.012,24),rm);base.position.y=-.058;
 glass.add(chai,foam,wall,rim,base);
 const G1='#fff3da',G2='#6b4433',SL='#ff5a3c',f=[];
 for(let i=0;i<4;i++){const y=.024-i*.021,r=.0475-i*.0018,a0=-.35,n=6;for(let k=0;k<n;k++){const a=a0+k*.5,c=a+.5;f.push(K.tube([Math.cos(a)*r,y,-Math.sin(a)*r],[Math.cos(c)*r,y,-Math.sin(c)*r],.0112,k<2?G2:G1,10))}}
 f.push(K.tube([.05,.012,.022],[.012,.03,.049],.0135,G1,10),K.tube([.012,.03,.049],[-.02,.034,.043],.012,G1,10),K.mv(K.paint(new THREE.IcosahedronGeometry(.041,3),G1,0,.12,3),.066,-.012,.012,0,0,0,[.82,1.05,.95]),K.tube([.075,-.03,.02],[.1,-.066,.04],.036,G2,14,.04),K.tube([.096,-.06,.037],[.26,-.29,.17],.044,SL,16,.062));
 const hand=new THREE.Mesh(K.join(f),G.mat);cup.add(hand);
 /* steam */
 const cv=document.createElement('canvas');cv.width=cv.height=64;{const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#ffffffcc');g.addColorStop(.5,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)}
 const stx=new THREE.CanvasTexture(cv),steam=Array.from({length:9},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:stx,transparent:true,depthWrite:false,opacity:0}));m.renderOrder=6;cup.add(m);return m});
 /* e: how far the stop view is in (0..1), sip: 0..1 while drinking, level: what is left */
 G.animCup=(t,e,sip,level)=>{cup.visible=e>.35;if(!cup.visible)return;const u=sst(.35,1,e),k=Math.sin(Math.PI*clamp(sip,0,1)),l=sst(0,.75,k);
  cup.position.set(mix(.185,.03,l),mix(-.42,-.098,u)+l*.055+Math.sin(t*1.3)*.0025,mix(-.42,-.25,l));cup.rotation.set(l*.85,mix(-.12,0,l),mix(.05,.0,l));
  const h=Math.max(.03,level);chai.scale.y=h;chai.position.y=-.052+.0425*h;foam.position.y=-.052+.085*h+.001;const w=mix(.84,1,h);foam.scale.set(w,1,w);
  steam.forEach((m,i)=>{const p=(t*.3+i/9)%1;m.position.set(Math.sin(t*1.1+i*2.1+p*4)*.012*(1+p*2),.055+p*.17,-.005);const z=.03+p*.075;m.scale.set(z,z*1.35,1);m.material.opacity=Math.sin(p*Math.PI)*.42*(level>.04?1:.25)*(1-l*.7)})};

 /* clouds that stand in front of Kanchenjunga and slide apart */
 const g=[];for(let i=0;i<7;i++)g.push(K.mv(K.paint(new THREE.IcosahedronGeometry(1,2),'#ffffff',0,.08,3),(i-3)*.72,Math.sin(i*2.3)*.3,(i%2)*.4,0,i,0,[1.1-Math.abs(i-3)*.1,.8-Math.abs(i-3)*.1,.8]));
 const geo=K.join(g),top=pt(S('Kanchenjunga View')+60,0,0),cur=new THREE.Group();const list=[];
 for(let i=0;i<16;i++){const m=new THREE.Mesh(geo,G.cloudMat),sd=i%2?1:-1,row=i>>1,a=MASSIF+sd*(.05+(row%4)*.125),d=1250+(row%3)*160;m.userData={a,sd,d,y:-70+(row>>2)*170+(row%3)*45,sp:.75+rnd()*.5};m.scale.set(190,120+rnd()*40,120);m.rotation.y=-a;cur.add(m);list.push(m)}
 cur.visible=false;scene.add(cur);
 G.curtain=(show,open)=>{cur.visible=show;if(!show)return;for(const m of list){const u=m.userData,o=open*open*(3-2*open)*u.sp,a=u.a+u.sd*o*.95;m.position.set(top.x+Math.sin(a)*u.d,top.y+u.y-o*130,top.z-Math.cos(a)*u.d);m.rotation.y=-a}};
};

/* ---------- the light of the sunrise ---------- */
const FOG={el:7,az:62,sun:'#ffc9b0',si:.35,sky:'#b9b4dc',gnd:'#8d84ae',hi:2.1,top:'#8f9fd0',mid:'#c3bddd',hor:'#e6d3e0',glow:'#f3dcdc',haze:'#cfc6e0',hs:'#ecd6dc',low:'#e2d9ec',k:.0105,cloud:'#efe6f4',ex:1,hm:.97,pk:[1,1,1]};
const PINK={el:7,az:62,sun:'#ff9f86',si:2.7,sky:'#b9a9ea',gnd:'#a8789a',hi:1.55,top:'#4f5fbc',mid:'#c592cc',hor:'#ffb8a0',glow:'#ffd2a6',haze:'#cda6d6',hs:'#ffb99c',low:'#f1cfe2',k:.00036,cloud:'#ffd3de',ex:1.02,hm:.66,pk:[1.62,.74,.84]};
const GOLD={el:14,az:58,sun:'#ffcc80',si:4,sky:'#b9c4f0',gnd:'#cf9c80',hi:1.45,top:'#3f83da',mid:'#a3c6ee',hor:'#ffe0a6',glow:'#fff0b8',haze:'#c6bce6',hs:'#ffd894',low:'#fff0e2',k:.00036,cloud:'#fff0da',ex:1.02,hm:.66,pk:[1.7,1.16,.62]};
const cols=['sun','sky','gnd','top','mid','hor','glow','haze','hs','low','cloud'],nums=['si','hi','k','ex','hm','nt'];
const blend=(a,b,t,dir)=>{const o={el:dir.el,az:dir.az};for(const k of cols)o[k]=C(a[k]).lerp(C(b[k]),t);for(const k of nums)o[k]=k==='k'?Math.exp(mix(Math.log(a.k),Math.log(b.k),t)):mix(a[k]||0,b[k]||0,t);if(dir.md)o.md=dir.md;if(a.ray!==undefined&&b.ray!==undefined)o.ray=mix(a.ray,b.ray,t);o.pk=[0,1,2].map(i=>mix((a.pk||[1,1,1])[i],(b.pk||[1,1,1])[i],t));return o};
G.blendPal=blend;
const V0=S('Kanchenjunga View'),C0=S('Cloud descent'),U2=R('U2');let T=-1,on=false;
G.dawn={get on(){return on},get t(){return T},reset(){T=-1},set(v){T=v}};
/* called every frame: returns 1 at the moment the clouds start to part, 2 when the peak turns gold */
G.stepDawn=(dt,b,renderer)=>{const here=b.road===U2,s=b.s;let ev=0;
 const f1=here?sst(V0-115,V0-52,s):0,e1=here?sst(C0+8,C0+48,s):0,e2=here?sst(C0+58,C0+118,s):0;
 if(!here||f1<=0||e2>=1){if(on){on=false;T=-1;G.setMood(G.mood,renderer);G.curtain(false)}return 0}
 on=true;if(s<V0-60)T=-1;if(s>V0-30&&T<0){T=0;ev=1}if(T>=0){const o=T;T+=dt;if(o<11&&T>=11)ev=2}
 if(e1>=1&&G.mood==='night')G.mood='morning';/* the night ends here */const base=G.skyPal(),r1=T<0?0:sst(0,8,T),r2=T<0?0:sst(11,24,T);let p;
 if(e2>0)p=blend(FOG,base,e2,base);else if(e1>0)p=blend(blend(PINK,GOLD,r2,GOLD),FOG,e1,{el:mix(7,14,r2),az:60});else if(T>=0)p=r2>0?blend(PINK,GOLD,r2,{el:mix(7,14,r2),az:60}):blend(FOG,PINK,r1,{el:7,az:60});else p=blend(base,FOG,f1,base);
 G.applyPal(p,renderer);G.curtain(T>=0||f1>.9,T<0?0:clamp((T-3)/11,0,1));return ev};
}
