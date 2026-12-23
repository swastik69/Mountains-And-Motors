/* DECOR: moving water, prayer flags, flower houses, pagodas, junction gateways, hairpin walls and signs */
{
const {clamp,mix,sst,rnd,noise}=G,K=G.K,V3=THREE.Vector3,J=a=>K.join(a);
const RED='#e2412f',GOLD='#ffc02e',TEAL='#1fa59a',CREAM='#fff3da',WOOD='#96613f',five=['#3f86f0','#fffdf8','#f0503f','#46b45c','#ffd23e'];
Object.assign(K.RM,{[GOLD]:[.28,.55]});
const ico=(r,d,c,x,y,z,sc=[1,1,1],sh=.3)=>K.mv(K.paint(new THREE.IcosahedronGeometry(r,d),c,0,sh,3),x,y,z,0,0,0,sc);
/* ---------- water: painted foam that streams along the mesh. aT = metres across, metres along ---------- */
const lin=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const waterMat=(key,speed,foam,deep,light,op)=>{const m=G.painted('w'+key,`{float f=vT.y-uT*${speed.toFixed(2)};vec4 a=texture2D(brush,vec2(vT.x*.085,f*.026)),b=texture2D(brush,vec2(vT.x*.17+.37,(vT.y-uT*${(speed*1.45).toFixed(2)})*.055)),c=texture2D(brush,vec2(vT.x*.05,(vT.y-uT*${(speed*.6).toFixed(2)})*.02));
 float n=a.r*.55+b.g*.45;vec3 col=mix(${lin(deep)},${lin(light)},smoothstep(.34,.62,c.r*.5+a.a*.5));col=mix(col,${lin('#d8f6ff')},smoothstep(${(foam-.05).toFixed(3)},${foam.toFixed(3)},n)*.75);col=mix(col,vec3(1.),smoothstep(${(foam+.035).toFixed(3)},${(foam+.06).toFixed(3)},n+b.b*.05));diffuseColor.rgb=col;}`,'.0');
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.uniforms.uT=G.wind;s.fragmentShader='uniform float uT;\n'+s.fragmentShader};m.side=THREE.DoubleSide;m.emissive=new THREE.Color('#2a5f78');m.emissiveIntensity=.35;G.emis.push([m,.35]);if(op<1){m.transparent=true;m.opacity=op;m.depthWrite=false}return m};
const strip=(rows,mat)=>{/* rows of points [x,y,z,across,along] */const p=[],t=[],ix=[],w=rows[0].length;for(const r of rows)for(const v of r){p.push(v[0],v[1],v[2]);t.push(v[3],v[4])}for(let i=0;i<rows.length-1;i++)for(let k=0;k<w-1;k++){const a=i*w+k;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();{const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getY(i);if(s<0)for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}const m=new THREE.Mesh(g,mat);m.receiveShadow=true;return m};

/* ---------- buildings ---------- */
const roof4=(w,h,c)=>[K.mv(K.paint(new THREE.LatheGeometry([[.001,h],[w*.2,h*.62],[w*.44,h*.26],[w*.62,h*.1],[w*.735,h*.2],[w*.72,h*.06],[w*.5,-.04],[.001,-.04]].map(q=>new THREE.Vector2(...q)),4),c,0,.16,.7),0,0,0,0,Math.PI/4,0),...[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return ico(.09*w/3,1,GOLD,Math.sin(a)*w*.73,h*.24,Math.cos(a)*w*.73)})];
const pagoda=(n=4,c=RED)=>{const a=[K.box(8.6,6,8.6,'#cfc4da',0,-2.7,0),K.box(7.4,.7,7.4,CREAM,0,.6,0),K.box(6.2,.6,6.2,'#fffaf0',0,1.2,0),...[0,1,2,3].map(i=>K.box(1.7,.32,.6,'#fffaf0',0,.35+i*.32,4.5-i*.42))];let y=1.5;
 for(let i=0;i<n;i++){const w=4.7*(1-i*.17),h=1.75-i*.13;a.push(K.box(w,h,w,i%2?'#f9d9a8':CREAM,0,y+h/2,0));for(const s of[-1,1])for(const q of[-1,1])a.push(K.cyl(.13,.15,h,10,RED,s*w*.52,y+h/2,q*w*.52));for(const r of[0,1,2,3]){const g=i?K.box(w*.34,h*.5,.1,'#ffb530',0,y+h*.52,w/2+.03):K.box(1.15,1.45,.12,TEAL,0,y+.74,w/2+.04);a.push(K.mv(g,0,0,0,0,r*Math.PI/2,0))}
  a.push(K.box(w*1.12,.16,w*1.12,GOLD,0,y+h+.03,0));y+=h+.1;a.push(...roof4(w*1.3,1.15,c).map(g=>K.mv(g,0,y,0)));y+=.62}
 a.push(K.cyl(.34,.5,.5,14,GOLD,0,y+.45,0),ico(.4,2,GOLD,0,y+.95,0,[1,.8,1]),K.cyl(.05,.26,1.5,12,GOLD,0,y+1.9,0),ico(.15,1,GOLD,0,y+2.75,0));return J(a)};
