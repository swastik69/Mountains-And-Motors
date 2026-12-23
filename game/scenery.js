/* WORLD 2: sky, light, far Himalaya, cloud sea, trees, rocks, village and trail props */
{
const {clamp,mix,sst,rnd,noise}=G,V3=THREE.Vector3,C=h=>new THREE.Color(h);
/* height + distance haze shared by every material */
G.haze={hazeCol:{value:C('#f3d9c4')},hazeSun:{value:C('#ffd9a0')},hazeLow:{value:C('#fff')},sunDir:{value:new V3(0,1,0)},hazeK:{value:.00055},lowY:{value:-60},hazeMax:{value:.86}};
const haze=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,G.haze);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=transpose(mat3(viewMatrix))*mvPosition.xyz;');
 s.fragmentShader='varying vec3 vW;uniform vec3 hazeCol,hazeSun,hazeLow,sunDir;uniform float hazeK,lowY,hazeMax;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float hd=length(vW),wy=vW.y+cameraPosition.y;float hf=1.-exp(-hd*hazeK);
 float lo=smoothstep(lowY+30.,lowY-70.,wy)*smoothstep(60.,420.,hd);
 vec3 hc=mix(hazeCol,hazeSun,pow(max(dot(normalize(vW),sunDir),0.),5.)*.7);
 outgoingLight=mix(outgoingLight,hc,min(hf,hazeMax));outgoingLight=mix(outgoingLight,hazeLow,lo*.9);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'haze'+(m.userData.k||'');return m};
G.hazeMat=haze;haze(G.mat);
const wind=G.wind={value:0};
const swayMat=haze(new THREE.MeshLambertMaterial({vertexColors:true}));
{const o=swayMat.onBeforeCompile;swayMat.userData.k='sway';swayMat.onBeforeCompile=s=>{o(s);s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;float sw=position.y*position.y*.0035;transformed.x+=sin(uT*1.4+ph)*sw;transformed.z+=cos(uT*1.1+ph)*sw*.7;
 #endif`)}}

/* ---------- small geometry kit: everything is faceted, coloured per face ---------- */
const K=G.K={};
K.paint=(g,c,v=.06,shade=0)=>{g=g.index?g.toNonIndexed():g;for(const a of Object.keys(g.attributes))if(a!=='position')g.deleteAttribute(a);
 const p=g.attributes.position,o=[],q=Array.isArray(c)?c:[c];g.computeBoundingBox();const y0=g.boundingBox.min.y,yh=g.boundingBox.max.y-y0||1;
 for(let i=0;i<p.count;i+=3){const t=q[Math.floor(rnd()*q.length)],k=C(t),y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;const f=1+(rnd()-.5)*2*v+shade*((y-y0)/yh-.5);for(let j=0;j<3;j++)o.push(k.r*f,k.g*f,k.b*f)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(o,3));g.computeVertexNormals();return g};
K.jit=(g,a)=>{g=g.index?g:g;const p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k))m.set(k,[(rnd()-.5)*a,(rnd()-.5)*a,(rnd()-.5)*a]);const j=m.get(k);p.setXYZ(i,p.getX(i)+j[0],p.getY(i)+j[1],p.getZ(i)+j[2])}return g};
K.mv=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(s)?new V3(...s):new V3(s,s,s));return g.applyMatrix4(m)};
K.box=(w,h,d,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,v=.05)=>K.mv(K.paint(new THREE.BoxGeometry(w,h,d),c,v),x,y,z,rx,ry,rz);
K.cyl=(a,b,h,n,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>K.mv(K.paint(new THREE.CylinderGeometry(a,b,h,n),c),x,y,z,rx,ry,rz);
K.tube=(a,b,r,c,n=6,r2=r)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=K.paint(new THREE.CylinderGeometry(r2,r,d.length(),n),c,.04);
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g};
K.join=a=>mergeGeometries(a);

