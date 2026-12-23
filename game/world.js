/* WORLD 1: the road (plan + climbs, drops, crests, jumps) and the mountain it is cut into */
const G=window.G={LAND:window.LAND};
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const noise=createNoise2D(rnd);
/* a side path for random numbers: extra decoration never changes where the old things stand */
G.fork=(sd,f)=>{const k=seed;seed=sd*7919;const r=f();seed=k;return r};
Object.assign(G,{clamp,mix,sst,rnd,noise});

/* THE ROAD NETWORK. Each road is a list of points [x, z, height, left side, right side, place name].
   Sides: up = rock wall, drop = abyss, meadow, wood, tea = tea garden, village, river = a wild river beside the road.
   All roads leave and enter a junction heading straight up the map, so they join smoothly. */
const PROF={up:[1.35,.3],drop:[-1.7,-1.05],meadow:[-.08,-.4],wood:[.2,.33],tea:[.34,.42],village:[-.02,-.25],river:[-.12,.12]};
const ROADS=G.roads=[
 {id:'A',name:'Tonglu road',next:['U1','D1'],p:[[0,0,0,'meadow','meadow','Tonglu top'],[0,-60,-1,'up','drop'],[34,-130,-7,'up','drop','First steep'],[50,-200,-17,'up','drop'],[10,-270,-22,'wood','meadow'],[-28,-335,-17,'wood','drop'],[-6,-395,-14,'meadow','meadow','Tonglu fork'],[0,-425,-15,'meadow','meadow'],[0,-450,-16]]},
 {id:'U1',name:'Ridge Pass',dir:'up',side:-1,next:['B'],p:[[0,-450,-16,'wood','meadow'],[0,-464,-16.3,'wood','meadow'],[-22,-495,-14,'up','drop'],[-70,-540,-4,'up','drop','The climb'],[-125,-592,9,'up','drop'],[-122,-660,22,'up','drop'],[-168,-722,33,'drop','drop','Ridge Pass'],[-186,-800,38,'drop','drop'],[-150,-880,29,'up','drop','Big descent'],[-90,-932,14,'wood','drop'],[-38,-988,-9,'wood','drop'],[-6,-1042,-18.6,'meadow','meadow'],[0,-1075,-19.5,'meadow','meadow'],[0,-1100,-20]]},
 {id:'D1',name:'Tea Valley',dir:'down',side:1,next:['B'],p:[[0,-450,-16,'meadow','wood'],[0,-464,-16.3,'meadow','wood'],[20,-490,-18,'drop','up'],[70,-504,-21.8,'drop','up','Four hairpins'],[128,-508,-26,'drop','up'],
  [146,-515,-27.6,'drop','up','Hairpin 1'],[151,-526,-28.6,'drop','up'],[144,-537,-29.6,'up','drop'],[126,-542,-31,'up','drop'],[84,-544,-34.4,'up','drop'],[64,-550,-36,'up','drop','Hairpin 2'],[58,-561,-37,'up','drop'],[64,-572,-38,'drop','up'],[82,-577,-39.4,'drop','up'],[126,-579,-43,'drop','up'],
  [146,-585,-44.6,'drop','up','Hairpin 3'],[152,-596,-45.6,'drop','up'],[145,-607,-46.6,'up','drop'],[127,-612,-48,'up','drop'],[88,-615,-51,'up','drop'],[68,-621,-52.6,'up','drop','Hairpin 4'],[62,-632,-53.6,'up','drop'],[70,-643,-54.6,'wood','meadow'],[92,-652,-56,'tea','river','Tea Valley'],
  [134,-672,-59,'tea','river','Wild river road'],[170,-728,-61.5,'tea','river'],[168,-800,-62,'village','river','Tea Valley village'],[124,-862,-60,'tea','river'],[108,-928,-50,'wood','wood','Rhododendron wood'],[58,-988,-32,'wood','wood'],[10,-1042,-21.2,'meadow','meadow'],[0,-1075,-20,'meadow','meadow'],[0,-1100,-20]]},
 {id:'B',name:'Chitrey road',next:['U2','D2'],p:[[0,-1100,-20,'meadow','meadow','Prayer flag pass'],[0,-1125,-20.5,'meadow','up'],[-36,-1190,-24,'drop','up'],[-48,-1262,-33,'drop','up','Steep wall'],[0,-1330,-40,'village','village','Phoolgaon'],[12,-1400,-36,'wood','meadow','Chitrey fork'],[0,-1455,-34,'meadow','meadow'],[0,-1480,-34]]},
 {id:'U2',name:'Kanchenjunga View',dir:'up',side:1,next:['C'],p:[[0,-1480,-34,'meadow','wood'],[0,-1494,-34,'meadow','wood'],[24,-1525,-31,'drop','up'],[80,-1562,-20,'drop','up','Stone stairs'],[148,-1594,-6,'drop','up'],[164,-1662,6,'drop','up'],[122,-1724,18,'drop','up'],[140,-1792,28,'drop','drop','Kanchenjunga View'],[172,-1862,30,'drop','drop'],[140,-1940,18,'drop','up','Cloud descent'],[85,-1992,2,'drop','up'],[42,-2048,-19,'drop','wood'],[6,-2102,-27.4,'meadow','meadow'],[0,-2135,-28,'meadow','meadow'],[0,-2160,-28]]},
 {id:'D2',name:'Pine Forest',dir:'down',side:-1,next:['C'],p:[[0,-1480,-34,'wood','meadow'],[0,-1494,-34.2,'wood','meadow'],[-20,-1520,-36,'up','drop'],[-72,-1534,-41,'up','drop','Twin hairpins'],[-128,-1539,-46,'up','drop'],[-146,-1546,-47.6,'up','drop','Hairpin 1'],[-151,-1557,-48.6,'up','drop'],[-144,-1568,-49.6,'drop','up'],[-126,-1573,-51,'drop','up'],
  [-84,-1576,-54.6,'drop','up'],[-64,-1582,-56.4,'drop','up','Hairpin 2'],[-58,-1593,-57.4,'drop','up'],[-65,-1604,-58.4,'up','drop'],[-84,-1610,-60,'up','meadow'],[-130,-1628,-64,'wood','river','River in the pines'],[-160,-1680,-69,'wood','river','Pine Forest'],[-136,-1745,-74,'wood','river'],[-160,-1808,-76,'village','river','Woodcutters hamlet'],
  [-154,-1884,-74,'wood','river'],[-110,-1950,-64,'wood','up','Way back up'],[-68,-2012,-50,'drop','up'],[-28,-2072,-34,'meadow','wood'],[-4,-2116,-28.8,'meadow','meadow'],[0,-2135,-28.4,'meadow','meadow'],[0,-2160,-28]]},
 {id:'C',name:'Tumling road',next:[],p:[[0,-2160,-28,'meadow','meadow'],[0,-2185,-28.6,'up','drop'],[40,-2252,-35,'up','drop','Last bend'],[28,-2332,-43,'wood','meadow'],[-10,-2392,-46,'village','village','Tumling'],[0,-2460,-45,'village','village'],[0,-2545,-45]]}];
