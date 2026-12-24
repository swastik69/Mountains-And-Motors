/* WORLD 1: helpers, the road network of a region, and the land it is cut into.
   A region (regions.js) gives a natural land shape, rivers, lakes and road lines; everything here is worked out from those. */
const G=window.G={mods:[],REG:{}};
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const noise=createNoise2D(rnd),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* a side path for random numbers: extra decoration never changes where the old things stand */
G.fork=(sd,f)=>{const k=seed;seed=sd*7919;const r=f();seed=k;return r};
Object.assign(G,{clamp,mix,sst,rnd,noise,wrap});
const ridged=G.ridged=(x,y,n=4)=>{let v=0,a=1,f=1,t=0;for(let i=0;i<n;i++){const q=1-Math.abs(noise(x*f+i*7,y*f));v+=q*q*a;t+=a;a*=.5;f*=2.1}return v/t};
const DS=2,HC=24,TS=60,CE=3,TN=TS/CE,FC=20;
/* cross profile of the land beside the road: [slope for the first metres, slope after that] */
const PROF={up:[1.5,.62],drop:[-1.75,-1.0],meadow:[-.02,0],wood:[.16,.2],tea:[.3,.36],field:[-.02,0],village:[0,0],orchard:[-.02,0],river:[-.2,-.1],water:[-.12,-.2]};
const curve=(pts,step)=>{const P=[[2*pts[0][0]-pts[1][0],2*pts[0][1]-pts[1][1]],...pts,[2*pts[pts.length-1][0]-pts[pts.length-2][0],2*pts[pts.length-1][1]-pts[pts.length-2][1]]];const c=new THREE.CatmullRomCurve3(P.map(v=>new THREE.Vector3(v[0],0,v[1])),false,'centripetal'),D=Math.max(400,pts.length*60);c.arcLengthDivisions=D;const L=c.getLengths(D),T=L[D],m=P.length-1,arc=t=>{const f=t*D,k=Math.min(D-1,f|0);return L[k]+(L[k+1]-L[k])*(f-k)},cs=pts.map((_,k)=>arc((k+1)/m)),len=cs[cs.length-1]-cs[0],n=Math.max(3,Math.round(len/step)+1);return{n,len:(n-1)*step,cs,at:k=>c.getPointAt(clamp((cs[0]+len*k/(n-1))/T,0,1)),pos:k=>cs[0]+len*k/(n-1)}};
G.curve=curve;