const G1=['#3f8a5a','#4a9a5e','#357a55'],G2=['#6fae4a','#82bb4d','#5d9c45'];
const conifer=(h,r,cols)=>{const a=[K.cyl(.12*r,.2*r,h*.35,5,'#7a5540',0,h*.17)];const n=4;for(let i=0;i<n;i++){const t=i/n,g=K.jit(new THREE.ConeGeometry(r*(1-t*.68),h*.36,7),r*.16);a.push(K.mv(K.paint(g,cols,.08,.35),(rnd()-.5)*.15,h*(.3+t*.2*1.0+t*.0)+h*.06+t*h*.03,(rnd()-.5)*.15,0,i*1.3,0))}return K.join(a)};
const blobTree=(h,r,cols,fl)=>{const a=[K.tube([0,0,0],[.1,h*.5,0],.16,'#7d5a48',5,.1),K.tube([.1,h*.45,0],[r*.5,h*.72,.2],.08,'#7d5a48',4,.05),K.tube([.1,h*.45,0],[-r*.45,h*.75,-.2],.08,'#7d5a48',4,.05)];
 for(const[x,y,z,s]of[[0,.86,0,1],[.62,.72,.25,.72],[-.58,.74,-.2,.74],[.1,.7,-.6,.62]]){a.push(K.mv(K.paint(K.jit(new THREE.IcosahedronGeometry(r*.72*s,1),r*.2),cols,.07,.4),x*r,h*y,z*r,0,rnd()*6,0,[1,.78,1]));
  if(fl)for(let i=0;i<9;i++){const u=rnd()*6.28,v=rnd()*1.2,R=r*.72*s;a.push(K.mv(K.paint(new THREE.IcosahedronGeometry(.2,0),fl,.05),x*r+Math.cos(u)*Math.cos(v)*R,h*y+Math.sin(v)*R*.8,z*r+Math.sin(u)*Math.cos(v)*R))}}return K.join(a)};
const rock=(sx,sy,sz)=>{const c=['#a99bbd','#9a8cb2','#baabc6'];const g=K.paint(K.jit(new THREE.DodecahedronGeometry(1,0),.5),c,.07,.35);K.mv(g,0,.3,0,0,0,0,[sx,sy,sz]);
 const p=g.attributes.position,nn=g.attributes.normal,cl=g.attributes.color,m=C('#7fae4b');g.computeVertexNormals();for(let i=0;i<p.count;i++)if(nn.getY(i)>.8)cl.setXYZ(i,m.r,m.g,m.b);return g};
const tuft=(cols,h=.55)=>{const a=[];for(let i=0;i<6;i++){const u=i*1.05+rnd()*.5;a.push(K.mv(K.paint(new THREE.ConeGeometry(.07,h*(.7+rnd()*.5),3),cols,.08,.5),Math.cos(u)*.16,h*.4,Math.sin(u)*.16,Math.sin(u)*.45,0,-Math.cos(u)*.45))}return K.join(a)};
const flower=(col)=>{const a=[tuft(G2,.35)];for(let i=0;i<6;i++){const x=(rnd()-.5)*.8,z=(rnd()-.5)*.8,h=.35+rnd()*.3;a.push(K.tube([x,0,z],[x,h,z],.018,'#5d9c45',3),K.mv(K.paint(new THREE.IcosahedronGeometry(.1,0),col,.06),x,h,z))}return K.join(a)};
const log=()=>K.join([K.cyl(.3,.34,4.4,7,['#8a6248','#7b563f'],0,.28,0,0,0,Math.PI/2),K.cyl(.26,.26,.06,7,'#d9b48a',2.22,.28,0,0,0,Math.PI/2),K.tube([.6,.4,0],[1,1.1,.4],.08,'#7b563f',5,.04)]);
const TYPES={
 pineA:[()=>conifer(8.5,2.1,G1),1],pineB:[()=>conifer(12,2.6,['#347a5c','#2f6e58','#40895f']),1],pineC:[()=>conifer(6,1.9,['#5a9c55','#4c8f55']),1],
 leaf:[()=>blobTree(6.2,2.3,G2),1],rhodo:[()=>blobTree(4.6,2,['#3f8a5a','#4f9658'],['#e8476a','#f0657f','#d93a5c']),1],gold:[()=>blobTree(5.6,2,['#f0a637','#e6913a','#f3bb4c']),1],
 rockA:[()=>rock(1.2,1,1),0],rockB:[()=>rock(2.4,2.2,1.9),0],rockC:[()=>rock(.5,.4,.5),0],
 grass:[()=>tuft(['#8fbe4f','#a8c957','#7aab48']),1],flowO:[()=>flower(['#ff9a3c','#ffb347']),1],flowP:[()=>flower(['#e66bb0','#f7a1cd']),1],log:[log,0]};

