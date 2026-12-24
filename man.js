/* THE RIDER: an original toy-style character, sculpted from smooth blended volumes.
   He faces -z, feet on y = 0. Every part is a distance function that is turned into a mesh. */
{
const V3=THREE.Vector3,{clamp,mix,sst}=G,hyp=Math.hypot;
/* ---------- volumes ---------- */
const ell=(cx,cy,cz,a,b,c,rx=0,ry=0,rz=0)=>{const rot=rx||ry||rz,m=rot&&new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz))).transpose().elements;return(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(rot){const X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z;z=m[2]*x+m[5]*y+m[8]*z;x=X;y=Y}const k0=hyp(x/a,y/b,z/c),k1=hyp(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}};
const cone=(a,b,r1,r2=r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],L=bx*bx+by*by+bz*bz||1e-9;return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=clamp((px*bx+py*by+pz*bz)/L,0,1);return hyp(px-bx*t,py-by*t,pz-bz*t)-mix(r1,r2,t)}};
const path=(P,k=.012)=>{const c=[];for(let i=0;i<P.length-1;i++)c.push(cone(P[i],P[i+1],P[i][3],P[i+1][3]));return U(k,...c)};
const box=(cx,cy,cz,a,b,c,r,rx=0,ry=0,rz=0)=>{const m=new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz))).transpose().elements;return(x,y,z)=>{x-=cx;y-=cy;z-=cz;const X=Math.abs(m[0]*x+m[3]*y+m[6]*z)-a+r,Y=Math.abs(m[1]*x+m[4]*y+m[7]*z)-b+r,Z=Math.abs(m[2]*x+m[5]*y+m[8]*z)-c+r;return hyp(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r}};
const ringY=(cx,cy,cz,R,r,sx=1,sz=1,rx=0)=>{const c=Math.cos(-rx),s=Math.sin(-rx);return(x,y,z)=>{x=(x-cx)/sx;y-=cy;z-=cz;const Y=c*y-s*z,Z=(s*y+c*z)/sz;return hyp(hyp(x,Z)-R,Y)-r}};
const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},sx=(a,b,k)=>-sm(-a,-b,k);
const U=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++)d=sm(d,f[i](x,y,z),k);return d};
const two=f=>{const g=f(1);return(x,y,z)=>g(Math.abs(x),y,z)}; /* mirrored left and right */
/* ---------- distance field -> smooth mesh (surface nets) ---------- */
const net=(f,lo,hi,h)=>{const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+2),[nx,ny,nz]=n,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[id(i,j,k)]=f(lo[0]+(i-.5)*h,lo[1]+(j-.5)*h,lo[2]+(k-.5)*h);
 const V=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const d=[];for(let c=0;c<8;c++){const v=D[id(i+(c&1),j+((c>>1)&1),k+(c>>2))];d.push(v);if(v<0)m|=1<<c}if(m===0||m===255)continue;let x=0,y=0,z=0,q=0;
  for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const e=a|b,A=d[a],B=d[e];if((A<0)===(B<0))continue;const t=A/(A-B);x+=(a&1)+(b===1?t:0);y+=((a>>1)&1)+(b===2?t:0);z+=(a>>2)+(b===4?t:0);q++}
  V[id(i,j,k)]=P.length/3;P.push(lo[0]+(i-.5+x/q)*h,lo[1]+(j-.5+y/q)*h,lo[2]+(k-.5+z/q)*h)}
 const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=D[id(i,j,k)]<0;
  if(s!==D[id(i+1,j,k)]<0)quad(V[id(i,j-1,k-1)],V[id(i,j,k-1)],V[id(i,j,k)],V[id(i,j-1,k)],s);
  if(s!==D[id(i,j+1,k)]<0)quad(V[id(i-1,j,k-1)],V[id(i-1,j,k)],V[id(i,j,k)],V[id(i,j,k-1)],s);
  if(s!==D[id(i,j,k+1)]<0)quad(V[id(i-1,j-1,k)],V[id(i,j-1,k)],V[id(i,j,k)],V[id(i-1,j,k)],s)}
 return[P,I]};
const C=h=>new THREE.Color(h),SKIN='#d98d5c',HAIR='#2b1c22',JK='#ef5a2f',JD='#b93a1f',WOOL='#fff0d4',TEAL='#17a598',PANT='#47619c',PDK='#33487a',BOOT='#7a4a30',BDK='#53301f',SOLE='#2c2833',GLV='#f3ddb4',GDK='#9c6238',GOLD='#f0b23a',SCARF='#e0457b',PANTW='#5a4a8a',PDKW='#443768',LIP='#c23a4e';

/* ---------- the character. pose = joint positions ---------- */
const POSE={
 stand:{lean:0,hip:[0,0,0],arm:[{s:1,sh:[.25,1.065,.01],el:[.405,.9,.02],wr:[.4,1.065,-.17],hand:'thumb'},{s:-1,sh:[-.25,1.065,.01],el:[-.45,.86,.075],wr:[-.285,.745,-.055],hand:'hip'}],
  leg:[{s:1,hp:[.098,.62,0],kn:[.138,.4,-.022],an:[.15,.17,.01],yaw:.24},{s:-1,hp:[-.098,.62,0],kn:[-.138,.4,-.022],an:[-.15,.17,.01],yaw:-.24}],turn:.12},
 ride:{lean:-.2,hip:[0,.385,.37],arm:[{s:1,sh:[.232,1.435,.18],el:[.47,1.2,.05],wr:[.385,1.215,-.235],hand:'grip'},{s:-1,sh:[-.232,1.435,.18],el:[-.47,1.2,.05],wr:[-.385,1.215,-.235],hand:'grip'}],
  leg:[{s:1,hp:[.105,1.0,.36],kn:[.27,.83,-.02],an:[.262,.53,.21],yaw:.12},{s:-1,hp:[-.105,1.0,.36],kn:[-.27,.83,-.02],an:[-.262,.53,.21],yaw:-.12}],turn:0}};
/* off the bike, for friends together: on a log with a glass of chai, glass held high, and standing for a photo */
const LEGS=[{s:1,hp:[.105,.42,.02],kn:[.165,.425,-.225],an:[.175,.18,-.27],yaw:.25},{s:-1,hp:[-.105,.42,.02],kn:[-.165,.425,-.225],an:[-.175,.18,-.27],yaw:-.25}],LARM={s:-1,sh:[-.25,.865,.01],el:[-.41,.66,.0],wr:[-.2,.585,-.12],hand:'grip'};
POSE.sit={lean:0,hip:[0,-.2,0],arm:[{s:1,sh:[.25,.865,.01],el:[.42,.67,-.03],wr:[.235,.765,-.2],hand:'thumb'},LARM],leg:LEGS,turn:.0};
POSE.cheer={lean:0,hip:[0,-.2,0],arm:[{s:1,sh:[.25,.865,.01],el:[.47,.98,-.08],wr:[.36,1.22,-.2],hand:'thumb'},LARM],leg:LEGS,turn:.0};
POSE.kit=POSE.ride;
/* pillion: one hand on the friend's shoulder, one at the waist */
POSE.pil={lean:-.1,hip:[0,.5,.8],arm:[{s:1,sh:[.236,1.56,.72],el:[.36,1.36,.52],wr:[.235,1.4,.29],hand:'grip'},{s:-1,sh:[-.236,1.56,.72],el:[-.4,1.28,.56],wr:[-.27,1.1,.33],hand:'grip'}],
 leg:[{s:1,hp:[.11,1.11,.78],kn:[.31,.92,.42],an:[.3,.6,.66],yaw:.2},{s:-1,hp:[-.11,1.11,.78],kn:[-.31,.92,.42],an:[-.3,.6,.66],yaw:-.2}],turn:.0};