const DS=2,X=[],Y=[],Z=[],HH=[],rid=[],secOf=[],la=[],lb=[],ra=[],rb=[];G.sections=[];
ROADS.forEach((r,ri)=>{r.i=ri;r.by={};const q=r.p,e=q.length-1,c=new THREE.CatmullRomCurve3(q.map(v=>new THREE.Vector3(v[0],0,v[1])),false,'centripetal');
 /* add a straight phantom before and after so tangents at junctions match */
 c.points.unshift(new THREE.Vector3(q[0][0],0,q[0][1]+25));c.points.push(new THREE.Vector3(q[e][0],0,q[e][1]-25));c.arcLengthDivisions=1600;
 const m=c.points.length-1,L=c.getLengths(1600),T=L[1600],arc=t=>{const f=t*1600,k=Math.min(1599,f|0);return L[k]+(L[k+1]-L[k])*(f-k)},cs=q.map((_,k)=>arc((k+1)/m)),a0=cs[0],len=cs[e]-a0,n=Math.round(len/DS)+1;
 r.i0=X.length;r.i1=r.i0+n-1;r.s0=r.i0*DS;r.s1=r.i1*DS;r.len=(n-1)*DS;
 const yy=[],sg=[],W=[[],[],[],[]];
 for(let k=0;k<n;k++){const a=a0+len*k/(n-1),v=c.getPointAt(a/T);X.push(v.x);Z.push(v.z);rid.push(ri);let g=0;while(g<e-1&&a>=cs[g+1])g++;yy.push(mix(q[g][2],q[g+1][2],(a-cs[g])/(cs[g+1]-cs[g])));sg.push(g);const l=PROF[q[g][3]],R=PROF[q[g][4]];W[0].push(l[0]);W[1].push(l[1]);W[2].push(R[0]);W[3].push(R[1])}
 const bl=(A,rr,p)=>{for(;p--;){const b=A.slice();for(let k=0;k<n;k++){let t=0,w=0;for(let o=-rr;o<=rr;o++){const j=clamp(k+o,0,n-1);t+=b[j];w++}A[k]=t/w}}return A};
 const ya=yy[0],yb=yy[n-1];bl(yy,9,3);const d0=ya-yy[0],d1=yb-yy[n-1];for(let k=0;k<n;k++){const w0=sst(26,0,k),w1=sst(26,0,n-1-k);yy[k]+=d0*w0+d1*w1+Math.sin(k*.21)*.1*(1-w0)*(1-w1)}
 for(let q=0;q<4;q++){const bx=X.slice(r.i0),bz=Z.slice(r.i0);for(let k=6;k<n-6;k++){const w=sst(5,14,Math.min(k,n-1-k));X[r.i0+k]=mix(bx[k],(bx[k-2]+bx[k-1]+bx[k]+bx[k+1]+bx[k+2])/5,w);Z[r.i0+k]=mix(bz[k],(bz[k-2]+bz[k-1]+bz[k]+bz[k+1]+bz[k+2])/5,w)}}
 Y.push(...yy);W.forEach(w=>bl(w,7,2));la.push(...W[0]);lb.push(...W[1]);ra.push(...W[2]);rb.push(...W[3]);
 q.slice(0,e).forEach((v,g)=>{const o={L:v[3],R:v[4],name:v[5],road:r,s0:0};G.sections.push(o);const k=sg.indexOf(g);if(k>=0){o.s0=r.s0+k*DS;const l=sg.lastIndexOf(g);o.l=(l-k+1)*DS;for(let z=k;z<=l;z++)secOf[r.i0+z]=o}});
 for(let k=0;k<n;k++){const a=r.i0+Math.max(0,k-1),b=r.i0+Math.min(n-1,k+1);HH.push(Math.atan2(X[b]-X[a],-(Z[b]-Z[a])))}});
