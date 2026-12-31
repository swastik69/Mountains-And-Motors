/* Mountains & Motors: lamps that light at night, their reflections on a wet road, and steam and spray that drift */
(() => {
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready && window.D.S ? r(window.D) : setTimeout(t, 150); t() });
  wait().then(D => {
    const T = D.THREE, S = D.S, W = D.W, U = D.U, q = D.q;
    const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
    const glowTex = (() => {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.18, "rgba(255,255,255,.55)"); g.addColorStop(.45, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t
    })();
    const streakTex = (() => {
      const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d");
      for (let j = 0; j < 256; j++) { const v = j / 255, a = Math.pow(1 - v, 1.6) * Math.min(1, v * 12); const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, j, 64, 1) }
      const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t
    })();
    const add = (c, o = {}) => new T.MeshBasicMaterial({ map: o.map || glowTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false, ...o.m });
    const G = new T.Group(); G.renderOrder = 7; S.add(G);
    const lamps = [];
    /* ---------- street lamps: the bulb glows, a pool of light lies under it, and a wet road mirrors it ---------- */
    const roadAt = (x, z) => { let b = 1e18, p = null; for (const R of W.roads) for (let i = 0; i < R.P.length; i += 2) { const a = R.P[i], d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < b) { b = d; p = a } } return p };
    for (const e of (W.m.town || []).filter(e => e.k === "pole")) {
      const r = roadAt(e.x, e.z); let ux = r ? r.x - e.x : e.dx, uz = r ? r.z - e.z : e.dz; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      const hx = e.x + ux * 1.75, hz = e.z + uz * 1.75, gy = D.H(e.x, e.z), hy = gy + 7.05;
      const warm = new T.Color(1.0, .72, .4);
      const bulb = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: warm.clone().multiplyScalar(3.2), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      bulb.position.set(hx, hy - .1, hz); bulb.scale.setScalar(1.1); G.add(bulb);
      const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: warm.clone().multiplyScalar(.22), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      halo.position.copy(bulb.position); halo.scale.setScalar(5.5); G.add(halo);
      const px = hx, pz = hz, py = D.H(px, pz);
      const pool = new T.Mesh(new T.CircleGeometry(6.5, 28), add(warm.clone().multiplyScalar(.55), { m: { polygonOffset: true, polygonOffsetFactor: -4 } }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(px, py + .06, pz); G.add(pool);
      const st = new T.Mesh(new T.PlaneGeometry(1, 1), add(warm.clone().multiplyScalar(1.1), { map: streakTex, m: { polygonOffset: true, polygonOffsetFactor: -6 } }));
      G.add(st);
      lamps.push({ bulb, halo, pool, st, x: hx, y: hy, z: hz, gy: py });
    }
    /* ---------- steam and spray ---------- */
    const N = q > 1 ? 1 : q > 0 ? .7 : .45;
    const puffs = [];
    const pmat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: { value: 0 }, light: { value: new T.Color(1, 1, 1) }, px: { value: 1 } },
      vertexShader: `attribute vec4 a;attribute vec4 b;uniform float time,px;varying float vA;varying float vR;
void main(){float t=fract((time+a.w)/b.w);vec3 p=position+vec3(b.x*t*(1.+t),b.y*t,b.z*t*(1.+t))+vec3(sin(time*.7+a.w*9.)*.3,0.,cos(time*.6+a.w*7.)*.3)*t;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float s=a.x*(.35+t*1.4);gl_PointSize=clamp(s*px/-mv.z,1.,180.);
vA=a.y*smoothstep(0.,.12,t)*(1.-t)*smoothstep(.5,3.,-mv.z);vR=a.z;}`,
      fragmentShader: `uniform vec3 light;varying float vA;varying float vR;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float n=.75+.25*sin(atan(d.y,d.x)*5.+vR*20.);float al=smoothstep(1.,.15,r*n)*vA;if(al<.003)discard;gl_FragColor=vec4(light*mix(.86,1.,vR),al);}`
    });
    function emitter(x, y, z, o) {
      const n = Math.round(o.n * N), pos = new Float32Array(n * 3), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        pos.set([x + (Math.random() - .5) * o.w, y + Math.random() * o.h0, z + (Math.random() - .5) * o.w], i * 3);
        a.set([o.size * (.7 + Math.random() * .6), o.alpha * (.6 + Math.random() * .4), Math.random(), Math.random() * o.life], i * 4);
        b.set([(Math.random() - .5) * o.spread + o.wx, o.rise * (.7 + Math.random() * .6), (Math.random() - .5) * o.spread + o.wz, o.life * (.7 + Math.random() * .6)], i * 4);
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("a", new T.BufferAttribute(a, 4)); g.setAttribute("b", new T.BufferAttribute(b, 4));
      g.boundingSphere = new T.Sphere(new T.Vector3(x, y + 3, z), 30);
      const m = new T.Points(g, pmat); m.renderOrder = 8; G.add(m); puffs.push({ m, x, z, far: o.far || 260 });
    }
    // the chai stall's kettle
    if (W.m.stall && W.roads[0]) {
      const R = W.roads[0], i = Math.min(R.P.length - 1, W.m.stall.i), p = R.P[i], t = R.T[i], s = W.m.stall.s || 1, off = (W.m.stall.off || 6) - .8;
      const x = p.x - t.z * off * s, z = p.z + t.x * off * s; emitter(x, D.H(x, z) + 1.25, z, { n: 26, w: .25, h0: .1, size: 1.1, alpha: .32, life: 3.2, rise: .9, spread: .35, wx: .15, wz: .1 });
    }
    // spray where water falls, and mist over the fords
    for (const f of W.falls || []) {
      const big = f.H > 9, y = (f.y || D.H(f.x, f.z));
      emitter(f.x + f.ux * 1.5, y - (big ? f.H * .1 : 0), f.z + f.uz * 1.5, { n: big ? 60 : 30, w: f.w * .9, h0: big ? 2 : .4, size: big ? 6 : 3, alpha: big ? .16 : .1, life: big ? 4 : 5, rise: big ? 1.6 : .45, spread: big ? 2.4 : 1.2, wx: f.ux * .6, wz: f.uz * .6 });
    }
    /* ---------- every frame ---------- */
    const cam = D.cam, v = new T.Vector3();
    let last = performance.now();
    function step() { requestAnimationFrame(step); update() }
    function update() {
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      const sun = U.sunD.value, night = sst(.06, -.08, sun.y), wet = Math.min(1, U.wx.value.x || 0);
      const ph = (D.R.getPixelRatio ? D.R.getPixelRatio() : 1) * D.R.domElement.height * .9;
      pmat.uniforms.time.value = U.time.value; pmat.uniforms.px.value = ph;
      const lit = sst(-.1, .3, sun.y); pmat.uniforms.light.value.setRGB(.10 + .9 * lit, .11 + .87 * lit, .13 + .83 * lit);
      for (const p of puffs) p.m.visible = Math.hypot(cam.position.x - p.x, cam.position.z - p.z) < p.far;
      for (const L of lamps) {
        const d = Math.hypot(cam.position.x - L.x, cam.position.z - L.z), on = night > .01 && d < 420;
        L.bulb.visible = L.halo.visible = L.pool.visible = on;
        if (!on) { L.st.visible = false; continue }
        L.bulb.material.opacity = night; L.halo.material.opacity = night * (.7 + .3 * wet); L.pool.material.opacity = night * (.55 + .45 * wet);
        // a wet road mirrors the lamp as a long streak that points at the viewer
        L.st.visible = wet > .05 && d < 160;
        if (L.st.visible) {
          v.set(cam.position.x - L.x, 0, cam.position.z - L.z); const dl = v.length() || 1; v.divideScalar(dl);
          const len = Math.min(dl * .8, 4 + L.y * .9 * (1 + cam.position.y * 0)), w = .9;
          L.st.position.set(L.x + v.x * len * .5, L.gy + .07, L.z + v.z * len * .5);
          L.st.rotation.order = "YXZ"; L.st.rotation.y = Math.atan2(v.x, v.z); L.st.rotation.x = -Math.PI / 2; L.st.rotation.z = 0;
          L.st.scale.set(w, len, 1); L.st.material.opacity = night * wet * .9;
        }
      }
    }
    step();
    D.fx = { lamps, puffs, update };
  });
})();
