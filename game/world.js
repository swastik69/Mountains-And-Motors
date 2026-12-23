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
 /* buttresses: chunky blocks pushed out of steep walls */
 if(D>6){const c=7.5,qx=x/c+noise(x*.03,z*.03)*.6,qz=z/c+noise(z*.03,x*.03)*.6,i=Math.floor(qx),j=Math.floor(qz),fx=sst(.7,1,qx-i),fz=sst(.7,1,qz-j),R=(a,b)=>noise(a*3.17,b*2.71);
  h+=sst(6,12,D)*sst(.5,1.1,steep)*4.6*mix(mix(R(i,j),R(i+1,j),fx),mix(R(i,j+1),R(i+1,j+1),fx),fz)}
 if(D>5.5)h=terr(h,x,z,sst(5.5,11,D)*sst(.35,.9,steep)*.92);
 G.H.D=D;G.H.steep=steep;G.H.s=n.s;G.H.u=n.u;
 return mix(ny-.4,h,sst(4.1,7.2,D))};

/* ---------- meshes: smooth surfaces, painted per pixel by G.ground (see scenery.js) ---------- */
const mesh=(p,nr,t,ix,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));if(t)g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);return new THREE.Mesh(g,mat)};
/* smooth normals of a grid of points */
const gridN=(V,w,h)=>{const N=V.map(()=>[0,0,0]);const f=(a,b,c)=>{const A=V[a],B=V[b],C=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k][0]+=x;N[k][1]+=y;N[k][2]+=z}};
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;f(a,c,b);f(b,c,d)}
 return N.map(n=>{const l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]})};
G.gridN=gridN;G.gridMesh=mesh;
G.buildTerrain=async(scene,tick)=>{
 const T=60,CE=2.5,n=T/CE,W=n+3,tiles=new Set();
 for(let i=0;i<N;i+=4)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)tiles.add(Math.floor((P.x[i]+a*62)/T)+','+Math.floor((P.z[i]+b*62)/T));
 G.col=[];let q=0;const pr=Math.imul;
 const jit=(i,j)=>{let h=pr(i,374761393)+pr(j,668265263);h=pr(h^(h>>>13),1274126177);return[((h&1023)/1023-.5),(((h>>>10)&1023)/1023-.5)]};
 for(const key of tiles){const[a,b]=key.split(',').map(Number),V=[];
  for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++){const gi=a*n+i,gj=b*n+j;let x=gi*CE,z=gj*CE;const J=jit(gi,gj),m=sst(6,11,G.nearest(x,z).d)*1.3;x+=J[0]*m;z+=J[1]*m;const y=G.H(x,z);V.push([x,y,z,G.H.D,G.H.steep])}
  const NN=gridN(V,W,W),ix=[],cv=[];
  for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){const A=j*W+i,B=A+1,E=A+W,F=E+1,D=(V[A][3]+V[F][3])/2;if(D>74)continue;const t=[A,E,B,B,E,F];ix.push(...t);if(D<34)for(const k of t)cv.push(V[k][0],V[k][1],V[k][2])}
  if(!ix.length)continue;
  const m=mesh(V.flatMap(v=>[v[0],v[1],v[2]]),NN.flat(),V.flatMap(v=>[v[3],v[4]]),ix,G.ground);m.receiveShadow=m.castShadow=true;scene.add(m);
  if(cv.length)G.col.push(new Float32Array(cv));
  if(++q%8===0){tick(q/tiles.size);await new Promise(r=>setTimeout(r))}}
 {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,P.x[i]);x1=Math.max(x1,P.x[i]);z0=Math.min(z0,P.z[i]);z1=Math.max(z1,P.z[i])}
 G.cx=(x0+x1)/2;G.cz=(z0+z1)/2;G.minY=Math.min(...P.y);
 x0-=520;z0-=520;x1+=520;z1+=520;const CC=17,nx=Math.ceil((x1-x0)/CC),nz=Math.ceil((z1-z0)/CC),V=[],ix=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*CC+(rnd()-.5)*8,z=z0+j*CC+(rnd()-.5)*8,y=G.H(x,z,1)-3.2;V.push([x,y,z,G.H.D])}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const A=j*(nx+1)+i,B=A+1,E=A+nx+1,F=E+1;if(Math.min(V[A][3],V[B][3],V[E][3],V[F][3])<46)continue;ix.push(A,E,B,B,E,F)}
 scene.add(mesh(V.flatMap(v=>[v[0],v[1],v[2]]),gridN(V,nx+1,nz+1).flat(),V.flatMap(()=>[99,.5]),ix,G.ground));G.farV=V}
 /* road ribbon: aT.x carries the distance from the centre line, so the shader can paint tracks and verges */
 {const U=[-5.2,-4.1,-3.05,-1.9,-.95,0,.95,1.9,3.05,4.1,5.2],Y=[-.8,-.16,-.02,.0,-.05,.05,-.05,.0,-.02,-.16,-.8],K=U.length,V=[],TT=[];
 for(let i=0;i<N;i++){const h=P.h[i],cx=Math.cos(h),sx=Math.sin(h);U.forEach((u,k)=>{V.push([P.x[i]+cx*u,P.y[i]+Y[k]+(k&&k<K-1?noise(i*.4,k*3)*.025:0),P.z[i]+sx*u]);TT.push(Math.abs(u),0)})}
 const NN=[];{const M=V.map(()=>[0,0,0]);const f=(a,b,c)=>{const A=V[a],B=V[b],C=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){M[k][0]+=x;M[k][1]+=y;M[k][2]+=z}};for(let i=0;i<N-1;i++)for(let k=0;k<K-1;k++){const a=i*K+k;f(a,a+1,a+K);f(a+1,a+K+1,a+K)}for(const m of M){const l=Math.hypot(...m)||1;NN.push(m[0]/l,m[1]/l,m[2]/l)}}
 for(let q0=0;q0<N-1;q0+=60){const e=Math.min(q0+60,N-1),ix=[],cv=[];for(let i=0;i<e-q0;i++)for(let k=0;k<K-1;k++){const a=i*K+k,t=[a,a+1,a+K,a+1,a+K+1,a+K];ix.push(...t);for(const o of t)cv.push(...V[q0*K+o])}
  const m=mesh(V.slice(q0*K,(e+1)*K).flat(),NN.slice(q0*K*3,(e+1)*K*3),TT.slice(q0*K*2,(e+1)*K*2),ix,G.ground);m.receiveShadow=true;scene.add(m);G.col.push(new Float32Array(cv))}}
};
}
