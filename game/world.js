/* WORLD 1: the road (plan + climbs, drops, crests, jumps) and the mountain it is cut into */
const G=window.G={};
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const noise=createNoise2D(rnd);
Object.assign(G,{clamp,mix,sst,rnd,noise});

/* Each section: l length m, t total turn in degrees (+ right), g grade % (+ up),
   L / R what is on that side: up = rock wall, drop = abyss, meadow, wood.  jump = kicker at the end */
const S=[
 {l:90, t:0,   g:-2, L:'meadow',R:'meadow',name:'Tonglu top'},
 {l:80, t:35,  g:-9, L:'up',    R:'drop'},
 {l:110,t:-55, g:-17,L:'up',    R:'drop',name:'First steep'},
 {l:50, t:0,   g:3,  L:'wood',  R:'meadow'},
 {l:80, t:15,  g:15, L:'meadow',R:'up',name:'The climb'},
 {l:70, t:0,   g:-14,L:'drop',  R:'drop',jump:1,name:'Knife ridge'},
 {l:70, t:60,  g:-8, L:'up',    R:'drop'},
 {l:62, t:150, g:-7, L:'up',    R:'drop',name:'Hairpin one'},
 {l:85, t:0,   g:-13,L:'up',    R:'wood'},
 {l:62, t:-160,g:-7, L:'drop',  R:'up',name:'Hairpin two'},
 {l:120,t:20,  g:-19,L:'drop',  R:'up',name:'Long drop'},
 {l:60, t:-25, g:8,  L:'drop',  R:'up'},
 {l:80, t:10,  g:19, L:'drop',  R:'up',name:'Steep wall'},
 {l:60, t:0,   g:-5, L:'meadow',R:'meadow',jump:1,name:'Prayer flag pass'},
 {l:100,t:-60, g:-15,L:'drop',  R:'wood'},
 {l:90, t:70,  g:-6, L:'wood',  R:'wood',name:'Rhododendron wood'},
 {l:50, t:-20, g:12, L:'wood',  R:'wood',jump:1},
 {l:110,t:30,  g:-16,L:'up',    R:'drop'},
 {l:75, t:-90, g:-8, L:'up',    R:'drop'},
 {l:90, t:40,  g:9,  L:'drop',  R:'drop',name:'Cloud ridge'},
 {l:70, t:0,   g:16, L:'drop',  R:'drop'},
 {l:110,t:-20, g:-20,L:'drop',  R:'up',jump:1,name:'Big descent'},
 {l:90, t:55,  g:-10,L:'wood',  R:'meadow'},
 {l:130,t:-15, g:-3, L:'meadow',R:'meadow',name:'Tumling village'}];
const PROF={up:[1.35,.3],drop:[-1.7,-1.05],meadow:[-.1,-.42],wood:[.22,.35]};

const DS=2,N=Math.round(S.reduce((a,b)=>a+b.l,0)/DS)+1;
const raw={k:[],g:[],la:[],lb:[],ra:[],rb:[],sec:[]};
G.sections=[];let acc=0;
S.forEach((q,i)=>{q.s0=acc;acc+=q.l;G.sections.push(q)});
G.LEN=acc;
for(let i=0;i<N;i++){const s=Math.min(i*DS,acc-.01),j=S.findIndex(q=>s<q.s0+q.l),q=S[j];
 raw.sec[i]=j;raw.k[i]=q.t*Math.PI/180/q.l;raw.g[i]=q.g/100;
 [raw.la[i],raw.lb[i]]=PROF[q.L];[raw.ra[i],raw.rb[i]]=PROF[q.R]}
