/* WORLD 2: sky, light, far Himalaya, cloud sea, trees, rocks, village and trail props */
{
const {clamp,mix,sst,rnd,noise}=G,V3=THREE.Vector3,C=h=>new THREE.Color(h);
/* height + distance haze shared by every material */
G.haze={hazeCol:{value:C('#f3d9c4')},hazeSun:{value:C('#ffd9a0')},hazeLow:{value:C('#fff')},sunDir:{value:new V3(0,1,0)},hazeK:{value:.00055},lowY:{value:-60},hazeMax:{value:.86},rimK:{value:.32},rimCol:{value:C('#e8f3ff')},nt:{value:0},fireP:{value:new V3()},fireK:{value:0},hlP:{value:new V3()},hlD:{value:new V3(0,0,-1)}};G.emis=[];
const haze=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,G.haze);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=transpose(mat3(viewMatrix))*mvPosition.xyz;');
 s.fragmentShader='varying vec3 vW;uniform vec3 hazeCol,hazeSun,hazeLow,sunDir;uniform float hazeK,lowY,hazeMax,rimK;uniform vec3 rimCol,hlP,hlD,fireP;uniform float nt,fireK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float hd=length(vW),wy=vW.y+cameraPosition.y;float hf=1.-exp(-hd*hazeK);
 float lo=smoothstep(lowY+30.,lowY-70.,wy)*smoothstep(60.,420.,hd);
 vec3 hc=mix(hazeCol,hazeSun,pow(max(dot(normalize(vW),sunDir),0.),5.)*.7);
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*smoothstep(-.35,.7,(vec4(normal,0.)*viewMatrix).y);
 outgoingLight+=rimCol*rim*rimK;
 if(nt>.001){vec3 hL=hlP-vW;float hl=length(hL);hL/=hl;float hq=dot(-hL,hlD);vec3 hn=(vec4(normal,0.)*viewMatrix).xyz;float hb=smoothstep(.80,.985,hq)*2.7/(1.+hl*hl*.0035)+smoothstep(.2,.9,hq)*.5/(1.+hl*hl*.03);outgoingLight+=diffuseColor.rgb*vec3(1.,.83,.56)*hb*(.32+.68*max(dot(hn,hL),0.))*nt;}
 if(fireK>.001){vec3 fL=fireP-vW;float fl=length(fL);vec3 fn=(vec4(normal,0.)*viewMatrix).xyz;outgoingLight+=diffuseColor.rgb*vec3(1.,.55,.2)*fireK*(1.75/(1.+fl*fl*.22))*(.25+.75*max(dot(fn,fL/fl),0.));}
 outgoingLight=mix(outgoingLight,hc,min(hf,hazeMax));outgoingLight=mix(outgoingLight,hazeLow,lo*.9);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'haze'+(m.userData.k||'');return m};
G.hazeMat=haze;G.peakGlow={value:new V3(1,1,1)};
/* tileable soft noise used as the 'brush' for all painted surfaces */
{const Z=256,d=new Uint8Array(Z*Z*4),val=(P0,sd)=>{const g=[];let h=sd;for(let i=0;i<P0*P0;i++){h=(h*1103515245+12345)&0x7fffffff;g.push(h/0x7fffffff)}return(x,y)=>{x*=P0/Z;y*=P0/Z;const i=x|0,j=y|0,a=sst(0,1,x-i),b=sst(0,1,y-j),q=(i,j)=>g[(j%P0)*P0+i%P0];return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b)}};
 const n=[val(8,11),val(16,23),val(32,5),val(6,77),val(12,31),val(40,3),val(24,9)];for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=(y*Z+x)*4;d[i]=255*(n[0](x,y)*.5+n[1](x,y)*.32+n[2](x,y)*.18);d[i+1]=255*(n[3](x,y)*.65+n[4](x,y)*.35);d[i+2]=255*n[5](x,y);d[i+3]=255*n[6](x,y)}
 const t=G.brush=new THREE.DataTexture(d,Z,Z);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true}
/* satin toy material: colour from vertices, roughness + metalness from the 'rm' attribute */
G.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.9});haze(G.mat);
{const o=G.mat.onBeforeCompile;G.mat.userData.k='pbr';G.mat.onBeforeCompile=s=>{o(s);s.vertexShader='attribute vec2 rm;varying vec2 vRM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;');
 s.fragmentShader='varying vec2 vRM;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=max(vRM.y,0.);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*step(vRM.y,-.5)*(.12+nt*1.5);')}}