/* pillion, holding on tight: close behind, both arms around the friend, head resting against the shoulder */
POSE.hug={lean:-.16,hip:[0,.485,.7],arm:[{s:1,sh:[.232,1.545,.6],el:[.385,1.3,.4],wr:[.175,1.17,.07],hand:'grip'},{s:-1,sh:[-.232,1.545,.6],el:[-.385,1.3,.4],wr:[-.165,1.2,.05],hand:'grip'}],
 leg:[{s:1,hp:[.11,1.1,.7],kn:[.31,.92,.36],an:[.3,.6,.62],yaw:.2},{s:-1,hp:[-.11,1.1,.7],kn:[-.31,.92,.36],an:[-.3,.6,.62],yaw:-.2}],turn:.0,head:[.1,.42,-.3,.07,.03]};
/* arms and legs everywhere: in the air for a moment */
POSE.fly={lean:-.25,hip:[0,0,0],arm:[{s:1,sh:[.25,1.05,-.09],el:[.45,1.22,-.16],wr:[.56,1.45,-.3],hand:'thumb'},{s:-1,sh:[-.25,1.05,-.09],el:[-.47,1.1,-.02],wr:[-.68,1.24,-.12],hand:'thumb'}],
 leg:[{s:1,hp:[.1,.62,0],kn:[.24,.44,-.2],an:[.34,.2,-.02],yaw:.35},{s:-1,hp:[-.1,.62,0],kn:[-.25,.42,.1],an:[-.38,.28,.32],yaw:-.4}],turn:0};
/* sitting on the road, one hand on the helmet, wondering what happened */
POSE.oof={lean:.08,hip:[0,-.5,0],arm:[{s:1,sh:[.25,.565,.05],el:[.45,.72,-.02],wr:[.3,.95,-.02],hand:'thumb'},{s:-1,sh:[-.25,.565,.05],el:[-.42,.36,.16],wr:[-.45,.13,.2],hand:'hip'}],
 leg:[{s:1,hp:[.105,.12,.02],kn:[.21,.23,-.3],an:[.27,.13,-.6],yaw:.4},{s:-1,hp:[-.105,.12,.02],kn:[-.24,.13,-.32],an:[-.36,.13,-.62],yaw:-.5}],turn:.0};
