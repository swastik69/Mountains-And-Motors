/* BIKE: a chunky faceted Himalayan-style adventure bike with a rider. -z is forward, origin on the ground. */
{
const K=G.K,V3=THREE.Vector3;
/* skin a body through cross-sections [z, yCentre, halfHeight, halfWidth, topPinch] -> faceted, bevelled, never a box */
const loft=(S,c,v=.045)=>{const ring=([z,y,h,w,t=.7])=>[[w*t,y+h],[w,y+h*.42],[w,y-h*.45],[w*.62,y-h],[-w*.62,y-h],[-w,y-h*.45],[-w,y+h*.42],[-w*t,y+h]].map(q=>[q[0],q[1],z]);
 const R=S.map(ring),p=[];for(let i=0;i<R.length-1;i++)for(let k=0;k<8;k++){const a=R[i][k],b=R[i][(k+1)%8],d=R[i+1][k],e=R[i+1][(k+1)%8];p.push(...a,...d,...b,...b,...d,...e)}
 for(const[r,f]of[[R[0],0],[R[R.length-1],1]])for(let k=1;k<7;k++)f?p.push(...r[0],...r[k+1],...r[k]):p.push(...r[0],...r[k],...r[k+1]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.computeVertexNormals();return K.paint(g,c,v)};
const flip=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i+=3){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,p.getX(i+1),p.getY(i+1),p.getZ(i+1));p.setXYZ(i+1,x,y,z)}g.computeVertexNormals();return g};
const L=(S,c,v)=>{const g=loft(S,c,v);/* check winding with signed volume */const p=g.attributes.position;let vol=0;for(let i=0;i<p.count;i+=3){const a=new V3().fromBufferAttribute(p,i),b=new V3().fromBufferAttribute(p,i+1),d=new V3().fromBufferAttribute(p,i+2);vol+=a.dot(b.cross(d))}return vol<0?flip(g):g};
const mirror=f=>[f(1),f(-1)];
const wheel=(R,w)=>{const a=[],T='#3a3550',n=20;
 a.push(K.mv(K.paint(new THREE.TorusGeometry(R-w,w,6,n),['#3a3550','#332e48'],.06),0,0,0,0,Math.PI/2,0));
 for(let i=0;i<n;i++){const u=(i+.5)/n*6.283;for(const s of[-1,1])a.push(K.mv(K.paint(new THREE.BoxGeometry(w*.8,.045,.075),T,.08),s*w*.45,Math.sin(u)*(R-.004),Math.cos(u)*(R-.004),-u+Math.PI/2,0,0))}
 a.push(K.mv(K.paint(new THREE.TorusGeometry(R-w*1.95,.022,4,n),'#d9d5e6',.03),0,0,0,0,Math.PI/2,0),K.cyl(.055,.055,.17,8,'#8e88a8',0,0,0,0,0,Math.PI/2));
 for(let i=0;i<14;i++){const u=i/14*6.283,r=R-w*1.95,o=(i%2?1:-1)*.06;a.push(K.tube([o,Math.sin(u+.25)*.05,Math.cos(u+.25)*.05],[0,Math.sin(u)*r,Math.cos(u)*r],.0075,'#cfcade',3))}
 a.push(K.mv(K.paint(new THREE.TorusGeometry(.12,.012,4,14),'#b9b4cc',.03),.085,0,0,0,Math.PI/2,0));return K.join(a)};