G.colliders=[];
G.buildScenery=(scene,lite)=>{
 const P=G.path,SEG=90,groups=[],geos={},ns=Math.ceil(G.LEN/SEG);for(const k in TYPES)geos[k]=TYPES[k][0]();
 const put=Array.from({length:ns},()=>({}));
 const mtx=(x,y,z,s,r,t=0)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(t*(rnd()-.5),r,t*(rnd()-.5))),new V3(s,s*(.88+rnd()*.28),s));
 const add=(s,k,m)=>{const g=put[clamp(Math.floor(s/SEG),0,ns-1)];(g[k]||(g[k]=[])).push(m)};
 const ok=(x,z,min)=>G.nearest(x,z).d>min;
 const dens=lite?.55:1;
 for(let i=0;i<P.N-1;i++){const h=P.h[i],cx=Math.cos(h),sx=Math.sin(h),sec=G.secAt(i*2);
  for(const sd of[-1,1]){const kind=sd<0?sec.L:sec.R;
   const spot=(a,b)=>{const u=sd*(a+rnd()*(b-a)),f=(rnd()-.5)*4,x=P.x[i]+cx*u+Math.sin(h)*f,z=P.z[i]+sx*u-Math.cos(h)*f;return[x,z,Math.abs(u)]};
   const tree=(p,a,b,types)=>{if(rnd()>p*dens)return;const[x,z]=spot(a,b);if(!ok(x,z,a*.92))return;const y=G.H(x,z),e=1.2,sl=Math.hypot(G.H(x+e,z)-y,G.H(x,z+e)-y)/e;if(sl>1.05)return;const k=types[Math.floor(rnd()*types.length)],s=.75+rnd()*.55;add(i*2,k,mtx(x,y-.25,z,s,rnd()*6.3,.08));if(a<14)G.colliders.push([x,y,z,.35*s,3])};
   const small=(p,a,b,types,sc=1)=>{if(rnd()>p*dens)return;const[x,z]=spot(a,b);if(!ok(x,z,a*.95))return;const y=G.H(x,z);if(Math.abs(G.H(x+.8,z)-y)>.9)return;add(i*2,types[Math.floor(rnd()*types.length)],mtx(x,y-.05,z,sc*(.7+rnd()*.7),rnd()*6.3))};
   small(.95,4.9,9,['grass','grass','flowO','grass','flowP']);small(.7,6,20,['grass','flowO','grass']);
   if(kind==='wood'){tree(.62,7.4,16,['pineA','pineB','rhodo','leaf','pineC']);tree(.7,14,38,['pineA','pineB','pineB','leaf']);tree(.5,30,70,['pineB','pineA']);if(rnd()<.03){const[x,z]=spot(8,14);if(ok(x,z,7.5))add(i*2,'log',mtx(x,G.H(x,z),z,1,rnd()*6))}}
   if(kind==='meadow'){tree(.09,9,26,['rhodo','leaf','gold','pineC']);tree(.22,24,66,['pineA','pineC','rhodo'])}
   if(kind==='up'){tree(.3,16,40,['pineA','pineC','gold','rhodo']);tree(.4,34,72,['pineB','pineA','pineA'])}
   if(kind==='drop'){tree(.08,6.6,9,['rhodo','pineC']);tree(.35,20,72,['pineA','pineB'])}
   small(kind==='up'?.42:.2,6.3,13,['rockA','rockC','rockC']);small(.4,3.3,4.6,['rockC','grass','rockC'],.5);if(i%2)small(.35,.05,.6,['grass'],.45);
   if(rnd()<(kind==='up'||kind==='drop'?.1:.05)){const[x,z]=spot(8.2,17);if(ok(x,z,7.8)){const y=G.H(x,z),s=.8+rnd()*.9;add(i*2,'rockB',mtx(x,y-.6*s,z,s,rnd()*6.3,.5));G.colliders.push([x,y,z,1.7*s,2])}}
  }}
 /* painted kerb stones on abyss edges, like real hill roads */
 const stone=K.join([K.paint(K.jit(new THREE.CylinderGeometry(.17,.24,.62,6),.05),'#f4efe6',.03),K.mv(K.paint(new THREE.CylinderGeometry(.195,.21,.2,6),'#d8483f',.03),0,.05,0)]);geos.stone=stone;
 for(let i=2;i<P.N-2;i+=2){const sec=G.secAt(i*2),h=P.h[i];if(G.jumps.some(j=>Math.abs(i*2-j)<22))continue;for(const sd of[-1,1])if((sd<0?sec.L:sec.R)==='drop'){const x=P.x[i]+Math.cos(h)*4.55*sd,z=P.z[i]+Math.sin(h)*4.55*sd;if(G.nearest(x,z).d<4.2)continue;add(i*2,'stone',mtx(x,P.y[i]-.05,z,1.05,rnd()*6,.12));G.colliders.push([x,P.y[i],z,.24,.75])}}
 G.segs=put.map((g,si)=>{const o=new THREE.Group();for(const k in g){const l=g[k],im=new THREE.InstancedMesh(geos[k],TYPES[k]&&TYPES[k][1]?swayMat:G.mat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=!['grass','rockC','flowO','flowP'].includes(k);im.receiveShadow=!['grass'].includes(k);im.computeBoundingSphere();im.userData.small=['grass','rockC','flowO','flowP','stone','log'].includes(k);o.add(im)}scene.add(o);o.userData.s=(si+.5)*SEG;return o});
 /* far forest on the coarse land */
 {const g=K.paint(new THREE.ConeGeometry(3,11,5),['#4f9468','#5a9c62','#43876a'],.06,.3),l=[];for(const v of G.farV){if(v[3]<72||v[3]>420||rnd()<.35)continue;for(let q=0;q<2;q++){const x=v[0]+(rnd()-.5)*9,z=v[2]+(rnd()-.5)*9;if(v[1]<G.minY-150)continue;l.push(mtx(x,v[1]+4.2,z,.7+rnd()*.7,rnd()*6))}}
  const im=new THREE.InstancedMesh(g,G.mat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.computeBoundingSphere();scene.add(im)}
 props(scene);
};

/* ---------- hand-placed things ---------- */
const house=(w,h,d,wall,roof)=>{const a=[K.box(w+.5,.5,d+.5,['#8b81b6','#7a70a5'],0,.05,0),K.box(w,h,d,wall,0,h/2+.2,0,0,0,0,.03),K.box(w+.06,.22,d+.06,'#a8553f',0,h*.52+.2,0)];
 const rl=Math.hypot(d/2+.7,1.5),an=Math.atan2(1.5,d/2+.7);for(const s of[-1,1])a.push(K.box(w+1.3,.14,rl,roof,0,h+.92,s*(d/4+.33),s*an,0,0,.06));
 const tri=new THREE.BufferGeometry();const hd=d/2;tri.setAttribute('position',new THREE.Float32BufferAttribute([w/2,h+.2,hd,w/2,h+.2,-hd,w/2,h+1.45,0,-w/2,h+.2,-hd,-w/2,h+.2,hd,-w/2,h+1.45,0],3));a.push(K.paint(tri,wall,.02));
 for(const s of[-1,1])for(let i=0;i<Math.floor(w/1.7);i++){const x=-w/2+1+i*1.7;a.push(K.box(.95,1.05,.1,'#fdf6e8',x,h*.72+.2,s*(d/2+.03)),K.box(.74,.84,.12,i%2?'#46618c':'#ffd98a',x,h*.72+.2,s*(d/2+.05)))}
 a.push(K.box(.95,1.6,.12,'#2f7f86',0,1.0,d/2+.05),K.box(.95,1.6,.12,'#2f7f86',0,1.0,-d/2-.05));return K.join(a)};
const chorten=()=>{const w=['#fbf5ea','#f3ead9'];return K.join([K.box(3,.6,3,w,0,.3,0),K.box(2.4,.6,2.4,w,0,.9,0),K.box(1.9,.5,1.9,w,0,1.45,0),K.mv(K.paint(new THREE.SphereGeometry(.95,8,5,0,6.3,0,1.7),w,.03),0,1.75,0),K.box(.7,.5,.7,w,0,2.85,0),K.cyl(.08,.34,1.5,6,['#e8b23c','#d99e2e'],0,3.8,0),K.mv(K.paint(new THREE.IcosahedronGeometry(.17,0),'#f3c955'),0,4.65,0)])};
const flags=(a,b,n)=>{const g=[],col=['#5b9cf0','#fffdf8','#f4675a','#62c072','#ffd454'];g.push(K.tube([a[0],a[1]-5,a[2]],[a[0],a[1]+.3,a[2]],.07,'#8a6248',5),K.tube([b[0],b[1]-5,b[2]],[b[0],b[1]+.3,b[2]],.07,'#8a6248',5));
 const pt=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(Math.PI*t)*1.1,mix(a[2],b[2],t)];const an=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);
 for(let i=0;i<n;i++){const p=pt((i+.5)/n);g.push(K.mv(K.paint(new THREE.BoxGeometry(.32,.38,.02),col[i%5],.02),p[0],p[1]-.2,p[2],(rnd()-.5)*.7,an,0));if(i<n-1)g.push(K.tube(pt(i/n),pt((i+1)/n),.015,'#fff',3))}return K.join(g)};