/* where two branches still share the tarmac they must share the height too */
for(const[a,b]of[['U1','D1'],['U2','D2']]){const p=ROADS.find(r=>r.id===a),q=ROADS.find(r=>r.id===b),old=Y.slice();for(const[r,o]of[[p,q],[q,p]])for(let i=r.i0;i<=r.i1;i++){let m=1e9,k=0;for(let j=o.i0;j<=o.i1;j++){const d=Math.hypot(X[i]-X[j],Z[i]-Z[j]);if(d<m){m=d;k=j}}if(m<20)Y[i]=mix((old[i]+old[k])/2,old[i],sst(9.5,20,m))}}
ROADS.forEach(r=>{r.nx=r.next.map(id=>ROADS.find(q=>q.id===id))});
G.road=id=>ROADS.find(r=>r.id===id);G.sec=n=>G.sections.find(q=>q.name===n);
const N=X.length,P=G.path={x:Float32Array.from(X),y:Float32Array.from(Y),z:Float32Array.from(Z),h:Float32Array.from(HH),rid,N,DS},raw={la,lb,ra,rb};
/* two soft humps that make the bike light for a moment */
G.jumps=[G.sec('Big descent').s0+18,G.sec('Way back up').s0-30];
for(const c of G.jumps)for(let i=0;i<N;i++){const d=i*DS-c;if(d>-16&&d<=0)P.y[i]+=1.05*Math.pow((d+16)/16,1.8);else if(d>0&&d<7)P.y[i]+=1.05*(1-d/7)*(1-d/7)}