/* flower pots, succulent rosettes and hanging baskets */
const FL=['#ff4f7d','#ffb01f','#ff7ac0','#fff6e0','#f0442f','#b06cf0'],PT=['#d8703f','#3f9fd0','#fff3da','#e2b04a','#4fae8a'];
const pot=(x,y,z,s=1,i=0)=>{const a=[K.cyl(.15*s,.105*s,.24*s,10,PT[i%5],x,y+.12*s,z),ico(.2*s,1,i%3?'#5cb83a':'#3fa24a',x,y+.36*s,z,[1,.85,1])];for(let q=0;q<5;q++){const u=q*1.26+i;a.push(ico(.066*s,0,FL[(i+(q>3?1:0))%6],x+Math.cos(u)*.15*s,y+(.42+.07*(q%2))*s,z+Math.sin(u)*.15*s))}return a};
const rosette=(x,y,z,s=1,i=0)=>{const a=[K.cyl(.17*s,.12*s,.16*s,10,PT[(i+1)%5],x,y+.08*s,z)],c=['#7fd0a4','#9adf8a','#c5a6e8','#f2a6b8'][i%4];for(let r=0;r<3;r++)for(let q=0;q<7-r*2;q++){const u=q/(7-r*2)*6.283+r*.5,R=(.15-r*.05)*s;a.push(K.mv(K.paint(new THREE.IcosahedronGeometry(.085*s,0),c,0,.35,3),x+Math.cos(u)*R,y+(.2+r*.045)*s,z+Math.sin(u)*R,0,-u,.5-r*.1,[1.15,.42,.72]))}return a};
const HV=[{w:'#fff3da',t:'#2f9f8f',r:'#e8553f'},{w:'#8fd0e8',t:'#fff3da',r:'#d8483a'},{w:'#ffd07a',t:'#c9502f',r:'#2f9a72'},{w:'#ffb7a8',t:'#fffaf0',r:'#3f78d0'},{w:'#c4e39a',t:'#8a4f2f',r:'#e07a2f'}];
/* a hill cottage of the Darjeeling kind: wooden balcony, tin roof, flowers on every ledge. Front is +z */
G.flowerHouse=v=>{const c=HV[v%5],w=6.6,d=4.6,a=[K.box(w+.6,2.4,d+.6,'#a898c4',0,-1.0,0),K.box(w,2.5,d,c.w,0,1.45,0),K.box(w+.1,2.3,d+.1,c.w,0,3.95,0),K.box(w+.5,.2,d+.4,WOOD,0,2.75,0)];
 for(let i=0;i<13;i++)a.push(K.box(.07,2.2,.05,c.t,-w/2+.25+i*(w-.5)/12,3.95,d/2+.08));
 /* pitched tin roof with a flower-filled gable */
 for(const s of[-1,1]){a.push(K.box(w+1.5,.15,3.35,c.r,0,5.95,s*1.36,s*.62));for(let i=0;i<9;i++)a.push(K.box(.07,.09,3.3,c.r,-w/2-.5+i*(w+1)/8,6.06,s*1.4,s*.62))}a.push(K.tube([-w/2-.8,6.95,0],[w/2+.8,6.95,0],.12,CREAM,8));
 for(const s of[-1,1]){const t=new THREE.BufferGeometry(),x=s*w/2,q=s>0?[x,5.05,d/2,x,5.05,-d/2,x,6.7,0]:[x,5.05,-d/2,x,5.05,d/2,x,6.7,0];t.setAttribute('position',new THREE.Float32BufferAttribute(q,3));a.push(K.paint(t,c.w,0,0))}
 /* windows and door */
 const win=(x,y,z,g='#ffe08a')=>[K.box(1.15,1.2,.12,CREAM,x,y,z),K.box(.93,.98,.14,g,x,y,z+.02),K.box(.06,1,.17,CREAM,x,y,z+.03),K.box(.95,.06,.17,CREAM,x,y,z+.03)];
 a.push(...win(-2.1,1.7,d/2+.02),...win(2.1,1.7,d/2+.02),...win(-1.9,4.05,d/2+.12,'#5a86b8'),...win(1.9,4.05,d/2+.12),K.box(1.15,2.0,.14,c.t,0,1.25,d/2+.03),K.box(1.35,.12,.3,CREAM,0,2.35,d/2+.08),ico(.06,1,GOLD,.38,1.25,d/2+.15));
 for(const s of[-1,1])a.push(K.box(.12,1.2,1.15,CREAM,s*(w/2+.02),1.7,0),K.box(.14,.98,.93,'#ffe08a',s*(w/2+.03),1.7,0),K.box(.12,1.2,1.15,CREAM,s*(w/2+.07),4,0),K.box(.14,.98,.93,'#5a86b8',s*(w/2+.08),4,0));
 /* balcony */
 a.push(K.box(w+.3,.14,1.25,WOOD,0,2.8,d/2+.65));for(let i=0;i<12;i++)a.push(K.cyl(.045,.045,.8,6,c.t,-w/2+i*w/11,3.25,d/2+1.2));a.push(K.box(w+.3,.1,.16,c.t,0,3.68,d/2+1.2));for(const x of[-w/2,-w/6,w/6,w/2])a.push(K.cyl(.075,.085,2.8,8,WOOD,x,1.4,d/2+1.18),K.cyl(.06,.06,1.7,8,WOOD,x,4.4,d/2+1.18));
 for(let i=0;i<9;i++)a.push(...pot(-w/2+.35+i*(w-.7)/8,3.72,d/2+1.2,.92,i+v));
 for(let i=0;i<3;i++){const x=-w/3+i*w/3;a.push(K.tube([x,5.2,d/2+1.1],[x,4.75,d/2+1.1],.012,CREAM,3),ico(.25,1,'#4fae4a',x,4.6,d/2+1.1,[1,.7,1]));for(let q=0;q<6;q++)a.push(ico(.07,0,FL[(i+v)%6],x+Math.cos(q*1.05)*.22,4.55-.06*(q%3),d/2+1.1+Math.sin(q*1.05)*.22))}
 /* succulent shelves by the door, pots along the wall, stone steps */
 for(let r=0;r<3;r++){a.push(K.box(1.7,.07,.34,WOOD,-1.35-1.0,.62+r*.42-.1,d/2+1.75-r*.34));for(let q=0;q<3;q++)a.push(...rosette(-2.9+q*.55,.56+r*.42,d/2+1.75-r*.34,1,q+r+v))}
 for(let i=0;i<5;i++)a.push(...pot(1.05+i*.55,.2,d/2+1.6+(i%2)*.25,1.35,i+v+2));for(let i=0;i<3;i++)a.push(K.box(1.7,.2,.5,'#d8cfe0',0,.12-i*.14,d/2+.75+i*.5));
 /* bougainvillea climbing the corner */
 const bc=['#ff4f9a','#ff7a3f','#d85cf0'][v%3];for(let i=0;i<11;i++){const t=i/10;a.push(ico(.42-.12*t,1,i%4===3?'#4fae4a':bc,w/2+.12+Math.sin(i*2.1)*.22,.5+t*4.9,d/2+.18+Math.cos(i*1.7)*.24-t*.3,[1,.9,.8],.25))}
 /* picket fence with flowers */
 for(let i=0;i<17;i++){const x=-w/2-.6+i*(w+1.2)/16;if(Math.abs(x)<.9)continue;a.push(K.box(.13,.75,.05,CREAM,x,.3,d/2+3.1),ico(.13,0,i%2?FL[(i+v)%6]:'#5cb83a',x+.2,.12,d/2+3.3))}for(const s of[-1,1])a.push(K.box(w/2-.4,.07,.05,CREAM,s*(w/4+.62),.42,d/2+3.06));
 return J(a)};
