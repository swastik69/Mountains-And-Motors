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
 const B=G.b={p,v,yaw:0,pitch:0,lean:0,steer:0,speed:0,airT:0,dip:0,dipV:0,gear:1,rpm:0,road:G.roads[0],s:0,u:0,lane:-1.5,ground:true,landed:0,best:0,jumps:0,throttle:0,slope:0,lost:0,cmd:0,hold:false,rate:0,vf:0};
 B.place=(road,s)=>{const q=G.at(s);p.x=q.x-Math.cos(q.h)*1.5;p.y=q.y+REST;p.z=q.z-Math.sin(q.h)*1.5;v.x=v.y=v.z=0;Object.assign(B,{yaw:q.h,lane:B.home??-1.5,road,s,u:-1.5,pitch:0,lean:0,steer:0,airT:0,gear:1,ground:true,lost:0,cmd:0,vis:q.y,hold:false,done:false});if(W){body.setTranslation(p,true);body.setLinvel(v,true)}};
 const wrap=e=>Math.atan2(Math.sin(e),Math.cos(e));
 /* c: {steer -1..1, gas, brake, auto (camera is in the sky), stop, block (vehicle ahead)} */
 B.step=(c)=>{
  const dt=DT,fx=Math.sin(B.yaw),fz=-Math.cos(B.yaw);
  let k=G.track(B.road,B.s,p.x,p.z);
  if(c.rev&&B.vf<0&&B.s<B.road.s0+1.2){const r=G.prevRoad(B.road);if(r){B.road=r;B.s=r.s1-2;k=G.track(r,B.s,p.x,p.z);B.wentBack=1}}
  else if(k.end&&!(B.vf<0)){const n=G.nextRoad(B.road);if(n){B.road=n;B.s=n.s0;k=G.track(n,n.s0,p.x,p.z);B.newRoad=1}}
  B.s=k.s;B.u=k.u;B.d=k.d;const off=k.d>4.8,ry=k.y;
  const yf=ground(p.x+fx*HB,p.y+.5,p.z+fz*HB,2.6),yr=ground(p.x-fx*HB,p.y+.5,p.z-fz*HB,2.6),yc=ground(p.x,p.y+.3,p.z,2.6);
  let gy=null;if(yf!==null&&yr!==null)gy=Math.max((yf+yr)/2,yc===null?-1e9:yc-.12);else if(yc!==null)gy=yc;
  const comp=REST-(gy===null?9:p.y-gy),was=B.ground;B.ground=comp>-.13;
  const slope=yf!==null&&yr!==null?Math.atan2(yf-yr,HB*2):0;B.slope=mix(B.slope,slope,.2);
  let vf=v.x*fx+v.z*fz,vr=-v.x*fz+v.z*fx;
  if(B.ground){
   if(!was){B.landed=Math.min(1,Math.abs(v.y-vf*Math.tan(slope))/6);B.dipV-=B.landed*2.6;if(B.airT>.28){B.jumps++;B.best=Math.max(B.best,B.airT);B.airEvt=1}}B.airT=0;
   const vn=v.y-vf*Math.tan(slope);v.y+=Math.max(0,Math.max(0,comp)*165-vn*17+(comp>0?GR:0))*dt;
   /* smooth cruise: rolls along by itself, Accelerate goes faster, Brake stops and stays stopped */
   const back=c.rev&&!c.gas;if(c.brake&&vf<.6||back)B.hold=true;if(c.gas)B.hold=false;
   let vt=(c.gas?17.5:9.2)+G.paved(B.s)*1.5,km=0;for(let q=1;q<10;q++){const a=G.ahead(B.road,B.s,q*3.4-1),b=G.ahead(B.road,B.s,q*3.4+1);const kk=Math.abs(wrap(b.h-a.h))/2;if(kk>km)km=kk}
   vt=Math.min(vt,Math.sqrt((c.gas?5.6:3.6)/Math.max(km,.002)));if(off)vt=Math.min(vt,6);if(c.auto)vt=Math.min(vt,8);
   vt*=1-clamp(B.slope*.9,-.28,.34);if(c.block!==undefined)vt=Math.min(vt,c.block);if(c.slow!==undefined)vt=Math.min(vt,c.slow);if(c.brake||B.hold||c.stop)vt=0;const rv=back&&!c.brake&&vf<.35&&(B.road.i>0||B.s>B.road.s0+4);if(rv)vt=-2.5;
   const want=clamp((vt-vf)*1.15,c.brake||back&&vf>.35?-7:c.stop?-3:c.block!==undefined?-6:-2.2,c.gas?3.1:1.9);B.cmd+=(want-B.cmd)*(1-Math.exp(-(want<B.cmd?9:3.2)*dt));
   vf+=B.cmd*dt;if(vt>=0&&(vf<0?(vf=Math.min(0,vf+5*dt),false):false))vf=0;if(vt===0&&Math.abs(vf)<.12)vf=0;B.throttle=clamp(B.cmd/3+(c.gas?.35:0),0,1);
   const g=TOPS.findIndex(t=>vf<t*.8);B.gear=g<0?5:g+1;vr*=Math.exp(-9*dt);
  }else B.airT+=dt;
  B.rpm+=(clamp(vf/TOPS[B.gear-1],0,1.05)-B.rpm)*.15;
  /* steering: tilt moves you across the road; a gentle guide follows the bends */
  const tilt=c.auto?0:c.block!==undefined&&c.steer>0?0:c.steer;if(c.auto)B.lane=mix(B.lane,B.home??-1.5,.02);else if(c.block!==undefined)B.lane=mix(B.lane,-2.1,.06);else if(Math.abs(tilt)>.07)B.lane=clamp(B.u+tilt*.35,-2.6,2.6);
  const q=G.ahead(B.road,B.s,4.8+Math.max(0,vf)*.6),e=wrap(Math.atan2(q.x+Math.cos(q.h)*B.lane-p.x,-(q.z+Math.sin(q.h)*B.lane-p.z))-B.yaw);
  const us=tilt*(tilt*B.u>0?1-sst(1.6,3.0,Math.abs(B.u)):1);
  const st=clamp(us*.62+clamp(e*2,-1,1)*(1-.6*Math.abs(us))+(Math.abs(B.u)>3.1?-Math.sign(B.u)*(Math.abs(B.u)-3.1)*.7:0),-1,1);
  B.steer+=(st-B.steer)*(1-Math.exp(-6.5*dt));
  const q0=G.at(B.s);if(vf<-.03)B.lane=clamp(B.lane+tilt*dt*1.6,-2.6,2.6);const rate=vf<-.03?clamp(wrap(q0.h+clamp((B.u-B.lane)*.22,-.35,.35)-B.yaw)*1.5,-.5,.5)*Math.min(1,-vf/1.2):B.steer*Math.min(1,Math.max(0,vf)/2.6)*1.7/(1+Math.max(0,vf)*.06)*(B.ground?1:.3);B.rate=rate;B.yaw+=rate*dt;
  const nx=Math.sin(B.yaw),nz=-Math.cos(B.yaw);v.x=nx*vf-nz*vr;v.z=nz*vf+nx*vr;B.speed=Math.hypot(vf,vr);B.vf=vf;
  if(W){body.setLinvel(v,true);W.step();const t=body.translation(),q=body.linvel();p.x=t.x;p.y=t.y;p.z=t.z;v.x=q.x;v.y=q.y;v.z=q.z}
  else{v.y-=GR*dt;p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;const g=ground(p.x,p.y+1,p.z,4);if(g!==null&&p.y<g+.36){p.y=g+.36;v.y=Math.max(0,v.y)}}
  const tp=B.ground?slope:clamp(Math.atan2(v.y,Math.max(3,vf))*.75,-.6,.5);B.pitch+=(tp-B.pitch)*(1-Math.exp(-(B.ground?11:3.2)*dt));
  const tl=clamp(rate*Math.max(0,vf)/GR*1.2,-.6,.6);B.lean+=(tl-B.lean)*(1-Math.exp(-5.5*dt));
  B.dipV+=(-B.dip*190-B.dipV*15)*dt;B.dip=clamp(B.dip+B.dipV*dt,-.16,.1);
  B.vis=gy!==null?Math.max(gy,p.y-REST-.02):p.y-REST;
  if(!G.nextRoad(B.road)&&B.s>B.road.s1-26)B.done=true;
  if(p.y<ry-13||k.d>30||(off&&B.speed<.3&&!B.hold))B.lost+=p.y<ry-13||k.d>30?1:dt*.7;else if(k.d>10.5)B.lost+=dt*(G.riverAt(p.x,p.z).d<5.5?1.1:.4);else B.lost=Math.max(0,B.lost-dt);
 };
 return B};
}
