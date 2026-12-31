/* Mountains & Motors: other riders coming down the hill. They keep to their side, give way,
   honk if you crowd them, and wave back when you wave. */
(() => {
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready && window.D.S && window.D.mo && window.D.b ? r(window.D) : setTimeout(t, 150); t() });
  wait().then(D => {
    const T = D.THREE, W = D.W, H = D.H, q = D.q, B = document.body;
    const P = W.roads[0].P, NP = P.length;
    const MAX = [1, 2, 3][q] || 2;
    const lines = ["Arre bhai, dekh ke chala!", "Oye! Apni side mein chal!", "Kya kar raha hai, yaar? Pahad hai, race track nahi!", "Bhai sahab, thoda left!", "Horn toh sun lo, boss!"];
    const pool = [];
    for (let k = 0; k < MAX; k++) { const m = D.mo.clone(true); m.visible = false; D.S.add(m); pool.push({ m, on: 0, s: 0, v: 0, off: 1.9, hint: 0, honk: 0 }) }
    const at = (s, o) => {
      const i = Math.max(0, Math.min(NP - 2, s | 0)), f = s - i, a = P[i], b = P[i + 1];
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
      o.x = a.x + dx * f; o.z = a.z + dz * f; o.y = a.y + (b.y - a.y) * f; o.fx = dx / l; o.fz = dz / l; o.step = l; return o;
    };
    const tmp = {}, tb = {};
    function honk() {
      const g = D.vol; if (!g || g.context.state !== "running" || g.gain.value <= 0) return;
      const ac = g.context, t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), e = ac.createGain();
      o.type = o2.type = "square"; o.frequency.value = 420; o2.frequency.value = 530; e.gain.value = 0;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.05, t + .02); e.gain.setValueAtTime(.05, t + .32); e.gain.linearRampToValueAtTime(0, t + .4);
      o.connect(e); o2.connect(e); e.connect(g); o.start(t); o2.start(t); o.stop(t + .45); o2.stop(t + .45);
    }
    let gap = 4, lastLine = 0;
    D.trafficNear = () => pool.some(c => c.on && c.dist < 60);
    let last = performance.now();
    (function step() {
      requestAnimationFrame(step);
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      const b = D.b, quiet = B.classList.contains("film") || !B.classList.contains("go") || b.r !== 0 || D.busyEnd;
      if (quiet) { for (const c of pool) if (c.on && (B.classList.contains("film") || b.r !== 0)) { c.on = 0; c.m.visible = false } return }
      gap -= dt;
      if (gap < 0) {
        gap = 9 + Math.random() * 16;
        const c = pool.find(c => !c.on), s0 = (b.i || 0) + 320 + Math.random() * 160;
        if (c && s0 < NP - 40) { c.on = 1; c.s = s0; c.v = 8.5 + Math.random() * 3.5; c.off = 1.9; c.hint = 0; c.honk = 0; c.m.visible = true }
      }
      at(b.i || 0, tb);
      const pl = (b.x - tb.x) * -tb.fz + (b.z - tb.z) * tb.fx;     // player's place across the road (+ is right)
      for (const c of pool) {
        if (!c.on) continue;
        at(c.s, tmp);
        c.s -= c.v * dt / Math.max(.2, tmp.step);
        if (c.s < Math.max(2, (b.i || 0) - 90)) { c.on = 0; c.m.visible = false; continue }
        at(c.s, tmp);
        const dx = tmp.x - b.x, dz = tmp.z - b.z, d = Math.hypot(dx, dz); c.dist = d;
        // keep to their own side, and edge away if the player drifts across
        let want = 1.9;
        if (d < 45 && pl > .4) want = Math.min(2.7, Math.max(1.9, pl + 2.1));
        c.off += (want - c.off) * Math.min(1, dt * 1.6);
        const x = tmp.x - tmp.fz * c.off, z = tmp.z + tmp.fx * c.off, yaw = Math.atan2(-tmp.fx, tmp.fz);
        c.m.position.set(x, tmp.y, z);
        const pitch = (P[Math.max(0, (c.s | 0) - 3)].y - P[Math.min(NP - 1, (c.s | 0) + 3)].y) / (6 * Math.max(.2, tmp.step));
        c.m.rotation.set((want - c.off) * .1, Math.PI / 2 - yaw, Math.atan(pitch), "YZX");
        c.m.visible = d < 260;
        if (!c.hint && d < 70 && (D.st.get("whint", 0) || 0) < 3 && D.say) { c.hint = 1; D.st.set("whint", (D.st.get("whint", 0) || 0) + 1); D.say("A rider coming down. Wave! (Wave button or F)") }
        const across = Math.abs(pl - c.off);
        if (!c.honk && d < 14 && across < 1.6) {
          c.honk = 1; honk(); c.v = Math.max(4, c.v * .6);
          if (D.say && now - lastLine > 6000) { lastLine = now; D.say(lines[Math.random() * lines.length | 0]) }
        }
      }
    })();
    D.traffic = pool;
  });
})();
