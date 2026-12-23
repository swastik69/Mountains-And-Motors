/* BIKE: a chunky faceted Himalayan-style adventure bike with a rider. -z is forward, origin on the ground. */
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

/* ---------- modelling kit. LOW trims segments for the game; the shapes stay the same ---------- */
const LOW=1,sg=(n,m=6)=>LOW?Math.max(m,Math.round(n*.5)):n;
class RBox{constructor(w,h,d,s,r){return LOW&&Math.max(w,h,d)<.075?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,LOW?Math.min(s,2):s,r)}}
const C3=p=>new THREE.CatmullRomCurve3(p.map(v=>new V3(...v)),false,'centripetal');
/* bent pipe through points, rounded ends */
const pipe=(p,r,c,seg=22,rad=10)=>{const cv=C3(p),g=[new THREE.TubeGeometry(cv,sg(seg,8),r,r<.012?5:sg(rad,7),false)];for(const e of[p[0],p[p.length-1]])g.push(new THREE.SphereGeometry(r,sg(rad,6),3).translate(...e));return K.paint(mergeGeometries(g.map(a=>{a=a.toNonIndexed();for(const k of Object.keys(a.attributes))if(k!=='position')a.deleteAttribute(k);return a})),c,0,.06,3)};
/* turned part: profile [radius, offset], axis along x */
const face=g=>{g=g.index?g.toNonIndexed():g;const q=g.attributes.position.array;let v=0;for(let i=0;i<q.length;i+=9)v+=q[i]*(q[i+4]*q[i+8]-q[i+5]*q[i+7])-q[i+1]*(q[i+3]*q[i+8]-q[i+5]*q[i+6])+q[i+2]*(q[i+3]*q[i+7]-q[i+4]*q[i+6]);if(v<0)for(let i=0;i<q.length;i+=9)for(let k=0;k<3;k++){const t=q[i+k];q[i+k]=q[i+3+k];q[i+3+k]=t}return g};
const turn=(p,c,x=0,y=0,z=0,n=36,cr=.6,keep)=>{let g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(Math.max(.0001,q[0]),q[1])),sg(n,12));if(!keep)g=face(g);return K.mv(K.paint(g,c,0,.08,cr),x,y,z,0,0,-Math.PI/2)};
/* smooth plate cut from an outline in the side view [z,y], rounded edge */
const plate=(o,t,c,x=0,bev=.012,holes=[],cr=.7)=>{const v=o.map(q=>new THREE.Vector2(q[0],q[1])),sh=new THREE.Shape(new THREE.SplineCurve([...v,v[0]]).getPoints(o.length*3));for(const[a,b,r]of holes){const h=new THREE.Path();h.absarc(a,b,r,0,6.2832,true);sh.holes.push(h)}
 const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.8,bevelSegments:2,curveSegments:7});g.translate(0,0,-t/2);g.rotateY(-Math.PI/2);return K.mv(K.paint(g,c,0,.1,cr),x,0,0)};
