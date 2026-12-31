/* Mountains & Motors: ride with friends. One room code, up to ten riders on the same road. */
(() => {
  const SERVER = window.MM_SERVER || "wss://mountains-and-motors-rooms.swastik69.workers.dev";
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready && window.D.S && window.D.mo && window.D.b && document.getElementById("title") ? r(window.D) : setTimeout(t, 150); t() });
  wait().then(D => {
    const T = D.THREE, B = document.body, $ = id => document.getElementById(id);
    const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, "0")).join("");
    const say = s => D.say ? D.say(s) : 0;

    /* ---------- the panel on the title screen ---------- */
    const css = document.createElement("style");
    css.textContent = `#roomB{margin-top:10px}#room{display:none;margin-top:12px;padding:14px 16px;border-radius:16px;background:rgba(10,14,20,.55);backdrop-filter:blur(8px);max-width:420px;text-align:left}#room.on{display:block}#room p{margin:.2em 0 .6em;font-size:14px;opacity:.9;line-height:1.45}#room .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#room input{font:inherit;font-size:18px;width:7.2em;padding:9px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.35);color:#fff;letter-spacing:.12em}#room button{font:inherit;font-size:15px;padding:9px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff}#room .code{font-size:28px;font-weight:700;letter-spacing:.18em}#room .who{font-size:14px;opacity:.9}#roomChip{position:fixed;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:30;font-size:13px;padding:6px 12px;border-radius:14px;background:rgba(10,14,20,.5);color:#fff;display:none;pointer-events:none}.go #roomChip.on{display:block}.film #roomChip{display:none!important}`;
    document.head.append(css);
    const title = $("title"), start = $("start");
    const rb = document.createElement("button"); rb.id = "roomB"; rb.className = "big"; rb.textContent = "Ride with friends"; rb.style.cssText = "font-size:16px;padding:10px 20px;opacity:.95";
    start.after(rb);
    const box = document.createElement("div"); box.id = "room"; rb.after(box);
    const chip = document.createElement("div"); chip.id = "roomChip"; document.body.append(chip);
    rb.addEventListener("click", () => { box.classList.toggle("on"); draw() });

    let ws = null, code = null, myId = null, key = null, peers = new Map(), state = "off", err = "", mine = {}, ka = 0, retry = 0, tries = 0, leaving = 0;
    const NAME = () => D.st.get("name", "") || "Rider";

    function draw() {
      if (state === "off") {
        box.innerHTML = `<p>Ride the same road with up to nine friends. Start a room and share its code, or type a friend's code.</p>
          <div class="row"><button id="rNew">Start a room</button><input id="rCode" inputmode="numeric" maxlength="5" placeholder="Code" aria-label="Room code"><button id="rJoin">Join</button></div>${err ? `<p style="color:#ffc9a0;margin-top:.6em">${err}</p>` : ""}`;
        $("rNew").onclick = () => join(String(10000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000)), 1);
        $("rJoin").onclick = () => { const c = ($("rCode").value || "").replace(/\D/g, ""); if (c.length === 5) join(c, 0); else { err = "A room code has five digits."; draw() } };
      } else {
        const list = [NAME() + " (you)"].concat([...peers.values()].map(p => (p.s.n || "Rider") + (p.s.k && p.s.k !== D.PLACE.k ? ` (in ${p.s.k === "himachal" ? "Himachal" : "North Bengal"})` : "")));
        box.innerHTML = `<p>${state === "joining" ? "Opening the room…" : "Your room. Friends join with this code:"}</p><div class="code">${code}</div>
          <p class="who">${list.join(" · ")}</p><div class="row"><button id="rShare">Share link</button><button id="rLeave">Leave room</button></div>`;
        $("rLeave").onclick = () => leave();
        $("rShare").onclick = async () => {
          const u = location.origin + location.pathname + "?ride=" + code;
          try { if (navigator.share) await navigator.share({ title: "Mountains & Motors", text: "Ride with me in Mountains & Motors. Room " + code, url: u }); else { await navigator.clipboard.writeText(u); $("rShare").textContent = "Link copied" } } catch (_) { }
        };
      }
      const n = peers.size + 1;
      chip.textContent = code ? `Room ${code} · ${n} rider${n > 1 ? "s" : ""}` : ""; chip.classList.toggle("on", !!code);
    }

    /* ---------- the line to the room server ---------- */
    function join(c, fresh) {
      leave(1); code = c; state = "joining"; err = "";
      const saved = (() => { try { return JSON.parse(sessionStorage.getItem("mm.room") || "null") } catch (_) { return null } })();
      if (saved && saved.code === c) { myId = saved.id; key = saved.key } else { myId = hex(4); key = hex(16) }
      try { sessionStorage.setItem("mm.room", JSON.stringify({ code: c, id: myId, key })) } catch (_) { }
      mine = { n: NAME(), k: D.PLACE.k }; tries = 0; open(fresh); draw();
    }
    function open(fresh) {
      clearTimeout(retry); leaving = 0;
      let me;
      try { me = ws = new WebSocket(`${SERVER}/room/${code}?id=${myId}&key=${key}` + (fresh ? "&new=1" : "")) } catch (_) { fail("Couldn't reach the ride server."); return }
      const t0 = setTimeout(() => { if (ws === me && me.readyState !== 1) { try { me.close() } catch (_) { } } }, 9000);
      me.onmessage = e => {
        if (ws !== me || e.data === "o") return; let d; try { d = JSON.parse(e.data) } catch (_) { return }
        if (d.t === "hi") {
          clearTimeout(t0); myId = d.id || myId; state = "on"; tries = 0; peers.clear();
          for (const [k, s] of d.peers || []) if (k !== myId) peers.set(k, { s: s || {}, at: performance.now() });
          me.send(JSON.stringify(mine)); draw();
          if (peers.size) say(`You're in room ${code} with ${[...peers.values()].map(p => p.s.n || "a friend").join(", ")}`); else say(fresh ? `Room ${code} is open. Share the code with friends` : `Nobody is in room ${code} yet. Check the code with your friend`);
        } else if (d.t === "p" && d.id !== myId) {
          const o = peers.get(d.id), s = Object.assign({}, o ? o.s : {}, d.s); for (const k in s) if (s[k] === null) delete s[k];
          if (!o && s.n) say(`${s.n} joined the ride`);
          peers.set(d.id, Object.assign(o || {}, { s, at: performance.now() })); if (!o || d.s.n || d.s.k) draw();
        } else if (d.t === "bye") {
          const o = peers.get(d.id); if (o) { if (o.s.n) say(`${o.s.n} left the ride`); drop(d.id); draw() }
        }
      };
      me.onclose = e => {
        clearTimeout(t0); if (ws !== me || leaving) return; ws = null;
        if (e.code === 4001) return fail("That room is full. Ten riders is the most.");
        if (e.code === 4002) return fail("Someone else is using your seat in that room.");
        if (state === "joining" && tries > 1) return fail(fresh ? "Couldn't open a room right now. Please try again in a minute." : "No room with that code. Check the five digits with your friend.");
        tries++; retry = setTimeout(() => open(state === "joining" && fresh), Math.min(4000, 400 * 1.8 ** tries));
      };
      me.onerror = () => { };
    }
    function fail(m) { err = m; const c = code; leave(1); draw(); box.classList.add("on"); say(m); return c }
    function leave(quiet) {
      leaving = 1; clearTimeout(retry);
      if (ws) { try { if (ws.readyState === 1) ws.send('{"bye":1}'); ws.close(1000) } catch (_) { } ws = null }
      for (const id of [...peers.keys()]) drop(id);
      peers.clear(); state = "off"; code = null;
      if (!quiet) { try { sessionStorage.removeItem("mm.room") } catch (_) { } err = "" }
      draw();
    }
    const send = p => { Object.assign(mine, p); if (ws && ws.readyState === 1) ws.send(JSON.stringify(p)) };
    clearInterval(ka); ka = setInterval(() => { if (ws && ws.readyState === 1) ws.send("i") }, 9000);
    addEventListener("pagehide", () => { if (ws && ws.readyState === 1) try { ws.send('{"bye":1}') } catch (_) { } });

    /* ---------- friends on the road ---------- */
    const tagTex = name => {
      const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = "600 40px system-ui,sans-serif";
      const w = Math.ceil(g.measureText(name).width) + 48; c.width = w; c.height = 64; g.font = "600 40px system-ui,sans-serif";
      g.fillStyle = "rgba(15,20,28,.72)"; g.beginPath(); g.roundRect(2, 4, w - 4, 56, 28); g.fill(); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(name, 24, 34);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return { t, a: w / 64 };
    };
    function body(p) {
      if (p.m) return p;
      p.m = D.mo.clone(true); D.S.add(p.m); p.cur = null;
      const tt = tagTex(p.s.n || "Rider"); p.tagName = p.s.n;
      p.tag = new T.Sprite(new T.SpriteMaterial({ map: tt.t, transparent: true, depthWrite: false, depthTest: false })); p.tag.renderOrder = 20; p.tag.userData.a = tt.a; D.S.add(p.tag);
      return p;
    }
    function drop(id) { const p = peers.get(id); if (p) { if (p.m) D.S.remove(p.m); if (p.tag) { D.S.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose() } } peers.delete(id) }

    let sendT = 0, last = performance.now(), waveSeen = {};
    (function step() {
      requestAnimationFrame(step);
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      if (state !== "on") return;
      const riding = B.classList.contains("go") && !B.classList.contains("film"), b = D.b;
      sendT -= dt;
      if (sendT < 0 && riding) {
        sendT = .16;
        const N = D.mo.userData.N, wv = N && N.wrider && N.wrider.value.x > .5 ? 1 : 0;
        const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
        const st = { x: r1(b.x), y: r2(b.y), z: r1(b.z), w: r2(b.yaw), l: r2(b.lean || 0), v: r1(b.v), wv, p: D.pill ? 1 : 0, k: D.PLACE.k };
        const ch = {}; let any = 0; for (const k in st) if (mine[k] !== st[k]) { ch[k] = st[k]; any = 1 }
        if (any) send(ch);
      }
      const cam = D.cam.position;
      for (const [id, p] of peers) {
        const s = p.s, here = s.k === D.PLACE.k && s.x !== undefined && riding;
        if (!here) { if (p.m) { p.m.visible = false; p.tag.visible = false } continue }
        body(p);
        if (p.tagName !== s.n && s.n) { const tt = tagTex(s.n); p.tag.material.map.dispose(); p.tag.material.map = tt.t; p.tag.userData.a = tt.a; p.tagName = s.n }
        // glide towards the last place we heard, and run on at their speed between messages
        const age = Math.min(.5, (now - p.at) / 1000), tx = s.x + Math.sin(s.w) * s.v * age, tz = s.z - Math.cos(s.w) * s.v * age;
        if (!p.cur || Math.hypot(p.cur.x - tx, p.cur.z - tz) > 40) p.cur = { x: tx, y: s.y, z: tz, w: s.w, l: s.l };
        const k = Math.min(1, dt * 8), c = p.cur;
        c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; c.y += (s.y - c.y) * k; c.l += ((s.l || 0) - c.l) * k;
        c.w += Math.atan2(Math.sin(s.w - c.w), Math.cos(s.w - c.w)) * k;
        p.m.position.set(c.x, c.y, c.z); p.m.rotation.set(c.l, Math.PI / 2 - c.w, 0, "YZX");
        const d = Math.hypot(c.x - cam.x, c.z - cam.z); p.m.visible = d < 400;
        p.tag.visible = d < 260 && d > 2.5; p.tag.position.set(c.x, c.y + 2.35, c.z); const sc = .32 + d * .012; p.tag.scale.set(sc * p.tag.userData.a, sc, 1);
        if (s.wv && !waveSeen[id] && Math.hypot(c.x - b.x, c.z - b.z) < 90) { waveSeen[id] = 1; say(`${s.n || "Your friend"} waves at you. Wave back! (F)`) }
        if (!s.wv) waveSeen[id] = 0;
      }
    })();

    /* a shared link opens the room straight away */
    const q = /[?&]ride=(\d{5})/.exec(location.search);
    draw();
    if (q) { box.classList.add("on"); join(q[1], 0) }
    D.rooms = { join, leave, peers, get state() { return state }, get code() { return code } };
  });
})();
