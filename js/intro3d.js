/* CẢNH 3D MỞ MÀN (Three.js, js/vendor/three.min.js)
   Hàng nghìn hạt sáng dựng hình -> tan ra rồi tụ thành một vệt sáng dọc, đúng chỗ hai cánh cửa sẽ khép lại.
   Hình mở đầu chọn trong config.js, effects.opening.style:
     'chim' đôi chim liền cánh bay vào, quấn quanh nhau
     'cay'  hai thân cây quấn nhau, tán hình trái tim nở hoa
     'tim'  hai luồng sáng gặp nhau thành trái tim */
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

  /* Mốc thời gian (giây) */
  const T = { show: 4.7, morph: 4.6, flash: 5.3, done: 6.0 };

  /* ---------- Các đám hạt ---------- */
  // kind: 0 chim · 1 vệt tơ sau chim · 2 điểm đứng yên (cây, tim)
  function cloud(style, k) {
    const P = [];
    const add = (kind, side, x, y, z, col, o = {}) => P.push({ kind, side, x, y, z, col, flap: 0, wave: 0, delay: 0, s: 1, ...o });
    const RED = [1, 0.2, 0.26], ROSE = [1, 0.5, 0.5], SILVER = [0.82, 0.88, 1], WHITE = [1, 0.95, 0.93];

    if (style === 'chim') {
      for (const side of [0, 1]) {
        const c1 = side ? SILVER : RED, c2 = side ? WHITE : ROSE;
        const pick = () => (Math.random() < 0.3 ? c2 : c1);
        for (const s of [-1, 1]) for (const [row, n, len0, len1] of [[0, 17, 0.4, 0.58], [1, 13, 0.22, 0.26], [2, 10, 0.12, 0.12]]) {
          for (let f = 0; f < n; f++) {
            const a = f / (n - 1), ang = a * 1.28, L = len0 + len1 * Math.pow(a, 0.8) * (1 - 0.18 * Math.pow(a, 6));
            const bx = 0.09 + 0.62 * a, bz = 0.16 + 0.12 * Math.sin(a * 2.6) - row * 0.015;
            const m = Math.round((row ? 14 : 34) * k);
            for (let i = 0; i < m; i++) {
              const u = (i + Math.random()) / m, bend = ang - 0.35 * u * u, w = 0.022 * Math.sin(u * Math.PI) * rnd(1, -1);
              const x = bx + Math.sin(bend) * L * u + w * Math.cos(bend), z = bz - Math.cos(bend) * L * u + w * Math.sin(bend);
              add(0, side, s * x, 0.05 - 0.02 * row, z, pick(), { flap: x, s: rnd(1.1, 0.55) });
            }
          }
        }
        for (let i = 0; i < 520 * k; i++) { // thân
          const u = Math.random(), z = -0.38 + u * 0.78, r = 0.135 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.8), a = rnd(TAU);
          add(0, side, Math.cos(a) * r, Math.sin(a) * r * 0.95, z, pick(), { s: rnd(1, 0.5) });
        }
        for (let i = 0; i < 260 * k; i++) { // cổ, đầu
          const u = Math.random(), a = rnd(TAU), r = 0.075 - 0.03 * Math.sin(u * 2.6);
          add(0, side, Math.cos(a) * r, 0.03 + u * 0.16 + Math.sin(a) * r, 0.34 + u * 0.36, pick(), { s: rnd(1, 0.5) });
        }
        for (let c = 0; c < 4; c++) for (let i = 0; i < 26 * k; i++) { // mào
          const u = Math.random();
          add(0, side, (c - 1.5) * 0.035 * u * 2, 0.24 + 0.16 * Math.sin(u * 1.9), 0.7 - 0.36 * u, c2, { wave: u * 0.4, s: 0.8 });
        }
        for (let c = 0; c < 7; c++) for (let i = 0; i < 105 * k; i++) { // đuôi dài
          const u = Math.random();
          add(0, side, (c - 3) * 0.05 * (1 + 2.4 * u) + rnd(0.012, -0.012), -0.02, -0.34 - u * (1.5 - Math.abs(c - 3) * 0.14), pick(), { wave: u * 1.3, s: rnd(0.95, 0.45) * (1 - 0.35 * u) });
        }
        for (let i = 0; i < 2100 * k; i++) { // vệt tơ
          const a = rnd(TAU), r = 0.05 * Math.sqrt(Math.random());
          add(1, side, Math.cos(a) * r, Math.sin(a) * r, Math.random(), Math.random() < 0.75 ? RED : c1, { s: rnd(0.9, 0.35) });
        }
      }
    } else if (style === 'cay') {
      for (const side of [0, 1]) for (let i = 0; i < 1500 * k; i++) { // hai thân quấn nhau
        const u = Math.pow(Math.random(), 0.85), a = side * Math.PI + u * 5.2, R = 0.5 * (1 - u) + 0.1 + 0.28 * Math.pow(1 - u, 4), r = 0.1 * (1 - 0.5 * u), b = rnd(TAU);
        add(2, side, Math.cos(a) * R + Math.cos(b) * r, -2.35 + u * 2.2 + Math.sin(b) * r * 0.5, Math.sin(a) * R + Math.sin(b) * r,
          side ? [0.7, 0.74, 0.85] : [0.85, 0.35, 0.36], { delay: u * 0.42, s: rnd(0.9, 0.4) });
      }
      for (let i = 0; i < 6200 * k; i++) { // tán trái tim
        const th = rnd(TAU), q = Math.sqrt(rnd(1, 0.02));
        const hx = 16 * Math.pow(Math.sin(th), 3), hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
        const z = rnd(1, -1) * 0.62 * Math.sqrt(1 - q * q * 0.8);
        add(2, i & 1, hx * 0.103 * q, 0.95 + hy * 0.103 * q, z, [RED, ROSE, WHITE, [1, 0.72, 0.74]][(Math.random() * 4) | 0],
          { delay: 0.4 + 0.3 * q + rnd(0.1), s: rnd(1.5, 0.6), wave: 0.25 });
      }
    } else {
      for (let i = 0; i < 8200 * k; i++) {
        const side = i & 1, u = Math.random(), th = side ? Math.PI + u * Math.PI : Math.PI - u * Math.PI;
        const shell = Math.random() < 0.55 ? 1 : Math.cbrt(Math.random());
        const hx = 16 * Math.pow(Math.sin(th), 3), hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
        const d = rnd(TAU), thick = 0.5 * Math.random() * (shell < 1 ? 1 : 0.35);
        add(2, side, hx * 0.1 * shell + Math.cos(d) * thick * 0.25, hy * 0.1 * shell + Math.sin(d) * thick * 0.25, Math.cos(d * 3) * thick,
          side ? (Math.random() < 0.6 ? SILVER : WHITE) : (Math.random() < 0.7 ? RED : ROSE), { delay: u * 0.62 + rnd(0.06), s: rnd(1.2, 0.5), wave: 0.12 });
      }
    }
    return P;
  }

  const VERT = `
    attribute vec3 aPos, aBeam, aCol; attribute vec4 aA; attribute vec4 aB;
    uniform float uWide, uT, uFly, uMorph, uFade, uPx, uStyle; varying vec3 vC; varying float vO;
    // đường bay: xoắn kép, siết dần vào tâm
    vec3 path(float u, float side){
      float a = side*3.14159 + u*8.6 - 0.9;
      float r = mix(uWide, 0.8, smoothstep(0.0, 0.95, u));
      return vec3(cos(a)*r, mix(-2.4, 0.3, smoothstep(0.0,0.95,u)) + 0.25*sin(u*9.0+side*3.0)*(1.0-u), sin(a)*r*0.8);
    }
    mat3 basis(float u, float side){
      vec3 f = normalize(path(u+0.012,side)-path(u-0.012,side));
      vec3 n = normalize(vec3(0.0,1.0,0.0) - 0.55*normalize(path(u,side)+1e-4));
      vec3 r = normalize(cross(n,f)); n = cross(f,r);
      return mat3(r,n,f);
    }
    void main(){
      float kind=aA.x, side=aA.y, delay=aA.z, seed=aA.w, flap=aB.x, wave=aB.y, sz=aB.z;
      vec3 p; float o = 1.0;
      if(kind < 0.5){
        vec3 q = aPos;
        float beat = sin(uT*6.2 + side*1.1);
        q.y += beat*flap*(0.34+0.2*flap) - 0.1*flap*flap*cos(uT*6.2+side*1.1);
        q.x *= 1.0 - 0.1*beat*beat*step(0.01,flap);
        q.y += sin(uT*4.0 - wave*4.5 + aPos.x*5.0)*0.14*wave;
        q.x += cos(uT*3.1 - wave*3.6)*0.1*wave;
        p = path(uFly, side) + basis(uFly, side)*(q*0.95);
      } else if(kind < 1.5){
        float s = aPos.z; float u = uFly - s*0.34;
        p = path(u, side) + basis(u, side)*(vec3(aPos.xy*(1.0+s*1.6),0.0) + vec3(0.0,0.0,-0.3));
        p += 0.05*s*vec3(sin(uT*2.0+seed*40.0),cos(uT*1.7+seed*30.0),sin(uT*2.3+seed*20.0));
        o = (1.0-s)*step(0.0,u)*0.85;
      } else {
        float g = clamp((uFly*1.45 - delay)/0.4, 0.0, 1.0); g = 1.0-pow(1.0-g,3.0);
        float a = seed*6.283 + (1.0-g)*3.0;
        vec3 from = uStyle > 1.5 ? vec3((side-0.5)*9.0, -2.0+seed*1.5, (fract(seed*7.0)-0.5)*3.0)
                                 : aPos*0.2 + vec3(cos(a)*3.2, -2.5+seed*1.5, sin(a)*3.2);
        p = mix(from, aPos, g) + (1.0-g)*g*vec3(sin(a*2.0),0.6,cos(a*2.0))*1.2;
        p += wave*0.14*vec3(sin(uT*1.3+seed*30.0),cos(uT*1.1+seed*50.0),sin(uT+seed*70.0));
        p *= 1.0 + 0.035*sin(uT*3.6)*step(1.5,uStyle);
        o = smoothstep(0.0,0.25,g);
      }
      // tan thành vệt sáng
      float m = clamp(uMorph*1.7 - fract(seed*13.7)*0.7, 0.0, 1.0);
      m = m*m*(3.0-2.0*m);
      vec3 sw = vec3(cos(seed*44.0+uT*1.5), sin(seed*71.0), sin(seed*44.0+uT*1.5));
      p = mix(p, aBeam, m) + sw*m*(1.0-m)*2.3;
      vec4 mv = modelViewMatrix*vec4(p,1.0);
      gl_Position = projectionMatrix*mv;
      float tw = 0.75+0.25*sin(uT*7.0+seed*90.0);
      gl_PointSize = min(26.0, uPx*sz*tw*mix(1.0,0.72,m)/-mv.z);
      vC = mix(aCol, mix(aCol, vec3(1.0,0.93,0.92), 0.55), m);
      vO = o*uFade*(0.62+0.38*tw);
    }`;
  const FRAG = `varying vec3 vC; varying float vO;
    void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); a=a*a*0.9+smoothstep(0.16,0.04,d)*0.5; gl_FragColor=vec4(vC*a*vO,a*vO); }`;

  App.intro3d = (canvas, opt) => {
    const { THREE } = window;
    if (!THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
    const low = (navigator.hardwareConcurrency || 8) <= 4;
    const K = low ? 0.6 : 1;
    renderer.setPixelRatio(Math.min(low ? 1.25 : 1.75, devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    /* Nền đỏ rượu sâu */
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { uA: { value: 1 }, uGlow: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.999,1.0); }',
      fragmentShader: `varying vec2 v; uniform float uA,uGlow; void main(){ vec2 q=vec2(v.x*min(uA,1.0)*1.15,v.y-0.05);
        float d=length(q); vec3 c=mix(vec3(0.115,0.004,0.016),vec3(0.010,0.0008,0.003),smoothstep(0.0,1.25,d));
        c+=vec3(0.32,0.03,0.05)*uGlow*exp(-d*d*3.0); gl_FragColor=vec4(c,1.0); }`,
    }));
    bg.frustumCulled = false; bg.renderOrder = -10;
    scene.add(bg);

    const world = new THREE.Group();
    scene.add(world);

    /* Hạt */
    const pts = cloud(opt.style, K), n = pts.length;
    const A = (s) => new Float32Array(n * s);
    const aPos = A(3), aBeam = A(3), aCol = A(3), aA = A(4), aB = A(4);
    const styleNo = { chim: 0, cay: 1, tim: 2 }[opt.style] ?? 0;
    pts.forEach((p, i) => {
      aPos.set([p.x, p.y, p.z], i * 3);
      aCol.set(p.col, i * 3);
      aA.set([p.kind, p.side, p.delay, Math.random()], i * 4);
      aB.set([p.flap, p.wave, p.s, 0], i * 4);
      aBeam.set([(Math.random() + Math.random() + Math.random() - 1.5) * 0.09, rnd(5.2, -5.2), rnd(0.2, -0.2)], i * 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    for (const [k, v, s] of [['aPos', aPos, 3], ['aBeam', aBeam, 3], ['aCol', aCol, 3], ['aA', aA, 4], ['aB', aB, 4]]) geo.setAttribute(k, new THREE.BufferAttribute(v, s));
    const U = { uT: { value: 0 }, uFly: { value: 0 }, uMorph: { value: 0 }, uFade: { value: 1 }, uPx: { value: 1 }, uStyle: { value: styleNo }, uWide: { value: 4 } };
    const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    points.frustumCulled = false;
    world.add(points);

    /* Bụi sáng xung quanh */
    const dn = 420, dp = new Float32Array(dn * 3);
    for (let i = 0; i < dn; i++) dp.set([rnd(7, -7), rnd(8, -8), rnd(5, -9)], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: U.uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `uniform float uT,uPx; varying vec3 vC; varying float vO; void main(){ vec3 p=position; p.y=mod(p.y+uT*(0.1+0.1*fract(p.x*9.0))+8.0,16.0)-8.0; p.x+=sin(uT*0.4+p.z*3.0)*0.3;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(0.5+fract(p.z*7.7))/-mv.z; vC=mix(vec3(1.0,0.45,0.45),vec3(0.9,0.93,1.0),fract(position.x*5.3)); vO=0.22+0.22*sin(uT*1.6+position.x*9.0); }`,
    }));
    dust.frustumCulled = false;
    scene.add(dust);

    /* Hậu kỳ */
    const composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.9);
    composer.addPass(bloom);
    composer.addPass(new THREE.OutputPass());
    let dist = 12;
    const resize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      camera.aspect = w / h;
      const half = Math.tan((camera.fov * Math.PI) / 360);
      dist = Math.max(2.9 / half, 2.15 / (half * camera.aspect));
      camera.updateProjectionMatrix();
      U.uPx.value = (renderer.getPixelRatio() * h * 0.062) / half / 2;
      bg.material.uniforms.uA.value = camera.aspect;
      U.uWide.value = clamp(camera.aspect * 5.2, 2.7, 6.5);
    };
    resize();
    addEventListener('resize', resize);

    /* Vòng lặp */
    let t = 0, last = 0, raf = 0, rate = 1, kick = 0, flashed = false, sealed = false, words = 0, dead = false, slow = 0, frames = 0;
    let px = 0, py = 0;
    const move = (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    function step(dt) {
      t += dt * rate * (opt.speed || 1);
      U.uT.value += dt;
      const fly = inOut(span(t, 0, T.show)) * 0.55 + span(t, 0, T.show) * 0.45;
      U.uFly.value = styleNo === 0 ? 0.06 + fly * 0.94 + span(t, T.show, T.show + 2) * 0.2 : span(t, 0, T.show - 0.5);
      U.uMorph.value = span(t, T.morph, T.morph + 1.5);
      U.uFade.value = 1 - 0.25 * span(t, T.done, T.done + 1);
      if (t > T.flash && !flashed) { flashed = true; kick = 1; }
      kick *= Math.exp(-dt * 2.2);
      bloom.strength = 0.34 + kick * 0.6;
      bg.material.uniforms.uGlow.value = 0.25 * span(t, 2, 5) + kick * 0.5;
      // xoay: lúc bay nhìn nghiêng, tới khi tan thành vệt sáng thì chính diện
      const still = 1 - span(t, T.morph, T.done);
      world.rotation.y = (-0.5 + 0.5 * inOut(span(t, 0, 4.5)) + px * 0.25) * still;
      world.rotation.x = (0.1 + py * 0.15) * still;
      world.position.y = ((styleNo === 1 ? 0.15 : 0.1) + 0.12 * Math.sin(U.uT.value * 1.2)) * still;
      const cam = inOut(span(t, 0, 5.2));
      camera.position.set(Math.sin(-0.5 + cam * 0.5) * dist * (1.28 - 0.28 * cam), 1.6 - cam * 1.4, Math.cos(-0.5 + cam * 0.5) * dist * (1.28 - 0.28 * cam));
      camera.lookAt(0, 0.1, 0);
      if (words < 1 && t > 0.8) { words = 1; opt.onWords(0); }
      if (words < 2 && t > 3.1) { words = 2; opt.onWords(1); }
      if (words < 3 && t > T.done - 0.35) { words = 3; opt.onWords(-1); }
      if (!sealed && t >= T.done) { sealed = true; opt.onDone(); }
      composer.render();
    }
    function frame(now) {
      if (dead) return;
      const raw = last ? (now - last) / 1000 : 0.016;
      last = now;
      // máy yếu: hạ độ phân giải để giữ mượt
      if (raw > 0.034 && raw < 0.3) slow++;
      if (++frames === 50) {
        if (slow > 22 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); }
        else if (slow > 30) bloom.enabled = false;
        frames = slow = 0;
      }
      step(Math.min(0.1, raw)); // máy chậm vẫn đúng thời lượng
      raf = requestAnimationFrame(frame);
    }
    return {
      start: () => { raf = requestAnimationFrame(frame); },
      skip: () => { t = Math.max(t, T.done); },
      seek: (s) => { while (t < s) step(1 / 30); },
      pause: () => { cancelAnimationFrame(raf); },
      dispose: () => {
        dead = true;
        cancelAnimationFrame(raf);
        removeEventListener('resize', resize);
        removeEventListener('pointermove', move);
        geo.dispose(); dg.dispose(); composer.dispose(); bloom.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      },
    };
  };
})();