const milestone=()=>K.join([K.box(.62,.75,.26,'#fbf5ea',0,.37,0),K.mv(K.paint(new THREE.CylinderGeometry(.31,.31,.26,10,1,false,0,Math.PI),'#f5b92f',.02),0,.75,0,Math.PI/2,Math.PI/2,0),K.box(.4,.07,.28,'#3b3a55',0,.52,0),K.box(.26,.07,.28,'#3b3a55',0,.36,0)]);
const cow=(c)=>K.join([K.paint(K.jit(K.mv(new THREE.BoxGeometry(.62,.72,1.35,2,2,2),0,1,0),.1),c,.04),K.box(.36,.42,.5,c[0],0,1.32,-.88,.3),K.box(.26,.2,.16,'#e9b7a3',0,1.2,-1.14,.3),K.tube([.16,1.5,-.85],[.36,1.72,-.85],.04,'#f1e6cf',4,.015),K.tube([-.16,1.5,-.85],[-.36,1.72,-.85],.04,'#f1e6cf',4,.015),...[[-.2,-.5],[.2,-.5],[-.2,.5],[.2,.5]].map(([x,z])=>K.box(.15,.72,.17,c[0],x,.36,z)),K.tube([0,1.25,.68],[.05,.6,.82],.03,c[0],4)]);
G.places=[];
function props(scene){
 const add=(g,s,u,ry=0,dy=0,col)=>{const p=G.at(s),x=p.x+Math.cos(p.h)*u,z=p.z+Math.sin(p.h)*u,y=Math.abs(u)<6?p.y:G.H(x,z);const m=new THREE.Mesh(g,G.mat);m.position.set(x,y+dy,z);m.rotation.y=-p.h+ry;m.castShadow=m.receiveShadow=true;scene.add(m);if(col)G.colliders.push([x,y,z,col,4]);m.userData.far=1;(G.props||(G.props=[])).push(m);return m};
 const sec=n=>G.sections.find(q=>q.name===n);
 const walls=[['#fbf0dd','#f7e8d0'],['#7fc4c9','#73b9c0'],['#f6c9b2','#efbda4'],['#fdf6e8','#f5ead6']],roofs=[['#d8604a','#c95440'],['#3f8f8a','#47998f'],['#5a7fc0','#5276b5']];
 add(chorten(),34,9.5,0,-.1,1.8);add(house(6,3,4.4,walls[0],roofs[0]),20,-13,Math.PI/2,-.2,3.4);add(house(5,2.7,4,walls[1],roofs[1]),40,-17,Math.PI/2+.4,-.2,3);
 add(flags([-8,5.6,0],[8,5.6,0],22),60,0);
 const pf=sec('Prayer flag pass').s0+44;for(let i=0;i<3;i++)add(flags([-9,6,0],[9,6.4,3],24),pf+i*6,0);add(chorten(),pf,-10,0,-.2,1.8);
 const tv=sec('Tumling village').s0;for(let i=0;i<9;i++){const sd=i%2?1:-1;add(house(5+rnd()*2.4,2.8+rnd()*.5,4.2,walls[i%4],roofs[i%3]),tv+14+i*12,sd*(11.5+rnd()*3),sd*Math.PI/2+(rnd()-.5)*.3,-.35,3.2)}add(flags([-9,6,0],[9,6,0],24),tv+20,0);add(flags([-9,6,0],[9,6,0],24),tv+96,0);
 const kr=sec('Knife ridge').s0;add(flags([-6,5,0],[6,5,0],16),kr+58,0);
 for(let s=100;s<G.LEN-60;s+=200)add(milestone(),s,-5.1);
 const cc=[['#8b5e46','#7d523c'],['#f4ece0','#e8dccb'],['#5b4a55','#4f404b']];[[52,7.4],[58,9],[tv+34,-7],[tv+70,7.2],[sec('Prayer flag pass').s0+20,8],[250,8]].forEach(([s,u],i)=>add(cow(cc[i%3]),s,u,rnd()*6,0,.7));
}