G.at=s=>{const f=clamp(s/DS,0,N-1.001);let i=f|0,t=f-i;if(rid[i]!==rid[i+1])t=0;const k=t?i+1:i;return{x:mix(P.x[i],P.x[k],t),y:mix(P.y[i],P.y[k],t),z:mix(P.z[i],P.z[k],t),h:mix(P.h[i],P.h[k],t),i}};
G.secAt=s=>secOf[clamp(Math.round(s/DS),0,N-1)];
/* the player's chosen way: which branch each fork uses */
G.pick={A:'U1',B:'U2'};
G.nextRoad=r=>r.nx.length>1?G.road(G.pick[r.id]):r.nx[0];
G.prevRoad=r=>{const rt=G.route(),i=rt.indexOf(r);return i>0?rt[i-1]:i===0?null:ROADS.find(q=>q.next.includes(r.id))};
G.ahead=(r,s,d)=>{s+=d;while(s>r.s1){const n=G.nextRoad(r);if(!n){s=r.s1;break}s=n.s0+(s-r.s1);r=n}return Object.assign(G.at(s),{road:r,s})};
G.route=()=>{const o=[];let r=ROADS[0];while(r){o.push(r);r=G.nextRoad(r)}return o};
/* follow one road only (so a neighbouring branch never grabs the bike) */
const tk={};G.track=(r,s,x,z)=>{const c=clamp(Math.round(s/DS),r.i0,r.i1),a=Math.max(r.i0,c-14),e=Math.min(r.i1,c+18);let b=1e12,bi=c;for(let i=a;i<=e;i++){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}
 const h=P.h[bi],dx=x-P.x[bi],dz=z-P.z[bi],al=dx*Math.sin(h)-dz*Math.cos(h);tk.u=dx*Math.cos(h)+dz*Math.sin(h);tk.d=Math.abs(tk.u);tk.s=clamp(bi*DS+clamp(al,-DS,DS),r.s0,r.s1);tk.y=G.at(tk.s).y;tk.end=bi===r.i1&&al>-.5;return tk};

/* spatial hash of road samples */
const HC=24,hash=new Map(),hk=(a,b)=>a*4096+b;
for(let i=0;i<N;i++){const k=hk(Math.floor(P.x[i]/HC),Math.floor(P.z[i]/HC));(hash.get(k)||hash.set(k,[]).get(k)).push(i)}
const near=(x,z,r)=>{const o=[],a=Math.floor(x/HC),b=Math.floor(z/HC),c=Math.ceil(r/HC);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const l=hash.get(hk(a+i,b+j));if(l)for(const v of l)o.push(v)}return o};
const all=[];for(let i=0;i<N;i+=8)all.push(i);
const nr={d:0,u:0,s:0,y:0,i:0};
G.nearest=(x,z,list)=>{let b=1e12,bi=0;for(const i of list||near(x,z,24)){const dx=x-P.x[i],dz=z-P.z[i],d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}
 if(b===1e12)return G.nearest(x,z,all);
 const h=P.h[bi],fx=Math.sin(h),fz=-Math.cos(h),dx=x-P.x[bi],dz=z-P.z[bi],al=clamp(dx*fx+dz*fz,-DS,DS);let j=clamp(bi+(al>0?1:-1),0,N-1);if(rid[j]!==rid[bi])j=bi;
 nr.u=dx*Math.cos(h)+dz*Math.sin(h);nr.d=Math.abs(nr.u);if(Math.sqrt(b)>nr.d+DS*1.6)nr.d=Math.sqrt(b);
 nr.s=bi*DS+al;nr.y=mix(P.y[bi],P.y[j],Math.abs(al)/DS);nr.i=bi;return nr};

/* WATER. falls: a sheer wall beside the road, the stream runs across broken tarmac and over the edge.
   rivers: follow the road at a distance, always flowing down. */
G.falls=[['First steep',22,-1,'Laughing Falls'],['The climb',34,-1,'Ridge Falls'],['Steep wall',26,1,'Silver Falls'],['Stone stairs',34,1,'Cloud Falls'],['Last bend',24,-1,'Tumling Falls']].map(([n,o,side,name])=>{const s=G.sec(n).s0+o,q=G.at(s);return{name,s,side,x:q.x,y:q.y,z:q.z,h:q.h,H:name==='Cloud Falls'?27:name==='Laughing Falls'?23:19}});
const RV=(id,a,b,off)=>{const p=[];let y=1e9;for(let s=a;s<=b;s+=3){const q=G.at(s),o=off+Math.sin(s*.045)*1.1;y=Math.min(y-.012,q.y-1.9);p.push([q.x+Math.cos(q.h)*o,y,q.z+Math.sin(q.h)*o])}
 for(let k=0;k<4;k++)for(let i=1;i<p.length-1;i++)for(const c of[0,1,2])p[i][c]=(p[i-1][c]+p[i][c]*2+p[i+1][c])/4;
 const b0=[1e9,-1e9,1e9,-1e9];for(const v of p){b0[0]=Math.min(b0[0],v[0]);b0[1]=Math.max(b0[1],v[0]);b0[2]=Math.min(b0[2],v[2]);b0[3]=Math.max(b0[3],v[2])}return{p,b:b0,n:p.length}};