const blur=(a,r)=>{for(let p=0;p<2;p++){const b=a.slice();for(let i=0;i<N;i++){let t=0,n=0;for(let k=-r;k<=r;k++){const j=clamp(i+k,0,N-1);t+=b[j];n++}a[i]=t/n}}return a};
blur(raw.k,5);blur(raw.g,4);for(const k of['la','lb','ra','rb'])blur(raw[k],6);
const P=G.path={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),h:new Float32Array(N),N,DS};
{let x=0,y=0,z=0,h=0;for(let i=0;i<N;i++){P.x[i]=x;P.y[i]=y;P.z[i]=z;P.h[i]=h;h+=raw.k[i]*DS;x+=Math.sin(h)*DS;z-=Math.cos(h)*DS;y+=raw.g[i]*DS}}
/* kickers: a smooth dirt ramp that ends in a lip, so the bike leaves the ground */
G.jumps=[];
S.forEach(q=>{if(!q.jump)return;const c=q.s0+Math.min(22,q.l*.35);G.jumps.push(c);
 for(let i=0;i<N;i++){const d=i*DS-c;if(d>-14&&d<=0)P.y[i]+=1.7*Math.pow((d+14)/14,1.9);else if(d>0&&d<5)P.y[i]+=1.7*(1-d/5)*(1-d/5)}});
/* small swells so no straight is dead flat */
for(let i=0;i<N;i++)P.y[i]+=Math.sin(i*DS*.11)*.12+Math.sin(i*DS*.043+1)*.5;

G.at=s=>{const f=clamp(s/DS,0,N-1.001),i=f|0,t=f-i;return{x:mix(P.x[i],P.x[i+1],t),y:mix(P.y[i],P.y[i+1],t),z:mix(P.z[i],P.z[i+1],t),h:mix(P.h[i],P.h[i+1],t),i}};
G.secAt=s=>S[raw.sec[clamp(Math.round(s/DS),0,N-1)]];
/* spatial hash of road samples */
const HC=24,hash=new Map(),hk=(a,b)=>a*4096+b;
for(let i=0;i<N;i++){const k=hk(Math.floor(P.x[i]/HC),Math.floor(P.z[i]/HC));(hash.get(k)||hash.set(k,[]).get(k)).push(i)}
const near=(x,z,r)=>{const o=[],a=Math.floor(x/HC),b=Math.floor(z/HC),c=Math.ceil(r/HC);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const l=hash.get(hk(a+i,b+j));if(l)o.push(...l)}return o};
const all=[];for(let i=0;i<N;i+=6)all.push(i);
/* closest point on the road: distance, side, arc length, height */
const nr={d:0,u:0,s:0,y:0,i:0};
G.nearest=(x,z,list)=>{let b=1e12,bi=0;for(const i of list||near(x,z,72)){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}
 if(b===1e12)return G.nearest(x,z,all);
 const h=P.h[bi],fx=Math.sin(h),fz=-Math.cos(h),dx=x-P.x[bi],dz=z-P.z[bi],al=clamp(dx*fx+dz*fz,-DS,DS),j=clamp(bi+(al>0?1:-1),0,N-1);
 nr.u=dx*Math.cos(h)+dz*Math.sin(h);nr.d=(bi===0||bi===N-1)?Math.sqrt(b):Math.abs(nr.u);if(Math.sqrt(b)>nr.d+DS*2)nr.d=Math.sqrt(b);
 nr.s=bi*DS+al;nr.y=mix(P.y[bi],P.y[j],Math.abs(al)/DS);nr.i=bi;return nr};

const prof=(a,b,e)=>{ /* height against distance from the road edge */
 if(e<=0)return 0;
 const m=e<1.6?0:e-1.6;
 if(a>=0){const n=Math.min(m,11)*a+clamp(m-11,0,45)*b;return n-Math.max(0,m-62)*.6}
 return Math.max(-230,Math.min(m,26)*a+clamp(m-26,0,1e9)*b)};
