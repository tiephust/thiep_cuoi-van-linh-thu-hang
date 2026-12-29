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
   Rồng ngọc bơi vào theo đường cuộn, phượng trắng bay xuống, cùng chầu viên minh châu
   giữa mây lành. Hình dựng hoàn toàn bằng hạt: mỗi hạt gắn vào một "xương"
   (sống lưng rồng, khung đầu, chân, cánh, lông đuôi) và được tính lại vị trí mỗi khung hình,
   nên thân rồng uốn lượn, râu bờm bay, cánh vỗ, đuôi phượng gợn sóng thật sự trong không gian.
   Mặt khuất của thân được làm tối để khối đọc ra đặc, không như đám mây trong suốt.
   Cuối cảnh tất cả hạt tan thành vệt sáng dọc đúng chỗ hai cánh cửa khép lại.
   ===================================================================== */
(function () {
  const classic = App.intro3d;
  const PI = Math.PI, TAU = PI * 2;
  const { sin, cos, sqrt, pow, abs, min, max } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const outC = (x) => 1 - pow(1 - clamp(x), 3);
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - pow(-2 * p + 2, 3) / 2);

  /* Mốc thời gian (giây) */
  // 0–2.5s rồng phượng quấn nhau cùng vươn lên · 2.5–3.0s kết đôi, minh châu bừng sáng
  // 3.0–4.6s bay thẳng ra hai bên không ngừng giữa chừng · tại chỗ vỗ cánh, uốn mình chầu ngọc tới 7.0s rồi tan thành vệt sáng
  const TL = { w1: 0.6, w2: 2.6, w3: 4.9, rise: 2.5, pair: 3.0, ignite: 2.9, sepA: 3.0, sepB: 4.6, flash: 2.9, morph: 7.0, done: 8.4 };

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const C = {
    jade: hex('#2a9d72'), jadeLt: hex('#72dcae'), jadeDk: hex('#156247'), mint: hex('#c6f3de'),
    cream: hex('#efe4bd'), gold: hex('#f0cf7e'), goldHi: hex('#fff0c4'), white: hex('#fffdf6'),
    celadon: hex('#b4e6cf'), cloud: hex('#7cc4a2'),
  };

  /* Hệ xương */
  const D_BODY = 0, D_HEAD = 1, D_JAW = 2, D_STRAND = 3, D_LEG = 4, D_TAIL = 5,
    P_BODY = 6, P_STRAND = 7, P_WING = 8, P_TAIL = 9, PEARL = 10, CLOUD = 11, P_NECK = 12;

  /* Đường đi của rồng (đầu -> đuôi -> lối vào). Đơn vị cảnh, minh châu ở gần (0, .3). */
  const PATH = [
    [-1.3, -0.42, 0.25], [-1.82, -0.68, 0.15], [-1.9, -1.3, 0.45], [-1.08, -1.95, 0.65], [-0.28, -2.05, 0.35],
    [0.35, -1.65, -0.15], [0.32, -1.05, -0.55], [-0.35, -0.86, -0.85], [-1.2, -1.05, -0.95], [-2.05, -1.6, -0.55],
    [-2.3, -2.42, 0.05], [-1.8, -3.05, 0.35], [-0.95, -3.22, 0.15],
    [-0.1, -3.4, -0.2], [0.9, -4.2, -0.4], [1.8, -5.6, -0.6], [2.6, -7.0, -0.8],
  ];
  const BODY_END = 12; // điểm cuối thân ở tư thế đứng
  const R = (u) => 0.06 + 0.19 * pow(1 - u, 0.65) * (0.82 + 0.3 * sm(u / 0.22)); // bán kính thân: đuôi thon chậm, khúc cuối vẫn mập
  const LEGS = [[0.14, 1], [0.15, -1], [0.57, 1], [0.58, -1]];

  /* Phượng: gốc PA, mặt hướng -x (về phía minh châu) */
  const PA = [1.4, 1.0, 0.05];
  const RUMP = [0.36, -0.2, 0];
  const PLUMES = [];
  for (let k = 0; k < 7; k++) {
    const c = abs(k - 3) / 3;
    PLUMES.push({ phi: -0.38 - 0.2 * k, L: 3.0 - 0.8 * c * c, z: (k - 3) * 0.3, ph: k * 0.9, eye: 0.8 - 0.04 * c, spiral: 0 });
  }
  PLUMES.push({ phi: -0.78, L: 3.6, z: 0.42, ph: 2.1, eye: 0, spiral: 1, thin: 1 });
  PLUMES.push({ phi: -0.98, L: 3.4, z: -0.4, ph: 4.4, eye: 0, spiral: -1, thin: 1 });

  function build(K, rand) {
    const S = { sys: [], p: [], col: [], size: [], delay: [], spawn: [] };
    const rnd = (a = 1, b = 0) => b + rand() * (a - b);
    const add = (sys, p, col, size = 1, delay = 0, spread = 0.5) => {
      S.sys.push(sys); S.p.push(p); S.col.push(col); S.size.push(size * rnd(1.15, 0.8)); S.delay.push(delay);
      const a = rnd(TAU), b = Math.acos(rnd(1, -1)), r = spread * rnd(1, 0.35);
      S.spawn.push([r * sin(b) * cos(a), r * sin(b) * sin(a), r * cos(b)]);
    };
    const n = (x) => Math.max(1, Math.round(x * K));
    const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');

    /* ---------- RỒNG: thân vảy ---------- */
    const RINGS = n(132);
    for (let i = 0; i < RINGS; i++) {
      const u = (i + 0.5) / RINGS, around = max(7, Math.round(18 * R(u) / 0.2 * (0.6 + 0.4 * K)));
      const du = 1 / RINGS, da = TAU / around;
      for (let j = 0; j < around; j++) {
        const a0 = (j + 0.5 * (i % 2)) * da;
        if (cos(a0) < -0.5) continue; // bụng làm riêng
        const top = cos(a0) > 0.35;
        for (let k = 0; k <= 5; k++) {
          const f = (k / 5) * PI;
          add(D_BODY, [u + du * 0.75 * sin(f), a0 + da * 0.5 * cos(f), 1.02, 0, 1], top ? (k === 0 || k === 5 ? C.jade : C.jadeLt) : C.jade, 0.85, u * 0.9, 0.35);
        }
        if (rand() < 0.6) add(D_BODY, [u + du * 0.35, a0, 1.0, 0, 1], C.jadeDk, 0.7, u * 0.9, 0.35);
      }
      // lõi thân: hạt mờ bên trong cho khối đặc, không rỗng
      for (let k = 0; k < around * 1.4; k++) add(D_BODY, [u + rnd(du, 0), rnd(TAU), 0.25 + 0.65 * sqrt(rand()), 0, 0], rand() < 0.5 ? C.jadeDk : C.jade, 0.95, u * 0.9, 0.35);
      // vảy bụng: những bản ngang màu kem
      if (i % 1 === 0) for (let k = 0; k <= 8; k++) add(D_BODY, [u, PI - 0.95 + (1.9 * k) / 8, 1.0, 0, 1], C.cream, 0.72, u * 0.9, 0.35);
      // đường viền sáng hai bên bụng và đường bên
      for (const s of [-1, 1]) {
        add(D_BODY, [u, PI + s * 1.02, 1.04, 0, 1], C.gold, 0.9, u * 0.9, 0.35);
        add(D_BODY, [u, s * PI * 0.5, 1.03, 0, 1], C.mint, 0.75, u * 0.9, 0.35);
      }
    }
    // vây lưng: gai lửa vuốt về phía đuôi
    for (let i = 2; i < RINGS - 2; i += 2) {
      const u = i / RINGS, h = (0.15 * (1 - 0.6 * u)) / R(u);
      const tip = [u + 0.012, 0, 1 + h, 0.07];
      for (let k = 0; k <= 6; k++) {
        const f = k / 6;
        add(D_BODY, [u - 0.004 + (tip[0] - u + 0.004) * f, 0, 1 + h * f * (1 - 0.15 * f), tip[3] * f * f, 0], C.gold, 0.85, u * 0.9, 0.35);
        add(D_BODY, [u + 0.009 + (tip[0] - u - 0.009) * f, 0, 1 + h * f * 0.92, tip[3] * f, 0], C.goldHi, 0.7, u * 0.9, 0.35);
      }
    }

    /* ---------- RỒNG: đầu (khung đầu: x tới, y lên, z ngang) ---------- */
    const ell = (sys, c, r, cnt, col, size = 0.85, rot = 0, cut = null) => {
      for (let i = 0; i < n(cnt); i++) {
        const z = rnd(1, -1), a = rnd(TAU), q = sqrt(1 - z * z);
        let x = q * cos(a), y = q * sin(a);
        if (cut && !cut(x, y, z)) continue;
        let nx = x / r[0], ny = y / r[1], nz = z / r[2];
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        let px = x * r[0], py = y * r[1];
        if (rot) { const cr = cos(rot), sr = sin(rot); [px, py] = [px * cr - py * sr, px * sr + py * cr]; [nx, ny] = [nx * cr - ny * sr, nx * sr + ny * cr]; }
        add(sys, [c[0] + px, c[1] + py, c[2] + z * r[2], nx, ny, nz], typeof col === 'function' ? col(x, y, z) : col, size, 0, 0.4);
      }
    };
    const line = (sys, pts, cnt, col, size = 0.9, extra = null) => {
      const cv = curve(pts), m = n(cnt);
      for (let i = 0; i <= m; i++) {
        const f = i / m, p = cv.getPoint(f);
        add(sys, extra ? [p.x, p.y, p.z, ...extra(f)] : [p.x, p.y, p.z, 0, 0, 0], typeof col === 'function' ? col(f) : col, size, 0, 0.4);
      }
    };
    const strand = (sys, pts, cnt, col, amp, ph, size = 0.85) => {
      const cv = curve(pts), m = n(cnt);
      for (let i = 0; i <= m; i++) {
        const f = i / m, p = cv.getPoint(f);
        add(sys, [p.x, p.y, p.z, f, amp, ph], typeof col === 'function' ? col(f) : col, size * (1 - 0.45 * f), 0, 0.4);
      }
    };
    const headCol = (x, y) => (y > 0.25 ? C.jadeLt : C.jade);
    ell(D_HEAD, [0.1, 0.05, 0], [0.21, 0.17, 0.17], 520, headCol);
    ell(D_HEAD, [0.43, 0.03, 0], [0.3, 0.085, 0.115], 460, headCol);
    ell(D_HEAD, [0.71, 0.075, 0], [0.07, 0.06, 0.095], 130, C.cream, 0.8);
    for (const s of [-1, 1]) {
      // lỗ mũi xoắn
      for (let i = 0; i < n(30); i++) { const f = i / n(30), a = f * TAU * 1.6, r = 0.045 * (1 - f * 0.7); add(D_HEAD, [0.73 + r * cos(a) * 0.6, 0.1 + r * sin(a), s * 0.075, 0, 0, 0], C.gold, 0.7, 0, 0.4); }
      line(D_HEAD, [[0.74, -0.03, s * 0.07], [0.5, -0.045, s * 0.115], [0.16, -0.04, s * 0.13]], 40, C.mint, 0.85);
      for (let k = 0; k < 9; k++) { const x = 0.68 - k * 0.055; line(D_HEAD, [[x, -0.035, s * (0.08 + k * 0.004)], [x - 0.008, -0.07, s * (0.08 + k * 0.004)]], 3, C.white, 0.6); }
      line(D_HEAD, [[0.63, -0.03, s * 0.075], [0.635, -0.1, s * 0.07], [0.61, -0.16, s * 0.065]], 10, C.white, 0.95); // nanh trên
      // mày rậm + túm lửa
      line(D_HEAD, [[0.2, 0.15, s * 0.1], [0.3, 0.17, s * 0.12], [0.43, 0.11, s * 0.115]], 26, C.goldHi, 1.05);
      for (let k = 0; k < 4; k++) strand(D_STRAND, [[0.3 - k * 0.05, 0.16, s * 0.11], [0.18 - k * 0.05, 0.3 + k * 0.02, s * (0.15 + k * 0.02)], [0.0 - k * 0.06, 0.34 + k * 0.03, s * (0.18 + k * 0.02)], [-0.08 - k * 0.07, 0.27, s * (0.2 + k * 0.02)]], 16, C.cream, 0.05, k + s);
      // mắt vàng
      const ex = 0.33, ey = 0.085, ez = s * 0.13;
      for (let i = 0; i < n(26); i++) { const a = (i / n(26)) * TAU; add(D_HEAD, [ex + 0.042 * cos(a), ey + 0.034 * sin(a), ez, 0, 0, s], C.gold, 0.95, 0, 0.4); }
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; add(D_HEAD, [ex + 0.02 * cos(a), ey + 0.017 * sin(a), ez + s * 0.004, 0, 0, s], C.goldHi, 0.8, 0, 0.4); }
      add(D_HEAD, [ex + 0.012, ey + 0.012, ez + s * 0.01, 0, 0, s], C.white, 2.2, 0, 0.4);
      line(D_HEAD, [[0.27, 0.12, s * 0.125], [0.33, 0.135, s * 0.135], [0.39, 0.115, s * 0.13]], 14, C.mint, 0.8);
      // sừng hươu nhiều nhánh
      const tube = (pts, cnt, r0, col) => { const cv = curve(pts), m = n(cnt); for (let i = 0; i <= m; i++) { const f = i / m, p = cv.getPoint(f); for (let k = 0; k < 3; k++) { const a = rnd(TAU), r = r0 * (1 - 0.7 * f); add(D_HEAD, [p.x + r * cos(a) * 0.6, p.y + r * sin(a), p.z + r * cos(a), 0, 0, 0], col, 0.75, 0, 0.4); } } };
      tube([[0.04, 0.18, s * 0.08], [-0.12, 0.38, s * 0.14], [-0.35, 0.52, s * 0.2], [-0.62, 0.6, s * 0.24], [-0.86, 0.57, s * 0.26]], 70, 0.028, C.cream);
      tube([[-0.14, 0.4, s * 0.15], [-0.1, 0.52, s * 0.17], [-0.06, 0.64, s * 0.18]], 18, 0.018, C.goldHi);
      tube([[-0.45, 0.56, s * 0.21], [-0.44, 0.7, s * 0.23], [-0.4, 0.82, s * 0.24]], 18, 0.016, C.goldHi);
      tube([[-0.7, 0.6, s * 0.25], [-0.76, 0.72, s * 0.27], [-0.8, 0.8, s * 0.28]], 14, 0.014, C.goldHi);
      // vây má
      for (let k = 0; k < 5; k++) strand(D_STRAND, [[0.02, 0.0 + k * 0.025, s * 0.16], [-0.1, -0.02 + k * 0.05, s * (0.24 + k * 0.01)], [-0.24 - k * 0.02, -0.06 + k * 0.08, s * (0.28 + k * 0.015)]], 12, C.mint, 0.04, k * 0.7);
      // râu dài
      strand(D_STRAND, [[0.68, 0.0, s * 0.09], [0.45, -0.08, s * 0.35], [0.05, -0.2, s * 0.6], [-0.45, -0.1, s * 0.72], [-0.95, -0.28, s * 0.8]], 80, C.white, 0.2, s * 1.3, 1.0);
      strand(D_STRAND, [[0.55, -0.09, s * 0.1], [0.42, -0.32, s * 0.2], [0.2, -0.55, s * 0.26], [-0.02, -0.7, s * 0.3]], 40, C.white, 0.12, 2 + s, 0.85);
    }
    // hàm dưới mở về phía minh châu
    ell(D_JAW, [0.36, -0.105, 0], [0.27, 0.045, 0.1], 300, C.jade);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) { const x = 0.6 - k * 0.06; line(D_JAW, [[x, -0.075, s * 0.07], [x, -0.04, s * 0.07]], 3, C.white, 0.6); }
      line(D_JAW, [[0.56, -0.08, s * 0.06], [0.565, -0.01, s * 0.06]], 6, C.white, 0.9);
    }
    line(D_JAW, [[0.18, -0.085, 0], [0.5, -0.08, 0], [0.78, -0.1, 0], [0.86, -0.05, 0], [0.82, -0.01, 0]], 34, C.goldHi, 0.9); // lưỡi cuộn
    // râu cằm
    for (let k = 0; k < 6; k++) { const z = (k - 2.5) * 0.035; strand(D_STRAND, [[0.42 - k * 0.03, -0.15, z], [0.32 - k * 0.04, -0.34, z * 1.4], [0.18 - k * 0.04, -0.5 - k * 0.02, z * 1.7], [0.24 - k * 0.04, -0.6, z * 1.8]], 20, k % 2 ? C.cream : C.white, 0.06, k * 0.6); }
    // bờm lửa
    for (let k = 0; k < 22; k++) {
      const psi = -1.9 + (3.8 * k) / 21, L = rnd(1.0, 0.6), cy = cos(psi), cz = sin(psi);
      const b = [-0.05 + rnd(0.08, -0.08), 0.06 + 0.15 * cy, 0.15 * cz];
      const d = [-1, 0.45 * cy + 0.1, 0.55 * cz];
      const pts = [b, [b[0] + d[0] * L * 0.3, b[1] + d[1] * L * 0.35 + 0.08, b[2] + d[2] * L * 0.3], [b[0] + d[0] * L * 0.65, b[1] + d[1] * L * 0.5 - 0.04, b[2] + d[2] * L * 0.6], [b[0] + d[0] * L, b[1] + d[1] * L * 0.75 + 0.06, b[2] + d[2] * L * 0.9]];
      strand(D_STRAND, pts, 40, k % 3 === 0 ? C.goldHi : k % 3 === 1 ? C.mint : C.white, 0.13, k * 0.8, 0.95);
    }

    /* ---------- RỒNG: bốn chân (khung chân: x ra ngoài, y lên, z về phía đầu) ---------- */
    LEGS.forEach((_, li) => {
      const tube = (pts, cnt, r0, r1, col) => { const cv = curve(pts), m = n(cnt); for (let i = 0; i <= m; i++) { const f = i / m, p = cv.getPoint(f), r = r0 + (r1 - r0) * f; for (let k = 0; k < 6; k++) { const a = rnd(TAU); add(D_LEG, [li, p.x + r * cos(a) * 0.4, p.y + r * sin(a), p.z + r * cos(a)], k ? col : C.jadeLt, 0.8, 0.1, 0.35); } } };
      tube([[0, 0, 0], [0.12, -0.08, 0.02], [0.24, -0.2, 0.05]], 18, 0.085, 0.06, C.jade);
      tube([[0.24, -0.2, 0.05], [0.28, -0.32, 0.12], [0.31, -0.44, 0.2]], 16, 0.055, 0.04, C.jade);
      // túm lửa khuỷu
      for (let k = 0; k < 4; k++) { const cv = curve([[0.23, -0.18, 0.03], [0.3 + k * 0.03, -0.12 + k * 0.03, -0.12], [0.36 + k * 0.02, -0.02 + k * 0.04, -0.26 - k * 0.03], [0.32, 0.05 + k * 0.03, -0.3 - k * 0.04]]); for (let i = 0; i <= n(14); i++) { const p = cv.getPoint(i / n(14)); add(D_LEG, [li, p.x, p.y, p.z], k % 2 ? C.white : C.goldHi, 0.8, 0.2, 0.35); } }
      // năm móng vuốt
      for (let c = 0; c < 5; c++) {
        const a = -0.9 + c * 0.45, back = c === 4, dx = back ? -0.6 : sin(a) * 0.9, dz = back ? -0.8 : cos(a);
        const b = [0.31, -0.46, 0.21];
        const cv = curve([b, [b[0] + dx * 0.07, b[1] - 0.02, b[2] + dz * 0.07], [b[0] + dx * 0.14, b[1] - 0.06, b[2] + dz * 0.14], [b[0] + dx * 0.16, b[1] - 0.12, b[2] + dz * 0.13]]);
        for (let i = 0; i <= n(16); i++) { const f = i / n(16), p = cv.getPoint(f); add(D_LEG, [li, p.x, p.y, p.z], f > 0.6 ? C.goldHi : C.jadeLt, 0.85, 0.2, 0.35); }
      }
    });

    /* ---------- RỒNG: chóp đuôi xòe lửa (khung đuôi: x ra xa, y lưng, z ngang) ---------- */
    for (let k = 0; k < 11; k++) { // chóp đuôi to, xòe rộng như vây lửa
      const a = -1.25 + (2.5 * k) / 10, L = 0.95 - 0.3 * abs(a);
      strand(D_TAIL, [[0, 0, 0], [L * 0.4 * cos(a), L * 0.4 * sin(a), 0.03 * (k - 5)], [L * 0.8 * cos(a * 1.15), L * 0.8 * sin(a * 1.15) + 0.05, 0.05 * (k - 5)], [L * cos(a * 1.3), L * sin(a * 1.3) + 0.12, 0.06 * (k - 5)]], 30, k % 2 ? C.goldHi : C.mint, 0.08, k * 0.7);
    }

    /* ---------- PHƯỢNG: thân, cổ, đầu (khung phượng, mặt hướng -x) ---------- */
    ell(P_BODY, [0, 0, 0], [0.42, 0.27, 0.25], 950, (x, y) => (y > 0.3 ? C.white : rand() < 0.35 ? C.celadon : C.white), 0.82, -0.45);
    for (let i = 0; i < n(700); i++) { const z = rnd(1, -1), a = rnd(TAU), q = sqrt(1 - z * z), r = 0.3 + 0.62 * Math.cbrt(rand()), cr = cos(-0.45), sr = sin(-0.45), x = q * cos(a) * 0.42 * r, y = q * sin(a) * 0.27 * r; add(P_BODY, [x * cr - y * sr, x * sr + y * cr, z * 0.25 * r, 0, 0, 0], rand() < 0.5 ? C.celadon : C.white, 0.75, 0, 0.6); }
    // vảy lông ngực
    for (let i = 0; i < n(40); i++) {
      const a = rnd(2.4, 0.9), b = rnd(0.9, -0.9), x = -0.42 * cos(b) * cos(a) * 0.95, y = 0.27 * sin(a - 1.4) * 0.9, z = 0.25 * sin(b);
      for (let k = -2; k <= 2; k++) add(P_BODY, [x + abs(k) * 0.012, y - 0.0 + k * 0.012, z + 0.02, -0.7, 0.1, z], C.celadon, 0.6, 0, 0.6);
    }
    const neck = curve([[-0.28, 0.12, 0], [-0.36, 0.4, 0.03], [-0.5, 0.6, 0.05], [-0.66, 0.68, 0.07]]);
    for (let i = 0; i < n(640); i++) {
      const f = rand(), p = neck.getPoint(f), tg = neck.getTangent(f), a = rnd(TAU), r = 0.115 - 0.05 * f;
      const nx = -tg.y * cos(a), ny = tg.x * cos(a), nz = sin(a);
      add(P_NECK, [p.x + nx * r, p.y + ny * r, p.z + nz * r, nx, ny, nz], rand() < 0.25 ? C.celadon : C.white, 0.8, 0.1, 1);
    }
    // lông cổ dạng vảy chữ V, sáng dần lên đầu
    for (let i = 0; i < n(26); i++) { const f = 0.1 + 0.8 * (i / n(26)), p = neck.getPoint(f), tg = neck.getTangent(f); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) add(P_NECK, [p.x + tg.x * k * 0.012 - tg.y * s * k * 0.01, p.y + tg.y * k * 0.012 + tg.x * s * k * 0.01, p.z + 0.1 - 0.04 * f, -tg.y, tg.x, 0.6], C.celadon, 0.55, 0.1, 1); }
    ell(P_BODY, [-0.75, 0.68, 0.07], [0.12, 0.09, 0.085], 200, C.white, 0.8, -0.12);
    // mỏ vàng: hàm trên cong quặp nhẹ ở chóp, hàm dưới ngắn
    line(P_BODY, [[-0.84, 0.7, 0.07], [-0.93, 0.68, 0.07], [-1.0, 0.64, 0.07], [-1.04, 0.59, 0.07]], 26, C.gold, 0.9);
    line(P_BODY, [[-0.85, 0.66, 0.04], [-0.93, 0.645, 0.055], [-1.0, 0.615, 0.065]], 16, C.goldHi, 0.75);
    line(P_BODY, [[-0.85, 0.66, 0.1], [-0.93, 0.645, 0.085], [-1.0, 0.615, 0.075]], 16, C.goldHi, 0.75);
    line(P_BODY, [[-0.85, 0.63, 0.07], [-0.92, 0.615, 0.07], [-0.97, 0.6, 0.07]], 12, C.gold, 0.75);
    for (const s of [-1, 1]) {
      const ez = 0.07 + s * 0.07;
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; add(P_BODY, [-0.79 + 0.022 * cos(a), 0.7 + 0.017 * sin(a), ez, 0, 0, s], C.gold, 0.85, 0, 0.6); }
      add(P_BODY, [-0.787, 0.703, ez + s * 0.004, 0, 0, s], C.white, 1.9, 0, 0.6);
      line(P_BODY, [[-0.77, 0.7, ez], [-0.68, 0.72, ez + s * 0.01], [-0.58, 0.69, ez + s * 0.02]], 14, C.celadon, 0.7); // vệt mắt
    }
    // mào: năm cọng lông mảnh vuốt ra sau, chóp điểm vàng
    for (let k = 0; k < 5; k++) {
      const a = 0.62 + k * 0.15, L = 0.55 + 0.2 * sin((k / 4) * PI), b = [-0.74 + k * 0.025, 0.76, 0.07 + (k - 2) * 0.022];
      const tip = [b[0] + L * cos(a), b[1] + L * sin(a), b[2] + (k - 2) * 0.04];
      strand(P_STRAND, [b, [b[0] + L * 0.35 * cos(a + 0.35), b[1] + L * 0.38 * sin(a + 0.35), b[2]], [b[0] + L * 0.75 * cos(a + 0.1), b[1] + L * 0.72 * sin(a + 0.1), tip[2]], tip], 30, k % 2 ? C.celadon : C.white, 0.05, k);
      for (let i = 0; i < 6; i++) { const q = (i / 6) * TAU; add(P_STRAND, [tip[0] + 0.022 * cos(q), tip[1] + 0.028 * sin(q), tip[2], 1, 0.05, k], C.gold, 0.75, 0, 0.6); }
    }
    for (let k = 0; k < 2; k++) strand(P_STRAND, [[-0.86, 0.62, 0.07 + (k - 0.5) * 0.04], [-0.84, 0.52, 0.07], [-0.79, 0.43, 0.07 + (k - 0.5) * 0.05]], 14, C.celadon, 0.03, k);

    /* ---------- PHƯỢNG: cánh (không gian cánh: u dọc sải, v về sau, w dày) ---------- */
    const feather = (side, ur, vr, ang, L, W, cnt, cols, layer, tipEye = false) => {
      const du = sin(ang), dv = cos(ang), pu = cos(ang), pv = -sin(ang), m = n(cnt);
      for (let i = 0; i <= m; i++) {
        const f = i / m, wid = W * pow(sin(PI * pow(f, 0.75)), 0.8) * (0.7 + 0.5 * f);
        const cu = ur + du * L * f, cv = vr + dv * L * f, w = layer - 0.08 * f * f;
        add(P_WING, [side, cu, cv, w], cols[0], 0.85, 0.3, 0.8);
        for (const s of [-1, 1]) {
          add(P_WING, [side, cu + pu * wid * s - du * wid * 0.5, cv + pv * wid * s - dv * wid * 0.5, w], cols[1], 0.75, 0.3, 0.8);
          for (const k of [0.3, 0.55, 0.8]) add(P_WING, [side, cu + pu * wid * s * k - du * wid * 0.5 * k, cv + pv * wid * s * k - dv * wid * 0.5 * k, w], k > 0.6 ? cols[1] : cols[0], 0.62, 0.3, 0.8);
        }
      }
      if (tipEye) for (let i = 0; i < 10; i++) { const q = (i / 10) * TAU; add(P_WING, [side, ur + du * L * 0.9 + pu * W * 0.6 * cos(q), vr + dv * L * 0.9 + pv * W * 0.6 * cos(q) + 0.03 * sin(q), layer - 0.07], C.gold, 0.7, 0.3, 0.8); }
    };
    for (const side of [-1, 1]) {
      for (let i = 0; i < 14; i++) { const u = 0.1 + (1.4 * i) / 13; feather(side, u, 0.0, 0.25, 0.24, 0.05, 10, [C.white, C.white], 0.05); }
      for (let i = 0; i < 12; i++) { const u = 0.12 + (1.35 * i) / 11; feather(side, u, 0.08, 0.2, 0.4, 0.065, 16, [C.white, C.celadon], 0.025); }
      for (let i = 0; i < 12; i++) { const u = 0.14 + (0.74 * i) / 11; feather(side, u, 0.12, 0.08 + i * 0.012, 0.72 + 0.1 * sin(i / 3), 0.085, 26, [C.white, C.celadon], 0); }
      for (let i = 0; i < 10; i++) { const u = 0.92 + (0.7 * i) / 9; feather(side, u, 0.1, 0.35 + i * 0.12, 0.95 + 0.4 * sin((i / 9) * PI * 0.8), 0.085, 34, [C.white, i % 2 ? C.mint : C.celadon], -0.02, true); }
      // xương cánh sáng
      for (let i = 0; i <= n(60); i++) { const u = (1.62 * i) / n(60); add(P_WING, [side, u, -0.02, 0.06], C.goldHi, 0.8, 0.3, 0.8); }
    }

    /* ---------- PHƯỢNG: đuôi ---------- */
    PLUMES.forEach((pl, k) => {
      const m = n(pl.thin ? 150 : 120);
      for (let i = 0; i <= m; i++) {
        const v = i / m, W = pl.thin ? 0.03 * sin(PI * v) + 0.012 : (0.03 + 0.075 * pow(sin(PI * min(1, v * 1.1)), 0.6)) * (v > pl.eye + 0.08 ? 0.35 : 1);
        add(P_TAIL, [k, v, 0, 0], C.white, 0.85, 0.6 + v * 0.5, 1.2);
        const barbs = pl.thin ? 2 : 5;
        for (let b = 1; b <= barbs; b++) for (const s of [-1, 1]) add(P_TAIL, [k, v - 0.006 * b, s * W * (b / barbs), 0], b === barbs ? C.mint : C.celadon, 0.7, 0.6 + v * 0.5, 1.2);
      }
      if (pl.eye) {
        const ve = pl.eye;
        for (let i = 0; i < n(30); i++) { const q = (i / n(30)) * TAU; add(P_TAIL, [k, ve + (0.075 / pl.L) * sin(q) * 1.4, 0.075 * cos(q), 1], C.gold, 0.95, 1.1, 1.2); }
        for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU; add(P_TAIL, [k, ve + (0.04 / pl.L) * sin(q) * 1.4, 0.04 * cos(q), 1], C.mint, 0.85, 1.1, 1.2); }
        add(P_TAIL, [k, ve, 0, 1], C.white, 2, 1.1, 1.2);
      }
    });

    /* ---------- MINH CHÂU ---------- */
    for (let i = 0; i < n(520); i++) { const z = rnd(1, -1), a = rnd(TAU), q = sqrt(1 - z * z), r = rand() < 0.7 ? 1 : pow(rand(), 0.5); add(PEARL, [0, q * cos(a) * r, q * sin(a) * r, z * r], rand() < 0.4 ? C.goldHi : C.white, 0.9, 0, 2.5); }
    for (let arm = 0; arm < 4; arm++) for (let i = 0; i < n(70); i++) { const f = i / n(70); add(PEARL, [1, f, arm, 0], f < 0.5 ? C.goldHi : C.gold, 0.9 * (1 - 0.5 * f), 0, 2.5); }
    for (let i = 0; i < 6; i++) add(PEARL, [2, rnd(1, -1) * 0.04, rnd(1, -1) * 0.04, 0], C.white, 5.5, 0, 2.5);

    /* ---------- MÂY LÀNH (tường vân) ---------- */
    const CLOUDS = [[-2.15, 2.75, -1.8, 0.85, 1], [2.35, -3.05, -1.4, 0.75, -1], [-2.55, -0.15, -2.6, 0.6, 1], [0.6, 3.75, -3.0, 0.7, -1], [-0.55, -3.85, -2.2, 0.65, 1], [2.75, 0.6, -2.8, 0.55, -1]];
    CLOUDS.forEach(([cx, cy, cz, s, dir], ci) => {
      const curls = [[0, 0, 0.36], [0.52, 0.12, 0.26], [-0.46, 0.08, 0.22]];
      curls.forEach(([ox, oy, r0], k) => {
        const m = n(70);
        for (let i = 0; i <= m; i++) { const f = i / m, a = f * TAU * 1.35, r = r0 * (1 - 0.82 * f); add(CLOUD, [cx + (ox + dir * r * cos(a + k)) * s, cy + (oy + r * sin(a + k)) * s, cz, ci], f < 0.15 ? C.mint : C.cloud, 0.75, 0, 0); }
      });
      const m = n(60);
      for (let i = 0; i <= m; i++) { const f = i / m; add(CLOUD, [cx + (-0.9 + 2.2 * f) * s * dir, cy + (-0.33 + 0.06 * sin(f * TAU * 1.5)) * s, cz, ci], C.cloud, 0.6, 0, 0); }
    });
    return S;
  }

  /* Đường và khung song song (không xoắn) cho thân rồng */
  function makePath(off) {
    const pts = PATH.map((p) => new THREE.Vector3(p[0] + off[0], p[1] + off[1], p[2] + off[2]));
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const M = 1000, P = cv.getSpacedPoints(M), len = cv.getLength();
    const body = new THREE.CatmullRomCurve3(pts.slice(0, BODY_END + 1), false, 'centripetal').getLength();
    const T = [], N = [], B = [];
    for (let i = 0; i <= M; i++) T.push(P[min(M, i + 1)].clone().sub(P[max(0, i - 1)]).normalize());
    let nv = new THREE.Vector3().crossVectors(T[0], new THREE.Vector3(0, 0, 1)).normalize();
    for (let i = 0; i <= M; i++) {
      nv = nv.sub(T[i].clone().multiplyScalar(T[i].dot(nv))).normalize();
      N.push(nv.clone()); B.push(new THREE.Vector3().crossVectors(T[i], nv));
    }
    const arr = (a) => Float32Array.from(a.flatMap((v) => [v.x, v.y, v.z]));
    return { P: arr(P), T: arr(T), N: arr(N), B: arr(B), M, len, body };
  }

  function longPhung(canvas, opt) {
    const { THREE } = window;
    if (!THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
    const low = (navigator.hardwareConcurrency || 8) <= 4;
    const K = low ? 0.58 : 1;
    renderer.setPixelRatio(min(low ? 1.25 : 1.75, devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

    /* Nền ngọc thẫm, có quầng sáng quanh minh châu */
    const bgU = { uA: { value: 1 }, uGlow: { value: 0 }, uC: { value: new THREE.Vector2(0, 0.1) } };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: bgU,
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.999,1.0); }',
      fragmentShader: `varying vec2 v; uniform float uA,uGlow; uniform vec2 uC; void main(){
        vec2 q=vec2(v.x*uA,v.y); float d=length(q*vec2(0.85,0.7));
        vec3 c=mix(vec3(0.020,0.085,0.060),vec3(0.003,0.016,0.012),smoothstep(0.0,1.3,d));
        float g=length((v-uC)*vec2(uA,1.0)); c+=vec3(0.06,0.24,0.16)*uGlow*exp(-g*g*5.0);
        gl_FragColor=vec4(c,1.0); }`,
    }));
    bg.frustumCulled = false; bg.renderOrder = -10;
    scene.add(bg);

    const seed = Math.random;
    const S = build(K, seed), n = S.sys.length;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n), sd = new Float32Array(n);
    const beam = new Float32Array(n * 3), sys = Uint8Array.from(S.sys);
    const prm = new Float32Array(n * 6), spawn = Float32Array.from(S.spawn.flat()), delay = Float32Array.from(S.delay);
    S.p.forEach((p, i) => prm.set(p, i * 6));
    for (let i = 0; i < n; i++) { col.set(S.col[i], i * 3); size[i] = S.size[i]; sd[i] = seed(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('s', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aA', new THREE.BufferAttribute(alpha, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    const U = { uT: { value: 0 }, uPx: { value: 1 } };
    const FRAG = `varying vec3 vC; varying float vO;
      void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); a=a*a*0.85+smoothstep(0.17,0.04,d)*0.55; gl_FragColor=vec4(vC*a*vO,a*vO); }`;
    const points = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `attribute vec3 aCol; attribute float s, aA, aSeed; uniform float uT,uPx; varying vec3 vC; varying float vO;
        void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv;
          float tw=0.8+0.2*sin(uT*5.0+aSeed*90.0); gl_PointSize=min(30.0,uPx*s*tw/-mv.z);
          vC=aCol; vO=aA*0.66*(0.72+0.28*tw); }`,
    }));
    points.frustumCulled = false;
    scene.add(points);

    /* Bụi sáng */
    const dn = low ? 260 : 460, dp = new Float32Array(dn * 3), ds = new Float32Array(dn);
    for (let i = 0; i < dn; i++) { dp.set([(seed() - 0.5) * 16, (seed() - 0.5) * 18, -1 - seed() * 10], i * 3); ds[i] = 0.5 + seed(); }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    dg.setAttribute('s', new THREE.BufferAttribute(ds, 1));
    const DU = { uT: U.uT, uPx: U.uPx, uFade: { value: 1 } };
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: DU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `attribute float s; uniform float uT,uPx,uFade; varying vec3 vC; varying float vO; void main(){ vec3 p=position; p.y=mod(p.y+uT*(0.12+0.1*fract(p.x*9.0))+9.0,18.0)-9.0; p.x+=sin(uT*0.4+p.z*3.0)*0.3;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*0.55*s/-mv.z;
        vC=mix(vec3(0.55,1.0,0.78),vec3(1.0,0.95,0.8),fract(position.x*5.3)); vO=(0.18+0.2*sin(uT*1.6+position.x*9.0))*uFade; }`,
    }));
    dust.frustumCulled = false;
    scene.add(dust);

    /* Hậu kỳ: bloom nhẹ cho ánh ngọc */
    const composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.45, 0.9);
    composer.addPass(bloom);
    composer.addPass(new THREE.OutputPass());

    /* Bố cục: dọc thì rồng dưới – phượng trên theo đường chéo, ngang thì đứng hai bên */
    let path, dOff = [0, 0, 0], pOff = [0, 0, 0], target = new THREE.Vector3(), dist = 14, hh = 6, wide = 0;
    const v3 = new THREE.Vector3(), tmp = { x: 0, y: 0, z: 0 };
    let t = 0, last = 0, raf = 0, dead = false, words = 0, flashed = false, sealed = false, kick = 0, slow = 0, frames = 0;
    let px = 0, py = 0;
    const move = (e) => { px = e.clientX / (innerWidth || 1) - 0.5; py = e.clientY / (innerHeight || 1) - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    /* --- Bộ tính tư thế --- */
    const F = { P: [0, 0, 0], T: [0, 0, 0], N: [0, 0, 0], B: [0, 0, 0] };
    function frameAt(arc, o = F) {
      const { M, len } = path;
      let a = arc, ext = 0;
      if (a > len) { ext = a - len; a = len; }
      if (a < 0) a = 0;
      const x = (a / len) * M, i = min(M - 1, Math.floor(x)), f = x - i;
      for (const k of ['P', 'T', 'N', 'B']) {
        const A = path[k], r = o[k];
        for (let c = 0; c < 3; c++) r[c] = A[i * 3 + c] * (1 - f) + A[(i + 1) * 3 + c] * f;
      }
      if (ext) for (let c = 0; c < 3; c++) o.P[c] += o.T[c] * ext;
      return o;
    }
    const st = { slide: 0, wave: 0, jaw: 0, flapE: 0, fold: 0, ph: 0, yaw: 0, w: 0, pp: [0, 0, 0], hc: [0, 0, 0], hr: 1, hth: 0, hy: 0, pearl: [0, 0, 0], pearlS: 0, time: 0 };
    const H = { P: [0, 0, 0], F: [0, 0, 0], Y: [0, 0, 0], Z: [0, 0, 0] }, TF = { P: [0, 0, 0], F: [0, 0, 0], Y: [0, 0, 0], Z: [0, 0, 0] };
    const tmpF = { P: [0, 0, 0], T: [0, 0, 0], N: [0, 0, 0], B: [0, 0, 0] };

    // vị trí một điểm trên sống lưng có cộng sóng uốn
    const HF = { P: [0, 0, 0], T: [0, 0, 0], N: [0, 0, 0], B: [0, 0, 0] }, HC = 0.21;
    const helixP = (a, out) => {
      const l = Math.hypot(st.hr, HC), th = st.hth - a / l;
      out[0] = st.hc[0] + st.hr * cos(th); out[1] = st.hc[1] + st.hy - HC * a / l; out[2] = st.hc[2] + st.hr * sin(th) * 0.9;
      return th;
    };
    const hq = [0, 0, 0];
    function helixAt(a, o) {
      const th = helixP(a, o.P); helixP(a + 0.03, hq);
      let tx = hq[0] - o.P[0], ty = hq[1] - o.P[1], tz = hq[2] - o.P[2]; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      o.T[0] = tx; o.T[1] = ty; o.T[2] = tz;
      // lưng quay ra ngoài trục xoắn
      let nx = cos(th), ny = 0.35, nz = sin(th); const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz;
      const nl = Math.hypot(nx, ny, nz); o.N[0] = nx / nl; o.N[1] = ny / nl; o.N[2] = nz / nl;
    }
    function blendFrame(o, h, w) {
      for (let c = 0; c < 3; c++) { o.P[c] = h.P[c] + (o.P[c] - h.P[c]) * w; o.T[c] = h.T[c] + (o.T[c] - h.T[c]) * w; o.N[c] = h.N[c] + (o.N[c] - h.N[c]) * w; }
      let l = Math.hypot(...o.T); for (let c = 0; c < 3; c++) o.T[c] /= l;
      const d = o.N[0] * o.T[0] + o.N[1] * o.T[1] + o.N[2] * o.T[2];
      for (let c = 0; c < 3; c++) o.N[c] -= d * o.T[c];
      l = Math.hypot(...o.N) || 1; for (let c = 0; c < 3; c++) o.N[c] /= l;
      o.B[0] = o.T[1] * o.N[2] - o.T[2] * o.N[1]; o.B[1] = o.T[2] * o.N[0] - o.T[0] * o.N[2]; o.B[2] = o.T[0] * o.N[1] - o.T[1] * o.N[0];
    }
    function spine(u, o) {
      frameAt(st.slide + u * path.body, o);
      if (st.w < 1) { helixAt(u * path.body, HF); blendFrame(o, HF, st.w); }
      const w1 = st.wave * (0.25 + 0.75 * u) * sin(2.1 * st.time - 7.5 * u), w2 = st.wave * 0.55 * (0.2 + u) * cos(1.6 * st.time - 6 * u);
      for (let c = 0; c < 3; c++) o.P[c] += o.B[c] * w1 + o.N[c] * w2;
      return o;
    }
    function headFrame() {
      spine(0, tmpF);
      const f = [-tmpF.T[0], -tmpF.T[1], -tmpF.T[2]], y = tmpF.N;
      H.P = [...tmpF.P]; H.F = f; H.Y = [...y];
      H.Z = [f[1] * y[2] - f[2] * y[1], f[2] * y[0] - f[0] * y[2], f[0] * y[1] - f[1] * y[0]];
      // ngẩng đầu nhẹ theo nhịp thở
      const nod = 0.06 * sin(st.time * 1.3);
      for (let c = 0; c < 3; c++) { const a = H.F[c], b = H.Y[c]; H.F[c] = a * cos(nod) + b * sin(nod); H.Y[c] = b * cos(nod) - a * sin(nod); }
    }
    function tailFrame() {
      spine(1, tmpF);
      const f = tmpF.T, y = tmpF.N;
      TF.P = [...tmpF.P]; TF.F = [...f]; TF.Y = [...y];
      TF.Z = [f[1] * y[2] - f[2] * y[1], f[2] * y[0] - f[0] * y[2], f[0] * y[1] - f[1] * y[0]];
    }
    const loc = (fr, x, y, z, o, j, k = 1) => { for (let c = 0; c < 3; c++) o[j + c] = fr.P[c] + (fr.F[c] * x + fr.Y[c] * y + fr.Z[c] * z) * k; };
    const HS = 1.32; // đầu rồng to hơn thân cho rõ thần thái
    const headTip = [0, 0, 0], beakTip = [0, 0, 0];

    // phượng: cục bộ -> thế giới (xoay nhẹ theo nhịp cánh, rồi tịnh tiến)
    function phx(x, y, z, o, j) {
      const a = st.ph, ca = cos(a), sa = sin(a), X = x * ca - y * sa, Y = x * sa + y * ca, cy = cos(st.yaw), sy = sin(st.yaw);
      o[j] = st.pp[0] + X * cy + z * sy;
      o[j + 1] = st.pp[1] + Y;
      o[j + 2] = st.pp[2] - X * sy + z * cy;
    }
    const wingOut = [0, 0, 0];
    function wingPt(side, u, v, w) {
      const uw = 0.88, e1 = st.flapE, e2 = st.flapE + st.fold;
      const seg = (e, out) => { const dx = 0.42, dy = cos(e), dz = side * sin(e), l = Math.hypot(dx, dy, dz); out[0] = dx / l; out[1] = dy / l; out[2] = dz / l; };
      const D1 = [0, 0, 0], D2 = [0, 0, 0]; seg(e1, D1); seg(e2, D2);
      const D = u < uw ? D1 : D2;
      // trục dây cánh vuông góc sải, hướng về sau (+x)
      let cx = 1 - D[0] * D[0], cy = -D[0] * D[1], cz = -D[0] * D[2]; const cl = Math.hypot(cx, cy, cz); cx /= cl; cy /= cl; cz /= cl;
      const wx = D[1] * cz - D[2] * cy, wy = D[2] * cx - D[0] * cz, wz = D[0] * cy - D[1] * cx;
      w += 0.11 * max(0, u - 0.35) * (st.twist || 0) * (st.amp || 0.3) + 0.05 * pow(max(0, u - uw), 2) * (st.twist || 0);
      const a = min(u, uw), b = max(0, u - uw);
      wingOut[0] = -0.05 + D1[0] * a + D2[0] * b + cx * v + wx * w * side;
      wingOut[1] = 0.2 + D1[1] * a + D2[1] * b + cy * v + wy * w * side;
      wingOut[2] = side * 0.2 + D1[2] * a + D2[2] * b + cz * v + wz * w * side;
    }
    const tailOut = [0, 0, 0];
    function tailPt(k, v, lat) {
      v = clamp(v);
      const pl = PLUMES[k], c = cos(pl.phi), s = sin(pl.phi), qx = -s, qy = c, T = st.time;
      const bend = 0.2 * sin(PI * 1.25 * v + pl.ph) * pl.L * 0.28;
      const wv = 0.17 * pow(v, 1.3) * sin(2.3 * T - 4.6 * v + pl.ph), wz = 0.13 * pow(v, 1.3) * cos(1.8 * T - 4 * v + pl.ph);
      let x = RUMP[0] + pl.L * v * c + qx * (bend + wv + lat), y = RUMP[1] + pl.L * v * s + qy * (bend + wv + lat), z = RUMP[2] + pl.z * v + wz + lat * 0.25;
      if (pl.spiral && v > 0.78) { const q = (v - 0.78) / 0.22, a = q * TAU * 1.2, r = 0.26 * (1 - 0.55 * q); x += (c * sin(a) + qx * pl.spiral * (1 - cos(a))) * r; y += (s * sin(a) + qy * pl.spiral * (1 - cos(a))) * r; }
      tailOut[0] = x; tailOut[1] = y; tailOut[2] = z;
    }

    /* Biên đạo: xoắn ốc quấn quýt -> tách ra hai bên */
    const H0 = 0.4, HEND = 4 * PI - 0.65 * PI;
    const ease5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
    function setChoreo(t, dt) {
      const xs = span(t, TL.sepA, TL.sepB), w = st.w = 1 - (1 - xs) * (1 - xs), busy = 1 - w; // có đà ngay từ đầu, chậm dần khi tới nơi
      const rise = outC(span(t, 0, TL.rise)), pair = sm(span(t, TL.rise - 0.4, TL.pair));
      st.slide = 0;
      st.hc = [(dOff[0] + pOff[0]) / 2 + 0.05, 0.05 + (dOff[1] + pOff[1]) / 2, 0];
      // cùng vươn lên: đầu rồng từ dưới đáy xoắn ốc lên tới ngang minh châu
      st.hy = -2.6 + (3.75 - 1.5 * wide) * rise + 0.1 * sin(st.time * 1.1); // màn ngang thấp hơn: đủ chỗ cho cánh phượng
      st.hr = (1.1 + 0.5 * (1 - rise)) * (1 - 0.12 * pair);           // kết đôi: vòng xoắn siết lại
      // góc quay chỉ tiến, không lùi: chậm dần và dừng hẳn đúng lúc tách xong, dừng ở góc phượng nằm bên phải,
      // rồng bên trái → tách ra hai bên là đi thẳng ra ngoài, không vòng ngược lại
      const L = TL.sepB - TL.sepA, spd = (HEND - H0) / (TL.sepA + L / 2), sp0 = sm(span(t, 0, 0.6));
      st.hth = H0 + spd * (t < TL.sepA ? t - 0.3 * (1 - sp0) * min(t, 0.6) : TL.sepA + (L / 2) * (1 - (1 - xs) * (1 - xs)));
      st.wave = 0.05 + 0.06 * busy;
      st.jaw = 0.22 + 0.1 * sin(st.time * 1.7) + 0.06 * w;
      // phượng bay vòng ngược pha, nâng theo đầu rồng; lúc kết đôi sà sát vào đối mặt
      const thp = st.hth + PI * (0.95 - 0.3 * pair), rp = st.hr * 1.05 + 0.6 - 0.08 * pair;
      const orb = [st.hc[0] + rp * cos(thp), st.hc[1] + st.hy + 0.15 + 0.25 * sin(thp * 1.3) * (1 - pair), st.hc[2] + rp * sin(thp) * 0.9];
      const fin = [PA[0] + pOff[0], PA[1] + pOff[1] + 0.05 * sin(st.time * 0.9), PA[2] + pOff[2]];
      // tách ra theo đường cong (vồng lên rồi hạ xuống), không đi thẳng
      const arc = 0; // bay thẳng, không vồng
      st.pp = orb.map((v, c) => v + (fin[c] - v) * w + (c === 1 ? arc : c === 2 ? arc * 0.6 : 0));
      // không chuẩn hoá về (-π, π]: chuẩn hoá làm góc nhảy 2π giữa chừng → phượng giật quay ngược
      const yo = PI / 2 - thp + 4 * PI;
      st.yaw = yo * (1 - sm(span(t, TL.sepA, TL.sepB)));
      // vỗ cánh như hạc (THẮNG OANH): pha cộng dồn, đập xuống nhanh – nâng lên êm, bàn cánh trễ nhịp
      const rate = 2.9 + 1.4 * busy, amp = st.amp = 0.42 + 0.36 * busy;
      const ph = st.beatPh = (st.beatPh || 0) + dt * rate, sw = sin(ph), stroke = sw * (0.82 + 0.18 * sw);
      st.flapE = 0.6 - 0.18 * w + amp * stroke;
      st.fold = 0.08 + sin(ph - 1.1) * amp * 0.75;
      st.twist = cos(ph);
      st.ph = 0.03 * sw - 0.1 * busy * sin(thp) * (1 - pair);
      st.pp[1] -= sw * 0.06 * (0.4 + busy);
    }
    function pose() {
      const T = st.time;
      headFrame(); tailFrame();
      loc(H, 0.82, -0.04, 0, headTip, 0, HS);
      phx(-1.05, 0.6, 0.07, beakTip, 0);
      const mid = [(headTip[0] + beakTip[0]) / 2 + 0.02, (headTip[1] + beakTip[1]) / 2 + 0.04, (headTip[2] + beakTip[2]) / 2];
      const pc = [st.hc[0], st.hc[1] + st.hy + 0.35, st.hc[2]], pw = sm(st.w);
      st.pearl = mid.map((v, c) => pc[c] + (v - pc[c]) * pw);
      const view = [camera.position.x - target.x, camera.position.y - target.y, camera.position.z - target.z], vl = Math.hypot(...view);
      view[0] /= vl; view[1] /= vl; view[2] /= vl;
      const shade = (nx, ny, nz) => { const d = nx * view[0] + ny * view[1] + nz * view[2]; return 0.22 + 0.78 * sm((d + 0.25) / 0.85); };
      const jawA = st.jaw, cj = cos(jawA), sj = sin(jawA);
      const legF = LEGS.map(([u, side], li) => {
        const fr = spine(u, { P: [0, 0, 0], T: [0, 0, 0], N: [0, 0, 0], B: [0, 0, 0] }), r = R(u);
        const o = [0, 1, 2].map((c) => fr.P[c] + fr.B[c] * side * r * 0.72 - fr.N[c] * r * 0.4);
        const swing = 0.35 * sin(T * 2.2 + li * 1.7);
        const X = fr.B.map((v) => v * side), Y0 = fr.N, Z0 = fr.T.map((v) => -v);
        const Y = Y0.map((v, c) => v * cos(swing) + Z0[c] * sin(swing)), Z = Z0.map((v, c) => v * cos(swing) - Y0[c] * sin(swing));
        return { P: o, F: X, Y, Z };
      });
      const sfr = { P: [0, 0, 0], T: [0, 0, 0], N: [0, 0, 0], B: [0, 0, 0] };
      for (let i = 0; i < n; i++) {
        const j = i * 3, q = i * 6, s = sys[i];
        let a = 1;
        if (s === D_BODY) {
          const u = prm[q], ang = prm[q + 1];
          spine(clamp(u, 0, 1), sfr);
          const r = R(clamp(u)) * prm[q + 2] * (1 + 0.025 * sin(T * 2 + u * 9)), ca = cos(ang), sa = sin(ang), tg = prm[q + 3];
          const nx = sfr.N[0] * ca + sfr.B[0] * sa, ny = sfr.N[1] * ca + sfr.B[1] * sa, nz = sfr.N[2] * ca + sfr.B[2] * sa;
          pos[j] = sfr.P[0] + nx * r + sfr.T[0] * tg; pos[j + 1] = sfr.P[1] + ny * r + sfr.T[1] * tg; pos[j + 2] = sfr.P[2] + nz * r + sfr.T[2] * tg;
          a = prm[q + 4] ? shade(nx, ny, nz) : 0.9;
        } else if (s === D_HEAD || s === D_JAW) {
          let x = prm[q], y = prm[q + 1], nx = prm[q + 3], ny = prm[q + 4];
          if (s === D_JAW) { const hx = 0.06, hy = -0.06, dx = x - hx, dy = y - hy; x = hx + dx * cj - dy * sj; y = hy + dx * sj + dy * cj; [nx, ny] = [nx * cj - ny * sj, nx * sj + ny * cj]; }
          loc(H, x, y, prm[q + 2], pos, j, HS);
          const nz = prm[q + 5];
          if (nx || ny || nz) a = shade(H.F[0] * nx + H.Y[0] * ny + H.Z[0] * nz, H.F[1] * nx + H.Y[1] * ny + H.Z[1] * nz, H.F[2] * nx + H.Y[2] * ny + H.Z[2] * nz);
        } else if (s === D_STRAND || s === D_TAIL) {
          const w = prm[q + 3], amp = prm[q + 4], ph = prm[q + 5], e = pow(w, 1.4) * amp;
          const dy = e * sin(2.4 * T - 5 * w + ph), dz = e * 0.7 * cos(1.9 * T - 4 * w + ph);
          loc(s === D_STRAND ? H : TF, prm[q], prm[q + 1] + dy, prm[q + 2] + dz, pos, j, s === D_STRAND ? HS : 1);
        } else if (s === D_LEG) {
          loc(legF[prm[q]], prm[q + 1], prm[q + 2], prm[q + 3], pos, j);
        } else if (s === P_BODY || s === P_NECK) {
          phx(prm[q], prm[q + 1], prm[q + 2], pos, j);
          const nx = prm[q + 3], ny = prm[q + 4], nz = prm[q + 5];
          if (nx || ny || nz) { const ca = cos(st.ph), sa = sin(st.ph), X = nx * ca - ny * sa, cy = cos(st.yaw), sy = sin(st.yaw); a = shade(X * cy + nz * sy, nx * sa + ny * ca, -X * sy + nz * cy); }
        } else if (s === P_STRAND) {
          const w = prm[q + 3], e = pow(w, 1.3) * prm[q + 4];
          phx(prm[q] + e * 0.5 * cos(2.6 * T + prm[q + 5]), prm[q + 1] + e * sin(2.6 * T - 3 * w + prm[q + 5]), prm[q + 2], pos, j);
        } else if (s === P_WING) {
          wingPt(prm[q], prm[q + 1], prm[q + 2], prm[q + 3]);
          phx(wingOut[0], wingOut[1], wingOut[2], pos, j);
          a = 0.55 + 0.45 * sm(1 - abs(wingOut[2]) * 0.6);
        } else if (s === P_TAIL) {
          tailPt(prm[q], prm[q + 1], prm[q + 2]);
          phx(tailOut[0], tailOut[1], tailOut[2], pos, j);
        } else if (s === PEARL) {
          const kind = prm[q], sc = st.pearlS;
          if (kind === 0) {
            const spin = T * 0.6, y = prm[q + 2], x = prm[q + 1], z = prm[q + 3];
            pos[j] = st.pearl[0] + 0.2 * sc * (x * cos(spin) - z * sin(spin)); pos[j + 1] = st.pearl[1] + 0.2 * sc * y; pos[j + 2] = st.pearl[2] + 0.2 * sc * (x * sin(spin) + z * cos(spin));
          } else if (kind === 1) {
            const f = prm[q + 1], arm = prm[q + 2], ang = arm * (TAU / 4) + T * 1.8 + f * 4.2, r = (0.24 + 0.26 * f) * sc;
            pos[j] = st.pearl[0] + r * cos(ang); pos[j + 1] = st.pearl[1] + r * sin(ang) * 0.85 + 0.08 * f * sc; pos[j + 2] = st.pearl[2] + r * sin(ang) * 0.5;
            a = 1 - f * 0.6;
          } else { pos[j] = st.pearl[0] + prm[q + 1]; pos[j + 1] = st.pearl[1] + prm[q + 2]; pos[j + 2] = st.pearl[2] + 0.05; a = 0.55; }
          a *= sm(sc * 1.2);
        } else if (s === CLOUD) {
          const ph = prm[q + 3];
          pos[j] = prm[q] * (1 + 0.18 * wide) + 0.12 * sin(T * 0.35 + ph); pos[j + 1] = prm[q + 1] * (1 - 0.2 * wide) + 0.05 * sin(T * 0.5 + ph * 2); pos[j + 2] = prm[q + 2];
          a = 0.42;
        }
        alpha[i] = a;
      }
    }

    function resize() {
      const w = innerWidth || canvas.clientWidth || 390, h = innerHeight || canvas.clientHeight || 844;
      renderer.setSize(w, h, false);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wide = sm((camera.aspect - 0.75) / 0.95);
      // hai con ngang hàng, đầu rồng và đầu phượng cùng độ cao, sát hai bên minh châu như đang ôm lấy ngọc
      dOff = [-0.25 - 0.5 * wide, 0.35, 0];
      pOff = [0.5 + 0.55 * wide, 0.35 - 1.95, 0];
      path = makePath(dOff);
      // đo khung hình ở tư thế đứng để căn camera
      const keep = { ...st }, kt = st.time;
      Object.assign(st, { slide: 0, wave: 0.05, jaw: 0.3, amp: 0.3, twist: 0, flapE: 0.42, fold: 0.15, ph: 0, yaw: 0, w: 1, pp: [PA[0] + pOff[0], PA[1] + pOff[1], PA[2] + pOff[2]], hc: [0, 0, 0], hr: 1, hth: 0, hy: 0, pearlS: 1, time: 4.5 });
      camera.position.set(0, 0, 20); target.set(0, 0, 0);
      pose();
      const xs = [], ys = [];
      for (let i = 0; i < n; i += 3) if (sys[i] !== CLOUD) { xs.push(pos[i * 3]); ys.push(pos[i * 3 + 1]); }
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
      const q = (a, f) => a[Math.floor(f * (a.length - 1))];
      const x0 = q(xs, 0.004), x1 = q(xs, 0.996), y0 = q(ys, 0.004), y1 = q(ys, 0.996);
      Object.assign(st, keep); st.time = kt;
      const half = Math.tan((camera.fov * PI) / 360);
      const bw = Math.max(abs(x0), abs(x1)) * 1.1, bh = (y1 - y0) / 2 * 1.12; // chừa biên cho cánh vỗ cao và phần gần máy quay
      const short = h < 560 && camera.aspect > 1; // điện thoại xoay ngang: chữ chiếm phần lớn hơn
      const room = camera.aspect < 1 ? 0.7 : short ? 0.6 : 0.72; // chừa chỗ cho chữ phía dưới và nút Bỏ qua phía trên
      dist = max(bw / (half * camera.aspect), bh / (room * half)) * (camera.aspect < 1 ? 1.0 : 1.02);
      hh = dist * half;
      target.set(0, (y0 + y1) / 2 - hh * (camera.aspect < 1 ? 0.15 : short ? 0.24 : 0.14), 0);
      U.uPx.value = (renderer.getPixelRatio() * h * 0.043) / half;
      bgU.uA.value = camera.aspect;
      for (let i = 0; i < n; i++) {
        const g = (seed() + seed() + seed() - 1.5) * 0.08;
        beam[i * 3] = g; beam[i * 3 + 1] = target.y + (seed() * 2 - 1) * hh * 1.08; beam[i * 3 + 2] = (seed() - 0.5) * 0.3;
      }
    }
    st.time = 0;
    resize();
    addEventListener('resize', resize);

    function step(dt) {
      t += dt * (opt.speed || 1);
      U.uT.value += dt;
      st.time = U.uT.value;
      // rồng bơi vào: đầu đi theo đường cuộn từ dưới lên, chậm dần
      setChoreo(t, dt);
      st.pearlS = sm(span(t, 1.6, TL.ignite)) * (1 + 0.18 * span(t, TL.ignite, TL.morph) + 0.04 * sin(st.time * 3));
      pose();

      // hạt tụ lại thành hình
      const morph = span(t, TL.morph, TL.done), M = morph;
      for (let i = 0; i < n; i++) {
        const j = i * 3, s = sys[i];
        const start = s <= D_TAIL ? 0.05 : s === CLOUD ? 0.1 : s === PEARL ? 1.6 : 0.25;
        const dur = s === CLOUD ? 2.2 : s <= D_TAIL ? 0.9 : 1.6;
        const f = outC((t - start - delay[i]) / dur);
        if (f < 1) { const k = 1 - f; pos[j] += spawn[j] * k * 2.2; pos[j + 1] += spawn[j + 1] * k * 2.2; pos[j + 2] += spawn[j + 2] * k * 2.2; }
        let a = alpha[i] * sm(f * 1.4);
        if (M > 0) {
          let m = clamp(M * 1.7 - sd[i] * 0.7); m = m * m * (3 - 2 * m);
          const sw = m * (1 - m) * 2.2, r = sd[i] * 44 + st.time * 1.5;
          pos[j] = pos[j] + (beam[j] - pos[j]) * m + cos(r) * sw;
          pos[j + 1] = pos[j + 1] + (beam[j + 1] - pos[j + 1]) * m + sin(sd[i] * 71) * sw;
          pos[j + 2] = pos[j + 2] + (beam[j + 2] - pos[j + 2]) * m + sin(r) * sw;
          a = a + (0.9 - a) * m;
          if (s === CLOUD) a *= 1 - m;
        }
        alpha[i] = a;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aA.needsUpdate = true;
      if (t > TL.flash && !flashed) { flashed = true; kick = 0.55; }
      kick *= Math.exp(-dt * 2.4);
      bloom.strength = 0.3 + 0.15 * span(t, TL.ignite, TL.morph) + kick * 0.7;
      bgU.uGlow.value = 0.32 * sm(span(t, 1.5, 4.5)) * (1 - 0.6 * M) + kick * 0.6;
      DU.uFade.value = 1 - 0.6 * M;

      // camera: lượn từ góc nghiêng về chính diện, dừng hẳn trước khi tan thành vệt sáng
      const still = 1 - sm(span(t, TL.morph - 0.6, TL.morph + 0.5));
      const yaw = (-0.3 * (1 - inOut(span(t, 0, 5.2))) + 0.12 * sin(span(t, 4.4, 6.6) * PI) + px * 0.18) * still;
      const pitch = (0.24 * (1 - inOut(span(t, 0, 5.0))) + 0.04 + py * 0.08) * still;
      const d = dist * (1.12 - 0.12 * inOut(span(t, 0, 5)));
      camera.position.set(target.x + Math.sin(yaw) * d * Math.cos(pitch), target.y + Math.sin(pitch) * d, target.z + Math.cos(yaw) * d * Math.cos(pitch));
      camera.lookAt(target);
      // quầng sáng nền đi theo minh châu trên màn hình
      v3.set(...st.pearl).project(camera);
      if (Number.isFinite(v3.x)) bgU.uC.value.set(v3.x, v3.y);

      if (words < 1 && t > TL.w1) { words = 1; opt.onWords(0); }
      if (words < 2 && t > TL.w2) { words = 2; opt.onWords(1); }
      if (words < 3 && t > TL.w3) { words = 3; opt.onWords(2); }
      if (words < 4 && t > TL.done - 0.35) { words = 4; opt.onWords(-1); }
      if (!sealed && t >= TL.done) { sealed = true; opt.onDone(); }
      composer.render();
    }
    function frame(now) {
      if (dead) return;
      const raw = last ? (now - last) / 1000 : 0.016;
      last = now;
      if (raw > 0.034 && raw < 0.3) slow++;
      if (++frames === 50) {
        if (slow > 22 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); }
        else if (slow > 30) bloom.enabled = false;
        frames = slow = 0;
      }
      step(min(0.1, max(0, raw)));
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
        geo.dispose(); dg.dispose(); composer.dispose(); bloom.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      },
    };
  }

  App.intro3d = (canvas, opt) => (opt.style === 'long-phung' ? longPhung(canvas, opt) : classic(canvas, opt));
})();
