/* LONG – PHỤNG HẠT VÀNG 3D (style: 'long-phung-hat')
   Rồng phượng theo tranh nét HANG LINH/image.png, dựng hoàn toàn bằng hạt vàng (js/intro-hat-data.js, sinh từ tools/hat-long-phung.py).
   Mỗi hạt gắn vào khung xương trong không gian: hạt rồng bám sống lưng (u, ngang, dày), hạt phượng bám thân, bản lề cánh, gốc đuôi.
   Rồng lượn từ trên xuống rồi cuộn mình vào thế, phượng xoắn ngược chiều bay lên → chữ lồng kết hạt → tan thành vệt sáng dọc
   đúng chỗ hai cánh cửa khép. Toạ độ: điểm ảnh của tranh mẫu, gốc giữa (240, 240), y hướng lên. Chuyển động tính trên GPU. */
(function () {
  const other = App.intro3d;
  const PI = Math.PI, TAU = PI * 2, { sin, cos, pow, abs, min, max, hypot, floor, sqrt } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - pow(-2 * p + 2, 3) / 2);

  /* Mốc (giây): bay quấn 0–4,8 · chữ lồng 4,3–5,6 · vệt sáng lướt 5,6–6,8 · tan 7,6–9 */
  const TL = { w1: 0.6, w2: 2.8, w3: 5.1, land: 4.8, flash: 4.6, mono: 4.3, morph: 7.6, done: 9.0 };
  const TONES = {
    'luc-bao': { a: [0.004, 0.036, 0.024], b: [0.001, 0.008, 0.006], glow: [0.006, 0.036, 0.022] },
    xanh: { a: [0.006, 0.030, 0.066], b: [0.001, 0.008, 0.020], glow: [0.008, 0.030, 0.056] },
  };

  /* Sống lưng rồng ở thế đứng: [x, y, nửa bề ngang, độ sâu], đầu → chót đuôi */
  const SPINE = [
    [150, 259, 12, 4], [120, 257, 13, 2], [100, 259, 14, 0], [85, 269, 15, 0], [78, 286, 15, 2], [85, 305, 16, 6], [106, 321, 15, 12], [130, 330, 14, 16],
    [147, 338, 14, 18], [159, 353, 14, 18], [164, 371, 14, 18], [161, 392, 14, 16], [150, 408, 14, 12], [132, 421, 13, 6], [105, 427, 11, 0], [81, 420, 10, -5],
    [68, 403, 10, -9], [67, 386, 10, -12], [79, 370, 10, -15], [101, 365, 10, -18], [126, 371, 10, -22], [141, 385, 9, -25], [150, 402, 6, -26], [153, 420, 5, -24],
  ];
  /* Lối bay vào, nối tiếp từ chót đuôi ngược về lúc xuất hiện: [x, y, z] */
  const ENTRY = [[162, 462, -20], [205, 505, 0], [290, 505, 50], [365, 440, 95], [385, 350, 60], [320, 285, -70], [205, 265, -130], [95, 225, -80], [60, 150, 40], [140, 95, 135], [270, 90, 125], [375, 45, 20], [400, -60, -80], [330, -190, -100], [180, -300, -60], [60, -420, 0], [0, -560, 0], [0, -760, 0]];
  /* Phượng: tâm thân lúc đứng và đường bay lên */
  const PC = [282, 135];
  const FLY = [[40, 640, -60], [60, 520, 60], [170, 430, 135], [320, 400, 110], [410, 340, 0], [370, 270, -125], [230, 225, -135], [110, 185, -40], [120, 160, 70], [225, 150, 100], [335, 148, 75], [385, 146, 35], [345, 140, 6], [282, 135, 0]];

  function spline(P, per, dim) {
    const out = [], N = P.length - 1;
    for (let i = 0; i < N; i++) for (let k = 0; k < per; k++) {
      const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(N, i + 2)], t = k / per, o = [];
      for (let j = 0; j < dim; j++) o.push(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));
      out.push(o);
    }
    out.push(P[N].slice(0, dim));
    return out;
  }
  const norm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  const NS = 40; // số đốt sống gửi lên GPU

  /* Đường trượt của rồng: đốt đầu ở cung 0, thân nằm trên [0, len], sau đó là lối vào */
  function track() {
    const P = spline([...SPINE.map(([x, y, , z]) => [x - 240, 240 - y, z]), ...ENTRY.map(([x, y, z]) => [(x - 162) * 0.72 - 78, 240 - y, z])], 12, 3);
    const nBody = (SPINE.length - 1) * 12, S = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
    // mặt tranh (B) hướng về người xem ở thế đứng, hướng ra ngoài trục xoắn khi đang bay
    let B = P.map((p, i) => { const w = sm((i - nBody) / 40), r = hypot(p[0], p[2]) || 1; return norm([w * p[0] / r, 0, (1 - w) + w * (p[2] / r + 0.55)]); });
    B = B.map((_, i) => { const s = [0, 0, 0]; if (i <= nBody) return [0, 0, 1]; for (let k = -10; k <= 10; k++) { const q = B[clamp(i + k, 0, B.length - 1)]; s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } return norm(s); });
    const at = (s) => {
      s = clamp(s, 0, S[S.length - 1] - 0.01);
      let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
      const f = (s - S[a]) / (S[b] - S[a]), L = (A) => [0, 1, 2].map((c) => A[a][c] + (A[b][c] - A[a][c]) * f);
      return { P: L(P), B: L(B) };
    };
    return { at, len: S[nBody], total: S[S.length - 1] };
  }

  /* Khung xương tại từng đốt: T dọc thân, N ngang thân trong mặt tranh */
  function pose(tr, slide, time, amp, Pout, Nout) {
    const F = [];
    for (let i = 0; i < NS; i++) {
      const u = i / (NS - 1), f = tr.at(slide + u * tr.len), k = amp * (0.35 + 0.65 * u) * sm(u * 5);
      f.w = k * sin(2.0 * time - 8 * u); f.d = k * 1.6 * cos(1.6 * time - 6.5 * u);
      F.push(f);
    }
    for (let i = 0; i < NS; i++) {
      const a = F[max(0, i - 1)].P, b = F[min(NS - 1, i + 1)].P, T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = norm(cross(F[i].B, T)), Z = cross(T, N);
      for (let c = 0; c < 3; c++) { Pout[i * 3 + c] = F[i].P[c] + N[c] * F[i].w + Z[c] * F[i].d; Nout[i * 3 + c] = N[c]; }
    }
  }

  /* ---------- Hạt ---------- */
  const DRAGON = 0, BIRD = 1, WING = 2, FAR = 3, TAIL = 4, MONO = 5, HIDDEN = 6;
  // bộ phận lắc quanh gốc: [gốc x, gốc y, biên độ rad, pha, độ trễ theo khoảng cách, từ khoảng cách này trở đi]
  const SWAY = {
    1: [150, 256, 0.075, 0, 0.045, 14], 2: [166, 268, 0.10, 1.2, 0, 0], 3: [203, 271, 0.17, 0.6, 0.05, 0],
    4: [82, 308, 0.10, 0.4, 0.012, 8], 5: [100, 300, 0.09, 2.2, 0.012, 8], 6: [72, 392, 0.10, 3.4, 0.012, 8], 7: [170, 398, 0.10, 4.8, 0.012, 8], 8: [153, 418, 0.10, 1.0, 0.04, 0],
    13: [296, 154, 0.05, 1.5, 0.01, 6], 14: [262, 64, 0.12, 0.3, 0.07, 0], 12: [303, 144, 0.075, 0.8, 0.021, 10],
  };
  const LEG_U = { 4: [82, 306], 5: [100, 316], 6: [68, 392], 7: [163, 396] };

  function build(tr, keep, rand) {
    const raw = atob(window.HAT_LONG_PHUNG), n = floor(raw.length / 6), B = (i) => raw.charCodeAt(i);
    const Ps = new Float32Array(NS * 3), Ns = new Float32Array(NS * 3);
    pose(tr, 0, 0, 0, Ps, Ns);
    const rs = spline(SPINE.map((p) => [p[0], p[1], p[2]]), 12, 3), R = [];
    for (let i = 0; i < NS; i++) { let best = 1e9, r = 10; for (const q of rs) { const d = hypot(q[0] - 240 - Ps[i * 3], 240 - q[1] - Ps[i * 3 + 1]); if (d < best) { best = d; r = q[2]; } } R.push(r); }
    // nội suy đốt sống giống hệt trong shader để thế đứng khớp đúng tranh
    const frame = (u) => {
      const f = clamp(u, 0, 0.99999) * (NS - 1), i = floor(f), k = f - i, L = (A) => [0, 1, 2].map((c) => A[i * 3 + c] * (1 - k) + A[(i + 1) * 3 + c] * k);
      const T = (j) => { const a = max(0, j - 1), b = min(NS - 1, j + 1); return norm([0, 1, 2].map((c) => Ps[b * 3 + c] - Ps[a * 3 + c])); };
      const t0 = T(i), t1 = T(i + 1), t = norm(t0.map((v, c) => v * (1 - k) + t1[c] * k)); let N = L(Ns); const d = N[0] * t[0] + N[1] * t[1] + N[2] * t[2];
      N = norm(N.map((v, c) => v - t[c] * d));
      return { P: L(Ps), T: t, N, Z: cross(t, N), R: R[i] * (1 - k) + R[i + 1] * k };
    };
    const near = (x, y) => { // đốt gần nhất, đoạn thân nằm trước được ưu tiên ở chỗ chồng nhau
      let best = 1e9, u = 0;
      for (let k = 0; k <= 320; k++) { const q = NEAR[k], d = hypot(x - q.P[0], y - q.P[1]) / q.R - q.P[2] * 0.012; if (d < best) { best = d; u = k / 320; } }
      return u;
    };
    const NEAR = []; for (let k = 0; k <= 320; k++) NEAR.push(frame(k / 320));

    const A = [], W = [], I = [], Q = []; // vị trí cục bộ · lắc (hướng, biên độ, pha) · (cỡ, sáng, hạt giống, loại) · (pháp tuyến, u)
    const legU = {}; for (const k in LEG_U) legU[k] = near(LEG_U[k][0] - 240, 240 - LEG_U[k][1]);
    for (let i = 0; i < n * keep; i++) {
      const o = i * 6, x = (B(o) + B(o + 1) * 256) / 128 - 240, y = 240 - (B(o + 2) + B(o + 3) * 256) / 128, part = B(o + 4) >> 4, ink = (B(o + 4) & 15) / 15, th = B(o + 5) / 12;
      const size = ink ? 0.78 + 0.5 * ink + rand() * 0.25 : 0.7 + rand() * 0.3, lit = ink ? 0.42 + 0.58 * ink : 0.17, sd = rand();
      const s = SWAY[part]; let sx = 0, sy = 0, ph = 0;
      if (s) {
        const dx = x + 240 - s[0], dy = y - 240 + s[1], d = hypot(dx, dy) || 1, k = s[2] * max(0, d - s[5]) * (part === 1 ? sm((150 - 240 - x) / 40) : 1);
        sx = -dy / d * k; sy = dx / d * k; ph = s[3] + d * s[4] + (part === 12 || part === 1 ? Math.atan2(dy, dx) * 1.6 : 0);
      }
      const push = (a, w, nrm, u, kind, dim = 1) => { A.push(...a); W.push(...w); I.push(size, lit * dim, sd, kind); Q.push(...nrm, u); };
      if (part <= 8) {
        const u = part === 0 ? near(x, y) : part <= 3 ? 0 : part === 8 ? 1 : legU[part], f = part === 0 ? NEAR[Math.round(u * 320)] : frame(u);
        const dx = x - f.P[0], dy = y - f.P[1], a = dx * f.T[0] + dy * f.T[1], b = dx * f.N[0] + dy * f.N[1];
        let z, nb = 0, nz = 1, wa = sx * f.T[0] + sy * f.T[1], wb = sx * f.N[0] + sy * f.N[1], q = ph;
        if (part === 0) {
          const e = abs(b) / f.R; z = f.R * sqrt(max(0, 1 - e * e)); nb = clamp(b / f.R, -1, 1) * (e < 1.05 ? 1 : 0.2); nz = sqrt(max(0.04, 1 - nb * nb));
          if (e > 1) { const k = (e - 1) * f.R * 0.09; wa = k; wb = 0; q = u * 22; } // vây lưng phất
        } else z = th * (part === 1 ? 1.15 : part <= 3 ? 0.6 : 0.8) + (part === 5 ? -8 : part === 4 || part === 7 ? 5 : 0);
        push([a, b, z], [wa, wb, abs(wa) + abs(wb) ? hypot(wa, wb) * 0.8 : 0, q], [0, nb, nz], u, DRAGON);
        if (z > 3 && rand() < 0.62) push([a, b, part === 5 ? -16 - z : -z], [wa, wb, 0, q], [0, nb, -nz], u, DRAGON, 0.8); // nửa sau của khối
      } else {
        const X = x + 240 - PC[0], Y = y - 240 + PC[1], kind = part === 10 ? WING : part === 11 ? FAR : part === 12 ? TAIL : BIRD;
        const d = part === 12 ? hypot(x + 240 - 303, y - 240 + 144) : 0, an = part === 12 ? Math.atan2(y - 240 + 144, x + 240 - 303) : 0;
        const z = part === 12 ? th * 0.45 + d * 0.3 * sin(an * 5 + 0.6) * sm(d / 90) : kind === BIRD ? th * (part === 9 ? 1.1 : 0.6) : th * 0.35;
        push([X, Y, z], [sx, sy, hypot(sx, sy) * 0.9, ph], [0, 0, 1], 0, kind);
        if (kind === BIRD && z > 3 && rand() < 0.6) push([X, Y, -z], [sx, sy, 0, ph], [0, 0, -1], 0, kind, 0.8);
      }
    }
    // đoạn đuôi bị thân che trong tranh: thêm vảy để lúc bay thân liền mạch, đậu xuống thì mờ đi
    for (let i = 0; i < 900 * keep; i++) {
      const u = 0.925 + 0.075 * rand(), a = rand() * TAU, r = frame(u).R * 0.95; A.push(0, cos(a) * r, sin(a) * r); W.push(0, 0, 0, 0);
      I.push(0.9 + rand() * 0.3, rand() < 0.5 ? 0.85 : 0.4, rand(), HIDDEN); Q.push(0, cos(a), sin(a), u);
    }
    return { A, W, I, Q };
  }

  /* Chữ lồng: vẽ ra canvas rồi gieo hạt, khung 100 × 60 điểm quanh gốc */
  function monogram(count, rand) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = 500; c.height = 300;
    const x = c.getContext('2d', { willReadFrequently: true }); if (!x) return null;
    const [a, b] = (window.CONFIG && CONFIG.monogram) || ['L', 'H'];
    x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = 3;
    for (const [s, px, py, z] of [[a, 122, 205, 230], ['&', 250, 208, 125], [b, 378, 205, 230]]) { x.font = `${z}px pinyon, cursive`; x.fillText(s, px, py); x.strokeText(s, px, py); }
    const D = x.getImageData(0, 0, 500, 300).data, at = [];
    for (let i = 0; i < 150000; i++) if (D[i * 4 + 3] > 120) at.push(i);
    if (!at.length) return null;
    return Array.from({ length: count }, () => { const i = at[floor(rand() * at.length)]; return [((i % 500) + rand() - 250) / 5, (150 - floor(i / 500) - rand()) / 5]; });
  }

  const FRAG = `varying vec3 vC; varying float vO;
    void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.12,d); a=a*a*0.75+smoothstep(0.26,0.08,d)*0.6; gl_FragColor=vec4(vC*a*vO,a*vO); }`;

  function particles(canvas, opt) {
    const { THREE } = window;
    if (!THREE || !window.HAT_LONG_PHUNG) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { return null; }
    const low = (navigator.hardwareConcurrency || 8) <= 4, rand = Math.random;
    renderer.setPixelRatio(min(low ? 1.5 : 2, devicePixelRatio || 1));
    renderer.toneMapping = 0; // không nén tông: hạt chồng nhau vẫn giữ sắc vàng, không bạc màu
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 10, 6000);
    const op = (window.CONFIG && CONFIG.effects && CONFIG.effects.opening) || {}, tone = TONES[op.tone] || TONES['luc-bao'];
    const V3 = (a) => new THREE.Vector3(...a);

    const bgU = { uA: { value: 1 }, uGlow: { value: 0 }, uCa: { value: V3(tone.a) }, uCb: { value: V3(tone.b) }, uCg: { value: V3(tone.glow) }, uBeam: { value: 0 } };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: bgU,
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.999,1.0); }',
      fragmentShader: `varying vec2 v; uniform float uA,uGlow,uBeam; uniform vec3 uCa,uCb,uCg; void main(){
        float d=length(vec2(v.x*min(uA,1.4),v.y-0.1)*vec2(0.85,0.75)); vec3 c=mix(uCa,uCb,smoothstep(0.0,1.25,d));
        c+=uCg*uGlow*exp(-d*d*4.0); float b=v.x*uA; c+=vec3(1.0,0.72,0.32)*uBeam*(0.5*exp(-b*b*900.0)+0.10*exp(-b*b*40.0));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.0025; gl_FragColor=vec4(c,1.0); }`,
    }));
    bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

    const tr = track(), S = build(tr, low ? 0.6 : 1, rand), nMono = low ? 1800 : 3200, base = S.I.length / 4;
    for (let i = 0; i < nMono; i++) { S.A.push(0, 0, 0); S.W.push(0, 0, 0, 0); S.I.push(0.85 + rand() * 0.4, 1, rand(), MONO); S.Q.push(0, 0, 1, 0); }
    const geo = new THREE.BufferGeometry(), attr = (k, a, n) => { const b = new THREE.BufferAttribute(new Float32Array(a), n); geo.setAttribute(k, b); return b; };
    const aPos = attr('position', S.A, 3); attr('aW', S.W, 4); attr('aI', S.I, 4); attr('aQ', S.Q, 4);
    let hasMono = false, dead = false;
    const sowMono = () => {
      const m = dead ? null : monogram(nMono, rand); if (!m) return;
      hasMono = true; m.forEach((p, i) => { aPos.array[(base + i) * 3] = p[0]; aPos.array[(base + i) * 3 + 1] = p[1]; aPos.array[(base + i) * 3 + 2] = (rand() - 0.5) * 5; }); aPos.needsUpdate = true;
    };
    if (typeof document !== 'undefined') Promise.resolve(document.fonts && document.fonts.load('230px pinyon', 'LH&')).then(sowMono, sowMono);

    const arr = () => new Float32Array(NS * 3), Sp = arr(), Sn = arr();
    const U = {
      uT: { value: 0 }, uGo: { value: 0 }, uPx: { value: 1 }, uM: { value: 0 }, uSp: { value: Sp }, uSn: { value: Sn }, uD: { value: V3([0, 0, 0]) },
      uB: { value: V3([0, 0, 0]) }, uRot: { value: V3([0, 0, 0]) }, uFlap: { value: V3([0, 0, 0]) }, uFlow: { value: 0 }, uMono: { value: V3([0, 0, 0]) }, uMs: { value: V3([1, 0, 0]) },
      uCam: { value: V3([0, 0, 1000]) }, uBeam: { value: V3([0, 0, 300]) }, uSweep: { value: -9 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `attribute vec4 aW,aI,aQ; varying vec3 vC; varying float vO;
        uniform float uT,uGo,uPx,uM,uFlow,uSweep; uniform vec3 uSp[${NS}],uSn[${NS}],uD,uB,uRot,uFlap,uMono,uMs,uCam,uBeam;
        vec3 tang(int i){ return normalize(uSp[min(i+1,${NS - 1})]-uSp[max(i-1,0)]); }
        vec3 bird(vec3 p){ float c=cos(uRot.z),s=sin(uRot.z); p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y); c=cos(uRot.x);s=sin(uRot.x); p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z); c=cos(uRot.y);s=sin(uRot.y); p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z); return p; }
        float h(float n){ return fract(sin(n*91.7)*4373.5); }
        void main(){
          int kind=int(aI.w+0.5); float sd=aI.z; vec3 p=position,n=vec3(0.0,0.0,1.0);
          vec3 sw=vec3(aW.xy*sin(uT*2.1-aW.w),aW.z*cos(uT*1.7-aW.w)); p+=sw*(1.0+0.5*uFlow);
          float lit=aI.y, on=1.0, root=1.0;
          if(kind==0||kind==6){ if(kind==6) on=smoothstep(0.05,0.4,uFlow);
            float f=clamp(aQ.w,0.0,0.99999)*${(NS - 1).toFixed(1)}; int i=int(f); float k=f-float(i);
            vec3 P=mix(uSp[i],uSp[i+1],k),T=normalize(mix(tang(i),tang(i+1),k)),N=mix(uSn[i],uSn[i+1],k); N=normalize(N-T*dot(N,T)); vec3 Z=cross(T,N);
            n=N*aQ.y+Z*aQ.z; p=P+T*p.x+N*p.y+Z*p.z+uD;
          } else if(kind<=4){
            if(kind==2||kind==3){ // cánh: quay quanh bản lề dọc thân, chót cánh trễ nhịp
              float side=kind==2?1.0:-1.0; vec2 ax=vec2(0.82,-0.57),up=vec2(0.57,0.82),d=p.xy-vec2(4.0,kind==2?12.0:20.0);
              float c=dot(d,ax),hh=dot(d,up),v=clamp(hh/120.0,0.0,1.2),a0=0.34,a=a0+uFlap.x*sin(uFlap.y-v*1.35)*(0.75+0.45*v)+uFlap.z,H=max(hh,0.0)/cos(a0);
              p.xy=vec2(4.0,kind==2?12.0:20.0)+ax*(c+uFlow*H*0.18)+up*(min(hh,0.0)+H*cos(a)); p.z=p.z*side+side*(4.0+H*sin(a)); root=mix(1.0,smoothstep(-0.1,0.45,v)*0.8+0.2,uFlow); n=vec3(0.0,0.0,1.0);
            } else if(kind==4){ // đuôi: lúc bay duỗi dài ra sau, lúc đậu xoè rủ
              vec2 r=vec2(21.0,-9.0),d=p.xy-r; float L=length(d),a=uFlow*min(0.38,L*0.003); float c=cos(a),s=sin(a);
              d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); p.xy=r+d; p.z*=1.0+uFlow*0.4; p.z+=uFlow*sin(uT*2.4-L*0.018)*L*0.07;
            } else n=vec3(0.0,0.0,aQ.z);
            p=bird(p)+uB; n=bird(n);
          } else { p=vec3(p.xy*uMs.x,p.z)+uMono; on=uMs.y; }
          vec3 vw=normalize(uCam-p); float nd=dot(n,vw);
          float sh=kind==2||kind==3||kind==4||kind==5?1.0:0.10+0.90*smoothstep(-0.15,0.65,nd);
          // tụ hạt lúc đầu; chữ lồng tụ riêng
          float g=kind==5?clamp((uMs.z-sd*0.45)/0.55,0.0,1.0):clamp((uGo+0.35-sd*0.7)/1.15,0.0,1.0); g=1.0-pow(1.0-g,3.0);
          vec3 r=vec3(h(sd+1.0)-0.5,h(sd+2.0)-0.5,h(sd+3.0)-0.5); p+=r*(kind==5?130.0:420.0)*(1.0-g);
          p+=r*1.1*sin(uT*3.0+sd*50.0);                                      // hạt rung nhẹ, không đứng chết
          float loose=step(0.965,h(sd+7.0)),q=fract(uT*0.22+sd*13.0); if(kind!=5){ p+=loose*q*vec3(r.x*70.0,-34.0*q+16.0*r.y,r.z*70.0); on*=1.0-loose*q; }
          float glint=pow(0.5+0.5*sin(uT*(2.0+3.0*h(sd+4.0))+sd*90.0),12.0);
          float band=exp(-pow((p.x*0.75+p.y*0.66-uSweep)/34.0,2.0));
          vec3 col=mix(vec3(0.80,0.27,0.015),vec3(1.0,0.53,0.09),smoothstep(0.15,0.95,lit*(0.35+0.65*sh)+0.2*(h(sd+5.0)-0.5))); 
          col=mix(col,vec3(1.0,0.78,0.36),clamp(glint*0.8+band*0.6,0.0,1.0));
          float al=lit*sh*root*(kind==1?1.25:1.0)*(0.85+1.1*glint+1.2*band)*on*smoothstep(0.0,0.5,g), sz=aI.x*(1.0+0.45*glint);
          if(uM>0.0){ float m=clamp(uM*1.7-sd*0.7,0.0,1.0); m=m*m*(3.0-2.0*m); float w=m*(1.0-m)*230.0,a=sd*44.0+uT*1.5;
            vec3 b=vec3((h(sd+8.0)+h(sd+9.0)+h(sd+10.0)-1.5)*7.0,uBeam.y+(h(sd+11.0)*2.0-1.0)*uBeam.z,(h(sd+12.0)-0.5)*20.0);
            p=mix(p,b,m)+vec3(cos(a),sin(sd*71.0),sin(a))*w; al=mix(al,0.42,m)*(1.0+m*(1.0-m)*2.0); }
          vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; float s=uPx*sz/-mv.z; gl_PointSize=clamp(s,1.2,40.0);
          vC=col; vO=al*0.86*min(1.0,s*s/1.6);
        }`,
    });
    const points = new THREE.Points(geo, mat); points.frustumCulled = false; scene.add(points);

    /* Bụi vàng rơi lại sau đường bay + bụi nền */
    const NT = low ? 700 : 1500, tp = new Float32Array(NT * 3), tb = new Float32Array(NT * 4).fill(-99), tg = new THREE.BufferGeometry();
    const tA = new THREE.BufferAttribute(tp, 3), tB = new THREE.BufferAttribute(tb, 4); tg.setAttribute('position', tA); tg.setAttribute('aB', tB);
    const trail = new THREE.Points(tg, new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: U.uPx, uM: U.uM }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `attribute vec4 aB; uniform float uT,uPx,uM; varying vec3 vC; varying float vO; void main(){ float a=(uT-aB.x)/2.4,k=a>0.0&&a<1.0?1.0:0.0; vec3 p=position+vec3(aB.y,aB.z,aB.w)*a*46.0; p.y-=a*a*48.0;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=k>0.5?projectionMatrix*mv:vec4(2.0,2.0,2.0,1.0); gl_PointSize=max(1.0,uPx*(1.25-0.6*a)/-mv.z); vC=mix(vec3(1.0,0.66,0.2),vec3(0.9,0.3,0.03),a);
        vO=k*pow(1.0-a,1.4)*(0.45+0.45*sin(uT*9.0+aB.y*60.0))*(1.0-uM); }`,
    }));
    trail.frustumCulled = false; scene.add(trail);
    const dn = low ? 140 : 260, dp = new Float32Array(dn * 3), dg = new THREE.BufferGeometry();
    for (let i = 0; i < dn; i++) { dp[i * 3] = (rand() - 0.5) * 1300; dp[i * 3 + 1] = (rand() - 0.5) * 1300; dp[i * 3 + 2] = -rand() * 500 + 60; }
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: U.uPx, uM: U.uM }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fragmentShader: FRAG,
      vertexShader: `uniform float uT,uPx,uM; varying vec3 vC; varying float vO; void main(){ vec3 p=position; p.y=mod(p.y+uT*(9.0+9.0*fract(p.x*0.37))+650.0,1300.0)-650.0; p.x+=sin(uT*0.4+p.z)*18.0;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.0,uPx*1.3/-mv.z); vC=vec3(1.0,0.58,0.16); vO=(0.16+0.16*sin(uT*1.6+position.x))*(1.0-0.6*uM); }`,
    }));
    dust.frustumCulled = false; scene.add(dust);

    const composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.45, 0.55);
    composer.addPass(bloom); composer.addPass(new THREE.OutputPass());

    /* Bố cục. Dọc: phượng trên, rồng dưới, kéo sát nhau cho to · ngang: đứng hai bên, chữ lồng ở giữa */
    let dist = 1000, cy = 0, hh = 300, wide = 0, bo = [0, 0], mo = [0, 0, 1], dOff = [0, 0];
    function resize() {
      const w = innerWidth || canvas.clientWidth || 390, h = innerHeight || canvas.clientHeight || 844;
      renderer.setSize(w, h, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      wide = sm((camera.aspect - 0.7) / 0.6);
      const mix = (a, b) => a + (b - a) * wide;
      dOff = [mix(28, -95), mix(-34, 82)]; bo = [mix(-34, 80), mix(34, -62)]; mo = [mix(92, 0), mix(-196, 20), 1.35];
      const x0 = min(-217 + dOff[0], -21 + bo[0]), x1 = max(2 + dOff[0], 212 + bo[0]), y0 = min(-236 + dOff[1], -82 + bo[1]), y1 = max(43 + dOff[1], 236 + bo[1]);
      const half = Math.tan((camera.fov * PI) / 360), short = h < 560 && camera.aspect > 1, room = camera.aspect < 1 ? 0.71 : short ? 0.62 : 0.72;
      const cx = (x0 + x1) / 2; dOff[0] -= cx; bo[0] -= cx; mo[0] -= cx * (1 - wide); if (wide > 0.5) mo[0] = (2 + dOff[0] - 21 + bo[0]) / 2;
      dist = max(((x1 - x0) / 2) * 1.09 / (half * camera.aspect), (y1 - y0) / 2 / (room * half));
      hh = dist * half; cy = (y0 + y1) / 2 - hh * (camera.aspect < 1 ? 0.13 : short ? 0.24 : 0.15);
      U.uPx.value = (renderer.getPixelRatio() * h * 1.55) / half / 2 * (low ? 1.2 : 1);
      U.uBeam.value.set(0, cy, hh * 1.08); bgU.uA.value = camera.aspect;
    }
    resize(); addEventListener('resize', resize);
    let px = 0, py = 0, cxm = 0, cym = 0;
    const move = (e) => { px = e.clientX / (innerWidth || 1) - 0.5; py = e.clientY / (innerHeight || 1) - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    /* Đường bay của phượng theo độ dài cung, góc quay đầu cộng dồn để không giật ngược */
    const fly = spline(FLY.map(([x, y, z]) => [x - 240, 240 - y, z]), 24, 3), fs = [0], yawA = [];
    for (let i = 1; i < fly.length; i++) fs.push(fs[i - 1] + hypot(fly[i][0] - fly[i - 1][0], fly[i][1] - fly[i - 1][1], fly[i][2] - fly[i - 1][2]));
    for (let i = 0; i < fly.length; i++) { const a = fly[max(0, i - 6)], b = fly[min(fly.length - 1, i + 6)]; let y = Math.atan2(b[2] - a[2], a[0] - b[0]); if (i) { while (y - yawA[i - 1] > PI) y -= TAU; while (y - yawA[i - 1] < -PI) y += TAU; } yawA.push(y); }
    { const e = Math.round(yawA[yawA.length - 1] / TAU) * TAU, last = yawA[yawA.length - 1] - e; yawA.forEach((v, i) => { yawA[i] = v - e - last * sm(i / yawA.length * 3 - 2); }); }
    const flyAt = (q) => { const s = clamp(q) * fs[fs.length - 1]; let i = 1; while (i < fs.length - 1 && fs[i] < s) i++; const f = (s - fs[i - 1]) / (fs[i] - fs[i - 1] || 1), L = (a, b) => a + (b - a) * f; return { p: [0, 1, 2].map((c) => L(fly[i - 1][c], fly[i][c])), yaw: L(yawA[i - 1], yawA[i]) }; };

    let t = 0, last = 0, raf = 0, words = 0, sealed = false, flashed = false, kick = 0, slow = 0, frames = 0, beat = 0, head = 0, due = 0;
    const emit = (x, y, z, spread) => { const i = head++ % NT, j = i * 3, k = i * 4; tp[j] = x + (rand() - 0.5) * spread; tp[j + 1] = y + (rand() - 0.5) * spread; tp[j + 2] = z + (rand() - 0.5) * spread; tb[k] = U.uT.value; tb[k + 1] = rand() - 0.5; tb[k + 2] = rand() - 0.5; tb[k + 3] = rand() - 0.5; };
    // đi nhanh rồi hãm dần êm tới đúng chỗ
    const glide = (x) => { x = clamp(x); return 1 - pow(1 - x, 2.1); };

    function step(dt, paint = true) {
      t += dt * (opt.speed || 1); U.uT.value += dt; U.uGo.value = t;
      const T = U.uT.value, gone = glide(t / TL.land), busy = 1 - sm(span(t, TL.land - 1.7, TL.land + 0.3));
      pose(tr, (1 - gone) * min(1500, tr.total - tr.len - 5), T, 2.2 + 3.5 * busy, Sp, Sn);
      U.uD.value.set(dOff[0], dOff[1], 0);
      const g2 = glide((t - 0.15) / (TL.land + 0.1)), f = flyAt(0.22 + 0.78 * g2), f2 = flyAt(0.22 + 0.78 * min(1, g2 + 0.02));
      beat += dt * (2.5 + 4.2 * busy); const dip = sin(beat - 0.4) * (2 + 5 * busy);
      const e = fly[fly.length - 1][0]; U.uB.value.set(e + (f.p[0] - e) * (0.4 + 0.6 * wide) + bo[0] - 34 * busy * (1 - wide), f.p[1] + bo[1] - dip, f.p[2]);
      U.uRot.value.set(clamp((f2.yaw - f.yaw) * 1.4, -0.45, 0.45) * busy, f.yaw, -clamp((f2.p[1] - f.p[1]) * 0.012, -0.35, 0.35) * busy + 0.02 * sin(T * 1.1));
      U.uFlap.value.set(0.24 + 0.42 * busy, beat, 0.02 + 0.42 * busy); U.uFlow.value = busy;
      if (busy > 0.03 && t < TL.land + 0.5) {
        due += dt * (low ? 170 : 360) * busy; while (due > 1) { due--; if (rand() < 0.62) emit(U.uB.value.x, U.uB.value.y - 8, U.uB.value.z, 60); else { const i = floor(rand() * NS) * 3; emit(Sp[i] + dOff[0], Sp[i + 1] + dOff[1], Sp[i + 2], 24); } }
        tA.needsUpdate = tB.needsUpdate = true;
      }
      U.uMono.value.set(mo[0], mo[1], 12); U.uMs.value.set(mo[2], hasMono ? 1 : 0, span(t, TL.mono, TL.mono + 1.5));
      U.uSweep.value = -330 + 720 * span(t, 5.5, 7.0) - (t < 5.5 ? 900 : 0);
      const M = U.uM.value = span(t, TL.morph, TL.done);
      if (t > TL.flash && !flashed) { flashed = true; kick = 0.5; }
      kick *= Math.exp(-dt * 2.2);
      bloom.strength = 0.2 + kick * 0.45 + 0.2 * sm(M); bgU.uGlow.value = 0.9 * sm(span(t, 1, 4.5)) * (1 - 0.7 * M) + kick * 1.4; bgU.uBeam.value = sm(span(M, 0.45, 1)) * 0.9;

      cxm += (px - cxm) * min(1, dt * 4); cym += (py - cym) * min(1, dt * 4);
      const still = 1 - sm(span(t, TL.morph - 0.5, TL.morph + 0.5)), hold = span(t, TL.land - 0.6, TL.morph);
      const yaw = (-0.42 * (1 - inOut(span(t, 0, 5))) + 0.24 * sin(hold * TAU) * sm(hold * 4) + cxm * 0.45) * still, pitch = (0.2 * (1 - inOut(span(t, 0, 5))) + 0.03 + cym * 0.18) * still;
      const d = dist * (1.1 - 0.1 * inOut(span(t, 0, 5)));
      camera.position.set(sin(yaw) * d * cos(pitch), cy + sin(pitch) * d, cos(yaw) * d * cos(pitch)); camera.lookAt(0, cy, 0); U.uCam.value.copy(camera.position);

      if (words < 1 && t > TL.w1) { words = 1; opt.onWords(0); }
      if (words < 2 && t > TL.w2) { words = 2; opt.onWords(1); }
      if (words < 3 && t > TL.w3) { words = 3; opt.onWords(2); }
      if (words < 4 && t > TL.done - 0.35) { words = 4; opt.onWords(-1); }
      if (!sealed && t >= TL.done) { sealed = true; opt.onDone(); }
      if (paint) composer.render();
    }
    function frame(now) {
      if (dead) return;
      const raw = last ? (now - last) / 1000 : 0.016; last = now;
      if (raw > 0.034 && raw < 0.3) slow++;
      if (++frames === 45) {
        if (slow > 18 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(renderer.getPixelRatio() > 1.4 ? 1.25 : 1); resize(); } else if (slow > 28) bloom.enabled = false;
        frames = slow = 0;
      }
      step(clamp(raw, 0, 0.1));
      raf = requestAnimationFrame(frame);
    }
    return {
      start: () => { raf = requestAnimationFrame(frame); },
      skip: () => { t = max(t, TL.done); },
      seek: (s) => { while (t < s) step(1 / 30, false); step(0); },
      pause: () => { cancelAnimationFrame(raf); },
      dispose: () => {
        dead = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move);
        geo.dispose(); tg.dispose(); dg.dispose(); composer.dispose(); bloom.dispose(); renderer.dispose(); renderer.forceContextLoss();
      },
    };
  }

  App.intro3d = (canvas, opt) => (opt.style === 'long-phung-hat' ? particles(canvas, opt) || other(canvas, { ...opt, style: 'long-phung-2d' }) : other(canvas, opt));
})();