const terr=(h,x,z,k)=>{const st=4.6,o=noise(x*.018,z*.018)*2.6,q=(h+o)/st,f=Math.floor(q),t=q-f;return mix(h,(f+sst(.5,.93,t))*st-o,k)};
/* ground height anywhere */
G.H=(x,z,far)=>{
 let list=far?all:near(x,z,72);if(!list.length)list=all;const n=G.nearest(x,z,far?all:list);const D=n.d,ny=n.y;
 let w=0,h=0,steep=0;
 for(const i of list){const dx=x-P.x[i],dz=z-P.z[i],d2=dx*dx+dz*dz+1,wi=1/(d2*d2*d2),d=Math.sqrt(d2),hh=P.h[i],r=dx*Math.cos(hh)+dz*Math.sin(hh)>0;
  const a=r?raw.ra[i]:raw.la[i],b=r?raw.rb[i]:raw.lb[i];w+=wi;h+=wi*(P.y[i]+prof(a,b,d-4.6));steep+=wi*Math.abs(a)}
 h/=w;steep/=w;
 const out=sst(5,22,D);
 h+=out*(noise(x*.021,z*.021)*3.2+noise(x*.06+9,z*.06)*1.1)+sst(40,160,D)*noise(x*.006,z*.006)*26;
 if(D>5.5)h=terr(h,x,z,sst(5.5,11,D)*sst(.35,.9,steep)*.92);
 G.H.D=D;G.H.steep=steep;G.H.s=n.s;G.H.u=n.u;
 return mix(ny-.4,h,sst(4.1,7.2,D))};

/* ---------- meshes ---------- */
const C=h=>new THREE.Color(h);
const PAL=G.PAL={rock:[C('#a596b8'),C('#9587ad'),C('#b5a5c2')],rockLow:C('#7f73a0'),grass:[C('#7fae4b'),C('#93bb52'),C('#6d9f48')],dry:C('#c9b45a'),moss:C('#5f9a4e'),
 forest:C('#4f8a4a'),dirt:[C('#d2a274'),C('#cb9b6d'),C('#d8aa7c')],track:C('#e6c497'),edge:C('#a87a52')};
const tmp=new THREE.Color();
const faceCol=(out,nx,ny,nz,x,y,z,D,steep)=>{
 const v=noise(x*.05,z*.05),j=rnd();
 if(ny<.74){tmp.copy(PAL.rock[j<.45?0:j<.75?1:2]);tmp.lerp(PAL.rockLow,clamp(.35-ny*.35+v*.12,0,.5));if(nx<-.2)tmp.lerp(C2,.10)}
 else{tmp.copy(PAL.grass[j<.4?0:j<.75?1:2]);if(v>.25)tmp.lerp(PAL.dry,clamp((v-.25)*1.3,0,.6));if(steep>.7)tmp.lerp(PAL.moss,.45);
  if(D<8)tmp.lerp(PAL.edge,(1-sst(5,8,D))*.75)}
 out.push(tmp.r,tmp.g,tmp.b)};
const C2=C('#d9a9a8');
const geo=(p,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g};
G.geo=geo;
const pushTri=(p,c,a,b,d,D,steep)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;
 p.push(...a,...b,...d);const k=c.length;faceCol(c,nx/l,ny/l,nz/l,(a[0]+b[0]+d[0])/3,a[1],(a[2]+b[2]+d[2])/3,D,steep);c.push(c[k],c[k+1],c[k+2],c[k],c[k+1],c[k+2])};

