/* ANIMALS: yaks, a goat herd that crosses the road, monkeys on the hairpin walls, and one hidden red panda on every ride */
{
const {clamp,mix,sst,rnd}=G,K=G.K,V3=THREE.Vector3,J=a=>K.join(a);
const ball=(r,c,x,y,z,s=[1,1,1],d=1,sh=.15,rx=0)=>K.mv(K.paint(new THREE.IcosahedronGeometry(r,d),c,0,sh,3),x,y,z,rx,0,0,s);
const leg=(x,z,h,r,c,f)=>[K.cyl(r,r*.85,h,9,c,x,h/2,z),K.box(r*2.1,r*1.2,r*2.4,f,x,r*.5,z-r*.3)];
/* all of them face -z */
const goat=(c,p)=>({body:J([K.mv(K.paint(new THREE.CapsuleGeometry(.2,.42,5,12),c,0,.22,3),0,.62,0,Math.PI/2,0,0,[1,1,1.08]),ball(.15,p,.08,.7,.16,[1.2,.9,1.3]),K.tube([0,.7,-.28],[0,.98,-.46],.09,c,8,.075),ball(.115,c,0,1.04,-.54,[.85,.95,1.35],2),ball(.06,'#f3d9c4',0,1.0,-.68,[1,.9,.8]),K.tube([0,.98,-.62],[0,.84,-.64],.03,p,5,.006),...[-1,1].flatMap(s=>[K.tube([s*.05,1.13,-.5],[s*.09,1.32,-.36],.026,'#6a5566',6,.01),K.tube([s*.08,1.07,-.48],[s*.2,1.0,-.46],.035,c,6,.012),ball(.02,'#2a1d33',s*.085,1.07,-.6,[1,1,1],0)]),K.tube([0,.72,.32],[0,.86,.42],.035,c,5,.02)]),a:J([...leg(-.11,-.22,.45,.045,c,'#4a3b48'),...leg(.11,.22,.45,.045,c,'#4a3b48')].map(g=>K.mv(g,0,-.45,0))),b:J([...leg(.11,-.22,.45,.045,c,'#4a3b48'),...leg(-.11,.22,.45,.045,c,'#4a3b48')].map(g=>K.mv(g,0,-.45,0)))});
const yak=()=>({body:J([K.mv(K.paint(new THREE.CapsuleGeometry(.52,.85,6,16),'#4a3036',0,.25,3),0,1.18,0,Math.PI/2),ball(.46,'#54363a',0,1.52,-.38,[1,.8,1.05],2),...Array.from({length:18},(_,i)=>{const u=i/18*6.283,x=Math.cos(u)*.5,z=Math.sin(u)*.95;return K.mv(K.paint(new THREE.ConeGeometry(.2,.75,5),i%2?'#3a242c':'#452c33',0,.2,3),x,.72,z,Math.PI,0,0)}),...[[-.27,-.6],[.27,-.6],[-.27,.6],[.27,.6]].flatMap(([x,z])=>leg(x,z,.5,.11,'#3a242c','#241720')),
  K.box(1.06,.07,.78,'#e2412f',0,1.71,.12),...[-1,1].map(s=>K.box(.07,.52,.78,'#e2412f',s*.52,1.46,.12)),...[-1,1].map(s=>K.box(.08,.09,.8,'#ffc02e',s*.53,1.42,.12)),...[-1,1].map(s=>K.box(.08,.09,.8,'#3f86f0',s*.53,1.26,.12)),K.tube([0,1.35,1.0],[0,.75,1.2],.05,'#3a242c',7,.12)]),
 head:J([K.tube([0,.05,.25],[0,-.05,-.12],.24,'#4a3036',12,.2),ball(.25,'#4a3036',0,-.08,-.26,[.9,.95,1.25],2),ball(.15,'#e9d9cf',0,-.17,-.5,[1,.8,.7],2),ball(.2,'#5d3d40',0,.12,-.16,[1.1,.8,1]),...[-1,1].flatMap(s=>[K.tube([s*.17,.1,-.2],[s*.46,.14,-.22],.055,'#fff3da',9,.045),K.tube([s*.46,.14,-.22],[s*.58,.44,-.26],.045,'#fff3da',9,.012),K.tube([s*.2,.0,-.14],[s*.4,-.08,-.1],.06,'#3a242c',7,.02),ball(.032,'#1d1420',s*.19,-.02,-.42,[1,1,1],1)]),K.tube([-.22,-.2,.02],[.22,-.2,.02],.035,'#ffc02e',8),K.cyl(.05,.08,.12,10,'#ffc02e',0,-.32,.0)])});
const monkey=()=>({body:J([ball(.2,'#b98a5e',0,.24,0,[.95,1.2,.9],2,.25),ball(.13,'#e3c39c',0,.24,-.1,[.9,1.2,.6],1),...[-1,1].flatMap(s=>[K.tube([s*.15,.36,-.04],[s*.15,.06,-.2],.05,'#b98a5e',8,.038),K.tube([s*.12,.1,.02],[s*.17,.16,-.2],.07,'#a97c52',8,.05),ball(.05,'#d98f78',s*.17,.05,-.24,[.9,.6,1.4],0)]),K.tube([0,.1,.16],[.16,.02,.34],.032,'#a97c52',6,.026),K.tube([.16,.02,.34],[.3,-.2,.3],.028,'#a97c52',6,.02)]),
 head:J([ball(.155,'#b98a5e',0,.06,0,[1,1,.95],2),ball(.115,'#f0a890',0,.03,-.075,[1,.95,.65],2),ball(.06,'#f4bfa6',0,-.02,-.14,[1.05,.75,.7],1),...[-1,1].flatMap(s=>[ball(.05,'#f0a890',s*.15,.07,0,[.5,1,.9],1),ball(.02,'#2a1d33',s*.045,.065,-.145,[1,1.2,.6],0)])])});
const OR='#c8541f',BK='#2a1a22',WH='#fff3e2';
const pandaHead=()=>J([ball(.2,OR,0,0,0,[1.12,.92,.95],2,.1),ball(.1,WH,0,-.06,-.155,[1.05,.75,.75],2,0),ball(.03,BK,0,-.035,-.235,[1.2,.8,.8],1),...[-1,1].flatMap(s=>[ball(.085,WH,s*.17,.17,.0,[.9,1.1,.45],1,0),ball(.05,OR,s*.165,.16,-.02,[.9,1.1,.5],1),ball(.05,WH,s*.09,.07,-.165,[1,.7,.5],1,0),ball(.05,WH,s*.16,-.05,-.1,[.7,1,.8],1,0),ball(.024,BK,s*.075,.015,-.185,[1,1.15,.7],1),K.tube([s*.1,.0,-.175],[s*.13,-.11,-.13],.022,OR,5)])]);
const tail=()=>J(Array.from({length:7},(_,i)=>ball(.105-.004*i,i%2?'#e9a56a':OR,Math.sin(i*.35)*.1,.03+i*.035,.1+i*.105,[1,1,.85],1,.05)));
const pandaSit=()=>J([ball(.24,OR,0,.26,.05,[.95,.9,1.25],2),ball(.17,BK,0,.18,-.06,[1.05,.9,1.2],1),...[[-.14,-.18],[.14,-.18],[-.15,.2],[.15,.2]].map(([x,z])=>K.tube([x,.22,z],[x,.03,z-.03],.065,BK,8,.06))]);
const pandaUp=()=>J([ball(.23,OR,0,.42,.04,[.92,1.35,.85],2),ball(.18,BK,0,.42,-.06,[.95,1.45,.75],2,0),...[-1,1].flatMap(s=>[K.tube([s*.11,.2,0],[s*.13,.03,-.05],.08,BK,8,.07),K.tube([s*.17,.6,-.04],[s*.33,.86,-.14],.062,BK,8,.055)])]);
const stump=()=>J([K.mv(K.paint(new THREE.CylinderGeometry(.42,.52,.62,14),'#96613f',0,.25,1),0,.2,0),K.cyl(.38,.38,.05,14,'#f0cf9d',0,.52,0),ball(.3,'#5cb83a',-.25,.46,.12,[1.2,.35,1]),ball(.2,'#7cc83e',.28,.36,.22,[1,.5,1])]);

const spotAt=(s,u)=>{const q=G.at(s);return[q.x+Math.cos(q.h)*u,q.z+Math.sin(q.h)*u]},soft=k=>k!=='up'&&k!=='drop'&&k!=='river';
/* flat places beside the road, spread over the whole state */
const places=(n,u0,ph)=>{const o=[];for(const r of G.roads){if(r.exit)continue;const m=Math.max(1,Math.round(r.len/900*n));for(let i=0;i<m;i++){const s0=r.s0+r.len*(i+.5+ph)/(m+.6);for(let d=0;d<80;d+=6){const s=s0+d;if(s>r.s1-20)break;const z=G.secAt(s),sd=soft(z.R)?1:soft(z.L)?-1:0;if(!sd||z[sd>0?'R':'L']==='village')continue;const[x,Z]=spotAt(s,u0*sd);if(G.nearest(x,Z).d>5.6&&G.free(x,Z)&&Math.abs(G.H(x,Z)-G.at(s).y)<2.2){o.push([r,s,u0*sd]);break}}}}return o};

G.buildAnimals=scene=>{const REG=G.region,spots=places(1.6,7,.1);{const l=spots.map(([,s,u])=>spotAt(s,u));G.solid.push(...l.map(q=>[q[0],q[1],2.2]))}
 const mk=(g,sh=true)=>{const m=new THREE.Mesh(g,G.mat);m.castShadow=sh;m.receiveShadow=true;return m},place=(s,u)=>{const q=G.at(s),x=q.x+Math.cos(q.h)*u,z=q.z+Math.sin(q.h)*u;return[x,Math.abs(u)<5.6?q.y:G.H(x,z),z,q]};
 const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 /* yaks graze in the meadows and stand on the passes */
 const cl=(n,f)=>G.clay(n)?f(n):null,yg=G.clay('yakbody')?{body:G.clay('yakbody'),head:G.clay('yakhead')}:yak(),yaks=[];for(const[,s,u]of(REG.id==='sikkim'||REG.id==='arunachal'||REG.id==='kashmir')?places(2.4,9.6,.3).filter(q=>G.at(q[1]).y>(REG.id==='kashmir'?120:200)||REG.id==='sikkim'&&G.at(q[1]).y>180):[]){const r=(s*.37)%6;const[x,y,z,q]=place(s,u);if(!G.free(x,z))continue;const g=new THREE.Group(),h=mk(yg.head);h.position.set(0,1.42,-.95);g.add(mk(yg.body),h);g.position.set(x,y-.03,z);g.rotation.y=-q.h+r;scene.add(g);yaks.push({g,h,p:rnd()*9,k:0,s});G.near.push([g,g.position,170])}
 /* monkeys on the walls */
 const mg=G.clay('monkeybody')?{body:G.clay('monkeybody'),head:G.clay('monkeyhead')}:monkey(),mon=[];for(const o of G.sections)if(/bend|Hairpin/.test(o.name||'')&&(o.s0/90|0)%2===0){let m=0,bi=0,sg=1;for(let i=o.s0/2|0;i<(o.s0+o.l+14)/2;i++){const a=G.path.h[i-2],b=G.path.h[i+2],k=Math.atan2(Math.sin(b-a),Math.cos(b-a));if(Math.abs(k)>m){m=Math.abs(k);bi=i;sg=-Math.sign(k)}}
  [-6.4,-5.1,3.6].forEach((d,j)=>{const[x,,z,q]=place(bi*2+d,sg*5.25);if(!G.free(x,z))return;const g=new THREE.Group(),h=mk(mg.head,false),e=j===1?.72:1;h.position.set(0,.5,-.03);g.add(mk(mg.body),h);g.scale.setScalar(e*1.15);g.position.set(x,q.y+.77,z);g.rotation.y=-q.h+(sg>0?Math.PI/2:-Math.PI/2);scene.add(g);mon.push({g,h,y:q.y+.77,p:rnd()*9,j:0,met:0});G.near.push([g,g.position,95])})}
 /* one herd, used at whichever crossing comes next */
 const gg=G.clay('goat0body')?[0,1,2].map(i=>({body:G.clay('goat'+i+'body'),a:G.clay('goat'+i+'a'),b:G.clay('goat'+i+'b')})):[goat('#fff6e8','#e6d3bd'),goat('#8a5a40','#fff3e2'),goat('#4d4152','#e6d3bd')],herd=[0,1,0,2,0,1,0,2].map((k,i)=>{const g=new THREE.Group(),a=mk(gg[k].a),b=mk(gg[k].b);a.position.y=b.position.y=.45;g.add(mk(gg[k].body),a,b);g.scale.setScalar(i%3===2?.72:1.04);g.visible=false;scene.add(g);return{g,a,b,i}});
 const sites=places(.9,7,.55).map(([road,s])=>({road,s})).filter(o=>soft(G.secAt(o.s).L)&&soft(G.secAt(o.s).R));G.gates=[];for(const o of sites){o.gate={road:o.road,s:o.s,closed:false,pad:6};G.gates.push(o.gate);o.on=false;o.t=0}
 let site=null;const setSite=o=>{site=o;o.u=herd.map((_,i)=>-(6.9+(i%3)*1.0+rnd()*.5));for(const h of herd)h.g.visible=true};
 /* the red panda */
 const pd=new THREE.Group(),sit=new THREE.Group(),up=new THREE.Group(),hd=mk(G.clay('pandahead')||pandaHead()),tl=mk(G.clay('pandatail')||tail());sit.add(mk(G.clay('pandasit')||pandaSit()));up.add(mk(G.clay('pandaup')||pandaUp()));up.visible=false;tl.position.set(0,.2,.18);const top=new THREE.Group();top.position.y=.54;top.add(sit,up,hd,tl);pd.add(mk(stump()),top);pd.scale.setScalar(1.6);pd.visible=false;scene.add(pd);
 const A=G.animals={found:false,near:false,spot:null,hint:0,yaks,mon,herd,sites,spots,pd,
  reset(pick){for(const o of sites){o.on=o.done=false;o.t=0;o.gate.closed=false}site=null;for(const h of herd)h.g.visible=false;const l=spots.length?spots:[[G.roads[0],40,7]];A.spot=l[pick===undefined?Math.floor(Math.random()*l.length):pick%l.length];A.found=A.near=false;A.hint=0;A.f=0;const[x,y,z,q]=place(A.spot[1],A.spot[2]);pd.position.set(x,y-.06,z);pd.rotation.y=-q.h+Math.sign(A.spot[2])*(Math.PI/2-.5);sit.visible=true;up.visible=false}};
 G.stepAnimals=(dt,t,b,wave,say,snd,toast)=>{let slow;
  /* goats */
  let n=null;for(const o of sites)if(o.road===b.road&&!o.done){const D=(o.s-b.s)*b.dir;if(D>-14&&D<150)n=o}
  if(n&&site!==n)setSite(n);
  if(site){const o=site,D=(o.s-b.s)*b.dir;if(b.road!==o.road||D<-150){for(const h of herd)h.g.visible=false;site=null}else{
    if(!o.on&&!o.done&&D<44&&D>4){o.on=true;o.t=0;snd.bleat();say('Meh! Meh!',herd[2].g,1.6)}
    let busy=false,left=0;if(o.on){o.t+=dt;if((o.bl=(o.bl||1.4)-dt)<0){o.bl=1.3+rnd()*1.6;snd.bleat()}}
    for(const h of herd){let m=0,u=o.u[h.i];const end=7+(h.i%4)*.75;if(o.on&&o.t>h.i*.5){const stare=h.i===4&&u>-1.4&&u<-.9&&(o.st=(o.st||0)+dt)<1.5;if(u<end&&!stare){m=(1.75+(h.i%3)*.18)*(wave>.4||G.hornT>0?1.7:1);u+=m*dt}else if(stare)h.look=1}o.u[h.i]=u;if(u<end&&o.on)left++;if(Math.abs(u)<4.3&&o.on)busy=true;
     const[x,y,z,q]=place(o.s+((h.i*37)%7-3)*.55,u);h.g.position.set(x,y+Math.abs(Math.sin(t*9+h.i))*(m?.035:0),z);const face=stareYaw(h,m,q,b);h.g.rotation.y+=angle(face,h.g.rotation.y)*Math.min(1,dt*6);h.g.rotation.x=m?0:u>=end||!o.on?.12*sst(-.2,.5,Math.sin(t*.8+h.i*2)):0;const w=m?Math.sin(t*11+h.i*1.7)*.55:0;h.a.rotation.x=w;h.b.rotation.x=-w}
    o.gate.closed=busy;if(busy&&D>1&&D<44)slow=Math.sqrt(3.4*Math.max(0,D-7.5));if(o.on&&!left){o.done=true;o.on=false;o.gate.closed=false}}}
  /* yaks */
  for(const y of yaks){if(!y.g.visible)continue;const d=Math.hypot(y.g.position.x-b.p.x,y.g.position.z-b.p.z),g=d<20?0:sst(-.1,.4,Math.sin(t*.35+y.p));y.k=mix(y.k,g,dt*1.6);const f=angle(Math.atan2(-(b.p.x-y.g.position.x),-(b.p.z-y.g.position.z)),y.g.rotation.y);y.h.rotation.set(-y.k*1.05+Math.sin(t*3+y.p)*.05*y.k,d<20?clamp(f,-.8,.8)*.9:Math.sin(t*.5+y.p)*.2,0);y.h.position.y=1.42-y.k*.22;if(d<16&&(y.b=(y.b||0)-dt)<0){y.b=2+rnd()*2;snd.cowbell()}}
  /* monkeys */
  for(const m of mon){if(!m.g.visible)continue;const dx=b.p.x-m.g.position.x,dz=b.p.z-m.g.position.z,d=Math.hypot(dx,dz),f=angle(Math.atan2(-dx,-dz),m.g.rotation.y);m.h.rotation.set(Math.sin(t*1.3+m.p)*.12,d<24?clamp(f,-1.3,1.3):Math.sin(t*.7+m.p)*.9,d<24?Math.sin(t*2+m.p)*.12:0);if(d<17&&wave>.5&&!m.met){m.met=1;m.j=.9;G.traffic.waves++;snd.monkey();say('Oo oo!',m.g,1.1)}if(d>60)m.met=0;m.j=Math.max(0,m.j-dt);m.g.position.y=m.y+Math.abs(Math.sin(m.j/.9*Math.PI*2))*.38}
  /* red panda */
  {const q=A.spot;A.near=false;const D=q?(q[1]-b.s)*b.dir:1e9,on=q&&q[0]===b.road&&D>-40&&D<170;pd.visible=!!on;if(on){const d=Math.hypot(pd.position.x-b.p.x,pd.position.z-b.p.z);A.near=d<21&&D>-2&&!A.found;if(D<62&&!A.hint&&!A.found){A.hint=1;snd.rustle();toast('Something is hiding here','Look at the roadside and wave')}
    if(A.near&&wave>.4){A.found=true;sit.visible=false;up.visible=true;snd.hey();toast('A red panda!','You spotted it')}
    A.f=mix(A.f,A.found?1:0,.12);const f=angle(Math.atan2(-(b.p.x-pd.position.x),-(b.p.z-pd.position.z)),pd.rotation.y);hd.position.set(0,mix(.44,.86,A.f)+Math.sin(t*2)*.008,mix(-.27,-.05,A.f));hd.rotation.set(0,clamp(f,-1.1,1.1)*.8,Math.sin(t*1.1)*.1);tl.rotation.y=Math.sin(t*1.7)*.35}}
  return slow};
 const stareYaw=(h,m,q,b)=>{if(h.look&&!m&&G.dbgT===undefined){const p=h.g.position;return Math.atan2(-(b.p.x-p.x),-(b.p.z-p.z))}return-q.h-Math.PI/2+(m?0:(h.i-3)*.5)};
};
}