/* everything about one region's roads and shape, before any mesh is made */
G.buildPath=reg=>{
 seed=reg.seed||7;G.region=reg;
 /* ---- rivers ---- */
 G.rivers=(reg.rivers||[]).map((r,ri)=>{const c=curve(r.p,4),p=[];let g=0;for(let k=0;k<c.n;k++){const a=c.pos(k),v=c.at(k);while(g<r.p.length-2&&a>=c.cs[g+1])g++;const t=(a-c.cs[g])/(c.cs[g+1]-c.cs[g]);p.push([v.x,mix(r.p[g][2],r.p[g+1][2],t),v.z,mix(r.p[g][3]??r.w,r.p[g+1][3]??r.w,t)])}for(let q=0;q<4;q++)for(let i=1;i<p.length-1;i++)p[i][1]=(p[i-1][1]+p[i][1]*2+p[i+1][1])/4;return{...r,i:ri,p,n:p.length}});
 const RH=new Map(),rk=(a,b)=>a*8192+b;G.rivers.forEach((r,ri)=>r.p.forEach((v,i)=>{const R=v[3]+46,x0=Math.floor((v[0]-R)/40),x1=Math.floor((v[0]+R)/40),z0=Math.floor((v[2]-R)/40),z1=Math.floor((v[2]+R)/40);for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){const k=rk(a,b);(RH.get(k)||RH.set(k,[]).get(k)).push(ri,i)}}));
 const lakes=G.lakes=reg.lakes||[],rq={d:1e9,a:1e9,y:0,hw:0,r:null,i:0,lake:null};
 const lakeA=(L,x,z)=>{const dx=(x-L.x)/L.rx,dz=(z-L.z)/L.rz,q=Math.hypot(dx,dz),an=Math.atan2(dz,dx),k=1+(L.wob||.12)*(Math.sin(an*3+L.x)+.6*Math.sin(an*5+1.3))*.6;return(q-k)*Math.min(L.rx,L.rz)};G.lakeA=lakeA;
 /* nearest water: a = metres from the water's edge (negative inside) */
 G.riverAt=(x,z)=>{rq.a=rq.d=1e9;rq.r=rq.lake=null;const l=RH.get(rk(Math.floor(x/40),Math.floor(z/40)));if(l)for(let j=0;j<l.length;j+=2){const r=G.rivers[l[j]],v=r.p[l[j+1]],dx=x-v[0],dz=z-v[2],d=Math.sqrt(dx*dx+dz*dz),a=d-v[3];if(a<rq.a){rq.a=a;rq.d=d;rq.y=v[1];rq.hw=v[3];rq.r=r;rq.i=l[j+1]}}
  for(const L of lakes){if(Math.abs(x-L.x)>L.rx*1.5+50||Math.abs(z-L.z)>L.rz*1.5+50)continue;const a=lakeA(L,x,z);if(a<rq.a){rq.a=a;rq.d=Math.max(0,a+6);rq.y=L.y;rq.hw=6;rq.r=null;rq.lake=L}}return rq};
 /* valley fields for the land shape: distance to each river line, everywhere, on a coarse grid */
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const grow=(x,z)=>{x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)};
 /* a road can follow a river at a distance: {f:'ganga',o:-70,a:0.1,b:0.6,n:8} */
 const expand=r=>{const o=[];for(const q of r.p){if(Array.isArray(q)){o.push(q);continue}if(q.f){const v=G.rivers.find(w=>w.id===q.f),n=q.n||8;for(let i=0;i<=n;i++){const t=mix(q.a,q.b,i/n),k=clamp(Math.round(t*(v.n-1)),1,v.n-2),a=v.p[k-1],b=v.p[k+1],c=v.p[k],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,off=q.o+(q.w||0)*Math.sin(i*2.1+q.o)+(q.o2!==undefined?(q.o2-q.o)*i/n:0);o.push([c[0]-dz/l*off,c[2]+dx/l*off,null,i===(q.ni||0)?q.name:''])}}
  else if(q.lk!==undefined){/* along a lake shore, o metres from the water */const L=lakes[q.lk],n=q.n||10;for(let i=0;i<=n;i++){const an=mix(q.a,q.b,i/n),w=1+(L.wob||.12)*(Math.sin(an*3+L.x)+.6*Math.sin(an*5+1.3))*.6,x=Math.cos(an)*L.rx*w,z=Math.sin(an)*L.rz*w,nx=Math.cos(an)/L.rx,nz=Math.sin(an)/L.rz,l=Math.hypot(nx,nz);o.push([L.x+x+nx/l*q.o,L.z+z+nz/l*q.o,null,i===(q.ni||0)?q.name:''])}}
  else if(q.zig){/* hairpins up a slope: from, to, width of the legs, number of legs */const[ax,az,bx,bz,w,n]=q.zig,dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,sx=-uz,sz=ux,g=l/n,e=Math.min(9.5,g*.42);let sd=q.sd||1;for(let i=0;i<n;i++){const c=g*(i+.5),y=(q.y0!==undefined)?h=>mix(q.y0,q.y1,(i+h)/n):()=>null,P=(s,t,h,nm)=>o.push([ax+ux*t+sx*s,az+uz*t+sz*s,y(h),nm||'']);if(i===0)P(-sd*w*.5,c,.1);P(0,c,.5);P(sd*(w-14),c+1,.8,(q.names||'Hairpin')+' '+(i+1));if(i<n-1){P(sd*w,c+g*.5-e*.45,.93);P(sd*(w+4),c+g*.5,1);P(sd*w,c+g*.5+e*.45,1.07);P(sd*(w-14),c+g-1,1.2)}else P(sd*w*.8,c+g*.3,1);sd=-sd}}}
  return o};
 const ROADS=G.roads=reg.roads.map((r,i)=>({...r,i,p:expand(r)}));
 for(const r of ROADS)for(const v of r.p)grow(v[0],v[1]);
 const M=reg.margin||640,fx0=Math.floor((x0-M)/FC),fz0=Math.floor((z0-M)/FC),nx=Math.ceil((x1+M)/FC)-fx0,nz=Math.ceil((z1+M)/FC)-fz0,W=nx+1,BN=W*(nz+1),B=new Float32Array(BN);
 G.bounds=[x0,x1,z0,z1];G.cx=(x0+x1)/2;G.cz=(z0+z1)/2;
 {const F=G.rivers.map(r=>{const st=Math.max(1,Math.round(6)),l=[];for(let i=0;i<r.n;i+=st)l.push(r.p[i]);l.push(r.p[r.n-1]);return{r,l}}),V={};for(const f of F)V[f.r.id]={d:0,y:0,a:0,u:0};
 for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){const x=(fx0+i)*FC,z=(fz0+j)*FC;for(const f of F){let d=1e12,m=0;const l=f.l;for(let q=0;q<l.length;q++){const dx=x-l[q][0],dz=z-l[q][2],e=dx*dx+dz*dz;if(e<d){d=e;m=q}}const v=V[f.r.id],p=l[m],a=l[Math.max(0,m-1)],b=l[Math.min(l.length-1,m+1)];v.d=Math.sqrt(d);v.a=v.d-p[3];v.y=p[1];v.u=(b[0]-a[0])*(z-p[2])-(b[2]-a[2])*(x-p[0])>0?1:-1;v.t=m/(l.length-1)}B[k]=reg.base(x,z,V);/* low hills and hollows for the side roads: [x, z, radius along x, along z, height] */if(reg.humps)for(const h of reg.humps){const e=((x-h[0])/h[2])**2+((z-h[1])/h[3])**2;if(e<9)B[k]+=h[4]*Math.exp(-e)}}}
 const cub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
 const base=G.base=(x,z)=>{const u=clamp(x/FC-fx0,0,nx-.001),v=clamp(z/FC-fz0,0,nz-.001),i=u|0,j=v|0,s=u-i,t=v-j,g=(a,b)=>B[clamp(b,0,nz)*W+clamp(a,0,nx)];return cub(...[-1,0,1,2].map(q=>cub(g(i-1,j+q),g(i,j+q),g(i+1,j+q),g(i+2,j+q),s)),t)};
 const lin=(x,z)=>{const u=clamp(x/FC-fx0,0,nx-.001),v=clamp(z/FC-fz0,0,nz-.001),i=u|0,j=v|0,s=u-i,t=v-j,k=j*W+i;return mix(mix(B[k],B[k+1],s),mix(B[k+W],B[k+W+1],s),t)};
 /* ---- roads: plan, then heights ---- */
 const X=[],Y=[],Z=[],HH=[],rid=[],kL=[],kR=[],BR=[],secOf=[];G.sections=[];
 for(const r of ROADS){/* an end that starts on another road snaps to its centre line */
  for(const e of[0,1]){const id=e?r.to:r.from;if(!id)continue;const q=ROADS.find(o=>o.id===id),pt=r.p[e?r.p.length-1:0];let b=1e12,bi=q.i0;for(let i=q.i0;i<=q.i1;i++){const d=(X[i]-pt[0])**2+(Z[i]-pt[1])**2;if(d<b){b=d;bi=i}}pt[0]=X[bi];pt[1]=Z[bi];(r.jn||(r.jn=[]))[e]={road:q,i:bi}}
  const c=curve(r.p,DS),n=c.n;r.i0=X.length;r.i1=r.i0+n-1;r.s0=r.i0*DS;r.s1=r.i1*DS;r.len=(n-1)*DS;const yy=[],sg=[],br=[];let g=0;
  for(let k=0;k<n;k++){const a=c.pos(k),v=c.at(k);X.push(v.x);Z.push(v.z);rid.push(r.i);while(g<r.p.length-2&&a>=c.cs[g+1])g++;sg.push(g);const A=r.p[g][2],D=r.p[g+1][2],t=(a-c.cs[g])/(c.cs[g+1]-c.cs[g]||1);yy.push(A!=null&&D!=null?mix(A,D,t):lin(v.x,v.z)+.5);br.push(G.riverAt(v.x,v.z).a<3.5?1:0)}
  /* round off the bends a little so they ride well */
  for(let q=0;q<4;q++){const bx=X.slice(r.i0),bz=Z.slice(r.i0);for(let k=2;k<n-2;k++){const w=sst(1,6,Math.min(k,n-1-k));X[r.i0+k]=mix(bx[k],(bx[k-2]+bx[k-1]+bx[k]+bx[k+1]+bx[k+2])/5,w);Z[r.i0+k]=mix(bz[k],(bz[k-2]+bz[k-1]+bz[k]+bz[k+1]+bz[k+2])/5,w)}}
  /* bridges: a level deck from bank to bank, high enough above the water; the land's dip under them is ignored */
  const sp=[],gm=(r.grade||.125)*DS;for(let k=0;k<n;k++)if(br[k]){let e=k;while(e<n-1&&(br[e+1]||br[e+2]||br[e+3]))e++;const a=Math.max(1,k-3),b=Math.min(n-2,e+3),m=(k+e)>>1;sp.push([a,b,G.riverAt(X[r.i0+m],Z[r.i0+m]).y+(r.clear??5)]);const A=Math.max(0,a-4),D=Math.min(n-1,b+4),p=yy[A],q=yy[D];for(let i=A;i<=D;i++)yy[i]=mix(p,q,(i-A)/(D-A));k=e+3}
  const blur=(R,p)=>{for(;p--;){const b=yy.slice(),ps=[0];for(let k=0;k<n;k++)ps.push(ps[k]+b[k]);for(let k=0;k<n;k++){const R2=Math.min(R,k,n-1-k);yy[k]=(ps[k+R2+1]-ps[k-R2])/(2*R2+1)}}};
  const fix=(r.jn||[]).map((j,e)=>j&&[e?n-1:0,e?n-1:0,Y[j.i]]).filter(Boolean);
  /* a road that splits off uphill or downhill runs level with the main road until the two are well apart */
  if(r.go)for(const e of[0,1]){const j=r.jn[e],o=j.road;for(let k=0;k<26;k++){const q=e?n-1-k:k,x=X[r.i0+q],z=Z[r.i0+q];let b=1e12,bi=j.i;for(let w=Math.max(o.i0,j.i-40);w<=Math.min(o.i1,j.i+40);w++){const d=(X[w]-x)**2+(Z[w]-z)**2;if(d<b){b=d;bi=w}}if(b>17*17)break;fix.push([q,q,Y[bi]])}}
  /* keep the climb gentle, and pass through the fixed heights (junctions, bridge decks) */
  const cone=()=>{for(let k=1;k<n;k++)yy[k]=clamp(yy[k],yy[k-1]-gm,yy[k-1]+gm);for(let k=n-2;k>=0;k--)yy[k]=clamp(yy[k],yy[k+1]-gm,yy[k+1]+gm);for(const[a,b,y]of fix)for(let k=0;k<n;k++){const d=k<a?a-k:k>b?k-b:0;yy[k]=clamp(yy[k],y-gm*1.02*d,y+gm*1.02*d)}};
  blur(r.flat||12,3);cone();for(const[a,b,m]of sp){let y=0;for(let k=a;k<=b;k++)y+=yy[k];fix.push([a,b,Math.max(m,y/(b-a+1))])}
  for(let q=0;q<5;q++){cone();blur(4,1)}cone();
  for(let k=0;k<n;k++){Y.push(yy[k]);BR.push(0)}r.br=sp.map(([a,b],bi)=>{for(let k=a;k<=b;k++)BR[r.i0+k]=1;return{a:r.i0+a,b:r.i0+b,type:(Array.isArray(r.bridge)?r.bridge[bi]:r.bridge)||'girder',road:r}});
  for(let k=0;k<n;k++){const a=r.i0+Math.max(0,k-1),b=r.i0+Math.min(n-1,k+1);HH.push(Math.atan2(X[b]-X[a],-(Z[b]-Z[a])))}
  /* named places */
  r.p.slice(0,-1).forEach((v,gi)=>{const k=sg.indexOf(gi);if(k<0)return;const l=sg.lastIndexOf(gi),o={L:'',R:'',name:v[3]||'',road:r,s0:r.s0+k*DS,l:(l-k+1)*DS};G.sections.push(o);for(let z=k;z<=l;z++)secOf[r.i0+z]=o});r.sg=sg}
 const N=X.length,P=G.path={x:Float32Array.from(X),y:Float32Array.from(Y),z:Float32Array.from(Z),h:Float32Array.from(HH),rid,N,DS,br:BR,kL,kR};
 /* a road that joins another shares its surface where they overlap */
 G.junctions=[];for(const r of ROADS)(r.jn||[]).forEach((j,e)=>{if(!j)return;const o=j.road,E=e?r.i1:r.i0,st=e?-1:1;let k=0;for(let i=E;i>=r.i0&&i<=r.i1&&k<30;i+=st,k++){let b=1e12,bi=0;for(let q=Math.max(o.i0,j.i-34);q<=Math.min(o.i1,j.i+34);q++){const d=(P.x[i]-P.x[q])**2+(P.z[i]-P.z[q])**2;if(d<b){b=d;bi=q}}P.y[i]=mix(P.y[bi],P.y[i],sst(5,17,Math.sqrt(b)))}
  const v=clamp(E+st*8,r.i0,r.i1),u=(P.x[v]-P.x[j.i])*Math.cos(P.h[j.i])+(P.z[v]-P.z[j.i])*Math.sin(P.h[j.i]);G.junctions.push({r,e,o,i:j.i,E,st,side:Math.sign(u)||1,x:P.x[j.i],y:P.y[j.i],z:P.z[j.i]})});
 /* does a side road climb or drop, seen from the end where you turn in? */
 for(const j of G.junctions){if(!j.r.go)continue;const n=j.r.i1-j.r.i0,f=q=>P.y[clamp(j.E+j.st*Math.round(q*n),j.r.i0,j.r.i1)]-P.y[j.E],a=f(.22),b=f(.38);j.go=a>2&&b>2?'up':a<-2&&b<-2?'down':j.r.go}
 G.goFrom=(r,dir)=>{const j=G.junctions.find(j=>j.r===r&&j.e===(dir>0?0:1));return j?j.go:r.go};
 /* the natural land is nudged so that it meets the roads */
 {const dl=new Float32Array(BN),dw=new Float32Array(BN),R=6;for(let i=0;i<N;i+=5){if(BR[i])continue;const u=P.x[i]/FC-fx0,v=P.z[i]/FC-fz0,a=Math.round(u),b=Math.round(v),d=P.y[i]-lin(P.x[i],P.z[i]);for(let q=-R;q<=R;q++)for(let w=-R;w<=R;w++){const I=a+w,J=b+q;if(I<0||J<0||I>nx||J>nz)continue;const e=((I-u)**2+(J-v)**2)*FC*FC,k=Math.exp(-e/3600);dl[J*W+I]+=k*d;dw[J*W+I]+=k}}for(let k=0;k<BN;k++)B[k]+=dl[k]/(dw[k]+.35)}
 G.minY=1e9;for(let i=0;i<N;i++)G.minY=Math.min(G.minY,P.y[i]);

 G.at=s=>{const f=clamp(s/DS,0,N-1.001);let i=f|0,t=f-i;if(rid[i]!==rid[i+1])t=0;const k=t?i+1:i;return{x:mix(P.x[i],P.x[k],t),y:mix(P.y[i],P.y[k],t),z:mix(P.z[i],P.z[k],t),h:P.h[i]+wrap(P.h[k]-P.h[i])*t,i}};
 G.road=id=>ROADS.find(r=>r.id===id);G.sec=n=>G.sections.find(q=>q.name===n);
 const idx=G.idx=s=>clamp(Math.round(s/DS),0,N-1);
 /* spatial hash of road samples */
 const hash=new Map();for(let i=0;i<N;i++){const k=rk(Math.floor(P.x[i]/HC),Math.floor(P.z[i]/HC));(hash.get(k)||hash.set(k,[]).get(k)).push(i)}
 const near=G.nearList=(x,z,r)=>{const o=[],a=Math.floor(x/HC),b=Math.floor(z/HC),c=Math.ceil(r/HC);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const l=hash.get(rk(a+i,b+j));if(l)for(const v of l)o.push(v)}return o};
 const nr={d:0,u:0,s:0,y:0,i:0};
 G.nearest=(x,z,list)=>{let b=1e12,bi=-1;if(list){for(const i of list){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}}else{const A=Math.floor(x/HC),C=Math.floor(z/HC);for(let R=1;R<=4&&bi<0;R+=3)for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const l=hash.get(rk(A+a,C+c));if(l)for(const i of l){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}}
   if(bi<0)for(let i=0;i<N;i+=8){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}}
  const h=P.h[bi],fx=Math.sin(h),fz=-Math.cos(h),dx=x-P.x[bi],dz=z-P.z[bi],al=clamp(dx*fx+dz*fz,-DS,DS);let j=clamp(bi+(al>0?1:-1),0,N-1);if(rid[j]!==rid[bi])j=bi;
  nr.u=dx*Math.cos(h)+dz*Math.sin(h);nr.d=Math.abs(nr.u);const q=Math.sqrt(b);if(q>nr.d+DS*1.6)nr.d=q;nr.s=bi*DS+(j===bi?0:al);nr.y=mix(P.y[bi],P.y[j],Math.abs(al)/DS);nr.i=bi;return nr};
 /* riding distance to the camp from anywhere, over the shortest roads */
 {const pts=ROADS.map(()=>[]),links=[];for(const j of G.junctions){const a={i:j.E,d:1e9},b={i:j.i,d:1e9};pts[j.r.i].push(a);pts[j.o.i].push(b);links.push([a,b])}const e=G.junctions.find(j=>j.r.exit);if(e){const c={i:e.i,d:0};pts[e.o.i].push(c)}for(let q=0;q<40;q++){for(const l of pts)for(const a of l)for(const b of l)a.d=Math.min(a.d,b.d+Math.abs(a.i-b.i)*DS);for(const[a,b]of links)a.d=b.d=Math.min(a.d,b.d)}G.toCamp=(r,s)=>{let m=1e9;for(const p of pts[r.i])m=Math.min(m,p.d+Math.abs(s-p.i*DS));return m}}
 /* ---- what stands on each side: looked up from the land itself ---- */
 const vil=G.villages=(reg.villages||[]).map(v=>{const r=G.road(v.road),s=r.s0+(v.t!==undefined?v.t*r.len:v.s),q=G.at(s);return{...v,r,s,x:q.x,z:q.z,y:q.y,h:q.h,half:(v.len||90)/2}});
 for(let i=0;i<N;i++){const h=P.h[i],cx=Math.cos(h),cz=Math.sin(h),r=ROADS[rid[i]];for(const sd of[-1,1]){let k='meadow';const f=u=>lin(P.x[i]+cx*u*sd,P.z[i]+cz*u*sd)-P.y[i],a=f(16)*.6+f(34)*.4,g=reg.steep||1;
   if(BR[i])k='drop';else if(a>7.5*g)k='up';else if(a<-7*g)k='drop';else k=reg.zone?reg.zone(P.x[i]+cx*sd*22,P.z[i]+cz*sd*22,P.y[i],r):'meadow';
   const w=G.riverAt(P.x[i]+cx*sd*15,P.z[i]+cz*sd*15).a;if(!BR[i]&&w<4&&k!=='up')k=P.y[i]-rq.y>7?'drop':'river';
   (sd<0?kL:kR)[i]=k}}
 const over=(r,a,b,L,R)=>{for(let i=Math.max(r.i0,idx(a));i<=Math.min(r.i1,idx(b));i++){if(BR[i])continue;if(L)kL[i]=L;if(R)kR[i]=R}};G.over=over;
 for(const v of vil)over(v.r,v.s-v.half,v.s+v.half,v.sides==='R'?null:'village',v.sides==='L'?null:'village');
 /* waterfalls that cross the road: rock on one side, the drop on the other */
 G.falls=(reg.falls||[]).map(f=>{const r=G.road(f.road),s=r.s0+Math.round(f.t*r.len/2)*2,q=G.at(s),sd=f.side||(lin(q.x+Math.cos(q.h)*30,q.z+Math.sin(q.h)*30)>lin(q.x-Math.cos(q.h)*30,q.z-Math.sin(q.h)*30)?1:-1);over(r,s-30,s+30,sd<0?'up':'drop',sd<0?'drop':'up');return{name:f.name,s,side:sd,x:q.x,y:q.y,z:q.z,h:q.h,H:f.H||21,r}});
 /* no walls or drops where a road branches off */
 for(const j of G.junctions){for(let i=j.i-9;i<=j.i+9;i++)if(i>=j.o.i0&&i<=j.o.i1&&!BR[i])(j.side<0?kL:kR)[i]='meadow';if(j.r.go)for(let k=0;k<28;k++){const i=j.E+j.st*k;let b=1e12,bi=j.i;for(let q=Math.max(j.o.i0,j.i-30);q<=Math.min(j.o.i1,j.i+30);q++){const d=(P.x[i]-P.x[q])**2+(P.z[i]-P.z[q])**2;if(d<b){b=d;bi=q}}if(b>21*21)break;if(!BR[bi])(j.side<0?kL:kR)[bi]='meadow';kL[i]=kR[i]='meadow'}for(let k=0;k<10;k++){const i=j.E+j.st*k;if(i>=j.r.i0&&i<=j.r.i1&&!BR[i])kL[i]=kR[i]='meadow'}}
 for(const r of ROADS)for(const e of[0,1])if(!(r.jn&&r.jn[e]))for(let k=0;k<8;k++){const i=e?r.i1-k:r.i0+k;if(!BR[i])kL[i]=kR[i]='meadow'}
 /* very short changes only make a mess */
 for(const A of[kL,kR])for(const r of ROADS)for(let i=r.i0+1;i<r.i1;){let e=i;while(e<r.i1&&A[e+1]===A[i])e++;if(e-i<4&&i>r.i0+1&&e<r.i1-1&&!BR[i]&&A[i]!=='meadow')for(let k=i;k<=e;k++)A[k]=A[i-1];i=e+1}
 const so={L:'',R:'',name:'',road:null,s0:0,l:0};G.secAt=s=>{const i=idx(s),q=secOf[i]||so;so.L=kL[i];so.R=kR[i];so.name=q.name;so.road=ROADS[rid[i]];so.s0=q.s0;so.l=q.l;so.k=q;return so};
 const W4=[[],[],[],[]];for(let i=0;i<N;i++){const l=PROF[kL[i]],r=PROF[kR[i]];W4[0].push(l[0]);W4[1].push(l[1]);W4[2].push(r[0]);W4[3].push(r[1])}
 const raw=W4.map(A=>{for(let p=0;p<2;p++){const b=A.slice();for(const r of ROADS)for(let k=r.i0;k<=r.i1;k++){let t=0,w=0;for(let o=-6;o<=6;o++){const j=clamp(k+o,r.i0,r.i1);t+=b[j];w++}A[k]=t/w}}return Float32Array.from(A)});
 /* ---- the road ahead, in the direction of travel, straight on through junctions ---- */
 const tk={};G.track=(r,s,x,z,wide)=>{const c=clamp(Math.round(s/DS),r.i0,r.i1),a=Math.max(r.i0,c-(wide||18)),e=Math.min(r.i1,c+(wide||18));let b=1e12,bi=c;for(let i=a;i<=e;i++){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}const h=P.h[bi],dx=x-P.x[bi],dz=z-P.z[bi],al=dx*Math.sin(h)-dz*Math.cos(h);tk.u=dx*Math.cos(h)+dz*Math.sin(h);tk.s=clamp(bi*DS+clamp(al,-DS,DS),r.s0,r.s1);tk.y=G.at(tk.s).y;tk.end=(bi===r.i1&&al>0)||(bi===r.i0&&al<0);tk.d=tk.end?Math.sqrt(b):Math.abs(tk.u);tk.al=al;tk.i=bi;return tk};
 G.ahead=(r,s,d,dir=1)=>{let g=0;s+=d*dir;while(g++<4&&(s>r.s1||s<r.s0)){const e=s>r.s1?1:0,over=e?s-r.s1:r.s0-s,j=r.jn&&r.jn[e];if(!j){s=e?r.s1:r.s0;break}/* onto the road it joins, whichever way turns less */const h=P.h[e?r.i1:r.i0]+(e?0:Math.PI),o=P.h[j.i];dir=Math.cos(o-h)>0?1:-1;r=j.road;s=j.i*DS+over*dir}const q=G.at(s);if(dir<0)q.h=wrap(q.h+Math.PI);q.road=r;q.s=s;q.dir=dir;return q};
 /* ---- broken and paved ---- */
 const rough=(reg.rough||[]).map(([id,t])=>{const r=G.road(id);return r.s0+t*r.len});
 G.broken=s=>{let b=0;for(const f of G.falls)if(f.r.s0<=s&&f.r.s1>=s)b=Math.max(b,sst(15,6,Math.abs(s-f.s)));for(const r of rough)b=Math.max(b,.85*sst(13,5,Math.abs(s-r)));return b};
 G.paved=s=>{const i=idx(s),r=ROADS[rid[i]];if(!r.tar)return BR[i]?.0:0;return 1-sst(0,.35,G.broken(s))};
 G.inFord=s=>{for(const f of G.falls)if(Math.abs(s-f.s)<4&&s>=f.r.s0&&s<=f.r.s1)return f;return null};
 G.onBridge=s=>!!BR[idx(s)];
 G.solid=[];/* round places kept clear: [x,z,radius] */{const e=ROADS.find(r=>r.exit);if(e){const i=e.i0;G.campAt=[P.x[i],P.y[i],P.z[i]];G.solid.push([P.x[i],P.z[i],24])}}for(const q of reg.clear||[])G.solid.push(q);
 G.free=(x,z)=>{if(G.riverAt(x,z).a<2.5)return false;for(const q of G.solid)if((x-q[0])**2+(z-q[1])**2<q[2]*q[2])return false;for(const f of G.falls){const dx=x-f.x,dz=z-f.z;if(dx*dx+dz*dz>2500)continue;const a=dx*Math.sin(f.h)-dz*Math.cos(f.h),u=(dx*Math.cos(f.h)+dz*Math.sin(f.h))*f.side;if(Math.abs(a)<6.5&&u>-40&&u<20)return false}return true};
 /* level ground for big things: [x, z, radius, height]. A height of 'road' is worked out from the road around it */
 G.pads=(reg.pads||[]).map(([x,z,r,y])=>{if(y==='road'){let a=0,n=0;for(let i=0;i<N;i+=3){const d=Math.hypot(P.x[i]-x,P.z[i]-z);if(d<r+42){a+=P.y[i];n++}}y=n?a/n-.35:base(x,z)}else if(y==null)y=base(x,z);G.solid.push([x,z,r]);return[x,z,r,y]});
 G.isDry=(x,z)=>!!reg.dry&&z+noise(x*.01,z*.01)*40<(reg.dry[0]+reg.dry[1])/2;
 G.blocked=()=>false;G.jumps=[];
 /* ---- height of the land ---- */
 const prof=(a,b,e)=>{if(e<=0)return 0;const m=e<1.6?0:e-1.6;return a>=0?Math.min(m,11)*a+clamp(m-11,0,45)*b:Math.max(-150,Math.min(m,24)*a+clamp(m-24,0,1e9)*b)};
 const terr=(h,x,z,k)=>{const st=4.6,o=noise(x*.018,z*.018)*2.6,q=(h+o)/st,f=Math.floor(q),t=q-f;return mix(h,(f+sst(.5,.93,t))*st-o,k)};
 const water=(h,x,z,D)=>{const e=sst(5,8,D);for(const f of G.falls){const dx=x-f.x,dz=z-f.z;if(dx*dx+dz*dz>8100||e<=0)continue;const a=dx*Math.sin(f.h)-dz*Math.cos(f.h),u=(dx*Math.cos(f.h)+dz*Math.sin(f.h))*f.side,A=Math.abs(a);
   if(u>4&&A<32&&u<82){const w=sst(32,13,A)*sst(82,48,u)*sst(5,7,u),top=f.H*(1-.28*sst(4,24,A)),t=f.y-.35+top*sst(10.4,12.8,u)+Math.max(0,u-13)*.32+noise(x*.09,z*.09)*1.1*sst(9,12,u);h=mix(h,Math.max(t,u>13?h*.35+t*.65:t),w);h-=1.7*Math.exp(-((a/2.7)**2))*sst(12,13.5,u)*sst(60,30,u)}
   else if(u<-5&&u>-40&&A<9)h-=1.5*Math.exp(-((a/3.2)**2))*sst(-5.5,-9,u)}
  const r=G.riverAt(x,z),a=r.a;if(a<44&&(e>0)){let w;if(a<0)w=r.y-1.1-Math.min(2.6,-a*.35);else{const k=r.r&&r.r.cliff||1.7;w=Math.max(Math.min(h,r.y-1.1+a*k),r.y-1.1+Math.min(a*.6,2.6))}h=mix(h,w,e)}return h};
 const cal={D:0,steep:0};
 const calc=(x,z,list)=>{const n=list.length?G.nearest(x,z,list):null,D=n?n.d:1e3;let bs=base(x,z);const hi=bs-G.minY;bs+=(noise(x*.021,z*.021)*2.6+noise(x*.06+9,z*.06)*.9)*(reg.rough1??1);
  for(const q of G.pads){const e=Math.hypot(x-q[0],z-q[1]);if(e<q[2]+16){const v=mix(bs,q[3],sst(q[2]+16,q[2],e));if(D>9){cal.D=D;cal.steep=0;return mix(v,n&&D<14?n.y:v,sst(14,9,D))}bs=v}}
  if(D>92||!n){cal.D=D;cal.steep=0;return water(bs,x,z,D)}
  const ny=n.y,i0=n.i,on=BR[i0];let w=0,h=0,steep=0,hy=0;
  for(const i of list){if(i&1||BR[i])continue;const dx=x-P.x[i],dz=z-P.z[i],d2=dx*dx+dz*dz+1;if(d2>6400)continue;const wi=1/(d2*d2*d2),d=Math.sqrt(d2),hh=P.h[i],r=dx*Math.cos(hh)+dz*Math.sin(hh)>0,a=r?raw[2][i]:raw[0][i],b=r?raw[3][i]:raw[1][i];w+=wi;h+=wi*(P.y[i]+prof(a,b,d-5.2));hy+=wi*P.y[i];steep+=wi*Math.abs(a)}
  if(!w){cal.D=D;cal.steep=0;return water(bs,x,z,99)}h/=w;steep/=w;hy/=w;const out=sst(5,22,D);h+=out*(noise(x*.021,z*.021)*2.6+noise(x*.06+9,z*.06)*1.1);
  /* chunky blocks pushed out of steep walls */
  if(D>6&&steep>.5){const c=7.5,qx=x/c+noise(x*.03,z*.03)*.6,qz=z/c+noise(z*.03,x*.03)*.6,i=Math.floor(qx),j=Math.floor(qz),fx=sst(.7,1,qx-i),fz=sst(.7,1,qz-j),R=(a,b)=>noise(a*3.17,b*2.71);h+=sst(6,12,D)*sst(.5,1.1,steep)*4.6*mix(mix(R(i,j),R(i+1,j),fx),mix(R(i,j+1),R(i+1,j+1),fx),fz)}
  h=mix(h,bs,mix(sst(9,40,D),sst(20,72,D),sst(.2,1,steep)));
  if(D>5.5)h=terr(h,x,z,sst(5.5,11,D)*sst(.35,.9,steep)*.92);
  if(on&&D<7){/* under a bridge the land keeps its own shape */const v=water(bs,x,z,99);cal.D=Math.max(D,9);cal.steep=.5;return Math.min(v,ny-1.2)}
  if(D>5)h=water(h,x,z,D);cal.D=D;cal.steep=steep;return mix(mix(ny,hy,sst(3.6,5.4,D))-.4,h,sst(4.7,7.8,D))};
 /* ---- tiles of land near the roads, every 3 m ---- */
 const tiles=new Map(),tk2=(a,b)=>(a+4096)*8192+b+4096,VW=TN+3;
 const need=[];{const seen=new Set();for(let i=0;i<N;i+=4)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const A=Math.floor((P.x[i]+a*56)/TS),C=Math.floor((P.z[i]+b*56)/TS),k=tk2(A,C);if(!seen.has(k)){seen.add(k);need.push([A,C,k])}}
  /* and by special places the region asks for */for(const q of reg.fine||[]){const A=Math.floor(q[0]/TS),C=Math.floor(q[1]/TS),R=q[2]||1;for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const k=tk2(A+a,C+c);if(!seen.has(k)){seen.add(k);need.push([A+a,C+c,k])}}}}
 const tile=(A,C,k)=>{const h=new Float32Array(VW*VW),d=new Float32Array(VW*VW),l=near((A+.5)*TS,(C+.5)*TS,118);for(let j=0,c=0;j<VW;j++)for(let i=0;i<VW;i++,c++){h[c]=calc(A*TS+(i-1)*CE,C*TS+(j-1)*CE,l);d[c]=cal.D}const t={A,C,h,d};tiles.set(k,t);return t};
 /* far land */
 const FH=new Float32Array(BN),FD=new Float32Array(BN);let FR=0;const farRow=j=>{for(let i=0;i<=nx;i++){const x=(fx0+i)*FC,z=(fz0+j)*FC,l=near(x,z,96),k=j*W+i;FH[k]=calc(x,z,l);FD[k]=l.length?cal.D:999}};
 G.H=(x,z)=>{const A=Math.floor(x/TS),C=Math.floor(z/TS),t=tiles.get(tk2(A,C));if(t){const u=(x-A*TS)/CE+1,v=(z-C*TS)/CE+1,i=u|0,j=v|0,s=u-i,q=v-j,k=j*VW+i,h=t.h;/* the same two triangles that are drawn */return s+q<1?h[k]+(h[k+1]-h[k])*s+(h[k+VW]-h[k])*q:h[k+VW+1]+(h[k+VW]-h[k+VW+1])*(1-s)+(h[k+1]-h[k+VW+1])*(1-q)}
  const u=clamp(x/FC-fx0,0,nx-.001),v=clamp(z/FC-fz0,0,nz-.001),i=u|0,j=v|0,s=u-i,q=v-j,k=j*W+i;return mix(mix(FH[k],FH[k+1],s),mix(FH[k+W],FH[k+W+1],s),q)-(FD[k]<999?0:0)};
 G.fine=(x,z)=>tiles.has(tk2(Math.floor(x/TS),Math.floor(z/TS)));
 G.calcH=(x,z)=>calc(x,z,near(x,z,96));
 G._t={need,tile,tiles,farRow,FH,FD,W,nx,nz,fx0,fz0,VW,tk2};
};

