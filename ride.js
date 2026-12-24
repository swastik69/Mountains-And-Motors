/* RIDE: how the bike moves. You steer, accelerate and brake; the bike follows the real shape of the land.
   Walls and kerbs slide it back on the road, so nobody falls into the valley. Meadows, camps and side roads are open to ride. */
{
const {clamp,mix,sst,wrap}=G,GR=10.6,DT=1/60,TOPS=[5.5,10,15,20,26];
G.initRide=()=>{
 const p={x:0,y:0,z:0},v={x:0,y:0,z:0};
 const B=G.b={p,v,yaw:0,pitch:0,lean:0,steer:0,speed:0,vf:0,airT:0,dip:0,dipV:0,gear:1,rpm:0,road:null,s:0,u:0,dir:1,lane:-1.5,ground:true,landed:0,throttle:0,slope:0,rate:0,vis:0,d:0,help:.5,off:false,scrape:0,turn:null,bh:0,lost:0};
 /* solid things in small squares, so that only the nearest are looked at */
 let hash=new Map();const key=(a,b)=>a*8192+b;B.solids=()=>{hash=new Map();for(const c of G.colliders){const a=Math.floor(c[0]/8),b=Math.floor(c[2]/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=key(a+i,b+j);(hash.get(k)||hash.set(k,[]).get(k)).push(c)}}};
 /* height under the wheels */
 const gnd=(x,z,n)=>{n=n||G.nearest(x,z);if(G.path.br[n.i]&&n.d<5)return n.y;if(n.d<4)return n.y;const h=G.H(x,z);return n.d<5.4?mix(n.y,h,(n.d-4)/1.4):h};B.gnd=gnd;
 B.place=(road,s,dir=1,lane)=>{const q=G.at(s),l=lane??B.home??-1.5,h=q.h+(dir<0?Math.PI:0);p.x=q.x+Math.cos(h)*l;p.z=q.z+Math.sin(h)*l;p.y=q.y;Object.assign(B,{yaw:wrap(h),lane:l,road,s,dir,u:l*dir,d:Math.abs(l),pitch:0,lean:0,steer:0,vf:0,speed:0,vy:0,airT:0,gear:1,ground:true,vis:q.y,turn:null,off:false,scrape:0,bh:0,rate:0,throttle:0})};
 B.uturn=()=>{if(B.turn||B.vf<-.2)return;const side=B.u*B.dir>.6?-1:1;const h=G.path.h[G.idx(B.s)]+(B.dir>0?Math.PI:0);B.turn={y:wrap(B.off?B.yaw+Math.PI:h),s:side,t:0}};
 /* c: {steer -1..1, gas, brake, auto: speed for the autopilot, stop, slow, block, cruise} */
 B.step=c=>{const dt=DT;let r=B.road,k=G.track(r,B.s,p.x,p.z);
  /* which road am I on? The nearest one, but only when it is clearly nearer */
  {const n=G.nearest(p.x,p.z),o=G.roads[G.path.rid[n.i]];/* where a road splits off, you stay on yours until you really leave it: with your hands off the dial the bike never turns off by itself */const split=B.fk||(o.go||r.go)&&!k.end&&k.d<3.3;if(o!==r&&!split&&(n.d<k.d-(B.help&&!B.off&&Math.abs(c.steer||0)<.06?2.9:.7)||(k.end&&n.d<k.d+.01)||k.d>30)){B.road=r=o;B.s=n.s;B.newRoad=1;k=G.track(r,n.s,p.x,p.z)}}
  /* turning into a side road: point the bike towards it anywhere near the split and it takes that road and follows it round.
     Steering the other way lets go again */
  if(B.fk){B.fk.t-=dt;const w=c.steer||0;if(B.fk.t<=0||B.turn||c.auto||w*B.fk.side<-.3||B.road!==B.fk.r){B.fk=null}}
  let near=0;if(!B.fk&&!c.auto&&!B.turn&&B.vf>.6&&!r.exit)for(const j of G.junctions){if(!j.r.go||j.o!==r)continue;const a=(k.s-j.i*2)*(j.e?-1:1);if(a<-9-B.vf*.8||a>24)continue;const m=j.e?-1:1,side=j.side*m,H=G.path.h,hd=wrap(B.yaw-H[k.i]-(m<0?Math.PI:0));if(Math.abs(hd)>1.2)continue;/* how much of the steering is more than the bend itself asks for */const i1=clamp(k.i+5*m,r.i0,r.i1),i0=clamp(k.i-2*m,r.i0,r.i1),v=Math.max(2,B.vf),need=wrap(H[i1]-H[i0])/(Math.abs(i1-i0)*2||1)*v/Math.min(v/2.55,6.6/v),ex=B.help&&Math.abs(c.steer||0)<.06?0:((c.steer||0)-clamp(need,-1,1))*side;/* hands off always means: stay on this road */const lim=.28+.3*Math.min(1,Math.max(0,need*side));if(ex>lim)near=1;else if(ex<.05&&!near)near=-1;if(!(ex>lim&&(B.want>.16&&a>-6||hd*side>.1&&B.want>.08)))continue;const n=G.track(j.r,j.E*2+j.st*2*Math.max(0,a/2),p.x,p.z);B.road=r=j.r;B.s=n.s;B.newRoad=1;B.fk={r,side,t:4.2,dir:j.st};B.want=0;near=0;B.dir=j.st;k=G.track(r,B.s,p.x,p.z);break}
  B.want=near>0?Math.min(1,(B.want||0)+dt):0;
  B.s=k.s;B.u=k.u;B.d=k.d;const h0=G.path.h[k.i],ca=Math.cos(B.yaw-h0);if(B.fk)B.dir=B.fk.dir;else if(ca>.25)B.dir=1;else if(ca<-.25)B.dir=-1;const D=B.dir,pav=G.paved(B.s),bridge=G.path.br[k.i];B.off=k.d>5.2&&!B.fk;
  let vf=B.vf,steer=c.steer||0,gas=c.gas,brake=c.brake;const auto=c.auto;if(auto){gas=brake=false;steer=0;B.turn=null}
  /* turning back on the spot */
  let ut=0;if(B.turn){B.turn.t+=dt;const e=wrap(B.turn.y-B.yaw);if(Math.abs(e)<.16||B.turn.t>9||Math.abs(steer)>.5&&B.turn.t>.4||brake&&B.turn.t>.4){B.turn=null;B.lane=-1.5}else{ut=B.turn.s;steer=ut}}
  /* speed */
  const sl=B.slope;let acc,vt=null,top=16.5+pav*3.5;if(B.off)top=7.5;if(auto)vt=auto;else if(c.cruise&&!brake&&!gas)vt=9;if(ut)vt=2.9;if(c.stop)vt=0;
  let cap=99;if(c.block!==undefined)cap=Math.min(cap,Math.max(0,c.block));if(c.slow!==undefined)cap=Math.min(cap,c.slow);
  if((B.help>0||auto)&&!B.off&&!ut){let km=0;for(let q=1;q<9;q++){const a=G.ahead(r,B.s,q*3.6-1.2,D).h,b=G.ahead(r,B.s,q*3.6+1.2,D).h,kk=Math.abs(wrap(b-a))/2.4;if(kk>km)km=kk}cap=Math.min(cap,Math.sqrt((gas?Math.abs(steer)<.06?5.4:6.6:5)/Math.max(km,.002)))}
  if(vt!==null)acc=clamp((Math.min(vt,cap)-vf)*1.3,c.stop?-3.4:-5,2.6);
  else if(brake)acc=vf>.05?-8.5:0;else if(gas)acc=vf<0?6:3.9*(1-Math.pow(clamp(vf/top,0,1.4),2.2))-GR*Math.sin(sl)*.22;else acc=vf>0?-(.42+vf*.045+(B.off?1.2:0))-GR*Math.sin(sl)*.42:vf<0?3:0;
  if(vf>cap+.05&&vt===null)acc=Math.min(acc,-Math.min(7,(vf-cap)*2.2+.6));if(gas&&B.off&&vf>top)acc=-2;
  /* hold the brake while standing to roll backwards */
  if(brake&&Math.abs(vf)<.12&&!auto)B.bh+=dt;else if(!brake)B.bh=0;const back=brake&&B.bh>.45;if(back)acc=clamp((-2.1-vf)*2,-2,2);
  const v0=vf;vf+=acc*dt;if(!back&&vt===null&&!gas&&(v0>0&&vf<0||v0<0&&vf>0))vf=0;if((vt===0||cap<.05)&&Math.abs(vf)<.1)vf=0;if(!back&&brake&&vf<0)vf=0;
  B.throttle+=((gas||auto&&acc>.3||vt&&acc>.4?.35+clamp(acc/4,0,.65):0)-B.throttle)*.12;{const a=Math.abs(vf),g=TOPS.findIndex(t=>a<t*.8);B.gear=g<0?5:g+1;B.rpm+=(clamp(a/TOPS[B.gear-1],0,1.05)-B.rpm)*.15}
  /* steering: what the dial asks, and a light hand that follows the bend when the dial is let go */
  /* the wider it runs with the dial let go, the firmer the light hand */const free=Math.abs(steer)<.06;const hp=auto?1:B.help&&free?mix(B.help,1,Math.max(sst(1.9,3.2,k.d),sst(.5,1.6,Math.abs(B.u*D-B.lane)))):B.help;let as=0;if(!free)B.lane=clamp(B.u*D,-2.6,2.7);if(auto)B.lane=mix(B.lane,B.home??-1.5,.02);else if(hp&&free&&Math.abs(B.lane)>1.9)B.lane=mix(B.lane,Math.sign(B.lane)*1.9,.03);/* how far the bars must turn for the bend ahead at this speed */const gn=Math.max(2,2.3*vf*vf/(6.6*(4.8+vf*.6)));/* something is coming: the light hand turns firm and keeps you on your own side, unless you really steer across */const shy=c.shy&&hp&&!auto&&steer<.16&&B.lane<.45;/* hands off the dial, or keeping left: a squeeze is a near miss, not a crash */B.mercy=!!hp&&Math.abs(steer)<.16&&B.lane<-.5;if(shy)B.lane=mix(clamp(B.lane,-2.6,-.9),-2.1,.12);else if(c.block!==undefined&&hp)B.lane=mix(B.lane,-2.2,.06);
  if(hp&&!ut&&!B.off&&vf>.1){const q=G.ahead(r,B.s,4.8+vf*.6,D),e=wrap(Math.atan2(q.x+Math.cos(q.h)*B.lane-p.x,-(q.z+Math.sin(q.h)*B.lane-p.z))-B.yaw);if(Math.abs(e)<1.3)as=shy?clamp(e*3.6,-1,1)*(steer>.06?1-steer*3:1):clamp(e*gn,-1,1)*hp*(1-clamp(Math.abs(steer)*1.7,0,1))}
  if(B.fk&&!ut){const q=G.ahead(r,B.s,6+Math.max(0,vf)*.55,D),l=B.home??-1,e=wrap(Math.atan2(q.x+Math.cos(q.h)*l-p.x,-(q.z+Math.sin(q.h)*l-p.z))-B.yaw);B.lane=l;steer=clamp(e*2.4,-1,1);as=0;if(vf>8)vf-=dt*8;if(k.d<1.6&&Math.abs(wrap(B.yaw-h0-(D<0?Math.PI:0)))<.12&&B.fk.t<3.2)B.fk.t=0}
  B.steer+=(clamp(steer+as,-1,1)-B.steer)*(1-Math.exp(-(ut?5:7.5)*dt));const a=Math.abs(vf),rate=B.steer*Math.min(a/2.55,(B.fk?10.5:6.6)/Math.max(a,1))*(vf<0?-1:1)*(B.ground?1:.3);B.rate=rate;B.yaw=wrap(B.yaw+rate*dt);
  let fx=Math.sin(B.yaw),fz=-Math.cos(B.yaw),nx=p.x+fx*vf*dt,nz=p.z+fz*vf*dt,hit=0;
  /* walls, kerbs and railings */
  let n=G.nearest(nx,nz);{const i=n.i,sd=Math.sign(n.u)||1,kd=(sd<0?G.path.kL:G.path.kR)[i],lim=G.path.br[i]?2.95:kd==='drop'?3.85:kd==='up'?4.7:kd==='river'?6.5:62;let d=n.d;if(d>lim&&!(B.fk&&d<14)){const h=G.path.h[i],q=G.at(n.s),ex=nx-q.x,ez=nz-q.z,l=Math.hypot(ex,ez)||1;/* off the end of a road there is no side */const m=d-lim;nx-=ex/l*Math.min(m,.5);nz-=ez/l*Math.min(m,.5);hit=1;const tr=h+(Math.cos(B.yaw-h)>0?0:Math.PI),e=wrap(tr-B.yaw),out=Math.sign(Math.cos(h)*sd*fx+Math.sin(h)*sd*fz)*(vf<0?-1:1);if(!B.turn&&(out>0||Math.abs(e)>1.45))B.yaw=wrap(B.yaw+e*Math.min(1,dt*(2+a*.35)));vf*=1-dt*(lim>9?3:.9);if(a>3)B.scrape=Math.min(1,B.scrape+dt*6)}}
  /* open ground: too steep or too wet to ride */
  if(n.d>5){const g0=gnd(p.x,p.z),sg=vf<0?-1:1,g1=gnd(nx+fx*sg*1.1,nz+fz*sg*1.1);if(g1-g0>1.05||g0-g1>1.35||G.riverAt(nx+fx*sg*.8,nz+fz*sg*.8).a<.6){nx=p.x;nz=p.z;vf*=.2;hit=1}}
  /* trees, houses, stalls */
  {const l=hash.get(key(Math.floor(nx/8),Math.floor(nz/8)));if(l&&!auto)for(const q of l){if(q[5]&&B.fk)continue;const dx=nx-q[0],dz=nz-q[2],m=q[3]+.38,d=dx*dx+dz*dz;if(d<m*m&&p.y<q[1]+q[4]&&p.y>q[1]-3){const e=Math.sqrt(d)||.01;nx=q[0]+dx/e*m;nz=q[2]+dz/e*m;const f=-(dx*fx+dz*fz)/e*(vf<0?-1:1);if(f>.45){if(vf>4)B.scrape=1;vf*=.7;/* glance off instead of stopping dead */const tr=G.path.h[n.i]+(Math.cos(B.yaw-G.path.h[n.i])>0?0:Math.PI);B.yaw=wrap(B.yaw+wrap(tr-B.yaw)*dt*3)}hit=1}}}
  /* wedged against something with the throttle open: ease back towards the road */
  if((gas||ut)&&Math.abs(vf)<.6&&cap>1&&!auto){B.jam=(B.jam||0)+dt;if(B.jam>.9){const q=G.at(n.s),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz)||1,m=Math.min(l,dt*2.2);nx+=dx/l*m;nz+=dz/l*m;B.yaw=wrap(B.yaw+wrap((l>3?Math.atan2(dx,-dz):q.h+(D<0?Math.PI:0))-B.yaw)*dt*2.5)}}else B.jam=0;
  B.scrape=Math.max(0,B.scrape-dt*2.2);p.x=nx;p.z=nz;n=G.nearest(nx,nz);
  /* up and down */
  const gy=gnd(nx,nz,n),yf=gnd(nx+fx*.78,nz+fz*.78),yr=gnd(nx-fx*.78,nz-fz*.78),slope=clamp(Math.atan2(yf-yr,1.56),-.75,.75);B.slope=mix(B.slope,slope,.2);const g2=Math.max(gy,(yf+yr)/2);
  if(B.ground){const vy=(g2-B.vis)/dt;if(vf>10&&B.vy-vy>5.5){B.ground=false;B.airT=0}else{B.vis=mix(B.vis,g2,Math.abs(g2-B.vis)>.6?.6:.5);B.vy=mix(B.vy||0,clamp(vy,-9,9),.3)}}
  if(!B.ground){B.airT+=dt;B.vy-=GR*dt;B.vis+=B.vy*dt;if(B.vis<=g2){B.vis=g2;B.landed=clamp(-B.vy/7,0,1);if(B.airT>.2)B.airEvt=1;B.dipV-=B.landed*2.4;B.ground=true}}
  p.y=B.vis;B.vf=vf;B.speed=Math.abs(vf);v.x=fx*vf;v.z=fz*vf;
  B.pitch+=((B.ground?slope:clamp(B.vy*.05,-.4,.3))-B.pitch)*(1-Math.exp(-(B.ground?11:3.2)*dt));B.lean+=(clamp(rate*Math.max(0,vf)/GR*1.2,-.6,.6)-B.lean)*(1-Math.exp(-5.5*dt));
  const jolt=B.ground&&a>1?(G.broken(B.s)*.5+(B.off?.35:0))*Math.sin(B.s*3.1+nx*2)*a*.02:0;B.dipV+=(-B.dip*190-B.dipV*15+jolt*60)*dt;B.dip=clamp(B.dip+B.dipV*dt,-.16,.1);
  /* safety net: anything odd puts the bike back on the road */
  if(!isFinite(p.x+p.y+p.z)||n.d>75)B.lost+=.2;else B.lost=Math.max(0,B.lost-dt);return hit};
 return B};
}
