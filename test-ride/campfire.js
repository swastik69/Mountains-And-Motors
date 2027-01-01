/* Mountains & Motors: at the end of the forest road, friends wait round a campfire. */
(() => {
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready && window.D.S && window.D.mo && window.D.U ? r(window.D) : setTimeout(t, 150); t() });
  wait().then(D => {
    const T = D.THREE, W = D.W, U = D.U, q = D.q, P = W.roads[0].P, L = P.length - 1, H = D.H;
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

    /* pick a flat clearing beside the last stretch of road, away from trees and rocks */
    let best = { s: 1e9 };
    const E = P[L - 80], TR = W.trees.filter(t => Math.abs(t.x - E.x) < 160 && Math.abs(t.z - E.z) < 160), RK = W.rocks.filter(t => Math.abs(t.x - E.x) < 160 && Math.abs(t.z - E.z) < 160), RP = [];
    for (const R of W.roads) for (let j = 0; j < R.P.length; j += 2) if (Math.abs(R.P[j].x - E.x) < 170 && Math.abs(R.P[j].z - E.z) < 170) RP.push(R.P[j]);
    for (let i = L - 34; i > L - 130; i -= 3) {
      const p = P[i], n = P[i + 2], dx = n.x - p.x, dz = n.z - p.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      for (const sd of [1, -1]) for (const off of [12, 14, 16, 18]) {
        const x = p.x + nx * off * sd, z = p.z + nz * off * sd, y = H(x, z);
        let hmin = 1e9, hmax = -1e9;
        for (let a = 0; a < 8; a++) { const h = H(x + Math.cos(a * .785) * 5.5, z + Math.sin(a * .785) * 5.5); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h) }
        let s = (hmax - hmin) * 6 + Math.abs(y - p.y) * .8 + off * .05;
        const ba = Math.atan2(p.z - z, p.x - x);
        for (const da of [-.7, 0, .7]) { const cx = x + Math.cos(ba + da) * 6, cz = z + Math.sin(ba + da) * 6; for (const t of TR) { const d = Math.hypot(t.x - cx, t.z - cz); if (d < 3.5) s += (3.5 - d) * 5 } if (H(cx, cz) > y + 2.5) s += 20 }
        for (const t of TR) { const d = Math.hypot(t.x - x, t.z - z); if (d < 8.5) s += (8.5 - d) * 4 }
        for (const r of RK) { const d = Math.hypot(r.x - x, r.z - z), lim = 7 + (r.s || 1) * 2.5; if (d < lim) s += (lim - d) * 4 }
        for (const p2 of RP) { const d = Math.hypot(p2.x - x, p2.z - z); if (d < 7.5) s += (7.5 - d) * 6 }
        if (s < best.s) best = { s, x, y, z, rx: p.x, rz: p.z, i };
      }
    }
    const C = V(best.x, best.y, best.z), BA = Math.atan2(best.rz - best.z, best.rx - best.x), G = new T.Group(); G.position.copy(C); D.S.add(G);
    const gy = (x, z) => H(C.x + x, C.z + z) - C.y;
    const std = (c, r = .9) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });

    /* stones, logs and tents */
    const stoneM = std(0x77736c, .95), logM = std(0x4a3222, .95), ashM = std(0x1d1a17, 1);
    const sg = new T.DodecahedronGeometry(.22, 0);
    for (let a = 0; a < 11; a++) { const t = a / 11 * 6.283, m = new T.Mesh(sg, stoneM), x = Math.cos(t) * .82, z = Math.sin(t) * .82; m.position.set(x, gy(x, z) + .06, z); m.scale.set(1 + (a % 3) * .2, .7, 1); m.rotation.set(a, a * 2, 0); G.add(m) }
    const ash = new T.Mesh(new T.CircleGeometry(.75, 18), ashM); ash.rotation.x = -Math.PI / 2; ash.position.y = gy(0, 0) + .03; G.add(ash);
    const lg = new T.CylinderGeometry(.07, .09, 1.15, 7);
    for (let a = 0; a < 5; a++) { const m = new T.Mesh(lg, logM), t = a / 5 * 6.283; m.position.set(Math.cos(t) * .22, gy(0, 0) + .38, Math.sin(t) * .22); m.rotation.set(Math.sin(t) * .55, 0, -Math.cos(t) * .55); G.add(m) }
    const seat = new T.CylinderGeometry(.19, .21, 2.1, 9);
    const seats = [];
    for (const t of [BA + 2.3, BA - 2.3, BA + Math.PI, BA]) {
      const m = new T.Mesh(seat, logM), x = Math.cos(t) * 2.5, z = Math.sin(t) * 2.5, ux = -Math.sin(t) * .95, uz = Math.cos(t) * .95;
      const a = V(x - ux, gy(x - ux, z - uz) + .17, z - uz), b = V(x + ux, gy(x + ux, z + uz) + .17, z + uz);
      m.position.copy(a).add(b).multiplyScalar(.5); m.position.y = Math.min(a.y, b.y) + Math.abs(a.y - b.y) * .5;
      m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); m.scale.y = a.distanceTo(b) / 2.1; G.add(m); seats.push(t) }
    const tentG = new T.ConeGeometry(1.5, 1.9, 4, 1, false, Math.PI / 4);
    [[BA + Math.PI + .8, 0xc8662a], [BA + Math.PI - .8, 0x2f6f73]].forEach(([t, c], k) => { const m = new T.Mesh(tentG, std(c, .8)), r = 7 + k * .4, x = Math.cos(t) * r, z = Math.sin(t) * r; m.position.set(x, Math.min(gy(x, z), gy(x + 1, z), gy(x - 1, z), gy(x, z + 1), gy(x, z - 1)) + .9, z); m.rotation.y = -t; m.scale.set(1.25, 1, 1); G.add(m) });
    G.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } });

    /* friends on their bikes, parked round the fire */
    const friends = [];
    [[BA + 1.75, 5.2], [BA + Math.PI, 5.4], [BA - 1.75, 5.2]].forEach(([t, r]) => {
      const f = D.mo.clone(true), x = Math.cos(t) * r, z = Math.sin(t) * r;
      f.position.set(C.x + x, C.y + gy(x, z) + .02, C.z + z);
      const dx = -x, dz = -z, tang = Math.atan2(dx, -dz) + 1.15;   // nose past the fire, rider turned towards it
      f.rotation.set(0, Math.PI / 2 - tang, 0, "YZX"); f.visible = true; D.S.add(f); friends.push(f);
    });

    /* the fire: flames, glow, sparks, smoke */
    const fu = { time: U.time, tZ: U.tZ, k: { value: 1 } };
    const flameM = new T.ShaderMaterial({
      uniforms: fu, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform sampler2D tZ;uniform float time,k;varying vec2 vU;void main(){vec2 p=vU;float n=texture2D(tZ,vec2(p.x*.7,p.y*.55-time*.9)).x*.6+texture2D(tZ,vec2(p.x*1.6+.3,p.y*1.2-time*1.7)).y*.4;float w=1.-abs(p.x-.5)*2.;float sh=w*(1.-p.y)*1.25-p.y*.35+n*.55-.38;float a=smoothstep(.0,.25,sh);vec3 c=mix(vec3(1.,.28,.04),vec3(1.,.82,.36),smoothstep(.25,.8,sh));c=mix(c,vec3(1.,.95,.8),smoothstep(.7,1.,sh));gl_FragColor=vec4(c*a*k*1.6,a);}"
    });
    const fl = new T.PlaneGeometry(1.25, 1.9).translate(0, .95, 0);
    for (let a = 0; a < 3; a++) { const m = new T.Mesh(fl, flameM); m.position.y = gy(0, 0) + .08; m.rotation.y = a * 1.047; m.renderOrder = 11; G.add(m) }
    const gc = document.createElement("canvas"); gc.width = gc.height = 128; { const x = gc.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128) }
    const gt = new T.CanvasTexture(gc); gt.colorSpace = T.NoColorSpace;
    const poolM = new T.MeshBasicMaterial({ map: gt, color: 0xff9a58, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .4, polygonOffset: true, polygonOffsetFactor: -4 });
    const pool = new T.Mesh(new T.PlaneGeometry(13, 13, 12, 12), poolM); pool.rotation.x = -Math.PI / 2;
    { const pa = pool.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); pa.setZ(i, gy(x, -y) + .06) } pa.needsUpdate = true }
    pool.renderOrder = 8; G.add(pool);
    const haloM = new T.SpriteMaterial({ map: gt, color: 0xffa050, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 });
    const halo = new T.Sprite(haloM); halo.scale.setScalar(3.2); halo.position.y = gy(0, 0) + 1; G.add(halo);
    const mkPts = (n, vs, fs, blend) => {
      const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("a1", new T.BufferAttribute(a, 4));
      const m = new T.ShaderMaterial({ uniforms: { time: U.time, base: { value: V(C.x, C.y + gy(0, 0), C.z) }, px: { value: innerHeight / 900 } }, transparent: true, depthWrite: false, blending: blend, vertexShader: vs, fragmentShader: fs });
      const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 12; D.S.add(p); return p;
    };
    const sparks = mkPts([30, 60, 90][q] || 60,
      "attribute vec4 a1;uniform float time;uniform vec3 base;uniform float px;varying float vA;void main(){float T=2.2+a1.w*1.6,t=mod(time*.8+a1.x*T,T)/T;vec3 p=base+vec3((a1.y-.5)*.7+sin(time*3.+a1.z*20.)*.25*t,.4+t*(4.+a1.z*3.),(a1.z-.5)*.7+cos(time*2.6+a1.y*20.)*.25*t);vA=(1.-t)*smoothstep(0.,.08,t);vec4 c=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=px*min(40./length(c.xyz),8.);}",
      "varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.,.62,.22)*vA*(1.-d*2.)*2.,1.);}", T.AdditiveBlending);
    const smoke = mkPts([16, 28, 40][q] || 28,
      "attribute vec4 a1;uniform float time;uniform vec3 base;uniform float px;varying float vA;void main(){float T=6.+a1.w*3.,t=mod(time*.6+a1.x*T,T)/T;vec3 p=base+vec3((a1.y-.5)*.5+t*1.6,1.6+t*7.,(a1.z-.5)*.5+t*.8);vA=sin(t*3.14159)*.22;vec4 c=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=px*(260.+t*520.)/length(c.xyz);}",
      "varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(.62,.60,.58),vA*smoothstep(.5,.1,d));}", T.NormalBlending);

    /* the arrival: the camera settles by the fire, the sky goes to dusk, a place to rest */
    const css = document.createElement("style");
    css.textContent = "#camp{position:fixed;inset:0;z-index:60;pointer-events:none;display:none;font-family:inherit}#camp.on{display:block}#camp .t{position:absolute;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(88vw,640px);text-align:center;color:#fff6e8;font-size:clamp(17px,2.4vw,24px);line-height:1.4;text-shadow:0 2px 14px rgba(0,0,0,.75);opacity:0;transition:opacity 1.2s}#camp .t.on{opacity:1}#camp .b{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;width:max-content;gap:12px;opacity:0;transition:opacity .8s}#camp .b.on{opacity:1;pointer-events:auto}#camp button{white-space:nowrap;font:inherit;font-size:16px;padding:12px 22px;border-radius:24px;border:1px solid rgba(255,230,190,.5);background:rgba(30,18,10,.55);color:#fff3df;backdrop-filter:blur(6px)}#camp button.main{background:rgba(214,128,52,.88);border-color:transparent}";
    document.head.append(css);
    const box = document.createElement("div"); box.id = "camp";
    box.innerHTML = '<div class="t"></div><div class="b"><button class="stay">Stay by the fire</button><button class="again">Ride this road again</button><button class="main onward"></button></div>';
    document.body.append(box);
    const tx = box.querySelector(".t"), bt = box.querySelector(".b");
    let on = 0, ts = 0, h0 = null, run0 = 1, stay = 0, mus = null, tms = [];
    const say = (s, d) => tms.push(setTimeout(() => { tx.classList.remove("on"); tms.push(setTimeout(() => { tx.textContent = s; tx.classList.add("on") }, 700)) }, d));
    function arrive() {
      if (on) return; on = 1; ts = 0; stay = 0; D.busyEnd = 1;
      const B = document.body; B.classList.add("film"); const sk = document.getElementById("skip"); if (sk) sk.style.display = "none";
      if (D.ctl) { D.ctl.auto = 0; D.ctl.gas = 0; D.ctl.brake = 1 }
      if (D.day) { h0 = D.day.h; run0 = D.day.run; if (h0 > 7 && h0 < 17.6) D.day.h = 17.9; D.day.run = 0 }
      const n = (D.st.get("camps", 0) || 0) + 1; D.st.set("camps", n);
      const name = D.st.get("name", "");
      tx.textContent = ""; box.classList.add("on");
      say((name ? `You made it, ${name}. ` : "You made it. ") + (D.PLACE.k === "bengal" ? "The camp at the end of the forest road." : "The camp above the snow line."), 300);
      say("Friends, a fire, and the night coming down over the hills.", 5200);
      say(n > 1 ? `Campfire number ${n}. The road is always better the next time.` : "Your first campfire in the hills.", 10200);
      tms.push(setTimeout(() => bt.classList.add("on"), 11500));
      try { mus = new Audio("assets/theme.mp3"); mus.loop = true; mus.volume = 0; mus.play().then(() => { let v = 0; const up = setInterval(() => { v = Math.min(.45, v + .03); if (mus) mus.volume = v; if (v >= .45 || !on) clearInterval(up) }, 150) }).catch(() => { }) } catch (e) { }
      D.cut && D.cut();
      D.camHook = dt => {
        ts += dt; const a = BA + Math.sin(ts * .07 - .6) * .7, r = 8.2 - Math.min(1.4, ts * .09), cam = D.cam;
        const x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r;
        cam.position.set(x, Math.max(H(x, z) + 1.45, C.y + 1.5 + Math.sin(ts * .2) * .2), z);
        cam.up.set(0, 1, 0); cam.lookAt(C.x - Math.cos(BA) * 1.5, C.y + gy(0, 0) + 1.1, C.z - Math.sin(BA) * 1.5); cam.fov = cam.aspect < 1 ? 66 : 52; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      };
    }
    function leave() {
      if (!on) return; on = 0; tms.forEach(clearTimeout); tms = [];
      box.classList.remove("on"); tx.classList.remove("on"); bt.classList.remove("on");
      if (mus) { const m = mus; mus = null; let v = m.volume; const dn = setInterval(() => { v = Math.max(0, v - .04); m.volume = v; if (v <= 0) { clearInterval(dn); m.pause() } }, 90) }
      const done = () => { D.camHook = null; document.body.classList.remove("film"); const sk = document.getElementById("skip"); if (sk) sk.style.display = ""; if (D.day && h0 !== null) { D.day.h = h0; D.day.run = run0 } if (D.ctl) { D.ctl.brake = 0; D.ctl.auto = 1 } D.cut && D.cut(); setTimeout(() => D.busyEnd = 0, 2500) };
      if (D.again) { D.again(); setTimeout(done, 500) } else done();
    }
    bt.querySelector(".again").addEventListener("click", leave);
    { const o = bt.querySelector(".onward"); o.textContent = "Ride on to " + (D.PLACE.k === "bengal" ? "Himachal" : "North Bengal"); o.addEventListener("click", () => { if (D.hopTo) D.hopTo() }) }
    bt.querySelector(".stay").addEventListener("click", () => { stay = 1; bt.classList.remove("on"); say("The fire crackles. Somebody starts a song.", 0); tms.push(setTimeout(() => bt.classList.add("on"), 9000)) });
    D.end = arrive;

    /* flicker, and the fire's light grows as the day fades */
    let last = performance.now();
    (function step() {
      requestAnimationFrame(step);
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      const c = D.cam.position, d = Math.hypot(c.x - C.x, c.z - C.z), vis = d < 420;
      G.visible = vis; sparks.visible = smoke.visible = vis && d < 160; friends.forEach(f => f.visible = d < 260);
      if (!vis) return;
      const night = U.night ? U.night.value : 0, t = now / 1000, fk = .82 + Math.sin(t * 13.1) * .07 + Math.sin(t * 7.3 + 1) * .08 + Math.sin(t * 23.7) * .04;
      const k = (.35 + .65 * Math.max(night, sst(.25, -.05, U.sunD.value.y))) * fk;
      poolM.opacity = .42 * k; haloM.opacity = .5 * k; fu.k.value = .8 + .3 * fk;
    })();
    D.camp = { C, arrive, leave, friends, best };
  });
})();
