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
 g.restore();me(g,m,m*1.3,0,8)};
G.fullMap=(c,b)=>{const[g,w,h]=prep(c),pad=34,k=Math.min((w-pad*2-40)/(bx1-bx0),(h-pad*2)/(bz1-bz0)),ox=w/2-(bx0+bx1)/2*k,oz=h/2-(bz0+bz1)/2*k,f=(x,z)=>[x*k+ox,z*k+oz];
 /* stretch sideways a little so the branches read clearly */ const kx=Math.min((w-130)/(bx1-bx0),k*2.1),F=(x,z)=>[(x-(bx0+bx1)/2)*kx+w/2,z*k+oz];
 const rt=G.route();for(const r of G.roads){const on=rt.includes(r);line(g,r,F);g.lineWidth=on?13:9;g.strokeStyle='#2f2a4a';g.stroke();g.lineWidth=on?8:5;g.strokeStyle=on?(r.dir?COL(r):'#ffd23e'):'#d9cfb4';g.stroke()}
 g.textBaseline='middle';const t=(s,x,y,a,big)=>{g.font=`${big?800:600} ${big?17:14}px 'Baloo 2',system-ui,sans-serif`;g.textAlign=a;g.lineWidth=5;g.strokeStyle='#fdf2dc';g.strokeText(s,x,y);g.fillStyle='#2f2a4a';g.fillText(s,x,y)};
 const dot=(x,y,c)=>{g.beginPath();g.arc(x,y,7,0,7);g.fillStyle=c;g.strokeStyle='#2f2a4a';g.lineWidth=3;g.fill();g.stroke()};
 const S=F(P.x[0],P.z[0]),e=G.road('C').i1,E=F(P.x[e],P.z[e]);dot(...S,'#fff');dot(...E,'#e2412f');t('Tonglu',S[0]+15,S[1],'left',1);t('Tumling',E[0]+15,E[1],'left',1);
 const hit=[];for(const r of G.roads)if(r.dir){let q=r.i0;for(let i=r.i0;i<r.i1;i++)if(Math.abs(P.x[i])>Math.abs(P.x[q]))q=i;const p=F(P.x[q],P.z[q]),sd=Math.sign(P.x[q]);hit.push({r,x:p[0],y:p[1],sd})}
 me(g,...F(b.p.x,b.p.z),b.yaw,9);return hit};
}