G.mat=new THREE.MeshLambertMaterial({vertexColors:true});
G.buildTerrain=async(scene,tick)=>{
 const T=60,CE=2.5,n=T/CE,tiles=new Set();
 for(let i=0;i<N;i+=4)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)tiles.add(Math.floor((P.x[i]+a*62)/T)+','+Math.floor((P.z[i]+b*62)/T));
 G.col=[];let q=0;const pr=Math.imul;
 const jit=(i,j)=>{let h=pr(i,374761393)+pr(j,668265263);h=pr(h^(h>>>13),1274126177);return[((h&1023)/1023-.5),(((h>>>10)&1023)/1023-.5)]};
 for(const key of tiles){const[a,b]=key.split(',').map(Number),V=[],p=[],c=[],cp=[],ci=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const gi=a*n+i,gj=b*n+j;let x=gi*CE,z=gj*CE;const J=jit(gi,gj),m=sst(6,11,G.nearest(x,z).d)*1.7;x+=J[0]*m;z+=J[1]*m;const y=G.H(x,z);V.push([x,y,z,G.H.D,G.H.steep])}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const A=V[j*(n+1)+i],B=V[j*(n+1)+i+1],E=V[(j+1)*(n+1)+i],F=V[(j+1)*(n+1)+i+1],D=(A[3]+F[3])/2;if(D>74)continue;
   const a3=A.slice(0,3),b3=B.slice(0,3),e3=E.slice(0,3),f3=F.slice(0,3);
   if((i+j)&1){pushTri(p,c,a3,e3,b3,D,A[4]);pushTri(p,c,b3,e3,f3,D,A[4])}else{pushTri(p,c,a3,e3,f3,D,A[4]);pushTri(p,c,a3,f3,b3,D,A[4])}
   if(D<34)cp.push(p.length)}
  if(!p.length)continue;
  const g=geo(p,c),m=new THREE.Mesh(g,G.mat);m.receiveShadow=true;m.castShadow=true;scene.add(m);
  if(cp.length){const v=new Float32Array(cp.length*18);cp.forEach((e,k)=>{for(let t=0;t<18;t++)v[k*18+t]=p[e-18+t]});G.col.push(v)}
  if(++q%8===0){tick(q/tiles.size);await new Promise(r=>setTimeout(r))}}
 /* coarse land beyond the corridor */
 {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,P.x[i]);x1=Math.max(x1,P.x[i]);z0=Math.min(z0,P.z[i]);z1=Math.max(z1,P.z[i])}
 G.cx=(x0+x1)/2;G.cz=(z0+z1)/2;G.minY=Math.min(...P.y);
 x0-=520;z0-=520;x1+=520;z1+=520;const CC=17,nx=Math.ceil((x1-x0)/CC),nz=Math.ceil((z1-z0)/CC),V=[],p=[],c=[];
 for(let j=0;j<=nz;j++){for(let i=0;i<=nx;i++){const x=x0+i*CC+(rnd()-.5)*9,z=z0+j*CC+(rnd()-.5)*9,y=G.H(x,z,1)-3.2;V.push([x,y,z,G.H.D])}}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const A=V[j*(nx+1)+i],B=V[j*(nx+1)+i+1],E=V[(j+1)*(nx+1)+i],F=V[(j+1)*(nx+1)+i+1];if(Math.min(A[3],B[3],E[3],F[3])<46)continue;
  const s=v=>v.slice(0,3);pushTri(p,c,s(A),s(E),s(B),99,.5);pushTri(p,c,s(B),s(E),s(F),99,.5)}
 const m=new THREE.Mesh(geo(p,c),G.mat);scene.add(m);G.farV=V}
 /* road ribbon: crowned dirt with two worn wheel tracks */
 {const U=[-5.2,-3.05,-1.75,-.85,0,.85,1.75,3.05,5.2],Y=[-.75,-.05,.02,-.03,.05,-.03,.02,-.05,-.75],R=[];
 for(let i=0;i<N;i++){const h=P.h[i],cx=Math.cos(h),sx=Math.sin(h);R.push(U.map((u,k)=>{const e=(k===1||k===7)?noise(i*.13,k*7)*.55:0,uu=u+Math.sign(u)*e;return[P.x[i]+cx*uu,P.y[i]+Y[k]+(k&&k<8?noise(i*.4,k*3)*.02:0),P.z[i]+sx*uu]}))}
 const big=[];
 for(let q0=0;q0<N-1;q0+=60){const p=[],c=[];for(let i=q0;i<Math.min(q0+60,N-1);i++)for(let k=0;k<8;k++){const A=R[i][k],B=R[i][k+1],E=R[i+1][k],F=R[i+1][k+1];
  p.push(...A,...B,...E,...B,...F,...E);for(let t=0;t<2;t++){const j=rnd();tmp.copy(PAL.dirt[j<.5?0:j<.8?1:2]);if(k===2||k===5)tmp.lerp(PAL.track,.6);if(k===0||k===7)tmp.copy(PAL.edge);if((k===3||k===4)&&noise(i*.09,3)+(rnd()-.5)*.9>.15)tmp.lerp(PAL.grass[1],.3);for(let o=0;o<3;o++)c.push(tmp.r,tmp.g,tmp.b)}}
  const m=new THREE.Mesh(geo(p,c),G.mat);m.receiveShadow=true;scene.add(m);G.col.push(new Float32Array(p))}}
};
}