/* =====================================================================
   LONG – PHỤNG 3D (style: 'long-phung')
   Dựng theo mẫu thiệp lục bảo ép kim (HANG LINH/comment/image.png): khối điêu khắc vàng sâm-panh
   nét khắc thẫm nổi trên nền giấy. Rồng cuộn vòng ở góc dưới trái, râu uốn ôm lấy chữ lồng L & H;
   phượng tung cánh ở góc trên phải, đuôi dài có mắt lông buông xuống.
   Toàn bộ là lưới tam giác thật, dựng bằng mã: thân rồng bám sống lưng (uSp/uSn) nên bơi và uốn được,
   đầu, hàm, chân, cánh là khớp riêng; lông, bờm, râu lay động trong vertex shader.
   Toạ độ dựng hình lấy thẳng từ điểm ảnh của mẫu phóng 960×1320: q(x, y, z) → đơn vị cảnh (150 điểm = 1).
   Cuối cảnh khối vàng tan thành bụi kim, tụ lại vệt sáng dọc đúng chỗ hai cánh cửa khép.
   ===================================================================== */
(function () {
  const classic = App.intro3d;
  const PI = Math.PI, TAU = PI * 2;
  const { sin, cos, pow, abs, min, max, sign, hypot, floor } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const outC = (x) => 1 - pow(1 - clamp(x), 3);
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - pow(-2 * p + 2, 3) / 2);

  /* Mốc thời gian (giây): 0–3.1 rồng bơi theo đường cuộn, phượng liệng xuống · 2.9–4.2 chữ lồng hiện dần
     · đứng chầu nhau tới 7.0 · tan thành vệt sáng 8.4 */
  const TL = { w1: 0.6, w2: 2.6, w3: 4.9, swim: 3.1, landA: 0.2, landB: 3.9, monoA: 3.5, monoB: 4.8, morph: 7.0, done: 8.4 };

  const q = (x, y, z = 0) => [(x - 480) / 150, (660 - y) / 150, z];
  const f = (x, y, z = 0) => [(x - 570) / 150, (440 - y) / 150, z]; // khung phượng, gốc ở lưng
  const FO = q(570, 440);

  /* Đường đi của rồng: gáy → thân chữ S → vòng cuộn → đuôi → lối bơi vào (ngoài khung) */
  const PATH = [
    q(205, 792, 0.3), q(150, 812, 0.3), q(114, 880, 0.3), q(128, 958, 0.32), q(195, 1018, 0.34), q(270, 1062, 0.36), q(326, 1125, 0.36),
    q(312, 1202, 0.34), q(240, 1252, 0.2), q(155, 1242, 0), q(106, 1180, -0.2), q(126, 1108, -0.34), q(200, 1072, -0.42), q(276, 1098, -0.46),
    q(322, 1178, -0.44), q(352, 1268, -0.32), q(425, 1325, -0.2), q(520, 1318, -0.1), q(596, 1262, 0),
    q(690, 1205, 0), q(830, 1190, 0), q(1050, 1280, 0), q(1400, 1450, 0), q(2000, 1750, 0), q(2700, 2100, 0),
  ];
  const BODY_END = 18, NS = 56; // điểm cuối thân · số mẫu sống lưng đưa vào shader
  const R = (u) => 0.03 + 0.25 * pow(1 - clamp(u), 0.6) * (1 + 0.12 * sin(PI * min(1, u * 3)));

  /* ---------- Bộ gom lưới ---------- */
  const V = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  // kiểu bề mặt: 0 trơn · 1 thân rồng · 2 lông vũ · 3 lông đuôi có mắt · 4 lửa/bờm · 5 thẫm · 6 lông ngực · 7 ngà sáng · 8 vảy nhỏ trên đầu
  function mesher(D) {
    const P = [], UV = [], K = [], SW = [], I = [], seams = [];
    const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const push = (p, u, v, k, s, ph) => { P.push(p[0], p[1], p[2]); UV.push(u, v); K.push(k); SW.push(s, ph); return K.length - 1; };
    const grid = (base, rows, cols) => {
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        const a = base + i * (cols + 1) + j, b = a + cols + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    };
    const m = {
      /* Phiến lông / ngọn lửa: đường tim pts, bề rộng wf(v), phồng giữa */
      blade(pts, wf, o = {}) {
        const cv = curve(pts), nu = max(4, Math.round((o.n || 14) * D)), base = K.length, nrm = o.nrm || [0, 0, 1], X = [-1, -0.5, 0, 0.5, 1];
        const L = cv.getLength();
        for (let i = 0; i <= nu; i++) {
          const v = i / nu, p = cv.getPointAt(v), t = cv.getTangentAt(v), T = [t.x, t.y, t.z];
          const S = V.norm(V.cross(T, nrm)), N = V.cross(S, T), w = wf(v);
          for (const x of X) {
            const h = (o.cup ?? 0.45) * w * (1 - x * x);
            push([p.x + S[0] * w * x + N[0] * h, p.y + S[1] * w * x + N[1] * h, p.z + S[2] * w * x + N[2] * h], x, v, o.k ?? 4, (o.sw || 0) * pow(v, 1.5) * L, (o.ph || 0) - v * 3.2);
          }
        }
        grid(base, nu, 4);
      },
      /* Ống thuôn: bán kính rf(v), dẹt theo o.flat */
      tube(pts, rf, o = {}) {
        const cv = curve(pts), nu = max(4, Math.round((o.n || 16) * D)), nv = o.nv || 8, base = K.length, L = cv.getLength();
        let S = null;
        for (let i = 0; i <= nu; i++) {
          const v = i / nu, p = cv.getPointAt(v), t = cv.getTangentAt(v), T = [t.x, t.y, t.z];
          if (!S) S = V.norm(V.cross(T, abs(T[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
          const d = S[0] * T[0] + S[1] * T[1] + S[2] * T[2];
          S = V.norm([S[0] - T[0] * d, S[1] - T[1] * d, S[2] - T[2] * d]);
          const B = V.cross(T, S), r = rf(v);
          for (let j = 0; j <= nv; j++) {
            const a = (j / nv) * TAU + PI / 2, c = cos(a) * r, s = sin(a) * r * (o.flat || 1); // mối ghép nằm mặt khuất
            push([p.x - S[0] * c - B[0] * s, p.y - S[1] * c - B[1] * s, p.z - S[2] * c - B[2] * s], v * L, a, o.k || 0, (o.sw || 0) * pow(v, 1.5) * L, (o.ph || 0) - v * 3.2);
          }
          seams.push([base + i * (nv + 1), base + i * (nv + 1) + nv]);
        }
        grid(base, nu, nv);
      },
      /* Khối đầu: các mặt cắt [x, đỉnh, đáy, nửa rộng] nối mượt */
      loft(sec, o = {}) {
        const nu = Math.round((o.n || 30) * D), nv = 18, base = K.length;
        const at = (c, x) => { const i = min(sec.length - 2, floor(x)), t = x - i, g = (k) => sec[clamp(k, 0, sec.length - 1)][c], a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
          return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); };
        for (let i = 0; i <= nu; i++) {
          const x = (i / nu) * (sec.length - 1), top = at(1, x), bot = at(2, x), w = max(0.001, at(3, x)), end = i === nu || i === 0 ? 0.02 : 1;
          for (let j = 0; j <= nv; j++) {
            const a = (j / nv) * TAU - PI / 2, c = cos(a), s = sin(a);
            push([at(0, x), (top + bot) / 2 + ((top - bot) / 2) * end * sign(s) * pow(abs(s), 0.85), w * end * sign(c) * pow(abs(c), 0.85)], at(0, x), a, o.k || 0, 0, 0);
          }
          seams.push([base + i * (nv + 1), base + i * (nv + 1) + nv]);
        }
        grid(base, nu, nv);
      },
      ball(c, r, k = 0) {
        const base = K.length, nu = 10, nv = 14;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
          const a = (i / nu) * PI, b = (j / nv) * TAU;
          push([c[0] + r[0] * sin(a) * cos(b), c[1] + r[1] * cos(a), c[2] + r[2] * sin(a) * sin(b)], 0, 0.5, k, 0, 0);
        }
        for (let i = 0; i <= nu; i++) seams.push([base + i * (nv + 1), base + i * (nv + 1) + nv]);
        grid(base, nu, nv);
      },
      ring(c, r, t, k = 0) { // vành mắt, nằm trong mặt xy
        const pts = []; for (let i = 0; i <= 12; i++) pts.push([c[0] + r * cos((i / 12) * TAU), c[1] + r * sin((i / 12) * TAU), c[2]]);
        m.tube(pts, () => t, { n: 20, nv: 6, k });
      },
      done() {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
        g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
        g.setAttribute('aSw', new THREE.Float32BufferAttribute(SW, 2));
        g.setIndex(I);
        g.computeVertexNormals();
        const n = g.attributes.normal;
        for (const [a, b] of seams) { // nối liền pháp tuyến ở mối ghép
          const s = V.norm([n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)]);
          n.setXYZ(a, ...s); n.setXYZ(b, ...s);
        }
        return g;
      },
    };
    return m;
  }

  const cap = (g) => (v) => g(v) * Math.sqrt(clamp(v * 7 + 0.03));
  const flame = (w) => (v) => w * min(1, 0.3 + v * 5) * pow(1 - v, 0.8) * (0.55 + 1.1 * v * (1 - v) * 2) + 0.002;
  const feather = (w) => (v) => w * pow(sin(PI * pow(clamp(v * 0.94 + 0.06), 0.72)), 0.7) + 0.001;

  /* ---------- RỒNG ---------- */
  function dragonBody(D) {
    const U = [], O = [], N = [], UV = [], K = [], I = [], len = 10;
    const RINGS = Math.round(230 * D), NV = 20;
    for (let i = 0; i <= RINGS; i++) {
      const u = i / RINGS, r = R(u);
      for (let j = 0; j <= NV; j++) { const a = -PI + (j / NV) * TAU; U.push(u); O.push(0, r * cos(a), r * sin(a)); N.push(0, cos(a), sin(a)); UV.push(u * len, a); K.push(1); }
    }
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    // vây lưng: từng ngọn lửa vuốt về phía đuôi
    const FN = 50;
    for (let i = 0; i < FN; i++) {
      const u0 = 0.03 + (0.95 * i) / FN, r = R(u0), h = (0.19 + 0.05 * (i % 2)) * (1 - 0.5 * u0), base = K.length;
      for (let k = 0; k <= 6; k++) {
        const v = k / 6;
        for (const x of [-1, 0, 1]) {
          U.push(clamp(u0 + 0.03 * pow(v, 1.5) + x * 0.0135 * (1 - v)));
          O.push(0, r * 0.88 + h * v, x ? 0 : -0.03 * (1 - v)); N.push(x * 0.6, 0.1, -0.8); UV.push(x, v); K.push(4);
        }
      }
      for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) { const a = base + k * 3 + j, b = a + 3; I.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(O, 3)); // (dọc thân, lưng, ngang)
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 1));
    g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
    g.setIndex(I);
    return g;
  }

  const HS = 1.18, HTILT = -0.42;
  // điểm của mẫu → khung đầu rồng (x tới mõm, y lên, z ngang) ở tư thế đứng
  const hp = (x, y, z) => { const a = (x - 205) / 150, b = (792 - y) / 150, c = cos(-HTILT), s = sin(-HTILT); return [(a * c - b * s) / HS, (a * s + b * c) / HS, z]; };

  function dragonHead(D) {
    const m = mesher(D), j = mesher(D);
    m.loft([[-0.3, 0.17, -0.2, 0.15], [-0.12, 0.24, -0.2, 0.21], [0.08, 0.28, -0.16, 0.235], [0.26, 0.27, -0.1, 0.215], [0.4, 0.2, -0.07, 0.175], [0.54, 0.165, -0.06, 0.155],
      [0.68, 0.175, -0.06, 0.16], [0.81, 0.2, -0.055, 0.165], [0.92, 0.165, -0.04, 0.14], [0.985, 0.075, -0.01, 0.07]], { n: 44, k: 8 });
    for (let k = 0; k < 4; k++) m.tube([[0.77 - k * 0.075, 0.07, -0.158], [0.745 - k * 0.075, 0.142 - k * 0.006, -0.115], [0.73 - k * 0.075, 0.172 - k * 0.008, 0], [0.745 - k * 0.075, 0.142 - k * 0.006, 0.115], [0.77 - k * 0.075, 0.07, 0.158]], (v) => 0.026 * sin(PI * (0.12 + 0.76 * v)), { n: 12, nv: 6 }); // nếp nhăn sống mũi
    // khoang miệng thẫm + vòm môi trên
    m.loft([[0.1, 0.0, -0.14, 0.12], [0.35, -0.01, -0.1, 0.12], [0.65, -0.02, -0.065, 0.1], [0.88, -0.01, -0.05, 0.08]], { n: 10, k: 5 });
    for (const s of [-1, 1]) {
      m.tube([[0.97, 0.0, s * 0.05], [0.86, -0.06, s * 0.13], [0.64, -0.05, s * 0.155], [0.42, -0.07, s * 0.18], [0.22, -0.14, s * 0.21], [0.06, -0.16, s * 0.21]], (v) => 0.034 * (1 - 0.5 * v), { n: 18, nv: 6 });
      m.ball([0.87, 0.155, s * 0.1], [0.085, 0.07, 0.07]);                                  // cánh mũi
      m.ball([0.915, 0.15, s * 0.152], [0.034, 0.026, 0.02], 5);
      m.blade([[0.88, 0.17, s * 0.08], [0.8, 0.24, s * 0.1], [0.7, 0.27, s * 0.13], [0.64, 0.33, s * 0.15]], flame(0.04), { n: 9, nrm: [0, 0, s] });
      m.ball([0.33, 0.16, s * 0.178], [0.092, 0.056, 0.045], 5);                                // hốc mắt
      m.ball([0.345, 0.155, s * 0.21], [0.044, 0.038, 0.022], 7);
      m.ball([0.362, 0.152, s * 0.231], [0.014, 0.026, 0.008], 5);
      m.tube([[0.49, 0.15, s * 0.17], [0.4, 0.215, s * 0.215], [0.27, 0.25, s * 0.225], [0.12, 0.26, s * 0.215]], (v) => 0.044 * sin(PI * (0.2 + 0.75 * v)), { n: 12, nv: 7 }); // mày
      for (let k = 0; k < 4; k++) m.blade([[0.32 - k * 0.07, 0.23, s * 0.19], [0.2 - k * 0.08, 0.31 + k * 0.015, s * 0.23], [0.05 - k * 0.09, 0.33 + k * 0.02, s * 0.25], [-0.06 - k * 0.1, 0.42 + k * 0.015, s * 0.26]], flame(0.042), { n: 10, sw: 0.02, ph: k, nrm: [0, 0.35, s] });
      m.blade([[0.36, 0.02, s * 0.2], [0.22, -0.02, s * 0.25], [0.06, 0.02, s * 0.28], [-0.12, 0.1, s * 0.27]], flame(0.09), { n: 10, nrm: [0, 0, s] }); m.blade([[0.32, -0.05, s * 0.2], [0.18, -0.1, s * 0.25], [0.02, -0.08, s * 0.27], [-0.16, -0.02, s * 0.26]], flame(0.08), { n: 10, nrm: [0, 0, s] });                                       // gò má
      // nanh và răng trên
      m.tube([[0.8, -0.03, s * 0.09], [0.815, -0.12, s * 0.09], [0.78, -0.2, s * 0.085]], (v) => 0.026 * (1 - v) + 0.002, { n: 7, nv: 6, k: 7 });
      for (let k = 0; k < 6; k++) m.tube([[0.7 - k * 0.075, -0.04 - k * 0.006, s * 0.112], [0.7 - k * 0.075, -0.075 - k * 0.006, s * 0.11], [0.69 - k * 0.075, -0.105 - k * 0.006, s * 0.108]], (v) => 0.019 * (1 - v) + 0.002, { n: 4, nv: 5, k: 7 });
      // sừng hươu
      m.tube([[0.08, 0.22, s * 0.1], [-0.02, 0.4, s * 0.15], [-0.2, 0.55, s * 0.2], [-0.36, 0.72, s * 0.23], [-0.42, 0.92, s * 0.24]], (v) => 0.042 * (1 - v * 0.9) + 0.002, { n: 18, k: 7 });
      m.tube([[-0.14, 0.51, s * 0.19], [-0.12, 0.63, s * 0.21], [-0.17, 0.76, s * 0.22]], (v) => 0.028 * (1 - v) + 0.002, { n: 8, nv: 6, k: 7 });
      m.tube([[-0.33, 0.67, s * 0.225], [-0.47, 0.72, s * 0.25], [-0.6, 0.82, s * 0.26]], (v) => 0.024 * (1 - v) + 0.002, { n: 8, nv: 6, k: 7 });
      m.blade([[0.0, 0.14, s * 0.2], [-0.1, 0.2, s * 0.28], [-0.24, 0.23, s * 0.32], [-0.36, 0.31, s * 0.32]], feather(0.07), { n: 9, nrm: [0, 0.2, s] }); // tai
      // bờm lửa: ba lớp, vuốt ra sau và hất ngọn lên
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
        const g = k / 6, y0 = 0.22 - 0.36 * g, L = (0.62 + 0.16 * sin(k * 2.3 + r) + 0.12 * r) * (1 - 0.32 * g), z = s * (0.13 + 0.07 * sin(PI * (0.2 + 0.6 * g)) + 0.02 * (2 - r)), up = 0.62 - 0.85 * g, x0 = 0.06 - r * 0.12 - 0.05 * g;
        m.blade([[x0, y0, z], [x0 - L * 0.3, y0 + L * (up * 0.16 - 0.02), z + s * 0.07], [x0 - L * 0.65, y0 + L * up * 0.45, z + s * 0.08], [x0 - L * 0.95, y0 + L * (up * 0.95 + 0.14), z + s * 0.03]],
          flame(0.088 - 0.008 * r), { n: 13, sw: 0.045, ph: k * 0.9 + r * 2, nrm: [0, 0.25, s] });
      }
      // lửa má và râu quai
      for (let k = 0; k < 4; k++) m.blade([[0.2 - k * 0.08, -0.12, s * 0.18], [0.12 - k * 0.09, -0.24, s * 0.21], [0.0 - k * 0.1, -0.32, s * 0.22], [-0.05 - k * 0.11, -0.44 + k * 0.03, s * 0.2]], flame(0.05), { n: 10, sw: 0.03, ph: k + 1, nrm: [0, 0, s] });
    }
    for (let k = 0; k < 4; k++) m.blade([[0.12 - k * 0.1, 0.24, 0], [0.0 - k * 0.12, 0.4, 0], [-0.16 - k * 0.12, 0.5 - k * 0.03, 0], [-0.3 - k * 0.13, 0.66 - k * 0.06, 0]], flame(0.07), { n: 11, sw: 0.04, ph: k * 1.3 });
    // râu dài uốn chữ S ôm chữ lồng (nét đặc trưng của mẫu) và râu bên kia
    m.tube([[0.88, 0.05, 0.11], hp(425, 893, 0.2), hp(462, 868, 0.24), hp(448, 812, 0.24), hp(395, 768, 0.2), hp(338, 734, 0.16), hp(306, 692, 0.14), hp(310, 652, 0.14), hp(340, 636, 0.14), hp(364, 654, 0.15), hp(356, 680, 0.16), hp(338, 678, 0.17)],
      cap((v) => 0.032 * pow(1 - v, 0.55) + 0.006), { n: 110, nv: 7, sw: 0.007, ph: 0.4 });
    m.tube([[0.88, 0.05, -0.11], hp(420, 838, -0.3), hp(452, 800, -0.42), hp(492, 806, -0.46), hp(512, 842, -0.46), hp(492, 868, -0.42), hp(472, 850, -0.4)],
      cap((v) => 0.025 * pow(1 - v, 0.55) + 0.005), { n: 64, nv: 6, sw: 0.012, ph: 1.7 });

    // hàm dưới (khớp ở gốc toạ độ)
    j.loft([[-0.08, 0.05, -0.12, 0.15], [0.1, 0.03, -0.14, 0.165], [0.3, 0.015, -0.115, 0.145], [0.5, 0.02, -0.11, 0.13], [0.64, 0.05, -0.115, 0.125], [0.74, 0.05, -0.06, 0.07]], { n: 24 });
    for (const s of [-1, 1]) { // môi dưới và vây hàm vuốt ngược
      j.tube([[0.72, 0.03, s * 0.06], [0.62, 0.045, s * 0.12], [0.4, 0.01, s * 0.14], [0.15, 0.015, s * 0.165], [-0.05, 0.03, s * 0.15]], cap((v) => 0.026 - 0.006 * v), { n: 18, nv: 6 });
      for (let k = 0; k < 3; k++) j.blade([[0.52 - k * 0.17, -0.06, s * 0.13], [0.38 - k * 0.17, -0.1, s * 0.16], [0.24 - k * 0.17, -0.12, s * 0.17], [0.1 - k * 0.17, -0.2, s * 0.16]], flame(0.07), { n: 10, nrm: [0, 0, s] });
    }
    j.blade([[0.08, 0.05, 0], [0.3, 0.06, 0], [0.52, 0.1, 0], [0.68, 0.07, 0], [0.76, 0.12, 0]], feather(0.065), { n: 12, k: 4, sw: 0.02, nrm: [0, 1, 0] }); // lưỡi
    for (const s of [-1, 1]) {
      j.tube([[0.61, 0.03, s * 0.09], [0.645, 0.13, s * 0.095], [0.62, 0.21, s * 0.095]], (v) => 0.022 * (1 - v) + 0.002, { n: 6, nv: 6, k: 7 });
      for (let k = 0; k < 5; k++) j.tube([[0.5 - k * 0.075, 0.01, s * 0.115], [0.5 - k * 0.075, 0.05, s * 0.115], [0.495 - k * 0.075, 0.085, s * 0.115]], (v) => 0.017 * (1 - v) + 0.002, { n: 4, nv: 5, k: 7 });
      for (let k = 0; k < 4; k++) j.blade([[0.6 - k * 0.12, -0.05, s * 0.05], [0.57 - k * 0.13, -0.15, s * 0.07], [0.48 - k * 0.13, -0.2 - k * 0.01, s * 0.08], [0.44 - k * 0.13, -0.3 + k * 0.01, s * 0.07]], flame(0.04), { n: 9, sw: 0.04, ph: k * 0.8 + s, nrm: [0, 0, s] });
    }
    return [m.done(), j.done()];
  }

  /* Chân: khung x về phía đầu, y lưng, z ra phía người xem. dir −1 duỗi về bụng, +1 vắt qua lưng */
  function dragonLeg(D, dir, k = 1) {
    const m = mesher(D), z = 0.2, w = (a) => a.map(([x, y, h]) => [x * k, y * k * dir, h]);
    m.ball([0, 0.02 * dir, z * 0.8], [0.2 * k, 0.18 * k, 0.15]);
    m.tube(w([[0.02, 0, z], [-0.1, 0.18, z + 0.09], [-0.15, 0.36, z + 0.1]]), cap((v) => (0.125 - 0.055 * v) * k), { n: 14 });
    m.tube(w([[-0.17, 0.33, z + 0.1], [-0.08, 0.47, z + 0.1], [0.02, 0.58, z + 0.08]]), (v) => (0.07 - 0.022 * v) * k, { n: 8 });
    for (let i = 0; i < 4; i++) m.blade(w([[-0.12 + i * 0.02, 0.3 - i * 0.05, z + 0.12], [-0.25, 0.32 - i * 0.05, z + 0.08], [-0.34 - i * 0.02, 0.27 - i * 0.05, z + 0.05], [-0.44, 0.3 - i * 0.07, z]]), flame(0.045 * k), { n: 8, sw: 0.03, ph: i });
    m.ball(w([[0.04, 0.6, z + 0.08]])[0], [0.075 * k, 0.065 * k, 0.05]);
    for (let i = 0; i < 4; i++) {
      const a = [-0.75, -0.1, 0.5, 2.5][i], c = sin(a), e = cos(a), b = [0.04, 0.6];
      const at = (r, u, h) => [b[0] + c * r - e * u, b[1] + e * r + c * u, z + h];
      m.tube(w([at(0.02, 0, 0.09), at(0.12, 0.02, 0.15), at(0.2, 0, 0.1)]), (v) => (0.036 - 0.01 * v) * k, { n: 6, nv: 7 });
      m.tube(w([at(0.19, 0, 0.11), at(0.27, -0.01, 0.09), at(0.32, -0.05, 0.02)]), (v) => 0.03 * k * (1 - v) + 0.002, { n: 6, nv: 6, k: 7 });
    }
    return m.done();
  }

  function dragonTail(D) { // chóp đuôi xoè lửa: x theo chiều đuôi
    const m = mesher(D);
    for (let k = 0; k < 9; k++) {
      const a = -1.05 + (2.1 * k) / 8, L = 0.85 - 0.28 * abs(a), z = 0.03 * (k % 3) - 0.03;
      m.blade([[-0.08, 0, z], [L * 0.3 * cos(a * 0.7), L * 0.3 * sin(a * 0.9), z + 0.04], [L * 0.7 * cos(a), L * 0.7 * sin(a), z + 0.04], [L * cos(a * 0.8 + 0.22), L * sin(a * 0.8 + 0.22), z]], flame(0.085), { n: 12, sw: 0.05, ph: k * 0.6 });
    }
    return m.done();
  }

  /* ---------- PHƯỢNG ---------- */
  function phoenixBody(D) {
    const m = mesher(D);
    const rad = [[0, 0.02], [0.05, 0.13], [0.11, 0.17], [0.18, 0.155], [0.3, 0.14], [0.42, 0.2], [0.56, 0.3], [0.7, 0.32], [0.84, 0.25], [0.94, 0.15], [1, 0.05]];
    const rf = (v) => { let i = 0; while (i < rad.length - 2 && v > rad[i + 1][0]) i++; const [a, b] = rad[i], [c, d] = rad[i + 1]; const w = sm((v - a) / (c - a)); return b + (d - b) * w; };
    m.tube([f(439, 312), f(462, 308), f(482, 332), f(490, 378), f(504, 420), f(545, 462), f(600, 474), f(655, 470), f(690, 474)], rf, { n: 64, nv: 22, k: 6, flat: 0.86 });
    // mỏ
    m.tube([f(449, 306), f(430, 308), f(407, 316)], (v) => 0.075 * (1 - v) + 0.003, { n: 8, k: 7, flat: 0.8 });
    m.tube([f(449, 320), f(434, 321), f(418, 323)], (v) => 0.05 * (1 - v) + 0.003, { n: 7, k: 7, flat: 0.8 });
    for (const s of [-1, 1]) {
      m.ball(f(462, 308, s * 0.115), [0.05, 0.045, 0.03], 5);
      m.ring(f(462, 308, s * 0.125), 0.056, 0.012, 7);
      m.ball(f(460.5, 306.5, s * 0.142), [0.015, 0.015, 0.008], 7);
      m.tube([f(446, 311, s * 0.1), f(455, 303, s * 0.135), f(466, 300, s * 0.135), f(486, 306, s * 0.1)], (v) => 0.016 * sin(PI * (0.1 + 0.85 * v)) + 0.002, { n: 10, nv: 6, k: 5 }); // đuôi mắt lá răm
      // lông cổ rủ
      for (let k = 0; k < 7; k++) { const x = 474 + (k % 3) * 14 + k * 2, y = 372 + k * 9; m.blade([f(x, y, s * 0.13), f(x + 2, y + 18, s * 0.19), f(x + 7, y + 34, s * 0.2), f(x + 9, y + 50, s * 0.2)], flame(0.05), { n: 7, nrm: [0, 0, s] }); }
    }
    // mào: ba ngọn cong cuộn về sau như mẫu, thêm hai cọng mảnh
    const crest = [[[446, 296], [468, 282], [496, 284], [520, 298], [538, 296], [540, 282], [530, 280]], [[450, 293], [474, 268], [506, 266], [534, 278], [554, 268], [550, 254]], [[458, 298], [482, 292], [504, 304], [514, 322], [530, 326], [536, 314]]];
    crest.forEach((c, k) => m.blade(c.map(([x, y], i) => f(x, y, 0.07 - k * 0.035 + i * 0.008)), (v) => 0.085 * pow(1 - v, 0.75) * (0.45 + 1.1 * v) + 0.006, { n: 20, sw: 0.012, ph: k, cup: 0.6 }));
    // chân co dưới bụng
    for (const [s, dx] of [[1, 0], [-1, 26]]) {
      m.tube([f(570 + dx, 488, s * 0.14), f(600 + dx, 508, s * 0.17), f(630 + dx, 520, s * 0.16)], cap((v) => 0.105 - 0.062 * v), { n: 14 });
      m.tube([f(630 + dx, 518, s * 0.16), f(606 + dx, 530, s * 0.17), f(584 + dx, 536, s * 0.17)], (v) => 0.04 - 0.008 * v, { n: 7, nv: 7 });
      for (const [ax, ay] of [[-22, -12], [-26, 4], [-14, 18], [12, 14]]) m.tube([f(586 + dx, 536, s * 0.17), f(586 + dx + ax * 0.6, 536 + ay * 0.5, s * 0.22), f(586 + dx + ax, 536 + ay + 3, s * 0.18)], (v) => 0.026 * (1 - v) + 0.003, { n: 6, nv: 6, k: 7 });
    }
    return m.done();
  }

  /* Cánh: gốc toạ độ ở vai. Lông xếp ba lớp từ ngoài vào, lớp trong nằm trên */
  const WINGS = [
    { at: [548, 426, 0.17], arm: [[0, 0], [22, -52], [64, -98], [118, -140]], tips: [[212, -206], [226, -170], [222, -132], [210, -98], [194, -66], [172, -38], [146, -14], [116, 4], [84, 14], [56, 16]], s: 1 },
    { at: [566, 404, -0.15], arm: [[0, 0], [-10, -54], [-2, -106], [12, -150]], tips: [[18, -236], [42, -218], [60, -188], [72, -156], [80, -122], [82, -90], [76, -60], [62, -34], [44, -14]], s: -1 },
  ];
  function wing(D, W) {
    const m = mesher(D), P = (a, z) => [a[0] / 150, -a[1] / 150, z], s = W.s;
    const cv = new THREE.CatmullRomCurve3(W.arm.map((a) => new THREE.Vector3(...P(a, 0))), false, 'centripetal'), n = W.tips.length;
    [[1, 0.115, 0], [0.64, 0.088, 0.045], [0.38, 0.066, 0.085]].forEach(([len, w, z], layer) => {
      const cnt = n + layer * 2;
      for (let i = 0; i < cnt; i++) {
        const g = i / (cnt - 1), a = cv.getPoint(1 - g * 0.96), x = g * (n - 1), k = min(n - 2, floor(x)), T = W.tips[k].map((v, c) => v + (W.tips[k + 1][c] - v) * (x - k));
        const e = P(T, 0), dx = (e[0] - a.x) * len, dy = (e[1] - a.y) * len, bow = 0.13 * (1 - g * 1.5), zz = s * (z + 0.012 * i * (layer ? 0.4 : 1));
        m.blade([[a.x, a.y, zz], [a.x + dx * 0.35 + dy * bow, a.y + dy * 0.35 - dx * bow, zz + s * 0.045], [a.x + dx * 0.72 + dy * bow * 0.7, a.y + dy * 0.72 - dx * bow * 0.7, zz + s * 0.035], [a.x + dx, a.y + dy, zz - s * 0.01]],
          feather(w * (1 - 0.25 * g)), { n: layer ? 11 : 18, k: 2, nrm: [0, 0, s], cup: 0.35 });
      }
    });
    m.tube(W.arm.map((a) => P(a, s * 0.09)), (v) => 0.062 * (1 - 0.8 * v), { n: 18, k: 0, flat: 0.6 }); // xương cánh
    return m.done();
  }

  function phoenixTail(D) {
    const m = mesher(D);
    // lông có mắt: nhánh chính của mẫu, thêm hai cọng lót phía sau cho dày
    const plumes = [
      [[660, 474, 0.05], [722, 484, 0.16], [768, 538, 0.22], [776, 602, 0.24], [750, 655, 0.22], [700, 690, 0.16], [634, 712, 0.08], 1],
      [[655, 468, 0], [742, 478, 0.08], [812, 545, 0.12], [842, 640, 0.14], [830, 730, 0.14], [796, 800, 0.12], [752, 868, 0.06], 1.06],
      [[655, 462, -0.06], [765, 468, -0.05], [852, 528, -0.04], [908, 606, -0.02], [932, 680, 0], [936, 736, 0.02], [918, 800, 0.02], 1],
      [[655, 470, -0.1], [725, 490, -0.12], [780, 570, -0.16], [792, 660, -0.2], [752, 742, -0.24], [700, 790, -0.26], [648, 818, -0.28], 0.82],
      [[655, 464, -0.12], [755, 474, -0.16], [840, 560, -0.22], [882, 670, -0.26], [886, 770, -0.28], [866, 850, -0.3], [836, 912, -0.32], 0.82],
    ];
    plumes.forEach((p, k) => {
      const s = p.pop();
      const w = (v) => s * (v < 0.36 ? 0.028 + 0.02 * v : v < 0.77
        ? 0.035 + 0.12 * pow(sin(PI * span(v, 0.34, 0.79)), 0.85) * (0.74 + 0.26 * (1 - ((v - 0.36) * 9.5) % 1))
        : 0.05 + 0.135 * pow(sin(PI * pow(span(v, 0.77, 1.0), 0.72)), 0.9)) * (v > 0.985 ? 0.35 : 1);
      m.blade(p.map(([x, y, z]) => f(x, y, z)), w, { n: 84, k: 3, sw: 0.028, ph: k * 1.1, cup: 0.3 });
    });
    // tơ đuôi mảnh, cong vút
    const S = [[[770, 424], [742, 412], [772, 408]], [[762, 436], [800, 446], [832, 434]], [[772, 444], [830, 470], [872, 456]], [[780, 452], [872, 508], [940, 508]], [[790, 468], [880, 540], [948, 560]],
      [[770, 470], [842, 530], [900, 560]], [[700, 520], [690, 575], [668, 596]], [[712, 524], [722, 600], [684, 632]], [[722, 520], [745, 610], [702, 652]], [[700, 510], [672, 560], [640, 566]],
      [[740, 520], [790, 640], [764, 716]], [[752, 510], [815, 620], [800, 690]], [[690, 512], [664, 540], [646, 540]], [[765, 495], [862, 590], [872, 650]], [[780, 480], [890, 600], [905, 664]]];
    S[0] = [[715, 428], [748, 416], [778, 412]];
    S.forEach((c, k) => m.blade([[655, 466], ...c.map((p) => p)].map(([x, y], i) => f(x + (i === 1 ? -14 : 0), y, 0.12 * sin(k * 2.1) * (i / 3) + 0.03)), (v) => 0.034 * pow(1 - v, 0.7) + 0.005, { n: 22, sw: 0.05, ph: k * 0.7, cup: 0.6 }));
    // lông phủ gốc đuôi
    for (let k = 0; k < 9; k++) { const a = -0.62 + k * 0.17; m.blade([f(618, 462, 0.16), f(650 + 8 * cos(a), 464 + 26 * a, 0.22), f(690, 468 + 62 * a, 0.2), f(724 - 8 * abs(a), 476 + 104 * a, 0.12)], feather(0.06), { n: 11, k: 2, sw: 0.02, ph: k }); }
    return m.done();
  }

  /* Tông nền (config.js → effects.opening.tone): 'xanh' hợp thiệp sky blue · 'luc-bao' đúng bìa mẫu. Màu ở không gian tuyến tính */
  const TONES = {
    xanh: { a: [0.075, 0.170, 0.270], b: [0.018, 0.050, 0.088], glow: [0.055, 0.085, 0.10], ink: [0.010, 0.030, 0.055], bounce: [0.012, 0.040, 0.075] },
    'luc-bao': { a: [0.012, 0.098, 0.062], b: [0.002, 0.020, 0.014], glow: [0.035, 0.085, 0.04], ink: [0.012, 0.05, 0.034], bounce: [0.008, 0.06, 0.04] },
  };

  /* ---------- VẬT LIỆU: vàng sâm-panh ép kim, nét khắc thẫm theo tông nền ---------- */
  const VERT = (body) => `
    attribute float aK; uniform float uT, uWind;
    varying vec3 vN, vP, vO; varying vec2 vUv; varying float vK;
    ${body ? `attribute float aU; uniform vec3 uSp[${NS}]; uniform vec3 uSn[${NS}];`
      : 'attribute vec2 aSw; uniform float uBend;'}
    void main(){
      vUv = uv; vK = aK;
      ${body ? `
      float x = clamp(aU, 0.0, 1.0) * float(${NS - 1}); int i = int(min(floor(x), float(${NS - 2}))); float t = x - float(i);
      vec3 b = uSp[i], c = uSp[i + 1], a = i > 0 ? uSp[i - 1] : 2.0 * b - c, d = i < ${NS - 2} ? uSp[i + 2] : 2.0 * c - b;
      vec3 k1 = c - a, k2 = 2.0 * a - 5.0 * b + 4.0 * c - d, k3 = 3.0 * b - a - 3.0 * c + d;
      vec3 S = 0.5 * (2.0 * b + k1 * t + k2 * t * t + k3 * t * t * t);
      vec3 T = normalize(k1 + 2.0 * k2 * t + 3.0 * k3 * t * t);
      vec3 N = mix(uSn[i], uSn[i + 1], t); N = normalize(N - T * dot(N, T)); vec3 B = cross(T, N);
      vec3 p = S + T * position.x + N * position.y + B * position.z, n = T * normal.x + N * normal.y + B * normal.z;`
      : `
      vec3 p = position, n = normal; float s = aSw.x * uWind;
      p += s * vec3(0.6 * sin(uT * 1.9 + aSw.y), sin(uT * 2.3 + aSw.y + 1.0), 1.3 * cos(uT * 1.7 + aSw.y));
      p.z += uBend * dot(p.xy, p.xy); n = normalize(n - vec3(2.0 * uBend * p.xy * n.z, 0.0));`}
      vO = p; vN = normalize(normalMatrix * n);
      vec4 mv = modelViewMatrix * vec4(p, 1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv;
    }`;
  const FRAG = `
    precision highp float;
    uniform float uDis, uGlow; uniform vec3 uTint, uInk, uBounce;
    varying vec3 vN, vP, vO; varying vec2 vUv; varying float vK;
    float h31(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
    vec3 bump(vec3 n, vec3 p, vec2 q, vec2 dh){ vec3 sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1);
      return normalize(abs(d) * n - sign(d) * (dot(dh, dFdx(q)) * r1 + dot(dh, dFdy(q)) * r2)); }
    /* vảy lợp: hàng gần đầu đè lên hàng sau. Trả về (mép 0..1, độ dốc theo q) */
    vec3 scales(vec2 q, vec2 sz, float amp){ vec2 g = q / sz; float row = floor(g.x);
      for (int r = 1; r >= 0; r--) { float w = row - float(r); vec2 c = vec2(g.x - w, fract(g.y + 0.5 * mod(w, 2.0)) - 0.5), m = c / vec2(1.6, 0.56); float d = length(m);
        if (d < 1.0 || r == 0) return vec3(d, -2.0 * amp * c / (vec2(1.6, 0.56) * vec2(1.6, 0.56)) / sz); }
      return vec3(1.0, 0.0, 0.0); }
    float ln(float d, float w){ float a = fwidth(d) + 1e-5; return 1.0 - smoothstep(w - a, w + a, abs(d)); }
    void main(){
      float dis = noise(vO * 7.0) * 0.7 + noise(vO * 23.0) * 0.3, cut = uDis * 1.15 - 0.08;
      if (dis < cut) discard;
      vec3 v = normalize(-vP), n = normalize(vN); if (dot(n, v) < 0.0) n = -n;
      float ink = 0.0; vec2 dh = vec2(0.0); float tone = 1.0; vec2 q = vUv; int k = int(vK + 0.5);
      if (k == 1) {                                   // thân rồng: vảy lưng, bản bụng, rãnh ngăn
        float a = abs(q.y);
        if (a > 1.95) { float c = fract(q.x / 0.17); dh.x = -0.055 * smoothstep(0.55, 1.0, c) + 0.03 * (1.0 - smoothstep(0.0, 0.3, c)); ink = (smoothstep(0.86, 0.95, c) * (1.0 - smoothstep(0.985, 1.0, c))) * smoothstep(1.95, 2.2, a); tone = 1.16; }
        else { vec3 e = scales(q, vec2(0.125, 0.44), 0.03); dh = e.yz; ink = smoothstep(0.84, 0.98, e.x) * 0.8; tone = 1.04 - 0.3 * smoothstep(0.5, 1.0, e.x); }
        ink = max(ink, ln(a - 1.95, 0.07));
      } else if (k == 2 || k == 3) {                  // lông vũ
        float x = abs(q.x), barb = q.y * (k == 3 ? 46.0 : 15.0) - x * (k == 3 ? 1.4 : 1.6);
        float fw = fwidth(barb), fade = 1.0 - smoothstep(0.16, 0.5, fw), fr = k == 3 ? 46.0 : 15.0;
        dh = 0.0035 * 6.2832 * cos(barb * 6.2832) * vec2(-1.5 * sign(q.x), fr) * fade * smoothstep(0.05, 0.3, x);
        ink = max(smoothstep(0.80, 0.98, x) * 0.85, smoothstep(0.30 + fw, 0.30, abs(fract(barb) - 0.5) + 0.22) * smoothstep(0.1, 0.5, x) * fade * 0.42);
        tone = 0.72 + 0.36 * smoothstep(0.0, 0.45, q.y);
        float stem = k == 3 ? 0.10 * smoothstep(0.90, 0.86, q.y) : 0.075 * (1.0 - q.y);
        ink = max(ink, ln(q.x, stem) * step(0.001, stem));
        if (k == 3) { vec2 e = vec2(q.x * 0.17, (q.y - 0.9) * 2.9); float d = length(e);
          if (d < 0.1) { ink = max(smoothstep(0.045, 0.055, d) * smoothstep(0.095, 0.085, d), 0.0); dh = vec2(0.0); tone = 1.3; } }
      } else if (k == 4) { ink = max(ln(q.x, 0.10 * (1.0 - q.y)) * 0.6, smoothstep(0.68, 0.96, abs(q.x)) * 0.9 * (1.0 - 0.6 * q.y)); tone = 0.62 + 0.5 * smoothstep(0.0, 0.5, q.y); }
      else if (k == 6) {                              // lông ngực
        vec3 e = scales(q, vec2(0.12, 0.42), 0.028);
        float on = smoothstep(0.42, 0.75, q.x); dh = e.yz * on; ink = smoothstep(0.84, 0.98, e.x) * 0.7 * on; tone = 1.06 - 0.25 * smoothstep(0.5, 1.0, e.x) * on;
      } else if (k == 8) { vec3 e = scales(vec2(1.0 - q.x, q.y), vec2(0.075, 0.36), 0.016); float on = smoothstep(0.15, 0.8, sin(q.y)) * smoothstep(0.5, 0.36, q.x); dh = e.yz * on * vec2(-1.0, 1.0); ink = smoothstep(0.84, 0.98, e.x) * 0.6 * on;
      } else if (k == 7) tone = 1.22;
      n = bump(n, vP, q, dh);
      vec3 L = normalize(vec3(-0.45, 0.75, 0.62)), L2 = normalize(vec3(0.8, 0.1, 0.35)), r = reflect(-v, n);
      float nv = max(dot(n, v), 0.0), d = max(dot(n, L), 0.0);
      vec3 alb = uTint * tone, c = alb * (0.07 + 0.62 * d * d + 0.10 * max(dot(n, L2), 0.0));
      c += alb * (0.22 * smoothstep(-0.1, 0.95, r.y) + 1.15 * pow(max(dot(r, L), 0.0), 7.0) + 0.5 * pow(max(dot(r, L2), 0.0), 6.0));
      c += vec3(1.0, 0.90, 0.66) * 0.55 * pow(max(dot(r, L), 0.0), 48.0);
      c += uBounce * max(-r.y, 0.0);
      vec3 dark = uInk;
      if (k == 5) c = dark * (0.5 + 0.6 * d) + 0.25 * pow(max(dot(r, L), 0.0), 40.0);
      ink = max(ink, smoothstep(0.30, 0.12, nv) * 0.8);
      c = mix(c, dark, clamp(ink, 0.0, 1.0) * 0.92);
      c += vec3(1.0, 0.78, 0.4) * (uGlow * 0.25 + 2.2 * step(0.001, uDis) * smoothstep(0.09, 0.0, dis - cut));
      gl_FragColor = vec4(c, 1.0);
    }`;

  function longPhung(canvas, opt) {
    const { THREE } = window;
    if (!THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
    const low = (navigator.hardwareConcurrency || 8) <= 4;
    const D = low ? 0.7 : 1;
    renderer.setPixelRatio(min(low ? 1.25 : 2, devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    const op = (window.CONFIG && window.CONFIG.effects && window.CONFIG.effects.opening) || {}, tone = TONES[op.tone] || TONES.xanh;
    const vec = (a) => ({ value: new THREE.Vector3(...a) }), uInk = vec(tone.ink), uBounce = vec(tone.bounce);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 80);
    const trash = [renderer], keep = (o) => { trash.push(o); return o; };

    /* Nền giấy, nhận bóng đổ mềm của khối vàng */
    const shade = renderer.setRenderTarget ? keep(new THREE.WebGLRenderTarget(4, 4)) : null;
    const bgU = { uA: { value: 1 }, uGlow: { value: 0 }, uC: { value: new THREE.Vector2(0, 0.1) }, uS: { value: shade && shade.texture }, uH: { value: 844 }, uOn: { value: shade ? 1 : 0 }, uCa: vec(tone.a), uCb: vec(tone.b), uCg: vec(tone.glow) };
    const bg = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: bgU,
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.999,1.0); }',
      fragmentShader: `varying vec2 v; uniform float uA,uGlow,uH,uOn; uniform vec2 uC; uniform vec3 uCa,uCb,uCg; uniform sampler2D uS;
        float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
        void main(){
          vec2 q=vec2(v.x*uA,v.y); float d=length((q-vec2(-0.12,0.28))*vec2(0.8,0.62));
          vec3 c=mix(uCa,uCb,smoothstep(0.0,1.15,d));
          vec2 g=q*uH*0.5; float fib=n2(g*vec2(0.9,0.28))*0.5+n2(g*vec2(0.3,0.95))*0.5; c*=0.86+0.28*fib;
          float e=length((v-uC)*vec2(uA,1.0)); c+=uCg*uGlow*exp(-e*e*7.0);
          if(uOn>0.5){ vec2 u=v*0.5+0.5+vec2(-0.020/uA,0.024); float s=0.0;
            for(int i=0;i<16;i++){ float a=float(i)*2.39996, r=0.0046*sqrt(float(i)+0.5); s+=texture2D(uS,u+vec2(cos(a)/uA,sin(a))*r).a; }
            c*=1.0-0.62*s/16.0; }
          gl_FragColor=vec4(c,1.0); }`,
    })));
    bg.frustumCulled = false; bg.renderOrder = -10;
    scene.add(bg);

    /* Vật liệu */
    const G = { uT: { value: 0 }, uDis: { value: 0 }, uGlow: { value: 0 } };
    const spP = new Float32Array(NS * 3), spN = new Float32Array(NS * 3);
    const mat = (tint, wind, bend, body) => keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, vertexShader: VERT(body), fragmentShader: FRAG,
      uniforms: { uT: G.uT, uDis: G.uDis, uGlow: G.uGlow, uTint: { value: new THREE.Vector3(...tint) }, uInk, uBounce, uWind: wind, uBend: bend || { value: 0 }, ...(body ? { uSp: { value: spP }, uSn: { value: spN } } : {}) },
    }));
    const GOLD = [0.86, 0.52, 0.19], PALE = [0.92, 0.62, 0.28], dWind = { value: 1 }, pWind = { value: 1 }, bends = [{ value: 0 }, { value: 0 }];
    const mDragon = mat(GOLD, dWind), mPhoenix = mat(PALE, pWind);
    const solids = [];
    const add = (geo, m, parent) => { const o = new THREE.Mesh(keep(geo), m); o.frustumCulled = false; parent.add(o); solids.push(o); return o; };

    const dragon = new THREE.Group(), phoenix = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    scene.add(dragon); scene.add(phoenix); dragon.add(head); dragon.add(tail);
    const bodyMesh = add(dragonBody(D), mat(GOLD, dWind, null, true), dragon);
    const [gHead, gJaw] = dragonHead(D);
    add(gHead, mDragon, head);
    const jaw = add(gJaw, mDragon, head);
    jaw.position.set(0.14, -0.13, 0);
    head.scale.setScalar(HS);
    add(dragonTail(D), mDragon, tail);
    const LEGS = [[0.145, -1, 1, 0], [0.12, 1, 0.8, -0.42], [0.315, -1, 0.95, 0], [0.545, -1, 0.72, 0]].map(([u, dir, k, dz]) => {
      const g = new THREE.Group(); dragon.add(g); add(dragonLeg(D, dir, k), mDragon, g).position.z = dz; return { u, g };
    });
    add(phoenixBody(D), mPhoenix, phoenix);
    const tailMesh = add(phoenixTail(D), mPhoenix, phoenix);
    const wings = WINGS.map((W, i) => { const o = add(wing(D, W), mat(PALE, pWind, bends[i]), phoenix); o.position.set(...f(...W.at)); return o; });
    const flapAxis = new THREE.Vector3(0.93, -0.36, 0).normalize();

    /* Chữ lồng L & H dập nổi, nằm giữa râu rồng và đuôi phượng */
    let dead = false;
    const mU = { uM: { value: null }, uP: { value: 0 }, uFade: { value: 1 } };
    const mono = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.3, 2.3)), keep(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: mU,
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `varying vec2 u; uniform sampler2D uM; uniform float uP,uFade; float g(vec2 o){ return texture2D(uM,u+o).a; }
        void main(){ float a=g(vec2(0.0)); float e=0.0045; vec2 d=vec2(g(vec2(e,0))-g(vec2(-e,0)),g(vec2(0,e))-g(vec2(0,-e)));
          vec3 n=normalize(vec3(-d*0.9,1.0)); float k=max(dot(n,normalize(vec3(-0.45,0.75,0.62))),0.0);
          float x=u.x*0.8+(1.0-u.y)*0.2, sweep=smoothstep(x-0.02,x+0.14,uP*1.2), hot=exp(-pow((x-uP*1.2+0.06)*11.0,2.0))*step(uP,0.999);
          vec3 c=vec3(0.74,0.53,0.27)*(0.2+1.1*k)+vec3(1.0,0.9,0.7)*0.5*pow(k,14.0)+vec3(1.0,0.8,0.45)*hot*1.6;
          a*=sweep*uFade; if(a<0.004) discard; gl_FragColor=vec4(c,a); }`,
    })));
    mono.visible = false; mono.renderOrder = 5;
    scene.add(mono);
    const drawMono = () => {
      if (dead) return;
      const c = document.createElement('canvas'), x = c.getContext('2d'), names = App.names || [], ini = (p, d) => ((p && p.name) || p || d).toString().trim().split(/\s+/).pop()[0] || d;
      c.width = c.height = 1024; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineJoin = 'round';
      for (const [c1, a, b, z] of [[ini(names[0], 'L'), 270, 360, 430], ['&', 446, 511, 206], [ini(names[1], 'H'), 597, 670, 430]]) { x.font = `${z}px pinyon, cursive`; x.fillText(c1, a, b); x.strokeText(c1, a, b); }
      const tx = keep(new THREE.CanvasTexture(c)); tx.anisotropy = 4;
      mU.uM.value = tx; mono.visible = true;
    };
    if (typeof document !== 'undefined') Promise.resolve(document.fonts && document.fonts.load('560px pinyon', 'LH&')).then(drawMono, drawMono);

    /* Bụi kim: lúc thường ẩn trong khối, cuối cảnh bay ra tụ thành vệt sáng */
    const n = low ? 3200 : 6500, pos = new Float32Array(n * 3), from = new Float32Array(n * 3), beam = new Float32Array(n * 3), alpha = new Float32Array(n), sd = new Float32Array(n);
    const rnd = Math.random;
    for (let i = 0; i < n; i++) sd[i] = rnd();
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aA', new THREE.BufferAttribute(alpha, 1));
    geo.setAttribute('s', new THREE.BufferAttribute(sd, 1));
    const uPx = { value: 1 };
    const PFRAG = 'varying vec3 vC; varying float vO; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); a=a*a*0.8+smoothstep(0.2,0.05,d)*0.5; gl_FragColor=vec4(vC*a*vO,a*vO); }';
    const points = new THREE.Points(geo, keep(new THREE.ShaderMaterial({
      uniforms: { uT: G.uT, uPx }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fragmentShader: PFRAG,
      vertexShader: `attribute float s,aA; uniform float uT,uPx; varying vec3 vC; varying float vO; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv;
        gl_PointSize=min(26.0,uPx*(0.6+0.8*fract(s*17.0))/-mv.z); vC=mix(vec3(1.0,0.72,0.34),vec3(1.0,0.93,0.74),fract(s*31.0)); vO=aA*(0.6+0.4*sin(uT*6.0+s*90.0)); }`,
    })));
    points.frustumCulled = false; points.visible = false; points.renderOrder = 8;
    scene.add(points);

    /* Vệt bụi vàng rơi theo đuôi và cánh phượng lúc liệng xuống, toả thêm một vòng khi vừa đáp */
    const tn = low ? 420 : 1100, tp = new Float32Array(tn * 3), tv = new Float32Array(tn * 3), ta = new Float32Array(tn), tl = new Float32Array(tn), ts = new Float32Array(tn);
    for (let i = 0; i < tn; i++) ts[i] = rnd();
    const tg = keep(new THREE.BufferGeometry());
    tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
    tg.setAttribute('aA', new THREE.BufferAttribute(ta, 1));
    tg.setAttribute('s', new THREE.BufferAttribute(ts, 1));
    const trail = new THREE.Points(tg, keep(new THREE.ShaderMaterial({
      uniforms: { uT: G.uT, uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: PFRAG,
      vertexShader: `attribute float s,aA; uniform float uT,uPx; varying vec3 vC; varying float vO; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv;
        float b=fract(s*17.0); gl_PointSize=min(34.0,uPx*(0.8+2.0*b*b*b)/-mv.z); vC=mix(vec3(1.0,0.72,0.34),vec3(1.0,0.93,0.74),fract(s*31.0)); vO=aA*(0.65+0.35*sin(uT*8.0+s*90.0)); }`,
    })));
    trail.frustumCulled = false; trail.renderOrder = 7;
    scene.add(trail);
    let ti = 0, owed = 0, landed = false;
    const spark = (vx, vy, vz, life) => { const j = ti * 3; tp[j] = v3.x; tp[j + 1] = v3.y; tp[j + 2] = v3.z; tv[j] = vx; tv[j + 1] = vy; tv[j + 2] = vz; tl[ti] = life; ti = (ti + 1) % tn; };
    function trailStep(dt) {
      const far = phoenixFar();
      if (t > TL.landA && far > 0.015) {
        phoenix.updateMatrixWorld(true);
        owed += dt * (low ? 170 : 430) * min(1, 0.3 + far * 2.2);
        for (; owed >= 1; owed--) {
          const o = rnd() < 0.7 ? tailMesh : wings[rnd() < 0.5 ? 0 : 1], a = o.geometry.attributes.position, k = floor(rnd() * a.count);
          v3.set(a.getX(k), a.getY(k), a.getZ(k)).applyMatrix4(o.matrixWorld);
          spark((rnd() - 0.5) * 0.35, 0.1 - rnd() * 0.35, (rnd() - 0.5) * 0.3, 1.1 + rnd() * 1.1);
        }
      } else if (!landed && t > TL.landA) {
        landed = true;
        for (let i = 0; i < (low ? 60 : 150); i++) {
          const a = rnd() * PI * 2, v = 1.1 + rnd() * 0.9;
          v3.set(cos(a) * 0.5, sin(a) * 0.5, 0.1).applyMatrix4(phoenix.matrixWorld);
          spark(cos(a) * v, sin(a) * v, (rnd() - 0.5) * 0.4, 0.9 + rnd() * 0.8);
        }
      }
      const drag = Math.exp(-1.5 * dt);
      for (let i = 0; i < tn; i++) {
        if (tl[i] <= 0) { ta[i] = 0; continue; }
        const j = i * 3; tl[i] -= dt; tv[j] *= drag; tv[j + 1] = tv[j + 1] * drag - 0.4 * dt; tv[j + 2] *= drag;
        tp[j] += (tv[j] + 0.12 * sin(st.time * 2 + ts[i] * 40)) * dt; tp[j + 1] += tv[j + 1] * dt; tp[j + 2] += tv[j + 2] * dt;
        ta[i] = clamp(tl[i] / 0.9);
      }
      tg.attributes.position.needsUpdate = true;
      tg.attributes.aA.needsUpdate = true;
    }

    /* Bụi sáng lơ lửng */
    const dn = low ? 90 : 170, dp = new Float32Array(dn * 3), ds = new Float32Array(dn);
    for (let i = 0; i < dn; i++) { dp.set([(rnd() - 0.5) * 16, (rnd() - 0.5) * 18, 2 - rnd() * 7], i * 3); ds[i] = 0.4 + rnd() * 0.8; }
    const dg = keep(new THREE.BufferGeometry());
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    dg.setAttribute('s', new THREE.BufferAttribute(ds, 1));
    const dust = new THREE.Points(dg, keep(new THREE.ShaderMaterial({
      uniforms: { uT: G.uT, uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: PFRAG,
      vertexShader: `attribute float s; uniform float uT,uPx; varying vec3 vC; varying float vO; void main(){ vec3 p=position; p.y=mod(p.y+uT*(0.1+0.1*fract(p.x*9.0))+9.0,18.0)-9.0; p.x+=sin(uT*0.4+p.z*3.0)*0.3;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*0.7*s/-mv.z; vC=vec3(1.0,0.86,0.56); vO=0.22+0.22*sin(uT*1.6+position.x*9.0); }`,
    })));
    dust.frustumCulled = false; dust.renderOrder = 6;
    scene.add(dust);

    /* Hậu kỳ: khử răng cưa + quầng sáng rất nhẹ ở chỗ bắt đèn */
    const composer = keep(new THREE.EffectComposer(renderer, keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: low ? 2 : 4 }))));
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = keep(new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.5, 0.95));
    composer.addPass(bloom);
    composer.addPass(new THREE.OutputPass());

    /* ---------- Sống lưng rồng ---------- */
    const cvA = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const M = 1600, tab = cvA.getSpacedPoints(M), len = cvA.getLength();
    const bodyLen = new THREE.CatmullRomCurve3(PATH.slice(0, BODY_END + 1).map((p) => new THREE.Vector3(...p)), false, 'centripetal').getLength();
    const LEAD = len - bodyLen;
    const st = { slide: 0, wave: 0, time: 0 };
    const raw = (arc) => { const x = clamp(arc / len) * M, i = min(M - 1, floor(x)), k = x - i, a = tab[i], b = tab[i + 1]; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k]; };
    function base(u) { // chưa có sóng: vị trí, tiếp tuyến, hướng lưng (luôn nằm trong mặt nhìn)
      const s = st.slide + u * bodyLen, P = raw(s), a = raw(max(0, s - 0.05)), b = raw(s + 0.05), T = V.norm(V.sub(b, a)), N = V.norm([T[1], -T[0], 0]);
      return { P, T, N };
    }
    function pt(u) {
      const { P, N } = base(clamp(u)), w1 = st.wave * (0.2 + 0.8 * u) * sin(2.1 * st.time - 7.5 * u), w2 = st.wave * (0.3 + u) * cos(1.6 * st.time - 6 * u);
      return { P: [P[0] + N[0] * w1, P[1] + N[1] * w1, P[2] + w2], N };
    }
    function spine(u) {
      const o = pt(u), a = pt(max(0, u - 0.008)), b = pt(min(1, u + 0.008)), T = V.norm(V.sub(b.P, a.P)), d = o.N[0] * T[0] + o.N[1] * T[1];
      const N = V.norm([o.N[0] - T[0] * d, o.N[1] - T[1] * d, -T[2] * d]);
      return { P: o.P, T, N, B: V.cross(T, N) };
    }
    const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), ax = [0, 1, 2].map(() => new THREE.Vector3());
    const setFrame = (g, P, X, Y) => { ax[0].set(...X); ax[1].set(...Y); ax[2].set(...V.cross(X, Y)); g.quaternion.setFromRotationMatrix(m4.makeBasis(...ax)); g.position.set(...P); };

    let t = 0, last = 0, raf = 0, words = 0, sealed = false, slow = 0, frames = 0, px = 0, py = 0, cx = 0, cy = 0, beat = 0, sown = false;
    let target = new THREE.Vector3(), dist = 14, hh = 6;
    const move = (e) => { px = e.clientX / (innerWidth || 1) - 0.5; py = e.clientY / (innerHeight || 1) - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    const phoenixFar = () => 1 - outC(span(t, TL.landA, TL.landB));
    function pose(dt) {
      const T = st.time;
      /* Rồng bơi dọc theo chính đường cuộn của mình rồi dừng êm, thân còn thở nhẹ */
      const sw = span(t, 0, TL.swim + 0.5), go = 1 - pow(1 - sw, 2.6), calm = sm(span(t, TL.swim - 1.1, TL.swim + 0.5));
      st.slide = LEAD * 0.62 * (1 - go);
      st.wave = 0.075 - 0.047 * calm;
      for (let i = 0; i < NS; i++) { const o = pt(i / (NS - 1)); spP.set(o.P, i * 3); spN.set(o.N, i * 3); }
      const h = spine(0);
      head.position.set(...h.P);
      const nod = 0.045 * sin(T * 1.3), ang = Math.atan2(-h.T[1], -h.T[0]);
      head.rotation.set(0, -0.3 - 0.05 * sin(T * 0.8), ang + (-0.15 + (HTILT - 0.43 + 0.15) * calm) + nod, 'ZYX');
      jaw.rotation.z = -0.27 - 0.07 * sin(T * 1.7) - 0.1 * sm(span(t, 2.7, 3.2)) * (1 - sm(span(t, 3.6, 4.4)));
      const e = spine(1); setFrame(tail, e.P, e.T, e.N);
      LEGS.forEach(({ u, g }, i) => {
        const o = spine(u), a = 0.3 * (1 - calm) * sin(T * 4 + i * 1.7) + 0.05 * sin(T * 1.4 + i), c = cos(a), s = sin(a), X = o.T.map((v) => -v);
        setFrame(g, o.P, X.map((v, k) => v * c + o.N[k] * s), o.N.map((v, k) => v * c - X[k] * s));
      });
      dWind.value = 1.9 - 0.9 * calm;

      /* Phượng lượn chữ S từ trên cao xuống ngang rồng, đập cánh mạnh, ngả người phanh lại rồi thong thả */
      const far = phoenixFar(), sway = -sin(PI * 2 * far) * far, brake = sin(PI * clamp(far / 0.22)) * (far < 0.22 ? 1 : 0);
      phoenix.position.set(FO[0] + pOff[0] + far - 1.7 * sway, FO[1] + pOff[1] + 7.2 * pow(far, 1.25) - 0.16 * brake + 0.045 * sin(T * 1.5), 0.9 * sin(PI * far) + 0.04 * sin(T * 1.1));
      phoenix.rotation.set(0.35 * far - 0.12 * brake, 0.7 * sway + 0.06 * sin(T * 0.7), -0.42 * sway - 0.1 * brake + 0.02 * sin(T * 1.5 + 1));
      beat += dt * (3.0 + 5.5 * min(1, far * 1.6));
      const s = sin(beat), stroke = s * (0.82 + 0.18 * s), amp = 0.2 + 0.42 * min(1, far * 1.5);
      wings.forEach((w, i) => {
        const k = i ? -1 : 1;
        w.quaternion.setFromAxisAngle(flapAxis, k * (0.2 + 0.1 * far + amp * stroke));
        bends[i].value = -k * (0.05 + (0.05 + 0.1 * amp) * sin(beat - 1.1)); // đầu cánh trễ nhịp
      });
      pWind.value = 1 + 1.3 * min(1, far * 1.5);
    }

    let pOff = [0, 0], dOff = [0, 0];
    const DS = 0.97, PS = 1, PX = 0.15, PY = -2.61; // hạ phượng từ khung bìa mẫu xuống ngang rồng
    function resize() {
      const w = innerWidth || canvas.clientWidth || 390, h = innerHeight || canvas.clientHeight || 844;
      renderer.setSize(w, h, false);
      const pr = renderer.getPixelRatio();
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      if (shade) shade.setSize(Math.round(w / h * 420), 420);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // rồng và phượng ngang hàng, đỉnh và đáy bằng nhau · màn ngang: tách rộng ra hai bên
      const wide = sm((camera.aspect - 0.7) / 0.9), short = h < 560 && camera.aspect > 1;
      dOff = [-0.95 * wide, 0]; pOff = [PX + 1.15 * wide, PY];
      dragon.position.set(dOff[0], dOff[1], 0); dragon.scale.setScalar(DS); phoenix.scale.setScalar(PS);
      mono.position.set(0.12 - 0.12 * wide, 1.75 - 4.0 * wide, 0.05); mono.scale.setScalar(0.95);
      const x0 = -3.1 + dOff[0], x1 = 3.2 + pOff[0], y0 = -4.75 + dOff[1], y1 = 2.5 - 1.3 * wide;
      const half = Math.tan((camera.fov * PI) / 360), tall = camera.aspect < 1;
      const top = tall ? 0.11 : 0.05, foot = tall ? 0.24 : short ? 0.3 : 0.24; // chừa nút Bỏ qua phía trên, chữ phía dưới
      dist = max(((x1 - x0) / 2) * 1.08 / (half * camera.aspect), (y1 - y0) / 2 / ((1 - top - foot) * half));
      hh = dist * half;
      target.set((x0 + x1) / 2, (y0 + y1) / 2 - hh * (foot - top) * (tall ? 0.8 : 1), 0);
      uPx.value = (pr * h * 0.05) / half;
      bgU.uA.value = camera.aspect; bgU.uH.value = h;
      for (let i = 0; i < n; i++) { beam[i * 3] = target.x + (rnd() + rnd() + rnd() - 1.5) * 0.07; beam[i * 3 + 1] = target.y + (rnd() * 2 - 1) * hh * 1.08; beam[i * 3 + 2] = (rnd() - 0.5) * 0.3; }
    }
    pose(0);
    resize();
    addEventListener('resize', resize);

    /* Gieo hạt trên bề mặt khối ngay trước khi tan */
    function sow() {
      sown = true;
      scene.updateMatrixWorld(true);
      const tot = solids.reduce((s, o) => s + o.geometry.attributes.position.count, 0);
      let i = 0;
      solids.forEach((o, k) => {
        const a = o.geometry.attributes, c = a.position.count, end = k === solids.length - 1 ? n : min(n, i + Math.round((n * c) / tot));
        for (; i < end; i++) {
          const j = floor(rnd() * c);
          if (o === bodyMesh) { const s = spine(a.aU.getX(j)), y = a.position.getY(j), z = a.position.getZ(j); v3.set(s.P[0] + s.N[0] * y + s.B[0] * z, s.P[1] + s.N[1] * y + s.B[1] * z, s.P[2] + s.N[2] * y + s.B[2] * z); }
          else v3.set(a.position.getX(j), a.position.getY(j), a.position.getZ(j));
          v3.applyMatrix4(o.matrixWorld);
          from[i * 3] = v3.x; from[i * 3 + 1] = v3.y; from[i * 3 + 2] = v3.z;
        }
      });
      points.visible = true;
    }

    function step(dt) {
      t += dt * (opt.speed || 1);
      G.uT.value += dt;
      st.time = G.uT.value;
      pose(dt);
      trailStep(dt);
      const morph = span(t, TL.morph, TL.done);
      if (morph > 0) {
        if (!sown) sow();
        for (let i = 0; i < n; i++) {
          const j = i * 3; let m = clamp(morph * 1.75 - sd[i] * 0.75); const born = sm(m * 7); m = m * m * (3 - 2 * m);
          const w = m * (1 - m) * 2.2, r = sd[i] * 44 + st.time * 1.5;
          pos[j] = from[j] + (beam[j] - from[j]) * m + cos(r) * w;
          pos[j + 1] = from[j + 1] + (beam[j + 1] - from[j + 1]) * m + sin(sd[i] * 71) * w;
          pos[j + 2] = from[j + 2] + (beam[j + 2] - from[j + 2]) * m + sin(r) * w;
          alpha[i] = born * 0.9;
        }
        geo.attributes.position.needsUpdate = true;
        geo.attributes.aA.needsUpdate = true;
      }
      G.uDis.value = span(morph, 0, 0.62);
      for (const o of solids) o.visible = morph < 0.63;
      mU.uP.value = inOut(span(t, TL.monoA, TL.monoB));
      mU.uFade.value = 1 - sm(morph * 2.4);
      const flash = sm(span(t, TL.monoA, TL.monoA + 0.5)) * (1 - sm(span(t, TL.monoB, TL.monoB + 1)));
      G.uGlow.value = 0.25 * flash;
      bloom.strength = 0.16 + 0.12 * flash + 0.4 * sm(morph);
      bgU.uGlow.value = (0.35 * mU.uP.value + 0.4 * flash) * (1 - 0.7 * morph);

      // máy quay lượn quanh khối cho thấy chiều sâu, về chính diện trước khi tan
      const still = 1 - sm(span(t, TL.morph - 0.6, TL.morph + 0.5));
      cx += (px - cx) * min(1, dt * 4); cy += (py - cy) * min(1, dt * 4);
      const yaw = (-0.36 * (1 - inOut(span(t, 0, 4.6))) + 0.16 * sin(span(t, 4.2, 6.8) * PI) + cx * 0.4) * still;
      const pitch = (0.2 * (1 - inOut(span(t, 0, 4.4))) + 0.02 + cy * 0.16) * still, d = dist * (1.1 - 0.1 * inOut(span(t, 0, 4.4)));
      camera.position.set(target.x + sin(yaw) * d * cos(pitch), target.y + sin(pitch) * d, target.z + cos(yaw) * d * cos(pitch));
      camera.lookAt(target);
      v3.copy(mono.position).project(camera);
      if (Number.isFinite(v3.x)) bgU.uC.value.set(v3.x, v3.y);

      if (words < 1 && t > TL.w1) { words = 1; opt.onWords(0); }
      if (words < 2 && t > TL.w2) { words = 2; opt.onWords(1); }
      if (words < 3 && t > TL.w3) { words = 3; opt.onWords(2); }
      if (words < 4 && t > TL.done - 0.35) { words = 4; opt.onWords(-1); }
      if (!sealed && t >= TL.done) { sealed = true; opt.onDone(); }

      if (shade && bgU.uOn.value) { // lượt vẽ bóng: chỉ lấy hình bao của khối vàng
        const p = points.visible; bg.visible = dust.visible = trail.visible = points.visible = false;
        renderer.setRenderTarget(shade); renderer.render(scene, camera); renderer.setRenderTarget(null);
        bg.visible = dust.visible = trail.visible = true; points.visible = p;
      }
      composer.render();
    }
    function frame(now) {
      if (dead) return;
      const rawT = last ? (now - last) / 1000 : 0.016;
      last = now;
      if (rawT > 0.034 && rawT < 0.3) slow++;
      if (++frames === 50) { // máy yếu: hạ mật độ điểm ảnh, rồi bỏ quầng sáng và bóng đổ
        if (slow > 22 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); }
        else if (slow > 30) { bloom.enabled = false; bgU.uOn.value = 0; }
        frames = slow = 0;
      }
      step(min(0.1, max(0, rawT)));
      raf = requestAnimationFrame(frame);
    }
    return {
      start: () => { raf = requestAnimationFrame(frame); },
      skip: () => { t = max(t, TL.done); },
      seek: (s) => { while (t < s) step(1 / 30); },
      pause: () => { cancelAnimationFrame(raf); },
      dispose: () => {
        dead = true;
        cancelAnimationFrame(raf);
        removeEventListener('resize', resize);
        removeEventListener('pointermove', move);
        for (const o of trash.reverse()) o.dispose?.();
        renderer.forceContextLoss();
      },
    };
  }

  App.intro3d = (canvas, opt) => (opt.style === 'long-phung' ? longPhung(canvas, opt) : classic(canvas, opt));
})();
