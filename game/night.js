/* NIGHT: stars, moon, headlight, town lights on the hills, lamp halos and fireflies */
{
const {clamp,mix,sst,rnd}=G,V3=THREE.Vector3;
G.buildNight=scene=>{const RR=G.hillR/1780;
 const p=[],c=[],z=[],put=(x,y,Z,s,col)=>{p.push(x,y,Z);const k=new THREE.Color(col);c.push(k.r,k.g,k.b);z.push(s)},warm=['#ffc56a','#ffdf9a','#ffb04a','#fff0c8'];
 /* hill towns: loose rows of lights that follow the slope */
 for(const[a,r,w,n]of[[-.62,2050,210,95],[.5,2150,240,110],[1.15,2300,300,120],[-1.4,2200,260,90],[2.3,2100,300,80],[-2.5,2250,280,80],[.05,2700,260,70]])for(let i=0;i<n;i++){const g=()=>(rnd()+rnd()+rnd()-1.5)/1.5,x=G.cx+Math.sin(a)*r*RR+g()*w*1.5,q=G.cz-Math.cos(a)*r*RR+g()*w;put(x,G.hillY(x-G.cx,q-G.cz)+7,q,20+rnd()*16,warm[i%4])}
 for(let i=0,k=0;i<G.farV.length&&k<150;i+=97){const v=G.farV[i];if(v[3]>90&&v[3]<430&&v[1]>G.minY-120){k++;put(v[0],v[1]+5,v[2],5.5+rnd()*3,warm[k%4])}}
 /* butter lamps around the pagodas, halos at stalls and gateways */
 for(const v of G.pagodas)for(let i=0;i<22;i++){const u=i/22*6.283;put(v[0]+Math.cos(u)*10.5,v[1]+5.2,v[2]+Math.sin(u)*10.5,2.6,'#ffb347');if(i<4)put(v[0]+Math.cos(u*5.5)*4.6,v[1]+8+i*4.6,v[2]+Math.sin(u*5.5)*4.6,4.5,'#ff9a3a')}
 const road=(s,u,h,k,col)=>{const q=G.at(s);put(q.x+Math.cos(q.h)*u,(Math.abs(u)<6?q.y:G.H(q.x+Math.cos(q.h)*u,q.z+Math.sin(q.h)*u))+h,q.z+Math.sin(q.h)*u,k,col)};
 for(const[,s,u]of G.stalls)for(let i=-2;i<3;i++)road(s+i*.95,u-Math.sign(u)*1.95,2.42,.85,'#ffcf7a');
 for(const r of G.roads)if(r.exit)for(const u of[-6,6])road(r.s0+46,u,5.4,2,'#ffbf5a');
 for(const h of G.homes)for(let i=0;i<2;i++)put(h[0]+(i-.5)*3,h[1]+1.9+i*2.2,h[2],1.5,warm[i]);
 if(G.gompa)for(let i=0;i<26;i++)put(G.gompa[0]+(rnd()-.5)*44,G.H(G.gompa[0],G.gompa[1])+3+rnd()*9,G.gompa[1]+(rnd()-.5)*34,2.4,'#ffb347');
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('sz',new THREE.Float32BufferAttribute(z,1));
 const U={nt:G.haze.nt,uT:G.wind,px:{value:400},uC:{value:new V3()}},frag='varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2)*.75+smoothstep(.34,.12,d);gl_FragColor=vec4(vC,a*vA);\n#include <colorspace_fragment>\n}';
 const lights=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float sz;attribute vec3 color;uniform float nt,uT,px;varying vec3 vC;varying float vA;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float d=-m.z;float s=px*sz/max(d,1.);gl_PointSize=clamp(s,2.8,90.);vA=nt*(.82+.18*sin(uT*3.+position.x))*clamp(s*1.1,.6,1.);}',fragmentShader:frag}));
 lights.frustumCulled=false;lights.renderOrder=3;scene.add(lights);
 const f=[],ph=[];for(let i=0;i<90;i++){f.push(rnd()*40,rnd(),rnd()*40);ph.push(rnd()*6.28)}const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(f,3));fg.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));
 const fly=new THREE.Points(fg,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float ph;uniform float nt,uT,px;uniform vec3 uC;varying vec3 vC;varying float vA;void main(){vec3 q=position;q.x+=sin(uT*.5+ph*3.)*1.6;q.z+=cos(uT*.43+ph*5.)*1.6;vec2 w=mod(q.xz-uC.xz,40.)-20.;vec3 P=vec3(uC.x+w.x,uC.y+.35+q.y*2.6+sin(uT*.8+ph)*.4,uC.z+w.y);vec4 m=modelViewMatrix*vec4(P,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*.13/max(-m.z,.6),2.,22.);vC=vec3(.72,1.,.28);vA=nt*pow(.5+.5*sin(uT*1.7+ph*4.),3.)*smoothstep(20.,13.,length(w))*smoothstep(1.6,3.2,length(w));}',fragmentShader:frag}));
 fly.frustumCulled=false;fly.renderOrder=3;scene.add(fly);
 const v=new V3(),B=G.night={lights,fly};
 /* every frame: headlight position relative to the camera, and what is worth drawing */
 G.stepNight=(b,cam,H,on)=>{const n=G.haze.nt.value,vis=n>.01;lights.visible=fly.visible=vis;if(!vis)return;U.px.value=H/(2*Math.tan(cam.fov*Math.PI/360));U.uC.value.set(b.p.x,b.vis,b.p.z);const y=b.yaw-(b.steer||0)*.12,cp=b.pitch-.1;v.set(b.p.x+Math.sin(b.yaw)*.72,b.vis+.98,b.p.z-Math.cos(b.yaw)*.72);G.haze.hlP.value.copy(v).sub(cam.position);G.haze.hlD.value.set(Math.sin(y)*Math.cos(cp),Math.sin(cp),-Math.cos(y)*Math.cos(cp))};
};
}
/* LAMPS: a red tail light that brightens under braking, and a warm glow around the headlight. For my bike and for every friend's */
{let tex=null;const glow=()=>{if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'#fff');r.addColorStop(.16,'#ffffffd0');r.addColorStop(.42,'#ffffff40');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);tex=new THREE.CanvasTexture(c);tex.userData={keep:1};return tex};
G.lamps=body=>{const mk=(col,x,y,z)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));s.position.set(x,y,z);s.renderOrder=5;s.visible=false;s.userData.pal=1;body.add(s);return s},tail=mk('#ff2a1c',0,.868,1.17),head=mk('#ffe2a6',0,.985,-.76);let k=0;
 return{tail,head,/* nt: how dark it is, br: braking, on: draw at all */step(dt,nt,br,on){k+=((br?1:0)-k)*(1-Math.exp(-14*dt));const a=on?Math.min(1,nt*.62+k*(.55+.4*nt)):0;tail.visible=a>.02;if(tail.visible){tail.material.opacity=a;const s=.2+.2*nt+.24*k;tail.scale.set(s*1.25,s,1)}const h=on?nt*.85:0;head.visible=h>.02;if(head.visible){head.material.opacity=h;head.scale.setScalar(.62)}},off(){body.remove(tail,head);tail.material.dispose();head.material.dispose()}}};}
