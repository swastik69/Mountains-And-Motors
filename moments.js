/* MOMENTS: chai stops, postcard viewpoints and the Kanchenjunga sunrise (places, small models, light) */
G.mods.push(()=>{
const {clamp,mix,sst,rnd}=G,V3=THREE.Vector3,K=G.K,C=h=>new THREE.Color(h),REG=G.region;
const at=(id,t)=>{const r=G.road(id);return r.s0+Math.round(t*r.len/2)*2},gentle=s=>{const z=G.secAt(s),L=['drop','up','river'].includes(z.L),R=['drop','up','river'].includes(z.R);return!R?1:!L?-1:0};
/* chai stalls: [place name, distance along the network, side offset], on flat ground nearby */
G.stalls=(REG.chai||[]).map(([id,t])=>{const s0=at(id,t);let s=s0,sd=0;for(const d of[0,8,-8,16,-16,24,-24,34,-34,46,-46,60,-60]){sd=gentle(s0+d);if(sd&&!G.onBridge(s0+d)){const q=G.at(s0+d),x=q.x+Math.cos(q.h)*8.6*sd,z=q.z+Math.sin(q.h)*8.6*sd;if(G.nearest(x,z).d>7.5&&G.riverAt(x,z).a>4&&Math.abs(G.H(x,z)-q.y)<1.6){s=s0+d;break}}sd=0}if(!sd){sd=G.secAt(s0).L==='drop'?1:-1;s=s0}const v=G.villages.filter(v=>v.r===G.road(id)).sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0];return[v&&Math.abs(v.s-s)<200?v.name:G.secAt(s).name||G.road(id).name,s,8.6*sd]});
/* five postcards in every state */
/* a viewpoint moves along the road to the nearest place from where its subject can really be seen */
const sees=(s,g)=>{const q=G.at(s),h=G.onBridge(s);if(h||G.nearest(q.x,q.z).d>1)return false;const dx=g[0]-q.x,dz=g[1]-q.z,D=Math.hypot(dx,dz);if(D<16)return false;const n=D>1200?26:22,L=Math.min(D*.94,900);for(let i=1;i<=n;i++){const e=i/n*L;if(e<4)continue;if(G.calcH(q.x+dx/D*e,q.z+dz/D*e)+(e<30?.4:1.5)>q.y+3.3+(g[2]-q.y-3.3)*e/D)return false}return true};
/* nothing is planted or built between a viewpoint and its subject */
const clear=(s,g)=>{const q=G.at(s),dx=g[0]-q.x,dz=g[1]-q.z,D=Math.hypot(dx,dz);for(let e=10;e<Math.min(120,D-6);e+=8)G.solid.push([q.x+dx/D*e,q.z+dz/D*e,4+e*.09])};
G.cards=REG.cards.map(([id,name,road,t,sd,goal])=>{let s=at(road,t),g=goal&&goal();if(g){const r=G.road(road),s0=s;let ok=false;for(let d=0;d<=520&&!ok;d+=8)for(const e of[1,-1]){const z=s0+d*e;if(z<r.s0+20||z>r.s1-20)continue;if(sees(z,g)){s=z;ok=true;break}}if(!ok){g=null;(G.blind||(G.blind=[])).push(id)}else clear(s,g)}return{goal:g,id:G.region.id+'.'+id,name,hint:G.road(road).name,s,cam:[-6,-2.6*sd,1.8],look:[8,2.8*sd,1.9]}});
const roadOf=s=>G.roads.find(r=>s>=r.s0&&s<=r.s1);
G.spots=[...G.stalls.map(([name,s,u])=>({kind:'chai',name,at:s,u,s:s+4.6,road:roadOf(s)})),...G.cards.map(c=>Object.assign(c,{kind:'photo',road:roadOf(c.s)}))];
const pt=(s,u,h)=>{const q=G.at(s);return new V3(q.x+Math.cos(q.h)*u,q.y+h,q.z+Math.sin(q.h)*u)};
const MASSIF=.12+(REG.peaks.az||0);
/* where the camera stands and looks for a stop: position, heading, pitch, field of view */
G.standAt=(o,b)=>{if(o.view)return o.view;let p,h,pit,fov;
 if(o.kind==='chai'){const q=G.at(o.at-2.7);p=pt(o.at-2.7,o.u-Math.sign(o.u)*2.7,1.42);const hb=Math.atan2(b.p.x-p.x,-(b.p.z-p.z));let d=MASSIF-hb;d=Math.atan2(Math.sin(d),Math.cos(d));h=hb+clamp(d,-.36,.36);pit=.015;fov=50}
 else if(o.goal){/* the rider in front, the subject behind him */const q=G.at(o.s),gx=o.goal[0]-q.x,gz=o.goal[1]-q.z,D=Math.hypot(gx,gz),fx=gx/D,fz=gz/D,bx=q.x,bz=q.z;let k=6.4;for(;k>2.6;k-=.5){const y=G.H(bx-fx*k,bz-fz*k);if(y-q.y<2)break}p=new V3(bx-fx*k-fz*1.7,0,bz-fz*k+fx*1.7);const gy=G.H(p.x,p.z);p.y=Math.max(q.y+3,gy+1.4);const l=new V3(bx+fx*D*.5,0,bz+fz*D*.5);h=Math.atan2(l.x-p.x,-(l.z-p.z));pit=clamp(Math.atan2(o.goal[2]-p.y,D),-.4,.22)*.75-.05;fov=54}
 else{p=pt(o.s+o.cam[0],o.cam[1],o.cam[2]);const g=G.H(p.x,p.z)+1;if(p.y<g)p.y=g;const l=pt(o.s+o.look[0],o.look[1],o.look[2]),dx=l.x-p.x,dz=l.z-p.z;h=Math.atan2(dx,-dz);pit=Math.atan2(l.y-p.y,Math.hypot(dx,dz));fov=52}
 return o.view={p,h,pit,fov}};
for(const[,s,u]of G.stalls){const p=pt(s-2.7,u-Math.sign(u)*2.7,0),q=pt(s,u,0);G.solid.push([p.x,p.z,3.4],[q.x,q.z,4.4])}

/* wooden viewpoint boards with a camera on them */
G.buildMoments=(scene,cam)=>{
 const post=K.join([K.tube([0,-.4,0],[0,2.5,0],.07,'#96613f',10),K.mv(K.paint(new THREE.IcosahedronGeometry(.12,1),'#ffb81f',0,0,3),0,2.58,0)]);
 const tm=G.textMat((c,w,h)=>{c.fillStyle='#2b8fe8';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#fff';c.beginPath();c.roundRect(64,92,128,86,18);c.roundRect(104,74,48,30,8);c.fill();c.fillStyle='#2b8fe8';c.beginPath();c.arc(128,134,30,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(128,134,17,0,7);c.fill()},256,256);
 for(const o of G.cards){const s1=clamp(o.s-9,o.road.s0,o.road.s1),u=o.cam[1]>0?5.2:-5.2,v=pt(s1,u,0),q=G.at(s1),g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.07),tm);b.position.y=1.95;g.add(new THREE.Mesh(post,G.mat),b);g.position.copy(v);g.rotation.y=-q.h;g.traverse(m=>m.castShadow=true);scene.add(g);G.near.push([g,v,150])}

 /* chai stalls */
 const stall=()=>K.join([K.box(3.4,.95,1.1,'#2f8fe0',0,.5,.8),K.box(3.7,.12,1.4,'#fff3da',0,1.02,.8),...[[-1.7,1.3],[1.7,1.3],[-1.7,-1.3],[1.7,-1.3]].map(([x,z])=>K.tube([x,0,z],[x,2.5,z],.06,'#96613f',6)),K.box(4.4,.14,3.6,'#ffb02e',0,2.62,0,.1),K.box(3.4,1.9,.1,'#ffb99a',0,1.1,-1.3),K.cyl(.2,.16,.3,12,'#a9a3bf',-.9,1.23,.8),K.cyl(.11,.09,.2,10,'#fdf2dc',0,1.18,.9),K.cyl(.11,.09,.2,10,'#fdf2dc',.3,1.18,.75),K.box(1.8,.1,.4,'#96613f',0,.5,2.1),K.box(.1,.5,.36,'#96613f',-.7,.25,2.1),K.box(.1,.5,.36,'#96613f',.7,.25,2.1),...[-2,-1,0,1,2].map(i=>K.mv(K.paint(new THREE.IcosahedronGeometry(.075,1),'#ffe08a',0,0,3),i*.95,2.42,1.95))]);
 const st0=stall();for(const[,s,u]of G.stalls){G.addProp(st0,s,u,-Math.sign(u)*Math.PI/2,0,1.8);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.62),G.textMat((c,w,h)=>{c.fillStyle='#e2412f';c.fillRect(0,0,w,h);c.fillStyle='#fff3da';c.font="800 72px 'Baloo 2',system-ui,sans-serif";c.textAlign='center';c.fillText('CHAI · MOMO',w/2,h*.66)},512,144));const m=G.addProp(b,s,u-Math.sign(u)*2.0,-Math.sign(u)*Math.PI/2,2.95);m.castShadow=false}
 /* a glass of cutting chai in a gloved hand, fixed to the camera */
 if(G.cup)cam.remove(G.cup);const cup=G.cup=new THREE.Group(),glass=new THREE.Group();cup.add(glass);cam.add(cup);scene.add(cam);cup.visible=false;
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
 G.animCup=(t,e,sip,level,up=0)=>{cup.visible=e>.35;if(!cup.visible)return;const u=sst(.35,1,e),k=Math.sin(Math.PI*clamp(sip,0,1)),l=sst(0,.75,k);
  cup.position.set(mix(.185,.03,l),mix(-.42,-.098,u)+l*.055+Math.sin(t*1.3)*.0025,mix(-.42,-.25,l));cup.rotation.set(l*.85,mix(-.12,0,l),mix(.05,.0,l));if(up>0){/* cheers: the glass goes out to the friend */cup.position.x=mix(cup.position.x,.075,up);cup.position.y=mix(cup.position.y,-.045,up);cup.position.z=mix(cup.position.z,-.56,up);cup.rotation.x=mix(cup.rotation.x,-.12,up)}
  const h=Math.max(.03,level);chai.scale.y=h;chai.position.y=-.052+.0425*h;foam.position.y=-.052+.085*h+.001;const w=mix(.84,1,h);foam.scale.set(w,1,w);
  steam.forEach((m,i)=>{const p=(t*.3+i/9)%1;m.position.set(Math.sin(t*1.1+i*2.1+p*4)*.012*(1+p*2),.055+p*.17,-.005);const z=.03+p*.075;m.scale.set(z,z*1.35,1);m.material.opacity=Math.sin(p*Math.PI)*.42*(level>.04?1:.25)*(1-l*.7)})};

};

/* ---------- blending two lights ---------- */
const cols=['sun','sky','gnd','top','mid','hor','glow','haze','hs','low','cloud'],nums=['si','hi','k','ex','hm','nt'];
const blend=(a,b,t,dir)=>{const o={el:dir.el,az:dir.az};for(const k of cols)o[k]=C(a[k]).lerp(C(b[k]),t);for(const k of nums)o[k]=k==='k'?Math.exp(mix(Math.log(a.k),Math.log(b.k),t)):mix(a[k]||0,b[k]||0,t);if(dir.md)o.md=dir.md;if(a.ray!==undefined&&b.ray!==undefined)o.ray=mix(a.ray,b.ray,t);o.pk=[0,1,2].map(i=>mix((a.pk||[1,1,1])[i],(b.pk||[1,1,1])[i],t));return o};
G.blendPal=blend;
/* first light is a time of day now, not a place */
G.dawn={on:false,t:-1,reset(){},set(){}};G.stepDawn=()=>0;
});
