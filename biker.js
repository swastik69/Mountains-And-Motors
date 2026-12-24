/* ONCOMING BIKER (a simpler bike with its own rider): a chunky faceted Himalayan-style adventure bike with a rider. -z is forward, origin on the ground. */
{
const K=G.K,V3=THREE.Vector3;
/* skin a body through cross-sections [z, yCentre, halfHeight, halfWidth, topPinch] -> faceted, bevelled, never a box */
const loft=(S,c)=>{S=S.map(q=>[q[0],q[1],q[2],q[3]*1.12,q[4]??.7]);const a=S[0],b=S[S.length-1],e=(q,d)=>{const t=Math.min(q[2],q[3])*.45*d;return[[q[0]+t,q[1],q[2]*.62,q[3]*.62,q[4]],[q[0]+t*.55,q[1],q[2]*.88,q[3]*.88,q[4]]]};
 /* rounded ends + smooth interpolation between sections */
 const M=[];for(let i=0;i<S.length-1;i++){const p0=S[Math.max(0,i-1)],p1=S[i],p2=S[i+1],p3=S[Math.min(S.length-1,i+2)];for(let k=0;k<3;k++){const t=k/3;M.push(p1.map((v,q)=>.5*((2*v)+(p2[q]-p0[q])*t+(2*p0[q]-5*v+4*p2[q]-p3[q])*t*t+(3*v-p0[q]-3*p2[q]+p3[q])*t*t*t)))}}
 const s=Math.sign(b[0]-a[0])||1,ea=e(a,-s),eb=e(b,s),R0=[ea[0],ea[1],...M,b,eb[1],eb[0]],n=16;
 const R=R0.map(([z,y,h,w,t])=>Array.from({length:n},(_,i)=>{const u=i/n*6.2832,cs=Math.cos(u),sn=Math.sin(u),x=Math.sign(cs)*Math.abs(cs)**.62*w,q=Math.sign(sn)*Math.abs(sn)**.62;return[x*(q>0?mix(1,t,q*q):mix(1,.78,q*q)),y+q*h,z]})),p=[];
 for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=R[i][k],b=R[i][(k+1)%n],d=R[i+1][k],e=R[i+1][(k+1)%n];p.push(...a,...d,...b,...b,...d,...e)}
 for(const[r,f]of[[R[0],0],[R[R.length-1],1]])for(let k=1;k<n-1;k++)f?p.push(...r[0],...r[k+1],...r[k]):p.push(...r[0],...r[k],...r[k+1]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 let vol=0;const A=new V3(),B=new V3(),D=new V3();for(let i=0;i<p.length;i+=9){A.fromArray(p,i);B.fromArray(p,i+3);D.fromArray(p,i+6);vol+=A.dot(B.cross(D))}
 if(vol<0){const q=g.attributes.position.array;for(let i=0;i<q.length;i+=9)for(let k=0;k<3;k++){const t=q[i+k];q[i+k]=q[i+3+k];q[i+3+k]=t}}
 return K.paint(g,c,0,.12,1.1)};
const L=loft,mix=G.mix;
const mirror=f=>[f(1),f(-1)];
const wheel=(R,w)=>{const a=[],T='#3a3550',n=24;
 a.push(K.mv(K.paint(new THREE.TorusGeometry(R-w,w,12,36),['#3a3550','#332e48'],.06),0,0,0,0,Math.PI/2,0));
 for(let i=0;i<n;i++){const u=(i+.5)/n*6.283;for(const s of[-1,1])a.push(K.mv(K.paint(new THREE.BoxGeometry(w*.85,.05,.07),T,.08),s*w*.45,Math.sin(u)*(R-.004),Math.cos(u)*(R-.004),-u+Math.PI/2,0,0))}
 a.push(K.mv(K.paint(new THREE.TorusGeometry(R-w*1.95,.03,8,36),'#d9d5e6',.03),0,0,0,0,Math.PI/2,0),K.cyl(.055,.055,.17,8,'#8e88a8',0,0,0,0,0,Math.PI/2));
 for(let i=0;i<14;i++){const u=i/14*6.283,r=R-w*1.95,o=(i%2?1:-1)*.06;a.push(K.tube([o,Math.sin(u+.25)*.05,Math.cos(u+.25)*.05],[0,Math.sin(u)*r,Math.cos(u)*r],.0105,'#cfcade',3))}
 a.push(K.mv(K.paint(new THREE.TorusGeometry(.12,.014,6,24),'#b9b4cc',.03),.085,0,0,0,Math.PI/2,0));return K.join(a)};

G.buildBiker=(scene)=>{
 const mat=G.mat,B={root:new THREE.Group(),lean:new THREE.Group(),body:new THREE.Group(),fork:new THREE.Group(),rider:new THREE.Group()};
 const mesh=(g,p)=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const Y=['#ffb81f'],CR=['#fdf2dc','#f5e7cc'],DK=['#4a4463','#413b58'],MT=['#a9a3bf','#9a94b2'],SEAT=['#6b4433'],RED='#e2503f';
 const RW=.335,FW=.365,rz=.76,fz=-.8;
 /* fixed body */
 mesh(K.join([
  L([[-.47,.93,.07,.07,.8],[-.38,.985,.15,.155,.55],[-.2,1.0,.165,.185,.5],[0,.965,.14,.165,.5],[.13,.915,.085,.105,.6]],Y), /* tank */
  L([[-.4,.9,.05,.165,.9],[-.2,.9,.045,.195,.95],[.02,.875,.04,.17,.9]],CR), /* tank band */
  L([[.06,.88,.06,.1,.8],[.2,.86,.07,.14,.75],[.42,.88,.065,.15,.8],[.66,.945,.06,.135,.8],[.86,.97,.045,.1,.8]],SEAT), /* seat */
  L([[.2,.77,.05,.1,.9],[.5,.8,.055,.115,.9],[.85,.885,.04,.09,.9],[1.0,.9,.03,.07,.9]],Y), /* tail */
  L([[.985,.895,.035,.07,.9],[1.03,.9,.03,.06,.9]],RED,.01),
  ...mirror(s=>K.mv(L([[-.12,0,.085,.02,.9],[.08,.01,.11,.028,.8],[.24,.02,.05,.02,.8]],Y),s*.15,.68,.2,0,s*-.05,0)), /* side panels */
  /* engine */
  L([[-.24,.47,.11,.1,.8],[-.1,.45,.16,.15,.8],[.14,.46,.15,.155,.8],[.26,.48,.09,.11,.8]],DK),
  ...mirror(s=>K.cyl(.115,.125,.05,9,MT,s*.165,.45,.06,0,0,Math.PI/2)),
  ...[0,1,2,3,4].map(i=>K.mv(K.paint(new THREE.CylinderGeometry(.125,.125,.026,16),MT,.04),0,.6+i*.042,-.1-i*.012,-.18,.39,0)),
  K.cyl(.085,.085,.24,8,DK,0,.68,-.12,-.18),K.box(.2,.09,.2,DK,0,.82,-.15,-.18),
  L([[-.3,.33,.03,.1,.9],[0,.29,.03,.13,.9],[.24,.32,.03,.1,.9]],MT), /* bash plate */
  /* frame */
  ...mirror(s=>K.tube([s*.05,.92,-.42],[s*.1,.36,-.24],.024,CR)),...mirror(s=>K.tube([s*.1,.36,-.24],[s*.11,.33,.22],.02,CR)),...mirror(s=>K.tube([s*.12,.42,.27],[s*.12,.84,.3],.024,CR)),...mirror(s=>K.tube([s*.12,.62,.3],[s*.1,.86,.78],.018,CR)),
  /* swingarm, chain, shock */
  ...mirror(s=>K.tube([s*.11,.42,.26],[s*.11,RW,rz],.03,MT)),K.tube([.1,.47,.12],[.1,RW+.08,rz],.012,'#4a4463',4),K.tube([0,.45,.36],[0,.78,.28],.045,RED,7),
  /* exhaust */
  K.tube([.09,.62,-.24],[.13,.4,-.32],.026,MT),K.tube([.13,.4,-.32],[.17,.33,.1],.026,MT),K.tube([.17,.33,.1],[.2,.42,.42],.028,MT),K.tube([.2,.42,.42],[.215,.6,.9],.058,DK,8,.066),K.tube([.215,.6,.9],[.217,.612,.93],.05,MT,8),
  /* pegs, rear mudguard */
  ...mirror(s=>K.tube([s*.12,.4,.2],[s*.29,.4,.2],.022,DK)),L([[.5,.75,.02,.08,.9],[.78,.76,.022,.085,.9],[1.02,.66,.02,.075,.9],[1.1,.56,.015,.065,.9]],DK),K.box(.16,.11,.02,CR,0,.6,1.12,-.35),
  /* rack, panniers and a bedroll */
  ...mirror(s=>K.tube([s*.14,.99,.62],[s*.14,1.0,1.02],.014,DK)),K.tube([-.14,1,1.02],[.14,1,1.02],.014,DK),...mirror(s=>K.tube([s*.15,.98,.7],[s*.24,.72,.72],.014,DK)),
  ...mirror(s=>K.mv(L([[-.21,0,.13,.075,.85],[-.17,0,.16,.1,.85],[.17,0,.16,.1,.85],[.21,0,.13,.075,.85]],MT),s*.315,.72,.76)),...mirror(s=>K.mv(L([[-.215,0,.035,.082,.85],[.215,0,.035,.082,.85]],CR),s*.317,.855,.76)),
  K.cyl(.1,.1,.52,9,['#1fb5a6'],0,1.1,.86,0,0,Math.PI/2),...mirror(s=>K.cyl(.106,.106,.035,9,'#f7b52c',s*.15,1.1,.86,0,0,Math.PI/2)),
 ]),B.body);
 /* fork group turns around the steering head */
 const head=new V3(0,.93,-.47),rk=.42;B.fork.position.copy(head);B.fork.rotation.x=0;
 const fg=[...mirror(s=>K.tube([s*.105,.1,.02],[s*.105,FW-head.y+.02,fz-head.z],.026,MT,7)),...mirror(s=>K.tube([s*.105,-.18,-.12],[s*.105,FW-head.y,fz-head.z],.036,DK,7)),K.box(.27,.05,.09,DK,0,.09,.01,rk),K.box(.27,.05,.09,DK,0,-.1,-.08,rk),
  /* bars, grips, mirrors, levers */
  K.tube([-.17,.2,.06],[.17,.2,.06],.017,DK),...mirror(s=>K.tube([s*.17,.2,.06],[s*.41,.24,.15],.017,DK)),...mirror(s=>K.tube([s*.31,.225,.112],[s*.44,.245,.162],.026,'#5b4038',7)),...mirror(s=>K.tube([s*.04,.11,.02],[s*.04,.2,.06],.02,DK)),
  ...mirror(s=>K.tube([s*.27,.22,.09],[s*.33,.42,.05],.009,DK,4)),...mirror(s=>K.mv(L([[-.018,0,.045,.075,.8],[.012,0,.04,.068,.8]],DK),s*.34,.44,.05)),
  ...mirror(s=>K.mv(K.paint(new THREE.SphereGeometry(1,20,12),'#a9dcf7',0,.25,3),s*.34,.44,.083,0,0,0,[.066,.036,.008])),
  /* round headlight, screen, beak */
  K.mv(K.paint(new THREE.CylinderGeometry(.135,.09,.13,20),DK),0,.06,-.13,-Math.PI/2),K.mv(K.paint(new THREE.CylinderGeometry(.115,.115,.03,20),'#fff3c4',.02),0,.06,-.195,-Math.PI/2),
  ...mirror(s=>K.cyl(.035,.03,.04,6,'#ff9a3c',s*.2,.02,-.1,-Math.PI/2)),...mirror(s=>K.tube([s*.1,.03,-.07],[s*.18,.02,-.09],.01,DK,4)),
  K.box(.05,.1,.05,DK,0,.23,.02)];
 mesh(K.join(fg),B.fork);
 {const p=[],w=[[.12,.12,-.17],[.15,.27,-.13],[.12,.43,-.03]];for(let i=0;i<2;i++){const a=w[i],b=w[i+1],c0=[0,a[1],a[2]-.045],c1=[0,b[1],b[2]-.045];for(const s of[1,-1]){const A=[a[0]*s,a[1],a[2]],B1=[b[0]*s,b[1],b[2]];p.push(...A,...B1,...c0,...c0,...B1,...c1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(K.paint(g,'#bfe6f0',.05),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.5,roughness:.08}));B.fork.add(m);B.screen=m}
 /* speedometer: live round dial in a chrome bezel, tilted to the rider's eyes */
 {const D=B.dash=new THREE.Group();D.position.set(0,.315,.035);D.rotation.x=-.62;D.scale.setScalar(1.12);B.fork.add(D);
  mesh(K.join([K.mv(K.paint(new THREE.CylinderGeometry(.108,.085,.075,28),'#4a4463',0,.05,1),0,0,-.04,Math.PI/2),K.mv(K.paint(new THREE.TorusGeometry(.104,.0125,10,40),'#d9d5e6',0,0,3),0,0,.002),...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.011,.011,.02,10),s>0?'#62f08a':'#ffb81f',0,0),s*.135,-.05,0,Math.PI/2)),K.box(.32,.045,.03,'#4a4463',0,-.05,-.02)]),D);
  const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const f=new THREE.Mesh(new THREE.CircleGeometry(.1,40),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));f.position.z=.004;D.add(f);
  let lk='';B.dial=(v,gear,arrow,dist)=>{const key=[v.toFixed(0),gear,arrow,dist].join();if(key===lk)return;lk=key;g.setTransform(1,0,0,1,160,160);g.fillStyle='#191430';g.beginPath();g.arc(0,0,160,0,7);g.fill();
   const A=k=>Math.PI*.78+k/100*Math.PI*1.44;g.lineCap='round';g.lineWidth=15;g.strokeStyle='#3a3264';g.beginPath();g.arc(0,0,134,A(0),A(100));g.stroke();g.strokeStyle=v>65?'#ff5a3c':'#ffb81f';g.beginPath();g.arc(0,0,134,A(0),A(Math.max(.5,Math.min(100,v))));g.stroke();
   g.fillStyle='#cfc6ff';g.font="700 25px 'Baloo 2',system-ui,sans-serif";g.textAlign='center';g.textBaseline='middle';for(let k=0;k<=100;k+=20)g.fillText(k,Math.cos(A(k))*101,Math.sin(A(k))*101);
   g.fillStyle='#fff';g.font="800 100px 'Baloo 2',system-ui,sans-serif";g.fillText(v.toFixed(0),0,-2);g.font="600 25px 'Baloo 2',system-ui,sans-serif";g.fillStyle='#cfc6ff';g.fillText('km/h',0,58);g.fillStyle='#62f08a';g.font="800 30px 'Baloo 2',system-ui,sans-serif";g.fillText(gear,0,112);
   const an=A(Math.min(100,v));g.strokeStyle='#ff5a3c';g.lineWidth=9;g.beginPath();g.moveTo(Math.cos(an)*116,Math.sin(an)*116);g.lineTo(Math.cos(an)*150,Math.sin(an)*150);g.stroke();tx.needsUpdate=true}}
 /* tank details you look at all day: chrome filler cap, stripe, knee pads */
 mesh(K.join([K.mv(K.paint(new THREE.CylinderGeometry(.05,.055,.022,24),'#d9d5e6',0,.05,1),0,1.163,-.2,.0),K.mv(K.paint(new THREE.TorusGeometry(.052,.007,8,28),'#d9d5e6',0,0,3),0,1.172,-.2,Math.PI/2),K.mv(K.paint(new THREE.CylinderGeometry(.013,.013,.012,12),'#4a4463',0,0,1),0,1.178,-.2)]),B.body);
 /* front mudguard moves with the wheel */
 mesh(K.mv(L([[-.34,.2,.012,.07,.9],[-.2,.3,.016,.085,.9],[0,.365,.018,.09,.9],[.2,.31,.016,.085,.9],[.33,.18,.012,.07,.9]],Y),0,FW-head.y+.05,fz-head.z,.1),B.fork);
 B.fw=mesh(wheel(FW,.088),B.fork);B.fw.position.set(0,FW-head.y,fz-head.z);B.rw=mesh(wheel(RW,.1),B.body);B.rw.position.set(0,RW,rz);
 /* rider: angular but built from tapered forms */
 const JK=['#ff5a3c'],JD=['#d8432c'],PT=['#3f63b8'],BT=['#6b4433'],GL=['#fdf2dc','#efe2c6'];
 const legs=mirror(s=>K.join([K.tube([s*.1,.96,.3],[s*.235,.8,-.1],.105,PT,9,.085),K.tube([s*.235,.8,-.1],[s*.225,.5,.17],.083,PT,9,.07),K.mv(K.paint(new THREE.IcosahedronGeometry(.092,2),CR),s*.24,.8,-.115),
  K.tube([s*.225,.56,.15],[s*.225,.44,.2],.085,BT,9,.085),K.mv(L([[-.17,0,.035,.04,.8],[-.06,.01,.05,.055,.7],[.09,.02,.055,.05,.7]],BT),s*.235,.42,.17)]));
 B.legs=mesh(K.join(legs),B.body);
 const up=[K.mv(L([[0,0,.13,.15,.85],[.1,0,.135,.17,.85],[.3,0,.135,.195,.8],[.44,0,.12,.215,.75],[.53,0,.07,.13,.8]],JK),0,.02,.02,-Math.PI/2+.33),
  K.mv(L([[-.02,0,.138,.158,.85],[.05,0,.138,.165,.85]],JD),0,.02,.02,-Math.PI/2+.33),
  /* backpack */
  K.mv(L([[.06,0,.075,.12,.8],[.12,0,.1,.145,.75],[.36,0,.1,.145,.75],[.44,0,.06,.1,.8]],['#1fb5a6']),0,.09,.2,-Math.PI/2+.33),K.mv(L([[0,0,.05,.09,.8],[.16,0,.05,.09,.8]],['#f7b52c','#eda81f']),0,.17,.29,-Math.PI/2+.33),
  K.cyl(.062,.062,.34,7,CR,0,.6,.1,0,0,Math.PI/2)];
 for(const q of mirror(s=>K.mv(K.paint(new THREE.IcosahedronGeometry(.108,2),JK),s*.215,.44,-.12)))up.push(q);
 B.torso=mesh(K.join(up),B.rider);B.rider.position.set(0,.94,.34);
 /* arms: upper arm + forearm stretch between shoulder, elbow and hand; the hand is a real glove */
 const seg=(r0,r1,c,cuff)=>{const g=[K.tube([0,0,0],[0,1,0],r0,c,12,r1)];if(cuff)g.push(K.mv(K.paint(new THREE.CylinderGeometry(r1*1.28,r1*1.2,.1,16),CR,0,.05),0,.95,0));return K.join(g)};
 const GV='#fff0d6',KN='#1fb5a6',PALM='#6b4433';
 const cap=(a,b,r,c)=>K.tube(a,b,r,c,10);
 /* gripping hand: origin on the grip, bar along x, wrist towards +z */
 const fist=s=>{const a=[K.mv(K.paint(new RoundedBoxGeometry(.105,.058,.1,3,.026),GV,0,.1,3),0,.022,.035,-.25),K.mv(K.paint(new RoundedBoxGeometry(.088,.022,.05,2,.01),KN,0,.05,3),0,.056,.012,-.12)];
  for(let i=0;i<4;i++){const x=(i-1.5)*.0265;a.push(cap([x,.036,-.008],[x,.014,-.047],.0155,GV),cap([x,.014,-.047],[x,-.024,-.036],.0148,GV),cap([x,-.024,-.036],[x,-.034,-.006],.0135,GV))}
  a.push(cap([-s*.05,.012,.03],[-s*.066,-.018,-.006],.0175,GV),cap([-s*.066,-.018,-.006],[-s*.045,-.034,-.022],.0155,GV));return K.join(a)};
 /* open hand for waving: fingers up, palm to the front */
 const open=s=>{const a=[K.mv(K.paint(new RoundedBoxGeometry(.1,.11,.045,3,.02),GV,0,.08,3),0,.055,0),K.mv(K.paint(new RoundedBoxGeometry(.07,.06,.012,2,.005),KN,0,0,3),0,.06,.024)];
  for(let i=0;i<4;i++){const x=(i-1.5)*.027,h=[.075,.092,.088,.066][s>0?i:3-i];a.push(cap([x,.1,0],[x*1.35,.1+h,-.008],.0155,GV))}a.push(cap([-s*.045,.04,0],[-s*.098,.085,-.012],.0175,GV));return K.join(a)};
 B.arms=mirror(s=>{const o={s,up:mesh(seg(.098,.08,JK),B.body),fo:mesh(seg(.07,.05,JK,1),B.body),fist:mesh(fist(s),B.body),open:mesh(open(s),B.body),w:0};o.open.visible=false;return o});
 B.fp=false;const Up=new V3(0,1,0),v1=new V3(),v2=new V3(),h=new V3(),e2=new V3(),sh=new V3(),qq=new THREE.Quaternion();
 const span=(m,a,b)=>{v1.subVectors(b,a);const l=v1.length();m.position.copy(a);m.quaternion.setFromUnitVectors(Up,v2.copy(v1).divideScalar(l||1));m.scale.set(1,l,1)};
 B.poseArms=(wave,t)=>{for(const o of B.arms){const s=o.s,ry=B.fork.rotation.y;h.set(s*.372,.236,.137);h.applyAxisAngle(Up,ry).add(B.fork.position);
   const w=s<0?wave:0,k=w*w*(3-2*w);o.fist.visible=k<.35;o.open.visible=k>=.35;
   if(k>0)h.lerp(v2.set(-.35+Math.sin(t*9)*.05*k,1.47,B.fp?-.42:-.3),k);
   if(B.fp){sh.set(s*.6,.86,.62);e2.set(s*.47,mix(.93,1.0,k),.27)}else{sh.set(s*.215,.44,-.12).applyEuler(B.rider.rotation).add(B.rider.position);e2.addVectors(sh,h).multiplyScalar(.5);e2.x+=s*.1;e2.y-=.1*(1-k*.6)}
   o.up.visible=!B.fp;if(!B.fp)span(o.up,sh,e2);
   o.fist.position.copy(h);o.fist.rotation.set(.1,ry-s*.17,-s*.07);o.open.position.copy(h);o.open.rotation.set(-.12,.1,Math.sin(t*9)*.36*k+.1);
   v2.set(0,k>=.35?-.0:.0,k>=.35?0:.075);v2.applyQuaternion(qq.setFromEuler(o.fist.rotation));v2.add(h);span(o.fo,e2,v2)}};
 B.head=new THREE.Group();B.head.position.set(0,.575,-.2);B.head.scale.setScalar(1.42);B.rider.add(B.head);
 /* face: open helmet, goggles pushed up, big eyes and a proud moustache */
 const SK='#e8a071',HR='#3a2430',ball=(r,c,x,y,z,sc=[1,1,1],rz=0,d=2)=>K.mv(K.paint(new THREE.IcosahedronGeometry(r,d),c,0,.08,3),x,y,z,0,0,rz,sc);
 const shell=new THREE.SphereGeometry(.182,24,12,0,6.2832,0,1.72);
 mesh(K.join([K.cyl(.06,.07,.12,10,SK,0,-.02,.02),ball(.155,SK,0,.12,-.012,[1,1,1],0,3),ball(.12,SK,0,.05,-.03,[1.05,.8,1]),
  K.mv(K.paint(shell,'#fdf2dc',0,.14,1.2),0,.145,.02,.34),K.mv(K.paint(new THREE.TorusGeometry(.18,.016,8,30),'#1fb5a6',0,0,3),0,.13,.018,Math.PI/2+.34),
  K.mv(L([[-.16,0,.012,.1,.9],[.02,0,.02,.13,.9]],['#1fb5a6']),0,.232,-.15,.22),K.mv(K.paint(new THREE.TorusGeometry(.187,.017,6,20,2.3),'#1fb5a6',0,0,3),0,.145,.02,0,Math.PI/2,0),
  ...mirror(s=>ball(.05,'#fffdf8',s*.058,.135,-.138,[.86,1.12,.5])),...mirror(s=>ball(.026,'#2a1d33',s*.052,.133,-.163,[.9,1.15,.5])),...mirror(s=>ball(.008,'#ffffff',s*.052+.009,.147,-.176)),
  ...mirror(s=>K.mv(K.paint(new RoundedBoxGeometry(.07,.02,.024,2,.009),HR,0,0,3),s*.058,.196,-.152,0,0,s*-.14)),
  ball(.032,'#dd8f61',0,.085,-.172,[1,.9,1]),...mirror(s=>K.tube([s*.006,.048,-.168],[s*.082,.056,-.142],.024,HR,8,.013)),...mirror(s=>ball(.05,SK,s*.15,.1,.0,[.5,1,.8])),
  ...mirror(s=>K.tube([s*.158,.1,.0],[s*.1,.0,-.06],.012,HR,6)),K.tube([-.1,0,-.06],[.1,0,-.06],.012,HR,6)]),B.head);
 B.body.add(B.fork,B.rider);B.lean.add(B.body);B.root.add(B.lean);scene.add(B.root);
 B.setFP=(on,narrow)=>{B.fp=on;B.torso.visible=B.head.visible=!on;B.screen.visible=!on;B.body.scale.x=on?narrow:1;B.dash.scale.x=1.12*(on?Math.min(1.5,.94/narrow):1)};
 /* rolling dust */
 const n=26,d=B.dust=new THREE.InstancedMesh(K.paint(new THREE.IcosahedronGeometry(1,2),'#f7dcb4',0,.1,3),new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false}),n);d.frustumCulled=false;B.dp=Array.from({length:n},()=>({t:9,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0}));scene.add(d);
 /* the bike without its rider, for when he has fallen off */B.root.userData.people=v=>{B.legs.visible=B.rider.visible=v;for(const a of B.arms){a.up.visible=a.fo.visible=a.fist.visible=v}};
 return B};
}
