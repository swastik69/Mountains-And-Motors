/* PHYSICS: Rapier rigid body riding on two suspension rays (front + rear wheel) over the real terrain.
   Climbs slow it, drops speed it up, crests and ramps throw it into the air. */
{
const {clamp,mix,sst}=G,GR=10.6,REST=.62,HB=.78,DT=1/60;
const TOPS=G.TOPS=[5.5,10,15,20,26],PULL=[7.2,5.6,4.4,3.4,2.7];
G.initPhysics=async(tick)=>{
 let W=null,body,ray,R=window.RAPIER;
 try{await R.init();W=new R.World({x:0,y:-GR,z:0});W.timestep=DT;
  for(const v of G.col){const n=v.length/3,ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i;W.createCollider(R.ColliderDesc.trimesh(v,ix).setFriction(.05).setCollisionGroups((1<<16)|0xffff));}
  for(const[x,y,z,r,h]of G.colliders)W.createCollider(R.ColliderDesc.cylinder(h/2+.5,r).setTranslation(x,y+h/2-.5,z).setFriction(.05).setRestitution(.15).setCollisionGroups((2<<16)|0xffff));
  body=W.createRigidBody(R.RigidBodyDesc.dynamic().lockRotations().setCanSleep(false).setCcdEnabled(true));W.createCollider(R.ColliderDesc.ball(.36).setMass(1).setFriction(.05).setCollisionGroups((4<<16)|0xffff),body);
  ray=new R.Ray({x:0,y:0,z:0},{x:0,y:-1,z:0});W.step();G.engine='Rapier'}
 catch(e){console.warn('Rapier unavailable, using built-in physics',e);W=null;G.engine='built-in'}
 const p={x:0,y:0,z:0},v={x:0,y:0,z:0};
 const ground=(x,y,z,m)=>{if(W){ray.origin={x,y,z};const h=W.castRay(ray,m,true,undefined,(0xffff<<16)|1);return h?y-h.timeOfImpact:null}
  const n=G.nearest(x,z),g=n.d<4.2?n.y:G.H(x,z);return y-g<m?g:null};
 const B=G.b={p,v,yaw:0,pitch:0,lean:0,steer:0,speed:0,air:0,airT:0,comp:0,dip:0,dipV:0,gear:1,rpm:0,s:0,u:0,lane:0,ground:true,gy:0,landed:0,best:0,jumps:0,throttle:0,off:false,slope:0};
 B.place=(s)=>{const q=G.at(s);p.x=q.x;p.y=q.y+REST;p.z=q.z;v.x=v.y=v.z=0;B.yaw=q.h;B.lane=0;B.s=s;B.pitch=0;B.airT=0;B.gear=1;B.gy=B.vis=q.y;B.ground=true;B.lost=0;if(W){body.setTranslation(p,true);body.setLinvel(v,true)}};
 /* c: {steer -1..1, gas, brake, easy, pace, stop} */
 B.step=(c)=>{
  const dt=DT,fx=Math.sin(B.yaw),fz=-Math.cos(B.yaw);
  const n=G.nearest(p.x,p.z);B.s=n.s;B.u=n.u;B.d=n.d;B.off=n.d>4.4;
  const yf=ground(p.x+fx*HB,p.y+.5,p.z+fz*HB,2.6),yr=ground(p.x-fx*HB,p.y+.5,p.z-fz*HB,2.6),yc=ground(p.x,p.y+.3,p.z,2.6);
  let gy=null;if(yf!==null&&yr!==null)gy=Math.max((yf+yr)/2,yc===null?-1e9:yc-.12);else if(yc!==null)gy=yc;
  const dist=gy===null?9:p.y-gy,comp=REST-dist,was=B.ground;B.ground=dist<REST+.13;
  const slope=yf!==null&&yr!==null?Math.atan2(yf-yr,HB*2):0;B.slope=slope;
  let vf=v.x*fx+v.z*fz,vr=-v.x*fz+v.z*fx;const vf0=vf;
  if(B.ground){
   if(!was){B.landed=Math.min(1,Math.abs(v.y-vf*Math.tan(slope))/6);B.dipV-=B.landed*3.2;if(B.airT>.28){B.jumps++;B.best=Math.max(B.best,B.airT);B.lastAir=B.airT;B.airEvt=1}}B.airT=0;
   const ty=vf*Math.tan(slope),vn=v.y-ty;
   v.y+=Math.max(0,Math.max(0,comp)*165-vn*17+(comp>0?GR:0))*dt; /* suspension holds the bike up */
   vf-=GR*Math.sin(slope)*Math.cos(slope)*dt; /* gravity along the hill */
   let a=0;const grip=B.off?.55:1;
   if(c.easy){
    let vt=c.pace*(c.gas?1.5:1);let kmax=0;for(let q=2;q<9;q++){const i=Math.min(G.path.N-2,((B.s+q*3.2)/2)|0),k=Math.abs(G.path.h[i+1]-G.path.h[i])/2;if(k>kmax)kmax=k}
    vt=Math.min(vt,Math.sqrt((c.gas?6.8:4.6)/Math.max(kmax,.002)));if(B.off)vt=Math.min(vt,7);if(c.brake||c.stop)vt=0;
    vt*=1-clamp(slope*1.1,-.35,.42);
    a=clamp((vt-vf)*1.5,c.brake?-7.5:-4,3.4)+GR*Math.sin(slope)*.92;B.throttle=clamp(a/4,0,1);B.gear=clamp(1+TOPS.findIndex(t=>vf<t*.86),1,5);if(vf>TOPS[4]*.86)B.gear=5;
   }else{const g=B.gear-1,r=vf/TOPS[g];B.throttle=c.gas&&!c.stop?1:0;
    if(B.throttle)a+=PULL[g]*(r<.25&&g?mix(.25,1,r*4):1)*(1-sst(.93,1.04,r));else a-=.5+Math.max(0,r-.6)*2.2; /* engine braking */
    if(c.brake||c.stop)a-=vf>.1?8:0;a-=vf*vf*.0022+(B.off?vf*.35:vf*.03);if(vf<.6&&!B.throttle&&(c.brake||c.stop)){vf=0;a=0}}
   vf+=a*dt;if(c.easy&&vf<0)vf=0;if(vf<-2.5)vf=-2.5;if((c.brake||c.stop)&&Math.abs(vf)<.25)vf=0;
   vr*=Math.exp(-(B.off?5:9)*grip*dt);
  }else{B.airT+=dt;v.y-=0}
  B.rpm=clamp(vf/TOPS[B.gear-1],0,1.1);
  /* steering: thumb or tilt, with a gentle guide in Easy that keeps your chosen lane */
  let st=c.steer;
  if(c.easy){if(Math.abs(c.steer)>.12)B.lane=clamp(B.u,-2.2,2.2);
   const la=4.5+Math.max(0,vf)*.55,q=G.at(B.s+la),tx=q.x+Math.cos(q.h)*B.lane-p.x,tz=q.z+Math.sin(q.h)*B.lane-p.z;let e=Math.atan2(tx,-tz)-B.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));
   const us=c.steer*(c.steer*B.u>0?1-sst(1.1,2.5,Math.abs(B.u)):1);st=clamp(us*.8+clamp(e*2.1,-1,1)*(1-.72*Math.abs(us))+(Math.abs(B.u)>2.7?-Math.sign(B.u)*(Math.abs(B.u)-2.7)*.7:0),-1,1)}
  else{ /* Rider: only a light nudge back from the edge */
   const q=G.at(B.s+4+Math.max(0,vf)*.6);let e=Math.atan2(q.x-p.x,-(q.z-p.z))-B.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));const near=sst(1.6,3.4,Math.abs(B.u));
   if(B.d<9)st=clamp(st*(1-near*.35*(st*B.u>0?1:0))+clamp(e*1.6,-1,1)*(.1+near*.3),-1,1)}
  B.steer+=(st-B.steer)*(1-Math.exp(-9*dt));
  const rate=B.steer*Math.min(1,Math.max(0,vf)/2.6)*1.75/(1+Math.max(0,vf)*.055)*(B.ground?1:.3);B.yaw+=rate*dt;
  const nx=Math.sin(B.yaw),nz=-Math.cos(B.yaw);
  v.x=nx*vf-nz*vr;v.z=nz*vf+nx*vr;B.speed=Math.hypot(vf,vr);
  if(W){body.setLinvel(v,true);W.step();const t=body.translation(),q=body.linvel();p.x=t.x;p.y=t.y;p.z=t.z;v.x=q.x;v.y=q.y;v.z=q.z}
  else{v.y-=GR*dt;p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;const g=ground(p.x,p.y+1,p.z,4);if(g!==null&&p.y<g+.36){p.y=g+.36;v.y=Math.max(0,v.y)}
   for(const[x,y,z,r]of G.colliders){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<r+.36&&Math.abs(p.y-y)<3){p.x=x+dx/d*(r+.36);p.z=z+dz/d*(r+.36)}}}
  /* pose */
  const tp=B.ground?slope:clamp(Math.atan2(v.y,Math.max(3,vf))*.75,-.6,.5);B.pitch+=(tp-B.pitch)*(1-Math.exp(-(B.ground?14:3.2)*dt));
  const tl=clamp(rate*Math.max(0,vf)/GR*1.25,-.72,.72);B.lean+=(tl-B.lean)*(1-Math.exp(-7*dt));
  B.dipV+=(-B.dip*190-B.dipV*15)*dt;B.dip=clamp(B.dip+B.dipV*dt,-.2,.12);B.acc=mix(B.acc||0,(vf-vf0)/dt,.08);
  B.vis=B.ground&&gy!==null?gy:p.y-REST;if(gy!==null)B.vis=Math.max(gy,p.y-REST-.02);
  /* gone over the edge? */
  const ry=n.y;if(p.y<ry-13||n.d>36||(B.off&&B.speed<.35&&!c.brake&&!c.stop&&(c.easy||c.gas)))B.lost+=p.y<ry-13||n.d>36?1:dt*.6;else B.lost=Math.max(0,B.lost-dt);
 };
 return B};
}