/* painted ground */
const lin=h=>{const c=C(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
G.hqMats=[];G.aoU={aoMap:{value:null},aoB:{value:new THREE.Vector4(0,0,1,1)}};
/* shade under things, and slow cloud shadows on the better levels */
const SHADE=`
#ifdef HQ
 diffuseColor.rgb*=mix(vec3(.80,.82,.93),vec3(1.),smoothstep(.37,.52,texture2D(brush,vP.xz*.0014+vec2(uT*.0021,uT*.0012)).r));
#endif
`,AO=`diffuseColor.rgb*=mix(vec3(.40,.37,.56),vec3(1.),texture2D(aoMap,(vP.xz-aoB.xy)*aoB.zw).r);`;
/* after rain: shallow puddles that mirror the sky, and a damp sheen */
const WETR=` if(gPud>.01){vec3 wv=normalize(vW);float up=clamp(-wv.y,0.,1.);vec3 rc=mix(wH,wS,smoothstep(0.,.5,up));float gl=pow(max(dot(reflect(wv,vec3(0.,1.,0.)),sunDir),0.),50.);outgoingLight=mix(outgoingLight,rc*.95+hazeSun*gl*.8,min(1.,gPud*(.64+.5*pow(1.-up,2.))));}
`;
/* the colours of the region: grass, rock, sand, crops, and the height where snow begins */
const PU=G.palU={gA:{value:C('#4fa832')},gB:{value:C('#7cc832')},gC:{value:C('#b4e34e')},gD:{value:C('#439a45')},rA:{value:C('#7f6fa8')},rB:{value:C('#a893c8')},rC:{value:C('#dccbe2')},cS:{value:C('#e9dcc0')},cF:{value:C('#a765d8')},snowY:{value:1e4},pkY:{value:340},dryZ:{value:new THREE.Vector2(-1e7,-1e6)}};
G.setPal=p=>{const[a,b,c,d]=p.g,[e,f,h]=p.r;PU.gA.value.set(a);PU.gB.value.set(b);PU.gC.value.set(c);PU.gD.value.set(d);PU.rA.value.set(e);PU.rB.value.set(f);PU.rC.value.set(h);PU.cS.value.set(p.sand);PU.cF.value.set(p.field);PU.snowY.value=p.snow;const dz=G.region&&G.region.dry;PU.dryZ.value.set(dz?dz[0]:-1e7,dz?dz[1]:-1e6)};
const PH='uniform vec3 gA,gB,gC,gD,rA,rB,rC,cS,cF;uniform float snowY,pkY;uniform vec2 dryZ;\n';
const painted=(key,body,flat)=>{const m=haze(new THREE.MeshLambertMaterial({color:'#fff'}));const o=m.onBeforeCompile;m.userData.k=key;m.onBeforeCompile=s=>{o(s);s.uniforms.brush={value:G.brush};s.uniforms.uT=G.wind;Object.assign(s.uniforms,G.aoU,PU);if(key==='road'){s.uniforms.wS=G.skyU.mid;s.uniforms.wH=G.skyU.hor}
 const rd=key==='road';s.vertexShader=(rd?'attribute float aS;varying float vS;\n':'')+'attribute vec2 aT;varying vec2 vT;varying vec3 vN2;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;vN2=normal;vP=(modelMatrix*vec4(position,1.)).xyz;'+(rd?'vS=aS;':''));
 s.fragmentShader=PH+(rd?'varying float vS;\n':'')+'varying vec2 vT;varying vec3 vN2;varying vec3 vP;uniform sampler2D brush;uniform highp float uT;uniform sampler2D aoMap;uniform vec4 aoB;uniform float wetK;uniform vec3 wS,wH;float gPud=0.;\n'+s.fragmentShader.replace('*rimK;','*rimK*.12;').replace('#include <color_fragment>',body);if(key==='road')s.fragmentShader=s.fragmentShader.replace(' if(nt>.001){vec3 hL',WETR+' if(nt>.001){vec3 hL');if(flat)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 fN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,fN,'+flat+'));')};return m};
const ROCK=`vec4 rs=texture2D(brush,vec2((vP.x+vP.z)*.011,vP.y*.045));float lay=fract(vP.y*.16+rs.g*.7+(vP.x-vP.z)*.006);
 vec3 rock=mix(rA,rB,smoothstep(.3,.7,rs.r));rock=mix(rock,rC,smoothstep(.55,.9,lay)*smoothstep(1.,.95,lay)*.32);rock=mix(rock,rA*.82,smoothstep(.22,.0,lay)*.5);rock=mix(rock,rC*.92,clamp(vN2.y,0.,1.)*.3);float dry=1.-smoothstep(dryZ.x,dryZ.y,vP.z+(rs.r-.5)*150.);if(dry>.001){vec3 dr=mix(${lin('#b98a63')},${lin('#dcb084')},smoothstep(.3,.7,rs.r));dr=mix(dr,${lin('#f2dcb0')},smoothstep(.55,.9,lay)*smoothstep(1.,.95,lay)*.5);dr=mix(dr,${lin('#a06a5a')},smoothstep(.22,.0,lay)*.55);rock=mix(rock,dr,dry);}
#ifdef HQ
 {vec4 r2=texture2D(brush,vec2((vP.x+vP.z)*.043,vP.y*.12));rock*=.94+.12*r2.r;rock*=1.-.2*smoothstep(.03,.0,abs(r2.g-.5))*smoothstep(.42,.6,r2.b);rock=mix(rock,rC,smoothstep(.62,.72,r2.a)*.2);}
#endif
`;
const SNOW=`float sY=snowY+75.*(1.-smoothstep(dryZ.x,dryZ.y,vP.z+(b.r-.5)*110.));float sn=smoothstep(sY-5.,sY+7.,vP.y+(a.r-.5)*46.+(b.g-.5)*50.);`;
/* hillside: grass and rock only. The road is its own strip with its own material, so no pixel pays for both */
const GRASS=`vec3 gr=mix(gA,gB,smoothstep(.3,.7,b.g));gr=mix(gr,gC,smoothstep(.56,.62,a.r)*.55);gr=mix(gr,gD,smoothstep(.44,.38,a.r)*.5);{float dk=1.-smoothstep(dryZ.x,dryZ.y,vP.z+(a.g-.5)*150.);if(dk>.001){vec3 dg=mix(${lin('#dcb878')},${lin('#c99c63')},smoothstep(.3,.7,b.g));dg=mix(dg,${lin('#ecd6a0')},smoothstep(.56,.62,a.r)*.6);dg=mix(dg,${lin('#a9a25a')},smoothstep(.40,.34,a.r)*.4);gr=mix(gr,dg,dk);}}`;
G.ground=painted('ground',`{vec4 a=texture2D(brush,vP.xz*.045),b=texture2D(brush,vP.xz*.0083);${ROCK}${GRASS}
 float sl=vN2.y+(a.r-.5)*.15;float rk=smoothstep(.75,.715,sl);gr=mix(gr,gD*.86,smoothstep(.86,.76,sl)*.7);rock*=1.-smoothstep(.60,.70,sl)*.224;
 /* crops stand in rows; sand and gravel lie by the water */
 if(vT.y>.01){float rw=smoothstep(.25,.6,abs(fract(vP.x*.42+vP.z*.11+(a.a-.5)*.12)-.5)*2.);vec3 cr=mix(cF,cF*1.18+.05,smoothstep(.4,.65,a.a));gr=mix(gr,mix(mix(gD,cF,.25),cr,rw),clamp(vT.y,0.,1.));}else if(vT.y<-.01){gr=mix(gr,mix(cS*.86,cS,smoothstep(.35,.6,a.a)),clamp(-vT.y,0.,1.)*smoothstep(.25,.5,a.r-vT.y*.6));}
 ${SNOW}gr=mix(gr,vec3(.93,.96,1.),sn);rock=mix(rock,vec3(.90,.94,1.),sn*smoothstep(.42,.66,sl));
 diffuseColor.rgb=mix(gr,rock,rk);${AO}${SHADE}}`,'.62*smoothstep(.82,.7,vN2.y)');
G.roadMat=painted('road',`{vec4 a=texture2D(brush,vP.xz*.045),b=texture2D(brush,vP.xz*.0083),c=texture2D(brush,vP.xz*.21);
 float d=vT.x-.5+(a.r-.5)*2.2+(c.b-.5)*.35;vec3 di=mix(${lin('#d8955a')},${lin('#e8ad6c')},smoothstep(.35,.65,b.r));di=mix(di,${lin('#c98a55')},smoothstep(.40,.34,a.a)*.45);
 if(vT.y>.001){float bk=vT.y,q=a.g*.45+c.r*.55;di=mix(di,${lin('#a9764c')},bk*.75);di=mix(di,${lin('#6f4a38')},bk*smoothstep(.50,.56,q));di=mix(di,${lin('#c4b4c8')},bk*smoothstep(.62,.66,c.a)*.9);di=mix(di,${lin('#7cc3d8')},bk*smoothstep(.60,.635,q)*.85);}
 float tr=(vT.x-1.75)*1.613;di=mix(di,${lin('#f6c88c')},max(0.,1.-tr*tr*.45)*.6);di=mix(di,${lin('#fbe3bd')},smoothstep(.84,.88,c.a)*.55);
#ifdef HQ
 {vec2 lx=normalize(sunDir.xz+1e-4);float e=c.a-texture2D(brush,(vP.xz+lx*.055)*.21).a;di*=1.-clamp(e*1.5,-.11,.11)*smoothstep(26.,9.,length(vW));float ru=exp(-pow((vT.x-1.32)*7.,2.))+exp(-pow((vT.x-2.2)*7.,2.));di*=1.-ru*.07*smoothstep(.35,.6,a.g);}
#endif
di=mix(di,${lin('#b67a4d')},smoothstep(.14,.11,c.a)*.3);di=mix(di,${lin('#a8683f')},smoothstep(2.5,3.35,d)*.75);
 /* tarmac: smooth blue-grey, worn lighter where wheels run, white edge lines and a dashed middle line */
 float tm=0.;if(vT.y<-.001){float pv=smoothstep(.38,.62,-vT.y+(a.g-.5)*.45),x=vT.x;tm=pv*smoothstep(3.2,3.1,x+(c.b-.5)*.16);vec3 ta=mix(${lin('#4d505f')},${lin('#62657a')},smoothstep(.3,.7,b.r));ta=mix(ta,${lin('#777a90')},(exp(-pow((x-.85)*2.4,2.))+exp(-pow((x-2.15)*2.4,2.)))*.38);ta*=.94+.12*c.a;ta=mix(ta,${lin('#3c3f50')},smoothstep(.60,.63,a.a)*.35);float wr=.72+.28*smoothstep(.2,.45,c.r);float ln=smoothstep(.055,.035,abs(x-2.84))+smoothstep(.075,.055,x)*smoothstep(.46,.44,abs(fract(vS/7.)-.5)*2.);ta=mix(ta,${lin('#fff6e2')},clamp(ln,0.,1.)*wr);ta=mix(ta,${lin('#a8683f')},smoothstep(2.96,3.14,x)*.35);di=mix(di,ta,tm);}
 if(wetK>.001){di*=mix(vec3(1.),vec3(.70,.66,.70),wetK);float pq=a.g*.62+b.a*.38;gPud=wetK*smoothstep(3.2,2.5,d)*max(.10+tm*.22,smoothstep(.535,.565,pq)*.96);}
 ${GRASS}vec3 col=mix(di,gr,smoothstep(3.32,3.46,d)*(1.-tm));{${SNOW}gr=mix(gr,vec3(.93,.96,1.),sn);col=mix(col,vec3(.93,.96,1.),sn*smoothstep(2.6,3.5,d+(a.g-.5)));}diffuseColor.rgb=mix(col,gD*.8,smoothstep(3.42,3.5,d)*smoothstep(4.1,3.5,d)*.55*(1.-tm));${AO}${SHADE}}`,null);
G.hqMats.push(G.ground,G.roadMat);
G.hillMat=painted('hill',`{vec4 a=texture2D(brush,vP.xz*.0022),c=texture2D(brush,vP.xz*.012);vec4 rs=texture2D(brush,vec2((vP.x+vP.z)*.0012,vP.y*.004));vec3 gr=mix(gA*.95,gB*.95,smoothstep(.35,.65,a.r));gr=mix(gr,gD*.9,smoothstep(.5,.62,c.r)*.6);vec3 rock=mix(rA,rB,rs.r);float dk=1.-smoothstep(dryZ.x,dryZ.y,vP.z+(a.r-.5)*300.);gr=mix(gr,mix(${lin('#dcb878')},${lin('#c08f60')},smoothstep(.35,.65,c.r)),dk);rock=mix(rock,mix(${lin('#b98a63')},${lin('#dcb084')},rs.r),dk);float sn=smoothstep(snowY+130.*dk,snowY+130.*dk+40.,vP.y+(a.r-.5)*150.+(c.r-.5)*110.);gr=mix(gr,vec3(.92,.95,1.),sn);rock=mix(rock,vec3(.9,.94,1.),sn*smoothstep(.45,.62,vN2.y));diffuseColor.rgb=mix(gr,rock,smoothstep(.72,.6,vN2.y+(c.r-.5)*.25));}`,'.2');
G.peakMat=painted('peak',`{vec4 a=texture2D(brush,vP.xz*.0011),c=texture2D(brush,vec2((vP.x+vP.z)*.0009,vP.y*.0017));float cav=vT.y;float y=vP.y+(a.r-.5)*520.+(c.r-.5)*300.+cav*170.;vec3 rock=mix(${lin('#6f69a8')},${lin('#aaa1d4')},smoothstep(.35,.65,c.r));vec3 sn=mix(${lin('#cfdcff')},${lin('#ffffff')},smoothstep(-.5,.35,-cav));
 #ifdef HQ
 {vec4 d=texture2D(brush,vec2((vP.x-vP.z)*.0035+c.g*.2,vP.y*.0075)),e=texture2D(brush,vec2((vP.x+vP.z)*.0062,vP.y*.0021));rock*=.74+.5*d.r;rock=mix(rock,${lin('#5d5798')},smoothstep(.55,.66,e.g)*.5);sn=mix(sn,${lin('#b9cbf8')},smoothstep(.54,.60,e.r)*.5);y+=(d.g-.5)*230.;}
 #endif
 rock*=1.-clamp(cav,0.,1.)*.45;float s=smoothstep(pkY-10.,pkY+12.,y+(vN2.y-.55)*900.);diffuseColor.rgb=mix(rock,sn,s);}`,'.5');G.hqMats.push(G.peakMat);
{const k=G.peakMat;}
const wind=G.wind={value:0};
const rider=G.riderU={value:new V3()};const mkSway=(key,push,side)=>{const swayMat=haze(new THREE.MeshLambertMaterial({vertexColors:true,side}));const o=swayMat.onBeforeCompile;swayMat.userData.k=key;swayMat.onBeforeCompile=s=>{o(s);s.uniforms.uT=wind;s.uniforms.uR=rider;s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace(' if(nt>.001){vec3 hL',' {vec3 vd=normalize(vW);outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.55)*(pow(max(dot(vd,sunDir),0.),4.)*.85+.05)*(1.-nt*.8);}\n if(nt>.001){vec3 hL');s.vertexShader='uniform float uT;uniform vec3 uR;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;float sw=position.y*position.y*.0035;${push?'float hh=max(position.y,0.);transformed.x+=(sin(uT*2.1+ph)+sin(uT*3.7+ph*2.)*.4)*hh*.22;transformed.z+=cos(uT*1.7+ph)*hh*.16;vec2 aw=instanceMatrix[3].xz-uR.xz;float ad=length(aw);float pu=smoothstep(2.6,.6,ad)*hh*1.5;mat3 gm=mat3(instanceMatrix);transformed+=(vec3(aw.x/max(ad,.1),-.35,aw.y/max(ad,.1))*pu)*gm/dot(gm[0],gm[0]);':'transformed.x+=sin(uT*1.4+ph)*sw;transformed.z+=cos(uT*1.1+ph)*sw*.7;'}
 #endif`)};return swayMat};
const swayMat=mkSway('sway',false,THREE.DoubleSide),lawnMat=mkSway('lawn',true,THREE.DoubleSide);

/* ---------- small geometry kit: everything is faceted, coloured per face ---------- */
const K=G.K={};
K.RM={'#ffe08a':[.4,-1],'#ffd98a':[.4,-1],'#ffb530':[.4,-1],'#a9dcf7':[.06,.35],'#a9a3bf':[.32,.75],'#4a4463':[.5,.15],'#f7b52c':[.26,0],'#ffb81f':[.22,0],'#ff5a3c':[.55,0],'#1fb5a6':[.5,0],'#6b4433':[.55,0],'#3f63b8':[.7,0],'#fdf2dc':[.38,0],'#e2503f':[.3,0],'#d9d5e6':[.25,.85],'#cfcade':[.3,.8],'#b9b4cc':[.3,.8],'#8e88a8':[.35,.7],'#3a3550':[.85,0],'#fff3c4':[.12,0]};
/* smooth with crisp creases, soft light-to-dark gradient from top to bottom */
K.paint=(g,c,v=0,shade=.14,cr=.85)=>{g=g.index?g.toNonIndexed():g;for(const a of Object.keys(g.attributes))if(a!=='position')g.deleteAttribute(a);g=toCreasedNormals(g,cr);
 const p=g.attributes.position,o=[],h=(Array.isArray(c)?c[0]:c),k=C(h),r=K.RM[h]||[.62,0],m=[];g.computeBoundingBox();const y0=g.boundingBox.min.y,yh=g.boundingBox.max.y-y0||1;
 for(let i=0;i<p.count;i++){const f=1+shade*2*((p.getY(i)-y0)/yh-.55),d=Math.max(0,1-f);o.push(k.r*f*(1-d*.15),k.g*f,k.b*(f+d*.25));m.push(r[0],r[1])}
 g.setAttribute('color',new THREE.Float32BufferAttribute(o,3));g.setAttribute('rm',new THREE.Float32BufferAttribute(m,2));return g};
K.jit=(g,a)=>{g=g.index?g:g;const p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k))m.set(k,[(rnd()-.5)*a,(rnd()-.5)*a,(rnd()-.5)*a]);const j=m.get(k);p.setXYZ(i,p.getX(i)+j[0],p.getY(i)+j[1],p.getZ(i)+j[2])}return g};
K.mv=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(s)?new V3(...s):new V3(s,s,s));return g.applyMatrix4(m)};
/* thin parts get plain boxes: a rounded edge of a few millimetres cannot be seen */
K.box=(w,h,d,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,v=.05)=>K.mv(K.paint(Math.min(w,h,d)<.17||K.lo?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,Math.min(.14,Math.min(w,h,d)*.3)),c,v,.08,1.2),x,y,z,rx,ry,rz);
K.cyl=(a,b,h,n,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>K.mv(K.paint(new THREE.CylinderGeometry(a,b,h,K.lo?6:Math.max(a,b)<.09?7:Math.max(12,n)),c),x,y,z,rx,ry,rz);
K.tube=(a,b,r,c,n=6,r2=r)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),L=d.length();n=n<4?n:K.lo?5:Math.max(Math.min(n,8),r>.07?10:r>.03?8:5);let g;if(r>=.045&&n>5){const t=new THREE.CylinderGeometry(r2,r,L,n,1,true),a=new THREE.SphereGeometry(r2,n,4,0,6.2832,0,1.5708).translate(0,L/2,0),e=new THREE.SphereGeometry(r,n,4,0,6.2832,1.5708,1.5708).translate(0,-L/2,0);g=K.paint(mergeGeometries([t,a,e]),c,0,.06,1.3)}else g=K.paint(new THREE.CylinderGeometry(r2,r,L,n),c,0,.06);
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g};
K.join=a=>mergeGeometries(a);

