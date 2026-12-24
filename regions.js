/* REGIONS: seven places, each with its own land shape, rivers, roads, plants and landmarks.
   x runs east, z runs south, heights in metres. Roads are lines of points; {f:river} follows a river, {zig} climbs in hairpins. */
{
const {clamp,mix,sst,noise,ridged}=G,E=Math.exp,hyp=Math.hypot;
/* a river valley: flat strip, then steep sides that ease off towards the ridge */
const val=(r,flat,H,L,up=0)=>r.a<0?r.y-1:r.y+up+3.5*sst(0,8,r.a)+flat*.05*Math.min(1,r.a/flat)+H*(1-E(-Math.max(0,r.a-flat)/L));
const hills=(x,z,k)=>ridged(x*.0026+3,z*.0026,4)*k;
const ORDER=G.ORDER=['kashmir','himachal','uttarakhand','bengal','sikkim','arunachal','meghalaya'];
/* four roads leave every camp, to four of the other places. From anywhere, everywhere is at most two journeys away */
const LINK={uttarakhand:['himachal','kashmir','bengal','meghalaya'],himachal:['kashmir','uttarakhand','bengal','sikkim'],kashmir:['himachal','uttarakhand','arunachal','sikkim'],bengal:['uttarakhand','sikkim','arunachal','meghalaya'],sikkim:['bengal','arunachal','kashmir','meghalaya'],arunachal:['meghalaya','sikkim','bengal','himachal'],meghalaya:['arunachal','bengal','sikkim','himachal']},NAME={bengal:'North Bengal'};
const mid=(id,n,h)=>{const b=G.road(id).br[n],i=(b.a+b.b)>>1,P=G.path;return[P.x[i],P.z[i],P.y[i]+h]},along=(id,t,h)=>{const r=G.road(id),q=G.at(r.s0+t*r.len);return[q.x,q.z,q.y+h]};
const camp=(me,main,x,z,h,y=null)=>{const r=Math.PI/180;return LINK[me].map((o,i)=>{const a=(h+[-78,-27,27,78][i])*r,b=a+[-.25,-.12,.12,.25][i],p=(d,q)=>[x+Math.sin(q)*d,z-Math.cos(q)*d,y];return{id:'x_'+o,exit:o,name:'Road to '+(NAME[o]||o[0].toUpperCase()+o.slice(1)),from:main,tar:1,p:[[x,z,y],p(24,a),p(70,a),p(150,(a+b)/2),p(250,b)]}})};
/* roads that split off uphill or downhill and come back to the same road further on. Nobody is asked: you just ride into them */
const side=l=>l.map(([id,name,go,on,tar,p])=>({id,name,go,from:on,to:on,tar,grade:.185,p}));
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
  ...side([
   ["s1","Pine ridge road","up","r1",0,[[0,1483],[-8,1466],[-22,1448],[-53,1425],[-85,1379],[-82,1309],[-64,1247],[-24,1213],[11,1198],[28,1183],[38,1168]]],
   ["s2","River bank road","down","r1",1,[[0,1483],[6,1465],[18,1445],[27,1421],[46,1359],[59,1296],[76,1227],[71,1154],[65,1128],[56,1107],[52,1089]]],
   ["s3","Terrace road","up","r1",0,[[-112,783],[-126,771],[-147,760],[-167,743],[-213,685],[-239,614],[-257,541],[-255,471],[-250,445],[-241,423],[-237,405]]],
   ["s4","Pebble beach road","down","r1",1,[[-83,-37],[-70,-51],[-51,-64],[-33,-85],[9,-183],[20,-280],[3,-384],[-59,-475],[-81,-491],[-102,-500],[-117,-511]]],
   ["s5","Lower gorge road","down","r1",1,[[-421,-880],[-425,-897],[-426,-921],[-432,-947],[-462,-1013],[-499,-1065],[-530,-1122],[-576,-1177],[-597,-1193],[-616,-1205],[-629,-1218]]],
   ["s6","Eagle road","up","r1",0,[[-596,-1473],[-586,-1488],[-579,-1510],[-579,-1547],[-495,-1636],[-392,-1667],[-309,-1680],[-206,-1677],[-175,-1655],[-153,-1648],[-135,-1646]]],
   ["s7","Sunrise ridge","up","r2",0,[[500,-803],[515,-813],[537,-822],[559,-838],[609,-881],[654,-932],[700,-991],[726,-1059],[731,-1086],[730,-1110],[731,-1128]]],
   ["s8","Tapovan valley road","down","r2",0,[[-25,181],[-24,162],[-29,140],[-29,113],[-1,13],[32,-66],[62,-144],[87,-227],[95,-251],[106,-272],[111,-290]]],
   ["s9","Oak hill road","up","r2",0,[[766,-1471],[763,-1489],[764,-1512],[776,-1549],[678,-1656],[587,-1679],[499,-1697],[398,-1692],[367,-1671],[345,-1665],[327,-1664]]],
   ["s10","Upper forest road","up","h",0,[[-3,-1090],[15,-1092],[39,-1091],[82,-1087],[122,-1218],[103,-1262],[110,-1281],[115,-1367],[90,-1404],[74,-1423],[61,-1438]]]]),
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
kashmir:{name:'Kashmir',line:'A bowl of lakes and meadows, ringed by snow',seed:23,rough1:.55,humps:[[81,1245,34,34,-7],[53,1212,44,44,-9],[44,1158,44,44,-9],[41,1103,44,44,-9],[60,1065,34,34,-7],[166,323,34,34,12],[201,304,44,44,16],[225,274,44,44,16],[263,235,44,44,16],[272,188,34,34,12],[326,-570,34,34,13],[361,-591,44,44,17],[386,-636,44,44,17],[410,-684,44,44,17],[407,-727,34,34,13],[684,-1326,34,34,14],[725,-1361,44,44,19],[760,-1412,44,44,19],[794,-1467,44,44,19],[809,-1523,34,34,14],[-338,-188,34,34,11],[-325,-242,44,44,15],[-272,-291,44,44,15],[-210,-322,44,44,15],[-162,-316,34,34,11]],
 rivers:[{id:'sindh',w:8,col:'jade',p:[[1500,-2500,112],[1230,-2130,98],[1010,-1800,84],[800,-1450,60],[610,-1100,34],[480,-820,12],[380,-560,1],[310,-350,-.2],[205,-205,-.6]]},{id:'jhelum',w:12,col:'olive',p:[[-1300,1000,0],[-820,1010,0],[-540,820,0],[-300,980,-1],[-50,840,-1],[220,980,-1],[480,820,-1],[800,960,-2],[1300,940,-2]]}],
 lakes:[{x:-14,z:-24,rx:312,rz:286,y:-.4,wob:.07,col:'dal'},{x:-1150,z:-420,rx:60,rz:40,y:149,wob:.2,col:'alpine'}],
 base(x,z,R){const q=hyp(x/(x<0?640:1000),(z-60)/(z<0?980:1300)),n=ridged(x*.0022,z*.0022+5,4);let h=2.4+noise(x*.004,z*.004)*1.6+(255+n*130)*Math.pow(sst(.9,1.8,q),1.05);
  const s=R.sindh,v=s.y+3*sst(0,8,s.a)+Math.min(1,s.a/60)*3+(215+n*70)*(1-E(-Math.max(0,s.a-58)/120));h=Math.min(h,v);if(R.jhelum.a<80&&q<1.1)h=mix(Math.min(h,2.4),h,sst(20,80,R.jhelum.a));
  h=mix(h,152+noise(x*.01,z*.01)*3,sst(300,130,hyp((x+1040)*1.15,z+300)));return mix(h,s.y+14,sst(230,120,hyp(x-880,z+1950))*sst(0,30,s.a))},
 roads:[
  {id:'av',name:'Poplar avenue',tar:1,p:[[150,1560,null,'Poplar avenue'],[130,1340],[104,1130],[84,900,null,'Jhelum bridge'],[92,700,null,'Saffron fields'],[84,520],[96,410,null,'Srinagar'],[126,322],{lk:0,o:17,a:1.0,b:-.5,n:7,name:'Dal boulevard',ni:1},[300,-300],[272,-420],[276,-540],{f:'sindh',o:68,a:.74,b:.32,n:8,w:9,name:'Sindh valley'},[850,-1860,null,'Sonamarg'],[880,-1970]]},
  {id:'bl',name:'Nishat boulevard',tar:1,from:'av',to:'av',p:[[92,440],[30,345,null,'Houseboats'],{lk:0,o:16,a:1.82,b:4.3,n:11,name:'Mughal garden',ni:6},[-10,-352],[130,-392],[272,-440]]},
  {id:'gu',name:'Gulmarg road',from:'bl',to:'av',grade:.14,p:[[-350,-30],[-450,-40,null,'Apple orchards'],[-570,-20],{zig:[-600,-20,-880,-90,72,7],names:'Pine bend'},[-960,-170,null,'Gulmarg'],[-1010,-300],[-1000,-450],[-960,-620,170,'Apharwat balcony'],[-850,-820,182],[-680,-1000,194],[-470,-1150,202,'Zoji La'],[-240,-1250,204],[-20,-1330,200],[200,-1430,190,'Zero point'],[390,-1560,172],[540,-1700,150,'Down to Sonamarg'],[700,-1790,124],[815,-1800,104]]},
  ...side([
   ["s1","Orchard lane","down","av",1,[[125,1299],[116,1283],[101,1266],[81,1245],[53,1212],[44,1158],[41,1103],[60,1065],[74,1039],[85,1019],[90,1001]]],
   ["s2","Karewa hill road","up","av",0,[[110,363],[122,350],[141,337],[166,323],[201,304],[225,274],[263,235],[272,188],[272,157],[271,134],[273,116]]],
   ["s3","Willow hill road","up","av",0,[[273,-528],[284,-543],[302,-556],[326,-570],[361,-591],[386,-636],[410,-684],[407,-727],[404,-756],[401,-779],[403,-797]]],
   ["s4","Glacier view road","up","av",0,[[632,-1283],[645,-1297],[663,-1310],[684,-1326],[725,-1361],[760,-1412],[794,-1467],[809,-1523],[811,-1551],[811,-1575],[813,-1593]]],
   ["s5","Shepherd ridge","up","bl",0,[[-331,-114],[-332,-132],[-336,-156],[-338,-188],[-325,-242],[-272,-291],[-210,-322],[-162,-316],[-135,-310],[-112,-307],[-94,-310]]],
   ["s6","Snowline road","up","gu",0,[[-1009,-392],[-1013,-409],[-1023,-430],[-1049,-458],[-1067,-534],[-1051,-613],[-1019,-688],[-959,-740],[-921,-747],[-900,-757],[-885,-768]]],
   ["s7","Stream road","down","gu",0,[[-370,-1198],[-352,-1198],[-330,-1193],[-303,-1192],[-233,-1199],[-167,-1222],[-100,-1247],[-41,-1288],[-22,-1308],[-9,-1327],[4,-1340]]],
   ["s8","Cedar hill road","up","gu",0,[[255,-1463],[265,-1478],[274,-1499],[276,-1537],[311,-1600],[359,-1643],[409,-1689],[483,-1717],[521,-1711],[545,-1712],[563,-1716]]]]),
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
sikkim:{name:'Sikkim',line:'The old Silk Route and its thirty bends',seed:31,rough1:.8,humps:[[-120,-330,52,105,30],[36,-599,34,34,-11],[12,-639,44,44,-15],[0,-669,44,44,-15],[-30,-702,44,44,-15],[-54,-756,34,34,-11]],
 rivers:[{id:'teesta',w:10,col:'emerald',cliff:2.2,p:[[-900,-1500,236],[-800,-1000,212],[-740,-500,158],[-700,0,92],[-660,480,36],[-520,900,10],[-330,1240,0],[-260,1650,-6],[-200,2050,-10]]}],
 lakes:[{x:215,z:-560,rx:120,rz:66,y:254,wob:.34,col:'alpine'},{x:-330,z:-960,rx:92,rz:120,y:262,wob:.16,col:'alpine'}],
 base(x,z,R){const n=ridged(x*.0024+2,z*.0024,4),t=(z+noise(x*.002,3)*90);let h=mix(268,34,sst(40,900,t)*.55+clamp((t-60)/800,0,1)*.45)-sst(880,1300,t)*26+n*20*sst(1100,300,t);
  if(t<120){h=mix(h,262+noise(x*.005,z*.005)*7+n*14,sst(120,-60,t));h+=26*E(-(((t-70)/62)**2))*sst(60,190,Math.abs(x-20))}
  h+=sst(520,1150,Math.abs(x-60)+Math.max(0,-t-1100)*.9)*170*(.4+n);const v=R.teesta;h=Math.min(h,v.y+3*sst(0,8,v.a)+290*(1-E(-Math.max(0,v.a-8)/190)));return h},
 roads:[
  {id:'z',name:'Zuluk loops',p:[[-40,1560,null,'Rongli'],[-20,1400],[30,1260],[10,1120,null,'Lower Zuluk'],[-10,960],{zig:[0,900,10,170,112,12],names:'Zuluk bend'},[60,110,null,'Thambi viewpoint'],[70,20],[10,-120,null,'Nathang valley'],[-40,-280],[30,-420],[70,-560,null,'Elephant lake'],[60,-690],[-40,-800],[-90,-960],[-60,-1130,null,'Silk Route camp'],[0,-1260]]},
  {id:'t',name:'Teesta road',tar:1,from:'z',to:'z',p:[[26,1250],[-90,1210,null,'Cardamom bridge'],[-190,1120],{f:'teesta',o:-72,a:.66,b:.415,n:8,w:9,name:'Teesta gorge'},[-606,-150,null,'Monastery hill'],[-548,-270],[-500,-390],[-510,-530,null,'Rhododendron climb'],[-450,-700],[-440,-860,null,'Tsomgo lake'],[-440,-1010],[-330,-1120],[-200,-1130],[-70,-1100]]},
  {id:'v',name:'Old mule road',from:'t',to:'z',grade:.15,p:[[-552,-262],[-430,-215,null,'Old mule road'],[-300,-90],[-180,-20],[-60,-60],[20,-90]]},
  ...side([
   ["s1","Prayer flag ridge","up","z",0,[[-11,-170],[-24,-183],[-44,-197],[-80,-212],[-120,-266],[-101,-360],[-64,-415],[-20,-430],[16,-438],[34,-451],[47,-465]]],
   ["s2","Yak pasture road","down","z",0,[[67,-538],[62,-555],[51,-575],[36,-599],[12,-639],[0,-669],[-30,-702],[-54,-756],[-57,-790],[-55,-814],[-56,-832]]],
   ["s3","Teesta view road","down","t",1,[[-380,941],[-397,933],[-420,928],[-445,918],[-489,895],[-526,834],[-542,775],[-538,736],[-540,710],[-538,687],[-540,669]]],
   ["s4","Rhododendron hill","up","t",0,[[-617,278],[-609,262],[-594,244],[-564,220],[-533,149],[-540,59],[-557,2],[-582,-50],[-606,-78],[-614,-99],[-617,-117]]],
   ["s5","Upper Silk Route","up","t",0,[[-455,-681],[-457,-699],[-467,-719],[-493,-745],[-520,-841],[-528,-921],[-508,-1053],[-403,-1133],[-363,-1124],[-339,-1123],[-320,-1124]]],
   ["s6","Cloud road","up","v",0,[[-472,-236],[-459,-223],[-449,-203],[-449,-168],[-408,-82],[-333,-10],[-237,47],[-91,8],[-81,-29],[-69,-49],[-56,-61]]]]),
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
  ...side([
   ["s1","Cloud ridge road","up","s",0,[[934,1152],[917,1157],[896,1168],[867,1194],[813,1215],[752,1199],[700,1180],[668,1138],[654,1103],[639,1086],[625,1074]]],
   ["s2","Monpa hill road","up","s",0,[[547,1057],[529,1061],[508,1071],[480,1097],[426,1117],[361,1100],[308,1075],[281,1032],[269,996],[255,977],[242,964]]],
   ["s3","Upper pine road","up","s",0,[[89,918],[71,920],[48,927],[14,947],[-41,956],[-98,931],[-147,900],[-173,850],[-179,809],[-184,785],[-188,767]]],
   ["s4","Flag hill","up","o",0,[[-563,545],[-575,531],[-585,511],[-591,474],[-616,425],[-681,395],[-740,382],[-786,399],[-818,420],[-840,426],[-858,426]]],
   ["s5","Hot spring road","down","o",0,[[-563,545],[-581,543],[-604,546],[-631,544],[-657,551],[-694,534],[-729,519],[-743,496],[-763,480],[-778,462],[-792,450]]],
   ["s6","Blue poppy road","up","o",0,[[-950,308],[-953,290],[-960,267],[-977,230],[-992,194],[-957,139],[-898,100],[-864,117],[-829,134],[-807,138],[-789,136]]],
   ["s7","Bamboo hill road","up","o",0,[[-627,-300],[-640,-313],[-659,-323],[-694,-323],[-741,-331],[-787,-379],[-820,-484],[-772,-542],[-734,-551],[-715,-562],[-702,-575]]],
   ["s8","Watchtower road","up","o",0,[[-720,-428],[-723,-446],[-718,-466],[-691,-479],[-655,-488],[-622,-554],[-657,-681],[-716,-693],[-751,-686],[-772,-690],[-786,-701]]]]),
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
meghalaya:{name:'Meghalaya',line:'The land of clouds, root bridges and glass rivers',seed:57,rough1:.9,humps:[[-430,420,60,120,30],[-160,440,52,110,-26],[-120,-520,54,100,30],[110,-430,50,90,-22],[150,-1200,50,100,28],[-80,1590,50,85,24],[330,900,60,60,26],[260,690,55,70,-24]],
 rivers:[{id:'umngot',w:7,col:'glass',cliff:1.6,p:[[700,-900,-104],[640,-660,-118],[560,-360,-132],[700,-60,-144],[640,340,-156],[540,800,-168],[420,1120,-176,9],[260,1330,-180,16],[20,1430,-182,20],[-260,1400,-183,18],[-700,1460,-186,16],[-1100,1500,-188,16]]},{id:'nohka',w:6,col:'glass',cliff:1.6,p:[[-190,-262,-128],[-300,-100,-138],[-430,90,-150],[-530,430,-162],[-640,880,-174],[-760,1200,-182],[-900,1480,-186]]}],
 lakes:[{x:-250,z:-1130,rx:230,rz:130,y:-7,wob:.42,col:'dal'}],
 base(x,z,R){let P=6+noise(x*.0045,z*.0045)*13+noise(x*.012,z*.012)*4;P=mix(P,-3,sst(330,200,hyp((x+250)*.75,z+1130)));const low=-179+noise(x*.004,z*.004)*3,e=z+noise(x*.004,7)*70,esc=sst(960,1230,e);let h=mix(P,low+Math.max(0,(1-esc))*26,esc);
  for(const r of[R.umngot,R.nohka]){const t=r.y+3*sst(0,8,r.a)+72*(1-E(-Math.max(0,r.a-10)/85));h=Math.min(h,mix(t,Math.max(h,t),sst(94,134,r.a+noise(x*.012,z*.012)*16)))}return h},
 roads:[
  {id:'m',name:'Cherrapunji road',tar:1,clear:9,bridge:['jhula','girder'],grade:.13,p:[[-190,1760,null,'Dawki'],[-170,1640],[-150,1530],[-130,1400,null,'Umngot bridge'],[-134,1330],[-156,1268,null,'Cherrapunji climb'],{zig:[-90,1210,-60,890,104,7],names:'Rain bend'},[-110,820,null,'Cherrapunji'],[-250,700],[-352,540,null,'Nohkalikai rim'],[-330,330],[-240,130],[-90,-60],[-40,-240,null,'Head of the falls'],[-90,-420],[20,-600,null,'Pine table'],[60,-800],[70,-960,null,'Umiam lake'],[40,-1110],[60,-1260],[110,-1400,null,'Shillong camp']]},
  {id:'l',name:'Laitlum rim',from:'m',to:'m',p:[[-100,850],[60,850,null,'Laitlum rim'],[260,770],[430,600],[486,380],[540,160,null,'Edge of the canyon'],[556,-60],[440,-240],[404,-440],[470,-640],[500,-820,null,'Grass hills'],[350,-900],[180,-880],[62,-860]]},
  {id:'g',name:'Root bridge road',from:'m',to:'l',bridge:'root',clear:4,grade:.15,p:[[-140,1312],[-40,1290],[90,1256,null,'Betel nut forest'],[250,1210],[360,1080,null,'Canyon floor'],{f:'umngot',o:42,a:.49,b:.385,n:4,w:4,name:'Root bridge road'},[598,440,null,'Living root bridge'],[655,385],[706,300],[736,170],[756,20,null,'Cliff ledge'],[762,-100,-126],[735,-230,-108],[690,-400,-84],[692,-560,-60],[760,-700,-36],[790,-830,-14],[720,-960,-3],[600,-930],[500,-840]]},
  ...side([
   ["s1","Dawki hill road","up","m",0,[[-180,1697],[-170,1681],[-154,1665],[-121,1646],[-87,1632],[-76,1589],[-71,1543],[-98,1519],[-122,1490],[-132,1469],[-136,1451]]],
   ["s2","Pine table road","up","m",0,[[-85,-373],[-96,-388],[-111,-408],[-135,-444],[-153,-484],[-124,-538],[-92,-574],[-56,-570],[-19,-570],[2,-579],[16,-590]]],
   ["s3","Fern valley road","down","m",1,[[-314,280],[-315,262],[-319,239],[-319,212],[-327,185],[-307,142],[-281,102],[-253,94],[-229,80],[-206,73],[-190,65]]],
   ["s4","Stream road","down","g",0,[[175,1238],[194,1241],[216,1247],[246,1248],[300,1235],[348,1187],[382,1136],[390,1091],[395,1064],[394,1041],[397,1023]]],
   ["s5","Orchid ridge","up","g",0,[[528,669],[526,651],[519,629],[516,603],[503,580],[508,543],[515,495],[540,475],[563,452],[586,444],[602,435]]],
   ["s6","Lower canyon road","down","g",0,[[745,-190],[734,-205],[717,-221],[682,-236],[642,-266],[621,-323],[611,-390],[636,-439],[664,-466],[677,-486],[684,-503]]],
   ["s7","Cloud edge road","up","g",0,[[397,1023],[400,1005],[398,982],[394,952],[393,905],[414,856],[432,812],[464,779],[487,759],[504,743],[514,728]]],
   ["s8","Betel nut lane","down","l",0,[[92,844],[106,833],[120,815],[138,797],[188,754],[243,719],[297,680],[355,649],[378,639],[400,633],[415,623]]],
   ["s9","Orange hill road","up","l",0,[[492,356],[490,338],[482,316],[478,290],[465,266],[474,223],[485,182],[507,167],[522,145],[538,128],[548,113]]],
   ["s10","Upper rim road","up","l",0,[[437,-550],[437,-568],[432,-590],[423,-618],[419,-688],[437,-755],[444,-792],[439,-827],[430,-853],[418,-873],[405,-885]]]]),
  ...camp('meghalaya','m',110,-1400,20)],
 zone:zoneBy([['meadow',110,-1400,130]],(x,z,y)=>y<-60?'wood':z<-480?(noise(x*.005,z*.005)>-.15?'wood':'meadow'):noise(x*.006,z*.006)>.42?'wood':'meadow'),
 villages:[{road:'m',t:.03,len:110,name:'Dawki',kind:'meg'},{road:'m',t:.47,len:130,name:'Cherrapunji',kind:'meg'},{road:'g',t:.07,len:90,name:'Mawlynnong',kind:'meg'},{road:'l',t:.2,len:80,name:'Laitlum',kind:'meg'},{road:'m',t:.875,len:90,name:'Umiam',kind:'meg'},{road:'g',t:.30,len:70,name:'Nongriat',kind:'meg'}],
 falls:[{road:'m',t:.27,name:'Seven Sisters Falls',H:24},{road:'g',t:.62,name:'Wei Sawdong',H:23}],
 rough:[['g',.55],['g',.7]],fine:[[-200,-250,1],[628,-700,1]],start:{road:'m',s:16,dir:1},
 chai:[['m',.09],['m',.49],['l',.36],['m',.9]],
 cards:[['dawki','The glass river','m',.10,-1,()=>[-190,1402,-180]],['root','Living root bridge','g',.44,1,()=>mid('g',0,1)],['nohka','Nohkalikai falls','m',.59,-1,()=>[-160,-318,-14]],['laitlum','End of the hills','l',.42,1,()=>[660,-150,-60]],['umiam','Umiam lake','m',.84,-1,()=>[-40,-1120,-6]]],
 trees:{wood:['jungle','palm','jungle','bamboo','treefern'],far:['jungle','jungle','palm'],high:['pineA','pineC','pineA','pineB'],meadow:['pineC','leaf'],near:['treefern','palm'],village:['palm','banana','bamboo'],drop:['jungle','treefern']},
 pal:{g:['#5cb531','#8bd035','#c3ec58','#3f9a3a'],r:['#86756a','#b39a82','#e2cda8'],sand:'#d8c79a',field:'#e0c84a',snow:1e4},
 peaks:{h:.0,snow:1e4,az:0,near:1,sea:1},hill:.42,fog:'#a9d3e6',haze:1.25,rail:'bamboo'},

/* ================= NORTH BENGAL: tea hills, the toy train and the first light on Kanchenjunga ================= */
bengal:{name:'North Bengal',line:'Tea hills, a toy train and the first light',seed:71,rough1:.75,flags:225,pads:[[95,10,55,'road']],humps:[[208,1875,34,34,13],[221,1834,44,44,17],[210,1784,44,44,17],[198,1734,44,44,17],[168,1702,34,34,13],[137,1895,34,34,12],[105,1866,44,44,16],[89,1812,44,44,16],[80,1756,44,44,16],[95,1717,34,34,12],[177,-64,34,34,11],[141,-117,44,44,15],[69,-130,44,44,15],[30,-125,44,44,15],[11,-114,34,34,11],[27,-407,34,34,-10],[17,-443,44,44,-14],[25,-485,44,44,-14],[29,-519,44,44,-14],[43,-552,34,34,-10],[187,-875,34,34,11],[221,-887,44,44,15],[250,-914,44,44,15],[293,-957,44,44,15],[302,-1004,34,34,11],[117,-900,34,34,-10],[117,-949,44,44,-14],[161,-1002,44,44,-14],[201,-1034,44,44,-14],[237,-1041,34,34,-10]],
 rivers:[{id:'teesta',w:12,col:'emerald',cliff:2.1,p:[[1120,-1700,74],[1010,-1250,62],[1060,-800,50],[930,-360,40],[1000,60,30],[900,480,20],[820,900,10],[690,1290,2],[640,1640,-2,15],[760,2050,-5,18],[700,2500,-8,20]]},
  {id:'balason',w:6,col:'white',cliff:2,p:[[-560,250,150],[-470,480,112],[-430,740,74],[-330,1000,40],[-260,1290,14],[-330,1620,4,9],[-300,2050,-2,11],[-260,2500,-5,12]]}],
 lakes:[{x:-830,z:560,rx:92,rz:66,y:196,wob:.2,col:'alpine'}],
 base(x,z,R){const n=ridged(x*.0023+4,z*.0023+1,4),t=(1420-z)+noise(x*.0022,5)*110;
  /* plains, then the hills rise in one long slope to the Ghoom ridge */
  let h=6+noise(x*.004,z*.004)*3+232*sst(0,1000,t)+n*26*sst(120,700,t);
  /* the high western ridge: Tonglu and Tumling */
  const rx=-760+noise(z*.002,2)*60,w=E(-(((x-rx)/250)**2))*sst(430,-120,z);h+=w*(92+n*22);
  /* Tiger Hill */
  h+=40*E(-(((x-430)/190)**2+((z+760)/200)**2));
  h=mix(h,236+noise(x*.01,z*.01)*3,sst(230,110,hyp((x+10)*.8,z-330)));
  h+=sst(700,1300,Math.abs(x+80))*60*sst(300,900,t)*(x<0?1:.0);
  h+=sst(-1150,-1750,z)*70*n;
  const L=hyp((x+830)/1.3,z-560);h=mix(h,197+Math.max(0,L-70)*.1,sst(150,85,L));
  /* level ground inside the Batasia bend */h=mix(h,249,sst(112,82,hyp(x-95,z-10)));
  h=Math.min(h,val(R.teesta,13,330,215),val(R.balason,7,260,170));return h},
 roads:[
  {id:'hc',name:'Hill Cart Road',tar:1,grade:.13,p:[[205,2110,null,'Sukna'],[190,1960],[150,1800],[120,1660],[70,1520],[40,1410,null,'Tea gardens'],{zig:[30,1360,-30,820,118,6],names:'Kurseong bend'},[-60,760,null,'Kurseong'],[-20,640],[40,520,null,'Sonada'],[30,400],[-10,300,null,'Ghoom'],[10,190],
   /* the loop */[30,120],[88,92,null,'Batasia loop'],[146,62],[170,2],[132,-56],[66,-68],[6,-70],[-60,-170,null,'Darjeeling'],[-20,-290],[60,-390],[90,-510,null,'Observatory hill'],[60,-640],[110,-780],[170,-920,null,'Tiger Hill road'],[260,-1010],[330,-1130,null,'Tiger Hill camp'],[360,-1240]]},
  {id:'ts',name:'Teesta road',tar:1,bridge:['arch','jhula'],grade:.15,from:'hc',to:'hc',p:[[90,1580],[230,1540],[400,1480,null,'Sevoke'],{f:'teesta',o:-70,a:.80,b:.42,n:10,w:9,name:'Teesta road'},[760,-280,null,'Peshok climb'],{zig:[712,-320,318,-470,88,7],names:'Peshok bend',sd:1},[262,-500,null,'Lamahatta'],[170,-460],[76,-420]]},
  {id:'tu',name:'Tumling ridge road',from:'hc',to:'hc',grade:.16,p:[[-14,330],[-130,350,null,'Sukhia'],[-260,330],[-400,290,null,'Manebhanjan'],[-500,210],{zig:[-540,170,-720,-60,60,5],names:'Tonglu bend'},[-770,-130,null,'Tonglu'],[-800,-260],[-760,-390,null,'Tumling'],[-790,-520],[-700,-650,null,'Gairibas dip'],[-560,-720],[-400,-690],[-270,-760,null,'Rhododendron wood'],[-120,-800],[20,-770],[104,-762]]},
  ...side([
   ["s1","Sal forest hill","up","hc",0,[[187,1943],[190,1925],[198,1903],[208,1875],[221,1834],[210,1784],[198,1734],[168,1702],[146,1682],[129,1666],[117,1651]]],
   ["s2","Elephant hill road","up","hc",0,[[187,1943],[176,1928],[159,1913],[137,1895],[105,1866],[89,1812],[80,1756],[95,1717],[107,1691],[115,1670],[117,1651]]],
   ["s3","Tea ridge road","up","hc",0,[[137,1265],[143,1250],[149,1226],[133,1188],[68,1164],[12,1173],[-47,1185],[-72,1208],[-80,1214],[-97,1204],[-109,1192]]],
   ["s4","Pine hill road","up","hc",0,[[-72,779],[-69,761],[-73,740],[-94,710],[-112,662],[-90,594],[-55,539],[-13,524],[20,516],[35,500],[43,484]]],
   ["s5","Batasia heights","up","hc",0,[[169,14],[176,-4],[180,-29],[177,-64],[141,-117],[69,-130],[30,-125],[11,-114],[-15,-118],[-35,-126],[-49,-137]]],
   ["s6","Orange orchard road","down","hc",1,[[23,-343],[30,-360],[31,-382],[27,-407],[17,-443],[25,-485],[29,-519],[43,-552],[51,-580],[58,-603],[61,-621]]],
   ["s7","Cinchona road","down","hc",1,[[128,-829],[127,-847],[122,-870],[117,-900],[117,-949],[161,-1002],[201,-1034],[237,-1041],[264,-1050],[285,-1059],[300,-1069]]],
   ["s8","Sunrise road","up","hc",0,[[131,-836],[143,-849],[162,-862],[187,-875],[221,-887],[250,-914],[293,-957],[302,-1004],[302,-1035],[301,-1058],[304,-1076]]],
   ["s9","Cliff view road","up","ts",0,[[798,1196],[810,1181],[827,1166],[844,1145],[887,1056],[920,976],[949,886],[956,781],[950,755],[940,734],[936,716]]],
   ["s10","Teesta bank road","down","ts",1,[[840,1041],[838,1023],[833,1000],[832,973],[848,876],[868,793],[886,709],[911,615],[923,590],[938,572],[948,556]]],
   ["s11","Orchid hill","up","ts",0,[[940,656],[948,639],[961,621],[992,600],[1027,569],[1042,523],[1056,470],[1041,419],[1021,387],[1015,365],[1014,347]]],
   ["s12","Bamboo dip","down","tu",0,[[-302,321],[-320,324],[-342,332],[-369,336],[-397,346],[-448,321],[-487,287],[-489,259],[-498,236],[-505,215],[-516,201]]],
   ["s13","Lower meadow road","down","tu",0,[[-783,-153],[-795,-167],[-813,-183],[-847,-204],[-875,-296],[-849,-376],[-841,-397],[-834,-466],[-811,-502],[-796,-523],[-785,-538]]],
   ["s14","Magnolia ridge","up","tu",0,[[-800,-251],[-792,-267],[-776,-281],[-758,-297],[-714,-361],[-723,-460],[-741,-509],[-741,-557],[-737,-581],[-736,-604],[-730,-621]]],
   ["s15","Gairibas valley road","down","tu",0,[[-404,-690],[-390,-700],[-379,-718],[-375,-754],[-332,-818],[-254,-855],[-171,-875],[-81,-847],[-61,-812],[-46,-794],[-31,-783]]]]),
  ...camp('bengal','hc',360,-1240,14)],
 zone:zoneBy([['meadow',360,-1240,140]],(x,z,y)=>z>1540?(noise(x*.006,z*.006)>0?'wood':'field'):y<196&&z>560?(noise(x*.004,z*.004)>-.38?'tea':'wood'):x<-600&&y>250?(noise(x*.006,z*.006)>.1?'wood':'meadow'):noise(x*.005,z*.005)>-.3?'wood':'meadow'),
 field:(x,z,h,D)=>h>20||z<1500||D<7?0:sst(.05,.2,noise(x*.005,z*.005))*sst(7,10,D),
 villages:[{road:'hc',t:.02,len:90,name:'Sukna',kind:'ben'},{road:'hc',t:.44,len:130,name:'Kurseong',kind:'ben'},{road:'hc',t:.57,len:90,name:'Ghoom',kind:'ben'},{road:'hc',t:.735,len:150,name:'Darjeeling',kind:'ben'},{road:'tu',t:.60,len:90,name:'Tumling',kind:'ben'},{road:'ts',t:.30,len:90,name:'Teesta Bazaar',kind:'ben'},{road:'tu',t:.14,len:80,name:'Manebhanjan',kind:'ben'},{road:'ts',t:.93,len:70,name:'Lamahatta',kind:'ben'}],
 falls:[{road:'ts',t:.45,name:'Rani Falls',H:22},{road:'hc',t:.36,name:'Paglajhora',H:23}],
 rough:[['tu',.33],['tu',.75]],start:{road:'hc',s:16,dir:1},
 chai:[['hc',.13],['hc',.60],['tu',.63],['ts',.56]],
 cards:[['tea','Tea gardens of Kurseong','hc',.22,1],['batasia','Batasia loop','hc',.685,1,()=>[95,10,254]],['tumling','Tumling ridge','tu',.585,1],['teesta','Teesta valley','ts',.24,1],['kanch','First light on Kanchenjunga','hc',.955,-1]],
 trees:{hiY:230,wood:['pineB','rhodo','pineA','leaf'],far:['pineB','pineA','leaf'],meadow:['rhodo','pineC','leaf'],near:['bamboo','leaf','treefern'],village:['sakura','bamboo','rhodo'],drop:['pineA','bamboo','leaf']},
 pal:{g:['#3f9f34','#6fc433','#a8de4c','#2f8a45'],r:['#7d6f9c','#a896bd','#dccfe0'],sand:'#dccfc0',field:'#d8c94a',snow:1e4},
 peaks:{h:2.0,snow:90,az:-.02,near:.66,kanch:1},hill:1.0,fog:'#a5cff0',rail:'stone'},

/* ================= HIMACHAL: green Beas valley, a snow pass, and the bare gold of Spiti beyond ================= */
himachal:{name:'Himachal',line:'Apple valleys, a snow pass and golden Spiti',seed:83,rough1:1,flags:240,pads:[[330,-985,28,250]],dry:[-330,-90],bare:.55,
 rivers:[{id:'beas',w:9,col:'white',cliff:2.1,p:[[210,470,128],[120,640,104],[190,830,78],[90,1040,54],[170,1270,32],[60,1500,16],[120,1760,6,11],[60,2100,-3,13]]},
  {id:'spiti',w:12,col:'jade',cliff:1.9,p:[[-1350,-760,100],[-980,-860,86],[-620,-960,72],[-260,-1060,60],[80,-1180,48,16],[430,-1230,36],[800,-1180,24],[1250,-1290,10]]}],
 lakes:[{x:-520,z:-330,rx:118,rz:70,y:262,wob:.24,col:'alpine'}],
 base(x,z,R){const n=ridged(x*.0024+6,z*.0024+3,4),b=val(R.beas,11,250,185),s=val(R.spiti,74,235,170);let h=Math.min(b,s)+n*66*sst(60,360,Math.min(R.beas.a,R.spiti.a));
  /* the pass between the two valleys */
  const p=sst(380,130,hyp((x-60)*.62,z+110));h=mix(h,262+noise(x*.008,z*.008)*5,p);
  h+=sst(520,1100,Math.min(R.beas.a,R.spiti.a))*150;
  const L=hyp((x+520)/1.5,z+330);h=mix(h,263.5+Math.max(0,L-74)*.12,sst(170,86,L));
  /* the hill of the monastery */
  {const k=hyp(x-330,z+985);h+=8*E(-((k/50)**2))}
  h=mix(h,R.spiti.y+32,sst(340,130,hyp(x+770,z+1060)));return h},
 roads:[
  {id:'mn',name:'Manali highway',tar:1,grade:.135,p:[{f:'beas',o:-56,a:.90,b:.20,n:11,w:8,name:'Beas road'},[290,500],[310,410,null,'Solang'],[290,340],{zig:[250,300,110,10,116,6],names:'Rohtang bend',sd:1},[80,-40,null,'Rohtang top'],[60,-140],[20,-250,null,'Lahaul side'],{zig:[0,-300,-20,-830,112,8],names:'Gramphu bend',sd:-1},[-90,-880],[-170,-960,null,'Spiti bridge'],[-230,-1120],{f:'spiti',o:-54,a:.40,b:.27,n:4,w:4,name:'Kaza road'},[-700,-1030,null,'Kaza camp'],[-770,-1060]]},
  {id:'ol',name:'Old Manali road',from:'mn',to:'mn',grade:.15,p:[[226,1350],[165,1306],[102,1236,null,'Beas bridge'],{f:'beas',o:62,a:.465,b:.18,n:6,w:8,name:'Deodar forest'},[20,560,null,'Hadimba wood'],{zig:[-30,500,-110,120,62,6],names:'Cedar bend',sd:-1},[-70,30],[10,-50],[70,-90]]},
  {id:'ky',name:'Monastery road',from:'mn',to:'mn',grade:.15,p:[[-30,-850],[60,-930],[170,-1010,null,'Key village'],[290,-1072],[410,-1060,null,'Key hill'],[452,-960],[400,-862,null,'Golden slopes'],[280,-830],[170,-790],[90,-745]]},
  {id:'ct',name:'Moon lake road',from:'mn',to:'mn',grade:.15,p:[[56,-150],[-80,-160],[-220,-190,null,'High meadow'],[-330,-240],[-388,-330,null,'Moon lake'],[-420,-440],[-540,-470],[-650,-520,null,'Kunzum side'],[-640,-640],[-500,-650],[-420,-740],[-300,-790],[-190,-850],[-120,-905]]},
  ...side([
   ["s1","Deodar ridge road","up","mn",0,[[161,1877],[171,1861],[187,1844],[219,1823],[255,1784],[261,1714],[238,1630],[188,1601],[152,1595],[133,1584],[121,1570]]],
   ["s2","Orchard hill road","up","mn",0,[[164,1428],[178,1417],[199,1406],[237,1397],[285,1360],[300,1277],[288,1207],[248,1169],[213,1152],[194,1137],[181,1124]]],
   ["s3","Upper cedar road","up","ol",0,[[90,1207],[73,1199],[50,1192],[10,1181],[-37,1142],[-53,1064],[-35,981],[10,949],[46,938],[66,925],[79,912]]],
   ["s4","Golden cliff road","up","ky",0,[[449,-940],[450,-921],[453,-897],[463,-857],[434,-789],[351,-759],[303,-753],[256,-770],[225,-791],[203,-797],[185,-797]]],
   ["s5","Stream hollow road","down","ct",0,[[-27,-155],[-45,-149],[-65,-138],[-94,-112],[-119,-85],[-168,-91],[-216,-105],[-229,-141],[-243,-176],[-257,-195],[-271,-207]]],
   ["s6","Flag hill","up","ct",0,[[-27,-155],[-44,-163],[-61,-178],[-80,-210],[-94,-243],[-134,-254],[-174,-260],[-199,-235],[-230,-214],[-252,-208],[-271,-207]]],
   ["s7","Moon view road","up","ct",0,[[-435,-449],[-449,-462],[-467,-478],[-490,-492],[-522,-517],[-575,-535],[-607,-546],[-628,-553],[-640,-572],[-652,-590],[-656,-607]]],
   ["s8","Lower meadow road","down","ct",0,[[-659,-548],[-667,-565],[-679,-586],[-704,-620],[-678,-711],[-571,-730],[-531,-724],[-517,-699],[-484,-692],[-463,-700],[-448,-710]]],
   ["s9","Kunzum heights","up","ct",0,[[-599,-649],[-582,-641],[-565,-626],[-540,-606],[-469,-597],[-406,-657],[-384,-689],[-371,-723],[-357,-748],[-343,-766],[-329,-778]]]]),
  ...camp('himachal','mn',-770,-1060,-38)],
 zone:zoneBy([['meadow',-770,-1060,150]],(x,z,y)=>z<-150?'meadow':y>225?'meadow':noise(x*.006,z*.006)>.28?'orchard':noise(x*.005+3,z*.005)>-.3?'wood':'meadow'),
 villages:[{road:'mn',t:.035,len:100,name:'Kullu',kind:'him'},{road:'mn',t:.255,len:130,name:'Manali',kind:'him'},{road:'ol',t:.50,len:100,name:'Old Manali',kind:'him'},{road:'mn',t:.325,len:80,name:'Solang',kind:'him'},{road:'mn',t:.895,len:110,name:'Kaza',kind:'spi'},{road:'ky',t:.30,len:80,name:'Key village',kind:'spi'}],
 falls:[{road:'mn',t:.17,name:'Rahala Falls',H:23},{road:'ol',t:.33,name:'Jogini Falls',H:22}],
 rough:[['mn',.62],['ct',.45],['ct',.8]],start:{road:'mn',s:16,dir:1},
 chai:[['mn',.12],['mn',.545],['ol',.62],['mn',.90]],
 cards:[['beas','Beas valley','mn',.21,-1],['hadimba','Hadimba wood','ol',.60,1],['rohtang','Rohtang top','mn',.532,1],['moon','Moon lake','ct',.36,1,()=>[-520,-330,263]],['key','Key monastery','ky',.62,1,()=>[330,-985,264]]],
 trees:{hiY:215,wood:['pineB','pineA','pineB','pineC'],far:['pineB','pineA'],meadow:['pineC','gold'],near:['apple','pineC'],village:['apple','gold','pineC'],orchard:['apple'],drop:['pineB','pineA']},
 pal:{g:['#4fa63c','#82c63f','#b9e058','#3b9247'],r:['#8c7f92','#b6a59f','#e2d2bd'],sand:'#e3d6bf',field:'#d9c24a',snow:240},
 peaks:{h:1.95,snow:70,az:.08,near:.64,ring:1},hill:1.25,fog:'#a4cbf0',rail:'steel'}
};
for(const id in G.REG)G.REG[id].id=id;
}