/* sculpted body skin: sections {z,y,h,w,top,bot,sq}; 40 points round, 7 steps between sections */
const skin=(S,c,o={})=>{const n=sg(o.n||40,18),sub=Math.max(2,Math.round((o.sub||7)*(LOW?.5:1))),key=['z','y','h','w','top','bot','sq'],D={top:.55,bot:.7,sq:.72};S=S.map(q=>{const r={};key.forEach((k,i)=>r[k]=q[i]??D[k]);return r});
 const M=[];for(let i=0;i<S.length-1;i++){const p0=S[Math.max(0,i-1)],p1=S[i],p2=S[i+1],p3=S[Math.min(S.length-1,i+2)];for(let k=0;k<sub;k++){const t=k/sub,q={};for(const e of key)q[e]=.5*(2*p1[e]+(p2[e]-p0[e])*t+(2*p0[e]-5*p1[e]+4*p2[e]-p3[e])*t*t+(3*p1[e]-p0[e]-3*p2[e]+p3[e])*t*t*t);M.push(q)}}M.push({...S[S.length-1]});
 const cap=(q,d)=>[.0,.3,.55,.78,.93].map(f=>{const r=Math.min(q.h,q.w)*(o.cap??.8);return{...q,z:q.z+d*r*(1-f)*.75*(1-f*.35),h:q.h*Math.sqrt(1-(1-f)**2)+.0004,w:q.w*Math.sqrt(1-(1-f)**2)+.0004}});
 const R0=[...cap(M[0],-1),...M,...cap(M[M.length-1],1).reverse()];if(o.mod)R0.forEach(o.mod);
 const R=R0.map(q=>Array.from({length:n},(_,i)=>{const u=i/n*6.28318,cs=Math.cos(u),sn=Math.sin(u),x=Math.sign(cs)*Math.abs(cs)**q.sq*q.w,v=Math.sign(sn)*Math.abs(sn)**q.sq;return[x*(v>0?mix(1,q.top,v**2.2):mix(1,q.bot,v*v)),q.y+v*q.h,q.z]})),p=[];
 for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=R[i][k],b=R[i][(k+1)%n],d=R[i+1][k],e=R[i+1][(k+1)%n];p.push(...a,...b,...d,...b,...e,...d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return o.raw?g:K.paint(g,c,0,o.shade??.1,3)};
const bolt=(x,y,z,r=.011,c='#d9d5e6')=>turn([[0,.012],[r*.9,.012],[r,.006],[r,-.006]],c,x,y,z,6,.4);
const boltL=(x,y,z,r,c)=>K.mv(bolt(0,0,0,r,c),x,y,z,0,Math.PI,0);
const ring=(n,r,f)=>Array.from({length:n},(_,i)=>f(Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r,i/n*6.2832,i));
Object.assign(K.RM,{'#2b2838':[.88,0],'#35313f':[.8,0],'#e9b04a':[.24,.8],'#33303d':[.42,.35],'#4c4858':[.38,.55],'#c9c6d6':[.22,.9],'#8f8aa0':[.34,.8],'#c47a3d':[.52,0],'#a8622c':[.6,0],'#ff6a2b':[.3,0],'#e23a2b':[.18,0],'#fff7dc':[.06,0],'#ffb02e':[.15,0],'#5f6b78':[.5,.2]});
const TY='#2b2838',GOLD='#e9b04a',BLK='#33303d',GUN='#4c4858',CHR='#c9c6d6',ALU='#8f8aa0',TAN='#c47a3d',ORG='#ff6a2b';
const wheel=(R,w,rear)=>{const a=[],rr=R-w*1.72,x=v=>v;
 /* tyre: rounded carcass, two centre rows of angled blocks and shoulder knobs */
 const pf=[];for(let i=0;i<=16;i++){const u=-.62+i/16*(Math.PI+1.24);pf.push([R-w-.012+Math.sin(u)*w*.98,-Math.cos(u)*w*1.02])}a.push(turn(pf,TY,0,0,0,56,3));
 const n=LOW?(rear?22:24):rear?30:34,blk=(ang,px,rad,sx,sy,sz,yaw,roll)=>{const g=K.paint(new RBox(sx,sy,sz,1,.007),'#35313f',0,.05,1.1);K.mv(g,0,0,0,0,yaw,roll);K.mv(g,px,rad,0);return K.mv(g,0,0,0,ang)};
 for(let i=0;i<n;i++){const u=i/n*6.28318,o=3.1416/n;for(const s of[-1,1]){a.push(blk(u+(s>0?o:0),s*w*.27,R-.016,w*.5,.03,R*.135,s*.42,-s*.16));a.push(blk(u+(s>0?0:o),s*w*.74,R-w*.32,w*.42,.032,R*.12,s*.12,-s*.82))}}
 /* rim with a rolled lip, 32 laced spokes, hub, disc */
 a.push(turn([[rr+.018,-w*.72],[rr+.026,-w*.66],[rr+.016,-w*.58],[rr-.006,-w*.4],[rr-.016,-w*.14],[rr-.016,w*.14],[rr-.006,w*.4],[rr+.016,w*.58],[rr+.026,w*.66],[rr+.018,w*.72]],GOLD,0,0,0,56,1.4,1));a.push(turn([[rr+.02,-w*.7],[rr+.004,-w*.3],[rr+.004,w*.3],[rr+.02,w*.7]].reverse(),GOLD,0,0,0,56,1.4,1));
 for(let i=0;i<(LOW?24:32);i++){const s=i%2?1:-1,u=i/(LOW?24:32)*6.28318,d=(i%4<2?1:-1)*.62;a.push(K.tube([s*.052,Math.sin(u+d)*.062,Math.cos(u+d)*.062],[s*w*.12,Math.sin(u)*(rr-.01),Math.cos(u)*(rr-.01)],.0052,CHR,5),K.tube([s*w*.12,Math.sin(u)*(rr-.034),Math.cos(u)*(rr-.034)],[s*w*.12,Math.sin(u)*(rr-.01),Math.cos(u)*(rr-.01)],.0085,GOLD,5))}
 a.push(turn([[0,-.085],[.024,-.085],[.03,-.07],[.074,-.062],[.076,-.046],[.036,-.036],[.032,0],[.036,.036],[.076,.046],[.074,.062],[.03,.07],[.024,.085],[0,.085]],ALU,0,0,0,32));
 const disc=(ro,ri,px)=>{const sh=new THREE.Shape(),N=10;for(let i=0;i<=40;i++){const t=i/40*6.28318,r=ro*(1+.018*Math.cos(t*N));i?sh.lineTo(Math.cos(t)*r,Math.sin(t)*r):sh.moveTo(r,0)}const h=new THREE.Path();h.absarc(0,0,ri,0,6.2832,true);sh.holes.push(h);for(let i=0;i<10;i++){const t=i/10*6.28318,r=mix(ri,ro,i%2?.68:.36),q=new THREE.Path();q.absarc(Math.cos(t)*r,Math.sin(t)*r,.0075,0,6.2832,true);sh.holes.push(q)}
  const g=new THREE.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:false,curveSegments:4});g.translate(0,0,-.004);g.rotateY(Math.PI/2);const o=[K.mv(K.paint(g,CHR,0,.05,.5),px,0,0)];for(let i=0;i<6;i++){const t=i/6*6.28318;o.push(K.tube([px,Math.sin(t)*.05,Math.cos(t)*.05],[px,Math.sin(t+.35)*(ri+.008),Math.cos(t+.35)*(ri+.008)],.011,BLK,7))}return o};
 a.push(...disc(rear?.125:.158,rear?.083:.112,rear?.098:-.098));
 if(rear){const sh=new THREE.Shape(),N=30;for(let i=0;i<N*4;i++){const t=i/(N*4)*6.28318,r=[.122,.134,.134,.122][i%4];i?sh.lineTo(Math.cos(t)*r,Math.sin(t)*r):sh.moveTo(r,0)}for(let i=0;i<5;i++){const t=i/5*6.28318,q=new THREE.Path();q.absarc(Math.cos(t)*.082,Math.sin(t)*.082,.022,0,6.2832,true);sh.holes.push(q)}const g=new THREE.ExtrudeGeometry(sh,{depth:.01,bevelEnabled:false});g.rotateY(Math.PI/2);a.push(K.mv(K.paint(g,GOLD,0,.05,.5),-.112,0,0))}
 return K.join(a)};