const G1=['#2f9a5a'],G2=['#62bd34'];
const ROCKS={};let LO=false; /* true while building the simple far-away versions */
const skirt=(r,h,n=LO?7:9,w=.1)=>{const g=new THREE.LatheGeometry((LO?[[0,h],[r*.6,h*.32],[r,h*.02],[r*.2,-h*.02]]:[[0,h],[r*.3,h*.66],[r*.72,h*.24],[r,h*.02],[r*.86,-h*.09],[r*.2,h*.02]]).map(q=>new THREE.Vector2(q[0],q[1])),n),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+w*Math.sin(Math.atan2(z,x)*3+h);p.setX(i,x*k);p.setZ(i,z*k)}return g};
G.swayMat=swayMat;G.painted=painted;const conifer=(h,r,c)=>{const a=[K.cyl(.13*r,.2*r,h*.35,8,'#96613f',0,h*.17)];for(let i=0;i<3;i++){const t=i/3;a.push(K.mv(K.paint(skirt(r*(1-t*.78),h*(.48-t*.12)),c[i%c.length],0,.32,1.4),0,h*(.15+t*.74),0,.04*(i-1),i*1.3,.04))}return K.join(a)};
const puffG=K.puffG=(R,d,amp)=>{const g=d<0?new THREE.SphereGeometry(R,7,5):new THREE.IcosahedronGeometry(R,d),p=g.attributes.position,v=new V3(),s=rnd()*9;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const u=v.clone().normalize(),k=1+amp*(Math.sin(u.x*4+s)*Math.sin(u.y*4+s*2)*Math.sin(u.z*4+s));p.setXYZ(i,v.x*k,v.y*k,v.z*k)}return g};
const blobTree=(h,r,c,fl)=>{const a=[K.tube([0,0,0],[.1,h*.5,0],.2,'#96613f',LO?5:8,.13)];if(!LO)a.push(K.tube([.1,h*.42,0],[r*.5,h*.7,.2],.09,'#96613f',6,.06),K.tube([.1,h*.42,0],[-r*.45,h*.72,-.2],.09,'#96613f',6,.06));
 for(const[x,y,z,s]of[[0,.88,0,1],[.66,.7,.25,.72],[-.62,.72,-.2,.76],[.1,.68,-.62,.64]]){const R=r*.76*s;a.push(K.mv(K.paint(puffG(R,LO?(s>.9?1:0):s>.9?2:1,.16),c,0,.34,3),x*r,h*y,z*r,0,rnd()*6,0,[1,.82,1]));
  if(fl)for(let i=0;i<(LO?4:8);i++){const u=i*2.4+rnd(),v=rnd()*1.1;if(LO&&i>1)continue;a.push(K.mv(K.paint(LO?new THREE.OctahedronGeometry(.34,0):new THREE.IcosahedronGeometry(.25,0),fl,0,.15,3),x*r+Math.cos(u)*Math.cos(v)*R,h*y+Math.sin(v)*R*.8,z*r+Math.sin(u)*Math.cos(v)*R,0,0,0,[1,.75,1]))}}return K.join(a)};
