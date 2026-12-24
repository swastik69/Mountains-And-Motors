/* REGIONS: five states, each with its own land shape, rivers, roads, plants and landmarks.
   x runs east, z runs south, heights in metres. Roads are lines of points; {f:river} follows a river, {zig} climbs in hairpins. */
{
const {clamp,mix,sst,noise,ridged}=G,E=Math.exp,hyp=Math.hypot;
/* a river valley: flat strip, then steep sides that ease off towards the ridge */
const val=(r,flat,H,L,up=0)=>r.a<0?r.y-1:r.y+up+3.5*sst(0,8,r.a)+flat*.05*Math.min(1,r.a/flat)+H*(1-E(-Math.max(0,r.a-flat)/L));
const hills=(x,z,k)=>ridged(x*.0026+3,z*.0026,4)*k;
/* four roads leave every camp, one to each of the other states */
const ORDER=G.ORDER=['uttarakhand','kashmir','sikkim','arunachal','meghalaya'];
const mid=(id,n,h)=>{const b=G.road(id).br[n],i=(b.a+b.b)>>1,P=G.path;return[P.x[i],P.z[i],P.y[i]+h]},along=(id,t,h)=>{const r=G.road(id),q=G.at(r.s0+t*r.len);return[q.x,q.z,q.y+h]};
const camp=(me,main,x,z,h,y=null)=>{const r=Math.PI/180;return ORDER.filter(o=>o!==me).map((o,i)=>{const a=(h+[-78,-27,27,78][i])*r,b=a+[-.25,-.12,.12,.25][i],p=(d,q)=>[x+Math.sin(q)*d,z-Math.cos(q)*d,y];return{id:'x_'+o,exit:o,name:'Road to '+o[0].toUpperCase()+o.slice(1),from:main,tar:1,p:[[x,z,y],p(24,a),p(70,a),p(150,(a+b)/2),p(250,b)]}})};
const zoneBy=(l,d)=>(x,z,y,r)=>{for(const[k,X,Z,R]of l)if((x-X)**2+(z-Z)**2<R*R)return k;return d(x,z,y,r)};

G.REG={
/* ================= UTTARAKHAND: two rivers become the Ganga ================= */
uttarakhand:{name:'Uttarakhand',line:'Where two rivers become the Ganga',seed:11,rough1:1,
 rivers:[{id:'bhagi',w:8,col:'white',cliff:2.2,p:[[-900,-2150,62],[-740,-1750,50],[-610,-1330,40],[-420,-980,28],[-190,-720,14],[-14,-500,3,13]]},{id:'alak',w:10,col:'jade',cliff:2.2,p:[[1080,-1900,60],[860,-1500,46],[650,-1140,32],[430,-840,18],[190,-650,8],[0,-496,3,13]]},{id:'ganga',w:18,col:'ganga',cliff:2,p:[[-4,-505,3],[50,-260,0],[-50,60,-4],[-170,360,-8],[-60,720,-12],[120,1020,-15],[70,1420,-18],[90,1900,-22]]}],
 base(x,z,R){const a=Math.min(R.bhagi.a,R.alak.a,R.ganga.a);let h=Math.min(val(R.bhagi,5,215,150),val(R.alak,7,215,150),val(R.ganga,12,200,165));h+=hills(x,z,80)*sst(40,300,a)+sst(420,1000,a)*150;const s=sst(200,60,hyp(x+10,z+610));h=mix(h,Math.min(h,34+(-(z+520))*.12),s);const c=sst(210,90,hyp(x-110,z+1760));return mix(h,232,c)},
 roads:[
  {id:'r1',name:'Rishikesh road',tar:1,p:[{f:'ganga',o:74,a:.86,b:.05,n:11,w:9,name:'Rishikesh road'},{f:'bhagi',o:66,a:.92,b:.49,n:7,w:7,name:'Bhagirathi gorge'},[-668,-1420,null,'Bhagirathi bridge'],[-585,-1480],[-470,-1560],[-300,-1600,null,'Pine shoulder'],[-120,-1650],[30,-1690,null,'Ganga camp'],[110,-1760]]},
  {id:'r2',name:'Lakshman Jhula road',from:'r1',to:'r1',bridge:'jhula',clear:17,p:[[-116,520,null,'Lakshman Jhula'],[-90,508],[-52,470,null,'Tapovan'],{f:'ganga',o:-78,a:.36,b:.07,n:5,w:8,name:'East bank'},{f:'alak',o:-70,a:.90,b:.34,n:8,w:9,name:'Alaknanda gorge'},[760,-1480,null,'Alaknanda bridge'],[700,-1560],[560,-1600,null,'Ridge climb'],[400,-1640],[240,-1690],[60,-1720]]},
  {id:'t',name:'Devprayag town road',tar:1,from:'r1',to:'r2',bridge:'jhula',clear:11,p:[[-190,-600],[-120,-640,null,'Devprayag bridge'],[-40,-650,null,'Devprayag'],[40,-655],[110,-640],[190,-560]]},
  {id:'h',name:'Chandrabadni ridge',from:'t',to:'r1',p:[[0,-655],[4,-700,null,'Temple steps'],{zig:[0,-730,20,-1080,58,6]},[60,-1140,null,'Chandrabadni ridge'],[20,-1260],[70,-1400],[20,-1530],[20,-1640]]},
  ...camp('uttarakhand','r1',110,-1760,0)],
 zone:zoneBy([['meadow',110,-1760,110],['meadow',20,-1240,120]],(x,z,y)=>y>150?(noise(x*.006,z*.006)>-.1?'wood':'meadow'):noise(x*.007,z*.007)>.15?'wood':noise(x*.01+4,z*.01)>.25?'field':'meadow'),
 villages:[{road:'t',t:.5,len:120,name:'Devprayag',kind:'dev'},{road:'r1',t:.05,len:120,name:'Rishikesh',kind:'plain'},{road:'r2',t:.075,len:110,name:'Tapovan',kind:'dev'},{road:'r1',t:.47,len:90,name:'Ghansali',kind:'plain'},{road:'r2',t:.60,len:90,name:'Alaknanda village',kind:'plain'},{road:'h',t:.72,len:80,name:'Chandrabadni',kind:'plain'}],
 falls:[{road:'r1',t:.33,name:'Neer Falls',H:23},{road:'r2',t:.72,name:'Garud Falls',H:22},{road:'r1',t:.58,name:'Bhagirathi Falls',H:20}],
 rough:[['r2',.5],['r1',.66]],start:{road:'r1',s:16,dir:1},
 chai:[['r1',.12],['r2',.17],['h',.66],['r1',.9]],
 cards:[['jhula','Lakshman Jhula','r1',.225,-1,()=>mid('r2',0,3)],['dev','The two rivers meet','r1',.445,1,()=>[2,-520,14]],['temple','Raghunath steps','t',.42,-1,()=>[-6,-592,44]],['ridge','Chandrabadni ridge','h',.78,1,()=>[300,-5200,1300]],['alak','Alaknanda gorge','r2',.5,-1]],
 trees:{wood:['pineA','pineB','leaf','pineC'],far:['pineB','pineA','leaf'],meadow:['leaf','pineC','gold'],near:['rhodo','leaf'],village:['leaf','gold','banana'],drop:['pineA','leaf']},
 pal:{g:['#4fa339','#7fc23c','#a9d653','#3f8f42'],r:['#8a7a8f','#b7a39c','#e0cdb8'],sand:'#e9dcc0',field:'#d9c24a',snow:1e4},
 peaks:{h:1.7,snow:250,az:.1,near:.9},hill:1.1,fog:'#9fc6ea',rail:'stone'},

/* ================= KASHMIR: a bowl of lakes and meadows ringed by snow ================= */
kashmir:{name:'Kashmir',line:'A bowl of lakes and meadows, ringed by snow',seed:23,rough1:.55,
 rivers:[{id:'sindh',w:8,col:'jade',p:[[1500,-2500,112],[1230,-2130,98],[1010,-1800,84],[800,-1450,60],[610,-1100,34],[480,-820,12],[380,-560,1],[310,-350,-.2],[205,-205,-.6]]},{id:'jhelum',w:12,col:'olive',p:[[-1300,1000,0],[-820,1010,0],[-540,820,0],[-300,980,-1],[-50,840,-1],[220,980,-1],[480,820,-1],[800,960,-2],[1300,940,-2]]}],
 lakes:[{x:-14,z:-24,rx:312,rz:286,y:-.4,wob:.07,col:'dal'},{x:-1150,z:-420,rx:60,rz:40,y:149,wob:.2,col:'alpine'}],
 base(x,z,R){const q=hyp(x/(x<0?640:1000),(z-60)/(z<0?980:1300)),n=ridged(x*.0022,z*.0022+5,4);let h=2.4+noise(x*.004,z*.004)*1.6+(255+n*130)*Math.pow(sst(.9,1.8,q),1.05);
  const s=R.sindh,v=s.y+3*sst(0,8,s.a)+Math.min(1,s.a/60)*3+(215+n*70)*(1-E(-Math.max(0,s.a-58)/120));h=Math.min(h,v);if(R.jhelum.a<80&&q<1.1)h=mix(Math.min(h,2.4),h,sst(20,80,R.jhelum.a));
  h=mix(h,152+noise(x*.01,z*.01)*3,sst(300,130,hyp((x+1040)*1.15,z+300)));return mix(h,s.y+14,sst(230,120,hyp(x-880,z+1950))*sst(0,30,s.a))},
 roads:[
  {id:'av',name:'Poplar avenue',tar:1,p:[[150,1560,null,'Poplar avenue'],[130,1340],[104,1130],[84,900,null,'Jhelum bridge'],[92,700,null,'Saffron fields'],[84,520],[96,410,null,'Srinagar'],[126,322],{lk:0,o:17,a:1.0,b:-.5,n:7,name:'Dal boulevard',ni:1},[300,-300],[272,-420],[276,-540],{f:'sindh',o:68,a:.74,b:.32,n:8,w:9,name:'Sindh valley'},[850,-1860,null,'Sonamarg'],[880,-1970]]},
  {id:'bl',name:'Nishat boulevard',tar:1,from:'av',to:'av',p:[[92,440],[30,345,null,'Houseboats'],{lk:0,o:16,a:1.82,b:4.3,n:11,name:'Mughal garden',ni:6},[-10,-352],[130,-392],[272,-440]]},
  {id:'gu',name:'Gulmarg road',from:'bl',to:'av',grade:.14,p:[[-350,-30],[-450,-40,null,'Apple orchards'],[-570,-20],{zig:[-600,-20,-880,-90,72,7],names:'Pine bend'},[-960,-170,null,'Gulmarg'],[-1010,-300],[-1000,-450],[-960,-620,170,'Apharwat balcony'],[-850,-820,182],[-680,-1000,194],[-470,-1150,202,'Zoji La'],[-240,-1250,204],[-20,-1330,200],[200,-1430,190,'Zero point'],[390,-1560,172],[540,-1700,150,'Down to Sonamarg'],[700,-1790,124],[815,-1800,104]]},
  ...camp('kashmir','av',880,-1970,-20)],
 zone:zoneBy([['meadow',880,-1970,140],['meadow',-1030,-300,190],['field',90,640,170]],(x,z,y,r)=>z>450&&Math.abs(x)<420?(noise(x*.004,z*.004)>.1?'field':'meadow'):y>25&&noise(x*.006,z*.006)>-.25?'wood':x<-420&&x>-600?'orchard':'meadow'),
 field:(x,z,h,D)=>h>14||z<430||z>1500||D<7?0:sst(.02,.14,noise(x*.004,z*.004))*sst(7,10,D),
 villages:[{road:'av',t:.265,len:150,name:'Srinagar',kind:'kash'},{road:'bl',t:.12,len:80,name:'Houseboats',kind:'kash',sides:'L'},{road:'gu',t:.055,len:80,name:'Tangmarg',kind:'kash'},{road:'gu',t:.44,len:100,name:'Gulmarg',kind:'kash'},{road:'av',t:.62,len:90,name:'Kangan',kind:'kash'},{road:'av',t:.05,len:90,name:'Pampore',kind:'kash'},{road:'av',t:.93,len:80,name:'Sonamarg',kind:'kash'}],
 falls:[{road:'gu',t:.66,name:'Zoji Falls',H:23},{road:'av',t:.72,name:'Sindh Falls',H:20,side:0}],
 rough:[['gu',.74],['gu',.58]],start:{road:'av',s:16,dir:1},
 chai:[['av',.24],['bl',.34],['gu',.46],['av',.9]],
 cards:[['saffron','Saffron fields','av',.2,1,()=>[10,690,2]],['dal','Shikaras on Dal lake','bl',.2,1,()=>[70,116,1]],['garden','Mughal garden','bl',.42,-1,()=>[-412,-20,6]],['gulmarg','Gulmarg meadow','gu',.47,1,()=>[-1190,-390,195]],['zoji','Zoji La','gu',.7,1]],
 trees:{hiY:70,wood:['pineB','pineA','pineB'],far:['pineB','pineA'],meadow:['chinar','poplar','pineC'],near:['chinar','apple'],village:['chinar','poplar'],orchard:['apple'],avenue:['poplar'],drop:['pineB','pineA']},
 pal:{g:['#5fb53a','#93d046','#c7ea62','#48a14b'],r:['#7b86ad','#a7b3d4','#dfe5f4'],sand:'#e6dcc4',field:'#a765d8',snow:205},
 peaks:{h:2.1,snow:60,az:.35,near:.62,ring:1},hill:1.25,fog:'#a7cdf2',rail:'steel',lake:'dal'},

/* ================= SIKKIM: the Silk Route hairpins ================= */
sikkim:{name:'Sikkim',line:'The old Silk Route and its thirty bends',seed:31,rough1:.8,
 rivers:[{id:'teesta',w:10,col:'emerald',cliff:2.2,p:[[-900,-1500,236],[-800,-1000,212],[-740,-500,158],[-700,0,92],[-660,480,36],[-520,900,10],[-330,1240,0],[-260,1650,-6],[-200,2050,-10]]}],
 lakes:[{x:215,z:-560,rx:120,rz:66,y:254,wob:.34,col:'alpine'},{x:-330,z:-960,rx:92,rz:120,y:262,wob:.16,col:'alpine'}],
 base(x,z,R){const n=ridged(x*.0024+2,z*.0024,4),t=(z+noise(x*.002,3)*90);let h=mix(268,34,sst(40,900,t)*.55+clamp((t-60)/800,0,1)*.45)-sst(880,1300,t)*26+n*20*sst(1100,300,t);
  if(t<120){h=mix(h,262+noise(x*.005,z*.005)*7+n*14,sst(120,-60,t));h+=26*E(-(((t-70)/62)**2))*sst(60,190,Math.abs(x-20))}
  h+=sst(520,1150,Math.abs(x-60)+Math.max(0,-t-1100)*.9)*170*(.4+n);const v=R.teesta;h=Math.min(h,v.y+3*sst(0,8,v.a)+290*(1-E(-Math.max(0,v.a-8)/190)));return h},
 roads:[
  {id:'z',name:'Zuluk loops',p:[[-40,1560,null,'Rongli'],[-20,1400],[30,1260],[10,1120,null,'Lower Zuluk'],[-10,960],{zig:[0,900,10,170,112,12],names:'Zuluk bend'},[60,110,null,'Thambi viewpoint'],[70,20],[10,-120,null,'Nathang valley'],[-40,-280],[30,-420],[70,-560,null,'Elephant lake'],[60,-690],[-40,-800],[-90,-960],[-60,-1130,null,'Silk Route camp'],[0,-1260]]},
  {id:'t',name:'Teesta road',tar:1,from:'z',to:'z',p:[[26,1250],[-90,1210,null,'Cardamom bridge'],[-190,1120],{f:'teesta',o:-72,a:.66,b:.415,n:8,w:9,name:'Teesta gorge'},[-606,-150,null,'Monastery hill'],[-548,-270],[-500,-390],[-510,-530,null,'Rhododendron climb'],[-450,-700],[-440,-860,null,'Tsomgo lake'],[-440,-1010],[-330,-1120],[-200,-1130],[-70,-1100]]},
  {id:'v',name:'Old mule road',from:'t',to:'z',grade:.15,p:[[-552,-262],[-430,-215,null,'Old mule road'],[-300,-90],[-180,-20],[-60,-60],[20,-90]]},
  ...camp('sikkim','z',0,-1260,10)],
 zone:zoneBy([['meadow',0,-1260,130]],(x,z,y)=>y>235?'meadow':z>880?(noise(x*.006,z*.006)>0?'tea':'wood'):noise(x*.005,z*.005)>-.35?'wood':'meadow'),
 villages:[{road:'z',t:.035,len:110,name:'Rongli',kind:'sik'},{road:'z',t:.12,len:90,name:'Lower Zuluk',kind:'sik'},{road:'z',t:.63,len:80,name:'Nathang',kind:'sik'},{road:'t',t:.52,len:110,name:'Monastery hill',kind:'sik'},{road:'t',t:.20,len:90,name:'Singtam',kind:'sik'},{road:'t',t:.83,len:80,name:'Tsomgo',kind:'sik'}],
 falls:[{road:'t',t:.32,name:'Seven Sisters of Sikkim',H:23},{road:'t',t:.65,name:'Naga Falls',H:21}],
 rough:[['v',.5],['z',.42]],start:{road:'z',s:16,dir:1},
 chai:[['z',.10],['z',.605],['t',.5],['t',.86]],
 cards:[['zuluk','Thirty bends of Zuluk','z',.592,-1,()=>[20,640,80]],['kupup','Elephant lake','z',.80,1,()=>[215,-560,255]],['gompa','Monastery hill','t',.525,1],['tsomgo','Tsomgo lake','t',.84,1,()=>[-330,-960,263]],['teesta','Teesta gorge','t',.36,-1,()=>[-690,180,66]]],
 trees:{wood:['pineB','rhodo','pineA','rhodo','leaf'],far:['pineB','pineA','rhodo'],meadow:['rhodo','pineC'],near:['rhodo','pineC'],village:['rhodo','sakura','bamboo'],drop:['pineA','rhodo']},
 pal:{g:['#46a03c','#79c43a','#b2dd55','#3a8f4a'],r:['#7f6fa8','#a893c8','#dccbe2'],sand:'#dccfc0',field:'#c9a63e',snow:276},
 peaks:{h:1.75,snow:120,az:-.12,near:.72,kanch:1},hill:1.1,fog:'#9ccaf2',rail:'stone'},

/* ================= ARUNACHAL: cloud forest and a frozen pass ================= */
arunachal:{name:'Arunachal',line:'Cloud forest, a frozen pass, a great monastery',seed:43,rough1:1,
 rivers:[{id:'dirang',w:10,col:'jade',cliff:2.2,p:[[-1300,360,64],[-900,470,46],[-540,620,28],[-180,740,14],[200,890,4],[600,1010,-6],[1000,1100,-14],[1400,1160,-20]]},{id:'tawang',w:9,col:'emerald',cliff:2.2,p:[[1300,-1240,86],[880,-1190,66],[480,-1100,46],[90,-1060,30],[-300,-1140,16],[-740,-1300,2],[-1200,-1400,-12]]}],
 lakes:[{x:-40,z:-150,rx:110,rz:62,y:263,wob:.2,col:'ice'},{x:205,z:-80,rx:52,rz:40,y:266,wob:.2,col:'ice'}],
 base(x,z,R){const a=Math.min(R.dirang.a,R.tawang.a),n=ridged(x*.0024,z*.0024+8,4);let h=Math.min(val(R.dirang,10,250,250),val(R.tawang,10,250,250))+n*70*sst(60,350,a)+sst(620,1100,a)*120;const c=sst(300,120,hyp((x-60)*.9,z+130));h=mix(h,268+noise(x*.01,z*.01)*3,c);
  {const g=hyp(x-250,(z+1000)*1.05);if(g<130)h=mix(h,Math.min(h,R.tawang.y+14+Math.max(0,g-40)*.1),sst(112,82,g))}
  const m=sst(170,70,hyp(x+640,z+880));h=mix(h,118,m);return mix(h,150,sst(190,90,hyp(x+930,z+760)))},
 roads:[
  {id:'s',name:'Sela road',grade:.135,p:[{f:'dirang',o:62,a:.86,b:.46,n:8,w:8,name:'Dirang river road'},[-170,790],[-212,722,null,'Dirang bridge'],[-240,650,null,'Dirang'],[-250,570],{zig:[-200,520,10,30,104,9],names:'Cloud bend'},[40,-20,null,'Sela Pass'],[92,-130],[70,-250,null,'Frozen lakes'],{zig:[40,-320,130,-850,96,9],names:'Forest bend',sd:-1},[60,-950,null,'Jang'],{f:'tawang',o:-60,a:.505,b:.63,n:4,w:6,name:'Tawang river'},[-420,-1100,null,'Monastery climb'],[-540,-1020],[-660,-900,null,'Tawang monastery'],[-800,-820],[-930,-760,null,'Tawang camp']]},
  {id:'o',name:'Old army road',from:'s',to:'s',grade:.14,p:[[-250,600],[-360,600,null,'Hot springs'],{f:'dirang',o:-64,a:.34,b:.14,n:5,w:8,name:'Upper Dirang'},[-950,330,null,'Landslide zone'],[-900,200],[-760,110],{zig:[-740,60,-660,-240,74,5],names:'Mist bend'},[-640,-330,null,'Bamboo ridge'],[-740,-470],[-700,-600],[-780,-690],[-815,-800]]},
  ...camp('arunachal','s',-930,-760,-60)],
 zone:zoneBy([['meadow',-930,-760,140],['meadow',60,-130,230]],(x,z,y)=>y>245?'meadow':noise(x*.006,z*.006)>-.45?'wood':'field'),
 field:(x,z,h,D)=>h>70||D<7?0:sst(.25,.35,noise(x*.005+9,z*.005))*sst(7,10,D),
 villages:[{road:'s',t:.255,len:120,name:'Dirang',kind:'aru'},{road:'s',t:.04,len:90,name:'Bomdila road',kind:'aru'},{road:'s',t:.795,len:90,name:'Jang',kind:'aru'},{road:'s',t:.945,len:110,name:'Tawang',kind:'aru'},{road:'o',t:.09,len:80,name:'Hot springs',kind:'aru'},{road:'o',t:.72,len:80,name:'Bamboo ridge',kind:'aru'}],
 falls:[{road:'s',t:.12,name:'Orchid Falls',H:22},{road:'o',t:.27,name:'Kameng Falls',H:23},{road:'s',t:.86,name:'Bird Falls',H:20}],
 rough:[['o',.36],['o',.42],['o',.47],['s',.4]],fine:[[250,-930,1]],start:{road:'s',s:16,dir:1},
 chai:[['s',.24],['s',.53],['o',.70],['s',.93]],
 cards:[['sela','Sela Pass gate','s',.522,1,()=>along('s',.535,7)],['lake','The frozen lake','s',.545,-1,()=>[-40,-150,264]],['nura','Nuranang falls','s',.80,1,()=>[250,-938,150]],['tawang','Tawang monastery','s',.925,-1],['mist','Mist bends','o',.52,-1]],
 trees:{wood:['jungle','pineB','jungle','treefern','bamboo'],far:['jungle','pineB','jungle'],meadow:['rhodo','pineC'],near:['treefern','bamboo'],village:['bamboo','banana','leaf'],drop:['jungle','treefern']},
 pal:{g:['#2f8f3a','#5bb03a','#93cf4a','#237a40'],r:['#5f6f86','#8796a6','#c6cfd0'],sand:'#d9cfba',field:'#b9d44a',snow:262},
 peaks:{h:1.6,snow:180,az:.05,near:.8},hill:1.25,fog:'#b3d2dd',haze:1.5,rail:'steel'},

/* ================= MEGHALAYA: a grass table cut by deep green gorges ================= */
meghalaya:{name:'Meghalaya',line:'The land of clouds, root bridges and glass rivers',seed:57,rough1:.9,
 rivers:[{id:'umngot',w:7,col:'glass',cliff:1.6,p:[[700,-900,-104],[640,-660,-118],[560,-360,-132],[700,-60,-144],[640,340,-156],[540,800,-168],[420,1120,-176,9],[260,1330,-180,16],[20,1430,-182,20],[-260,1400,-183,18],[-700,1460,-186,16],[-1100,1500,-188,16]]},{id:'nohka',w:6,col:'glass',cliff:1.6,p:[[-190,-262,-128],[-300,-100,-138],[-430,90,-150],[-530,430,-162],[-640,880,-174],[-760,1200,-182],[-900,1480,-186]]}],
 lakes:[{x:-250,z:-1130,rx:230,rz:130,y:-7,wob:.42,col:'dal'}],
 base(x,z,R){let P=6+noise(x*.0045,z*.0045)*13+noise(x*.012,z*.012)*4;P=mix(P,-3,sst(330,200,hyp((x+250)*.75,z+1130)));const low=-179+noise(x*.004,z*.004)*3,e=z+noise(x*.004,7)*70,esc=sst(960,1230,e);let h=mix(P,low+Math.max(0,(1-esc))*26,esc);
  for(const r of[R.umngot,R.nohka]){const t=r.y+3*sst(0,8,r.a)+72*(1-E(-Math.max(0,r.a-10)/85));h=Math.min(h,mix(t,Math.max(h,t),sst(94,134,r.a+noise(x*.012,z*.012)*16)))}return h},
 roads:[
  {id:'m',name:'Cherrapunji road',tar:1,clear:9,bridge:['jhula','girder'],grade:.13,p:[[-190,1760,null,'Dawki'],[-170,1640],[-150,1530],[-130,1400,null,'Umngot bridge'],[-134,1330],[-156,1268,null,'Cherrapunji climb'],{zig:[-90,1210,-60,890,104,7],names:'Rain bend'},[-110,820,null,'Cherrapunji'],[-250,700],[-352,540,null,'Nohkalikai rim'],[-330,330],[-240,130],[-90,-60],[-40,-240,null,'Head of the falls'],[-90,-420],[20,-600,null,'Pine table'],[60,-800],[70,-960,null,'Umiam lake'],[40,-1110],[60,-1260],[110,-1400,null,'Shillong camp']]},
  {id:'l',name:'Laitlum rim',from:'m',to:'m',p:[[-100,850],[60,850,null,'Laitlum rim'],[260,770],[430,600],[486,380],[540,160,null,'Edge of the canyon'],[556,-60],[440,-240],[404,-440],[470,-640],[500,-820,null,'Grass hills'],[350,-900],[180,-880],[62,-860]]},
  {id:'g',name:'Root bridge road',from:'m',to:'l',bridge:'root',clear:4,grade:.15,p:[[-140,1312],[-40,1290],[90,1256,null,'Betel nut forest'],[250,1210],[360,1080,null,'Canyon floor'],{f:'umngot',o:42,a:.49,b:.385,n:4,w:4,name:'Root bridge road'},[598,440,null,'Living root bridge'],[655,385],[706,300],[736,170],[756,20,null,'Cliff ledge'],[762,-100,-126],[735,-230,-108],[690,-400,-84],[692,-560,-60],[760,-700,-36],[790,-830,-14],[720,-960,-3],[600,-930],[500,-840]]},
  ...camp('meghalaya','m',110,-1400,20)],
 zone:zoneBy([['meadow',110,-1400,130]],(x,z,y)=>y<-60?'wood':z<-480?(noise(x*.005,z*.005)>-.15?'wood':'meadow'):noise(x*.006,z*.006)>.42?'wood':'meadow'),
 villages:[{road:'m',t:.03,len:110,name:'Dawki',kind:'meg'},{road:'m',t:.47,len:130,name:'Cherrapunji',kind:'meg'},{road:'g',t:.07,len:90,name:'Mawlynnong',kind:'meg'},{road:'l',t:.2,len:80,name:'Laitlum',kind:'meg'},{road:'m',t:.875,len:90,name:'Umiam',kind:'meg'},{road:'g',t:.30,len:70,name:'Nongriat',kind:'meg'}],
 falls:[{road:'m',t:.27,name:'Seven Sisters Falls',H:24},{road:'g',t:.62,name:'Wei Sawdong',H:23}],
 rough:[['g',.55],['g',.7]],fine:[[-200,-250,1],[628,-700,1]],start:{road:'m',s:16,dir:1},
 chai:[['m',.09],['m',.49],['l',.36],['m',.9]],
 cards:[['dawki','The glass river','m',.10,-1,()=>[-190,1402,-180]],['root','Living root bridge','g',.44,1,()=>mid('g',0,1)],['nohka','Nohkalikai falls','m',.59,-1,()=>[-160,-318,-14]],['laitlum','End of the hills','l',.42,1,()=>[660,-150,-60]],['umiam','Umiam lake','m',.84,-1,()=>[-40,-1120,-6]]],
 trees:{wood:['jungle','palm','jungle','bamboo','treefern'],far:['jungle','jungle','palm'],high:['pineA','pineC','pineA','pineB'],meadow:['pineC','leaf'],near:['treefern','palm'],village:['palm','banana','bamboo'],drop:['jungle','treefern']},
 pal:{g:['#5cb531','#8bd035','#c3ec58','#3f9a3a'],r:['#86756a','#b39a82','#e2cda8'],sand:'#d8c79a',field:'#e0c84a',snow:1e4},
 peaks:{h:.0,snow:1e4,az:0,near:1,sea:1},hill:.42,fog:'#a9d3e6',haze:1.25,rail:'bamboo'}
};
for(const id in G.REG)G.REG[id].id=id;
}