G.rivers=[RV('D1',G.sec('Tea Valley').s0+2,G.sec('Rhododendron wood').s0+6,14.6),RV('D2',G.sec('River in the pines').s0+4,G.sec('Way back up').s0+4,14.6)];
const rq={d:1e9,y:0,t:0};G.riverAt=(x,z)=>{rq.d=1e9;for(const r of G.rivers){if(x<r.b[0]-46||x>r.b[1]+46||z<r.b[2]-46||z>r.b[3]+46)continue;for(let i=0;i<r.n;i++){const v=r.p[i],d=(x-v[0])**2+(z-v[2])**2;if(d<rq.d){rq.d=d;rq.y=v[1];rq.t=Math.min(i,r.n-1-i)}}}rq.d=Math.sqrt(rq.d);return rq};
/* is this spot dry land, away from falls and rivers? */
G.free=(x,z)=>{if(G.onRail&&G.onRail(x,z,2.5))return false;if(G.riverAt(x,z).d<9)return false;for(const f of G.falls){const dx=x-f.x,dz=z-f.z,a=dx*Math.sin(f.h)-dz*Math.cos(f.h),u=(dx*Math.cos(f.h)+dz*Math.sin(f.h))*f.side;if(Math.abs(a)<6.5&&u>-40&&u<20)return false}return true};
/* how broken the road is: washed out at every ford, and a few rough patches between */
const rough=[['Tonglu fork',14],['Way back up',40],['Cloud descent',50],['Hairpin 3',4],['Prayer flag pass',60]].map(([n,o])=>G.sec(n).s0+o);
G.broken=s=>{let b=0;for(const f of G.falls)b=Math.max(b,sst(15,6,Math.abs(s-f.s)));for(const r of rough)b=Math.max(b,.85*sst(11,5,Math.abs(s-r)));return b};
/* the two high roads are modern tarmac; the hill roads stay dirt. Where water crosses, the tarmac breaks up */
const TAR=[['U1',44,58],['U2',44,58]].map(([id,a,b])=>{const r=G.road(id);return[r.s0+a,r.s1-b]});
G.paved=s=>{for(const[a,b]of TAR)if(s>a-8&&s<b+8)return sst(a-7,a+3,s)*sst(b+7,b-3,s)*(1-sst(0,.35,G.broken(s)));return 0};
G.inFord=s=>{for(const f of G.falls)if(Math.abs(s-f.s)<4)return f;return null};
const water=(h,x,z,D)=>{for(const f of G.falls){const dx=x-f.x,dz=z-f.z;if(dx*dx+dz*dz>8100)continue;const a=dx*Math.sin(f.h)-dz*Math.cos(f.h),u=(dx*Math.cos(f.h)+dz*Math.sin(f.h))*f.side,A=Math.abs(a);
  if(u>4&&A<32&&u<82){const w=sst(32,13,A)*sst(82,48,u)*sst(5,7,u),top=f.H*(1-.28*sst(4,24,A)),t=f.y-.35+top*sst(10.4,12.8,u)+Math.max(0,u-13)*.32+noise(x*.09,z*.09)*1.1*sst(9,12,u);h=mix(h,Math.max(t,u>13?h*.35+t*.65:t),w);h-=1.7*Math.exp(-((a/2.7)**2))*sst(12,13.5,u)*sst(60,30,u)}
  else if(u<-5&&u>-40&&A<9)h-=1.5*Math.exp(-((a/3.2)**2))*sst(-5.5,-9,u)}
 const r=G.riverAt(x,z);if(r.d<44&&D>5.4){const e=sst(0,5,r.t),bed=r.y-2.5+Math.max(0,r.d-5.6)*1.5+noise(x*.12,z*.12)*.4;h=mix(h,Math.min(h,bed),e);if(r.d<20)h=mix(h,Math.max(h,r.y-2.6+sst(6,9.5,r.d)*3.6),e*sst(20,13,r.d))}
 return h};
const prof=(a,b,e)=>{ /* height against distance from the road edge */
 if(e<=0)return 0;
 const m=e<1.6?0:e-1.6;
 if(a>=0){const n=Math.min(m,11)*a+clamp(m-11,0,45)*b;return n-Math.max(0,m-62)*.6}
 return Math.max(-230,Math.min(m,26)*a+clamp(m-26,0,1e9)*b)};