/* boulder: a ball shaved by planes; smooth normals leave soft bevelled edges */
const rock=(sx,sy,sz,d=3)=>{const key=sx+'_'+sy,pl=LO?ROCKS[key]:(ROCKS[key]=[]);if(LO)d=sx<1?0:1;else for(let i=0;i<11;i++){const y=1-2*(i+.5)/11,q=Math.sqrt(1-y*y),a=i*2.4+rnd()*.6;pl.push([new V3(Math.cos(a)*q,y,Math.sin(a)*q),.66+rnd()*.2])}
 const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let r=1;for(const[n,k]of pl){const t=v.dot(n);if(t>.2)r=Math.min(r,k/t)}v.multiplyScalar(r);p.setXYZ(i,v.x*sx,v.y*sy,v.z*sz)}
 const o=K.paint(g,'#a898c4',0,.3,1.15),nn=o.attributes.normal,cl=o.attributes.color,m=C('#7cc83e');for(let i=0;i<cl.count;i++){const t=sst(.72,.86,nn.getY(i))*.9;cl.setXYZ(i,mix(cl.getX(i),m.r,t),mix(cl.getY(i),m.g,t),mix(cl.getZ(i),m.b,t))}return K.mv(o,0,sy*.28,0)};
const tuft=(c,h=.55)=>{const a=[];for(let i=0;i<6;i++){const u=i*1.05+rnd()*.5;a.push(K.mv(K.paint(new THREE.ConeGeometry(.095,h*(.75+rnd()*.5),4),c,0,.4,3),Math.cos(u)*.16,h*.38,Math.sin(u)*.16,Math.sin(u)*.5,0,-Math.cos(u)*.5))}return K.join(a)};
const flower=(col)=>{const a=[tuft(['#6cc23c'],.35)];if(LO){for(let i=0;i<5;i++){const x=(rnd()-.5)*.8,z=(rnd()-.5)*.8,h=.38+rnd()*.3;a.push(K.mv(K.paint(new THREE.CylinderGeometry(.02,.02,h,3,1,true),'#58a838',0,0,3),x,h/2,z),K.mv(K.paint(new THREE.IcosahedronGeometry(.145,0),col,0,.2,3),x,h,z,0,rnd()*3,0,[1,.7,1]))}return K.join(a)}for(let i=0;i<5;i++){const x=(rnd()-.5)*.8,z=(rnd()-.5)*.8,h=.38+rnd()*.3;a.push(K.mv(K.paint(new THREE.CylinderGeometry(.02,.02,h,3,1,true),'#58a838',0,0,3),x,h/2,z),K.mv(K.paint(new THREE.SphereGeometry(.13,7,4),col,0,.2,3),x,h,z,0,0,0,[1,.7,1]),K.mv(K.paint(new THREE.ConeGeometry(.05,.05,5,1,true),'#fff1a8',0,0,3),x,h+.095,z))}return K.join(a)};
const log=()=>K.join([K.cyl(.32,.36,4.4,12,'#9c6845',0,.28,0,0,0,Math.PI/2),K.cyl(.27,.27,.06,12,'#f0cf9d',2.22,.28,0,0,0,Math.PI/2),K.tube([.6,.4,0],[1,1.1,.4],.09,'#9c6845',8,.05)]);
const TYPES={
 pineA:[()=>conifer(8.5,2.3,['#2fa552','#3ab559','#4cc463']),1],pineB:[()=>conifer(12,2.6,['#1f9a5c','#27a862','#33b86a']),1],pineC:[()=>conifer(6,2,['#55b53e','#66c446','#7ad24e']),1],
 leaf:[()=>blobTree(6.2,2.3,G2),1],rhodo:[()=>blobTree(4.6,2,['#3fa556'],'#ff4f7d'),1],gold:[()=>blobTree(5.6,2,['#ffb02e']),1],
 rockA:[()=>rock(1.2,1,1),0],rockB:[()=>rock(2.4,2.2,1.9),0],rockC:[()=>rock(.5,.4,.5,1),0],
 grass:[()=>tuft(['#8fd043']),1],flowO:[()=>flower('#ff9a2e'),1],flowP:[()=>flower('#ff7ac0'),1],log:[log,0],sakura:[()=>blobTree(5.4,2.3,['#ff9fc8'],['#ffd3e6']),1],tea:[()=>K.mv(K.paint(puffG(1,LO?0:1,.12),'#4db52f',0,.42,3),0,.35,0,0,0,0,[1.02,.62,.95]),0]};

/* plants that belong to one state or another */
const crownT=(h,r,cols,parts,trunk='#8a5636',tr=.22)=>{const a=[K.tube([0,0,0],[0,h*.55,0],tr,trunk,8,tr*.6)];for(const[x,y,z,q,sy]of parts)a.push(K.mv(K.paint(puffG(r*q,LO?0:1,.2),cols[Math.floor(rnd()*cols.length)],0,.38,3),x*r,h*y,z*r,0,rnd()*6,0,[1,sy||.8,1]));return K.join(a)};
const blade=(x,y,z,yaw,len,w,bend,c)=>{const n=LO?2:4,p=[],q=[];let X=0,Y=0,a=.75;for(let i=0;i<=n;i++){const t=i/n,W=w*Math.sin(Math.PI*Math.min(.96,t*.86+.12));p.push([X,Y,W]);X+=Math.cos(a)*len/n;Y+=Math.sin(a)*len/n;a-=bend/n}for(let i=0;i<n;i++){const[a0,b0,w0]=p[i],[a1,b1,w1]=p[i+1];q.push(a0,b0,-w0,a1,b1,-w1,a1,b1,w1,a0,b0,-w0,a1,b1,w1,a0,b0,w0)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();const o=K.paint(g,c,0,.3,3),nn=o.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));return K.mv(o,x,y,z,0,yaw,0)};
Object.assign(TYPES,{
 poplar:[()=>{const g=new THREE.LatheGeometry([[.05,0],[.55,.5],[.92,1.8],[1.0,3.6],[.86,5.6],[.6,7.6],[.3,9.2],[.02,10.4]].map(q=>new THREE.Vector2(...q)),LO?6:11),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.2*Math.sin(Math.atan2(z,x)*3+y*1.7)+.1*Math.sin(y*4.1+x*5);p.setXYZ(i,x*k,y,z*k)}const a=[K.tube([0,0,0],[0,2.6,0],.17,'#b9a58c',8,.12),K.mv(K.paint(g,'#86c83e',0,.42,3),0,1.9,0)];if(!LO)for(let i=0;i<9;i++){const t=i/9,u=i*2.4,r=(1-t*.75)*.72;a.push(K.mv(K.paint(puffG(.42*(1.1-t*.6),0,.2),i%2?'#a5da4a':'#6fb838',0,.3,3),Math.cos(u)*r,3+t*7.4,Math.sin(u)*r,0,i,0,[.9,1.5,.9]))}return K.join(a)},1],
 chinar:[()=>crownT(8.4,3.4,['#ff8a2b','#f2622a','#ffb13a','#e2482c'],[[0,.92,0,.86],[.72,.72,.2,.66],[-.7,.74,-.2,.7],[.1,.7,-.72,.64],[-.1,.7,.74,.66],[.3,.55,.6,.5]],'#a08a72',.42),1],
 apple:[()=>{const a=[crownT(3.9,1.75,['#4fae3a','#66bd40'],[[0,.8,0,.8],[.6,.68,.2,.6],[-.6,.68,-.2,.6]],'#8a5636',.15)];for(let i=0;i<(LO?6:16);i++){const u=i*2.4,v=(i%5)*.3-.4;a.push(K.mv(K.paint(new THREE.IcosahedronGeometry(LO?.17:.13,LO?0:1),'#f0392b',0,.1,3),Math.cos(u)*1.72*Math.cos(v),2.8+v*1.2,Math.sin(u)*1.55*Math.cos(v)))}return K.join(a)},1],
 palm:[()=>{const a=[K.tube([0,0,0],[.25,5,0],.15,'#b9a88c',7,.12),K.tube([.25,5,0],[.35,9.4,.1],.12,'#a99a80',7,.1),K.tube([.35,9.3,.1],[.36,10.2,.1],.15,'#6fb53a',7,.09)];const n=LO?7:11;for(let i=0;i<n;i++)a.push(blade(.36,10,.1,i/n*6.283+.2,2.9+(i%3)*.3,.34,1.75+(i%2)*.4,i%2?'#4fae3a':'#77c545'));if(!LO)for(let i=0;i<7;i++)a.push(K.mv(K.paint(new THREE.IcosahedronGeometry(.13,0),'#ffa92e',0,0,3),.36+Math.cos(i)*.25,9.1-.1*(i%3),.1+Math.sin(i)*.25));return K.join(a)},1],
 banana:[()=>{const a=[K.tube([0,0,0],[0,2.1,0],.17,'#a9b85a',8,.13)];const n=LO?6:9;for(let i=0;i<n;i++)a.push(blade(0,2,0,i/n*6.283,2.3+(i%3)*.35,.42,1.3+(i%3)*.35,i%2?'#5cbf3a':'#8ad84a'));return K.join(a)},1],
 treefern:[()=>{const a=[K.tube([0,0,0],[.12,2.7,0],.17,'#6b4a35',7,.13)];const n=LO?8:13;for(let i=0;i<n;i++)a.push(blade(.12,2.7,0,i/n*6.283,2.3,.36,1.9,i%2?'#3f9f3a':'#69bd43'));return K.join(a)},1],
 bamboo:[()=>{const a=[];const n=LO?6:11;for(let i=0;i<n;i++){const u=i*2.4,r=.18+i*.075,x=Math.cos(u)*r,z=Math.sin(u)*r,l=Math.cos(u)*1.7,m=Math.sin(u)*1.7,h=6+(i%4)*1.1;a.push(K.tube([x,0,z],[x+l*.25,h*.6,z+m*.25],.06,i%2?'#a6c84a':'#86b53c',LO?3:5,.045),K.tube([x+l*.25,h*.6,z+m*.25],[x+l,h,z+m],.045,'#86b53c',LO?3:5,.02));for(let k=0;k<(LO?2:4);k++){const t=.55+k*.15;a.push(K.mv(K.paint(new THREE.IcosahedronGeometry(.62,0),k%2?'#7fce3f':'#5cb53a',0,.3,3),x+l*t*.95,h*t+.35,z+m*t*.95,0,k,0,[1.15,.5,1.05]))}}return K.join(a)},1],
 jungle:[()=>{const a=[crownT(12.5,3.6,['#2f8f3a','#3ba23a','#237a3c','#57b03c'],[[0,.95,0,.72,.7],[.62,.82,.25,.66,.62],[-.66,.8,-.2,.7,.62],[.1,.78,-.7,.6,.6],[-.1,.8,.68,.62,.6],[.42,.66,-.4,.46,.6],[-.45,.62,.4,.42,.6]],'#7a5a44',.36)];for(let i=0;i<4;i++){const u=i*1.57+.4;a.push(K.tube([Math.cos(u)*1.0,0,Math.sin(u)*1.0],[Math.cos(u)*.15,2.1,Math.sin(u)*.15],.12,'#7a5a44',LO?3:5,.2))}if(!LO)for(let i=0;i<6;i++){const u=i*1.05;a.push(K.tube([Math.cos(u)*2.1,9.5,Math.sin(u)*2.1],[Math.cos(u)*2.0,5+i%3,Math.sin(u)*2.0],.035,'#5a8f3a',3))}return K.join(a)},1],
 saffron:[()=>{const a=[];for(let i=0;i<(LO?5:9);i++){const u=i*2.4,r=.12+i*.055,x=Math.cos(u)*r,z=Math.sin(u)*r;a.push(K.mv(K.paint(new THREE.ConeGeometry(.12,.2,LO?4:6,1,true),i%3?'#9a55d6':'#b878ec',0,.3,3),x,.2,z,Math.PI,0,0),K.mv(K.paint(new THREE.ConeGeometry(.02,.16,3),'#ff5a1f',0,0,3),x,.26,z))}return K.join(a)},1],
 rush:[()=>{const a=[];for(let i=0;i<7;i++){const u=i*2.4,r=.1+i*.06;a.push(K.tube([Math.cos(u)*r,-.3,Math.sin(u)*r],[Math.cos(u)*r*1.6,1.1+(i%3)*.3,Math.sin(u)*r*1.6],.03,'#86a83c',3,.012),K.tube([Math.cos(u)*r*1.5,.95+(i%3)*.3,Math.sin(u)*r*1.5],[Math.cos(u)*r*1.62,1.25+(i%3)*.3,Math.sin(u)*r*1.62],.05,'#9a6a3c',4,.04))}return K.join(a)},1]});