/* ---------- sky, sun, peaks, clouds ---------- */
G.MOODS={
 morning:{name:'Morning',el:36,az:-128,sun:'#ffe9c4',si:3.5,sky:'#c3d3f0',gnd:'#c9a99f',hi:2.0,top:'#3f8fd6',mid:'#8fcbe8',hor:'#fbe3cd',glow:'#fff1cf',haze:'#bcd6ea',hs:'#ffe9c9',low:'#eef6fb',k:.00042,cloud:'#ffffff',ex:1.0},
 golden:{name:'Golden',el:19,az:-104,sun:'#ffb765',si:4.2,sky:'#c3b4e4',gnd:'#cf9c8c',hi:1.9,top:'#5b6fc0',mid:'#f0a58e',hor:'#ffd594',glow:'#ffe2a0',haze:'#e9b3a8',hs:'#ffcf86',low:'#ffdcc0',k:.0005,cloud:'#ffe3cf',ex:1.02},
 mist:{name:'Mist',el:42,az:-120,sun:'#f4efe4',si:1.9,sky:'#cfe0ea',gnd:'#9d9db5',hi:2.5,top:'#a9c7d4',mid:'#cfdfe2',hor:'#e8ecea',glow:'#ffffff',haze:'#d5e0e3',hs:'#eef0ea',low:'#e8eef0',k:.0042,cloud:'#f4f7f7',ex:1.0}};