G.buildBike=(scene)=>{
 const mat=G.mat,B={root:new THREE.Group(),lean:new THREE.Group(),body:new THREE.Group(),fork:new THREE.Group(),rider:new THREE.Group()};
 const mesh=(g,p)=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const Y=['#f7b52c','#f2aa22'],CR=['#fdf2dc','#f5e7cc'],DK=['#4a4463','#413b58'],MT=['#a9a3bf','#9a94b2'],SEAT=['#5b4038','#513830'],RED='#e2503f';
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
  ...[0,1,2,3,4].map(i=>K.mv(K.paint(new THREE.CylinderGeometry(.115,.115,.026,8),MT,.04),0,.6+i*.042,-.1-i*.012,-.18,.39,0)),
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
  K.cyl(.1,.1,.52,9,['#3fa39a','#38968e'],0,1.1,.86,0,0,Math.PI/2),...mirror(s=>K.cyl(.106,.106,.035,9,'#f7b52c',s*.15,1.1,.86,0,0,Math.PI/2)),
 ]),B.body);
 /* fork group turns around the steering head */
 const head=new V3(0,.93,-.47),rk=.42;B.fork.position.copy(head);B.fork.rotation.x=0;
 const fg=[...mirror(s=>K.tube([s*.105,.1,.02],[s*.105,FW-head.y+.02,fz-head.z],.026,MT,7)),...mirror(s=>K.tube([s*.105,-.18,-.12],[s*.105,FW-head.y,fz-head.z],.036,DK,7)),K.box(.27,.05,.09,DK,0,.09,.01,rk),K.box(.27,.05,.09,DK,0,-.1,-.08,rk),
  /* bars, grips, mirrors, levers */
  K.tube([-.17,.2,.06],[.17,.2,.06],.017,DK),...mirror(s=>K.tube([s*.17,.2,.06],[s*.41,.24,.15],.017,DK)),...mirror(s=>K.tube([s*.31,.225,.112],[s*.44,.245,.162],.026,'#5b4038',7)),...mirror(s=>K.tube([s*.04,.11,.02],[s*.04,.2,.06],.02,DK)),
  ...mirror(s=>K.tube([s*.27,.22,.09],[s*.33,.42,.05],.009,DK,4)),...mirror(s=>K.mv(L([[-.018,0,.045,.075,.8],[.012,0,.04,.068,.8]],DK),s*.34,.44,.05)),
  /* round headlight, screen, beak */
  K.mv(K.paint(new THREE.CylinderGeometry(.115,.085,.12,10),DK),0,.06,-.13,-Math.PI/2),K.mv(K.paint(new THREE.CylinderGeometry(.098,.098,.02,10),'#fff3c4',.02),0,.06,-.195,-Math.PI/2),
  ...mirror(s=>K.cyl(.035,.03,.04,6,'#ff9a3c',s*.2,.02,-.1,-Math.PI/2)),...mirror(s=>K.tube([s*.1,.03,-.07],[s*.18,.02,-.09],.01,DK,4)),
  K.box(.17,.1,.05,DK,0,.27,-.0,-.5)];
 mesh(K.join(fg),B.fork);
 {const p=[],w=[[.12,.12,-.17],[.15,.27,-.13],[.12,.43,-.03]];for(let i=0;i<2;i++){const a=w[i],b=w[i+1],c0=[0,a[1],a[2]-.045],c1=[0,b[1],b[2]-.045];for(const s of[1,-1]){const A=[a[0]*s,a[1],a[2]],B1=[b[0]*s,b[1],b[2]];p.push(...A,...B1,...c0,...c0,...B1,...c1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(K.paint(g,'#bfe6f0',.05),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.62}));B.fork.add(m)}
 /* front mudguard moves with the wheel */
 mesh(K.mv(L([[-.34,.2,.012,.07,.9],[-.2,.3,.016,.085,.9],[0,.365,.018,.09,.9],[.2,.31,.016,.085,.9],[.33,.18,.012,.07,.9]],Y),0,FW-head.y+.05,fz-head.z,.1),B.fork);
 B.fw=mesh(wheel(FW,.062),B.fork);B.fw.position.set(0,FW-head.y,fz-head.z);B.rw=mesh(wheel(RW,.075),B.body);B.rw.position.set(0,RW,rz);
 /* rider: angular but built from tapered forms */
 const JK=['#e2583e','#d64e36'],JD=['#b83f2e','#ab3829'],PT=['#4d5f8f','#445583'],BT=['#5b4038','#4f362f'],GL=['#fdf2dc','#efe2c6'];
 const legs=mirror(s=>K.join([K.tube([s*.1,.96,.3],[s*.235,.8,-.1],.088,PT,7,.07),K.tube([s*.235,.8,-.1],[s*.225,.5,.17],.068,PT,7,.056),K.mv(K.paint(new THREE.IcosahedronGeometry(.078,0),CR),s*.24,.8,-.115),
  K.tube([s*.225,.56,.15],[s*.225,.44,.2],.066,BT,7,.066),K.mv(L([[-.17,0,.035,.04,.8],[-.06,.01,.05,.055,.7],[.09,.02,.055,.05,.7]],BT),s*.235,.42,.17)]));
 mesh(K.join(legs),B.body);
 const up=[K.mv(L([[0,0,.13,.15,.85],[.1,0,.135,.17,.85],[.3,0,.135,.195,.8],[.44,0,.12,.215,.75],[.53,0,.07,.13,.8]],JK),0,.02,.02,-Math.PI/2+.33),
  K.mv(L([[-.02,0,.138,.158,.85],[.05,0,.138,.165,.85]],JD),0,.02,.02,-Math.PI/2+.33),
  /* backpack */
  K.mv(L([[.06,0,.075,.12,.8],[.12,0,.1,.145,.75],[.36,0,.1,.145,.75],[.44,0,.06,.1,.8]],['#3fa39a','#38968e']),0,.09,.2,-Math.PI/2+.33),K.mv(L([[0,0,.05,.09,.8],[.16,0,.05,.09,.8]],['#f7b52c','#eda81f']),0,.17,.29,-Math.PI/2+.33),
  K.cyl(.062,.062,.34,7,CR,0,.6,.1,0,0,Math.PI/2)];
 const S=s=>[s*.215,.44,-.12],E=s=>[s*.36,.27,-.36],H=s=>[s*.385,.225,-.66];
 up.push(...mirror(s=>K.mv(K.paint(new THREE.IcosahedronGeometry(.093,0),JK),...S(s))),...mirror(s=>K.tube(S(s),E(s),.078,JK,7,.062)),...mirror(s=>K.tube(E(s),H(s),.064,JD,7,.048)),...mirror(s=>K.mv(K.paint(new THREE.IcosahedronGeometry(.066,0),GL),...H(s))));
 mesh(K.join(up),B.rider);B.rider.position.set(0,.94,.34);
 B.head=new THREE.Group();B.head.position.set(0,.56,-.2);B.rider.add(B.head);
 mesh(K.join([K.cyl(.06,.07,.12,6,'#e0a27c',0,-.02,.02),K.mv(K.paint(K.jit(new THREE.IcosahedronGeometry(.165,1),.012),['#fdf2dc','#f5e7cc'],.03),0,.14,0,0,0,0,[.92,1,1.08]),
  K.mv(L([[-.045,0,.075,.115,.8],[.03,0,.08,.14,.8]],DK),0,.13,-.135),K.mv(L([[-.04,0,.045,.09,.8],[.06,0,.055,.12,.8]],CR),0,.015,-.13),K.mv(L([[-.15,.01,.012,.1,.9],[.04,0,.02,.145,.9]],['#3fa39a']),0,.245,-.13,.15),
  K.box(.05,.035,.31,'#3fa39a',0,.3,.02,0,0,0),K.mv(K.paint(new THREE.TorusGeometry(.157,.016,4,14),'#3b3654',.02),0,.14,.01,Math.PI/2+.05)]),B.head);
 B.body.add(B.fork,B.rider);B.lean.add(B.body);B.root.add(B.lean);scene.add(B.root);
 /* rolling dust */
 const n=26,d=B.dust=new THREE.InstancedMesh(K.paint(new THREE.IcosahedronGeometry(1,0),['#e6c79f','#dcb98e'],.03),new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false}),n);d.frustumCulled=false;B.dp=Array.from({length:n},()=>({t:9,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0}));scene.add(d);
 return B};
}