/* ---------- meshes ---------- */
const mesh=(p,nr,t,ix,mat)=>{const g=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(a instanceof Float32Array?a:Float32Array.from(a),n);g.setAttribute('position',A(p,3));g.setAttribute('normal',nr instanceof Int8Array?new THREE.BufferAttribute(nr,4,true):A(nr,3));if(t)g.setAttribute('aT',A(t,2));g.setIndex(ix.length&&!Array.isArray(ix)?new THREE.BufferAttribute(ix,1):ix);return new THREE.Mesh(g,mat)};G.gridMesh=mesh;
const gridN=(V,w,h)=>{const N=V.map(()=>[0,0,0]);const f=(a,b,c)=>{const A=V[a],B=V[b],C=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k][0]+=x;N[k][1]+=y;N[k][2]+=z}};
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;f(a,c,b);f(b,c,d)}
 return N.map(n=>{const l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]})};G.gridN=gridN;
/* work is cut into short slices so that a film can keep playing meanwhile */
let sliceT=0;const breathe=G.breathe=async(ms=12)=>{const t=performance.now();if(t-sliceT>ms){await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});sliceT=performance.now()}};

G.buildTerrain=async(scene,tick)=>{
 const T=G._t,P=G.path,N=P.N,VW=T.VW,n=TN,field=G.region.field;let q=0;const nN=T.need.length,tot=nN*1.4+T.nz*3;
 for(const[A,C,k]of T.need){T.tile(A,C,k);if((++q&3)===0){tick(q/tot);await breathe()}}
 for(let j=0;j<=T.nz;j++){T.farRow(j);if((j&3)===0){tick((nN+j*2)/tot);await breathe()}}
 G.land=[];const blocks=new Map();
 for(const t of T.tiles.values()){const k=T.tk2(Math.floor(t.A/2),Math.floor(t.C/2));(blocks.get(k)||blocks.set(k,[]).get(k)).push(t);
  /* normals from the height grid */const nr=t.n=new Int8Array(VW*VW*4),h=t.h;for(let j=0,c=0;j<VW;j++)for(let i=0;i<VW;i++,c++){const a=h[c-(i>0?1:0)],b=h[c+(i<VW-1?1:0)],d=h[c-(j>0?VW:0)],e=h[c+(j<VW-1?VW:0)],x=(a-b)/((i>0&&i<VW-1?2:1)*CE),z=(d-e)/((j>0&&j<VW-1?2:1)*CE),l=127/Math.hypot(x,1,z);nr[c*4]=x*l;nr[c*4+1]=l;nr[c*4+2]=z*l}}
 const level=(bl,st)=>{const m=n/st+1,vc=bl.length*(m*m+m*4),p=new Float32Array(vc*3),nr=new Int8Array(vc*4),tt=new Float32Array(vc*2),ix=[];let o=0;for(const t of bl){const b0=o,id=(i,j)=>(1+j*st)*VW+1+i*st,x0=t.A*TS,z0=t.C*TS;for(let j=0;j<m;j++)for(let i=0;i<m;i++,o++){const k=id(i,j),D=t.d[k],lo=st>1?sst(26,9,D)*(st>2?2.2:.9):0,x=x0+i*st*CE,z=z0+j*st*CE;p[o*3]=x;p[o*3+1]=t.h[k]-lo;p[o*3+2]=z;for(let e=0;e<3;e++)nr[o*4+e]=t.n[k*4+e];tt[o*2]=D;tt[o*2+1]=field?field(x,z,t.h[k],D):0}
   for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const A=b0+j*m+i,B=A+1,E=A+m,F=E+1;ix.push(A,E,B,B,E,F)}
   {const nb=(a,c)=>T.tiles.has(T.tk2(t.A+a,t.C+c));let dep=0;const put=(i,j)=>{const a=b0+j*m+i;for(let e=0;e<3;e++)p[o*3+e]=p[a*3+e];p[o*3+1]-=dep;for(let e=0;e<4;e++)nr[o*4+e]=nr[a*4+e];tt[o*2]=tt[a*2];tt[o*2+1]=tt[a*2+1];return o++},edge=(f,fl)=>{let a=f(0),pa=b0+a[1]*m+a[0],sa=put(...a);for(let q=1;q<m;q++){const b=f(q),pb=b0+b[1]*m+b[0],sb=put(...b);fl?ix.push(pa,pb,sa,pb,sb,sa):ix.push(pa,sa,pb,pb,sa,sb);pa=pb;sa=sb}};for(const[a,c,f,fl]of[[0,-1,i=>[i,0],true],[0,1,i=>[i,m-1],false],[-1,0,j=>[0,j],false],[1,0,j=>[m-1,j],true]]){const h=nb(a,c);if(h&&st===1)continue;dep=h?st*1.6:16;edge(f,fl)}}}
  return mesh(p.subarray(0,o*3),nr.subarray(0,o*4),tt.subarray(0,o*2),vc<65536?new Uint16Array(ix):new Uint32Array(ix),G.ground)};
 q=0;for(const bl of blocks.values()){const ms=[1,2,4].map(s=>{const m=level(bl,s);m.receiveShadow=true;m.visible=false;scene.add(m);return m});ms[0].castShadow=true;ms[0].geometry.computeBoundingSphere();const c=ms[0].geometry.boundingSphere.center;G.land.push({m:ms,x:c.x,z:c.z,k:120});if((++q&1)===0){tick((nN+T.nz*2+q/blocks.size*(nN*.3))/tot);await breathe()}}
 {/* the wide land beyond, every 20 m, with a hole where the fine tiles are */
  const{FH,FD,W,nx,nz,fx0,fz0}=T,BS=24;G.farV=[];for(let j=0;j<=nz;j+=1)for(let i=0;i<=nx;i++){const k=j*W+i;if(FD[k]>62&&(i+j)%1===0)G.farV.push([(fx0+i)*FC,FH[k],(fz0+j)*FC,FD[k]])}
  const has=(i,j)=>T.tiles.has(T.tk2(Math.floor(((fx0+i+.5)*FC)/TS),Math.floor(((fz0+j+.5)*FC)/TS)));
  for(let bj=0;bj<nz;bj+=BS)for(let bi=0;bi<nx;bi+=BS){const mp=new Map(),p=[],nr=[],t=[],ix=[],v=(i,j,dn)=>{const k=(j*W+i)*2+(dn?1:0);let q=mp.get(k);if(q===undefined){q=p.length/3;mp.set(k,q);const K=j*W+i,x=(fx0+i)*FC,z=(fz0+j)*FC,a=FH[K-(i?1:0)],b=FH[K+(i<nx?1:0)],d=FH[K-(j?W:0)],e=FH[K+(j<nz?W:0)],X=(a-b)/40,Z=(d-e)/40,l=1/Math.hypot(X,1,Z);p.push(x,FH[K]-(dn?9:.6),z);nr.push(X*l,l,Z*l);t.push(99,field?field(x,z,FH[K],99):0)}return q};
   for(let j=bj;j<Math.min(nz,bj+BS);j++)for(let i=bi;i<Math.min(nx,bi+BS);i++){if(has(i,j))continue;const A=v(i,j),B=v(i+1,j),E=v(i,j+1),F=v(i+1,j+1);ix.push(A,E,B,B,E,F);/* tuck the edge under the fine land */if(has(i-1,j))ix.push(A,v(i,j,1),E,E,v(i,j,1),v(i,j+1,1));if(has(i+1,j))ix.push(B,F,v(i+1,j,1),F,v(i+1,j+1,1),v(i+1,j,1));if(has(i,j-1))ix.push(A,B,v(i,j,1),B,v(i+1,j,1),v(i,j,1));if(has(i,j+1))ix.push(E,v(i,j+1,1),F,F,v(i,j+1,1),v(i+1,j+1,1))}if(ix.length)scene.add(mesh(p,nr,t,ix,G.ground))}await breathe()}
 /* road ribbon: aT.x carries the distance from the centre line, so the shader can paint tracks and verges */
 {const U=[-5.8,-4.6,-3.55,-2.2,-1.1,0,1.1,2.2,3.55,4.6,5.8],Yy=[-.8,-.16,-.02,.0,-.05,.05,-.05,.0,-.02,-.16,-.8],K=U.length,V=new Float32Array(N*K*3),TT=new Float32Array(N*K*2),SS=new Float32Array(N*K),NN=new Float32Array(N*K*3);
 const sink=new Map();for(const j of G.junctions)for(let k=0;k<16;k++){const i=j.E+j.st*k;if(i>=j.r.i0&&i<=j.r.i1)sink.set(i,j)}
 for(let i=0;i<N;i++){const J=sink.get(i),h=P.h[i],cx=Math.cos(h),sx=Math.sin(h),bk=G.broken(i*DS),pv=G.paved(i*DS),bd=P.br[i];for(let k=0;k<K;k++){const u=bd?clamp(U[k],-3.6,3.6):U[k],o=i*K+k,vx=P.x[i]+cx*u,vz=P.z[i]+sx*u;V[o*3]=vx;V[o*3+1]=P.y[i]+(bd?-.02:Yy[k])+(k&&k<K-1&&!bd?noise(i*.4,k*3)*.025+bk*(noise(i*.9,k*2.3)*.075-.03):0);V[o*3+2]=vz;TT[o*2]=Math.min(Math.abs(u),G.nearest(vx,vz).d);if(J){/* the side road dips under the road it joins, so the two surfaces never fight */let d=1e9;for(let q=Math.max(J.o.i0,J.i-22);q<=Math.min(J.o.i1,J.i+22);q++)d=Math.min(d,(P.x[q]-vx)**2+(P.z[q]-vz)**2);V[o*3+1]-=.3*sst(5.4,3.9,Math.sqrt(d))}TT[o*2+1]=bk-pv;SS[o]=i*DS}if((i&127)===0)await breathe()}
 for(let i=0;i<N;i++){const a=P.rid[i-1]===P.rid[i]?i-1:i,b=P.rid[i+1]===P.rid[i]?i+1:i;for(let k=0;k<K;k++){const l=k?k-1:k,r=k<K-1?k+1:k,A=(a*K+k)*3,B=(b*K+k)*3,L=(i*K+l)*3,R=(i*K+r)*3,ux=V[R]-V[L],uy=V[R+1]-V[L+1],uz=V[R+2]-V[L+2],vx=V[B]-V[A],vy=V[B+1]-V[A+1],vz=V[B+2]-V[A+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l2=(y<0?-1:1)/(Math.hypot(x,y,z)||1),o=(i*K+k)*3;NN[o]=x*l2;NN[o+1]=y*l2;NN[o+2]=z*l2}}
 for(const r of G.roads)for(let q0=r.i0;q0<r.i1;q0+=60){const e=Math.min(q0+60,r.i1),ix=[];for(let i=0;i<e-q0;i++)for(let k=0;k<K-1;k++){const a=i*K+k;ix.push(a,a+1,a+K,a+1,a+K+1,a+K)}
  const m=mesh(V.slice(q0*K*3,(e+1)*K*3),NN.slice(q0*K*3,(e+1)*K*3),TT.slice(q0*K*2,(e+1)*K*2),new Uint16Array(ix),G.roadMat);m.geometry.setAttribute('aS',new THREE.BufferAttribute(SS.slice(q0*K,(e+1)*K),1));m.receiveShadow=true;scene.add(m);
  const ro=[],co=[0,2,5,8,10],f=[];for(let i=0;i<e-q0;i+=4)ro.push(i);ro.push(e-q0);for(let a=0;a<ro.length-1;a++)for(let b=0;b<4;b++){const A=ro[a]*K+co[b],B=ro[a]*K+co[b+1],E=ro[a+1]*K+co[b],F=ro[a+1]*K+co[b+1];f.push(A,B,E,B,F,E)}const g2=new THREE.BufferGeometry();for(const k in m.geometry.attributes)g2.setAttribute(k,m.geometry.attributes[k]);g2.setIndex(f);const md=((q0+e)>>1);G.land.push({m:[m],g:[m.geometry,g2],x:P.x[md],z:P.z[md],k:120})}}
 G._t.FHk=1;tick(1);
};
}