const tint=new THREE.Color();G.colliders=[];
G.TYPES=TYPES;let geos=null,farG=null;
G.buildScenery=async(scene,lite)=>{
 const P=G.path,SEG=90,reg=G.region,TR=reg.trees;if(!geos){geos={};for(const k in TYPES)geos[k]=TYPES[k][0]();G.lushTypes(geos)}G.geos=geos;G.colliders.length=0;await props(scene,geos,lite);await G.breathe();
 const put=[],base=G.roads.map(r=>{const b=put.length;for(let q=0;q<Math.ceil((r.len+1)/SEG);q++)put.push({c:Math.min(r.s1,r.s0+(q+.5)*SEG),g:{}});return b});
 const mtx=(x,y,z,s,r,t=0)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(t*(rnd()-.5),r,t*(rnd()-.5))),new V3(s,s*(.88+rnd()*.28),s));
 const add=(s,k,m)=>{if(G.blocked(m.elements[12],m.elements[14],k))return;const i=clamp(Math.round(s/2),0,P.N-1),r=G.roads[P.rid[i]],g=put[base[r.i]+Math.floor((i*2-r.s0)/SEG)].g;(g[k]||(g[k]=[])).push(m)};
 const ok=(x,z,min)=>G.nearest(x,z).d>min&&G.free(x,z);
 const dens=lite?.55:1;
 for(let i=0;i<P.N-1;i++){const h=P.h[i],cx=Math.cos(h),sx=Math.sin(h),sec=G.secAt(i*2),dens=(lite?.55:1)*.86;
  const dryK=G.isDry(P.x[i],P.z[i])?.07:1;for(const sd of[-1,1]){const kind=sd<0?sec.L:sec.R;
   const spot=(a,b)=>{const u=sd*(a+rnd()*(b-a)),f=(rnd()-.5)*4,x=P.x[i]+cx*u+Math.sin(h)*f,z=P.z[i]+sx*u-Math.cos(h)*f;return[x,z,Math.abs(u)]};
   const tree=(p,a,b,types)=>{if(rnd()>p*dens*dryK)return;const[x,z]=spot(a,b);if(!ok(x,z,a*.92))return;const y=G.H(x,z),e=1.2,sl=Math.hypot(G.H(x+e,z)-y,G.H(x,z+e)-y)/e;if(sl>1.05)return;const k=types[Math.floor(rnd()*types.length)],s=.75+rnd()*.55;add(i*2,k,mtx(x,y-.25,z,s,rnd()*6.3,.08));if(a<14)G.colliders.push([x,y,z,.35*s,3])};
   const small=(p,a,b,types,sc=1)=>{if(rnd()>p*dens*(dryK<1&&types[0]!=='rockA'?.16:1))return;const[x,z]=spot(a,b);if(!ok(x,z,a*.95))return;const y=G.H(x,z);if(Math.abs(G.H(x+.8,z)-y)>.9)return;add(i*2,types[Math.floor(rnd()*types.length)],mtx(x,y-.05,z,sc*(.7+rnd()*.7),rnd()*6.3))};
   small(.95,5.5,9.5,['grass','grass','flowO','grass','flowP']);small(.7,6,20,['grass','flowO','grass']);
   if(P.br[i])continue;const WD=TR.high&&P.y[i]>-70?TR.high:TR.wood,FA=TR.high&&P.y[i]>-70?TR.high:TR.far,cold=P.y[i]>reg.pal.snow-14,NR=TR.hiY&&P.y[i]>TR.hiY?TR.wood:TR.near;
   if(kind==='wood'){tree(.62,8,16,WD);tree(.3,7.5,13,NR);tree(.75,14,38,WD);tree(.6,30,64,FA)}
   if(kind==='tea'){for(let q=0;q<9;q++){const u=sd*(7.6+q*2.15+(i%2)*.4);if(rnd()<.12)continue;const x=P.x[i]+cx*u,z=P.z[i]+sx*u;if(!ok(x,z,7))continue;add(i*2,'tea',mtx(x,G.H(x,z)-.1,z,.92+rnd()*.2,rnd()*6))}tree(.12,28,60,TR.wood)}
   if(kind==='village'){tree(.16,22,52,TR.village);tree(.09,9,20,TR.village)}
   if(kind==='orchard'){if(i%3===0)for(let q=0;q<4;q++){const u=sd*(9+q*6.2),x=P.x[i]+cx*u,z=P.z[i]+sx*u;if(ok(x,z,7.5))add(i*2,'apple',mtx(x,G.H(x,z)-.1,z,.85+rnd()*.3,rnd()*6,.05))}}
   if(kind==='field'){if(reg.name==='Kashmir')for(let q=0;q<5;q++){const u=sd*(7.2+rnd()*17),x=P.x[i]+cx*u,z=P.z[i]+sx*u;if(ok(x,z,7)&&reg.field(x,z,G.H(x,z),20)>.3)add(i*2,'saffron',mtx(x,G.H(x,z)-.02,z,1+rnd()*.6,rnd()*6))}tree(.05,24,60,TR.meadow)}
   if(kind==='river'){tree(.2,8,16,NR);small(.5,7,16,['rush','grass','flowP'])}
   if(kind==='meadow'){if(!cold){tree(.1,9,26,TR.hiY&&P.y[i]>TR.hiY?TR.wood:TR.meadow);tree(.2,24,64,FA)}else tree(.03,16,60,TR.hiY?TR.wood:TR.meadow)}
   if(kind==='up'){tree(.22,16,40,WD);tree(cold?.1:.42,34,72,FA)}
   if(kind==='drop'){tree(.05,8.6,11,NR);tree(cold?.08:.4,20,72,TR.drop)}
   if(reg.trees.avenue&&P.rid[i]===0&&i%5===0&&kind!=='up'&&kind!=='drop'&&P.y[i]<30){const u=sd*7.3,x=P.x[i]+cx*u,z=P.z[i]+sx*u;if(ok(x,z,6.6)){add(i*2,'poplar',mtx(x,G.H(x,z)-.2,z,.9+rnd()*.3,rnd()*6,.03));G.colliders.push([x,G.H(x,z),z,.3,4])}}
   small(kind==='up'?.42:.2,6.9,13,['rockA','rockC','rockC']);small(.4,3.9,5.2,['rockC','grass','rockC'],.5);
   if(rnd()<(kind==='up'||kind==='drop'?.1:.05)){const[x,z]=spot(8.8,17);if(ok(x,z,8.4)){const y=G.H(x,z),s=.8+rnd()*.9;add(i*2,'rockB',mtx(x,y-.6*s,z,s,rnd()*6.3,.5));G.colliders.push([x,y,z,1.7*s,2])}}
  }if((i&63)===0)await G.breathe()}
 /* painted kerb stones on abyss edges, like real hill roads */
 const stone=K.join([K.paint(new THREE.CylinderGeometry(.16,.25,.62,10),'#fffaf0',0,.12,1.3),K.mv(K.paint(new THREE.CylinderGeometry(.2,.225,.2,10),'#ff4b3e',0,.05,1.3),0,.05,0)]);geos.stone=stone;
 for(let i=2;i<P.N-2;i+=2){const sec=G.secAt(i*2),h=P.h[i];if(P.br[i])continue;for(const sd of[-1,1])if((sd<0?sec.L:sec.R)==='drop'){const x=P.x[i]+Math.cos(h)*5.1*sd,z=P.z[i]+Math.sin(h)*5.1*sd;if(G.nearest(x,z).d<4.9)continue;add(i*2,'stone',mtx(x,P.y[i]-.05,z,1.05,rnd()*6,.12));G.colliders.push([x,P.y[i],z,.24,.75])}}
 /* modern edge: steel crash barrier with reflectors, and chevron boards on sharp bends */
 {const W=[[-.15,0],[-.1,-.055],[-.05,-.055],[0,0],[.05,-.055],[.1,-.055],[.15,0]],bp=[];for(let i=0;i<W.length-1;i++){const[a,b]=W[i],[c,d]=W[i+1];for(const[u,v,w]of[[[-1.02,a,b],[1.02,a,b],[1.02,c,d]],[[-1.02,a,b],[1.02,c,d],[-1.02,c,d]],[[1.02,a,b],[-1.02,a,b],[1.02,c,d]],[[1.02,c,d],[-1.02,a,b],[-1.02,c,d]]])bp.push(...u,...v,...w)}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));
  geos.rail=K.join([K.mv(K.paint(bg,'#e4e8f2',0,.05,.5),0,.62,-.05),K.box(.1,.8,.1,'#b4b8ca',0,.32,.05),K.mv(K.paint(new THREE.BoxGeometry(.11,.075,.03),'#ffb530',0,0),0,.62,-.115)]);
  const board=q=>{const a=[K.box(1.1,.78,.05,'#ffc62e',0,1.35,0),K.box(.08,1.5,.08,'#a9a3bf',0,.5,.05)];for(const x of[-.24,.2])for(const s of[-1,1])a.push(K.mv(K.paint(new THREE.BoxGeometry(.13,.42,.02),'#2f2a4a',0,0),x,1.35+s*.14,-.034,0,0,q*s*.62));return K.join(a)};geos.chevL=board(1);geos.chevR=board(-1);let last=-99;
  for(let i=2;i<P.N-2;i++){const s=i*2,pv=G.paved(s);if(pv<.55||P.br[i]||P.rid[i-2]!==P.rid[i+2])continue;const sec=G.secAt(s),h=P.h[i],cv=Math.atan2(Math.sin(P.h[i+2]-P.h[i-2]),Math.cos(P.h[i+2]-P.h[i-2]))/8;
   for(const sd of[-1,1]){if((sd<0?sec.L:sec.R)!=='drop')continue;const x=P.x[i]+Math.cos(h)*4.35*sd,z=P.z[i]+Math.sin(h)*4.35*sd;if(G.nearest(x,z).d<4.1)continue;const dy=(P.y[i+1]-P.y[i-1])/4;const M=new THREE.Matrix4().compose(new V3(x,P.y[i]-.12,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-h+(sd>0?Math.PI/2:-Math.PI/2)+Math.PI,-Math.atan(dy)*sd,'YXZ')),new V3(1,1,1));add(s,'rail',M);
    if(Math.abs(cv)>.016&&sd===-Math.sign(cv)&&i-last>4){last=i;const X=P.x[i]+Math.cos(h)*4.95*sd,Z=P.z[i]+Math.sin(h)*4.95*sd;add(s,cv>0?'chevR':'chevL',new THREE.Matrix4().compose(new V3(X,P.y[i]-.2,Z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-h+Math.PI+sd*.35,0)),new V3(1,1,1)))}}}}
 await G.planting(add,mtx);await G.breathe();
 G.segs=put.map(({g,c})=>{const o=new THREE.Group();for(const k in g){const l=g[k],soft=['lawn','daisy','poppy','mari','fern'].includes(k),im=new THREE.InstancedMesh(geos[k],soft?lawnMat:TYPES[k]&&TYPES[k][1]?swayMat:G.mat,l.length);im.userData.n=soft||k==='peb'?l.length:0;l.forEach((m,i)=>{im.setMatrixAt(i,m);const v=.88+((i*37)%11)/11*.24;im.setColorAt(i,tint.setRGB(v*(1+((i*13)%7-3)*.018),v,v*(1-((i*13)%7-3)*.02)))});im.castShadow=!soft&&k!=='peb'&&!['grass','rockC','flowO','flowP','tea','saffron','rush'].includes(k);im.receiveShadow=!['grass'].includes(k);im.computeBoundingSphere();im.userData.k=k;im.userData.small=soft||k==='peb'||['grass','rockC','flowO','flowP','stone','log','tea','rail','chevL','chevR','saffron','rush'].includes(k);o.add(im)}scene.add(o);o.userData.s=c;return o});
 /* far forest on the wide land */
 {const con=TR.far.some(k=>/pine/.test(k))&&!TR.far.includes('jungle'),g=con?K.paint(new THREE.ConeGeometry(3,11,5,1,true),reg.pal.g[3],0,.35,3):G.hiQ!==true?K.mv(K.paint(new THREE.IcosahedronGeometry(4.4,0),reg.pal.g[3],0,.45,3),0,-1.5,0,0,0,0,[1,.85,1]):K.join([[0,.4,0,3.3,0],[2.4,-.9,.9,2.5,1],[-2.1,-.7,1.2,2.6,2],[.2,-1,-2.4,2.5,3]].map(([x,y,z,r,k])=>K.mv(K.paint(new THREE.IcosahedronGeometry(r,0),k%2?reg.pal.g[0]:reg.pal.g[3],0,.5,3),x,y-1,z,k,k*2,0,[1,.82,1]))),by=new Map(),sn=reg.pal.snow-10;let c=0;for(const v of G.farV){if(v[3]>1500||rnd()<(reg.bare??.3)||v[1]>sn)continue;const near=v[3]<430;for(let q=0;q<(near?(lite?1:3):1);q++){const x=v[0]+(rnd()-.5)*19,z=v[2]+(rnd()-.5)*19;if(G.riverAt(x,z).a<8||reg.dry&&G.isDry(x,z)||reg.zone(x,z,v[1],{})!=='wood'&&rnd()<.8)continue;const y=G.H(x,z),sl=Math.abs(G.H(x+4,z)-y)+Math.abs(G.H(x,z+4)-y);if(sl>7)continue;const k=Math.floor(x/480)+'_'+Math.floor(z/480),S=(.7+rnd()*.7)*(near?1:1.7);(by.get(k)||by.set(k,[]).get(k)).push(mtx(x,y+3.9*S,z,S,rnd()*6))}if((++c&511)===0)await G.breathe()}
  for(const l of by.values()){const im=new THREE.InstancedMesh(g,con?swayMat:G.farMat||(G.farMat=G.hazeMat(new THREE.MeshLambertMaterial({vertexColors:true}))),l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.computeBoundingSphere();scene.add(im)}}
 if(!farG){LO=true;farG={};for(const k of['pineA','pineB','pineC','leaf','rhodo','gold','sakura','rockA','rockB','flowO','flowP','rockC','tea','poplar','chinar','apple','palm','banana','treefern','bamboo','jungle','saffron'])farG[k]=TYPES[k][0]();LO=false}const far=farG;
 for(const o of G.segs)for(const m of o.children)if(far[m.userData.k])m.userData.lod=[geos[m.userData.k],far[m.userData.k]];G.lod=new Map(Object.keys(far).map(k=>[geos[k],far[k]]));for(const n of G.near){const l=G.lod.get(n[0].geometry);if(l)n[0].userData.lod=[n[0].geometry,l]}
};