const terr=(h,x,z,k)=>{const st=4.6,o=noise(x*.018,z*.018)*2.6,q=(h+o)/st,f=Math.floor(q),t=q-f;return mix(h,(f+sst(.5,.93,t))*st-o,k)};
/* ground height anywhere */
G.H=(x,z,far)=>{
 let list=far?all:near(x,z,72);if(!list.length)list=all;const n=G.nearest(x,z,far?all:list);const D=n.d,ny=n.y;
 let w=0,h=0,steep=0,hy=0;
 for(const i of list){const dx=x-P.x[i],dz=z-P.z[i],d2=dx*dx+dz*dz+1,wi=1/(d2*d2*d2),d=Math.sqrt(d2),hh=P.h[i],r=dx*Math.cos(hh)+dz*Math.sin(hh)>0;
  const a=r?raw.ra[i]:raw.la[i],b=r?raw.rb[i]:raw.lb[i];w+=wi;h+=wi*(P.y[i]+prof(a,b,d-5.2));hy+=wi*P.y[i];steep+=wi*Math.abs(a)}
 h/=w;steep/=w;hy/=w;
 const out=sst(5,22,D);
 h+=out*(noise(x*.021,z*.021)*3.2+noise(x*.06+9,z*.06)*1.1)+sst(40,160,D)*noise(x*.006,z*.006)*26;
 /* buttresses: chunky blocks pushed out of steep walls */
 if(D>6){const c=7.5,qx=x/c+noise(x*.03,z*.03)*.6,qz=z/c+noise(z*.03,x*.03)*.6,i=Math.floor(qx),j=Math.floor(qz),fx=sst(.7,1,qx-i),fz=sst(.7,1,qz-j),R=(a,b)=>noise(a*3.17,b*2.71);
  h+=sst(6,12,D)*sst(.5,1.1,steep)*4.6*mix(mix(R(i,j),R(i+1,j),fx),mix(R(i,j+1),R(i+1,j+1),fx),fz)}
 if(D>5.5)h=terr(h,x,z,sst(5.5,11,D)*sst(.35,.9,steep)*.92);
 if(D>5)h=water(h,x,z,D);if(G.railH&&D>4.7)h=G.railH(x,z,h,D);
 G.H.D=D;G.H.steep=steep;G.H.s=n.s;G.H.u=n.u;
 return mix(mix(ny,hy,sst(3.6,5.4,D))-.4,h,sst(4.7,7.8,D))};

/* ---------- meshes: smooth surfaces, painted per pixel by G.ground (see scenery.js) ---------- */
const mesh=(p,nr,t,ix,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));if(t)g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);return new THREE.Mesh(g,mat)};
/* smooth normals of a grid of points */
const gridN=(V,w,h)=>{const N=V.map(()=>[0,0,0]);const f=(a,b,c)=>{const A=V[a],B=V[b],C=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k][0]+=x;N[k][1]+=y;N[k][2]+=z}};
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;f(a,c,b);f(b,c,d)}
 return N.map(n=>{const l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]})};