/* gateway over a branch road */
const gate=(up)=>{const m=up?RED:'#1f8f6a',b=up?'#ff9b2e':TEAL,a=[];for(const s of[-1,1]){const x=s*6.3;a.push(K.box(1.25,1.3,1.25,'#fffaf0',x,.3,0),K.box(1.05,.18,1.05,GOLD,x,1.0,0),K.box(.82,4.3,.82,m,x,3.0,0),K.box(.95,.2,.95,GOLD,x,2.2,0),K.box(.95,.2,.95,b,x,3.9,0),K.box(1.15,.3,1.15,GOLD,x,5.1,0));
  for(let i=0;i<4;i++)a.push(...pot(x+s*(1.1+.42*(i%2)),-.3,(i-1.5)*.62,1.5,i+(up?0:2)))}
 a.push(K.box(14.4,.85,.7,m,0,5.65,0),K.box(14.7,.16,.86,GOLD,0,6.12,0));const rf=(w,y,z)=>{for(const s of[-1,1])a.push(K.box(w,.13,z,b,0,y,s*z*.4,s*.52));a.push(K.tube([-w/2,y+z*.27,0],[w/2,y+z*.27,0],.13,GOLD,10));for(const s of[-1,1])a.push(K.tube([s*w/2,y+z*.27,0],[s*(w/2+.75),y+z*.27+.55,0],.12,GOLD,10,.04))};rf(15,6.55,1.7);rf(8,7.55,1.3);a.push(K.box(6.6,.5,.6,m,0,7.12,0),ico(.32,2,GOLD,0,8.35,0),K.cyl(.02,.13,.7,10,GOLD,0,8.85,0));
 /* hanging flower garland */ for(let i=0;i<=26;i++){const t=i/26,x=-5.7+t*11.4,y=5.15-Math.abs(Math.sin(t*Math.PI*3))*.55;a.push(ico(.15,0,up?(i%2?'#ffb01f':'#ff6a2b'):(i%2?'#ff7ac0':'#fffaf0'),x,y,0))}return J(a)};