/* ---------- hand-placed things ---------- */
const house=(w,h,d,wall,roof)=>{const a=[K.box(w+.5,.5,d+.5,['#8b81b6','#7a70a5'],0,.05,0),K.box(w,h,d,wall,0,h/2+.2,0,0,0,0,.03),K.box(w+.06,.22,d+.06,'#a8553f',0,h*.52+.2,0)];
 const rl=Math.hypot(d/2+.7,1.5),an=Math.atan2(1.5,d/2+.7);for(const s of[-1,1])a.push(K.box(w+1.3,.14,rl,roof,0,h+.92,s*(d/4+.33),s*an,0,0,.06));
 const tri=new THREE.BufferGeometry();const hd=d/2;tri.setAttribute('position',new THREE.Float32BufferAttribute([w/2,h+.2,hd,w/2,h+.2,-hd,w/2,h+1.45,0,-w/2,h+.2,-hd,-w/2,h+.2,hd,-w/2,h+1.45,0],3));a.push(K.paint(tri,wall,.02));
 for(const s of[-1,1])for(let i=0;i<Math.floor(w/1.7);i++){const x=-w/2+1+i*1.7;a.push(K.box(.95,1.05,.1,'#fdf6e8',x,h*.72+.2,s*(d/2+.03)),K.box(.74,.84,.12,i%2?'#46618c':'#ffd98a',x,h*.72+.2,s*(d/2+.05)))}
 a.push(K.box(.95,1.6,.12,'#2f7f86',0,1.0,d/2+.05),K.box(.95,1.6,.12,'#2f7f86',0,1.0,-d/2-.05));return K.join(a)};
