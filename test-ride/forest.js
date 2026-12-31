/* Mountains & Motors: the old Lava forest in autumn. Amber and rust leaves on the trees,
   leaf litter on the ground, leaves drifting down, shafts of sun through the mist, and birdsong. */
(() => {
  const wait = () => new Promise(r => { const t = () => window.D && window.D.ready && window.D.S && window.D.U ? r(window.D) : setTimeout(t, 150); t() });
  wait().then(D => {
    const T = D.THREE, W = D.W, U = D.U, q = D.q, sec = W.m && W.m.sec;
    if (!U.aut || !sec || sec.wood === undefined) return;
    const P = W.roads[0].P, w0 = Math.max(0, Math.round([].concat(sec.wood)[0]) - 60);
    const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

    /* where the autumn forest is: a soft mask over the 2 km map, around the forest stretch of road */
    const N = 256, mask = new Uint8Array(N * N), pts = [];
    for (let i = w0; i < P.length; i += 3) pts.push(P[i].x, P[i].z, Math.min(1, (i - w0) / 110));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2048 - 1024, z = (j + .5) / N * 2048 - 1024;
      let best = 0;
      for (let k = 0; k < pts.length; k += 3) {
        const dx = pts[k] - x, dz = pts[k + 1] - z, d2 = dx * dx + dz * dz;
        if (d2 > 48400) continue;
        const v = sst(220, 80, Math.sqrt(d2)) * pts[k + 2]; if (v > best) best = v;
      }
      mask[j * N + i] = Math.round(best * 255);
    }
    const tex = new T.DataTexture(mask, N, N, T.RedFormat, T.UnsignedByteType);
    tex.magFilter = tex.minFilter = T.LinearFilter; tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.needsUpdate = true;
    U.aut.value = tex;
    const autAt = (x, z) => { const i = Math.floor((x + 1024) / 2048 * N), j = Math.floor((z + 1024) / 2048 * N); return i < 0 || j < 0 || i >= N || j >= N ? 0 : mask[j * N + i] / 255 };
    D.autAt = autAt;

    /* falling leaves around the rider */
    const NL = [140, 280, 520][q] || 280, a = new Float32Array(NL * 4);
    for (let i = 0; i < NL; i++) a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    const lg = new T.BufferGeometry();
    lg.setAttribute("position", new T.BufferAttribute(new Float32Array(NL * 3), 3));
    lg.setAttribute("a1", new T.BufferAttribute(a, 4));
    const lu = { time: { value: 0 }, k: { value: 0 }, px: { value: (D.R && D.R.getPixelRatio ? D.R.getPixelRatio() : 1) * innerHeight / 900 } };
    const lm = new T.ShaderMaterial({
      uniforms: lu, transparent: true, depthWrite: false,
      vertexShader: "attribute vec4 a1;uniform float time,k,px;varying vec4 vC;varying float vR;void main(){vec3 B=vec3(30.,16.,30.);float t=time*(.55+a1.w*.5);vec3 p=a1.xyz*B+vec3(sin(t*1.7+a1.w*40.)*1.4+t*.9,-t*1.6,cos(t*1.3+a1.x*30.)*1.2+t*.4);p=mod(p-cameraPosition,B)-B*.5+cameraPosition;vec4 c=viewMatrix*vec4(p,1.);float L=length(c.xyz);gl_Position=projectionMatrix*c;gl_PointSize=min(px*(150.+110.*a1.y)/L,px*26.)*step(a1.w,k);float h=fract(a1.z*7.13);vC=vec4(h<.4?vec3(.78,.32,.07):h<.7?vec3(.85,.58,.12):vec3(.55,.14,.05),smoothstep(1.2,3.,L)*(1.-smoothstep(11.,15.,L)));vR=time*(2.+a1.x*3.)+a1.y*9.;}",
      fragmentShader: "varying vec4 vC;varying float vR;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vR),s=sin(vR);p=vec2(p.x*c-p.y*s,(p.x*s+p.y*c)*(1.8+sin(vR*1.3)*.9));float d=length(p);if(d>.42)discard;gl_FragColor=vec4(vC.rgb*(.75+.5*(.42-d)),vC.a*.95);}"
    });
    const leaves = new T.Points(lg, lm); leaves.frustumCulled = false; leaves.renderOrder = 9; D.S.add(leaves);

    /* shafts of sun slanting through the canopy */
    const sc = document.createElement("canvas"); sc.width = 32; sc.height = 128; {
      const x = sc.getContext("2d");
      for (let j = 0; j < 128; j++) { const v = j / 127, al = Math.pow(Math.sin(Math.PI * v), .8) * (.35 + .65 * v); const g = x.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${al})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, j, 32, 1) }
    }
    const stx = new T.CanvasTexture(sc); stx.colorSpace = T.NoColorSpace;
    const spots = [];
    for (let i = w0 + 80; i < P.length - 10; i += 9) {
      if (Math.random() > .55) continue;
      const p = P[i], n = P[Math.min(P.length - 1, i + 2)], dx = n.x - p.x, dz = n.z - p.z, l = Math.hypot(dx, dz) || 1, side = (Math.random() - .5) * 26;
      const x = p.x - dz / l * side, z = p.z + dx / l * side;
      spots.push([x, D.H(x, z), z, 2 + Math.random() * 3.5, .5 + Math.random() * .5]);
    }
    const NS = Math.min(spots.length, [0, 40, 80][q] || 40), sa = new Float32Array(Math.max(1, NS) * 4), sb = new Float32Array(Math.max(1, NS));
    for (let i = 0; i < NS; i++) { sa.set(spots[i].slice(0, 4), i * 4); sb[i] = spots[i][4] }
    const pg = new T.PlaneGeometry(1, 1).translate(0, .5, 0), ig = new T.InstancedBufferGeometry();
    ig.index = pg.index; ig.setAttribute("position", pg.attributes.position); ig.setAttribute("uv", pg.attributes.uv);
    ig.setAttribute("s1", new T.InstancedBufferAttribute(sa, 4)); ig.setAttribute("s2", new T.InstancedBufferAttribute(sb, 1)); ig.instanceCount = NS;
    const su = { tS: { value: stx }, sunD: U.sunD, k: { value: 0 }, time: { value: 0 } };
    const sm = new T.ShaderMaterial({
      uniforms: su, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: "attribute vec4 s1;attribute float s2;uniform vec3 sunD;uniform float time;varying vec2 vU;varying float vF;void main(){vec3 ax=normalize(sunD);vec3 base=s1.xyz-ax*1.;vec3 toC=normalize(cameraPosition-base);vec3 sd=normalize(cross(ax,toC));float Lh=min(40.,22./max(ax.y,.3));vec3 p=base+sd*position.x*s1.w+ax*position.y*Lh;vU=uv;float L=distance(cameraPosition,p);vF=s2*smoothstep(4.,14.,L)*(1.-smoothstep(70.,110.,L))*(.75+.25*sin(time*.4+s1.x));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
      fragmentShader: "uniform sampler2D tS;uniform float k;varying vec2 vU;varying float vF;void main(){float a=texture2D(tS,vU).a*vF*k;gl_FragColor=vec4(vec3(1.,.86,.58)*a,a);}"
    });
    const shafts = new T.Mesh(ig, sm); shafts.frustumCulled = false; shafts.renderOrder = 10; shafts.visible = NS > 0; D.S.add(shafts);

    /* birdsong in daylight */
    let birdT = 2;
    function chirp(g, kind) {
      const ac = g.context, t = ac.currentTime + .02, o = ac.createOscillator(), e = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
      const f0 = [2600, 3400, 4200][kind] * (.9 + Math.random() * .2), n = 2 + (Math.random() * 4 | 0);
      o.type = "sine"; e.gain.value = 0;
      for (let i = 0; i < n; i++) {
        const s = t + i * (.09 + kind * .03);
        o.frequency.setValueAtTime(f0 * (kind === 1 ? 1.2 : 1), s); o.frequency.exponentialRampToValueAtTime(f0 * (kind === 2 ? .6 : 1.45), s + .06);
        e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(.05, s + .012); e.gain.linearRampToValueAtTime(0, s + .07);
      }
      if (p) { p.pan.value = Math.random() * 1.6 - .8; o.connect(e).connect(p).connect(g) } else o.connect(e).connect(g);
      o.start(t); o.stop(t + n * .15 + .2);
    }

    let kNow = 0, last = performance.now();
    function step() {
      requestAnimationFrame(step);
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      const c = D.cam.position, here = autAt(c.x, c.z), night = U.night ? U.night.value : 0, sunY = U.sunD.value.y;
      kNow += (here - kNow) * Math.min(1, dt * 1.5);
      lu.time.value += dt; su.time.value += dt;
      lu.k.value = kNow * (1 - night * .7);
      leaves.visible = kNow > .02;
      const clear = 1 - Math.min(1, (U.rain ? U.rain.value : 0) * 4);
      su.k.value = kNow * (1 - night) * sst(.05, .3, sunY) * clear * .9;
      shafts.visible = NS > 0 && su.k.value > .01;
      birdT -= dt;
      if (birdT < 0) {
        birdT = 1.5 + Math.random() * 4.5;
        const g = D.vol;
        if (g && g.context.state === "running" && g.gain.value > 0 && kNow > .3 && night < .4 && !document.hidden) chirp(g, Math.random() * 3 | 0);
      }
    }
    step();
    D.forest = { mask, autAt, leaves, shafts };
  });
})();
