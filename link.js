/* LINK: the phones of one room talk straight to each other. The room server only introduces them.
   Places go over a quick channel that never waits for lost pieces, voices over the same line. */
{
const now=()=>performance.now(),STUN=[{urls:['stun:stun.cloudflare.com:3478','stun:stun.cloudflare.com:53']}],TRY=3;
/* one place on the road in 34 bytes: [t,x,y,z,yaw,lean,pitch,speed,s,road,region,dir] */
const buf=new ArrayBuffer(34),dv=new DataView(buf),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),i16=(o,v,q)=>dv.setInt16(o,Math.max(-32767,Math.min(32767,Math.round(v*q)))||0);
const pack=k=>{dv.setFloat64(0,k[0]);dv.setFloat32(8,k[1]);dv.setFloat32(12,k[2]);dv.setFloat32(16,k[3]);i16(20,wrap(k[4]),1e4);i16(22,k[5],1e4);i16(24,k[6],1e4);i16(26,k[7],100);i16(28,k[8],1);dv.setUint8(30,k[9]&255);dv.setUint8(31,k[10]&255);dv.setInt8(32,k[11]);return buf};
const unpack=b=>{const d=new DataView(b);return[d.getFloat64(0),d.getFloat32(8),d.getFloat32(12),d.getFloat32(16),d.getInt16(20)/1e4,d.getInt16(22)/1e4,d.getInt16(24)/1e4,d.getInt16(26)/100,d.getInt16(28),d.getUint8(30),d.getUint8(31),d.getInt8(32)]};
G.packPlace=pack;G.unpackPlace=unpack;
/* small, clear speech: 20 kbit/s, nothing while nobody speaks, two frames in one packet */
const speech=s=>{const m=/a=rtpmap:(\d+) opus\/48000/i.exec(s);return m?s.replace(new RegExp('a=fmtp:'+m[1]+' [^\\r\\n]*'),'a=fmtp:'+m[1]+' minptime=10;useinbandfec=1;usedtx=1;stereo=0;maxaveragebitrate=20000\r\na=ptime:40'):s};
G.makeLink=({me,send,place,text=()=>{},ctx,state=()=>{}})=>{const P=new Map();let track=null,talk=false,rest=0,dead=false,serial=Math.floor(Math.random()*1e6);
 const drop=p=>{p.gone=1;clearTimeout(p.ct);try{p.src&&p.src.disconnect();p.vol&&p.vol.disconnect()}catch(_){}if(p.el){p.el.srcObject=null}try{p.dc&&p.dc.close()}catch(_){}try{p.pc.close()}catch(_){}};
 const hear=(p,tr)=>{const st=new MediaStream([tr]);/* some phones only let sound through if the stream also has a (silent) player */const e=p.el=new Audio();e.muted=true;e.srcObject=st;e.play().catch(()=>{});const A=ctx();if(A)try{p.src=A.createMediaStreamSource(st);p.vol=A.createGain();p.vol.gain.value=p.mute?0:1.5;p.src.connect(p.vol).connect(A.destination)}catch(_){p.src=null}if(!p.src){e.muted=!!p.mute;e.play().catch(()=>{})}};
 const make=(id,n,old)=>{const pc=new RTCPeerConnection({iceServers:STUN,bundlePolicy:'max-bundle'}),p={id,n,pc,born:now(),last:0,heard:false,open:false,tries:old?old.tries:0,mute:old?old.mute:false,wait:[],out:[],lvl:0,sent:0};P.set(id,p);
  const dc=p.dc=pc.createDataChannel('ride',{negotiated:true,id:1,ordered:false,maxRetransmits:0});dc.binaryType='arraybuffer';dc.onopen=()=>{p.open=true;p.tries=0;beat(p);state()};dc.onclose=()=>{p.open=false};
  dc.onmessage=e=>{const b=e.data;p.last=now();if(typeof b==='string'){if(b.length<3000)try{text(id,JSON.parse(b))}catch(_){}return}if(!(b instanceof ArrayBuffer))return;if(b.byteLength===1){p.heard=new Uint8Array(b)[0]===1;return}if(b.byteLength===34)place(id,unpack(b))};
  pc.onicecandidate=e=>{if(!e.candidate||p.gone)return;p.out.push(e.candidate.toJSON());if(!p.ct)p.ct=setTimeout(()=>{p.ct=0;if(!p.gone&&p.out.length)send(id,{n:p.n,c:p.out.splice(0)})},120)};
  pc.ontrack=e=>{p.rx=e.receiver;hear(p,e.track)};pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'&&!p.gone)again(p)};return p};
 const voiceOn=p=>{const t=p.pc.getTransceivers()[0];if(!t)return;t.direction='sendrecv';p.tx=t.sender;if(track&&talk)t.sender.replaceTrack(track).catch(()=>{})};
 const offer=async(id,old)=>{const p=make(id,++serial,old);try{p.pc.addTransceiver('audio',{direction:'sendrecv'});voiceOn(p);const o=await p.pc.createOffer();if(p.gone)return;await p.pc.setLocalDescription({type:'offer',sdp:o.sdp});send(id,{n:p.n,o:speech(o.sdp)})}catch(_){}};
 const again=p=>{if(p.gone||dead)return;drop(p);p.tries++;p.open=false;if(p.tries>=TRY){const q={id:p.id,n:p.n,no:true,born:now(),tries:TRY,mute:p.mute,pc:{close(){}}};P.set(p.id,q);state();return}if(me()<p.id)offer(p.id,p);else{send(p.id,{r:p.n});P.set(p.id,{id:p.id,n:p.n,born:now(),tries:p.tries,mute:p.mute,idle:true,pc:{close(){}}})}};
 const beat=p=>{if(p.open&&p.dc.readyState==='open')try{p.dc.send(new Uint8Array([now()-p.last<2200?1:0]))}catch(_){}};
 const good=p=>!!p&&p.open&&p.heard&&now()-p.last<2600;
 const tick=setInterval(()=>{const T=now();for(const p of[...P.values()]){if(p.no){if(T-p.born>60000){p.tries=TRY-1;p.no=false;if(me()<p.id)offer(p.id,p);else p.born=T}continue}beat(p);if(p.open?T-p.last>7000&&T-p.born>9000:T-p.born>(p.idle?16000:13000))again(p)}
  if(rest&&T>rest){rest=0;if(track){track.stop();track=null}}},1000);
 /* a call takes the microphone away. Ask for it again when the rider is back */const back=async()=>{if(dead||!talk||document.hidden||track&&track.readyState!=='ended')return;try{await api.mic(true)}catch(_){}},hidden=()=>{if(track)track.enabled=talk&&!document.hidden;back()};document.addEventListener('visibilitychange',hidden);
 const api={pack,good:id=>good(P.get(id)),none:id=>!!(P.get(id)||{}).no,get talk(){return talk},
  /* who is in the room now */
  sync(ids){for(const[id,p]of P)if(!ids.includes(id)){drop(p);P.delete(id)}for(const id of ids)if(!P.has(id)&&me()&&me()<id)offer(id)},
  /* the room is back, perhaps over another network: try every broken line again now */
  kick(){for(const p of[...P.values()])if(!good(p)&&now()-p.born>2500){p.tries=0;p.no=false;again(p)}},
  reset(){for(const p of P.values())drop(p);P.clear()},
  async note(id,d){if(dead||!d)return;try{if(typeof d.o==='string'){const old=P.get(id);if(old)drop(old);const p=make(id,d.n,old);await p.pc.setRemoteDescription({type:'offer',sdp:d.o});voiceOn(p);const a=await p.pc.createAnswer();if(p.gone)return;await p.pc.setLocalDescription({type:'answer',sdp:a.sdp});send(id,{n:p.n,a:speech(a.sdp)});p.ready=1;for(const c of p.wait.splice(0))p.pc.addIceCandidate(c).catch(()=>{});return}
   if(d.r!==undefined){const p=P.get(id);if(me()<id&&(!p||p.n===d.r||p.no)){if(p)drop(p);offer(id,p)}return}
   const p=P.get(id);if(!p||p.n!==d.n||p.no||p.idle)return;if(typeof d.a==='string'){await p.pc.setRemoteDescription({type:'answer',sdp:d.a});p.ready=1;for(const c of p.wait.splice(0))p.pc.addIceCandidate(c).catch(()=>{})}else if(Array.isArray(d.c))for(const c of d.c.slice(0,20))p.ready?p.pc.addIceCandidate(c).catch(()=>{}):p.wait.push(c)}catch(_){}},
  /* my place, as often as each friend needs it */
  tell(k,every){let b=null;const T=now();for(const p of P.values()){if(!p.open||p.dc.readyState!=='open'||p.dc.bufferedAmount>2000||T-p.sent<every(p.id))continue;b=b||pack(k);p.sent=T;try{p.dc.send(b)}catch(_){}}},
  /* a few words for one friend, such as what comes towards us */
  note1(id,o){const p=P.get(id);if(p&&p.open&&p.dc.readyState==='open'&&p.dc.bufferedAmount<4000)try{p.dc.send(JSON.stringify(o))}catch(_){}},
  async mic(on){if(on){rest=0;if(!track||track.readyState==='ended'){const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});if(dead){s.getTracks().forEach(t=>t.stop());return false}track=s.getAudioTracks()[0];track.onended=()=>setTimeout(back,400)}talk=true}else{talk=false;rest=now()+45000}hidden();for(const p of P.values())if(p.tx)p.tx.replaceTrack(talk?track:null).catch(()=>{});return talk},
  /* who is speaking: true for a moment after each word */
  loud(id){const p=P.get(id);if(!p||!p.rx||p.mute)return false;const T=now();if(T-(p.lt||0)>120){p.lt=T;let l=0;try{const q=p.rx.getSynchronizationSources()[0];if(q&&performance.timeOrigin+T-q.timestamp<700||q&&T-q.timestamp<700&&q.timestamp<T+50)l=q.audioLevel||0}catch(_){}if(l>.015)p.lvl=T}return T-p.lvl<550&&p.lvl>0},
  mute(id,v){const p=P.get(id);if(!p)return;p.mute=v;if(p.vol)p.vol.gain.value=v?0:1.5;else if(p.el&&!p.src)p.el.muted=v},muted:id=>!!(P.get(id)||{}).mute,
  close(){dead=true;clearInterval(tick);document.removeEventListener('visibilitychange',hidden);for(const p of P.values())drop(p);P.clear();if(track){track.stop();track=null}talk=false},
  get peers(){return P}};return api};
}