const chorten=G.chorten=()=>{const w=['#fbf5ea','#f3ead9'];return K.join([K.box(3,.6,3,w,0,.3,0),K.box(2.4,.6,2.4,w,0,.9,0),K.box(1.9,.5,1.9,w,0,1.45,0),K.mv(K.paint(new THREE.SphereGeometry(.95,20,10,0,6.2832,0,1.7),w,0,.12,1.3),0,1.75,0),K.box(.7,.5,.7,w,0,2.85,0),K.cyl(.08,.34,1.5,6,['#e8b23c','#d99e2e'],0,3.8,0),K.mv(K.paint(new THREE.IcosahedronGeometry(.17,0),'#f3c955'),0,4.65,0)])};
const flags=(a,b,n)=>{const g=[],col=['#5b9cf0','#fffdf8','#f4675a','#62c072','#ffd454'];g.push(K.tube([a[0],a[1]-5,a[2]],[a[0],a[1]+.3,a[2]],.07,'#8a6248',5),K.tube([b[0],b[1]-5,b[2]],[b[0],b[1]+.3,b[2]],.07,'#8a6248',5));
 const pt=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(Math.PI*t)*1.1,mix(a[2],b[2],t)];const an=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);
 for(let i=0;i<n;i++){const p=pt((i+.5)/n);g.push(K.mv(K.paint(new THREE.BoxGeometry(.32,.38,.02),col[i%5],.02),p[0],p[1]-.2,p[2],(rnd()-.5)*.7,an,0));if(i<n-1)g.push(K.tube(pt(i/n),pt((i+1)/n),.015,'#fff',3))}return K.join(g)};
const milestone=()=>K.join([K.box(.62,.75,.26,'#fbf5ea',0,.37,0),K.mv(K.paint(new THREE.CylinderGeometry(.31,.31,.26,10,1,false,0,Math.PI),'#f5b92f',.02),0,.75,0,Math.PI/2,Math.PI/2,0),K.box(.4,.07,.28,'#3b3a55',0,.52,0),K.box(.26,.07,.28,'#3b3a55',0,.36,0)]);
const cow=(c,i)=>G.clay('cow'+i)||K.join([K.paint(K.mv(new RoundedBoxGeometry(.72,.78,1.4,3,.3),0,1,0),c,0,.2,3),K.box(.36,.42,.5,c[0],0,1.32,-.88,.3),K.box(.26,.2,.16,'#e9b7a3',0,1.2,-1.14,.3),K.tube([.16,1.5,-.85],[.36,1.72,-.85],.04,'#f1e6cf',4,.015),K.tube([-.16,1.5,-.85],[-.36,1.72,-.85],.04,'#f1e6cf',4,.015),...[[-.2,-.5],[.2,-.5],[-.2,.5],[.2,.5]].map(([x,z])=>K.box(.15,.72,.17,c[0],x,.36,z)),K.tube([0,1.25,.68],[.05,.6,.82],.03,c[0],4)]);
/* painted sign boards */
G.textMat=(draw,w=512,h=160)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return haze(new THREE.MeshLambertMaterial({map:t}))};
const FONT="800 72px 'Baloo 2',system-ui,sans-serif";
G.flags=flags;G.milestone=milestone;
async function props(scene,geos,lite){
 G.props=[];await G.decor(scene,geos,lite);await G.breathe();
 const add=(g,s,u,ry=0,dy=0,col)=>{const p=G.at(s),x=p.x+Math.cos(p.h)*u,z=p.z+Math.sin(p.h)*u,y=Math.abs(u)<6.4?p.y:G.H(x,z);const m=g.isObject3D?g:new THREE.Mesh(g,G.mat);m.position.set(x,y+dy,z);m.rotation.y=-p.h+ry;m.castShadow=m.receiveShadow=true;scene.add(m);if(col)G.colliders.push([x,y,z,col,4]);G.props.push(m);return m};G.addProp=add;
 const ms=milestone();for(const r of G.roads)if(!r.exit)for(let s=r.s0+70;s<r.s1-40;s+=230)if(!G.onBridge(s)&&G.nearest(G.at(s).x-Math.cos(G.at(s).h)*5.5,G.at(s).z-Math.sin(G.at(s).h)*5.5).d>5)add(ms,s,-5.5);
 const cc=[['#a56b4c'],['#fff3e2'],['#6a5566']];G.villages.forEach((v,i)=>{const s=v.s+v.half*.8,u=i%2?-7.4:7.6,q=G.at(s),x=q.x+Math.cos(q.h)*u,z=q.z+Math.sin(q.h)*u;if(G.free(x,z)&&G.nearest(x,z).d>6&&Math.abs(G.H(x,z)-q.y)<2)add(cow(cc[i%3],i%3),s,u,i*1.7,0,.7)});
}

/* ---------- sky, sun, peaks, clouds ---------- */
G.MOODS={
 morning:{name:'Morning',ray:.36,el:33,az:-98,sun:'#ffe9c4',si:3.5,sky:'#a9c8ff',gnd:'#c99a86',hi:1.35,top:'#2f8df0',mid:'#7fd0f7',hor:'#fff0d2',glow:'#fff1cf',haze:'#8fc8f2',hs:'#ffe9c9',low:'#eef6fb',k:.00042,cloud:'#ffffff',ex:1.0},
 golden:{name:'Golden',ray:.5,el:22,az:-76,sun:'#ffb765',si:4.2,sky:'#c3b4e4',gnd:'#cf9c8c',hi:1.8,top:'#5b6fc0',mid:'#f0a58e',hor:'#ffd594',glow:'#ffe2a0',haze:'#e9b3a8',hs:'#ffcf86',low:'#ffdcc0',k:.0005,cloud:'#ffe3cf',ex:1.08},
 night:{name:'Night',el:38,az:-118,md:[-34,17],sun:'#a9c0ff',si:1.5,sky:'#5a74c8',gnd:'#3a3266',hi:1.25,top:'#0a1244',mid:'#1d2f78',hor:'#4a5cab',glow:'#9db4f4',haze:'#2b3d86',hs:'#3b4f9c',low:'#5468b0',k:.00045,cloud:'#8b9ad8',ex:1.08,nt:1,pk:[1.35,1.45,1.75]},
 mist:{name:'Mist',ray:.42,el:42,az:-120,sun:'#f4efe4',si:1.9,sky:'#cfe0ea',gnd:'#9d9db5',hi:2.5,top:'#a9c7d4',mid:'#cfdfe2',hor:'#e8ecea',glow:'#ffffff',haze:'#d5e0e3',hs:'#eef0ea',low:'#e8eef0',k:.0042,cloud:'#f4f7f7',ex:1.0}};
