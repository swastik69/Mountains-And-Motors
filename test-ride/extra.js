/* Mountains & Motors: gearbox, rider profile, opening film and logo, on top of the ride in game.js */
(() => {
  const $ = i => document.getElementById(i), B = document.body;
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready ? r(window.D) : setTimeout(t, 120); t() });

  /* ---------- gearbox: neutral, reverse and five gears ---------- */
  const TOP = [0, 7, 12, 17, 21.5, 26], ACC = [0, 6.4, 5.5, 4.6, 3.8, 3.1], NAMES = { "-1": "R", 0: "N", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5" };
  const autoGear = v => { for (let g = 1; g < 5; g++) if (v < TOP[g] * .86) return g; return 5 };
  let lugT = 0;
  const gearOf = c => c && c.auto ? autoGear(Math.abs(D.b.v)) : D.gear;
  function gasA(gas, v, top, c) {
    const g = gearOf(c);
    if (g === -1) return gas ? (v > -2.8 ? -2.6 * (v > .6 ? .35 : 1) : 0) : 0;
    if (g === 0) return 0;
    const T = Math.min(top, TOP[g]), lo = g > 1 ? TOP[g - 1] * .45 : 0;
    const lug = v >= lo ? 1 : Math.max(.18, v / Math.max(.1, lo));
    let f = gas * ACC[g] * lug * (1 - Math.max(0, v) / T);
    if (v > T) f -= (v - T) * (gas ? 1.6 : 1.1);
    if (gas && lug < .6 && !c.auto) lugT += 1 / 60;
    return f;
  }
  function rpm(v) {
    const g = gearOf(D.ctl), gas = D.ctl.gas || D.ctl.auto;
    if (g <= 0) return g === 0 ? (gas ? 2.6 : 1.05) : (v < .3 ? (gas ? 1.5 : 1.05) : 1.2 + v / 2.8 * 1.2);
    if (v < 1) return gas ? 1.35 : 1.05;
    const lo = g > 1 ? TOP[g - 1] * .45 : 0;
    return 1.15 + Math.min(1.25, Math.max(0, v - lo) / (TOP[g] - lo)) * 2.15;
  }
  function shift(d) {
    if (D.ctl.auto) return;
    const n = Math.max(-1, Math.min(5, D.gear + d));
    if (n === D.gear) return;
    if (n === -1 && D.b.v > 1.2) { say("Stop first, then reverse"); return }
    D.gear = n; showGear(); D.st.set("gear", n);
    if (navigator.vibrate) try { navigator.vibrate(12) } catch { }
  }
  function showGear() {
    const g = D.ctl && D.ctl.auto ? autoGear(Math.abs(D.b.v)) : D.gear;
    $("gearN").textContent = D.ctl && D.ctl.auto ? "A" + NAMES[g] : NAMES[g];
    $("gearN").classList.toggle("rev", g === -1);
  }
  let sayT = 0;
  function say(t) { const e = $("toast"); if (!e) return; e.textContent = t; e.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove("on"), 1900) }

  /* ---------- logo ---------- */
  const LOGO = `<svg class="logo" viewBox="0 0 760 310" role="img" aria-label="Mountains &amp; Motors"><defs>
<linearGradient id="lgS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ef"/><stop offset=".42" stop-color="#d9d3c6"/><stop offset=".5" stop-color="#8f8778"/><stop offset=".62" stop-color="#c9c1b1"/><stop offset="1" stop-color="#f4eee2"/></linearGradient>
<linearGradient id="lgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#e2902a"/><stop offset=".55" stop-color="#a85a12"/><stop offset="1" stop-color="#f6b54a"/></linearGradient>
<linearGradient id="lgM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd6de"/><stop offset="1" stop-color="#5d6a78" stop-opacity="0"/></linearGradient>
<filter id="lgF" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".65"/></filter></defs>
<g filter="url(#lgF)">
<path d="M150 118 L248 22 L292 66 L326 34 L420 118 Z" fill="url(#lgM)" opacity=".92"/>
<path d="M248 22 L272 46 L258 44 L246 58 L236 46 L226 54 Z M326 34 L344 52 L332 50 L324 60 L316 50 Z" fill="#fff"/>
<path d="M300 118 C 300 96, 360 98, 352 80 C 346 66, 300 72, 312 54" fill="none" stroke="#1b1d20" stroke-width="7" stroke-linecap="round"/>
<path d="M300 118 C 300 96, 360 98, 352 80 C 346 66, 300 72, 312 54" fill="none" stroke="url(#lgG)" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round"/>
<text x="380" y="196" text-anchor="middle" font-family="'Arial Black','Helvetica Neue',Impact,sans-serif" font-weight="900" font-size="92" letter-spacing="4" fill="url(#lgS)" stroke="#1b1d20" stroke-width="5" paint-order="stroke">MOUNTAINS</text>
<g transform="translate(232 258)"><circle r="30" fill="url(#lgG)" stroke="#1b1d20" stroke-width="5"/><circle r="13" fill="none" stroke="#1b1d20" stroke-width="3"/>
<g stroke="#1b1d20" stroke-width="2.6"><path d="M0-13V-26M0 13V26M-13 0H-26M13 0H26M-9-9L-18-18M9 9L18 18M-9 9L-18 18M9-9L18-18"/></g>
<text y="9" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="28" fill="#1b1d20">&amp;</text></g>
<text x="290" y="282" text-anchor="start" font-family="'Arial Black','Helvetica Neue',Impact,sans-serif" font-weight="900" font-size="66" letter-spacing="6" fill="url(#lgG)" stroke="#1b1d20" stroke-width="5" paint-order="stroke">MOTORS</text>
</g></svg>`;

  /* ---------- styles and controls ---------- */
  const css = document.createElement("style");
  css.textContent = `
#gearBox{right:calc(186px + var(--sr));bottom:calc(92px + var(--sb));display:flex;flex-direction:column;gap:8px;align-items:center}
#gearBox button{width:54px;height:46px;border-radius:14px;background:var(--glass);border:1.5px solid var(--line);font-size:20px;font-weight:700;text-shadow:0 1px 3px #000a}
#gearBox button:active{background:rgba(242,163,60,.6)}
#waveB{left:calc(20px + var(--sl));bottom:calc(150px + var(--sb));height:48px;padding:0 20px}.short #waveB{bottom:calc(126px + var(--sb))}
#gearN{font-size:30px;font-weight:700;min-width:54px;text-align:center;text-shadow:0 1px 6px #000c;font-variant-numeric:tabular-nums}#gearN.rev{color:#ff7a5c}
#speed{bottom:calc(16px + var(--sb))!important}
.short #gearBox{bottom:calc(76px + var(--sb));right:calc(160px + var(--sr))}.short #gearBox button{height:40px;width:48px}
#title .logo{width:min(560px,calc(var(--W)*.62));height:auto;display:block;margin:0 0 4px -8px}#title h1{display:none}
#hello{font-size:15px;opacity:.9;margin:2px 0 10px}
#who{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,10,12,.72);z-index:20}.who #who{display:flex}
#who form{width:min(420px,calc(var(--W)*.86));display:flex;flex-direction:column;gap:12px;padding:22px;border-radius:20px;background:rgba(20,22,25,.86);border:1.5px solid var(--line)}
#who h2{margin:0;font-size:22px}#who input{height:48px;border-radius:12px;border:1.5px solid var(--line);background:#0e1013;color:var(--ink);font:inherit;font-size:17px;padding:0 14px;user-select:text;-webkit-user-select:text}
#who .row{display:flex;gap:10px}#who .row button{flex:1;height:46px;border-radius:23px;background:var(--glass);border:1.5px solid var(--line);font-weight:600}#who .row button[aria-pressed=true]{background:#f4f1ea;color:#15181b}
#filmB{height:44px;padding:0 18px;border-radius:22px;background:var(--glass);border:1.5px solid var(--line);font-weight:600;font-size:15px;margin-left:10px}
#film{position:fixed;inset:0;display:none;z-index:15;pointer-events:none}.film #film{display:block}
.film .hud,.film #title,.film .hud2{opacity:0!important;pointer-events:none!important;visibility:hidden}
#film .bar{position:absolute;left:0;right:0;height:11%;background:#000;transition:height .8s}#film .t{top:0}#film .b{bottom:0}
#film .black{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 1.4s}
#film .line{position:absolute;left:0;right:0;top:44%;text-align:center;font-size:clamp(18px,calc(var(--W)*.028),30px);letter-spacing:.02em;opacity:0;transition:opacity .9s;padding:0 8%}
#film .line.on{opacity:1}#film .line.urgent{font-weight:800;color:#ff5a46;letter-spacing:.12em}
#film .cap{position:absolute;left:6%;bottom:14%;font-size:15px;opacity:0;transition:opacity .9s;text-shadow:0 1px 8px #000}#film .cap.on{opacity:.95}
#film .big{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) scale(.96);opacity:0;transition:opacity 1.6s,transform 6s;width:min(720px,80%);background:none;height:auto;padding:0}
#film .big.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#film .big .logo{width:100%;height:auto}
#skip{position:fixed;right:calc(18px + var(--sr));top:calc(14px + var(--st));z-index:16;display:none;height:40px;padding:0 18px;border-radius:20px;background:rgba(18,20,22,.5);border:1.5px solid var(--line);font-weight:600}.film #skip{display:block}`;
  document.head.append(css);

  function addUI() {
    const app = $("app");
    const gb = document.createElement("div");
    gb.id = "gearBox"; gb.className = "hud";
    gb.innerHTML = `<button id="gUp" aria-label="Shift up">▲</button><div id="gearN" aria-live="polite">1</div><button id="gDn" aria-label="Shift down">▼</button>`;
    app.append(gb);
    const wb = document.createElement("button"); wb.id = "waveB"; wb.className = "hud chip"; wb.textContent = "Wave"; wb.setAttribute("aria-label", "Wave"); app.append(wb);
    wb.addEventListener("pointerdown", e => { e.preventDefault(); wave() });
    $("gUp").addEventListener("pointerdown", e => { e.preventDefault(); shift(1) });
    $("gDn").addEventListener("pointerdown", e => { e.preventDefault(); shift(-1) });
    addEventListener("keydown", e => { if (e.repeat || e.target.tagName === "INPUT") return; if (e.key === "e" || e.key === "E") shift(1); if (e.key === "q" || e.key === "Q") shift(-1); if (e.key === "f" || e.key === "F") wave() });
    // logo on the title
    const h1 = document.querySelector("#title h1");
    h1.insertAdjacentHTML("beforebegin", LOGO);
    const hello = document.createElement("p"); hello.id = "hello"; h1.after(hello);
    // watch the film again
    const fb = document.createElement("button"); fb.id = "filmB"; fb.textContent = "Watch the film";
    $("start").after(fb); fb.onclick = () => film();
    // rider profile
    const w = document.createElement("div"); w.id = "who";
    w.innerHTML = `<form><h2>Before the road: who is riding?</h2><input id="nm" maxlength="18" placeholder="Your name" autocomplete="given-name"><div class="row" role="group" aria-label="Rider"><button type="button" data-g="m">Man</button><button type="button" data-g="w">Woman</button></div><button class="big" type="submit">Save</button></form>`;
    app.append(w);
    // film layer
    const f = document.createElement("div"); f.id = "film";
    f.innerHTML = `<div class="black"></div><div class="bar t"></div><div class="bar b"></div><div class="line"></div><div class="cap"></div><div class="big">${LOGO}</div>`;
    app.append(f);
    const sk = document.createElement("button"); sk.id = "skip"; sk.textContent = "Skip"; app.append(sk);
    sk.onclick = () => filmEnd();
  }

  function profile(after) {
    let g = D.st.get("gender", ""), nm = $("nm");
    nm.value = D.st.get("name", "");
    const bs = [...document.querySelectorAll("#who .row button")];
    const pick = v => { g = v; bs.forEach(b => b.setAttribute("aria-pressed", b.dataset.g === v)) };
    bs.forEach(b => b.onclick = () => pick(b.dataset.g)); pick(g || "m");
    B.classList.add("who");
    $("who").querySelector("form").onsubmit = e => {
      e.preventDefault();
      const n = nm.value.trim().slice(0, 18) || "Rider";
      D.st.set("name", n); D.st.set("gender", g); B.classList.remove("who"); hello(); after && after();
    };
  }
  function hello() {
    const n = D.st.get("name", "");
    $("hello").textContent = n ? `Welcome back, ${n}. The road is waiting.` : "";
    const km = D.st.get("km", 0) || 0, camps = D.st.get("camps", 0) || 0, waves = D.st.get("waves", 0) || 0, seen = (D.st.get("seen", []) || []).length;
    let so = $("soFar"); if (!so) { so = document.createElement("p"); so.id = "soFar"; so.style.cssText = "margin:.4em 0 0;font-size:14px;opacity:.85;line-height:1.45"; $("hello").after(so) }
    const bits = [];
    if (km >= .1) bits.push(`${km.toFixed(1)} km ridden`);
    if (seen > 1) bits.push(`${seen} places`);
    if (camps) bits.push(`${camps} campfire${camps > 1 ? "s" : ""}`);
    if (waves) bits.push(`${waves} wave${waves > 1 ? "s" : ""}`);
    so.textContent = (bits.length ? "Your road so far: " + bits.join(" · ") + ". " : "") + (camps ? "" : "Friends are waiting round a campfire at the end of the forest road.");
  }

  /* ---------- opening film: the office, then the hills ---------- */
  let filmOn = 0, tm = [], mus = null, shot = null, t0 = 0, lastCut = -1;
  const V = () => new D.THREE.Vector3();
  const P1 = V(), P2 = V();
  const lines = [
    ["Monday. 9:47 in the morning.", 2600],
    ["URGENT · 155 new messages", 2400, "urgent"],
    ["On the desk, next to the ringing phone, a small toy motorcycle.", 3200],
    ["Behind it, a photo of a road climbing into the clouds.", 3200],
    ["He looks at it a second too long.", 3000]
  ];
  function railAt(s, o) { const R = D.W.rail, P = R.P, i = Math.max(0, Math.min(P.length - 2, s | 0)), f = s - i; return o.lerpVectors(P[i], P[i + 1], f) }
  function railSide(s) { const R = D.W.rail, P = R.P, i = Math.max(1, Math.min(P.length - 2, Math.round(s))), a = P[i - 1], b = P[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); return [(b.x - a.x) / l, (b.z - a.z) / l] }
  function shots() {
    const W = D.W, R = W.rail, list = [];
    // 1: the valley from high above
    list.push({ d: 7, cap: "North Bengal, in the Darjeeling hills", f(t) {
      const i = 20, p = W.P[i], q = W.P[Math.min(W.P.length - 1, 420)];
      const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz);
      P1.set(p.x - dx / l * 160 + dz / l * 60 * (1 - t * .4), Math.max(D.H(p.x, p.z), D.H(q.x, q.z)) + 150 - t * 30, p.z - dz / l * 160 - dx / l * 60 * (1 - t * .4));
      P2.set(q.x, D.H(q.x, q.z) + 10, q.z); return 58 } });
    if (R && R.T0) {
      list.push({ d: 7, train: 1, cap: "The toy train, through the hills since 1881", f(t) {
        const s = R.T0 + 26, [tx, tz] = railSide(s); railAt(s, P1);
        { const sd = D.H(P1.x - tz * 7.5, P1.z + tx * 7.5) < D.H(P1.x + tz * 7.5, P1.z - tx * 7.5) ? 1 : -1; P1.x += -tz * 7.5 * sd; P1.z += tx * 7.5 * sd }
        P1.y = Math.max(P1.y + 2.2, D.H(P1.x, P1.z) + 1.6);
        railAt(R.T0 - 2, P2); P2.y += 2.6; return 46 - t * 6 } });
      if (R.B0 && R.B1) {
        // find a spot that sees the bridge with no tree or hill in the way
        const m = (R.B0 + R.B1) / 2, [tx, tz] = railSide(m), B = railAt(m, new D.THREE.Vector3()), best = { s: 1e9 }, TR = D.W.trees.filter(t => Math.abs(t.x - B.x) < 130 && Math.abs(t.z - B.z) < 130);
        for (const sd of [1, -1]) for (const dist of [36, 48, 62]) for (const up of [-2, 3, 8]) for (const al of [-24, -12, 0, 12, 24]) {
          const x = B.x - tz * dist * sd + tx * al, z = B.z + tx * dist * sd + tz * al, y = Math.max(D.H(x, z) + 3.6, B.y + up);
          let sc = Math.abs(up - 3) * .3 + dist * .05 + Math.abs(al) * .08;
          for (let k = 1; k < 12; k++) { const f = k / 12, px = x + (B.x - x) * f, pz = z + (B.z - z) * f, py = y + (B.y + 1 - y) * f; if (D.H(px, pz) > py - .5) sc += 30 }
          for (const e of [-8, 0, 8]) { const cx = x + tx * e, cz = z + tz * e;
            for (const tr of TR) { const ax = tr.x - cx, az = tr.z - cz, bx = B.x - cx, bz = B.z - cz, L2 = bx * bx + bz * bz, u = (ax * bx + az * bz) / L2; if (u < -.05 || u > .9) continue; const dx = ax - bx * u, dz = az - bz * u, r2 = dx * dx + dz * dz, L = L2 ** .5, w = Math.max(4.5, u * L * .5); if (r2 < w * w) sc += 60 * (1 - u) } }
          if (sc < best.s) Object.assign(best, { s: sc, x, y, z, sd });
        }
        list.push({ d: 8, cap: "Over the old stone bridge", f(t) {
          railAt(m, P2); P1.set(best.x + tx * (8 - t * 16), best.y, best.z + tz * (8 - t * 16)); P1.y = Math.max(P1.y, D.H(P1.x, P1.z) + 3.2);
          P2.y += 1; return 50 } });
      }
    }
    list.push({ d: 7, cap: "", f(t) {
      const b = D.b, s = Math.sin(b.yaw), k = -Math.cos(b.yaw);
      P1.set(b.x + s * (9 - t * 4) - k * 2.2, 0, b.z + k * (9 - t * 4) + s * 2.2); P1.y = Math.max(b.y + .9, D.H(P1.x, P1.z) + .6);
      P2.set(b.x, b.y + 1.1, b.z); return 44 } });
    list.push({ d: 6.5, logo: 1, f(t) {
      const b = D.b, s = Math.sin(b.yaw), k = -Math.cos(b.yaw);
      P1.set(b.x - s * (14 + t * 30), 0, b.z - k * (14 + t * 30)); P1.y = Math.max(b.y + 7 + t * 34, D.H(P1.x, P1.z) + 9);
      P2.set(b.x + s * 40, b.y + 6, b.z + k * 40); return 56 } });
    return list;
  }
  function music(on) {
    if (on) {
      if (!mus) { mus = new Audio("assets/theme.mp3"); mus.loop = true }
      mus.volume = 0; mus.currentTime = 0;
      mus.play().catch(() => { const k = () => { removeEventListener("pointerdown", k); if (filmOn) mus.play().catch(() => { }) }; addEventListener("pointerdown", k) });
      let v = 0; const up = setInterval(() => { v = Math.min(.6, v + .04); mus.volume = v; if (v >= .6 || !filmOn) clearInterval(up) }, 120);
    } else if (mus) {
      let v = mus.volume; const dn = setInterval(() => { v = Math.max(0, v - .05); mus.volume = v; if (v <= 0) { clearInterval(dn); mus.pause() } }, 90);
    }
  }
  function later(fn, ms) { tm.push(setTimeout(fn, ms)) }
  function film() {
    if (filmOn || !D.ready) return;
    filmOn = 1; B.classList.add("film");
    const F = $("film"), black = F.querySelector(".black"), line = F.querySelector(".line"), cap = F.querySelector(".cap"), big = F.querySelector(".big");
    black.style.opacity = 1; big.classList.remove("on"); cap.classList.remove("on");
    music(true);
    D.ctl.auto = D.ctl.auto || 1; B.classList.add("auto");
    // the office: the film made for the game, or its story as text if the film can't play
    const OFFICE = "https://assets.vidiq.com/compositions/1308f898-7727-47f3-9301-ba968acb54fe/z43w9mj0rxm4bryofhmh4eht.mp4";
    let vid = F.querySelector("video");
    if (!vid) { vid = document.createElement("video"); vid.muted = true; vid.playsInline = true; vid.preload = "auto"; vid.setAttribute("playsinline", ""); vid.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s"; F.insertBefore(vid, F.querySelector(".bar")); }
    let went = 0;
    const toHills = () => { if (!filmOn || went) return; went = 1; vid.style.opacity = 0; setTimeout(() => { try { vid.pause() } catch { } }, 1000); line.classList.remove("on"); startShots(); black.style.opacity = 0 };
    const asText = () => { if (went || vid.dataset.ok) return; vid.dataset.bad = 1; textLines() };
    vid.onplaying = () => { if (vid.dataset.bad) return; vid.dataset.ok = 1; vid.style.opacity = 1; black.style.opacity = 0;
      line.className = "line"; line.textContent = "Monday. 9:47 in the morning."; line.style.top = "78%"; line.classList.add("on"); later(() => line.classList.remove("on"), 3200);
      later(() => { line.textContent = "He looks at it a second too long."; line.classList.add("on") }, 11000); later(() => line.classList.remove("on"), 14500); };
    vid.onended = () => { black.style.opacity = 1; later(toHills, 900) };
    vid.onerror = asText;
    vid.src = OFFICE; vid.currentTime = 0; vid.play().catch(asText);
    later(() => { if (!vid.dataset.ok) asText() }, 6000);
    function textLines() {
    line.style.top = "";
    let at = 600;
    for (const [txt, ms, cls] of lines) {
      later(() => { line.className = "line " + (cls || ""); line.textContent = txt; requestAnimationFrame(() => line.classList.add("on")) }, at);
      later(() => line.classList.remove("on"), at + ms - 700);
      at += ms;
    }
    later(() => { line.textContent = ""; toHills() }, at);
    }
  }
  function startShots() {
    const list = shots(), F = $("film"), cap = F.querySelector(".cap"), big = F.querySelector(".big");
    let k = -1, ts = 0, fov = 50;
    if (D.train) { const s = D.train.userData.st; s.go = 0; D.train.userData.reset() }
    D.camHook = dt => {
      if (!filmOn) return;
      ts += dt;
      if (k < 0 || ts > list[k].d) {
        k++; ts = 0;
        if (k >= list.length) { filmEnd(); return }
        const sh = list[k];
        cap.classList.remove("on");
        if (sh.cap) setTimeout(() => { cap.textContent = sh.cap; cap.classList.add("on") }, 500);
        if (sh.train && D.train) { const s = D.train.userData.st; s.go = 1; s.whistle = 1 }
        if (sh.logo) setTimeout(() => big.classList.add("on"), 900);
        D.cut && D.cut();
      }
      const sh = list[k], t = Math.min(1, ts / sh.d);
      fov = sh.f(t);
      const c = D.cam; c.position.copy(P1); c.up.set(0, 1, 0); c.lookAt(P2); c.fov = c.aspect < 1 ? Math.min(92, fov / Math.max(.62, c.aspect) * .9) : fov; c.updateProjectionMatrix(); c.updateMatrixWorld();
    };
  }
  function filmEnd() {
    if (!filmOn) return;
    filmOn = 0; tm.forEach(clearTimeout); tm = []; D.camHook = null;
    const F = $("film"); F.querySelector(".black").style.opacity = 0; F.querySelector(".big").classList.remove("on"); F.querySelector(".cap").classList.remove("on"); F.querySelector(".line").classList.remove("on");
    music(false); D.st.set("film", 1); { const v = F.querySelector("video"); if (v) { v.pause(); v.style.opacity = 0; delete v.dataset.ok; delete v.dataset.bad } }
    if (D.train) { D.train.userData.st.go = 0; D.train.userData.reset() }
    D.fade ? D.fade(() => { B.classList.remove("film"); D.cut && D.cut() }) : B.classList.remove("film");
    if (!D.st.get("name", "")) setTimeout(() => profile(), 700);
  }


  /* ---------- the high road leads on to a new place ---------- */
  const NEXT = { bengal: ["himachal", "Himachal"], himachal: ["bengal", "North Bengal"] };
  let jOn = 0, warned = 0; const D0 = {};
  function journey() {
    if (jOn || filmOn) return; jOn = 1;
    const [k, name] = NEXT[D.PLACE.k] || NEXT.bengal, F = $("film"), line = F.querySelector(".line"), black = F.querySelector(".black");
    B.classList.add("film"); $("skip").style.display = "none"; black.style.opacity = 0; D.ctl.auto = 1;
    line.className = "line"; line.textContent = "The high road goes on, over the ridge, towards " + name;
    setTimeout(() => line.classList.add("on"), 400);
    let ts = 0; const b0 = { x: D.b.x, z: D.b.z, y: D.b.y, yaw: D.b.yaw };
    D.camHook = dt => {
      ts += dt; const b = D.b, t = Math.min(1, ts / 6), e = t * t * (3 - 2 * t), s = Math.sin(b.yaw), c = -Math.cos(b.yaw);
      P1.set(b.x - s * (8 + e * 60), Math.max(b.y + 3 + e * 140, D.H(b.x, b.z) + 3), b.z - c * (8 + e * 60));
      P2.set(b.x + s * (10 + e * 120), b.y + e * 20, b.z + c * (10 + e * 120));
      const cm = D.cam; cm.position.copy(P1); cm.up.set(0, 1, 0); cm.lookAt(P2); cm.fov = 55; cm.updateProjectionMatrix(); cm.updateMatrixWorld();
    };
    setTimeout(() => { black.style.opacity = 1 }, 5200);
    setTimeout(() => { D.st.set("place", k); D.st.set("arrive", 1); const u = new URL(location.href); u.searchParams.delete("place"); try { sessionStorage.setItem("mm.hop", "1") } catch { } location.replace(u.href) }, 6800);
  }
  function watchRoad() {
    const b = D.b; if (!b || !B.classList.contains("go") || filmOn || jOn) return;
    const P = D.W.roads[1] && D.W.roads[1].P; if (!P) return;
    if (b.r === 1 && !warned) { warned = 1; b.i < 60 && say("This high road leads to " + (NEXT[D.PLACE.k] || NEXT.bengal)[1]) }
    if (b.r !== 1) warned = 0;
    if (b.r === 1 && b.i > P.length - 70 && b.v > .5) journey();
  }
  D0.hopTo = () => { const k = (NEXT[D.PLACE.k] || NEXT.bengal)[0]; try { sessionStorage.setItem("mm.hop", "1") } catch { } $("fade").classList.add("on"); setTimeout(() => { D.st.set("place", k); D.st.set("arrive", 1); const u = new URL(location.href); u.searchParams.delete("place"); location.replace(u.href) }, 700) };
  function arrive() {
    if (!D.st.get("arrive", 0)) return; D.st.set("arrive", 0);
    const n = { bengal: "North Bengal", himachal: "Himachal" }[D.PLACE.k];
    const F = $("film"), line = F.querySelector(".line"), black = F.querySelector(".black");
    B.classList.add("film"); black.style.opacity = 1; line.className = "line"; line.textContent = "Welcome to " + n; line.classList.add("on");
    setTimeout(() => { black.style.opacity = 0; line.classList.remove("on") }, 1600);
    setTimeout(() => { B.classList.remove("film"); $("start").click() }, 3000);
  }

  /* ---------- wave: the rider raises a hand, and the road answers ---------- */
  let wT = -1;
  function wave() {
    if (wT >= 0 || filmOn) return; wT = 0;
    const N = D.mo && D.mo.userData.N; if (!N || !N.wrider) return;
    const tr = D.train && D.train.userData.st, near = tr && tr.near < 60;
    const W = D.W, st = W.m.stall && W.roads[0] && W.roads[0].P[Math.min(W.roads[0].P.length - 1, W.m.stall.i)];
    const atStall = st && Math.hypot(D.b.x - st.x, D.b.z - st.z) < 45;
    const n = D.st.get("waves", 0) + 1; D.st.set("waves", n);
    setTimeout(() => {
      if (near) { tr.whistle = 1; say("The train driver toots back") }
      else if (D.trafficNear && D.trafficNear()) say(["The rider coming down waves back. Ride safe!", "A wave back, and a little horn", "Two riders, one road. Waves both ways"][n % 3]);
      else if (atStall) say("The chai aunty waves back. \"Aaram se jaana!\"");
      else if (D.pill && Math.random() < .5) say("Your pillion waves too");
      else say(n === 1 ? "You waved at the hills. The hills don't mind" : ["Namaste, pahad!", "A wave for the road", "Somebody in a tea garden waves back"][n % 3]);
    }, 700);
  }
  function waveStep(dt) {
    const N = D.mo && D.mo.userData.N; if (!N || !N.wrider || wT < 0) return;
    wT += dt; const up = Math.min(1, wT / .35), down = wT > 2 ? Math.max(0, 1 - (wT - 2) / .4) : 1, a = Math.min(up, down);
    N.wrider.value.set(a * a * (3 - 2 * a), wT * 9);
    if (wT > 2.4) { wT = -1; N.wrider.value.set(0, 0) }
  }
  /* ---------- start ---------- */
  wait().then(() => {
    D.gear = D.st.get("gear", 1); D.gearOn = 1; D.gasA = gasA; D.rpm = rpm; D.say = say; D.hopTo = D0.hopTo;
    D.mm = { shots, P1, P2, view(sh, t) { const f = sh.f(t), c = D.cam; c.position.copy(P1); c.up.set(0, 1, 0); c.lookAt(P2); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() } };
    addUI(); hello(); showGear();
    { let lt = performance.now(); const loop = () => { requestAnimationFrame(loop); const t = performance.now(), dt = Math.min(.1, (t - lt) / 1000); lt = t; waveStep(dt) }; loop() }
    let lastShown = "", kmAcc = 0;
    { const seen = D.st.get("seen", []) || []; if (!seen.includes(D.PLACE.k)) { seen.push(D.PLACE.k); D.st.set("seen", seen) } }
    setInterval(() => {
      const g = D.ctl && D.ctl.auto ? "A" + autoGear(Math.abs(D.b.v)) : D.gear + "";
      if (g !== lastShown) { lastShown = g; showGear() }
      if (lugT > .9) { lugT = 0; say("Too slow for this gear. Shift down ▼") }
      lugT = Math.max(0, lugT - .02); watchRoad();
      if (B.classList.contains("go") && !B.classList.contains("film") && D.b) { kmAcc += Math.abs(D.b.v) * .2 / 1000; if (kmAcc > .05) { D.st.set("km", (D.st.get("km", 0) || 0) + kmAcc); kmAcc = 0 } }
    }, 200);
    // the ride starts in first gear, and greets the rider by name
    $("start").addEventListener("click", () => {
      if (D.gear > 2 || D.gear < 1) { D.gear = 1; showGear() }
      const n = D.st.get("name", "");
      setTimeout(() => say(n ? `Ride safe, ${n}. ▲ ▼ change gear` : "▲ ▼ change gear"), 900);
    });
    const ready = () => B.classList.contains("ready");
    const go = () => { if (D.st.get("arrive", 0)) return arrive(); if (!D.st.get("film", 0)) film(); else if (!D.st.get("name", "")) profile() };
    const tick = () => ready() ? go() : setTimeout(tick, 200); tick();
  });
})();