G.buildSky=(scene)=>{
 const u=G.skyU={top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},glow:{value:C('#fff')},sd:G.haze.sunDir};
 const sky=G.sky=new THREE.Mesh(new THREE.SphereGeometry(7000,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;uniform vec3 top,mid,hor,glow,sd;void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(hor,mid,smoothstep(-.02,.2,h));c=mix(c,top,smoothstep(.12,.62,h));float s=max(dot(n,sd),0.);c=mix(c,glow,pow(s,7.)*.45);c=mix(c,vec3(1.,.98,.9),smoothstep(.9987,.9991,s));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 sky.frustumCulled=false;scene.add(sky);
 G.sun=new THREE.DirectionalLight('#fff',3);G.hemi=new THREE.HemisphereLight('#fff','#fff',1.6);scene.add(G.sun,G.sun.target,G.hemi);
 /* the high Himalaya: a faceted ring with the Kanchenjunga massif straight ahead */
 const ridged=(x,y)=>{let v=0,a=1,f=1;for(let i=0;i<4;i++){const n=1-Math.abs(noise(x*f+i*7,y*f));v+=n*n*a;a*=.5;f*=2.1}return v/1.9};
 const ring=(R0,R1,nr,na,hf,cf)=>{const V=[];for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const r=mix(R0,R1,j/nr)*(1+(rnd()-.5)*.03),a=(i%na)/na*6.2832+(i%na?(rnd()-.5)*.35*6.28/na:0),x=Math.sin(a)*r,z=-Math.cos(a)*r;V.push([x,hf(x,z,j/nr,a>Math.PI?a-6.2832:a),z])}
  for(let j=0;j<=nr;j++)V[j*(na+1)+na]=V[j*(na+1)];
  const p=[],c=[],t=new V3(),a1=new V3(),b1=new V3();const tri=(A,B,D)=>{a1.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);b1.set(D[0]-A[0],D[1]-A[1],D[2]-A[2]);t.crossVectors(a1,b1).normalize();p.push(...A,...B,...D);const q=cf((A[1]+B[1]+D[1])/3,t.y,(A[0]+B[0])/2,(A[2]+B[2])/2);for(let k=0;k<3;k++)c.push(q.r,q.g,q.b)};
  for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const A=V[j*(na+1)+i],B=V[j*(na+1)+i+1],E=V[(j+1)*(na+1)+i],F=V[(j+1)*(na+1)+i+1];if((i+j)&1){tri(A,B,E);tri(B,F,E)}else{tri(A,F,E);tri(A,B,F)}}
  return new THREE.Mesh(G.geo(p,c),G.farMat)};
 G.farMat=haze(new THREE.MeshLambertMaterial({vertexColors:true}));{const o=G.farMat.onBeforeCompile;G.farMat.userData.k='far';G.farMat.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('min(hf,hazeMax)','min(hf*mix(.62,1.,smoothstep(.8,.97,hazeMax)),hazeMax)')}}
 const sn=C('#fdfbff'),sn2=C('#e4e6fb'),rk=C('#8f86b8'),rk2=C('#7a71a8'),q=new THREE.Color();
 const massif=a=>Math.exp(-(((a-.12)/.2)**2))*1.0+Math.exp(-(((a-.42)/.1)**2))*.45+Math.exp(-(((a+.3)/.14)**2))*.5;
 const peaks=ring(3100,5600,17,190,(x,z,t,a)=>{const env=Math.sin(Math.min(1,t*1.25)*Math.PI*.5)*(t>.86?1-(t-.86)*4:1),r=ridged(x*.00045+3,z*.00045);return -500+env*(560+Math.pow(r,1.5)*820+massif(a)*(880+r*620))},
  (y,ny,x,z)=>{const line=430+noise(x*.0015,z*.0015)*190;return (y>line&&ny>.36)||y>line+620?q.copy(rnd()<.5?sn:sn2):q.copy(rnd()<.5?rk:rk2)});
 peaks.position.set(G.cx,G.minY,G.cz);scene.add(peaks);G.peaks=peaks;
 const h1=C('#5f9a63'),h2=C('#528c66'),h3=C('#7a72a4');
 const hills=ring(760,3000,17,120,(x,z,t)=>-240+Math.sin(t*Math.PI)*70+Math.pow(ridged(x*.0011,z*.0011+4),1.5)*(210+t*330),(y,ny)=>ny<.66?q.copy(h3):q.copy(rnd()<.5?h1:h2));
 hills.position.set(G.cx,G.minY,G.cz);scene.add(hills);
 /* cloud sea: soft faceted puffs lying in the valleys */
 const puff=()=>{const a=[];for(let i=0;i<6;i++){const r=1-Math.abs(i-2.5)*.17+rnd()*.2;a.push(K.mv(K.paint(K.jit(new THREE.IcosahedronGeometry(r,1),.18),'#ffffff',.015),(i-2.5)*.85,r*.25,(rnd()-.5)*1.1,0,rnd()*6,0,[1.15,.62,1]))}return K.join(a)};
 G.cloudMat=haze(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#8fa0c0',emissiveIntensity:.35}));
 const im=new THREE.InstancedMesh(puff(),G.cloudMat,190),M=new THREE.Matrix4(),Q=new THREE.Quaternion();
 for(let i=0;i<190;i++){const hi=i>=160,a=rnd()*6.283,r=hi?1500+rnd()*1900:620+Math.sqrt(rnd())*2100,s=hi?60+rnd()*80:42+rnd()*80;Q.setFromEuler(new THREE.Euler(0,rnd()*6,0));M.compose(new V3(G.cx+Math.sin(a)*r,hi?G.minY+640+rnd()*420:G.minY-95+rnd()*45,G.cz-Math.cos(a)*r),Q,new V3(s*1.25,s*(hi?.55:.6),s));im.setMatrixAt(i,M)}
 im.computeBoundingSphere();G.clouds=im;scene.add(im);
};
G.setMood=(k,renderer)=>{const m=G.MOODS[k];G.mood=k;const e=m.el*Math.PI/180,a=m.az*Math.PI/180;G.haze.sunDir.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
 G.sun.color.set(m.sun);G.sun.intensity=m.si;G.hemi.color.set(m.sky);G.hemi.groundColor.set(m.gnd);G.hemi.intensity=m.hi;
 const u=G.skyU;u.top.value.set(m.top);u.mid.value.set(m.mid);u.hor.value.set(m.hor);u.glow.value.set(m.glow);G.haze.hazeCol.value.set(m.haze);G.haze.hazeSun.value.set(m.hs);G.haze.hazeLow.value.set(m.low);G.haze.hazeK.value=m.k;G.haze.lowY.value=G.minY-60;G.cloudMat.color.set(m.cloud);renderer.toneMappingExposure=m.ex;G.haze.hazeMax.value=k==='mist'?.97:.74};
}