/* tall roadside prayer flag, and a 10 m string of small flags with its post */
const pole=()=>{const a=[K.tube([0,-.8,0],[0,5.7,0],.055,WOOD,7,.04),ico(.12,1,GOLD,0,5.8,0)];for(let i=0;i<5;i++)a.push(K.mv(K.paint(new THREE.BoxGeometry(.62,.8,.025),five[i],0,.05),.38,5.1-i*.81,0,0,Math.sin(i)*.12,0));for(let i=0;i<4;i++)a.push(K.box(.2,.05,.02,five[i],.78,5.2-i*.9,0));return J(a)};
const strand=()=>{const a=[K.tube([0,-1,0],[0,2.75,0],.05,WOOD,6)];for(let i=0;i<15;i++){const t=(i+.5)/15,y=2.65-Math.sin(t*Math.PI)*.6;a.push(K.mv(K.paint(new THREE.BoxGeometry(.02,.42,.46),five[i%5],0,.05),0,y-.22,-t*10,0,Math.sin(i*2)*.15,Math.sin(i*1.3)*.12));if(i<14){const u=(i+1.5)/15;a.push(K.tube([0,y,-t*10],[0,2.65-Math.sin(u*Math.PI)*.6,-u*10],.012,CREAM,3))}}return J(a)};
const wall=()=>J([K.box(.5,.85,1.92,'#fffaf0',0,.3,0),K.box(.54,.3,.6,'#ffc02e',0,.42,-.62),K.box(.54,.3,.6,'#2b2a38',0,.42,0),K.box(.54,.3,.6,'#ffc02e',0,.42,.62),K.box(.62,.12,2.0,'#d8cfe0',0,.76,0)]);