G.buildBike=(scene)=>{
 const mat=G.mat,B={root:new THREE.Group(),lean:new THREE.Group(),body:new THREE.Group(),fork:new THREE.Group(),rider:new THREE.Group()};
 const mesh=(g,p)=>{const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const Y=['#ffb81f'],CR=['#fdf2dc','#f5e7cc'],DK=['#4a4463','#413b58'],MT=['#a9a3bf','#9a94b2'],SEAT=['#6b4433'],RED='#e2503f';
 const RW=.345,FW=.375,rz=.77,fz=-.82;
 /* PAINT: every coloured panel shares one drawn livery (left and right have their own half, so lettering reads both ways) */
 const LIV=G.LIVERIES={snow:{name:'Snow',a:'#f6f1e6',b:'#1aa6b7',c:'#ff6a2b',d:'#27405f',t:'#27405f'},glacier:{name:'Glacier',a:'#18a5b6',b:'#fff4de',c:'#ff7a2e',d:'#0f6f86',t:'#fff4de'},marigold:{name:'Marigold',a:'#ffb01f',b:'#fff4de',c:'#e2412f',d:'#c97a10',t:'#7a2b1c'},night:{name:'Night',a:'#2c3357',b:'#ff8a3c',c:'#ffd23e',d:'#1b2040',t:'#ffd9a8'}};
 const pc=document.createElement('canvas');pc.width=2048;pc.height=1024;const px=pc.getContext('2d'),pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=8;
 const pmat=new THREE.MeshPhysicalMaterial({map:pt,roughness:.34,metalness:.0,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:1});B.paintMat=pmat;
 const Z0=-1.2,ZS=2.5,Y0=.55,YS=.68; /* side-view window that the canvas covers */
 B.livery=k=>{const L=LIV[k];B.livName=k;for(let h=0;h<2;h++){px.save();px.beginPath();px.rect(0,h*512,2048,512);px.clip();px.translate(0,h*512);px.fillStyle=L.a;px.fillRect(0,0,2048,512);
   const X=z=>(z-Z0)/ZS*2048,Yp=y=>(1-(y-Y0)/YS)*512,pl=(q,c)=>{px.fillStyle=c;px.beginPath();q.forEach((v,i)=>i?px.lineTo(X(v[0]),Yp(v[1])):px.moveTo(X(v[0]),Yp(v[1])));px.closePath();px.fill()};
   /* our own graphic: a ridge line running along the tank and tail */
   const R=[[-.555,.87],[-.5,.915],[-.45,.9],[-.35,.985],[-.31,.955],[-.24,1.03],[-.17,.965],[-.13,.985],[-.03,.905],[.05,.93],[.16,.87]],dn=(q,d)=>q.map(v=>[v[0],v[1]-d]);
   pl([...R,[.16,.5],[-.555,.5]],L.c);pl([...dn(R,.022),[.16,.5],[-.555,.5]],L.b);pl([...dn(R,.085),[.16,.5],[-.555,.5]],L.d);
   const T=[[.42,.86],[.62,.9],[.7,.885],[.84,.935],[.95,.91],[1.2,.97]];pl([...T,[1.2,.5],[.42,.5]],L.c);pl([...dn(T,.014),[1.2,.5],[.42,.5]],L.b);
   /* side plate: plain, with the engine size */ px.fillStyle=L.a;px.fillRect(X(.055),Yp(.836),X(.41)-X(.055),512);px.save();px.translate(X(.235),Yp(.735));px.scale(h?1:-1,1);px.fillStyle=L.c;px.font="800 84px 'Baloo 2',system-ui,sans-serif";px.textAlign='center';px.textBaseline='middle';px.transform(1,0,-.18,1,0,0);px.fillText('400',0,0);px.restore();
   /* front mudguard tip */ pl([[-1.2,1.3],[-1.0,1.3],[-1.04,.4],[-1.2,.4]],L.c);pl([[-1.2,1.3],[-1.03,1.3],[-1.07,.4],[-1.2,.4]],L.b);
   px.save();px.translate(X(-.2),Yp(.888));px.scale(h?1:-1,1);px.fillStyle=k==='night'?L.d:'#fff';px.font="800 84px 'Baloo 2',system-ui,sans-serif";px.textAlign='center';px.textBaseline='middle';px.transform(1,0,-.18,1,0,0);px.fillText('YETI',0,0);px.restore();
   px.restore()}pt.needsUpdate=true;B.top&&B.top.material.color.set(L.b);B.top2&&B.top2.material.color.set(L.c)};
 const painted=(list,p)=>{const g=mergeGeometries(list.map(a=>{a=K.paint(a,'#ffffff',0,0,3);a.deleteAttribute('color');a.deleteAttribute('rm');return a})),q=g.attributes.position,uv=new Float32Array(q.count*2);
  p.updateMatrixWorld&&0;const off=p===B.fork?[.93,-.47]:[0,0];for(let i=0;i<q.count;i+=3){const cx=q.getX(i)+q.getX(i+1)+q.getX(i+2),h=cx>0?0:1;for(let k=i;k<i+3;k++){uv[k*2]=(q.getZ(k)+off[1]-Z0)/ZS;const v=Math.min(.995,Math.max(.005,(q.getY(k)+off[0]-Y0)/YS));uv[k*2+1]=(h?0:.5)+v*.5}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));const m=new THREE.Mesh(g,pmat);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const raw={raw:1};
 const TANK=[[-.5,.93,.075,.085,.7,.8],[-.43,.965,.125,.165,.5,.8],[-.33,.985,.155,.212,.46,.78],[-.22,.985,.162,.218,.48,.74],[-.1,.965,.15,.182,.55,.7],[.02,.93,.122,.132,.62,.75],[.12,.895,.085,.105,.7,.8]];
 painted([skin(TANK,'',{raw:1,n:56,sub:9}),
  /* tail: slim upswept cowl either side of the seat */
  skin([[.36,.835,.03,.12,.95,.8],[.55,.85,.05,.148,.9,.7],[.75,.885,.052,.142,.9,.62],[.95,.93,.04,.112,.9,.6],[1.06,.955,.026,.085,.9,.7]],'',raw),
  /* side number plates */
  ...mirror(s=>K.mv(plate([[.1,.64],[.075,.73],[.115,.815],[.25,.83],[.375,.8],[.35,.7],[.24,.625]],.012,'#ffffff',0,.012),s*.158,0,0,0,0,0))],B.body);
 /* tank top stripe follows the crown of the tank */
 {const st=(w0,w1,l)=>{const cv=[];for(let i=0;i<=40;i++){const z=mix(-.47,.11,i/40);let k=0;while(k<TANK.length-2&&z>TANK[k+1][0])k++;const p0=TANK[Math.max(0,k-1)],p1=TANK[k],p2=TANK[k+1],p3=TANK[Math.min(TANK.length-1,k+2)],t=(z-p1[0])/(p2[0]-p1[0]),f=e=>{const a=q=>q[e];return .5*(2*a(p1)+(a(p2)-a(p0))*t+(2*a(p0)-5*a(p1)+4*a(p2)-a(p3))*t*t+(3*a(p1)-a(p0)-3*a(p2)+a(p3))*t*t*t)};cv.push([z,f(1)+f(2)+l])}
   const p=[];for(let i=0;i<40;i++)for(const[a,b]of[[w0,w1]]){const A=cv[i],D=cv[i+1];for(const s of[1,-1]){const q=[[s*a,A[1],A[0]],[s*b,A[1],A[0]],[s*a,D[1],D[0]],[s*b,D[1],D[0]]];s>0?p.push(...q[0],...q[2],...q[1],...q[1],...q[2],...q[3]):p.push(...q[0],...q[1],...q[2],...q[1],...q[3],...q[2])}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({roughness:.34,clearcoat:.9,clearcoatRoughness:.12}));m.receiveShadow=true;B.body.add(m);return m};B.top=st(0,.026,.0022);B.top2=st(.032,.039,.0022)}
 /* everything on the frame */
 const parts=[
  /* bench seat with stitched ribs */
  skin(Array.from({length:23},(_,i)=>{const t=i/22,z=mix(.07,.9,t),y=.905+.075*G.sst(.35,1,t)-.022*Math.sin(Math.min(1,t*2.2)*3.14),rib=(i%2?.0055:-.003)*(t>.12&&t<.93?1:0);return[z,y,.058+rib,mix(.098,.158,G.sst(0,.38,t))-.03*G.sst(.6,1,t),.84,.95,.55]}),TAN,{sub:4,n:36,shade:.16}),
  pipe([[-.1,.872,.1],[-.156,.862,.4],[-.134,.92,.82],[0,.947,.955],[.134,.92,.82],[.156,.862,.4],[.1,.872,.1]],.007,'#fff0d6',60,6),
  /* frame: twin cradle, spine, subframe */
  ...mirror(s=>pipe([[s*.035,.93,-.46],[s*.075,.72,-.385],[s*.11,.42,-.33],[s*.115,.285,-.22],[s*.115,.27,.1],[s*.125,.33,.28],[s*.135,.55,.32],[s*.13,.82,.3]],.0215,GUN,48,12)),
  ...mirror(s=>pipe([[s*.13,.82,.28],[s*.132,.835,.6],[s*.105,.905,.98]],.017,GUN)),...mirror(s=>pipe([[s*.135,.55,.32],[s*.14,.68,.52],[s*.125,.86,.78]],.015,GUN)),K.tube([-.13,.55,.32],[.13,.55,.32],.02,GUN,10),
  /* engine: crankcase, covers, finned barrel, head */
  skin([[-.27,.45,.085,.095],[-.17,.44,.135,.135],[0,.435,.15,.145],[.17,.45,.14,.14],[.28,.47,.09,.11]],GUN,{n:32}),
  ...[-.2,-.1,.02,.14].map(z=>K.mv(K.paint(new RBox(.3,.02,.012,1,.004),BLK,0,0,1.2),0,.318,z)),...mirror(s=>[-.19,.2].map(z=>K.mv(K.paint(new RBox(.03,.09,.05,2,.012),ALU,0,0,1.3),s*.118,z<0?.5:.52,z,z<0?.3:-.3))).flat(),
  turn([[0,.068],[.05,.066],[.06,.055],[.105,.05],[.122,.036],[.128,.012],[.128,-.03]],ALU,.142,.44,-.03),turn([[.034,.074],[.044,.074],[.044,.05]],GOLD,.142,.44,-.03),...ring(8,.112,(a,b)=>bolt(.188,.44+a,-.03+b,.0085)),
  K.mv(turn([[0,.055],[.045,.053],[.052,.046],[.086,.042],[.1,.028],[.104,-.02]],ALU,0,0,0),-.142,.45,-.08,0,Math.PI,0),...ring(6,.09,(a,b)=>boltL(-.182,.45+a,-.08+b,.0085)),
  K.mv(turn([[0,.04],[.06,.036],[.074,.02],[.078,-.02]],BLK,0,0,0),-.142,.46,.13,0,Math.PI,0),K.mv(turn([[0,.03],[.05,.026],[.058,-.01]],BLK,0,0,0),.142,.47,.15),
  ...Array.from({length:8},(_,i)=>K.mv(K.paint(new RBox(.255-Math.abs(i-3.5)*.004,.0125,.262-Math.abs(i-3.5)*.004,2,.006),i>5?GUN:ALU,0,.02,1.2),0,.012+i*.0285,0)).map(g=>K.mv(g,0,.585,-.13,-.2)),
  K.mv(K.paint(new THREE.CylinderGeometry(.095,.1,.25,28),BLK,0),0,.68,-.15,-.2),K.mv(K.paint(new RBox(.2,.07,.2,4,.03),GUN,0,.05,1.4),0,.832,-.178,-.2),...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.03,.03,.012,20),GOLD,0),s*.106,.832,-.178,0,0,Math.PI/2)),
  pipe([[-.1,.79,-.22],[-.15,.83,-.24],[-.13,.88,-.2]],.008,'#2b2838',14,8),
  /* intake and air box */
  pipe([[.02,.75,-.05],[.02,.74,.05],[.02,.72,.12]],.036,BLK,14,16),K.mv(K.paint(new RBox(.21,.2,.17,4,.035),BLK,0,.06,1.4),0,.71,.2),
  /* oil cooler */
  K.mv(K.paint(new RBox(.24,.13,.035,2,.01),BLK,0,0,1.2),0,.66,-.405,-.1),...Array.from({length:7},(_,i)=>K.box(.205,.005,.008,ALU,0,.61+i*.0165,-.426+i*-.0002,-.1)),
  /* bash plate */
  skin([[-.4,.415,.012,.1,.95,.95],[-.35,.33,.014,.125,.95,.95],[-.24,.262,.014,.14,.95,.95],[0,.238,.014,.145,.95,.95],[.2,.25,.014,.13,.95,.95]],CHR,{n:28}),...[-.16,-.04,.08].flatMap(z=>mirror(s=>K.box(.05,.004,.018,BLK,s*.06,.2235,z))),
  /* header sweeps out of the head, along the right side, into a high twin-tip silencer */
  pipe([[.04,.8,-.26],[.075,.775,-.36],[.12,.7,-.41],[.172,.62,-.37],[.196,.585,-.24],[.2,.59,-.02],[.204,.62,.18],[.212,.665,.36]],.0265,CHR,54,16),turn([[.036,.012],[.04,.004],[.036,-.012]],GOLD,.05,.795,-.285,20),
  K.mv(skin([[-.29,0,.044,.044,.9,.9,1],[-.2,0,.066,.06,.9,.9,.9],[.05,0,.072,.064,.9,.9,.85],[.23,0,.066,.058,.9,.9,.9]],GUN,{n:32}),.232,.725,.65,-.21),
  K.mv(plate([[-.18,-.04],[-.05,-.052],[.12,-.046],[.16,0],[.12,.046],[-.05,.052],[-.18,.04],[-.2,0]],.004,ALU,0,.005,[[-.12,0,.012],[-.06,0,.012],[0,0,.012],[.06,0,.012],[.11,0,.012]]),.302,.725,.64,-.21),
  ...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.022,.022,.05,18,1,true),CHR,0),.232+s*.027,.782,.91,Math.PI/2-.21)),...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.018,.018,.004,18),'#2b2838',0),.232+s*.027,.783,.912,Math.PI/2-.21)),
  K.tube([.2,.76,.62],[.135,.84,.6],.011,GUN,8),
  /* swingarm, chain, guard, shock */
  ...mirror(s=>plate([[.24,.455],[.24,.4],[.45,.355],[.72,.31],[.83,.318],[.84,.372],[.74,.392],[.5,.425]],.03,ALU,s*.125,.01,s<0?[[.38,.402,.02]]:[[.38,.402,.02]])),K.tube([-.12,.43,.27],[.12,.43,.27],.034,GUN,14),
  ...mirror(s=>turn([[0,.022],[.02,.02],[.026,.008],[.026,-.01]],GOLD,s*.146,RW,rz,18)),
  ...(()=>{const o=[],a=[.46,.13,.058],b=[RW,rz,.128],P=[];const N=44;for(let i=0;i<N;i++){const t=i/N*4;let y,z,an;if(t<1.5){const k=t/1.5;y=mix(a[0]+a[2],b[0]+b[2],k);z=mix(a[1],b[1],k);an=Math.atan2(-(b[0]+b[2]-a[0]-a[2]),b[1]-a[1])}else if(t<2){const k=(t-1.5)/.5*3.1416;y=b[0]+Math.cos(k)*b[2];z=b[1]+Math.sin(k)*b[2];an=k}else if(t<3.5){const k=(t-2)/1.5;y=mix(b[0]-b[2],a[0]-a[2],k)-Math.sin(k*3.14)*.012;z=mix(b[1],a[1],k);an=.12}else{const k=(t-3.5)/.5*3.1416;y=a[0]-Math.cos(k)*a[2];z=a[1]-Math.sin(k)*a[2];an=k}o.push(K.mv(K.paint(new RBox(i%2?.017:.022,.02,.032,1,.007),i%2?GUN:CHR,0,0,1.2),-.107,y,z,an))}return o})(),
  plate([[.27,.53],[.45,.515],[.68,.5],[.8,.47],[.82,.487],[.7,.527],[.45,.55],[.28,.557]],.03,BLK,-.112,.008),
  K.tube([0,.42,.4],[0,.8,.27],.021,GOLD,14),K.tube([0,.72,.297],[0,.8,.27],.04,GUN,18),(()=>{const p=[];for(let i=0;i<=100;i++){const t=i/100,u=t*6.28318*6.5;p.push([Math.cos(u)*.045,mix(.455,.705,t)+Math.sin(u)*.0155,mix(.388,.3025,t)+Math.sin(u)*.042])}return pipe(p,.0095,ORG,190,8)})(),
  /* pegs, levers, stand */
  ...mirror(s=>K.tube([s*.125,.385,.19],[s*.19,.375,.2],.016,GUN,10)),...mirror(s=>K.mv(K.paint(new RBox(.105,.026,.052,2,.01),BLK,0,0,1.2),s*.245,.378,.2)),...mirror(s=>Array.from({length:5},(_,i)=>K.box(.007,.012,.054,ALU,s*(.205+i*.02),.394,.2))).flat(),
  pipe([[-.17,.395,.1],[-.19,.4,-.02],[-.19,.405,-.09]],.0085,ALU,14,8),K.tube([-.18,.405,-.09],[-.235,.405,-.09],.012,'#2b2838',10),pipe([[.17,.36,.17],[.195,.345,.04],[.2,.35,-.06]],.0095,ALU,14,8),K.box(.05,.012,.045,BLK,.21,.36,-.07),
  pipe([[-.13,.3,.12],[-.185,.27,.32],[-.2,.29,.46]],.0125,BLK,14,10),
  /* crash bars */
  ...mirror(s=>pipe([[s*.1,.8,-.41],[s*.215,.79,-.43],[s*.262,.68,-.4],[s*.258,.5,-.34],[s*.2,.375,-.29],[s*.115,.33,-.27]],.0165,BLK,44,12)),
  /* tail: hugger, plate, lamps, indicators, rack */
  skin(Array.from({length:12},(_,i)=>{const u=mix(-.55,1.0,i/11);return[rz+Math.sin(u)*(RW+.05),RW+Math.cos(u)*(RW+.05),.011,.1-.018*Math.abs(u),.92,.92]}),BLK,{n:26,sub:3}),
  pipe([[0,.905,1.02],[0,.84,1.14],[0,.74,1.19]],.021,BLK,16,12),K.mv(K.paint(new RBox(.2,.135,.012,2,.005),'#fff7dc',0,0,1.2),0,.7,1.215,-.14),K.mv(K.paint(new RBox(.214,.15,.01,2,.005),BLK,0,0,1.2),0,.7,1.207,-.14),
  K.mv(K.paint(new RBox(.17,.066,.05,4,.022),BLK,0,0,1.4),0,.865,1.112,-.2),...mirror(s=>K.mv(K.paint(new THREE.SphereGeometry(.027,20,12),'#e23a2b',0,.2,3),s*.039,.868,1.132,-.2,0,0,[1,1,.5])),
  ...mirror(s=>K.tube([s*.03,.86,1.12],[s*.145,.86,1.12],.0085,BLK,8)),...mirror(s=>K.mv(K.paint(new THREE.SphereGeometry(.026,18,12),'#ffb02e',0,.1,3),s*.165,.86,1.12,0,0,0,[1.35,.8,.9])),
  pipe([[-.13,.93,.7],[-.145,.985,.82],[-.13,1.0,1.02],[0,1.003,1.09],[.13,1.0,1.02],[.145,.985,.82],[.13,.93,.7]],.0125,BLK,60,10),...[.86,.94,1.02].map(z=>K.tube([-.135,1.0,z],[.135,1.0,z],.0085,BLK,8)),
  /* filler cap */
  K.mv(K.paint(new THREE.CylinderGeometry(.052,.057,.016,36),CHR,0,.05,.8),0,1.146,-.265,.02),K.mv(K.paint(new THREE.CylinderGeometry(.036,.036,.01,30),BLK,0,.05,.8),0,1.157,-.265,.02),...ring(6,.0445,(a,b)=>K.mv(K.paint(new THREE.CylinderGeometry(.0045,.0045,.006,8),GUN,0),a,1.156,-.265+b)),K.mv(K.paint(new RBox(.034,.007,.01,1,.003),CHR,0),0,1.164,-.265)];
 mesh(K.join(parts),B.body);
 B.bags=mesh(K.join([...mirror(s=>K.mv(skin([[-.2,0,.125,.075,.85,.85,.6],[0,0,.14,.092,.85,.85,.55],[.2,0,.125,.075,.85,.85,.6]],'#a8622c',{n:32}),s*.33,.69,.74)),...mirror(s=>K.mv(skin([[-.205,0,.05,.088,.9,.9,.6],[0,0,.055,.102,.9,.9,.55],[.205,0,.05,.088,.9,.9,.6]],TAN,{n:32}),s*.332,.785,.74)),...mirror(s=>[-.1,.1].flatMap(z=>[K.box(.012,.19,.03,'#fff0d6',s*.432,.71,.74+z),K.box(.016,.035,.042,GOLD,s*.437,.69,.74+z)])).flat(),
  K.mv(K.paint(new THREE.CapsuleGeometry(.095,.36,8,24),'#1fb5a6',0,.12,3),0,1.105,.93,0,0,Math.PI/2),...mirror(s=>K.mv(K.paint(new THREE.TorusGeometry(.097,.009,8,30),'#fff0d6',0,0,3),s*.14,1.105,.93,0,Math.PI/2,0))]),B.body);
 /* front end turns around the steering head */
 const head=new V3(0,.93,-.47),rk=.42;B.fork.position.copy(head);const ax=[0,FW-head.y,fz-head.z],at=t=>[mix(.115,ax[1],t),mix(.055,ax[2],t)];
 const leg=(s,t0,t1,r,c,r2)=>{const a=at(t0),b=at(t1);return K.tube([s*.118,...a],[s*.118,...b],r,c,18,r2)};
 const fg=[...mirror(s=>leg(s,0,.62,.0265,GOLD)),...mirror(s=>leg(s,.52,1,.036,GUN,.033)),
  /* ribbed rubber gaiters */
  ...mirror(s=>Array.from({length:9},(_,i)=>{const p=at(.3+i*.031);return K.mv(K.paint(new THREE.TorusGeometry(.034+(i*.0009),.0105,8,24),BLK,0,.05,3),s*.118,p[0],p[1],Math.PI/2+.39)})).flat(),
  ...[[.015,.035],[.2,.032]].map(([t,h])=>{const p=at(t);return K.mv(K.paint(new RBox(.31,h,.085,4,.015),GUN,0,.05,1.4),0,p[0],p[1],.4)}),...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.02,.02,.012,6),GOLD,0),s*.118,.142,.066,.4)),
  K.tube([0,.13,.06],[0,-.12,-.05],.034,GUN,14),
  ...mirror(s=>turn([[0,.018],[.017,.016],[.022,.006],[.022,-.012]],GOLD,s*.145,ax[1],ax[2],18)),
  /* brake caliper */
  K.mv(K.paint(new RBox(.05,.115,.062,4,.018),ORG,0,.08,1.4),-.122,ax[1]+.09,ax[2]+.115,-.6),pipe([[-.13,ax[1]+.14,ax[2]+.1],[-.15,-.2,-.05],[-.14,.05,.03],[-.2,.21,.06]],.006,'#2b2838',26,7),
  /* handlebar with cross brace, clamps, grips, switch pods, levers */
  pipe([[-.42,.245,.155],[-.3,.232,.115],[-.17,.205,.045],[-.08,.165,.03],[.08,.165,.03],[.17,.205,.045],[.3,.232,.115],[.42,.245,.155]],.0145,GOLD,56,12),K.tube([-.15,.2,.045],[.15,.2,.045],.009,GOLD,10),K.mv(K.paint(new THREE.CapsuleGeometry(.021,.09,6,16),BLK,0,0,3),0,.2,.045,0,0,Math.PI/2),...mirror(s=>K.mv(K.paint(new RBox(.04,.06,.045,3,.012),GUN,0,0,1.4),s*.055,.15,.035)),
  ...mirror(s=>Array.from({length:9},(_,i)=>{const t=i/8,x=mix(.305,.425,t);return K.mv(K.paint(new THREE.TorusGeometry(.0185,.0085,8,20),'#2b2838',0,0,3),s*x,mix(.233,.246,t),mix(.117,.157,t),0,Math.PI/2-s*.3,0)})).flat(),...mirror(s=>K.mv(K.paint(new THREE.CapsuleGeometry(.016,.03,6,16),GOLD,0,0,3),s*.442,.247,.162,0,s*-.32,Math.PI/2)),
  ...mirror(s=>K.mv(K.paint(new RBox(.05,.05,.05,3,.014),BLK,0,0,1.4),s*.268,.23,.095,0,-s*.33,0)),K.mv(K.paint(new RBox(.016,.014,.012,1,.004),'#e23a2b',0),.262,.262,.1),K.mv(K.paint(new RBox(.016,.012,.012,1,.004),'#ffb02e',0),-.262,.262,.1),
  ...mirror(s=>pipe([[s*.25,.232,.055],[s*.33,.232,.045],[s*.42,.238,.085]],.0082,CHR,18,8)),K.mv(K.paint(new RBox(.065,.036,.046,3,.01),GUN,0,0,1.4),.225,.255,.06,0,-.25,0),
  pipe([[-.24,.23,.06],[-.17,.27,-.02],[-.06,.16,-.1],[-.03,.0,-.06]],.0058,'#2b2838',24,7),pipe([[.24,.23,.06],[.17,.27,-.03],[.07,.15,-.1],[.04,0,-.06]],.0058,'#2b2838',24,7),
  /* mirrors */
  ...mirror(s=>pipe([[s*.232,.235,.075],[s*.243,.31,.058],[s*.3,.4,.05],[s*.345,.428,.05]],.0078,BLK,20,8)),...mirror(s=>K.mv(turn([[0,-.024],[.03,-.021],[.053,-.008],[.061,.007],[.057,.013],[.053,.0105]],BLK,0,0,0,36,1.2),s*.352,.438,.055,0,-Math.PI/2+s*.12,0)),
  ...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.0545,.0545,.003,32),'#a9dcf7',0,.2,.8),s*.352,.438,.0665,Math.PI/2,0,s*-.12)),
  /* lamp: soft square housing with two stacked round projectors and light rings */
  K.mv(K.paint(new RBox(.215,.235,.12,6,.05),BLK,0,.08,1.6),0,.045,-.165,.06),K.mv(K.paint(new RBox(.19,.21,.03,5,.014),GUN,0,0,1.5),0,.049,-.222,.06),
  ...[.053,-.047].flatMap((y,i)=>[K.mv(K.paint(new THREE.CylinderGeometry(.043,.043,.01,30),CHR,0,0,.7),0,.05+y,-.238,-Math.PI/2+.06),K.mv(K.paint(new THREE.SphereGeometry(.034,24,14),i?'#ffb02e':'#fff7dc',0,0,3),0,.05+y,-.24,0,0,0,[1,1,.55]),K.mv(K.paint(new THREE.TorusGeometry(.0425,.0052,8,34),'#fff7dc',0,0,3),0,.05+y,-.243,.06)]),
  ...mirror(s=>K.tube([s*.1,.05,-.12],[s*.19,.045,-.12],.0085,BLK,8)),...mirror(s=>K.mv(K.paint(new THREE.SphereGeometry(.028,18,12),'#ffb02e',0,.1,3),s*.21,.045,-.12,0,0,0,[1.35,.85,.9])),
  ...mirror(s=>K.tube([s*.1,.1,-.0],[s*.1,.07,-.14],.012,GUN,8)),K.box(.05,.08,.05,BLK,0,.235,.02)];
 mesh(K.join(fg),B.fork);
 /* painted front: high beak mudguard and hand guards */
 painted([K.mv(new RBox(.262,.285,.1,6,.062),0,.045,-.142,.06),skin([[-.62,-.215,.008,.03,.95,.95],[-.55,-.17,.014,.066,.9,.95],[-.42,-.118,.018,.092,.84,.95],[-.25,-.098,.02,.098,.84,.95],[-.1,-.122,.018,.086,.88,.95],[.02,-.165,.012,.07,.9,.95]],'',{raw:1,n:44,cap:.6}),
  ...mirror(s=>{const p=[],n=18,m=9,F=(u,v,o)=>{const a=mix(-.35,1.3,u),h=mix(-.036,.05,v)*(1-.34*Math.abs(u*2-1)**2.4),r=.17+o;return[s*(.285+Math.sin(a)*r*.98),.236+h+u*.006,.105-Math.cos(a)*r*.82+u*.03-h*.18]};
   const q=(a,b,c,d)=>s>0?p.push(...a,...c,...b,...b,...c,...d):p.push(...a,...b,...c,...b,...d,...c);for(let i=0;i<n;i++)for(let j=0;j<m;j++){q(F(i/n,(j+1)/m,.009),F(i/n,j/m,.009),F((i+1)/n,(j+1)/m,.009),F((i+1)/n,j/m,.009));q(F(i/n,j/m,0),F(i/n,(j+1)/m,0),F((i+1)/n,j/m,0),F((i+1)/n,(j+1)/m,0))}
   for(let i=0;i<n;i++){q(F(i/n,0,.009),F(i/n,0,0),F((i+1)/n,0,.009),F((i+1)/n,0,0));q(F(i/n,1,0),F(i/n,1,.009),F((i+1)/n,1,0),F((i+1)/n,1,.009))}for(let j=0;j<m;j++){q(F(0,(j+1)/m,0),F(0,j/m,0),F(0,(j+1)/m,.009),F(0,j/m,.009));q(F(1,(j+1)/m,.009),F(1,j/m,.009),F(1,(j+1)/m,0),F(1,j/m,0))}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g})],B.fork);
 /* low hugger that rides with the wheel */
 mesh(K.join([skin(Array.from({length:11},(_,i)=>{const u=mix(-.85,.75,i/10);return[ax[2]+Math.sin(u)*(FW+.032),ax[1]+Math.cos(u)*(FW+.032),.009,.075-.02*Math.abs(u),.92,.92]}),BLK,{n:24,sub:3}),...mirror(s=>K.tube([s*.07,ax[1]+FW*.98,ax[2]+.03],[s*.112,ax[1]+.2,ax[2]+.07],.009,GUN,8))]),B.fork);
 /* smoked fly screen */
 {const p=[],n=16,m=12,F=(u,v)=>{const a=(u-.5)*1.9*(1-.18*v),w=.135-.035*v*v;return[Math.sin(a)*w*1.05,.15+v*.2-Math.abs(u-.5)**2.5*.22*v,-.1-Math.cos(a)*w*.95+v*.085]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=F(i/n,j/m),b=F((i+1)/n,j/m),c=F(i/n,(j+1)/m),d=F((i+1)/n,(j+1)/m);p.push(...a,...c,...b,...b,...c,...d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const gg=toCreasedNormals(g,3);const m2=new THREE.Mesh(gg,new THREE.MeshPhysicalMaterial({color:'#49627a',side:THREE.DoubleSide,transparent:true,opacity:.42,roughness:.05,clearcoat:1}));B.fork.add(m2);B.screen=m2}
 /* speedometer: live round dial in a chrome bezel, tilted to the rider's eyes */
 {const D=B.dash=new THREE.Group();D.position.set(0,.315,.035);D.rotation.x=-.62;D.scale.setScalar(1.12);B.fork.add(D);
  mesh(K.mv(K.paint(new THREE.SphereGeometry(.104,28,14,0,6.2832,0,1.5708),'#33303d',0,.05,3),0,0,-.004,-Math.PI/2,0,0,[1,.62,1]),D);
  mesh(K.join([K.mv(K.paint(new THREE.TorusGeometry(.104,.0125,10,40),'#d9d5e6',0,0,3),0,0,.002),...mirror(s=>K.mv(K.paint(new THREE.CylinderGeometry(.011,.011,.02,10),s>0?'#62f08a':'#ffb81f',0,0),s*.135,-.05,0,Math.PI/2)),K.box(.32,.045,.03,'#4a4463',0,-.05,-.02)]),D);
  const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const f=new THREE.Mesh(new THREE.CircleGeometry(.1,40),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));f.position.z=.004;D.add(f);
  let lk='';B.dial=(v,gear,arrow,dist)=>{const key=[v.toFixed(0),gear,arrow,dist].join();if(key===lk)return;lk=key;g.setTransform(1,0,0,1,160,160);g.fillStyle='#191430';g.beginPath();g.arc(0,0,160,0,7);g.fill();
   const A=k=>Math.PI*.78+k/100*Math.PI*1.44;g.lineCap='round';g.lineWidth=15;g.strokeStyle='#3a3264';g.beginPath();g.arc(0,0,134,A(0),A(100));g.stroke();g.strokeStyle=v>65?'#ff5a3c':'#ffb81f';g.beginPath();g.arc(0,0,134,A(0),A(Math.max(.5,Math.min(100,v))));g.stroke();
   g.fillStyle='#cfc6ff';g.font="700 25px 'Baloo 2',system-ui,sans-serif";g.textAlign='center';g.textBaseline='middle';for(let k=0;k<=100;k+=20)g.fillText(k,Math.cos(A(k))*101,Math.sin(A(k))*101);
   g.fillStyle='#fff';g.font="800 100px 'Baloo 2',system-ui,sans-serif";g.fillText(v.toFixed(0),0,-2);g.font="600 25px 'Baloo 2',system-ui,sans-serif";g.fillStyle='#cfc6ff';g.fillText('km/h',0,58);g.fillStyle='#62f08a';g.font="800 30px 'Baloo 2',system-ui,sans-serif";g.fillText(gear,0,112);
   const an=A(Math.min(100,v));g.strokeStyle='#ff5a3c';g.lineWidth=9;g.beginPath();g.moveTo(Math.cos(an)*116,Math.sin(an)*116);g.lineTo(Math.cos(an)*150,Math.sin(an)*150);g.stroke();tx.needsUpdate=true}}
 B.fw=mesh(wheel(FW,.078),B.fork);B.fw.position.set(0,FW-head.y,fz-head.z);B.rw=mesh(wheel(RW,.098,1),B.body);B.rw.position.set(0,RW,rz);
 /* rider: angular but built from tapered forms */
 const JK=['#ff5a3c'],JD=['#d8432c'],PT=['#3f63b8'],BT=['#6b4433'],GL=['#fdf2dc','#efe2c6'];
 const legs=mirror(s=>K.join([K.tube([s*.1,.96,.3],[s*.235,.8,-.1],.105,PT,22,.085),K.tube([s*.235,.8,-.1],[s*.225,.5,.17],.083,PT,22,.07),K.mv(K.paint(new THREE.IcosahedronGeometry(.092,2),CR),s*.24,.8,-.115),
  K.tube([s*.225,.56,.15],[s*.225,.44,.2],.085,BT,22,.085),K.mv(L([[-.17,0,.035,.04,.8],[-.06,.01,.05,.055,.7],[.09,.02,.055,.05,.7]],BT),s*.235,.42,.17)]));
 B.legs=mesh(K.join(legs),B.body);
 const up=[K.mv(L([[0,0,.13,.15,.85],[.1,0,.135,.17,.85],[.3,0,.135,.195,.8],[.44,0,.12,.215,.75],[.53,0,.07,.13,.8]],JK),0,.02,.02,-Math.PI/2+.33),
  K.mv(L([[-.02,0,.138,.158,.85],[.05,0,.138,.165,.85]],JD),0,.02,.02,-Math.PI/2+.33),
  /* backpack */
  K.mv(L([[.06,0,.075,.12,.8],[.12,0,.1,.145,.75],[.36,0,.1,.145,.75],[.44,0,.06,.1,.8]],['#1fb5a6']),0,.09,.2,-Math.PI/2+.33),K.mv(L([[0,0,.05,.09,.8],[.16,0,.05,.09,.8]],['#f7b52c','#eda81f']),0,.17,.29,-Math.PI/2+.33),
  K.cyl(.062,.062,.34,7,CR,0,.6,.1,0,0,Math.PI/2)];
 for(const q of mirror(s=>K.mv(K.paint(new THREE.IcosahedronGeometry(.108,2),JK),s*.215,.44,-.12)))up.push(q);
 B.torso=mesh(K.join(up),B.rider);B.rider.position.set(0,.94,.34);
 /* arms: upper arm + forearm stretch between shoulder, elbow and hand; the hand is a real glove */
 const seg=(r0,r1,c,cuff)=>{const g=[K.tube([0,0,0],[0,1,0],r0,c,22,r1)];if(cuff)g.push(K.mv(K.paint(new THREE.CylinderGeometry(r1*1.28,r1*1.2,.1,16),CR,0,.05),0,.95,0));return K.join(g)};
 const GV='#fff0d6',KN='#1fb5a6',PALM='#6b4433';
 const cap=(a,b,r,c)=>K.tube(a,b,r,c,10);
 /* gripping hand: origin on the grip, bar along x, wrist towards +z */
 const fist=s=>{const a=[K.mv(K.paint(new RBox(.105,.058,.1,3,.026),GV,0,.1,3),0,.022,.035,-.25),K.mv(K.paint(new RBox(.088,.022,.05,2,.01),KN,0,.05,3),0,.056,.012,-.12)];
  for(let i=0;i<4;i++){const x=(i-1.5)*.0265;a.push(cap([x,.036,-.008],[x,.014,-.047],.0155,GV),cap([x,.014,-.047],[x,-.024,-.036],.0148,GV),cap([x,-.024,-.036],[x,-.034,-.006],.0135,GV))}
  a.push(cap([-s*.05,.012,.03],[-s*.066,-.018,-.006],.0175,GV),cap([-s*.066,-.018,-.006],[-s*.045,-.034,-.022],.0155,GV));return K.join(a)};
 /* open hand for waving: fingers up, palm to the front */
 const open=s=>{const a=[K.mv(K.paint(new RBox(.1,.11,.045,3,.02),GV,0,.08,3),0,.055,0),K.mv(K.paint(new RBox(.07,.06,.012,2,.005),KN,0,0,3),0,.06,.024)];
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
  ...mirror(s=>K.mv(K.paint(new RBox(.07,.02,.024,2,.009),HR,0,0,3),s*.058,.196,-.152,0,0,s*-.14)),
  ball(.032,'#dd8f61',0,.085,-.172,[1,.9,1]),...mirror(s=>K.tube([s*.006,.048,-.168],[s*.082,.056,-.142],.024,HR,8,.013)),...mirror(s=>ball(.05,SK,s*.15,.1,.0,[.5,1,.8])),
  ...mirror(s=>K.tube([s*.158,.1,.0],[s*.1,.0,-.06],.012,HR,6)),K.tube([-.1,0,-.06],[.1,0,-.06],.012,HR,6)]),B.head);
 B.livery('snow');B.body.add(B.fork,B.rider);B.lean.add(B.body);B.root.add(B.lean);scene.add(B.root);
 B.setFP=(on,narrow)=>{B.fp=on;B.torso.visible=B.head.visible=!on;B.screen.visible=!on;B.body.scale.x=on?narrow:1;B.dash.scale.set(on?1.12*Math.min(1.5,.94/narrow):.74,on?1.12:.74,on?1.12:.74);B.dash.position.y=on?.315:.285};
 /* rolling dust */
 const n=26,d=B.dust=new THREE.InstancedMesh(K.paint(new THREE.IcosahedronGeometry(1,2),'#f7dcb4',0,.1,3),new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false}),n);d.frustumCulled=false;B.dp=Array.from({length:n},()=>({t:9,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0}));scene.add(d);
 return B};
}
