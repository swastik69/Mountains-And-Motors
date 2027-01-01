/* Mountains & Motors: the journey. The opening screen, the handlebar controls, every locality introduced as you
   reach it, and light and weather that tell a story along the road. Sits on top of game.js, extra.js and rooms.js. */
(() => {
  const $ = i => document.getElementById(i), B = document.body;
  const wait = () => new Promise(r => { const t = () => window.D && D.ready && D.b && D.gasA && $("gearBox") && $("roomB") && $("filmB") ? r(window.D) : setTimeout(t, 100); t() });
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

  /* ---------- the localities of each road: where they begin, how they are introduced, their hour and their weather ---------- */
  const ZONES = D => {
    const s = D.W.m.sec, L = D.W.roads[0].P.length;
    return D.PLACE.k === "bengal" ? [
      { id: "b1", s: 0, n: "Teesta jungle", t: "The road leaves the river and starts to climb", h: 7.8, w: "clear" },
      { id: "b2", s: s.tea[0], n: "The tea gardens", t: "Two leaves and a bud, all the way up the hill", h: 9.4, w: "clear" },
      { id: "b3", s: s.tea[0] + 330, n: "The loops", t: "The hill is too steep, so the road ties itself in knots", h: 13.5, w: "rain", dry: 26 },
      { id: "b4", s: s.tea[1] + 30, n: "Beside the toy train", t: "Listen for the whistle. It has the right of way", h: 16.5, w: "clear" },
      { id: "b5", s: s.town[0], n: "Ghum", t: "Shops, a monastery, and a little railway station", h: 17.5, w: "clear" },
      { id: "b6", s: s.wood[0] + 30, n: "The dhupi forest", t: "Tall trees, falling leaves, and mist between them", h: 17.95, w: "mist" }
    ] : [
      { id: "h1", s: 0, n: "The fir road", t: "Dust, pine smell, and snow on every side", h: 7.1, w: "clear" },
      { id: "h2", s: 575, n: "The stream crossing", t: "The water comes straight over the road", h: 9.8, w: "clear" },
      { id: "h3", s: D.W.fork + 40, n: "The high meadows", t: "Goats, yellow grass, and nobody in a hurry", h: 13.8, w: "cloudy" },
      { id: "h4", s: D.W.join + 40, n: "Above the clouds", t: "The valley is gone. There is only white below", h: 16.6, w: "clear" },
      { id: "h5", s: L - 420, n: "The snow line", t: "The last bends before the camp", h: 17.9, w: "snow" }
    ];
  };
  const TOTAL = 11;

  const svg = (p, v = "0 0 24 24") => `<svg viewBox="${v}" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    pause: svg('<path d="M8 5v14M16 5v14"/>'), eye: svg('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>'),
    cam: svg('<path d="M4 8h3l1.700-2.500h6.600L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.400"/>'),
    hand: svg('<path d="M7 12V6.500a1.500 1.500 0 013 0V11m0-1V4.500a1.500 1.500 0 013 0V11m0-4.500a1.500 1.500 0 013 0V12m0-2.500a1.500 1.500 0 013 0V15c0 4-2.500 6-6 6-3 0-4.500-1.300-6-4l-2.400-4.200c-.8-1.500 1.200-2.600 2.200-1.300L7 13"/>'),
    horn: svg('<path d="M4 10v4h3l8 4.500v-13L7 10z"/><path d="M18 9.500a4 4 0 010 5"/>')
  };

  const CSS = `
/* ---- controls: made of the same things as the bike ---- */
.pedal{width:88px!important;height:112px!important;border-radius:14px 14px 18px 18px!important;border:0!important;padding-bottom:7px!important;font-size:12px!important;letter-spacing:.02em;
 background:linear-gradient(180deg,#5d646b 0,#3a4046 9%,#23272b 55%,#15181a 100%)!important;box-shadow:inset 0 1.5px 0 #aab2b9,inset 0 0 0 1.5px #0b0d0e,inset 0 -5px 8px #0009,0 6px 14px #0008;transition:transform .07s,box-shadow .07s,opacity .4s!important}
.pedal::before{inset:9px 11px 29px!important;border-radius:8px!important;background:repeating-linear-gradient(180deg,#0003 0 2px,#fff3 2px 3.5px,transparent 3.5px 7px,#0005 7px 11px),linear-gradient(180deg,var(--c1),var(--c2))!important;box-shadow:inset 0 2px 3px #fff5,inset 0 -4px 7px #0007,0 1px 0 #0009}
#gas{--c1:#6fc26a;--c2:#236b2f}#brake{--c1:#e0705a;--c2:#8c2418;left:calc(118px + var(--sl))!important;height:98px!important}
.pedal.on{transform:perspective(300px) rotateX(16deg) translateY(4px) scale(.97)!important;box-shadow:inset 0 1px 0 #aab2b9,inset 0 0 0 1.5px #0b0d0e,0 2px 5px #0009!important}.pedal.on::before{filter:brightness(1.35)}
.short .pedal{width:82px!important;height:98px!important}.short #brake{height:86px!important}
#dial{width:146px!important;height:146px!important;border:0!important;background:radial-gradient(circle,#0000 0 58%,#14171a 59% 60%,#343a3f 62%,#1d2124 92%,#6d757c 97%,#0c0e0f 100%)!important;box-shadow:0 6px 18px #0009,inset 0 0 0 1px #0008}
#dial::after{content:"";position:absolute;inset:5px;border-radius:50%;background:repeating-conic-gradient(from -1deg,#f4f1eacc 0 1.6deg,transparent 1.6deg 15deg);-webkit-mask:radial-gradient(circle,transparent 0 62.5%,#000 63%);mask:radial-gradient(circle,transparent 0 62.5%,#000 63%);opacity:.55;pointer-events:none}
.short #dial{width:130px!important;height:130px!important}
#speed{display:none!important}
#gauge{right:calc(176px + var(--sr));bottom:calc(14px + var(--sb));width:112px;height:112px;pointer-events:none!important}.short #gauge{right:calc(158px + var(--sr));width:102px;height:102px}
#gauge canvas{width:100%;height:100%;display:block;filter:drop-shadow(0 5px 10px #0009)}
#gearBox{right:calc(176px + var(--sr))!important;bottom:calc(132px + var(--sb))!important;flex-direction:row!important;width:112px;justify-content:space-between}.short #gearBox{right:calc(158px + var(--sr))!important;bottom:calc(120px + var(--sb))!important;width:102px}
#gearN{display:none}#gearBox button{width:50px!important;height:42px!important;border:0!important;border-radius:12px!important;font-size:15px!important;background:linear-gradient(180deg,#565d64,#24282c)!important;box-shadow:inset 0 1.5px 0 #9aa2a9,0 4px 9px #0008}#gearBox button:active{transform:translateY(2px);filter:brightness(1.3)}#gDn{order:0}#gUp{order:1}
.rnd{width:48px!important;height:48px!important;min-width:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:grid;place-items:center;color:#f4f1ea;background:radial-gradient(circle at 50% 28%,#59616a,#22262a 72%)!important;box-shadow:inset 0 1.5px 0 #9aa2a9,0 4px 10px #0008}
.rnd:active{transform:scale(.93);filter:brightness(1.25)}.rnd[aria-pressed=true]{background:radial-gradient(circle at 50% 28%,#ffce7a,#c97a1c 75%)!important;color:#1d1206!important}
#autoB{width:auto!important;border-radius:24px!important;padding:0 16px!important;font-size:14px}
#waveB{left:calc(20px + var(--sl))!important;bottom:calc(142px + var(--sb))!important}#hornB{position:fixed;left:calc(78px + var(--sl));bottom:calc(142px + var(--sb))}.short #waveB,.short #hornB{bottom:calc(126px + var(--sb))!important}
#shotB{display:none}#pilB{display:none!important}
#mini{top:calc(12px + var(--st));left:calc(74px + var(--sl));width:92px;height:92px;pointer-events:none!important}#mini canvas{width:92px;height:92px;border-radius:50%;box-shadow:0 0 0 3px #2a2f33,0 0 0 4.5px #8c949b,0 5px 12px #0009;display:block}
#mini b{position:absolute;left:50%;top:84px;transform:translateX(-50%);font-size:12px;font-weight:700;padding:2px 9px;border-radius:10px;background:#15181bdd;white-space:nowrap}
.seated #gas,.seated #brake,.seated #dial,.seated #gearBox,.seated #autoB,.seated #act{display:none!important}
#offB{display:none;position:fixed;left:calc(20px + var(--sl));bottom:calc(20px + var(--sb));height:48px;padding:0 20px}.seated.go:not(.film):not(.pause) #offB{display:block}
body:not(.go) #act{display:none!important}.film #gauge,.film #mini,.film #hornB,.chai #hornB{opacity:0!important}
/* ---- a locality, introduced ---- */
#loc{position:fixed;left:0;right:0;top:15%;text-align:center;pointer-events:none;z-index:4;opacity:0;transition:opacity 1s}#loc.on{opacity:1}.pause #loc,.photo #loc,.chai #loc,body:not(.go) #loc{opacity:0!important}
#loc b{display:block;font:700 clamp(32px,calc(var(--W)*.062),60px)/1.05 "Baloo 2","Avenir Next","Segoe UI",sans-serif;letter-spacing:.005em;color:#fffaf0;text-shadow:0 2px 3px #0009,0 4px 30px #000b;transform:translateY(14px);transition:transform 1.3s cubic-bezier(.2,.8,.2,1)}#loc.on b{transform:none}
#loc span{display:block;margin-top:5px;font-size:clamp(14px,calc(var(--W)*.021),19px);text-shadow:0 1px 8px #000c}#loc i{display:inline-block;margin-top:8px;font-style:normal;font-size:13px;font-weight:700;color:#1d1206;background:#f2b04c;border-radius:11px;padding:2px 11px}
/* ---- the opening screen ---- */
#title{display:block!important;padding:0!important;background:linear-gradient(90deg,#070a0cb8 0,#070a0c40 46%,transparent 70%),linear-gradient(0deg,#070a0cd9 0,transparent 48%)!important}
#title>*{position:absolute;margin:0!important}#title h1{display:none}
#title .logo{left:calc(20px + var(--sl));top:calc(8px + var(--st));width:min(430px,calc(var(--W)*.43),calc(var(--H)*1.1))!important}
#hello{right:calc(24px + var(--sr));top:calc(18px + var(--st));text-align:right;font-weight:600;font-size:15px!important;text-shadow:0 1px 6px #000c}#soFar{right:calc(24px + var(--sr));top:calc(42px + var(--st));text-align:right;max-width:min(46%,360px);text-shadow:0 1px 6px #000c}#blurb{display:none}
#places{left:calc(24px + var(--sl));bottom:calc(20px + var(--sb));gap:12px!important}
#places button{position:relative;width:min(190px,calc(var(--W)*.215));height:auto!important;aspect-ratio:16/10;padding:0!important;border-radius:14px!important;border:3px solid #f4f1eacc!important;overflow:hidden;background:#222 center/cover!important;color:#fff!important;text-align:left;transition:transform .2s,border-color .2s;box-shadow:0 8px 20px #0009}
#places button::after{content:"";position:absolute;inset:38% 0 0;background:linear-gradient(0deg,#000c,transparent)}#places button>span{position:absolute;left:10px;bottom:6px;z-index:1;font-size:16px;font-weight:700;line-height:1.15}#places small{display:block;font-size:12px;font-weight:500;opacity:.92}#places em{position:absolute;right:6px;top:6px;z-index:1;font-style:normal;font-size:11px;font-weight:700;background:#15181bdd;border-radius:8px;padding:2px 7px}
#places [aria-pressed=true]{border-color:#f2a33c!important;transform:translateY(-4px)}
#light{left:calc(24px + var(--sl));bottom:calc(20px + var(--sb) + min(119px,calc(var(--W)*.135)) + 16px);display:flex;gap:7px}#light button{height:36px;padding:0 14px;border-radius:18px;font-size:13.5px;font-weight:600;background:#15181bb8;border:1.5px solid #f4f1ea44}#light [aria-pressed=true]{background:#f4f1ea;color:#15181b}
#start{right:calc(24px + var(--sr));bottom:calc(20px + var(--sb));height:64px!important;padding:0 44px!important;border-radius:32px!important;font-size:22px!important;background:linear-gradient(180deg,#ffc568,#e88a22)!important;box-shadow:inset 0 2px 0 #ffe6b8,inset 0 -4px 0 #a9560d,0 10px 26px #000a}
#roomB,#filmB{right:calc(24px + var(--sr))!important;height:42px!important;padding:0 20px!important;border-radius:21px!important;font-size:15px!important;background:#15181bcc!important;color:#f4f1ea!important;border:1.5px solid #f4f1ea55!important}#roomB{bottom:calc(96px + var(--sb))}#filmB{bottom:calc(146px + var(--sb))}
@media(max-aspect-ratio:1/1) and (pointer:fine){#hello{top:auto!important;bottom:calc(330px + var(--sb))}#soFar{top:auto!important;bottom:calc(284px + var(--sb));height:40px}#light{bottom:calc(200px + var(--sb))!important}}
body:not(.ready) #light,body:not(.ready) #roomB,body:not(.ready) #filmB{display:none}#track{left:calc(24px + var(--sl));bottom:calc(150px + var(--sb) + var(--W)*.06)}#msg{left:calc(24px + var(--sl));top:45%}
#room{left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(var(--W)*.9));max-width:none!important;max-height:calc(var(--H) - 24px);overflow:auto;z-index:6;background:#15181bf2!important;backdrop-filter:none!important;box-shadow:0 20px 60px #000c}#room>p:first-of-type{padding-right:84px}#room .x{position:absolute;right:10px;top:8px;padding:4px 12px!important}`;

  wait().then(D => {
    const W = D.W, T = D.THREE, H = D.H, day = D.day, Z = ZONES(D), st = D.st, app = $("app");
    const css = document.createElement("style"); css.textContent = CSS; document.head.append(css);
    const say = s => D.say && D.say(s);

    /* ---------- controls ---------- */
    const el = (t, id, cls, html) => { const e = document.createElement(t); e.id = id; e.className = cls; e.innerHTML = html || ""; app.append(e); return e };
    const icon = (id, k, label) => { const e = $(id); e.innerHTML = IC[k]; e.classList.add("rnd"); e.setAttribute("aria-label", label) };
    icon("menuB", "pause", "Pause and menu"); icon("camB", "eye", "Change the view"); icon("waveB", "hand", "Wave"); $("autoB").classList.add("rnd");
    { const s = document.createElement("button"); s.id = "snapB"; s.className = "chip rnd"; s.innerHTML = IC.cam; s.setAttribute("aria-label", "Take a photo"); s.onclick = () => $("shotB").click(); $("right").append(s) }
    const horn = el("button", "hornB", "hud rnd", IC.horn); horn.setAttribute("aria-label", "Horn");
    const beep = () => { const g = D.vol; if (!g) return; const a = g.context, t = a.currentTime, e = a.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.11, t + .015); e.gain.setValueAtTime(.11, t + .24); e.gain.linearRampToValueAtTime(0, t + .3); e.connect(g); for (const f of [415, 523]) { const o = a.createOscillator(); o.type = "square"; o.frequency.value = f; o.connect(e); o.start(t); o.stop(t + .32) } };
    horn.addEventListener("pointerdown", e => { e.preventDefault(); beep() }); addEventListener("keydown", e => { if ((e.key === "h" || e.key === "H") && e.target.tagName !== "INPUT" && B.classList.contains("go")) beep() });
    const off = el("button", "offB", "chip", "Get off the bike"); off.onclick = () => D.rooms && D.rooms.sit("");
    const gauge = el("div", "gauge", "hud", "<canvas></canvas>"), gc = gauge.firstChild, mini = el("div", "mini", "hud", "<canvas></canvas><b></b>"), mc = mini.firstChild, mb = mini.lastChild;
    const prep = (c, s) => { const d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(s * d)) c.width = c.height = Math.round(s * d); const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, s, s); return g };
    let needle = 0, rp = 0;
    function drawGauge() {
      const s = 112, g = prep(gc, s), c = s / 2, v = Math.abs(D.b.v) * 3.6, a0 = Math.PI * .78, a1 = Math.PI * 2.22, at = k => a0 + (a1 - a0) * k;
      needle += (Math.min(1, v / 100) - needle) * .35; rp += (Math.max(0, Math.min(1, ((D.rpm ? D.rpm(Math.abs(D.b.v)) : 1) - 1) / 2.4)) - rp) * .3;
      let f = g.createLinearGradient(0, 0, 0, s); f.addColorStop(0, "#aeb6bd"); f.addColorStop(.5, "#4b5258"); f.addColorStop(1, "#191c1f"); g.fillStyle = f; g.beginPath(); g.arc(c, c, c - 1, 0, 7); g.fill();
      f = g.createRadialGradient(c, c * .7, 4, c, c, c); f.addColorStop(0, "#23282d"); f.addColorStop(1, "#090b0c"); g.fillStyle = f; g.beginPath(); g.arc(c, c, c - 6, 0, 7); g.fill();
      for (let k = 0; k <= 20; k++) { const a = at(k / 20), big = k % 4 === 0, r1 = c - 9, r0 = r1 - (big ? 8 : 4); g.strokeStyle = k > 16 ? "#e05a3c" : "#f4f1ea"; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke() }
      g.lineCap = "round"; g.lineWidth = 3; g.strokeStyle = "#ffffff1c"; g.beginPath(); g.arc(c, c, c - 23, a0, a1); g.stroke(); g.strokeStyle = rp > .85 ? "#e05a3c" : "#f2a33c"; g.beginPath(); g.arc(c, c, c - 23, a0, at(Math.max(.01, rp))); g.stroke();
      const a = at(needle); g.strokeStyle = "#ff5a3c"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(c + Math.cos(a) * 24, c + Math.sin(a) * 24); g.lineTo(c + Math.cos(a) * (c - 11), c + Math.sin(a) * (c - 11)); g.stroke();
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 25px system-ui,sans-serif"; g.fillText(Math.round(v), c, c - 3); g.font = "500 9px system-ui,sans-serif"; g.fillStyle = "#c9c5bb"; g.fillText("km/h", c, c + 13);
      const gn = $("gearN").textContent; g.font = "800 15px system-ui,sans-serif"; g.fillStyle = gn === "R" ? "#ff7a5c" : "#f2a33c"; g.fillText(gn, c, s - 17);
    }
    function drawMini() {
      const s = 92, g = prep(mc, s), b = D.b, k = s / 420, ca = Math.cos(-b.yaw), sa = Math.sin(-b.yaw), F = p => { const X = (p.x - b.x) * k, Y = (p.z - b.z) * k; return [s / 2 + X * ca - Y * sa, s * .62 + X * sa + Y * ca] };
      g.fillStyle = D.PLACE.k === "bengal" ? "#39552d" : "#6b6a55"; g.fillRect(0, 0, s, s); g.lineCap = g.lineJoin = "round";
      const line = (P, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let on = 0; for (let i = 0; i < P.length; i += 5) { if (Math.abs(P[i].x - b.x) > 330 || Math.abs(P[i].z - b.z) > 330) { on = 0; continue } const q = F(P[i]); on ? g.lineTo(...q) : g.moveTo(...q); on = 1 } g.stroke() };
      if (W.rail) line(W.rail.P, "#b9a48a", 1.3);
      W.roads.forEach(R => line(R.P, "#0b0d0eaa", 6)); line(W.roads[1].P, "#f2a33c", 3); line(W.roads[0].P, "#f6f2e8", 3);
      if (D.rooms) for (const p of D.rooms.peers.values()) if (p.cur && !p.s.pb) { const q = F(p.cur); g.fillStyle = "#4db7ff"; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(Math.max(7, Math.min(s - 7, q[0])), Math.max(7, Math.min(s - 7, q[1])), 4, 0, 7); g.fill(); g.stroke() }
      g.save(); g.translate(s / 2, s * .62); g.beginPath(); g.moveTo(0, -8); g.lineTo(5.5, 6); g.lineTo(0, 3); g.lineTo(-5.5, 6); g.closePath(); g.fillStyle = "#ff5a3c"; g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.stroke(); g.fill(); g.restore();
      const P = W.roads[b.r].P, left = Math.max(0, P.length - 1 - b.i); mb.textContent = (left / 1000).toFixed(1) + " km to " + (b.r ? (D.PLACE.k === "bengal" ? "Himachal" : "N. Bengal") : "camp");
    }

    /* ---------- localities ---------- */
    const loc = el("div", "loc", "", "<b></b><span></span><i></i>"); loc.setAttribute("role", "status"); loc.lastChild.hidden = true;
    let cur = -1, locT = 0, wide = 9, dryT = 0;
    const found = () => st.get("found", []) || [];
    function enter(z) {
      const [n, t, i] = loc.children, fresh = !found().includes(z.id); n.textContent = z.n; t.textContent = z.t;
      if (fresh) { const f = found().concat(z.id); st.set("found", f); i.textContent = `New place, ${f.length} of ${TOTAL}` } i.hidden = !fresh;
      loc.classList.add("on"); clearTimeout(locT); locT = setTimeout(() => loc.classList.remove("on"), 4600); wide = 0;
      if (day.auto && story()) { if (day.wx !== z.w) day.set(z.w); dryT = z.dry || 0 }
    }
    /* the camera leans back for a moment to take the new place in. The rider keeps the handlebar */
    const back = new T.Vector3();
    const lean = dt => { if (wide > 5 || D.view === 2 || D.view === 3) return; wide += dt; const e = ss(0, 1.3, wide) * (1 - ss(3, 5, wide)), c = D.cam; c.getWorldDirection(back); back.y = 0; back.normalize(); c.position.addScaledVector(back, -3.2 * e); c.position.y = Math.max(c.position.y + 1.7 * e, H(c.position.x, c.position.z) + .7); c.fov += 7 * e; c.updateProjectionMatrix(); c.updateMatrixWorld() };

    /* ---------- the day unfolds along the road: sunrise at the start, golden hour by the train, dusk in the last bends ---------- */
    let light = st.get("light", "story"); const HOURS = { golden: 16.7, night: 21.5, mist: 7.4 }, story = () => light === "story" && day.run && !D.busyEnd;
    function lightFor(dt) {
      if (!story() || D.b.r !== 0) return;
      const i = D.b.i, k = Z.findLastIndex ? Z.findLastIndex(z => i >= z.s) : cur, z = Z[Math.max(0, k)], y = Z[k + 1], end = y ? y.s : W.roads[0].P.length, hn = y ? y.h : 18.2, f = Math.max(0, Math.min(1, (i - z.s) / (end - z.s))), want = z.h + (hn - z.h) * f;
      day.rate = Math.max(0, Math.min(.22, (want - day.h) * .25));
      if (dryT > 0 && (dryT -= dt) <= 0 && day.wx === "rain") day.set("clear");
      if (day.auto) day.next = 60;
    }
    const begin = () => { if (D.rooms && D.rooms.seat) return; if (light === "story") { day.run = 1; day.auto = 1; day.h = Z[0].h; day.set("clear", 1) } else { day.h = HOURS[light]; day.run = 0; if (light === "mist") { day.auto = 0; day.set("mist", 1) } else day.set("clear", 1) } cur = -1 };
    const RATE = day.rate;

    /* ---------- the opening screen ---------- */
    const title = $("title");
    const info = { bengal: ["North Bengal", "Tea, toy train, Ghum", "b"], himachal: ["Himachal", "Snow, above the clouds", "h"] };
    [...$("places").children].forEach(e => { const k = /bengal/i.test(e.textContent) ? "bengal" : "himachal", d = info[k], n = k === "bengal" ? 6 : 5; e.style.setProperty("background-image", `url(assets/card-${k}.webp)`, "important"); e.innerHTML = `<em>${found().filter(f => f[0] === d[2]).length}/${n}</em><span>${d[0]}<small>${d[1]}</small></span>` });
    const lt = document.createElement("div"); lt.id = "light"; lt.setAttribute("role", "group"); lt.setAttribute("aria-label", "Light"); title.append(lt);
    const LL = [["story", "Whole day"], ["golden", "Golden hour"], ["night", "Night"], ["mist", "Mist"]];
    const pick = k => { light = k; st.set("light", k); [...lt.children].forEach((e, i) => e.setAttribute("aria-pressed", LL[i][0] === k)); if (!B.classList.contains("go")) { day.run = 0; day.auto = 0; day.h = HOURS[k] || 16.6; day.set(k === "mist" ? "mist" : "clear", 1); day.step(0) } };
    for (const [k, n] of LL) { const e = document.createElement("button"); e.textContent = n; e.onclick = () => pick(k); lt.append(e) }
    $("start").textContent = "Start riding";
    new MutationObserver(() => { const r = $("room"); if (r.classList.contains("on") && !r.querySelector(".x")) { const x = document.createElement("button"); x.className = "x"; x.textContent = "Close"; x.onclick = () => r.classList.remove("on"); r.append(x) } }).observe($("room"), { childList: true, attributes: true, attributeFilter: ["class"] });

    /* behind the title: the rider on the road, filmed from a few places */
    const scene = D.PLACE.k === "bengal" ? [W.m.sec.tea[1] + 60, W.m.sec.town[0] - 30] : [W.join + 60, W.roads[0].P.length - 300];
    let tt = 0, shot = 0;
    const p1 = new T.Vector3(), p2 = new T.Vector3(), SH = [
      [10, t => { const b = D.b, a = b.yaw + .55 + t * .5, r = 4.6; p1.set(b.x + Math.sin(a) * r, 0, b.z - Math.cos(a) * r); p1.y = Math.max(b.y + 1.05 + t * .5, H(p1.x, p1.z) + .5); p2.set(b.x - Math.cos(b.yaw) * 1.1, b.y + 1.05, b.z - Math.sin(b.yaw) * 1.1); return 46 }],
      [9, t => { const b = D.b, s = Math.sin(b.yaw), c = -Math.cos(b.yaw), up = 5 + t * 9; p1.set(b.x - s * (11 + t * 9) - c * 3, 0, b.z - c * (11 + t * 9) + s * 3); p1.y = Math.max(b.y + up, H(p1.x, p1.z) + 5); p2.set(b.x + s * 22, b.y + 2, b.z + c * 22); return 54 }],
      [8, t => { const b = D.b, s = Math.sin(b.yaw), c = -Math.cos(b.yaw); p1.set(b.x + s * (1.2 - t) - c * 3.4, 0, b.z + c * (1.2 - t) + s * 3.4); p1.y = Math.max(b.y + .95, H(p1.x, p1.z) + .45); p2.set(b.x + s * .2, b.y + .95, b.z + c * .2); return 50 }]
    ];
    const reel = dt => {
      tt += dt; if (tt > SH[shot][0]) { tt = 0; shot = (shot + 1) % SH.length; D.cut() }
      if (D.b.i > scene[1] || D.b.i < scene[0] - 20 || D.b.r) { D.b.reset(scene[0]); D.b.py = D.b.y; D.b.v = 9 }
      const fov = SH[shot][1](tt / SH[shot][0]), c = D.cam; c.position.copy(p1); c.up.set(0, 1, 0); { const d = p1.distanceTo(p2), sh = d * (shot === 1 ? .12 : .3) * Math.tan(fov * Math.PI / 360) * Math.min(1.9, c.aspect) / .9, ax = p2.x - p1.x, az = p2.z - p1.z, l = Math.hypot(ax, az) || 1; p2.x += az / l * sh; p2.z -= ax / l * sh } c.lookAt(p2); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld();
    };
    $("start").addEventListener("click", () => { if (D.camHook === reel) D.camHook = null; $("room").classList.remove("on"); setTimeout(begin, 490) });
    const arriving = st.get("arrive", 0); if (!arriving) pick(light);

    /* ---------- every frame ---------- */
    let last = performance.now(), slow = 0;
    (function step() {
      requestAnimationFrame(step); const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      if (document.hidden) return;
      const go = B.classList.contains("go"), film = B.classList.contains("film");
      if (!go && !film) { if (!D.camHook && !st.get("arrive", 0)) { D.ctl.auto = 1; D.camHook = reel } return }
      if (film) { if (D.camHook === reel || D.camHook === lean) D.camHook = null; return }
      if (D.paused) return;
      if (D.camHook === reel) D.camHook = null; if (!D.camHook && wide < 5) D.camHook = lean; else if (D.camHook === lean && wide >= 5) D.camHook = null;
      drawGauge(); if ((slow += dt) < .15) return; 
      if (!light || light !== "story" || !day.run) day.rate = RATE;
      lightFor(slow); slow = 0; drawMini();
      if (D.b.r === 0 && !B.classList.contains("chai")) { let k = 0; Z.forEach((z, i) => { if (D.b.i >= z.s) k = i }); if (k !== cur && D.b.v > .8) { cur = k; enter(Z[k]) } }
    })();
    D.journey = { Z, enter, pick, begin, get light() { return light } };
  });
})();
