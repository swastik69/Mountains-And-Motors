/* MAP: a small live map while riding, and a full map of the state */
G.mods.push(()=>{
const P=G.path,[bx0,bx1,bz0,bz1]=G.bounds,exits=r=>r.exit;
const COL=r=>r.exit?'#e2503f':r.go==='up'?'#ff8a1f':r.go==='down'?'#12b05f':r.i===0?'#ffd23e':'#fff';
const line=(g,r,f)=>{g.beginPath();for(let i=r.i0;i<=r.i1;i+=4)g.lineTo(...f(P.x[i],P.z[i]));g.lineTo(...f(P.x[r.i1],P.z[r.i1]))};
const prep=c=>{const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round';return[g,w,h]};
const me=(g,x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*.85,s);g.lineTo(0,s*.5);g.lineTo(-s*.85,s);g.closePath();g.fillStyle='#e2412f';g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fill();g.restore()};
/* roads near the rider only, so the small map stays cheap */
const near=(b,R)=>G.roads.filter(r=>{for(let i=r.i0;i<=r.i1;i+=20)if(Math.abs(P.x[i]-b.p.x)<R&&Math.abs(P.z[i]-b.p.z)<R)return true;return false}),part=(g,r,b,R,f)=>{g.beginPath();let on=false;for(let i=r.i0;i<=r.i1;i+=3){const e=Math.abs(P.x[i]-b.p.x)<R&&Math.abs(P.z[i]-b.p.z)<R;if(e){const q=f(P.x[i],P.z[i]);on?g.lineTo(...q):g.moveTo(...q)}on=e}};
G.miniMap=(c,b)=>{const[g,w]=prep(c),m=w/2,k=w/330,R=300;g.save();g.beginPath();g.arc(m,m,m,0,7);g.clip();g.fillStyle=G.region.pal.g[1];g.fillRect(0,0,w,w);const ca=Math.cos(-b.yaw),sa=Math.sin(-b.yaw),f=(x,z)=>{const X=(x-b.p.x)*k,Y=(z-b.p.z)*k;return[m+X*ca-Y*sa,m*1.3+X*sa+Y*ca]};
 g.fillStyle=g.strokeStyle='#4fb8dc';for(const r of G.rivers){let on=false;g.beginPath();for(let i=0;i<r.n;i+=5){const v=r.p[i],e=Math.abs(v[0]-b.p.x)<R&&Math.abs(v[2]-b.p.z)<R;if(e){const q=f(v[0],v[2]);on?g.lineTo(...q):g.moveTo(...q)}on=e}g.lineWidth=Math.max(5,r.w*2*k);g.stroke()}
 for(const L of G.lakes)if(Math.hypot(L.x-b.p.x,L.z-b.p.z)<L.rx+R){g.beginPath();for(let i=0;i<28;i++){const a=i/28*6.283,q=1+(L.wob||.12)*(Math.sin(a*3+L.x)+.6*Math.sin(a*5+1.3))*.6;g.lineTo(...f(L.x+Math.cos(a)*L.rx*q,L.z+Math.sin(a)*L.rz*q))}g.fill()}
 const l=near(b,R);for(const p of[0,1])for(const r of l){part(g,r,b,R,f);g.lineWidth=(p?5:9)-(r.go?1:0);g.strokeStyle=p?COL(r):'#2f2a4a99';g.stroke()}
 for(const q of G.pals||[]){let[x,y]=f(q.x,q.z);const dx=x-m,dy=y-m,d=Math.hypot(dx,dy),e=m-9;if(d>e){x=m+dx/d*e;y=m+dy/d*e}g.beginPath();g.arc(x,y,d>e?4.5:6.5,0,7);g.fillStyle=q.c;g.strokeStyle='#2f2a4a';g.lineWidth=2.5;g.stroke();g.fill()}
 g.restore();me(g,m,m*1.3,0,8)};
/* the full map lies on its side so that it fills a wide screen: the start on the left, the camp on the right */
G.fullMap=(c,b)=>{const[g,w,h]=prep(c),x0=bx0-60,x1=bx1+60,z0=bz0-40,z1=bz1+40,kz=(w-70)/(z1-z0),kx=Math.min((h-46)/(x1-x0),kz*1.7),kk=Math.min(kz,kx*1.7),F=(x,z)=>[35+(z1-z)*kk+(w-70-(z1-z0)*kk)/2,h/2+(x-(x0+x1)/2)*kx];
 g.fillStyle=G.region.pal.g[1];g.globalAlpha=.55;g.fillRect(0,0,w,h);g.globalAlpha=1;
 g.strokeStyle=g.fillStyle='#4fb8dc';for(const r of G.rivers){g.beginPath();for(let i=0;i<r.n;i+=4)g.lineTo(...F(r.p[i][0],r.p[i][2]));g.lineWidth=Math.max(5,r.w*2*kx);g.stroke()}
 for(const L of G.lakes){g.beginPath();for(let i=0;i<40;i++){const a=i/40*6.283,q=1+(L.wob||.12)*(Math.sin(a*3+L.x)+.6*Math.sin(a*5+1.3))*.6;g.lineTo(...F(L.x+Math.cos(a)*L.rx*q,L.z+Math.sin(a)*L.rz*q))}g.fill()}
 for(const p of[0,1])for(const r of G.roads){line(g,r,F);g.lineWidth=p?(r.exit?4:6):(r.exit?8:10);g.strokeStyle=p?COL(r):'#2f2a4a';g.stroke()}
 g.textBaseline='middle';const box=[],t=(s,x,y,a,big)=>{g.font=`${big?800:600} ${big?16:13}px 'Baloo 2',system-ui,sans-serif`;const tw=g.measureText(s).width;x=Math.max(a==='center'?tw/2+4:4,Math.min(x,w-(a==='center'?tw/2:tw)-4));const L=a==='center'?x-tw/2:x;for(const q of box)if(L<q[1]&&L+tw>q[0]&&Math.abs(y-q[2])<15)return;box.push([L-3,L+tw+3,y]);g.textAlign=a;g.lineWidth=5;g.strokeStyle='#fdf2dc';g.strokeText(s,x,y);g.fillStyle='#2f2a4a';g.fillText(s,x,y)};
 const dot=(x,y,c,r=7)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.strokeStyle='#2f2a4a';g.lineWidth=2.5;g.fill();g.stroke()};
 for(const f of G.falls)dot(...F(f.x,f.z),'#2aa3dc',5);for(const f of G.greats||[])dot(...F(f.x,f.z),'#2aa3dc',6);
 for(const o of G.spots){const q=G.at(o.s);dot(...F(q.x,q.z),o.kind==='chai'?'#b5652b':G.has&&G.has(o.id)?'#ffd23e':'#fff',o.kind==='chai'?5.5:6)}
 const E=G.roads.find(r=>r.exit),q=F(P.x[E.i0],P.z[E.i0]);dot(...q,'#e2412f',8);t('Camp',q[0],q[1]+17,'center',1);for(const r of G.roads)if(r.exit){const e=F(P.x[r.i1],P.z[r.i1]);t(G.REG[r.exit].name,e[0],e[1]-2,'center')}
 for(const v of G.villages){const e=F(v.x,v.z);t(v.name,e[0]+9,e[1]-10,'left')}
 {const mn=G.roads.filter(r=>!r.exit&&!r.go);for(const r of mn){const i=(r.i0+r.i1)>>1,e=F(P.x[i],P.z[i]);t(r.name,e[0],e[1]+13,'center')}}
 {let y=h-80;for(const[c,l]of[['#ff8a1f','Uphill road'],['#12b05f','Downhill road'],['#b5652b','Chai stop'],['#fff','Viewpoint'],['#2aa3dc','Waterfall']]){dot(16,y,c,5);t(l,27,y+1,'left');y+=17}}
 for(const q of G.pals||[]){const[x,y]=F(q.x,q.z);dot(x,y,q.c);t(q.n,x,y-15,'center')}
 me(g,...F(b.p.x,b.p.z),b.yaw+Math.PI/2,9)};
});