G.gridN=gridN;G.gridMesh=mesh;
/* stored heights: worked out once and shipped with the game, so a phone does not have to */
const LAND=G.LAND||null,dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
G.buildTerrain=async(scene,tick)=>{
 const T=60,CE=3,n=T/CE,W=n+3,tiles=new Set(),rec=G.REC;
 for(let i=0;i<N;i+=4)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)tiles.add(Math.floor((P.x[i]+a*62)/T)+','+Math.floor((P.z[i]+b*62)/T));
 G.col=[];G.land=[];let q=0;const pr=Math.imul,blocks=new Map();
 const jit=(i,j)=>{let h=pr(i,374761393)+pr(j,668265263);h=pr(h^(h>>>13),1274126177);return[((h&1023)/1023-.5),(((h>>>10)&1023)/1023-.5)]};
 for(const key of tiles){const[a,b]=key.split(',').map(Number),V=[],S=LAND&&LAND.t[key],sy=S&&new Int16Array(dec(S),0,W*W),sd=S&&new Uint16Array(dec(S),W*W*2,W*W),ss=S&&new Uint8Array(dec(S),W*W*4,W*W),out=rec&&[];let c=0;
  for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++){const gi=a*n+i,gj=b*n+j;let x=gi*CE,z=gj*CE;const J=jit(gi,gj);if(S){const D=sd[c]/256,m=sst(6,11,D)*1.3;V.push([x+J[0]*m,sy[c]/100,z+J[1]*m,D,ss[c]/120]);c++;continue}
   const D0=G.nearest(x,z).d,m=sst(6,11,D0)*1.3;x+=J[0]*m;z+=J[1]*m;const y=G.H(x,z);V.push([x,y,z,Math.min(250,D0),G.H.steep]);if(out)out.push([y,Math.min(250,D0),G.H.steep])}
  if(out)rec.t[key]=out;
  const NN=gridN(V,W,W),cv=[];for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){const A=j*W+i,F=A+W+1;if((V[A][3]+V[F][3])/2<34)for(const k of[A,A+W,A+1,A+1,A+W,F])cv.push(V[k][0],V[k][1],V[k][2])}
  if(cv.length)G.col.push(new Float32Array(cv));
  const bk=Math.floor(a/2)+','+Math.floor(b/2);(blocks.get(bk)||blocks.set(bk,[]).get(bk)).push([V,NN]);
  if(++q%16===0){tick(q/tiles.size);await new Promise(r=>setTimeout(r))}}
 /* 120 m blocks: every 3 m close by, every 6 m further off, every 12 m far away. Far versions sit a little lower near the road and wear a skirt, so no gaps show */
 const level=(bl,st)=>{const p=[],nr=[],t=[],ix=[];for(const[V,NN]of bl){const m=n/st+1,b0=p.length/3,id=(i,j)=>(1+j*st)*W+1+i*st;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const k=id(i,j),v=V[k],lo=st>1?sst(26,9,v[3])*(st>2?2.2:.9):0;p.push(v[0],v[1]-lo,v[2]);nr.push(...NN[k]);t.push(v[3],v[4])}
   for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){if((V[id(i,j)][3]+V[id(i+1,j+1)][3])/2>74)continue;const A=b0+j*m+i,B=A+1,E=A+m,F=E+1;ix.push(A,E,B,B,E,F)}
   if(st>1){const edge=(f,flip)=>{for(let q=0;q<m-1;q++){const a=f(q),b=f(q+1);if((V[id(...a)][3]+V[id(...b)][3])/2>74)continue;const s=p.length/3;for(const[i,j]of[a,b]){const k=b0+j*m+i;p.push(p[k*3],p[k*3+1]-st*1.3,p[k*3+2]);nr.push(nr[k*3],nr[k*3+1],nr[k*3+2]);t.push(t[k*2],t[k*2+1])}const A=b0+a[1]*m+a[0],B=b0+b[1]*m+b[0];flip?ix.push(A,B,s,B,s+1,s):ix.push(A,s,B,B,s,s+1)}};edge(i=>[i,0],true);edge(i=>[i,m-1],false);edge(j=>[0,j],false);edge(j=>[m-1,j],true)}}
  return[p,nr,t,ix]};
 for(const[k,bl]of blocks){const l=[1,2,4].map(s=>level(bl,s));if(!l[0][3].length)continue;const ms=l.map(([p,nr,t,ix])=>{const m=mesh(p,nr,t,ix,G.ground);m.receiveShadow=true;m.visible=false;scene.add(m);return m});ms[0].castShadow=true;ms[0].geometry.computeBoundingSphere();const c=ms[0].geometry.boundingSphere.center;G.land.push({m:ms,x:c.x,z:c.z,k:120})}
 {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,P.x[i]);x1=Math.max(x1,P.x[i]);z0=Math.min(z0,P.z[i]);z1=Math.max(z1,P.z[i])}
 G.cx=(x0+x1)/2;G.cz=(z0+z1)/2;G.minY=Math.min(...P.y);
 x0-=520;z0-=520;x1+=520;z1+=520;const CC=17,nx=Math.ceil((x1-x0)/CC),nz=Math.ceil((z1-z0)/CC),V=[],ix=[];
 const F=LAND&&LAND.f&&LAND.nx===nx&&LAND.nz===nz,fy=F&&new Int16Array(dec(LAND.f),0,(nx+1)*(nz+1)),fd=F&&new Uint16Array(dec(LAND.f),(nx+1)*(nz+1)*2,(nx+1)*(nz+1)),FR=rec&&(rec.f=[],rec.nx=nx,rec.nz=nz,rec.f);let fc=0;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*CC+(rnd()-.5)*8,z=z0+j*CC+(rnd()-.5)*8;if(F){V.push([x,fy[fc]/60,z,fd[fc]/64]);fc++;continue}const y=G.H(x,z,1)-3.2;V.push([x,y,z,G.H.D]);if(FR)FR.push([y,Math.min(1000,G.H.D)])}
 const NF=gridN(V,nx+1,nz+1),BS=22;for(let bj=0;bj<nz;bj+=BS)for(let bi=0;bi<nx;bi+=BS){const mp=new Map(),p=[],nr=[],t=[],ix=[],v=k=>{let q=mp.get(k);if(q===undefined){q=p.length/3;mp.set(k,q);p.push(V[k][0],V[k][1],V[k][2]);nr.push(...NF[k]);t.push(99,.5)}return q};
  for(let j=bj;j<Math.min(nz,bj+BS);j++)for(let i=bi;i<Math.min(nx,bi+BS);i++){const A=j*(nx+1)+i,B=A+1,E=A+nx+1,F=E+1;if(Math.min(V[A][3],V[B][3],V[E][3],V[F][3])<46)continue;ix.push(v(A),v(E),v(B),v(B),v(E),v(F))}if(ix.length)scene.add(mesh(p,nr,t,ix,G.ground))}G.farV=V}
 /* road ribbon: aT.x carries the distance from the centre line, so the shader can paint tracks and verges */
 {const U=[-5.8,-4.6,-3.55,-2.2,-1.1,0,1.1,2.2,3.55,4.6,5.8],Y=[-.8,-.16,-.02,.0,-.05,.05,-.05,.0,-.02,-.16,-.8],K=U.length,V=[],TT=[],SS=[];
 for(let i=0;i<N;i++){const h=P.h[i],cx=Math.cos(h),sx=Math.sin(h);const bk=G.broken(i*DS),pv=G.paved(i*DS);U.forEach((u,k)=>{const vx=P.x[i]+cx*u,vz=P.z[i]+sx*u;V.push([vx,P.y[i]+Y[k]+(k&&k<K-1?noise(i*.4,k*3)*.025+bk*(noise(i*.9,k*2.3)*.075-.03):0),vz]);TT.push(Math.min(Math.abs(u),G.nearest(vx,vz).d),bk-pv);SS.push(i*DS)})}
 const NN=[];{const M=V.map(()=>[0,0,0]);const f=(a,b,c)=>{const A=V[a],B=V[b],C=V[c],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){M[k][0]+=x;M[k][1]+=y;M[k][2]+=z}};for(let i=0;i<N-1;i++)if(rid[i]===rid[i+1])for(let k=0;k<K-1;k++){const a=i*K+k;f(a,a+1,a+K);f(a+1,a+K+1,a+K)}for(const m of M){const l=Math.hypot(...m)||1;NN.push(m[0]/l,m[1]/l,m[2]/l)}}
 for(const r of ROADS)for(let q0=r.i0;q0<r.i1;q0+=60){const e=Math.min(q0+60,r.i1),ix=[],cv=[];for(let i=0;i<e-q0;i++)for(let k=0;k<K-1;k++){const a=i*K+k,t=[a,a+1,a+K,a+1,a+K+1,a+K];ix.push(...t);for(const o of t)cv.push(...V[q0*K+o])}
  const m=mesh(V.slice(q0*K,(e+1)*K).flat(),NN.slice(q0*K*3,(e+1)*K*3),TT.slice(q0*K*2,(e+1)*K*2),ix,G.roadMat);m.geometry.setAttribute('aS',new THREE.Float32BufferAttribute(SS.slice(q0*K,(e+1)*K),1));m.receiveShadow=true;scene.add(m);G.col.push(new Float32Array(cv));
  /* far away the same strip with a quarter of the rows */
  const ro=[],co=[0,2,5,8,10],f=[];for(let i=0;i<e-q0;i+=4)ro.push(i);ro.push(e-q0);for(let a=0;a<ro.length-1;a++)for(let b=0;b<4;b++){const A=ro[a]*K+co[b],B=ro[a]*K+co[b+1],E=ro[a+1]*K+co[b],F=ro[a+1]*K+co[b+1];f.push(A,B,E,B,F,E)}const g2=new THREE.BufferGeometry();for(const k in m.geometry.attributes)g2.setAttribute(k,m.geometry.attributes[k]);g2.setIndex(f);const md=((q0+e)>>1);G.land.push({m:[m],g:[m.geometry,g2],x:P.x[md],z:P.z[md],k:120})}}
};
}