G.buildMan=(poseName='stand',o={})=>{
 const WM=!!o.woman,MQ=WM?8.5:4.2,Q=POSE[poseName],root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(body);body.add(head);const hy=1.2;head.position.set(0,hy,0);
 const parts=[];/* {f, lo, hi, h, col, rough, grp} */
 let tag='';const add=(grp,f,lo,hi,h,col,ro=.6,x={})=>parts.push({grp,f,lo,hi,h,col,ro,tag,...x});
 /* ===== HEAD (its own space: y measured from the neck joint at 1.2) ===== */
 const Y=v=>v-hy;
 const skull=U(.075,ell(0,Y(1.475),.02,.2,.205,.205),ell(0,Y(1.375),-.03,.178,.14,.162),two(s=>WM?ell(.06,Y(1.305),-.055,.066,.055,.075):ell(.075,Y(1.3),-.05,.075,.06,.08)));
 const skin=(()=>{const base=U(.05,skull,ell(0,Y(WM?1.262:1.268),WM?-.112:-.1,WM?.052:.082,WM?.044:.05,WM?.052:.066),two(s=>ell(.098,Y(1.372),-.128,.052,.046,.045)));
  const brow=WM?two(s=>cone([.018,Y(1.5),-.172],[.125,Y(1.507),-.13],.02,.017)):two(s=>cone([.018,Y(1.495),-.182],[.125,Y(1.505),-.137],.025,.021)),nose=WM?U(.018,cone([0,Y(1.445),-.188],[0,Y(1.397),-.222],.014,.0265),two(s=>ell(.022,Y(1.389),-.206,.016,.0145,.018))):U(.022,cone([0,Y(1.452),-.19],[0,Y(1.392),-.235],.02,.04),two(s=>ell(.034,Y(1.382),-.212,.024,.021,.026)));
  const sock=two(s=>ell(.0785,Y(1.43),-.212,.05,.05,.045)),ear=two(s=>U(.02,ell(.207,Y(1.408),.032,.026,.062,.045,0,-.35,-.12))),earIn=two(s=>ell(.232,Y(1.413),.018,.014,.036,.025,0,-.35,-.12)),neck=cone([0,Y(1.06),.03],[0,Y(1.3),.02],WM?.08:.098,WM?.078:.098),lip=ell(0,Y(1.262),-.158,.05,.015,.022),mth=ell(0,0,-.17,WM?.056:.074,WM?.0165:.0215,.05),mouth=(x,y,z)=>mth(x,y-Y(1.291)-x*x*MQ,z);
  return(x,y,z)=>{let d=sm(base(x,y,z),brow(x,y,z),.035);d=sx(d,-sock(x,y,z),.03);d=sm(d,nose(x,y,z),.02);d=sm(d,lip(x,y,z),.018);d=sx(d,-mouth(x,y,z),.008);let e=ear(x,y,z);e=sx(e,-earIn(x,y,z),.015);d=sm(d,e,.02);return sm(d,neck(x,y,z),.05)}})();
 const cS=C(SKIN),cB=C('#c2624a'),cSt=C('#a0705c'),cL=C(LIP),t1=new THREE.Color();
 add(head,skin,[-.26,Y(1.09),-.3],[.26,Y(1.72),.25],.0075,(x,y,z)=>{t1.copy(cS);const ax=Math.abs(x);
  /* warm cheeks, nose and ears; a soft shaved-beard tone on the jaw */
  t1.lerp(cB,.42*Math.exp(-(((ax-.1)/.045)**2+((y-Y(1.37))/.035)**2))*(z<0?1:0)+.5*Math.exp(-((x/.05)**2+((y-Y(1.385))/.035)**2))*(z<-.2?1:0)+.45*sst(.2,.225,ax));
  const jaw=sst(Y(1.36),Y(1.315),y-Math.max(0,ax-.1)*.55)*sst(Y(1.2),Y(1.235),y)*sst(.1,.02,z);if(WM)t1.lerp(cL,.85*Math.exp(-(((x)/.062)**4+((y-Y(1.291)-x*x*MQ)/.03)**4))*(z<-.13?1:0));else t1.lerp(cSt,.55*jaw*(1-Math.exp(-((x/.05)**2+((y-Y(1.303))/.02)**2))));return t1},.5,{sss:1});
 /* smile: dark inside, one clean row of teeth, tongue */
 {const mt=(x,y,z)=>ell(0,0,-.13,WM?.056:.074,WM?.0185:.0235,.03)(x,y-Y(1.291)-x*x*MQ,z);add(head,mt,[-.1,Y(1.25),-.18],[.1,Y(1.35),-.08],.006,()=>t1.set('#5a1c1f'),.5);add(head,(x,y,z)=>sx(ell(0,0,-.133,WM?.052:.069,WM?.024:.03,.0335)(x,y-Y(1.293)-x*x*MQ,z),Y(1.2905)+x*x*MQ-y,.006),[-.1,Y(1.27),-.19],[.1,Y(1.35),-.08],.0055,()=>t1.set('#fffaf0'),.18);add(head,ell(0,Y(1.276),-.138,.032,.011,.026),[-.05,Y(1.25),-.18],[.05,Y(1.3),-.09],.006,()=>t1.set('#d9605a'),.35)}
 /* eyes: glossy balls with painted iris */
 {const cv=document.createElement('canvas');cv.width=cv.height=512;const q=cv.getContext('2d');const sg=q.createRadialGradient(256,300,90,256,256,256);sg.addColorStop(0,'#fffdf6');sg.addColorStop(.7,'#fbf0e4');sg.addColorStop(1,'#c99f98');q.fillStyle=sg;q.fillRect(0,0,512,512);
  const X=256,Yy=262,dk=(r,c)=>{q.fillStyle=c;q.beginPath();q.arc(X,Yy,r,0,7);q.fill()};dk(132,'#3a1a0b');const ig=q.createRadialGradient(X,Yy+50,10,X,Yy,124);ig.addColorStop(0,'#f0a044');ig.addColorStop(.55,'#a3551f');ig.addColorStop(1,'#5c2a10');dk(121,ig);dk(66,'#140908');q.fillStyle='#fff';q.beginPath();q.ellipse(X-46,Yy-52,36,30,-.5,0,7);q.fill();q.globalAlpha=.65;q.beginPath();q.arc(X+46,Yy+54,14,0,7);q.fill();q.globalAlpha=1;const tg=q.createLinearGradient(0,60,0,230);tg.addColorStop(0,'#5a2a2a99');tg.addColorStop(1,'#5a2a2a00');q.fillStyle=tg;q.fillRect(0,0,512,512);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const mt=new THREE.MeshPhysicalMaterial({map:tx,roughness:.12,clearcoat:1,clearcoatRoughness:.03});
  for(const s of[1,-1]){const g=new THREE.SphereGeometry(1,48,32),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5-(p.getX(i)+s*.06)*.5*1,.5+p.getY(i)*.5);const m=new THREE.Mesh(g,mt);m.scale.set(.0465,.052,.037);m.position.set(s*.0785,Y(1.43),-.163);m.rotation.y=-s*.16;m.receiveShadow=true;head.add(m)}}
 /* lids */
 {const a=ell(.0785,Y(1.43),-.1615,.0525,.058,.0435,0,-.16,0),dn=(x,y,z)=>{const X=Math.abs(x);return Math.max(a(X,y,z),(Y(1.4635)-(X-.0775)*.12-y)*.95)},lo=(x,y,z)=>{const X=Math.abs(x);return Math.max(a(X,y,z),(y-(Y(1.3805)+(X-.0775)*.12))*.95)};add(head,(x,y,z)=>Math.min(dn(x,y,z),lo(x,y,z))-.003,[-.145,Y(1.36),-.22],[.145,Y(1.5),-.1],.0036,(x,y)=>t1.copy(cS).lerp(cB,.28),.5,{sss:1})}
 /* brows, moustache, hair: carved with strand grooves */
 const cH=C(HAIR),cHl=C('#5b3a3a'),strand=(f,a,b,d)=>(x,y,z)=>f(x,y,z)+Math.sin(x*a+y*b+z*40)*d;
 const hairCol=(x,y,z)=>t1.copy(cH).lerp(cHl,.35+.35*Math.sin(x*60+y*85+z*50)*.6);
 {const L=path([[.03,Y(1.519),-.212,.0165],[.072,Y(1.547),-.205,.0215],[.12,Y(1.547),-.175,.018],[.157,Y(1.518),-.132,.007]],.02),R=path([[-.03,Y(1.51),-.214,.0165],[-.072,Y(1.531),-.208,.0215],[-.12,Y(1.529),-.178,.018],[-.157,Y(1.501),-.135,.007]],.02);const Bw=two(s=>path([[.036,Y(1.529),-.2,.0062],[.078,Y(1.5505),-.193,.0088],[.12,Y(1.5455),-.169,.0072],[.153,Y(1.522),-.133,.003]],.014));add(head,strand((x,y,z)=>WM?Bw(x,y,z):x>0?L(x,y,z):R(x,y,z),160,70,WM?.0007:.0014),[-.185,Y(1.465),-.26],[.185,Y(1.585),-.1],.0052,hairCol,.55)}
 if(WM){/* lashes, and small gold earrings */const l=two(s=>path([[.04,Y(1.4755),-.2045,.0022],[.0785,Y(1.4835),-.2065,.0036],[.115,Y(1.4725),-.19,.0042],[.133,Y(1.4665),-.178,.0034],[.146,Y(1.471),-.171,.0014]],.005));add(head,l,[-.16,Y(1.44),-.23],[.16,Y(1.5),-.15],.003,()=>t1.set('#1d1116'),.5);add(head,two(s=>U(.004,ell(.222,Y(1.342),.012,.008,.009,.008),ell(.222,Y(1.321),.012,.013,.0135,.013))),[-.26,Y(1.27),-.02],[.26,Y(1.37),.05],.0045,()=>t1.set(GOLD),.22,{met:.85})}
 else{const m=two(s=>path([[.006,Y(1.352),-.234,.021],[.045,Y(1.346),-.236,.0275],[.092,Y(1.342),-.213,.0265],[.138,Y(1.36),-.176,.018],[.166,Y(1.396),-.156,.0105],[.158,Y(1.424),-.165,.004]],.02));add(head,strand(m,55,150,.002),[-.2,Y(1.29),-.29],[.2,Y(1.45),-.1],.0052,hairCol,.45)}
 if(WM){/* one long plait down the back, and loose strands beside the face */
  const top=o.helmet?1.36:1.47,b0=[[0,Y(top),.2,.06],[.004,Y(top-.1),.246,.058],[.014,Y(top-.2),.262,.054],[.02,Y(top-.3),.262,.049],[.02,Y(top-.4),.256,.043],[.014,Y(top-.48),.248,.034]],pl=path(b0,.03),pf=(x,y,z)=>pl(x,y,z)+.0085*Math.cos((y-Y(top))*105+Math.abs(x-.01)*42);add(head,pf,[-.11,Y(top-.53),.12],[.12,Y(top+.09),.35],.0074,hairCol,.42);
  add(head,(x,y,z)=>hyp(hyp((x-.013),(z-.247))-.03,(y-Y(top-.505))*1.0)-.0125,[-.05,Y(top-.54),.18],[.08,Y(top-.46),.31],.006,()=>t1.set(SCARF),.6);
  add(head,path([[.013,Y(top-.51),.247,.028],[.012,Y(top-.56),.243,.03],[.01,Y(top-.62),.238,.006]],.02),[-.05,Y(top-.65),.18],[.07,Y(top-.47),.31],.0066,hairCol,.42);
  {/* a flat lock that hugs the cheek */const lk=two(s=>U(.03,ell(.196,Y(o.helmet?1.44:1.49),-.07,.022,.075,.04,0,-.3,.04),ell(.2,Y(1.375),-.088,.0165,.07,.03,.1,-.35,-.02),ell(.187,Y(1.305),-.1,.0105,.05,.017,.15,-.4,-.2)));add(head,strand(lk,24,8,.0016),[-.26,Y(1.23),-.17],[.26,Y(1.6),0],.0058,hairCol,.42)}}
 if(!o.helmet){const cap=ell(0,Y(1.49),.035,.215,.212,.218),cl=[];
  /* swept-back quiff, side clumps and nape */
  for(const[a,b,c,r]of[[[-.1,1.585,-.135],[-.13,1.685,-.12],[-.06,1.735,.01],.055],[[-.03,1.6,-.16],[-.045,1.715,-.17],[.02,1.765,-.03],.064],[[.05,1.595,-.155],[.055,1.7,-.165],[.09,1.74,-.02],.058],[[.115,1.57,-.12],[.145,1.65,-.115],[.15,1.685,.02],.047],[[-.15,1.56,-.06],[-.18,1.62,-.03],[-.16,1.66,.07],.045]])cl.push(path([[a[0],Y(a[1]),a[2],r*.75],[b[0],Y(b[1]),b[2],r],[c[0],Y(c[1]),c[2],r*.42]],.03));
  for(const s of[1,-1])cl.push(path([[s*.178,Y(1.53),-.075,.035],[s*.199,Y(1.455),-.045,.024],[s*.197,Y(1.385),-.045,.01]],.02),path([[s*.15,Y(1.5),.13,.07],[s*.12,Y(1.37),.17,.055],[s*.08,Y(1.29),.15,.02]],.03));cl.push(path([[0,Y(1.6),.12,.1],[0,Y(1.42),.2,.075],[0,Y(1.28),.15,.025]],.03));if(WM){cl.length=0;/* swept to one side and gathered at the back */cl.push(path([[-.055,Y(1.622),-.148,.026],[.03,Y(1.642),-.136,.04],[.12,Y(1.608),-.085,.042],[.186,Y(1.52),-.03,.034],[.192,Y(1.44),-.02,.022]],.03),path([[-.065,Y(1.622),-.14,.026],[-.135,Y(1.585),-.09,.038],[-.186,Y(1.51),-.03,.032],[-.192,Y(1.43),-.02,.022]],.03),path([[0,Y(1.625),.0,.085],[0,Y(1.575),.12,.095],[0,Y(1.48),.19,.07]],.04))}
  const top=U(.022,...cl),f=(x,y,z)=>{const line=Y(1.56)-sst(-.12,.02,z)*.13-sst(.03,.13,z)*.13;return sm(sx(cap(x,y,z),(line-y)*.9,.03),top(x,y,z),.03)};
  add(head,strand(f,34,0,.0028),[-.28,Y(1.22),-.27],[.28,Y(1.82),.3],.0085,hairCol,.42);
  /* goggles pushed up on the forehead */
  const st=(x,y,z)=>{const d=cap(x,y,z)-.017,b=Math.abs(y-Y(1.578)-z*-.1)-.02;return sx(Math.abs(d)-.009,b,.012)};add(head,(x,y,z)=>z>-.13?st(x,y,z):.05,[-.27,Y(1.52),-.16],[.27,Y(1.65),.29],.007,()=>t1.set(TEAL),.75);
  const gl=two(s=>ell(.066,Y(1.6),-.178,.07,.048,.04,.1,-.32,0)),fr=(x,y,z)=>sm(gl(x,y,z),ell(0,Y(1.6),-.196,.035,.024,.02)(x,y,z),.02),cut=two(s=>ell(.069,Y(1.602),-.212,.054,.034,.032,.1,-.32,0));
  add(head,(x,y,z)=>sx(fr(x,y,z),-cut(x,y,z),.006),[-.16,Y(1.53),-.26],[.16,Y(1.67),-.11],.0055,()=>t1.set('#4a3a35'),.4);
  add(head,two(s=>ell(.068,Y(1.6015),-.186,.056,.036,.035,.1,-.32,0)),[-.14,Y(1.545),-.25],[.14,Y(1.66),-.12],.0065,(x,y,z)=>t1.set('#ff9a1f').lerp(C('#ffe07a'),sst(Y(1.585),Y(1.635),y)),.06,{coat:1})}
 else{const sh=ell(0,Y(1.485),.03,.262,.262,.268),inn=ell(0,Y(1.47),0,.225,.23,.24),open=box(0,Y(1.375),-.26,.188,.195,.2,.1);const f=(x,y,z)=>{let d=sx(sh(x,y,z),-inn(x,y,z),.012);d=sx(d,-open(x,y,z),.02);return sx(d,Y(1.305)-y-.12*z,.02)};
  add(head,f,[-.29,Y(1.22),-.27],[.29,Y(1.77),.33],.0085,(x,y,z)=>{t1.set(WOOL);const a=Math.abs(x);if(a<.034)t1.set(TEAL);else if(a<.045)t1.set(JK);return t1},.22,{coat:1});
  add(head,(x,y,z)=>{const d=Math.abs(open(x,y,z))-.015;return sx(sx(Math.abs(sh(x,y,z)+.01)-.02,d,.012),Y(1.31)-y-.12*z,.012)},[-.25,Y(1.24),-.3],[.25,Y(1.63),.04],.0068,()=>t1.set('#4a3a35'),.6);
  /* visor: a smooth curved peak, with two press studs */
  add(head,(x,y,z)=>{const top=Y(1.618)-Math.max(0,-z-.2)*.3-x*x*1.7,e=(hyp(x/.205,(z+.195)/.185)-1)*.17;return sx(sx(Math.abs(y-top)*.88-.0135,e,.02),-(sh(x,y,z)+.012),.01)},[-.24,Y(1.45),-.42],[.24,Y(1.66),-.02],.0066,()=>t1.set(TEAL),.3,{coat:1});
  add(head,two(s=>ell(.118,Y(1.625),-.178,.016,.016,.014)),[-.15,Y(1.59),-.22],[.15,Y(1.66),-.13],.0045,()=>t1.set(GOLD),.25,{met:.8});
  /* chin strap */
  add(head,two(s=>path([[.222,Y(1.37),-.03,.013],[.19,Y(1.29),-.06,.013],[.1,Y(1.225),-.09,.013],[-.01,Y(1.212),-.1,.013]],.01)),[-.25,Y(1.18),-.14],[.25,Y(1.4),.01],.0065,()=>t1.set(BDK),.55)}
 /* ===== BODY ===== */
 const chest=WM?U(.075,ell(0,1.02,.0,.236,.14,.142),two(s=>ell(.074,.958,-.082,.088,.082,.088)),ell(0,.82,-.004,.158,.15,.122),ell(0,.69,.004,.206,.075,.158)):U(.09,ell(0,1.005,.0,.262,.165,.165),ell(0,.83,-.01,.197,.165,.146),ell(0,.7,0,.203,.075,.152));
 const fold=(x,y,z)=>.0045*Math.sin(y*62+Math.sin(x*14+z*9)*1.6)*sst(.95,.82,y)*sst(.64,.7,y)+.004*Math.sin((x*.7+y)*48)*sst(.12,.2,Math.abs(x))*sst(.86,.95,y);
 const torso=(x,y,z)=>{let d=chest(x,y,z)-fold(x,y,z);d=sx(d,.665-y,.02);d+=.007*Math.exp(-((x/.007)**2))*(z<0?1:0);return d};
 const cJ=C(JK),cJD=C(JD),cW=C(WOOL);
 add(body,torso,[-.29,.63,-.22],[.29,1.2,.22],.0095,(x,y,z)=>{t1.copy(cJ);const ax=Math.abs(x);if(z<0&&ax<.0085)t1.set(GOLD);return t1},.62);
 for(const[yy,hh,of,c]of[[.972,.034,.004,JD],[.972,.0195,.0085,WOOL]])add(body,(x,y,z)=>sx(torso(x,y,z)-of,Math.abs(y-yy)-hh,.009),[-.3,.92,-.2],[.3,1.03,.2],.0068,()=>t1.set(c),.62);
 add(body,(x,y,z)=>sx(torso(x,y,z)-.006,Math.abs(y-.7)-.02,.01),[-.25,.66,-.19],[.25,.74,.19],.0072,()=>t1.copy(cJD),.65);
 /* pockets with flaps, zip pull, badge */
 const surf=(f,off,b)=>(x,y,z)=>{const d=f(x,y,z)-off;return sx(d,b(x,y,z),.008)};
 add(body,(x,y,z)=>z<0?surf(torso,.012,two(s=>box(.112,.8,-.1,.06,.058,.2,.014)))(x,y,z):.1,[-.2,.72,-.22],[.2,.88,0],.0075,()=>t1.copy(cJ).multiplyScalar(.93),.62);
 add(body,(x,y,z)=>z<0?surf(torso,.02,two(s=>box(.112,.847,-.1,.066,.02,.2,.01)))(x,y,z):.1,[-.21,.81,-.22],[.21,.885,0],.007,()=>t1.copy(cJD),.62);
 add(body,two(s=>ell(.112,.838,-.183,.011,.011,.009)),[-.14,.82,-.205],[.14,.86,-.16],.004,()=>t1.set(GOLD),.25,{met:.8});
 add(body,U(.004,ell(0,1.045,-.166,.011,.011,.008),box(0,1.018,-.17,.007,.022,.005,.004)),[-.03,.98,-.19],[.03,1.07,-.15],.0035,()=>t1.set(GOLD),.25,{met:.8});
 /* woolly collar and the scarf inside it */
 {const c1=ringY(0,1.158,.012,.137,.05,1.18,1.0,.2),lap=two(s=>path([[.1,1.15,-.12,.05],[.075,1.09,-.15,.044],[.045,1.055,-.158,.018]],.02)),b=(x,y,z)=>{const a=Math.sin(x*61+Math.sin(y*37)*1.2)*Math.sin(y*64+Math.sin(z*41))*Math.sin(z*60+Math.sin(x*35)*1.1);return .0125*a*(1.25-.5*Math.abs(a))+.0025*Math.sin(x*140)*Math.sin(y*133)*Math.sin(z*137)};
  const cut=(x,y,z)=>z<0?.02-Math.abs(x)-(y-1.08)*.25:-.1;add(body,(x,y,z)=>sx(sm(c1(x,y,z),lap(x,y,z),.03),cut(x,y,z),.02)-b(x,y,z),[-.26,1.0,-.24],[.26,1.26,.24],.0085,(x,y,z)=>t1.copy(cW).multiplyScalar(.97+b(x,y,z)*5),.95);
  add(body,U(.03,ringY(0,1.175,-.005,.1,.04,1.05,1,.25),ell(0,1.12,-.125,.055,.05,.035)),[-.17,1.05,-.19],[.17,1.26,.16],.0085,(x,y,z)=>t1.set(WM?SCARF:TEAL).multiplyScalar(.96+.07*Math.sin(y*150+x*30)),.8)}
 /* belt */
 if(1){const b=(x,y,z)=>{const d=chest(x,y,z);return sx(Math.abs(d+.004)-.016,Math.abs(y-.664)-.024,.008)};add(body,b,[-.25,.62,-.2],[.25,.71,.2],.0085,()=>t1.set(BDK),.45);add(body,(x,y,z)=>sx(box(0,.664,-.163,.04,.032,.012,.008)(x,y,z),-box(0,.664,-.17,.024,.017,.03,.005)(x,y,z),.004),[-.06,.62,-.19],[.06,.71,-.14],.0045,()=>t1.set(GOLD),.22,{met:.85})}
 /* ===== LIMBS (world space of the pose) ===== */
 const lerp3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),W=root;
 const inBox=(ps,r)=>[[0,1,2].map(i=>Math.min(...ps.map(p=>p[i]))-r),[0,1,2].map(i=>Math.max(...ps.map(p=>p[i]))+r)];
 const HD={};for(const a of Q.arm){tag='';const{s,sh,el,wr}=a,m=lerp3(el,wr,.42),k1=WM?.86:1,up=U(.05,cone(sh,el,.11*k1,.085*k1),cone(el,m,.085*k1,.102*k1),cone(m,wr,.102*k1,.068));
  const ax=(p,q,x,y,z)=>{const b=q.map((v,i)=>v-p[i]),L=b[0]**2+b[1]**2+b[2]**2;return((x-p[0])*b[0]+(y-p[1])*b[1]+(z-p[2])*b[2])/L};
  const f=(x,y,z)=>{const t=ax(sh,el,x,y,z),u=ax(el,wr,x,y,z);return up(x,y,z)-.0055*Math.sin(t*19+x*12)*sst(.45,.8,t)*sst(1.25,1,t)-.005*Math.sin(u*21+z*10)*sst(.02,.12,u)*sst(.75,.5,u)};
  const bb=inBox([sh,el,wr],.14);add(W,f,...bb,.0095,()=>t1.copy(cJ),.62);const uL=hyp(el[0]-sh[0],el[1]-sh[1],el[2]-sh[2]);for(const[hh,of,c]of[[.034,.004,JD],[.0195,.0085,WOOL]])add(W,(x,y,z)=>sx(cone(sh,el,.11*k1,.085*k1)(x,y,z)-of-.004,Math.abs(ax(sh,el,x,y,z)-.52)*uL-hh,.009),...inBox([lerp3(sh,el,.52)],.14),.0068,()=>t1.set(c),.62);
  /* elbow patch */
  {const o2=lerp3(sh,wr,.5),d=el.map((v,i)=>v-o2[i]),L=hyp(...d)||1,c=el.map((v,i)=>v+d[i]/L*.075);add(W,(x,y,z)=>sx(f(x,y,z)-.009,hyp(x-c[0],y-c[1],z-c[2])-.072,.01),c.map(v=>v-.1),c.map(v=>v+.1),.0075,()=>t1.copy(cJD),.6)}
  tag='g'+s;
  /* glove: flared cuff + hand built in its own frame (z out of the wrist, y towards the thumb) */
  const dir=new V3(...wr).sub(new V3(...el)).normalize(),upv=a.hand==='grip'?new V3(0,1,0):a.hand==='hip'?new V3(-.2,.2,-1):new V3(0,1,0);
  if(a.hand==='thumb'&&poseName!=='fly'&&poseName!=='oof')dir.lerp(new V3(-.25,.12,-1).normalize(),.55).normalize();if(a.hand==='grip')dir.set(-s*.05,-.12,-1).normalize();if(a.hand==='hip')dir.set(.75,-.45,.3).normalize();
  const zz=dir.clone(),xx=new V3().crossVectors(upv,zz).normalize(),yy=new V3().crossVectors(zz,xx).normalize(),wv=new V3(...wr),loc=(x,y,z)=>{x-=wv.x;y-=wv.y;z-=wv.z;return[x*xx.x+y*xx.y+z*xx.z,x*yy.x+y*yy.y+z*yy.z,x*zz.x+y*zz.y+z*zz.z]};
  /* k = side the palm faces */ const k=a.hand==='hip'?1:s>0?1:-1;let hs;const F=[];
  if(a.hand==='grip'){/* palm over the bar, knuckles up, fingers wrapped down the front */
   hs=[box(0,.012,.085,.062,.034,.06,.03,.25,0,0)];for(let i=0;i<4;i++){const x=(i-1.5)*.033;F.push(path([[x,.02,.125,.0205],[x,-.012,.162,.0205],[x,-.05,.15,.019],[x,-.062,.118,.017]],.01))}F.push(path([[-s*.055,-.008,.07,.024],[-s*.07,-.045,.1,.022],[-s*.045,-.066,.125,.018]],.014))}
  else if(a.hand==='thumb'){/* fist with the thumb up */
   hs=[box(0,-.004,.09,.038,.064,.058,.03)];for(let i=0;i<4;i++){const y=.043-i*.0315;F.push(path([[k*-.02,y,.142,.0205],[k*.028,y,.15,.0205],[k*.05,y,.112,.019],[k*.036,y,.082,.016]],.008))}F.push(path([[k*.012,.045,.085,.03],[k*.01,.09,.1,.026],[k*.0,.14,.094,.0245],[k*-.004,.168,.085,.021]],.014))}
  else{hs=[box(0,0,.085,.036,.06,.056,.03)];for(let i=0;i<4;i++){const y=.04-i*.03;F.push(path([[0,y,.13,.02],[k*.02,y,.155,.0195],[k*.048,y,.135,.018],[k*.045,y,.1,.016]],.008))}F.push(path([[k*.012,.048,.075,.027],[k*.034,.07,.11,.023],[k*.05,.055,.14,.019]],.014))}
  const palm=U(.03,...hs,(x,y,z)=>cone([0,0,.0],[0,0,.08],.046,.045)(x,y,z)),hand=(x,y,z)=>{let d=palm(x,y,z);let e=F[0](x,y,z);for(let i=1;i<F.length;i++)e=sm(e,F[i](x,y,z),.007);return sm(d,e,.016)};
  HD[s]={hand,loc,wr};
  const hb=[wv.x+dir.x*.085,wv.y+dir.y*.085+(a.hand==='thumb'?.03:0),wv.z+dir.z*.085];
  add(W,(x,y,z)=>hand(...loc(x,y,z)),hb.map(v=>v-.17),hb.map(v=>v+.17),.0068,(x,y,z)=>{t1.set(GLV);return t1},.66);
  /* leather knuckle guard */
  {const g=a.hand==='grip'?box(0,.045,.1,.066,.03,.034,.014):box(k*-.045,.0,.105,.028,.058,.034,.014);add(W,(x,y,z)=>{const l=loc(x,y,z);return sx(hand(...l)-.0085,g(...l),.008)},hb.map(v=>v-.14),hb.map(v=>v+.14),.0068,()=>t1.set(GDK),.5)}
  add(W,(x,y,z)=>{const[X,Yy,Z]=loc(x,y,z),r=hyp(X,Yy),R=mix(.06,.09,clamp((.03-Z)/.09,0,1)),d=Math.abs(r-R)-.0085;return sx(d,Math.max(-Z-.06,Z-.03),.01)},wr.map(v=>v-.13),wr.map(v=>v+.13),.0075,()=>t1.set(GLV),.62);add(W,(x,y,z)=>{const[X,Yy,Z]=loc(x,y,z);return hyp(hyp(X,Yy)-.0885,Z+.054)-.0125},wr.map(v=>v-.13),wr.map(v=>v+.13),.007,()=>t1.set(GDK),.5)}
 tag='';
 /* trousers: both legs and the seat are one piece */
 const hp=Q.leg,mid=[0,(hp[0].hp[1]+.035),hp[0].hp[2]],legF=U(.05,ell(mid[0],mid[1],mid[2],.19,.1,.15),...hp.map(l=>U(.05,cone(l.hp,l.kn,WM?.116:.122,WM?.09:.1),cone(l.kn,l.an,WM?.09:.1,WM?.078:.085))));
 const pant=(x,y,z)=>legF(x,y,z)-.005*Math.sin(y*70+Math.abs(x)*22+z*26);
 {const all=hp.flatMap(l=>[l.hp,l.kn,l.an]),[lo,hi]=inBox(all,.17),sd=(x,y,z)=>1;const cP=C(WM?PANTW:PANT),cPD=C(WM?PDKW:PDK);add(W,pant,lo,hi,.0108,(x,y,z)=>t1.copy(cP),.78);
  for(const l of hp){/* knee guard + cargo pocket + boot */
   const ou=lerp3(l.hp,l.an,.5),d=l.kn.map((v,i)=>v-ou[i]),fz=poseName==='stand'?[0,0,-1]:poseName==='oof'?[0,.94,-.34]:poseName==='fly'?[0,.2,-.98]:(()=>{const L=hyp(...d);return d.map(v=>v/L)})(),c=l.kn.map((v,i)=>v+fz[i]*.075);
   const kd=c.map((v,i)=>l.kn[i]+fz[i]*.094),tl=Math.atan2(fz[1],-fz[2]),ky=-l.yaw*.6;
   add(W,U(.01,ell(...kd,.074,.088,.034,tl,ky,0)),kd.map(v=>v-.12),kd.map(v=>v+.12),.0075,()=>t1.set(GDK),.5);
   {const k2=l.kn.map((v,i)=>v+fz[i]*.112);add(W,ell(...k2,.048,.058,.03,tl,ky,0),k2.map(v=>v-.09),k2.map(v=>v+.09),.0068,()=>t1.set(GOLD),.35)}
   for(const q of[-.05,.05])add(W,(x,y,z)=>{const u=lerp3(l.kn,q<0?l.hp:l.an,.2),dn=q<0?l.hp:l.an,d=dn.map((v,i)=>v-l.kn[i]),L=hyp(...d),a=((x-u[0])*d[0]+(y-u[1])*d[1]+(z-u[2])*d[2])/L;return sx(pant(x,y,z)-.0075,Math.max(Math.abs(a)-.011,hyp(x-u[0],y-u[1],z-u[2])-.15),.008)},l.kn.map(v=>v-.17),l.kn.map(v=>v+.17),.0085,()=>t1.set(BDK),.5);
   const pk=lerp3(l.hp,l.kn,.55);pk[0]+=l.s*.1;add(W,(x,y,z)=>sx(pant(x,y,z)-.014,box(pk[0],pk[1],pk[2]+.015,.06,.055,.06,.015)(x,y,z),.01),pk.map(v=>v-.1),pk.map(v=>v+.1),.008,()=>t1.copy(cPD),.75);
   /* boot in its own frame: ankle origin, foot forward */
   const cy=Math.cos(l.yaw),sy=Math.sin(l.yaw),an=l.an,B=(x,y,z)=>{x-=an[0];y-=an[1];z-=an[2];return[x*cy+z*sy*1,y,-x*sy+z*cy]};
   const fy=-.17,shaft=cone([0,.05,.012],[0,-.09,.012],.098,.09),foot=U(.05,ell(0,fy+.075,-.02,.088,.07,.12),ell(0,fy+.066,-.125,.094,.066,.1)),boot=(X,Yy,Z)=>sx(sm(shaft(X,Yy,Z),foot(X,Yy,Z),.05),fy+.028-Yy,.01)+(.003*Math.sin(Yy*95)*sst(-.02,-.07,Yy)*sst(-.14,-.09,Yy));
   const bl=[an[0]-.25,an[1]-.19,an[2]-.29],bh=[an[0]+.25,an[1]+.1,an[2]+.2];
   add(W,(x,y,z)=>boot(...B(x,y,z)),bl,bh,.0092,(x,y,z)=>t1.set(BOOT),.42);
   add(W,(x,y,z)=>{const[X,Yy,Z]=B(x,y,z),r=hyp(X,Z-.012);return hyp(r-.095,Yy-.055)-.0235},bl,[bh[0],an[1]+.12,bh[2]],.0088,(x,y,z)=>t1.set(WOOL),.9);
   /* toe cap, two straps with buckles, lugged sole */
   add(W,(x,y,z)=>{const[X,Yy,Z]=B(x,y,z);return sx(boot(X,Yy,Z)-.0085,Z+.135,.008)},bl,bh,.0092,()=>t1.set(BDK),.4);
   for(const q of[-.012,-.068]){add(W,(x,y,z)=>{const[X,Yy,Z]=B(x,y,z);return sx(boot(X,Yy,Z)-.0095,Math.abs(Yy-q+Z*.12)-.0135,.005)},bl,bh,.0085,()=>t1.set(BDK),.45);add(W,(x,y,z)=>{const[X,Yy,Z]=B(x,y,z);return box(l.s*.062,q+.008,-.078-(q<-.05?.018:0),.017,.017,.012,.006,0,-l.s*.7,0)(X,Yy,Z)},[an[0]-.15,an[1]-.12,an[2]-.17],[an[0]+.15,an[1]+.05,an[2]+.02],.0048,()=>t1.set(GOLD),.22,{met:.85})}
   add(W,(x,y,z)=>{const[X,Yy,Z]=B(x,y,z);const dd=hyp(Math.max(Math.abs(X)-.04-.012*sst(-.02,-.1,Z),0),Math.max(Math.abs(Z+.052)-.125,0))-.05,lug=Yy<fy+.014?.007*Math.max(0,Math.sin(Z*150)):0;return sx(dd+lug,Math.abs(Yy-(fy+.02))-.021,.012)},bl,bh,.0085,()=>t1.set(SOLE),.8)}}
 /* FIRST-PERSON KIT: a sleeve along +y (0.55 long) and an open waving left hand, fingers up, palm forward */
 if(poseName==='kit'){parts.length=0;tag='sleeve';const slv=(x,y,z)=>cone([4,0,0],[4,.55,0],.094,.066)(x,y,z)-.0055*Math.sin(y*46+z*12+x*9)*sst(.02,.12,y)*sst(.52,.36,y);add(root,slv,[3.87,-.11,-.13],[4.13,.63,.13],.0085,()=>t1.copy(cJ),.62);
  for(const[hh,of,c]of[[.03,.005,JD],[.0165,.0095,WOOL]])add(root,(x,y,z)=>sx(slv(x,y,z)-of,Math.abs(y-.2)-hh,.009),[3.87,.1,-.13],[4.13,.3,.13],.0068,()=>t1.set(c),.62);
  /* gripping hands seen from the rider's eyes: slim cuff that follows the forearm */
  for(const s of[1,-1]){tag='h'+s;const{hand,loc,wr}=HD[s],d=new V3(s*.115,-.28,.535).normalize(),e=[wr[0]+d.x*.085,wr[1]+d.y*.085,wr[2]+d.z*.085],lo=wr.map((v,i)=>v-[.15,.17,.24][i]),hi=wr.map((v,i)=>v+[.15,.12,.17][i]),al=(x,y,z)=>(x-wr[0])*d.x+(y-wr[1])*d.y+(z-wr[2])*d.z,ra=(x,y,z)=>{const t=al(x,y,z);return hyp(x-wr[0]-d.x*t,y-wr[1]-d.y*t,z-wr[2]-d.z*t)};
   const whole=(x,y,z)=>sm(hand(...loc(x,y,z)),cone(wr,e,.047,.05)(x,y,z),.03);add(root,whole,lo,hi,.0068,()=>t1.set(GLV),.66);
   add(root,(x,y,z)=>{const l=loc(x,y,z);return sx(hand(...l)-.0085,box(0,.045,.1,.06,.03,.032,.014)(...l),.008)},lo,hi,.0068,()=>t1.set(GDK),.5);
   add(root,(x,y,z)=>{const t=al(x,y,z);return sx(Math.abs(ra(x,y,z)-mix(.054,.069,clamp(t/.085,0,1)))-.0075,Math.abs(t-.045)-.042,.01)},lo,hi,.0072,()=>t1.set(GLV),.62);
   add(root,(x,y,z)=>hyp(ra(x,y,z)-.0685,al(x,y,z)-.087)-.0095,lo,hi,.0065,()=>t1.set(GDK),.5)}
  tag='open';const X=2,F=[];for(let i=0;i<4;i++){const x=(i-1.5)*.034,L=[.082,.1,.096,.072][3-i],a=(i-1.5)*.09;F.push(path([[X+x,.115,0,.0225],[X+x+Math.sin(a)*L*.55,.115+L*.55,-.006,.021],[X+x+Math.sin(a)*L*1.05,.115+L*1.05,-.02,.0185]],.01))}F.push(path([[X+.035,.045,-.006,.028],[X+.082,.082,-.018,.0245],[X+.103,.122,-.026,.02]],.014));
  const palm=U(.035,box(X,.085,0,.062,.056,.03,.026),cone([X,0,0],[X,.07,0],.043,.045)),hand=(x,y,z)=>{let e=F[0](x,y,z);for(let i=1;i<5;i++)e=sm(e,F[i](x,y,z),.007);return sm(palm(x,y,z),e,.018)};
  add(root,hand,[X-.16,-.06,-.1],[X+.17,.3,.08],.0068,()=>t1.set(GLV),.66);add(root,(x,y,z)=>sx(hand(x,y,z)-.0085,box(X,.1,.04,.05,.032,.03,.014)(x,y,z),.008),[X-.12,.03,-.02],[X+.12,.17,.09],.0068,()=>t1.set(GDK),.5);
  add(root,(x,y,z)=>{const r=hyp(x-X,z),R=mix(.06,.09,clamp((.03-y)/.09,0,1));return sx(Math.abs(r-R)-.0085,Math.max(-y-.06,y-.03),.01)},[X-.13,-.1,-.13],[X+.13,.06,.13],.0075,()=>t1.set(GLV),.62);add(root,(x,y,z)=>hyp(hyp(x-X,z)-.0885,y+.054)-.0125,[X-.13,-.1,-.13],[X+.13,0,.13],.007,()=>t1.set(GDK),.5);tag=''}
 /* ===== build meshes, shading baked from the volumes themselves ===== */
 body.position.set(...Q.hip);if(Q.lean){/* tilt the torso about the hips */const pv=new V3(0,.65,0),e=new THREE.Euler(Q.lean,0,0);body.rotation.copy(e);body.position.add(pv.clone().sub(pv.clone().applyEuler(e)));if(Q.head){head.rotation.set(Q.head[0],Q.head[1],Q.head[2]);head.position.x+=Q.head[3];head.position.z+=Q.head[4]}else head.rotation.x=-Q.lean*.8}else{head.rotation.set(.0,Q.turn,-.03)}
 root.updateMatrixWorld(true);const inv=new Map();for(const g of[root,body,head])inv.set(g,g.matrixWorld.clone().invert());
 const big=parts.filter(p=>p.h>.0084||p.sss),v=new V3(),nrm=new V3(),w=new V3(),cen=big.map(p=>{const c=new V3((p.lo[0]+p.hi[0])/2,(p.lo[1]+p.hi[1])/2,(p.lo[2]+p.hi[2])/2).applyMatrix4(p.grp.matrixWorld);return[c,hyp(p.hi[0]-p.lo[0],p.hi[1]-p.lo[1],p.hi[2]-p.lo[2])/2]});
 const scene=(q,near)=>{let d=1;for(const i of near){const p=big[i];w.copy(q).applyMatrix4(inv.get(p.grp));d=Math.min(d,p.f(w.x,w.y,w.z))}return d};
 let tris=0;const all=big.map((_,i)=>i);
 const fin=(p,g)=>{const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:p.ro,metalness:p.met||0,clearcoat:p.coat||(p.sss?.18:0),clearcoatRoughness:p.sss?.5:.06,sheen:p.ro>.6&&!p.sss?.5:0,sheenRoughness:.6,sheenColor:new THREE.Color('#ffd9b8')}));m.castShadow=m.receiveShadow=true;m.userData.tag=p.tag;p.grp.add(m)};
 if(o.baked){const D=o.baked,buf=Uint8Array.from(atob(D.data),c=>c.charCodeAt(0)).buffer;parts.forEach((p,i)=>{const e=D.parts[i];if(!e)return;const g=new THREE.BufferGeometry(),q=new Uint16Array(buf,e.o,e.n*3),P=new Float32Array(e.n*3);for(let k=0;k<P.length;k++)P[k]=e.lo[k%3]+q[k]/65535*e.sz[k%3];
   g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,e.o+e.n*6,e.n*4),4,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(buf,e.o+e.n*10,e.n*4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,e.o+e.n*14,e.m),1));tris+=e.m/3;fin(p,g)});root.userData={tris,head,body};return root}
 const HS=o.scale||1;for(const p of parts){const[P,I]=net(p.f,p.lo,p.hi,p.h*(p.h>.0084||p.sss&&p.h>.006?HS:Math.min(HS,o.fine||1.08)));if(!I.length){o.out&&o.out.push(null);continue}const n=P.length/3,Nn=new Float32Array(P.length),Cc=new Float32Array(P.length),e=.0022,f=p.f;const bc=new V3((p.lo[0]+p.hi[0])/2,(p.lo[1]+p.hi[1])/2,(p.lo[2]+p.hi[2])/2).applyMatrix4(p.grp.matrixWorld),br=hyp(p.hi[0]-p.lo[0],p.hi[1]-p.lo[1],p.hi[2]-p.lo[2])/2,nr=all.filter(i=>cen[i][0].distanceTo(bc)<cen[i][1]+br);
  for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];for(let q=0;q<2;q++){let gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e);const l=hyp(gx,gy,gz)||1;nrm.set(gx/l,gy/l,gz/l);if(q===0){const d=clamp(f(x,y,z)/Math.max(.35,l/(2*e)),-p.h*.5,p.h*.5);x-=nrm.x*d;y-=nrm.y*d;z-=nrm.z*d}}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;
   Nn.set([nrm.x,nrm.y,nrm.z],i*3);const c=p.col(x,y,z),cr=c.r,cg=c.g,cb=c.b;
   /* occlusion: how quickly free space opens up along the normal */
   v.set(x,y,z).applyMatrix4(p.grp.matrixWorld);nrm.transformDirection(p.grp.matrixWorld);let oc=0,wt=0;for(const t of[.018,.04,.075,.12]){const d=scene(v.clone().addScaledVector(nrm,t),nr);const k=.016/(t+.006);oc+=k*Math.max(0,1-Math.max(0,d)/t);wt+=k}
   const ao=Math.pow(clamp(1-oc/wt*.92,0,1),1.05),g=(1+.1*nrm.y)*mix(.34,1.03,ao),warm=p.sss?1:.35;
   Cc.set([cr*g*(1+(1-ao)*.32*warm),cg*g*(1-(1-ao)*.06*warm),cb*g*(1-(1-ao)*.02)],i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setIndex(I);tris+=I.length/3;
  o.out&&o.out.push([P,Array.from(Nn),Array.from(Cc),I]);fin(p,g)}
 root.userData={tris,head,body};return root};
}