G.buildSky=(scene)=>{
 const u=G.skyU=G.skyU||{top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},glow:{value:C('#fff')},sd:{value:new V3(0,1,0)},nt:G.haze.nt,cv:{value:0}};const root=G.rootScene||scene;if(!G.sky){
 const sky=G.sky=new THREE.Mesh(new THREE.SphereGeometry(7000,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;uniform vec3 top,mid,hor,glow,sd;uniform float nt,cv;float hs(vec3 p){return fract(sin(dot(p,vec3(12.989,78.233,37.719)))*43758.545);}void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(hor,mid,smoothstep(-.02,.2,h));c=mix(c,top,smoothstep(.12,.62,h));float s=max(dot(n,sd),0.);c=mix(c,glow,pow(s,7.)*.45);if(nt>.001){for(int k=0;k<2;k++){vec3 q=n*(k==0?95.:190.),f=floor(q);float r=hs(f);float d=length(fract(q)-.5);c+=vec3(.85,.92,1.)*smoothstep(k==0?.26:.36,.03,d)*step(k==0?.955:.93,r)*(k==0?1.5:.7)*smoothstep(.02,.2,h)*nt*(1.-cv);}float mw=exp(-pow(dot(n,normalize(vec3(.62,.35,.70)))/.17,2.));c+=vec3(.20,.22,.40)*mw*smoothstep(.0,.35,h)*.55*nt*(1.-cv);c+=glow*pow(s,60.)*.32*nt;} vec3 dc=vec3(1.,.98,.9);if(nt>.5){vec3 mx=normalize(cross(sd,vec3(0.,1.,0.)));vec2 mp=vec2(dot(n,mx),dot(n,cross(mx,sd)))*26.;float cr=smoothstep(.42,.3,length(mp-vec2(.35,.25)))+smoothstep(.3,.2,length(mp-vec2(-.4,.4)))+smoothstep(.36,.26,length(mp-vec2(-.15,-.45)));dc=mix(vec3(1.,.99,.92),vec3(.82,.84,.92),clamp(cr,0.,1.)*.6);} c=mix(c,dc,smoothstep(.9987,.9991,s)*(1.-cv*.92));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 sky.frustumCulled=false;sky.renderOrder=2;/* drawn last, only where nothing covers it */root.add(sky);
 G.sun=new THREE.DirectionalLight('#fff',3);G.hemi=new THREE.HemisphereLight('#fff','#fff',1.6);root.add(G.sun,G.sun.target,G.hemi)}
 /* the high Himalaya: a faceted ring with the Kanchenjunga massif straight ahead */
 const ridged=(x,y)=>{let v=0,a=1,f=1;for(let i=0;i<4;i++){const n=1-Math.abs(noise(x*f+i*7,y*f));v+=n*n*a;a*=.5;f*=2.1}return v/1.9};
 const ring=(R0,R1,nr,na,hf,mat)=>{const V=[],w=na+1;for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const e=i%na,r=mix(R0,R1,j/nr)*(1+Math.sin(e*12.9+j*7.3)*.012),a=e/na*6.2832+Math.sin(e*5.1+j*3.7)*.2*6.28/na*(e?1:0),x=Math.sin(a)*r,z=-Math.cos(a)*r;V.push([x,hf(x,z,j/nr,a>Math.PI?a-6.2832:a),z])}
  const NN=G.gridN(V,w,nr+1).map(n=>n[1]<0?n.map(v=>-v):n);for(let j=0;j<=nr;j++){const a=NN[j*w],b=NN[j*w+na],m=a.map((v,k)=>(v+b[k])/2);NN[j*w]=NN[j*w+na]=m}
  const ix=[];for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const A=j*w+i,B=A+1,E=A+w,F=E+1;ix.push(A,B,E,B,F,E)}const cv=V.map((v,k)=>{const i=k%w,j=(k/w)|0,g=(a,b)=>V[clamp(b,0,nr)*w+((a%na)+na)%na][1];return clamp(((g(i-1,j)+g(i+1,j)+g(i,j-1)+g(i,j+1))/4-v[1])/95,-1,1)});return G.gridMesh(V.flat(),NN.flat(),V.flatMap((_,k)=>[99,cv[k]]),ix,mat)};
 if(!G.peakMat.userData.gl){G.peakMat.userData.gl=1;const o=G.peakMat.onBeforeCompile;G.peakMat.onBeforeCompile=s=>{o(s);s.uniforms.peakGlow=G.peakGlow;s.fragmentShader='uniform vec3 peakGlow;\n'+s.fragmentShader.replace('min(hf,hazeMax)','min(hf*mix(.44,1.,smoothstep(.8,.97,hazeMax)),hazeMax)').replace('#include <opaque_fragment>','outgoingLight*=mix(vec3(1.),peakGlow,smoothstep(-60.,620.,vP.y)*(1.-smoothstep(.86,.97,hazeMax)));\n#include <opaque_fragment>')}}
 const RG=G.region,PK=RG.peaks,az=PK.az||0,rm=Math.max(G.bounds[1]-G.bounds[0],G.bounds[3]-G.bounds[2])/2+(RG.margin||640),KR=rm/1840;
 let eY=0;{const T=G._t;let n=0;for(let i=0;i<=T.nx;i+=3){eY+=T.FH[i]+T.FH[T.nz*T.W+i];n+=2}for(let j=0;j<=T.nz;j+=3){eY+=T.FH[j*T.W]+T.FH[j*T.W+T.nx];n+=2}eY=eY/n-G.minY}
 const massif=a=>{a-=az;let v=Math.exp(-(((a-.12)/.2)**2))*1.0+Math.exp(-(((a-.42)/.1)**2))*.45+Math.exp(-(((a+.3)/.14)**2))*.5;if(!PK.kanch)v=v*.55+.5*Math.exp(-((G.wrap(a-1.5)/.25)**2))+.5*Math.exp(-((G.wrap(a+1.4)/.2)**2))+.42*Math.exp(-((G.wrap(a-2.8)/.3)**2));return v};
 PU.pkY.value=G.minY+(PK.snow||330)+120;
 if(PK.h){const peaks=ring(3300*KR,5700*KR+200,24,300,(x,z,t,a)=>{const env=Math.sin(Math.min(1,t*1.25)*Math.PI*.5)*(t>.86?1-(t-.86)*4:1),r=ridged(x*.00045+3,z*.00045);return -500+env*(560+eY*.6+(Math.pow(r,1.5)*820+massif(a)*(880+r*620))*PK.h)},G.peakMat);
 peaks.position.set(G.cx,G.minY,G.cz);scene.add(peaks);G.peaks=peaks}else G.peaks=null;
 const hf=(x,z,t)=>{let v=eY-150+t*90+Math.sin(t*Math.PI)*70+Math.pow(ridged(x*.0011,z*.0011+4),1.5)*(210+t*330)*RG.hill;if(PK.sea){const s=sst(-200,700,z);v=mix(v,-6+ridged(x*.002,z*.002)*5*0,s)}return v};const hills=ring(1780*KR,3500*KR,18,170,hf,G.hillMat);G.hillY=(x,z)=>G.minY+hf(x,z,clamp((Math.hypot(x,z)-1780*KR)/(1720*KR),0,1));G.hillR=1780*KR;
 hills.position.set(G.cx,G.minY,G.cz);scene.add(hills);
 /* cloud sea: soft faceted puffs lying in the valleys */
 const puff=()=>{const a=[];for(let i=0;i<6;i++){const r=1-Math.abs(i-2.5)*.17+rnd()*.2;const gg=puffG(r,G.lite?-1:1,.1);if(i===1||i===4){rnd();rnd();continue}a.push(K.mv(K.paint(gg,'#ffffff',0,.06,3),(i-2.5)*.85,r*.25,(rnd()-.5)*1.1,0,rnd()*6,0,[1.15,.62,1]))}return K.join(a)};
 if(!G.cloudMat){G.cloudMat=haze(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#8fa0c0',emissiveIntensity:.35}));G.emis.push([G.cloudMat,.35])}
 const pg=puff(),sect=Array.from({length:8},()=>[]),M=new THREE.Matrix4(),Q=new THREE.Quaternion();
 for(let i=0;i<130;i++){const hi=i>=100;let x,z,y,s;if(hi){const a=rnd()*6.283,r=1500+rnd()*2000;x=G.cx+Math.sin(a)*r;z=G.cz-Math.cos(a)*r;y=600+rnd()*420;s=60+rnd()*80}else{let k=0;do{x=G.cx+(rnd()-.5)*(G.bounds[1]-G.bounds[0]+1100);z=G.cz+(rnd()-.5)*(G.bounds[3]-G.bounds[2]+1100)}while(G.nearest(x,z).d<230&&k++<9);if(k>9)continue;y=G.H(x,z)+18+rnd()*70;s=30+rnd()*60}
  Q.setFromEuler(new THREE.Euler(0,rnd()*6,0));M.compose(new V3(x,y,z),Q,new V3(s*1.25,s*(hi?.55:.6),s));sect[Math.floor((Math.atan2(x-G.cx,z-G.cz)/6.2832+.5)*7.999)].push(M.clone())}
 G.clouds=new THREE.Group();for(const l of sect)if(l.length){const im=new THREE.InstancedMesh(pg,G.cloudMat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.computeBoundingSphere();G.clouds.add(im)}scene.add(G.clouds);
};
/* put a palette on the whole world: sun, sky, haze, clouds and the glow on the high peaks */
G.moodPal=k=>Object.assign({hm:k==='mist'?.97:.74,pk:[1,1,1],nt:0},G.MOODS[k]);
G.applyPal=(m,renderer)=>{const e=m.el*Math.PI/180,a=m.az*Math.PI/180;G.haze.sunDir.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
 G.sun.color.set(m.sun);G.sun.intensity=m.si;G.hemi.color.set(m.sky);G.hemi.groundColor.set(m.gnd);G.hemi.intensity=m.hi;
 const u=G.skyU;u.top.value.set(m.top);u.mid.value.set(m.mid);u.hor.value.set(m.hor);u.glow.value.set(m.glow);G.haze.hazeCol.value.set(m.haze);G.haze.hazeSun.value.set(m.hs);G.haze.hazeLow.value.set(m.low);G.haze.hazeK.value=m.k*(G.region.haze||1);G.haze.lowY.value=G.minY-60;G.cloudMat.color.set(m.cloud);renderer.toneMappingExposure=m.ex;G.haze.hazeMax.value=m.hm;G.peakGlow.value.set(...m.pk);const nt=m.nt||0;G.haze.nt.value=nt;G.haze.rimK.value=mix(.32,.2,nt);if(m.md){const b=m.md[0]*Math.PI/180,q=m.md[1]*Math.PI/180;G.skyU.sd.value.set(Math.sin(b)*Math.cos(q),Math.sin(q),-Math.cos(b)*Math.cos(q))}else G.skyU.sd.value.copy(G.haze.sunDir.value);G.scene.environmentIntensity=mix(.55,.2,nt);if(G.rayU){G.rayU.k.value=(m.ray??.2)*(m.nt?.45:1);G.rayU.col.value.set(m.glow)}for(const[q,v]of G.emis)q.emissiveIntensity=v*mix(1,.3,nt)};
G.setMood=(k,renderer)=>{G.mood=k;G.day.from(k);G.applyPal(G.skyPal?G.skyPal():G.day.pal(),renderer)};
}
