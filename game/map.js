/* MAP: small live map while riding, and a full map where a route can be picked */
{
const P=G.path;let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(let i=0;i<P.N;i++){bx0=Math.min(bx0,P.x[i]);bx1=Math.max(bx1,P.x[i]);bz0=Math.min(bz0,P.z[i]);bz1=Math.max(bz1,P.z[i])}
const COL=r=>r.dir==='up'?'#ff8a1f':r.dir==='down'?'#1fa56a':'#fff';
const line=(g,r,f)=>{g.beginPath();for(let i=r.i0;i<=r.i1;i+=4)g.lineTo(...f(P.x[i],P.z[i]));g.lineTo(...f(P.x[r.i1],P.z[r.i1]))};
const prep=c=>{const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round';return[g,w,h]};
const me=(g,x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*.85,s);g.lineTo(0,s*.5);g.lineTo(-s*.85,s);g.closePath();g.fillStyle='#e2412f';g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fill();g.restore()};
/* round heading-up map */
G.miniMap=(c,b)=>{const[g,w]=prep(c),m=w/2,k=w/330;g.save();g.beginPath();g.arc(m,m,m,0,7);g.clip();g.fillStyle='#7ccf5a';g.fillRect(0,0,w,w);const ca=Math.cos(-b.yaw),sa=Math.sin(-b.yaw),f=(x,z)=>{const X=(x-b.p.x)*k,Y=(z-b.p.z)*k;return[m+X*ca-Y*sa,m*1.3+X*sa+Y*ca]};
 const rt=G.route();for(const p of[0,1])for(const r of G.roads){const on=rt.includes(r);line(g,r,f);g.lineWidth=p?(on?6:4):(on?10:7);g.strokeStyle=p?(on?(r.dir?COL(r):'#ffd23e'):'#e9e2cf'):'#2f2a4a88';g.stroke()}
 for(const q of G.pals||[]){let[x,y]=f(q.x,q.z);const dx=x-m,dy=y-m,d=Math.hypot(dx,dy),e=m-9;if(d>e){x=m+dx/d*e;y=m+dy/d*e}g.beginPath();g.arc(x,y,d>e?4.5:6.5,0,7);g.fillStyle=q.c;g.strokeStyle='#2f2a4a';g.lineWidth=2.5;g.stroke();g.fill()}
 g.restore();me(g,m,m*1.3,0,8)};
/* the full map lies on its side: start on the left, Tumling on the right */
G.fullMap=(c,b)=>{const[g,w,h]=prep(c),k=(w-110)/(bz1-bz0),kx=Math.min((h-128)/(bx1-bx0),k*2.3),F=(x,z)=>[48+(bz1-z)*k,h/2+(x-(bx0+bx1)/2)*kx];
 /* rivers and waterfalls */ g.lineWidth=6;g.strokeStyle='#4fc3e8';for(const r of G.rivers){g.beginPath();r.p.forEach((v,i)=>i%3||g.lineTo(...F(v[0],v[2])));g.stroke()}
 {const L=G.rail;for(const[w,c,d]of[[5,'#2f2a4a',[]],[2.5,'#fff3da',[4,4]]]){g.beginPath();for(let i=L.A0;i<L.A1;i+=3){const q=F(L.x[i],L.z[i]);g.lineTo(...q)}g.lineCap='butt';g.setLineDash(d);g.lineWidth=w;g.strokeStyle=c;g.stroke()}g.setLineDash([]);g.lineCap='round'}
 const rt=G.route();for(const r of G.roads){const on=rt.includes(r);line(g,r,F);g.lineWidth=on?13:9;g.strokeStyle='#2f2a4a';g.stroke();g.lineWidth=on?8:5;g.strokeStyle=on?(r.dir?COL(r):'#ffd23e'):'#d9cfb4';g.stroke()}
 g.textBaseline='middle';const t=(s,x,y,a,big)=>{g.font=`${big?800:600} ${big?17:14}px 'Baloo 2',system-ui,sans-serif`;g.textAlign=a;g.lineWidth=5;g.strokeStyle='#fdf2dc';g.strokeText(s,x,y);g.fillStyle='#2f2a4a';g.fillText(s,x,y)};
 const dot=(x,y,c)=>{g.beginPath();g.arc(x,y,7,0,7);g.fillStyle=c;g.strokeStyle='#2f2a4a';g.lineWidth=3;g.fill();g.stroke()};
 const S=F(P.x[0],P.z[0]),e=G.road('C').i1,E=F(P.x[e],P.z[e]);dot(...S,'#fff');dot(...E,'#e2412f');for(const f of G.falls){const[x,y]=F(f.x,f.z);g.beginPath();g.moveTo(x,y-9);g.quadraticCurveTo(x+8,y+3,x,y+6);g.quadraticCurveTo(x-8,y+3,x,y-9);g.fillStyle='#2aa3dc';g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.fill()}t('Tonglu',S[0],S[1]+22,'center',1);t('Tumling',E[0]-4,E[1]+22,'center',1);
 const hit=[];for(const r of G.roads)if(r.dir){let q=r.i0;for(let i=r.i0;i<r.i1;i++)if(Math.abs(P.x[i])>Math.abs(P.x[q]))q=i;const p=F(P.x[q],P.z[q]),sd=Math.sign(P.x[q]);hit.push({r,x:p[0],y:p[1],sd})}
 {const L=G.rail,i=(L.A0+L.ac)>>1,q=F(L.x[i],L.z[i]);g.beginPath();g.arc(q[0]-4,q[1]-24,7,0,7);g.fillStyle='#2f2a4a';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke()}
 for(const o of G.spots){const q=G.at(o.kind==='chai'?o.at:o.s),n=o.kind==='chai'?-13:13,[x,y]=F(q.x-Math.sin(q.h)*0,q.z),Y=y+n*(rt.includes(o.road)?1:.8);g.beginPath();g.arc(x,Y,o.kind==='chai'?6:7,0,7);const got=G.has&&G.has(o.id);g.fillStyle=o.kind==='chai'?'#b5652b':got?'#ffd23e':'#fff';g.strokeStyle='#2f2a4a';g.lineWidth=2;g.fill();g.stroke();if(o.kind==='photo'){g.beginPath();g.arc(x,Y,2.6,0,7);g.fillStyle='#2b8fe8';g.fill()}else{g.fillStyle='#fff3da';g.fillRect(x-2.5,Y-2.5,5,5)}}
 {let y=h-71;for(const[c,l]of[['#b5652b','Chai stop'],['#fff','Viewpoint'],['#2aa3dc','Waterfall'],['#2f2a4a','Toy train']]){g.beginPath();g.arc(20,y,6,0,7);g.fillStyle=c;g.strokeStyle='#2f2a4a';g.lineWidth=2;g.fill();g.stroke();t(l,33,y+1,'left');y+=19}}
 for(const q of G.pals||[]){const[x,y]=F(q.x,q.z);dot(x,y,q.c);t(q.n,x,y-17,'center')}
 me(g,...F(b.p.x,b.p.z),b.yaw+Math.PI/2,9);return hit};
}