G.decor=(scene,geos,lite)=>{
 const P=G.path,S=n=>G.sec(n).s0,E=new THREE.Euler(0,0,0,'YXZ'),Qq=new THREE.Quaternion();G.near=[];
 const M=(x,y,z,ry,s=1,rx=0)=>new THREE.Matrix4().compose(new V3(x,y,z),Qq.setFromEuler(E.set(rx,ry,0)),Array.isArray(s)?new V3(...s):new V3(s,s,s));
 const place=(s,u)=>{const p=G.at(s);return[p.x+Math.cos(p.h)*u,p.z+Math.sin(p.h)*u,p]};
 const inst=(g,l,mat=G.mat,sh=true,far=300)=>{/* split along the road so distant groups can be skipped */const by=new Map();for(const m of l){if(G.blocked(m.elements[12],m.elements[14],g===geos.rockA?'rockA':''))continue;const k=Math.round(m.elements[12]/170)+'_'+Math.round(m.elements[14]/170);(by.get(k)||by.set(k,[]).get(k)).push(m)}for(const q of by.values()){const im=new THREE.InstancedMesh(g,mat,q.length);q.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=sh;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);G.near.push([im,im.boundingSphere.center,far+im.boundingSphere.radius])}};
 const solo=(g,x,y,z,ry,s=1,far=420)=>{const m=new THREE.Mesh(g,G.mat);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;scene.add(m);G.near.push([m,m.position,far]);return m};

 /* ===== waterfalls and fords ===== */
 const wf=waterMat('fall',9.5,.53,'#5fc4e6','#a9ecfb',1),wr=waterMat('river',7.5,.5,'#1f9cc0','#4fd0dc',1),wd=waterMat('ford',3.4,.56,'#3fb4d2','#9be8f2',.78),puffs=[];
 for(const f of G.falls){const c=Math.cos(f.h),n=Math.sin(f.h),at=(a,u)=>[f.x+n*a+c*u*f.side,f.z-c*a+n*u*f.side],top=(()=>{const q=at(0,13.4);return G.H(...q)+.5})();
  const row=(u,hw,y,al,W=8)=>Array.from({length:W+1},(_,k)=>{const a=(k/W*2-1)*hw,q=at(a,u);return[q[0],y===null?0:y,q[1],a,al,a,u]});
  let al=0,R=[];for(let u=44;u>13;u-=2.4){const r=row(u,1.5+.6*Math.sin(u),0,al);const yy=G.H(...at(0,u))+.55;for(const v of r)v[1]=yy-Math.abs(v[3])*.05;R.push(r);al+=2.6}
  for(let i=0;i<=16;i++){const t=i/16,u=13-3.9*Math.pow(t,.55),y=mix(top,f.y+.05,t*t*.55+t*.45),r=row(u,2.1+1.3*t,y,al);for(const v of r){const e=Math.abs(v[3])/(2.1+1.3*t),q=at(v[3],u-.35*(1-e*e)+Math.sin(v[3]*2.2)*.14);v[0]=q[0];v[2]=q[1]}R.push(r);al+=(top-f.y)/16}scene.add(strip(R,wf));
  for(const s of[-1,1]){const L=[];let l=s;const h2=mix(f.y,top,.8);for(let i=0;i<=10;i++){const t=i/10,u=12.6-2.6*Math.pow(t,.6),r=row(u,.55+.35*t,mix(h2,f.y,t),l,3);for(const v of r){const q=at(v[3]+s*(4.9+.4*t),u);v[0]=q[0];v[2]=q[1]}L.push(r);l+=2}scene.add(strip(L,wf))}
  /* the stream over the broken road, then down into the valley */
  R=[];al=0;for(let u=10.6;u>-38;u-=u>-7?.75:1.8){const hw=u>6?3.6:u>-6?3.1:2.6+Math.sin(u)*.3,r=row(u,hw,0,al,10);for(const v of r){const a=v[3],rd=G.at(clamp(f.s+a,f.s-9,f.s+9)).y+.085,e=Math.abs(a)/hw,y=Math.abs(u)<5.2?rd-Math.max(0,e-.8)*.5:u>0?mix(rd,f.y+.05,sst(5,7,u)):mix(rd-.1,G.H(v[0],v[2])+.35,sst(-5.2,-6.8,u));v[1]=y+Math.sin(u*2.1+a*1.7)*.018}R.push(r);al+=u>-7?.75:2.4}if(f.side>0)for(const q of R)q.reverse();{const m=strip(R,wd);m.renderOrder=2;scene.add(m)}
  for(let i=0;i<11;i++){const q=at((rnd()-.5)*7,8.3+rnd()*1.8);puffs.push([q[0],f.y+.25+rnd()*1.1,q[1],.7+rnd()*1.1,rnd()*6])}for(let i=0;i<5;i++){const q=at((rnd()-.5)*5,-5.8-rnd()*1.5);puffs.push([q[0],f.y-.4-rnd()*.8,q[1],.4+rnd()*.5,rnd()*6])}
  /* washed-down boulders and a name board */
  const bl=[];for(let i=0;i<16;i++){const s=rnd()<.5?-1:1,u=rnd()<.6?7+rnd()*3.4:-5.9-rnd()*2.5,q=at(s*(3.3+rnd()*4.2),u);bl.push(M(q[0],(u>0?f.y:G.H(...q))-.15,q[1],rnd()*6,.35+rnd()*.75))}inst(geos.rockA,bl);
  const m=G.textMat((g,w,h)=>{g.fillStyle='#1b7fb0';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#fff';g.font="800 58px 'Baloo 2',system-ui,sans-serif";g.textAlign='center';g.fillText(f.name,w/2,h*.63)},512,144),[x,z,p]=place(f.s-13,-5.7),b=new THREE.Group(),q=new THREE.Mesh(new THREE.BoxGeometry(2.3,.65,.07),m);q.position.y=1.95;b.add(q,new THREE.Mesh(J([K.cyl(.05,.05,2.4,8,WOOD,-.8,.9,0),K.cyl(.05,.05,2.4,8,WOOD,.8,.9,0)]),G.mat));b.position.set(x,p.y,z);b.rotation.y=-p.h+.18;scene.add(b)}

 /* ===== wild rivers ===== */
 for(const r of G.rivers){const R=[];let al=0;const bo=[];for(let i=0;i<r.n;i++){const a=r.p[Math.max(0,i-1)],b=r.p[Math.min(r.n-1,i+1)],v=r.p[i],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,e=sst(0,4,Math.min(i,r.n-1-i)),hw=mix(1.5,5.9,e);R.push(Array.from({length:11},(_,k)=>{const q=(1-k/10*2)*hw;return[v[0]+nx*q,v[1]-.15-(1-e)*2+.24*noise(i*.55,k*.42)+.13*Math.sin(i*1.3+k),v[2]+nz*q,q,al]}));al+=3.2;
   if(i>2&&i<r.n-3){for(let k=0;k<2;k++){const s=rnd()<.5?-1:1,q=s*(5.1+rnd()*2.6);bo.push(M(v[0]+nx*q,v[1]-.35,v[2]+nz*q,rnd()*6,.6+rnd()*1.1))}if(rnd()<.55){const q=(rnd()-.5)*7;bo.push(M(v[0]+nx*q,v[1]-.62,v[2]+nz*q,rnd()*6,.7+rnd()*.7));}}}
  for(let i=4;i<r.n-4;i+=2){const v=r.p[i];puffs.push([v[0]+(rnd()-.5)*8,v[1]-.1,v[2]+(rnd()-.5)*4,.3+rnd()*.5,rnd()*6])}scene.add(strip(R,wr));inst(geos.rockA,bo,G.mat,false,260)}
 {const g=K.paint(new THREE.IcosahedronGeometry(1,2),'#ffffff',0,.04,3),m=G.hazeMat(new THREE.MeshLambertMaterial({color:'#fff',emissive:'#bfe6f5',emissiveIntensity:.45,transparent:true,opacity:.4,depthWrite:false})),im=(G.emis.push([m,.45]),new THREE.InstancedMesh(g,m,puffs.length)),A=new THREE.Matrix4(),q=new THREE.Quaternion();im.frustumCulled=false;im.renderOrder=3;scene.add(im);G.animWater=t=>{puffs.forEach((p,i)=>{const l=(t*.42+p[4])%1,s=p[3]*(.45+l*1.05)*(1-l*l*l);A.compose(new V3(p[0]+Math.sin(p[4]*9)*l*.8,p[1]+l*1.5,p[2]),q,new V3(s,s*.8,s));im.setMatrixAt(i,A)});im.instanceMatrix.needsUpdate=true}}

 /* ===== prayer flags along the road ===== */
 const poles=[],strs=[],zone=(s,n,sides)=>{for(let i=0;i<n;i++)for(const sd of sides){const q=s+i*3.4,[x,z,p]=place(q,sd*(6.3+(i%2)*.35));if(!G.free(x,z)||G.nearest(x,z).d<5.6)continue;poles.push(M(x,Math.min(p.y,G.H(x,z))+.1,z,-p.h+(sd<0?0:Math.PI),1+(i%3)*.06))}},run=(s,n,sd)=>{for(let i=0;i<n;i++){const a=s+i*10,[x,z,p]=place(a,sd*5.75),[x2,z2,p2]=place(a+10,sd*5.75);if(!G.free(x,z)||!G.free(x2,z2))continue;const dy=p2.y-p.y,L=Math.hypot(x2-x,z2-z);strs.push(M(x,p.y+.05,z,-Math.atan2(x2-x,-(z2-z)),[1,1,L/10],Math.atan2(dy,L)))}};
 zone(S('Tonglu top')+24,7,[-1,1]);run(S('Tonglu top')+66,3,1);run(S('First steep')+34,5,1);zone(S('Tonglu fork')+16,5,[-1,1]);zone(S('Ridge Pass')+6,11,[-1,1]);run(S('Ridge Pass')+66,4,1);zone(S('Four hairpins')+18,6,[1]);run(S('Tea Valley')+26,6,-1);zone(S('Wild river road')+20,8,[1]);zone(S('Prayer flag pass')+2,8,[-1,1]);run(S('Steep wall')+44,3,-1);zone(S('Phoolgaon')-16,5,[-1,1]);run(S('Chitrey fork')+4,4,-1);zone(S('Kanchenjunga View')+8,11,[-1,1]);run(S('Cloud descent')+8,4,-1);zone(S('River in the pines')+24,7,[-1]);run(S('Pine Forest')+10,6,-1);run(S('Last bend')+44,3,1);zone(S('Tumling')-24,6,[-1,1]);
 inst(pole(),poles,G.swayMat);inst(strand(),strs,G.mat);

 /* ===== hairpin walls and boards ===== */
 {const l=[];for(const r of G.roads)for(let i=r.i0+3;i<r.i1-3;i++){let k=P.h[i+2]-P.h[i-2];k=Math.atan2(Math.sin(k),Math.cos(k))/8;if(Math.abs(k)<.04)continue;const u=-Math.sign(k)*5.25,[x,z,p]=place(i*2,u);if(!G.free(x,z))continue;l.push(M(x,p.y-.05,z,-p.h,[1,1,1.02+Math.abs(k)*5.2]));G.colliders.push([x,p.y,z,.5,.9])}inst(wall(),l);
  const words=['Slow is beautiful','Honk, wave, smile','The view can wait, the bend cannot','Drive like a yak, not a yeti','Tea tastes better alive','Curves ahead, enjoy them'];let w=0;for(const o of G.sections)if(/^Hairpin/.test(o.name||'')){const n=o.road.id==='D1'?4:2,m=G.textMat((g,W,h)=>{g.fillStyle='#ffc82e';g.fillRect(0,0,W,h);g.strokeStyle='#2b2a38';g.lineWidth=10;g.strokeRect(12,12,W-24,h-24);g.fillStyle='#2b2a38';g.textAlign='center';g.font="800 66px 'Baloo 2',system-ui,sans-serif";g.fillText(`${o.name} of ${n}`,W/2,92);g.font="600 40px 'Baloo 2',system-ui,sans-serif";g.fillText(words[w%6],W/2,150)},680,190);w++;const [x,z,p]=place(o.s0-15,-5.9),b=new THREE.Group(),q=new THREE.Mesh(new THREE.BoxGeometry(3.1,.87,.08),m);q.position.y=2.15;b.add(q,new THREE.Mesh(J([K.cyl(.06,.06,2.8,8,'#6a6878',-1.1,1,0),K.cyl(.06,.06,2.8,8,'#6a6878',1.1,1,0)]),G.mat));b.position.set(x,p.y,z);b.rotation.y=-p.h+.2;b.traverse(o=>o.castShadow=true);scene.add(b)}}

 /* ===== junctions worth stopping for ===== */
 const fO=[],fP=[],sk=[],sg=[];for(const id of['A','B']){const r=G.road(id);for(const n of r.nx){const s=n.s0+31,p=G.at(s),g=gate(n.dir==='up'),grp=new THREE.Group(),m=new THREE.Mesh(g,G.mat);m.castShadow=m.receiveShadow=true;grp.add(m);
   const t=G.textMat((c,w,h)=>{c.fillStyle=n.dir==='up'?'#c8321f':'#167a58';c.fillRect(0,0,w,h);c.fillStyle='#ffe9a8';c.textAlign='center';c.font="800 84px 'Baloo 2',system-ui,sans-serif";c.fillText(n.name,w/2,h*.7)},900,128);for(const q of[1,-1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(6.3,.8),t);b.position.set(0,5.65,.37*q);if(q<0)b.rotation.y=Math.PI;grp.add(b)}grp.position.set(p.x,p.y,p.z);grp.rotation.y=-p.h;scene.add(grp);for(const u of[-6.3,6.3]){const[x,z]=place(s,u);G.colliders.push([x,p.y,z,.7,4])}
   for(let q=-1;q<26;q++)for(const u of[-1,1]){const[x,z,o]=place(n.s0+16+q*2.2,u*(5.7+rnd()*2.4));if(G.nearest(x,z).d<5.1||!G.free(x,z))continue;(n.dir==='up'?fO:fP).push(M(x,G.H(x,z)-.03,z,rnd()*6,1+rnd()*.7))}
   for(let q=0;q<9;q++){const u=(q%2?1:-1)*(9.5+rnd()*5),[x,z]=place(n.s0+20+q*7,u);if(G.nearest(x,z).d<8.4||!G.free(x,z))continue;(n.dir==='up'?sg:sk).push(M(x,G.H(x,z)-.2,z,rnd()*6,.85+rnd()*.35))}}
  /* the tongue of land between the branches: a chorten in a bed of flowers */
  const a=G.at(r.nx[0].s0+44),b=G.at(r.nx[1].s0+44),x=(a.x+b.x)/2,z=(a.z+b.z)/2;solo(G.chorten(),x,G.H(x,z)-.2,z,0,1.45);for(let i=0;i<90;i++){const u=rnd()*6.283,R=3.4+rnd()*8,X=x+Math.cos(u)*R,Z=z+Math.sin(u)*R*1.2;if(G.nearest(X,Z).d>5.4)(i%2?fO:fP).push(M(X,G.H(X,Z)-.03,Z,u,1+rnd()*.6))}
  for(let q=0;q<22;q++)for(const u of[-1,1]){const[X,Z]=place(r.s1-6-q*2.4,u*(5.8+rnd()*2.2));if(G.free(X,Z)&&G.nearest(X,Z).d>5.2)(q%2?fO:fP).push(M(X,G.H(X,Z)-.03,Z,rnd()*6,1+rnd()*.6))}}

 /* ===== rows of butter lamps by the shrines ===== */
 {const lamp=J([K.mv(K.paint(new THREE.CylinderGeometry(.11,.06,.12,10),GOLD),0,.1,0),K.cyl(.035,.07,.07,8,GOLD,0,.03,0),K.mv(K.paint(new THREE.SphereGeometry(.05,8,6),'#ffb530',0,0,3),0,.22,0,0,0,0,[1,1.9,1])]),l=[];const ring=(x,z,r,n,h)=>{for(let i=0;i<n;i++){const u=i/n*6.283,X=x+Math.cos(u)*r,Z=z+Math.sin(u)*r;l.push(M(X,h===undefined?G.H(X,Z)-.02:h,Z,0,1.5))}};
  for(const id of['A','B']){const r=G.road(id),a=G.at(r.nx[0].s0+44),b=G.at(r.nx[1].s0+44);ring((a.x+b.x)/2,(a.z+b.z)/2,2.9,14)}
  for(const[s,u,n]of[[34,8.2,6],[S('Ridge Pass')+61,-5.9,9],[S('Kanchenjunga View')+61,5.9,9],[S('Tumling')+107,-8.4,7],[S('Prayer flag pass')+14,-6,9],[S('Tonglu fork')+30,-6.1,9]])for(let i=0;i<n;i++){const[x,z,p]=place(s+i*1.05,u);l.push(M(x,Math.abs(u)<6.3?p.y-.02:G.H(x,z)-.02,z,0,1.5))}
  inst(lamp,l,G.mat,false,130)}

 /* ===== flower villages ===== */
 const hs=[0,1,2,3,4].map(G.flowerHouse),home=(s,u,v)=>{if(G.railSide(s)===Math.sign(u))u+=Math.sign(u)*4.4;const[x,z,p]=place(s,u);if(!G.free(x,z)||G.nearest(x,z).d<11)return;const y=G.H(x,z);solo(hs[v%5],x,Math.max(y,p.y-1.6)-.1,z,-p.h-Math.sign(u)*Math.PI/2+((v*7)%5-2)*.06);G.colliders.push([x,y,z,3.3,6]);for(let i=0;i<12;i++){const[X,Z]=place(s+(rnd()-.5)*12,u-Math.sign(u)*(5.2+rnd()*2.4));if(G.nearest(X,Z).d>5.3)(i%2?fO:fP).push(M(X,G.H(X,Z)-.03,Z,rnd()*6,.9+rnd()*.6))}const[X,Z]=place(s+7.4,u+Math.sign(u)*1.5);if(G.nearest(X,Z).d>9&&G.free(X,Z))(v%2?sk:sg).push(M(X,G.H(X,Z)-.2,Z,rnd()*6,.85))};
 const pg=S('Phoolgaon');for(let i=0;i<8;i++)home(pg-14+i*11.5,(i%2?1:-1)*(13.6+(i%3)),i);
 const v1=S('Tea Valley village');for(let i=0;i<6;i++)home(v1-34+i*15,-(13.8+(i%2)*1.6),i+1);const v2=S('Woodcutters hamlet');for(let i=0;i<5;i++)home(v2-6+i*15,-(13.6+(i%2)*1.5),i+2);const v3=S('Tumling');for(let i=0;i<10;i++)home(v3+4+i*14,(i%2?1:-1)*(13.8+(i%3)),i);home(20,-15,0);home(40,-17,3);
 inst(geos.flowO,fO,G.swayMat,false,150);inst(geos.flowP,fP,G.swayMat,false,150);inst(geos.sakura,sk,G.swayMat);inst(geos.gold,sg,G.swayMat);

 /* ===== pagodas on the summits, and one across each river with a footbridge ===== */
 const pa=pagoda(4),pb=pagoda(3,'#e07a1f'),pick=[];const c=G.farV.filter(v=>v[3]>78&&v[3]<250).map(v=>{const n=G.nearest(v[0],v[2]);return[v[1]-n.y-v[3]*.06,v]}).sort((a,b)=>b[0]-a[0]);for(const[sc,v]of c){if(sc<4||pick.length>7)break;if(pick.every(q=>Math.hypot(q[0]-v[0],q[2]-v[2])>300)&&G.free(v[0],v[2]))pick.push(v)}
 G.pagodas=pick.map((v,i)=>[v[0],v[1],v[2]]);pick.forEach((v,i)=>{solo(i%2?pb:pa,v[0],v[1]+3.4,v[2],i*.8,2.5+(i%3)*.3,1500)});
 for(const[s,u]of[[S('Wild river road')+34,39],[S('Pine Forest')+26,38]]){const[x,z,p]=place(s,u),y=G.H(x,z);solo(pa,x,y+.6,z,-p.h-Math.PI/2,1.15,600);const[bx,bz]=place(s,17.2),q=[];for(let i=0;i<26;i++){const t=i/25;q.push(K.box(1.7,.09,.62,i%3?'#b5794a':'#a56b3f',0,Math.sin(t*Math.PI)*.9,-9.5+t*19))}for(const sd of[-1,1]){for(let i=0;i<8;i++){const t=i/7;q.push(K.cyl(.05,.05,1.1,7,RED,sd*.85,Math.sin(t*Math.PI)*.9+.5,-9.5+t*19))}for(let i=0;i<10;i++){const t=i/10,o=(i+1)/10;q.push(K.tube([sd*.85,Math.sin(t*Math.PI)*.9+1.05,-9.5+t*19],[sd*.85,Math.sin(o*Math.PI)*.9+1.05,-9.5+o*19],.06,RED,7))}}solo(J(q),bx,p.y-.35,bz,-p.h+Math.PI/2)}
 /* small golden roofs far away on the hill line */
 {const l=[];for(let i=0;i<9;i++){const a=(i/9)*6.283+.35,r=2050+(i%3)*190,x=G.cx+Math.sin(a)*r,z=G.cz-Math.cos(a)*r,y=G.hillY?G.hillY(x,z):0;l.push(M(x,y-4,z,i,9))}const tiny=J([K.box(7,5,7,'#cfc4da',0,-1.5,0),...[0,1,2].flatMap(i=>[K.box(4.6-i*1.1,1.9,4.6-i*1.1,CREAM,0,2+i*2.9,0),K.mv(K.paint(new THREE.ConeGeometry(4.7-i*.95,1.5,4),'#e07a1f'),0,3.6+i*2.9,0,0,.785,0)])]);const im=new THREE.InstancedMesh(tiny,G.mat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.frustumCulled=false;scene.add(im)}

 /* ===== a few eagles circling ===== */
 {const g=J([K.mv(K.paint(new THREE.CapsuleGeometry(.12,.5,4,8),'#5a3a2a',0,.2,3),0,0,0,Math.PI/2),ico(.1,1,'#fff3da',0,.05,-.42)]),wing=K.mv(K.paint(new THREE.BoxGeometry(1.25,.03,.42),'#6b4433',0,.05),.68,0,.05),B=[];for(let i=0;i<8;i++){const o=new THREE.Group(),w1=new THREE.Mesh(wing,G.mat),w2=new THREE.Mesh(wing,G.mat);w2.scale.x=-1;o.add(new THREE.Mesh(g,G.mat),w1,w2);o.scale.setScalar(1.5);scene.add(o);B.push({o,w1,w2,r:22+rnd()*30,h:20+rnd()*26,p:rnd()*6,s:.16+rnd()*.1})}
  G.animBirds=(t,x,y,z,yaw)=>{B.forEach((b,i)=>{const q=i<4?70:110,cx=x+Math.sin(yaw+(i%4-1.5)*.4)*q,cz=z-Math.cos(yaw+(i%4-1.5)*.4)*q;b.x=b.x===undefined?cx:mix(b.x,cx,.004);b.z=b.z===undefined?cz:mix(b.z,cz,.004);const a=t*b.s+b.p;b.o.position.set(b.x+Math.cos(a)*b.r,y+b.h+Math.sin(a*1.7)*3,b.z+Math.sin(a)*b.r);b.o.rotation.set(0,-a+Math.PI,.3);const f=Math.sin(t*5+b.p)*.28*sst(-.2,.6,Math.sin(t*.7+b.p));b.w1.rotation.z=.12+f;b.w2.rotation.z=-.12-f})}}
};
}
