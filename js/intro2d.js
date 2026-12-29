/* LONG – PHỤNG 2D ÉP KIM (style: 'long-phung-2d')
   Tranh vàng phẳng trên nền giấy theo tinh thần bìa mẫu (HANG LINH/comment/image.png), vẽ bằng nét vector trên canvas 2D:
   nét kim tự chạy → mảng vàng phủ đầy → vệt sáng lướt qua → rồng uốn mình, râu bờm bay, phượng vỗ cánh, đuôi đung đưa
   → tan thành bụi kim tụ về vệt sáng dọc, đúng chỗ hai cánh cửa khép. Không cần WebGL.
   Toạ độ theo khung mẫu 960×1320 điểm. Nét khắc là nét đục thủng lớp vàng nên luôn lộ đúng nền giấy bên dưới. */
(function () {
  const other = App.intro3d;
  const PI = Math.PI, TAU = PI * 2, { sin, cos, pow, abs, min, max, hypot, floor, round } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - pow(-2 * p + 2, 3) / 2);

  /* Mốc (giây): nét chạy 0,1–2,6 · phủ vàng 1,5–3,3 · chữ lồng 2,7–4 · vệt sáng 3,2–4,6 · tan 7,0–8,4 */
  const TL = { w1: 0.6, w2: 2.6, w3: 4.9, morph: 7.0, done: 8.4 };
  const TONES = {
    xanh: { a: '#4c80a8', b: '#20486a', shadow: 'rgba(12,32,52,.55)' },
    'luc-bao': { a: '#11664b', b: '#052c20', shadow: 'rgba(2,22,15,.62)' },
  };

  const GOLD = '#ead6a8';

  /* ---------- Hình học ---------- */
  // đường cong đi qua các điểm, chia đều: trả về [x, y, pháp tuyến x, pháp tuyến y]
  function curve(P, n) {
    const raw = [], N = P.length - 1;
    for (let i = 0; i < N; i++) for (let k = 0; k < 14; k++) {
      const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(N, i + 2)], t = k / 14;
      raw.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
    raw.push(P[N]);
    const L = [0];
    for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const len = L[L.length - 1], out = [];
    for (let i = 0, j = 0; i <= n; i++) {
      const s = (i / n) * len;
      while (j < L.length - 2 && L[j + 1] < s) j++;
      const f = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)), a = raw[j], b = raw[j + 1], d = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -(b[1] - a[1]) / d, (b[0] - a[0]) / d]);
    }
    out.len = len;
    return out;
  }
  const tip = (v, k = 7) => Math.sqrt(clamp(v * k + 0.01)); // gốc bo tròn
  const flame = (w) => (v) => w * tip(v, 5) * pow(1 - v, 0.8) * (0.6 + 2 * v * (1 - v));
  const feather = (w) => (v) => w * pow(sin(PI * pow(clamp(v * 0.94 + 0.06), 0.72)), 0.7);
  const whip = (w, e = 0.6) => (v) => (w * pow(1 - v, e) + 0.7) * tip(v, 40);

  /* Một phiến: đường tim + bề rộng. o: sw độ lay, ph pha, mid nét giữa, barb số nét tơ, ord thứ tự vẽ 0..1 */
  function blade(P, wf, o = {}) {
    const c = curve(P, o.n || 16), n = c.length - 1, W = c.map((_, i) => wf(i / n)), X = new Float32Array((n + 1) * 6);
    return {
      ord: o.ord || 0, len: c.len * 2.1,
      build(T, wind) {
        const A = (o.sw || 0) * c.len * wind, ph = o.ph || 0;
        for (let i = 0; i <= n; i++) {
          const v = i / n, d = A ? A * pow(v, 1.5) * (sin(T * 2.1 + ph - v * 3) + 0.4 * sin(T * 3.3 + ph * 2 - v * 4)) : 0, q = c[i], w = W[i];
          const x = q[0] + q[2] * d, y = q[1] + q[3] * d, k = i * 6;
          X[k] = x; X[k + 1] = y; X[k + 2] = x + q[2] * w; X[k + 3] = y + q[3] * w; X[k + 4] = x - q[2] * w; X[k + 5] = y - q[3] * w;
        }
      },
      outline(g) {
        g.moveTo(X[2], X[3]);
        for (let i = 1; i <= n; i++) g.lineTo(X[i * 6 + 2], X[i * 6 + 3]);
        for (let i = n; i >= 0; i--) g.lineTo(X[i * 6 + 4], X[i * 6 + 5]);
        g.closePath();
      },
      ink: o.mid || o.barb || o.eye ? (g) => {
        const at = (v, e, s) => { const x = clamp(v) * n, i = min(n - 1, floor(x)), f = x - i, k = i * 6, j = s > 0 ? 2 : 4, l = (a) => X[k + a] + (X[k + 6 + a] - X[k + a]) * f, a = l(0), b = l(1); return [a + (l(j) - a) * e, b + (l(j + 1) - b) * e]; };
        const m0 = o.mid ? o.mid[0] : 0.04, m1 = o.mid ? o.mid[1] : 0.8;
        g.beginPath(); g.moveTo(...at(m0, 0, 1));
        for (let i = 1; i <= 12; i++) g.lineTo(...at(m0 + (m1 - m0) * (i / 12), 0, 1));
        g.lineWidth = o.ink || 1.5; g.stroke();
        if (o.barb) {
          g.beginPath();
          for (let i = 0; i < o.barb; i++) for (const s of [-1, 1]) {
            const v = (o.b0 || 0.16) + ((o.b1 || 0.86) - (o.b0 || 0.16)) * ((i + (s > 0 ? 0.5 : 0)) / o.barb), r = o.lean || 0.06;
            g.moveTo(...at(v, 0.22, s)); g.lineTo(...at(v + r, 0.8, s));
          }
          g.lineWidth = 0.9; g.stroke();
        }
        if (o.eye) {
          const [x, y] = at(o.eye, 0, 1);
          // mắt công: khoét tròn, vành vàng, nhân đục
          const dot = (r, op) => { g.globalCompositeOperation = op; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
          dot(13.5, 'destination-out'); dot(11.6, 'source-over'); dot(8.2, 'destination-out'); dot(4.8, 'source-over'); g.globalCompositeOperation = 'destination-out';
        }
      } : null,
    };
  }

  /* Hình cứng viết bằng đường SVG; inks: [[đường, bề nét], ...], holes: các mảng đục thủng */
  const SVGNS = 'http://www.w3.org/2000/svg';
  function rigid(d, o = {}) {
    const p = new Path2D(d), e = document.createElementNS(SVGNS, 'path');
    e.setAttribute('d', d);
    const inks = (o.inks || []).map(([s, w]) => [new Path2D(s), w]), holes = (o.holes || []).map((s) => new Path2D(s));
    return {
      ord: o.ord || 0, len: e.getTotalLength(), path: p,
      ink: inks.length || holes.length ? (g) => { for (const [k, w] of inks) { g.lineWidth = w; g.stroke(k); } for (const h of holes) g.fill(h); } : null,
    };
  }

  /* Nhóm cứng: khi đã phủ vàng thì chụp thành ảnh một lần rồi chỉ di chuyển, xoay, co giãn. box: khung bao [x, y, rộng, cao] */
  const solid = (list, box) => Object.assign(list, { box });

  /* ---------- RỒNG ---------- */
  const PATH = [[205, 792], [150, 812], [114, 880], [128, 958], [195, 1018], [270, 1062], [326, 1125], [312, 1202], [240, 1252], [155, 1242], [106, 1180], [126, 1108], [200, 1072], [276, 1098], [322, 1178], [352, 1268], [425, 1325], [520, 1318], [596, 1262]];
  const NB = 110, SPLIT = 0.56;
  const RAD = (u) => 4.5 + 38 * pow(1 - clamp(u), 0.6) * (1 + 0.12 * sin(PI * min(1, u * 3)));

  function makeDragon() {
    const base = curve(PATH, NB), len = base.len, C = base.map((q) => [...q]);
    // T và lưng: pháp tuyến của curve() trỏ về phía lưng khi đi từ gáy xuống đuôi
    const at = (u) => { const x = clamp(u) * NB, i = min(NB - 1, floor(x)), f = x - i, a = C[i], b = C[i + 1]; return a.map((v, k) => v + (b[k] - v) * f); };
    const update = (T, k) => {
      for (let i = 0; i <= NB; i++) {
        const u = i / NB, q = base[i], w = k * (2.6 + 10 * u) * sin(1.9 * T - 7.5 * u), s = k * 3 * cos(1.4 * T - 5 * u);
        C[i][0] = q[0] + q[2] * w + s * 0.4; C[i][1] = q[1] + q[3] * w + s;
      }
      for (let i = 0; i <= NB; i++) {
        const a = C[max(0, i - 1)], b = C[min(NB, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        C[i][2] = -(b[1] - a[1]) / d; C[i][3] = (b[0] - a[0]) / d;
      }
    };
    const DIR = base[20][2] < 0 ? 1 : -1; // lưng ở bên trái đoạn cổ
    const off = (q, n) => [q[0] + q[2] * n * DIR, q[1] + q[3] * n * DIR];
    const ribbon = (u0, u1, ord) => {
      const i0 = round(u0 * NB), i1 = round(u1 * NB);
      const side = (g, s, r = 1) => { for (let i = i0; i <= i1; i++) { const p = off(C[i], s * r * RAD(i / NB)); i === i0 ? g.moveTo(...p) : g.lineTo(...p); } };
      return {
        ord, len: (u1 - u0) * len * 2.1, build() {},
        outline(g) {
          side(g, 1);
          for (let i = i1; i >= i0; i--) g.lineTo(...off(C[i], -RAD(i / NB)));
          g.closePath();
        },
        edges(g) { side(g, 1); side(g, -1); },
        ink(g) {
          g.beginPath(); side(g, -1, 0.26); g.lineWidth = 2.2; g.stroke();   // ngăn lưng – bụng
          g.beginPath();                                                     // vạch bụng
          for (let u = 0.03 + (u0 ? SPLIT : 0); u < u1 - 0.03; u += 0.0175 + 0.004 * (1 - u)) { const q = at(u), r = RAD(u); g.moveTo(...off(q, -r * 0.44)); g.lineTo(...off(at(u + 0.002), -r * 0.86)); }
          g.lineWidth = 1.5; g.stroke();
          g.beginPath();                                                     // vảy lưng: hàng cung so le, thưa dần về đuôi
          let k = 0;
          for (let u = 0.05 + (u0 ? SPLIT : 0); u < min(u1 - 0.02, 0.97); u += 0.0155, k++) {
            const r = RAD(u), m = k % 2 ? 2 : 3;
            for (let j = 0; j < m; j++) {
              const c = -0.08 + (0.92 * (j + (k % 2 ? 1 : 0.5))) / 3, h = 0.15;
              const a = off(at(u), r * (c - h)), b = off(at(u + 0.0165), r * c), d = off(at(u), r * (c + h));
              g.moveTo(...a); g.quadraticCurveTo(2 * b[0] - (a[0] + d[0]) / 2, 2 * b[1] - (a[1] + d[1]) / 2, ...d);
            }
          }
          g.lineWidth = 0.95; g.stroke();
        },
      };
    };
    const fins = (u0, u1, ord) => {
      const list = [];
      for (let u = u0; u < u1; u += 0.0205) list.push(u);
      return {
        ord, len: 90, build() {}, dashEach: true,
        outline(g) {
          list.forEach((u, i) => {
            const r = RAD(u), h = (24 + 7 * (i % 2)) * (1 - 0.5 * u), a = off(at(u - 0.011), r * 0.8), b = off(at(u + 0.013), r * 0.8), t = off(at(u + 0.03), r + h), m = off(at(u + 0.002), r + h * 0.55), n = off(at(u + 0.019), r + h * 0.3);
            g.moveTo(...a); g.quadraticCurveTo(...m, ...t); g.quadraticCurveTo(...n, ...b); g.closePath();
          });
        },
      };
    };

    /* Đầu: khung riêng, gốc ở khớp gáy, mõm hướng +x (chưa nghiêng) */
    const back = [], beard = [], jawS = [], front = [], whisker = [];
    // râu bên kia, sừng, bờm
    const HT = 0.42, HSC = 1.16, hp = (x, y) => { const a = (x - 205) / HSC, b = (y - 792) / HSC; return [a * cos(HT) + b * sin(HT), -a * sin(HT) + b * cos(HT)]; };
    back.push(blade([[150, -6], hp(420, 842), hp(452, 804), hp(492, 808), hp(512, 842), hp(494, 866), hp(474, 852)], whip(3.6), { n: 44, sw: 0.012, ph: 1.7, ord: 0.25 }));
    for (const [dx, dy, k] of [[22, 6, 0.86], [0, 0, 1]]) {
      const h = (P, w, n) => back.push(blade(P.map(([x, y]) => [dx + x * k, dy + y * k]), whip(w, 0.8), { n: n || 18, ord: 0.12 }));
      h([[-2, -46], [-26, -74], [-54, -92], [-76, -118], [-84, -150]], 7.5, 22);
      h([[-44, -86], [-42, -108], [-50, -130]], 4.6); h([[-72, -112], [-94, -118], [-114, -134]], 4.2);
    }
    const mane = [];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) {
      const g = k / 7, a = -2.25 - g * 1.25 - (r ? 0.07 : 0), L = (r ? 104 : 142) * (1 - 0.3 * g) * (0.92 + 0.16 * sin(k * 2.4 + r)), x = 20 - g * 38 + r * 12, y = -40 + g * 58, up = 0.42 - 0.12 * g;
      mane.push(blade([[x, y], [x + cos(a - up) * L * 0.34, y + sin(a - up) * L * 0.34], [x + cos(a - up * 0.4) * L * 0.7, y + sin(a - up * 0.4) * L * 0.7], [x + cos(a + up * 0.45) * L, y + sin(a + up * 0.45) * L]],
        flame(r ? 11.5 : 13.5), { n: 18, sw: 0.035, ph: k * 0.8 + r * 2, mid: [0.1, 0.62], ink: 1.2, ord: 0.02 + 0.12 * g }));
    }
    back.push(...mane);
    // hàm dưới, khớp ở (20, 20)
    for (let k = 0; k < 5; k++) beard.push(blade([[96 - k * 17, 20], [90 - k * 19, 38], [74 - k * 19, 47], [64 - k * 20, 62 - k * 2]], flame(7), { n: 12, sw: 0.05, ph: k, ord: 0.2 }));
    jawS.push(blade([[20, 6], [52, 2], [80, -8], [98, -8], [106, -20]], feather(6), { n: 16, mid: [0.1, 0.8], ord: 0.22 })); // lưỡi
    for (const [x, h] of [[30, 9], [42, 9], [54, 10], [66, 10], [78, 11], [106, 24]]) jawS.push(rigid(`M${x - 4.5},6 Q${x - 2},${-h * 0.4} ${x + 1},${-h} Q${x + 3.5},${-h * 0.3} ${x + 5},6Z`, { ord: 0.22 }));
    jawS.push(rigid('M-10,2 C14,10 46,12 76,6 C92,2 100,-4 112,-3 C124,0 126,14 116,22 C106,30 92,28 82,26 C56,34 24,32 4,24 C-12,18 -20,6 -10,2Z', { ord: 0.18, inks: [['M8,16 C34,22 62,20 84,13', 1.5], ['M96,8 C102,6 108,8 110,13', 1.4]] }));
    // răng nanh hàm trên rồi tới khối đầu
    for (const [x, h] of [[60, 9], [72, 9], [84, 10], [96, 10], [108, 11], [138, 26], [150, 15]]) front.push(rigid(`M${x - 5},-2 Q${x - 2},${h * 0.6 + 4} ${x - 3},${h + 6} Q${x + 4},${h * 0.5} ${x + 5},-2Z`, { ord: 0.2 }));
    front.push(blade([[148, -30], [140, -44], [128, -48], [122, -62]], flame(6.5), { n: 12, ord: 0.16 }));
    front.push(blade([[160, -28], [158, -42], [150, -50], [150, -62]], flame(5.5), { n: 12, ord: 0.16 }));
    front.push(rigid('M-34,20 C-44,-8 -28,-44 6,-54 C26,-60 48,-58 62,-47 C72,-40 80,-32 90,-28 C104,-23 116,-26 126,-34 C136,-42 154,-42 163,-32 C172,-24 172,-10 163,-3 C156,3 146,1 138,2 C128,4 122,-1 112,1 C94,4 80,8 66,15 C48,25 34,32 14,32 C-6,33 -28,34 -34,20Z', {
      ord: 0.1,
      inks: [['M160,-7 C146,-10 132,-5 118,-7 C98,-8 80,-1 64,7 C52,13 42,15 32,13', 1.6], ['M96,-22 C101,-17 102,-12 99,-7', 1.2], ['M106,-23 C111,-18 112,-13 109,-8', 1.2], ['M116,-26 C121,-21 122,-15 119,-10', 1.2],
        ['M140,-30 C148,-36 158,-31 155,-23 C152,-17 143,-19 145,-25', 2], ['M40,-14 C48,-8 60,-6 74,-10', 1.3], ['M20,-2 C10,6 8,16 14,26', 1.4], ['M4,-14 C-8,-4 -12,10 -6,24', 1.2], ['M86,-24 C82,-30 74,-36 66,-39', 1.2]],
      holes: ['M42,-22 C50,-36 70,-37 84,-22 C74,-13 54,-12 42,-22Z'],
    }));
    front.push(rigid('M58,-24 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0Z', { ord: 0.12, holes: ['M66.5,-30 C70,-26 70,-21 66.5,-17.5 C63.5,-21 63.5,-26 66.5,-30Z'] }));
    // mày rậm, vây má, tai
    front.push(blade([[92, -26], [74, -40], [48, -46], [18, -62], [-10, -92]], flame(9.5), { n: 18, mid: [0.1, 0.55], ink: 1.1, ord: 0.08 }));
    front.push(blade([[62, -44], [38, -58], [16, -76], [6, -100]], flame(7), { n: 14, ord: 0.08 }));
    front.push(blade([[34, 10], [8, 14], [-20, 6], [-48, 16]], flame(11), { n: 14, mid: [0.1, 0.6], ink: 1.2, ord: 0.12 }));
    front.push(blade([[30, 24], [6, 32], [-20, 28], [-42, 42]], flame(9), { n: 14, mid: [0.1, 0.6], ink: 1.2, ord: 0.12 }));
    front.push(blade([[26, -18], [2, -20], [-24, -34], [-56, -34]], flame(11), { n: 14, mid: [0.1, 0.6], ink: 1.2, ord: 0.1 }));
    whisker.push(blade([[152, -4], hp(425, 893), hp(462, 868), hp(448, 812), hp(395, 768), hp(338, 734), hp(306, 692), hp(310, 652), hp(340, 636), hp(364, 654), hp(356, 680), hp(338, 678)], whip(4.6, 0.5), { n: 84, sw: 0.007, ph: 0.4, ord: 0 }));

    /* Chân: gốc ở bả vai, duỗi về +x */
    const leg = (ord) => {
      const L = [];
      for (let k = 0; k < 3; k++) L.push(blade([[34 - k * 9, 8], [22 - k * 12, 20], [6 - k * 12, 22 + k * 2], [-6 - k * 14, 34]], flame(5), { n: 10, ord }));
      for (const [a, l] of [[-1.0, 34], [-0.35, 40], [0.3, 37], [2.2, 24]]) {
        const c = cos(a), s = sin(a), e = a > 1 ? -1 : 1, P = (r, u) => [88 + c * r - s * u * e, -2 + s * r + c * u * e];
        L.push(blade([P(-4, 0), P(l * 0.45, -5), P(l * 0.8, -2), P(l, 8)], (v) => 5.2 * pow(1 - v, 0.55) * (0.8 + 0.5 * sin(PI * v)) + 0.3, { n: 14, ord, mid: [0.62, 0.66], ink: 1.6 }));
      }
      L.push(rigid('M-27,-6 C-25,-28 4,-34 24,-23 C42,-14 60,-13 80,-14 C94,-14 98,2 88,10 C78,16 66,9 52,12 C36,16 28,22 8,24 C-14,26 -28,12 -27,-6Z', { ord, inks: [['M14,-17 C26,-9 27,6 16,15', 1.4], ['M74,-8 C78,-3 78,2 75,6', 1.2]] }));
      return solid(L, [-60, -60, 210, 130]);
    };
    solid(jawS, [-35, -45, 180, 95]); solid(front, [-75, -115, 260, 170]);
    const tuft = [];
    for (let k = 0; k < 9; k++) {
      const a = -1.05 + (2.1 * k) / 8, L = 122 - 40 * abs(a);
      tuft.push(blade([[-10, 0], [L * 0.32 * cos(a * 0.7), L * 0.32 * sin(a * 0.9)], [L * 0.7 * cos(a), L * 0.7 * sin(a)], [L * cos(a * 0.8 - 0.2), L * sin(a * 0.8 - 0.2)]], flame(11), { n: 16, sw: 0.05, ph: k * 0.6, mid: [0.15, 0.6], ink: 1.1, ord: 0.98 }));
    }
    const LEG = { farF: leg(0.3), nearF: leg(0.32), mid: leg(0.5), rear: leg(0.68) };
    const rear = ribbon(SPLIT - 0.02, 1, 0.75), front2 = ribbon(0, SPLIT, 0.4), fR = fins(SPLIT - 0.02, 0.985, 0.8), fF = fins(0.05, SPLIT, 0.45);

    /* Thứ tự vẽ từ sau ra trước */
    return (T, k, draw) => {
      update(T, k);
      const limb = (L, u, n, rot, flip, s) => { const q = at(u), p = off(q, n * RAD(u)); draw(L, p[0], p[1], rot + 0.05 * k * sin(T * 1.5 + u * 9), s, flip * s); };
      const e = at(1), ea = Math.atan2(e[1] - C[NB - 3][1], e[0] - C[NB - 3][0]);
      draw(tuft, e[0], e[1], ea, 0.8, 0.8);
      draw([fR, rear]);
      limb(LEG.rear, 0.6, -0.15, PI - 0.12, 1, 0.68);
      limb(LEG.farF, 0.13, 0.5, PI - 0.1, -1, 0.72);
      draw([fF, front2]);
      limb(LEG.nearF, 0.15, -0.1, 0.02, 1, 0.92);
      limb(LEG.mid, 0.345, -0.1, -0.12, 1, 0.9);
      const h = at(0.004), tilt = HT + 0.045 * k * sin(T * 1.3), open = 0.3 + k * (0.05 + 0.06 * sin(T * 1.7));
      draw(back, h[0], h[1], tilt, HSC, HSC);
      const c = cos(tilt) * HSC, s = sin(tilt) * HSC;
      for (const l of [beard, jawS]) draw(l, h[0] + 22 * c - 16 * s, h[1] + 22 * s + 16 * c, tilt + open, HSC, HSC);
      for (const l of [front, whisker]) draw(l, h[0], h[1], tilt, HSC, HSC);
    };
  }

  /* ---------- PHƯỢNG ---------- */
  function makePhoenix() {
    const wingAnim = { f: 1, lag: 0 };
    const WINGS = [
      { at: [548, 428], arm: [[0, 0], [22, -52], [64, -98], [118, -140]], tips: [[212, -206], [226, -170], [222, -132], [210, -98], [194, -66], [172, -38], [146, -14], [116, 4], [84, 14], [56, 16]], k: 1 },
      { at: [566, 406], arm: [[0, 0], [-10, -54], [-2, -106], [12, -150]], tips: [[18, -236], [42, -218], [60, -188], [72, -156], [80, -122], [82, -90], [76, -60], [62, -34], [44, -14]], k: 0.8 },
    ];
    // cánh vỗ: co giãn theo hướng vuông góc thân (cánh nghiêng về phía người xem), đầu cánh trễ nhịp
    const ax = [0.93, 0.36], up = [0.36, -0.93];
    const wing = (W, ord) => {
      const L = [], n = W.tips.length, A = curve(W.arm, 40);
      [[1, 17], [0.62, 13], [0.36, 10]].forEach(([len, w], layer) => {
        const cnt = n + layer * 2;
        for (let i = 0; i < cnt; i++) {
          const g = i / (cnt - 1), a = A[round((1 - g * 0.96) * 40)], x = g * (n - 1), k = min(n - 2, floor(x)), T = W.tips[k].map((v, c) => v + (W.tips[k + 1][c] - v) * (x - k));
          const dx = (T[0] - a[0]) * len, dy = (T[1] - a[1]) * len, bow = 0.05 * (1 - g * 2.4), P = (r, b) => [a[0] + dx * r - dy * bow * b, a[1] + dy * r + dx * bow * b];
          L.push(blade([P(0, 0), P(0.35, 1), P(0.72, 0.7), P(1, 0)], feather(w * (1 - 0.25 * g)), { n: layer ? 12 : 18, mid: [0.1, layer ? 0.62 : 0.82], ink: 1.2, barb: layer ? 0 : 7, lean: 0.07, b0: 0.45, b1: 0.86, ord: ord + 0.1 * g }));
        }
      });
      L.push(blade(W.arm, (v) => 10 * (1 - 0.68 * v) * tip(v, 9), { n: 30, ord }));
      // a: dọc thân, b: vuông góc thân. b' = b·(1+f), a' = a + trễ·b
      L.warp = () => { const f = 1 + wingAnim.f * W.k, l = wingAnim.lag * W.k * 0.18, x = [l * ax[0] + f * up[0], l * ax[1] + f * up[1]]; return [ax[0] * ax[0] + x[0] * up[0], ax[1] * ax[0] + x[1] * up[0], ax[0] * ax[1] + x[0] * up[1], ax[1] * ax[1] + x[1] * up[1]]; };
      return solid(L, [-60, -285, 340, 340]);
    };
    const far = wing(WINGS[1], 0.3), near = wing(WINGS[0], 0.34);

    const notch = (s) => (v) => s * (v < 0.34 ? 4 + 3 * v : v < 0.78 ? 9 * sm(span(v, 0.34, 0.5)) + 4 + 13 * pow(sin(PI * span(v, 0.32, 0.86)), 0.8) * (0.7 + 0.3 * (1 - ((v - 0.34) * 9.5) % 1)) : (13 + 15 * sin(PI * pow(span(v, 0.78, 1), 0.8))) * pow(1 - span(v, 0.86, 1), 0.62) * (0.82 + 0.18 * (1 - ((v - 0.34) * 14) % 1)) + 0.3);
    const plume = (P, s, ph) => blade(P, notch(s), { n: 110, sw: 0.02, ph, mid: [0.1, 0.84], ink: 1.7, barb: 22, lean: 0.024, b0: 0.36, b1: 0.955, eye: 0.89, ord: 0.72 + ph * 0.04 });
    const tail = [
      plume([[655, 470], [725, 490], [780, 570], [792, 660], [752, 742], [700, 790], [648, 818]], 0.84, 3.3),
      plume([[655, 464], [755, 474], [840, 560], [882, 670], [886, 770], [866, 850], [836, 912]], 0.84, 4.4),
    ];
    const S = [[[715, 428], [748, 416], [778, 412]], [[762, 436], [800, 446], [832, 434]], [[772, 444], [830, 470], [872, 456]], [[780, 452], [872, 508], [940, 508]], [[790, 468], [880, 540], [948, 560]], [[770, 470], [842, 530], [900, 560]],
      [[700, 520], [690, 575], [668, 596]], [[712, 524], [722, 600], [684, 632]], [[722, 520], [745, 610], [702, 652]], [[700, 510], [672, 560], [640, 566]], [[740, 520], [790, 640], [764, 716]], [[752, 510], [815, 620], [800, 690]], [[690, 512], [664, 540], [646, 540]], [[765, 495], [862, 590], [872, 650]], [[780, 480], [890, 600], [905, 664]]];
    S.forEach((c, k) => tail.push(blade([[640, 466], ...c], whip(4.6, 0.7), { n: 26, sw: 0.035, ph: k * 0.7, ord: 0.55 + 0.012 * k })));
    tail.push(
      plume([[655, 462], [765, 468], [852, 528], [908, 606], [932, 680], [936, 736], [918, 800]], 1, 2.2),
      plume([[655, 468], [742, 478], [812, 545], [842, 640], [830, 730], [796, 800], [752, 868]], 1.06, 1.1),
      plume([[660, 474], [722, 484], [768, 538], [776, 602], [750, 655], [700, 690], [634, 712]], 1, 0),
    );
    const cover = [];
    for (let k = 0; k < 9; k++) { const a = -0.62 + k * 0.17; cover.push(blade([[606, 462], [650 + 8 * cos(a), 464 + 26 * a], [690, 468 + 62 * a], [724 - 8 * abs(a), 476 + 104 * a]], feather(8.5), { n: 14, mid: [0.2, 0.75], ink: 1.1, ord: 0.5 })); }

    const crest = [[[446, 297], [468, 280], [496, 282], [520, 297], [540, 296], [543, 281], [532, 278]], [[450, 294], [474, 266], [506, 264], [534, 277], [556, 268], [552, 252]], [[460, 299], [484, 293], [505, 306], [516, 324], [532, 327], [538, 314]]]
      .map((P, k) => blade(P, (v) => 10.5 * pow(1 - v, 0.75) * (0.45 + 1.1 * v) + 0.6, { n: 26, sw: 0.012, ph: k, mid: [0.08, 0.6], ink: 1.1, ord: 0.04 }));
    const leg = (dx) => [
      ...[[-24, -12], [-28, 5], [-14, 19], [13, 14]].map(([x, y]) => blade([[588 + dx, 535], [588 + dx + x * 0.6, 535 + y * 0.45], [588 + dx + x, 538 + y]], (v) => 3.6 * (1 - v) + 0.3, { n: 8, ord: 0.45 })),
      blade([[634 + dx, 517], [610 + dx, 530], [584 + dx, 536]], (v) => (5 - 1.2 * v) * tip(v, 9), { n: 14, ord: 0.45 }),
      blade([[566 + dx, 484], [600 + dx, 506], [638 + dx, 519]], (v) => (15 - 9.5 * v) * tip(v, 6) * tip(1 - v, 14), { n: 26, ord: 0.42 }),
    ];
    const legN = solid(leg(0), [535, 465, 125, 105]), legF = solid(leg(26), [560, 465, 125, 105]);
    // thân: khối liền từ mỏ tới gốc đuôi, lông cổ và lông ngực là nét khắc
    const ticks = [];
    for (let r = 0; r < 5; r++) for (let j = 0; j < 4; j++) { const x = 477 + j * 9 + r * 3.4 + (r % 2) * 4, y = 366 + r * 15 + j * 2; ticks.push(`M${x},${y} q2,8 7,13`); }
    for (let r = 0; r < 7; r++) for (let j = 0; j < 5; j++) { const x = 516 + r * 17 + (j % 2) * 8, y = 440 + j * 11 + r * 2.4; if (y < 488 - abs(r - 3) * 2) ticks.push(`M${x},${y - 5} q8,1 8,5 q0,5 -8,5`); }
    const body = rigid('M407,316 C420,306 434,301 446,295 C456,284 474,283 484,294 C495,307 494,330 500,350 C508,382 528,408 556,420 C590,430 632,440 666,466 C650,490 616,502 584,500 C540,498 500,474 482,436 C469,408 472,376 467,352 C463,340 452,335 443,327 C434,325 424,325 416,323 C424,321 432,320 438,318 C428,318 418,318 407,316Z', {
      ord: 0.02, inks: [[ticks.join(''), 1.15], ['M446,296 C450,304 450,314 444,326', 1.5], ['M472,303 C480,302 486,305 491,311', 2]],
      holes: ['M452,309 C456,299 469,298 476,306 C470,315 458,317 452,309Z'],
    });
    const iris = rigid('M460,307.5 a4.6,4.6 0 1,0 9.2,0 a4.6,4.6 0 1,0 -9.2,0Z', { ord: 0.06, holes: ['M463,307.5 a1.8,1.8 0 1,0 3.6,0 a1.8,1.8 0 1,0 -3.6,0Z'] });

    const trunk = solid([body, iris], [398, 275, 280, 240]);
    solid(cover, [595, 370, 160, 240]);
    return (T, k, draw) => {
      const ph = T * 3, s = sin(ph);
      wingAnim.f = k * (-0.13 + 0.15 * s * (0.82 + 0.18 * s)); wingAnim.lag = k * sin(ph - 1.1);
      const dy = -6 * k * sin(ph - 0.35), rot = 0.018 * k * sin(T * 1.5), c = cos(rot), n = sin(rot), px = 570, py = 440;
      const put = (L, x, y) => draw(L, px + (x - px) * c - (y - py) * n, py + (x - px) * n + (y - py) * c + dy, rot, 1, 1);
      put(tail, 0, 0); put(far, ...WINGS[1].at); put(legF, 0, 0); put(crest, 0, 0);
      put(trunk, 0, 0); put(cover, 0, 0); put(legN, 0, 0); put(near, ...WINGS[0].at);
    };
  }

  /* ---------- CẢNH ---------- */
  function flat(canvas, opt) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const op = window.CONFIG?.effects?.opening || {}, tone = TONES[op.tone] || TONES.xanh, low = (navigator.hardwareConcurrency || 8) <= 4;
    const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
    const [layer, L] = mk(), [paper, B] = mk(), [mono, Mo] = mk(), [shade, Sh] = mk();
    const dragon = makeDragon(), phoenix = makePhoenix();
    let W = 0, H = 0, dpr = 1, quality = low ? 1.5 : 2, S = 1, ox = 0, oy = 0, dOff = [0, 0], pOff = [0, 0], mPos = [0, 0, 1];
    let t = 0, clock = 0, last = 0, raf = 0, dead = false, words = 0, sealed = false, slow = 0, frames = 0, px = 0, py = 0, cx = 0, cy = 0, dust = null, motes = [];
    const move = (e) => { px = e.clientX / (innerWidth || 1) - 0.5; py = e.clientY / (innerHeight || 1) - 0.5; };
    addEventListener('pointermove', move, { passive: true });

    /* Vẽ một nhóm hình trong khung (x, y, góc, tỷ lệ) */
    let calm = false, delay = 0, wind = 0, baked = new Map();
    const line = 1.25;
    function draw(list, x = 0, y = 0, rot = 0, sx = 1, sy = 1) {
      L.save(); L.translate(x, y); if (rot) L.rotate(rot); L.scale(sx, sy);
      if (list.warp) L.transform(...list.warp(), 0, 0);
      if (calm && list.box) { // khoét hình bao rồi đặt ảnh đã chụp: nét khắc vẫn lộ đúng nền giấy
        const [gold, mask] = baked.get(list) || bake(list, abs(sx)), b = list.box;
        L.globalAlpha = 1; L.globalCompositeOperation = 'destination-out'; L.drawImage(mask, ...b);
        L.globalCompositeOperation = 'source-over'; L.drawImage(gold, ...b);
      } else shapes(L, list, 1 / abs(sx));
      L.restore();
    }
    function bake(list, scale) {
      const [bx, by, bw, bh] = list.box, z = S * dpr * scale, out = [mk(), mk()].map(([c, g], i) => {
        c.width = Math.ceil(bw * z); c.height = Math.ceil(bh * z);
        g.setTransform(c.width / bw, 0, 0, c.height / bh, 0, 0); g.translate(-bx, -by);
        g.fillStyle = g.strokeStyle = GOLD; g.lineJoin = g.lineCap = 'round';
        shapes(g, list, 1 / scale, i === 1);
        return c;
      });
      baked.set(list, out);
      return out;
    }
    function shapes(L, list, k, mask = false) {
      for (const s of list) {
        const p = calm ? 1 : span(t, 0.1 + delay + s.ord * 1.5, 1.15 + delay + s.ord * 1.5), f = calm ? 1 : sm(span(t, 1.55 + s.ord * 1.15, 2.1 + s.ord * 1.15));
        if (p <= 0) continue;
        if (s.build) s.build(clock, wind);
        const path = s.path;
        if (!path) { L.beginPath(); s.outline(L); }
        if (mask) { L.lineWidth = 3.4 * k; path ? L.fill(path) : L.fill(); path ? L.stroke(path) : L.stroke(); continue; }
        // khoét phần bị che + viền nền quanh hình
        L.globalCompositeOperation = 'destination-out'; L.globalAlpha = f > 0 ? 1 : p;
        if (f < 1) path ? L.fill(path) : L.fill(); // đã phủ đặc thì khỏi khoét
        if (f > 0) {
          L.globalAlpha = f; L.lineWidth = 3.4 * k;
          if (s.edges) { L.beginPath(); s.edges(L); L.stroke(); L.beginPath(); s.outline(L); } else path ? L.stroke(path) : L.stroke();
          L.globalCompositeOperation = 'source-over';
          path ? L.fill(path) : L.fill();
        }
        if (f < 1) { // nét kim đang chạy
          L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1 - f; L.lineWidth = line * k;
          if (p < 1) L.setLineDash([s.len * inOut(p) + 0.01, s.len * 1.2]);
          path ? L.stroke(path) : L.stroke();
          if (p < 1) L.setLineDash([]);
        }
        if (s.ink && f > 0) { L.globalCompositeOperation = 'destination-out'; L.globalAlpha = f; s.ink(L); }
      }
    }

    function drawMono() {
      if (dead) return;
      mono.width = mono.height = 900;
      const n = App.names || [], ini = (p, d) => ((p && p.name) || p || d).toString().trim().split(/\s+/).pop()[0] || d;
      Mo.fillStyle = Mo.strokeStyle = '#fff'; Mo.textAlign = 'center'; Mo.textBaseline = 'middle'; Mo.lineWidth = 7; Mo.lineJoin = 'round';
      for (const [c, x, y, z] of [[ini(n[0], 'L'), 240, 300, 400], ['&', 402, 440, 190], [ini(n[1], 'H'), 540, 590, 400]]) { Mo.font = `${z}px pinyon, cursive`; Mo.fillText(c, x, y); Mo.strokeText(c, x, y); }
    }
    Promise.resolve(document.fonts && document.fonts.load('400px pinyon', 'LH&')).then(drawMono, drawMono);

    function resize() {
      W = innerWidth || 390; H = innerHeight || 844; dpr = min(quality, devicePixelRatio || 1);
      for (const c of [canvas, layer, paper]) { c.width = round(W * dpr); c.height = round(H * dpr); }
      const a = W / H, wide = sm((a - 0.7) / 0.9), tall = a < 1, short = H < 560 && !tall;
      shade.width = round(W * 0.8); shade.height = round(H * 0.8);
      dOff = [-142 * wide, -82 * wide]; pOff = [172 * wide, 112 * wide];
      const x0 = 14 + dOff[0], x1 = 968 + pOff[0], y0 = 160 + pOff[1], y1 = 1400 + dOff[1], top = tall ? 0.11 : 0.05, foot = tall ? 0.24 : short ? 0.3 : 0.24;
      S = min((W * 0.96) / (x1 - x0), (H * (1 - top - foot)) / (y1 - y0));
      ox = W / 2 - (S * (x0 + x1)) / 2; oy = H * (top + (1 - top - foot) * (tall ? 0.62 : 0.5)) - (S * (y0 + y1)) / 2;
      mPos = [482 + 38 * wide, 706 - 16 * wide, 0.3 * (1 + 0.6 * wide)];
      // nền giấy: quầng sáng + sợi giấy
      const g = B.createRadialGradient(W * 0.45, H * 0.36, 0, W * 0.45, H * 0.36, max(H * 0.75, W * 0.62));
      g.addColorStop(0, tone.a); g.addColorStop(1, tone.b);
      B.setTransform(dpr, 0, 0, dpr, 0, 0); B.fillStyle = g; B.fillRect(0, 0, W, H);
      const [tile, G] = mk(); tile.width = tile.height = 256;
      for (let i = 0; i < 5200; i++) { const v = Math.random() < 0.5; G.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; const l = 2 + Math.random() * 12; G.fillRect(Math.random() * 256, Math.random() * 256, v ? l : 1, v ? 1 : l); }
      B.setTransform(1, 0, 0, 1, 0, 0); B.fillStyle = B.createPattern(tile, 'repeat'); B.fillRect(0, 0, paper.width, paper.height);
      motes = Array.from({ length: low ? 24 : 44 }, () => [Math.random() * W, Math.random() * H, 0.5 + Math.random() * 1.1, Math.random() * TAU]);
      dust = null; baked.clear();
    }
    resize();
    addEventListener('resize', resize);

    /* Gieo bụi kim đúng trên hình đang hiện: đọc lớp vàng thu nhỏ */
    function sow() {
      const [c, G] = mk(), w = (c.width = 200), h = (c.height = max(1, round((200 * H) / W)));
      G.drawImage(layer, 0, 0, w, h);
      const d = G.getImageData(0, 0, w, h).data, hit = [];
      for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 70) hit.push(i);
      const n = low ? 1500 : 2800;
      dust = [];
      for (let i = 0; i < n && hit.length; i++) {
        const j = hit[floor(Math.random() * hit.length)], g = Math.random() + Math.random() + Math.random() - 1.5;
        dust.push([((j % w) + Math.random()) * (W / w), (floor(j / w) + Math.random()) * (H / h), W / 2 + g * 5, H * (-0.04 + 1.08 * Math.random()), Math.random(), 0.7 + Math.random() * 1.3]);
      }
    }

    function render() {
      const morph = span(t, TL.morph, TL.done), live = sm(span(t, 2.2, 3.8));
      calm = t > 4; wind = 0.15 + 0.85 * live;
      const showing = morph < 0.4;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(paper, 0, 0);
      if (showing) {
        L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1;
        L.clearRect(0, 0, layer.width, layer.height);
        L.fillStyle = L.strokeStyle = GOLD; L.lineJoin = L.lineCap = 'round';
        const still = 1 - morph, zoom = 1 + 0.035 * (1 - sm(span(t, 0, 5))), K = S * dpr * zoom, X = (W / 2 + (ox - W / 2) * zoom) * dpr, Y = (H / 2 + (oy - H / 2) * zoom) * dpr;
        const frame = (o, dep, dl) => { delay = dl; L.setTransform(K, 0, 0, K, X + (o[0] * S * zoom + cx * dep * still) * dpr, Y + (o[1] * S * zoom + cy * dep * still) * dpr); };
        frame(dOff, 10, 0); dragon(clock, wind, draw);
        frame(pOff, 18, 0.25); phoenix(clock, wind, draw);
        // chữ lồng hiện từ trái sang
        const mp = inOut(span(t, 2.7, 4.0));
        if (mp > 0) { frame([0, 0], 14, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; const m = 900 * mPos[2], w = max(1, 900 * mp); L.drawImage(mono, 0, 0, w, 900, mPos[0] - m / 2, mPos[1] - m / 2, m * mp, m); }
        // tráng kim lên toàn bộ lớp: dải sáng tối chéo + vệt sáng lướt
        L.setTransform(dpr, 0, 0, dpr, 0, 0); L.globalCompositeOperation = 'source-atop'; L.globalAlpha = 1;
        const d = hypot(W, H), sh = 0.03 * sin(clock * 0.5) + cx * 0.12, g = L.createLinearGradient(0, H * 0.08, W * 0.85, H * 0.8);
        [[0, '#cda768'], [0.14, '#f2dfb2'], [0.28, '#d9b87c'], [0.42, '#f6e7c1'], [0.56, '#cfa96b'], [0.7, '#eed8a6'], [0.85, '#d2ad70'], [1, '#f0dcae']].forEach(([p, c]) => g.addColorStop(clamp(p + (p > 0 && p < 1 ? sh : 0)), c));
        L.fillStyle = g; L.fillRect(0, 0, W, H);
        const sw = t < 4.8 ? span(t, 3.2, 4.6) : span(t, 5.6, 6.9);
        if (sw > 0 && sw < 1) {
          const c = -0.2 + 1.4 * sw, a = L.createLinearGradient(0, 0, d * 0.62, d * 0.62);
          [[c - 0.13, 0], [c, 0.85], [c + 0.05, 0.25], [c + 0.13, 0]].forEach(([p, o]) => a.addColorStop(clamp(p), `rgba(255,252,238,${p > 0 && p < 1 ? o : 0})`));
          L.fillStyle = a; L.fillRect(0, 0, W, H);
        }
        // bóng mảnh cho cảm giác kim dập nổi trên giấy, rồi tới lớp vàng
        const fade = 1 - sm(morph * 2.6), sw3 = shade.width, sh3 = shade.height;
        Sh.globalCompositeOperation = 'copy'; Sh.drawImage(layer, 0, 0, sw3, sh3);
        Sh.globalCompositeOperation = 'source-in'; Sh.fillStyle = tone.shadow; Sh.fillRect(0, 0, sw3, sh3);
        ctx.globalAlpha = fade; ctx.drawImage(shade, 1.2 * dpr, 2.2 * dpr, canvas.width, canvas.height); // phóng từ ảnh nhỏ nên tự mềm
        ctx.drawImage(layer, 0, 0);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffe2a6';
      for (const m of motes) { ctx.globalAlpha = 0.14 + 0.14 * sin(clock * 1.6 + m[3]); const y = (((m[1] - clock * 7 * m[2]) % H) + H) % H; ctx.fillRect(m[0] + sin(clock * 0.5 + m[3]) * 8, y, m[2] * 1.4, m[2] * 1.4); }
      if (morph > 0) {
        if (!dust) sow();
        if (morph > 0.45) { // vệt sáng dần đậm
          const g = ctx.createLinearGradient(W / 2 - 26, 0, W / 2 + 26, 0); g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(0.5, 'rgba(255,238,200,.8)'); g.addColorStop(1, 'rgba(255,214,140,0)');
          ctx.globalAlpha = sm(span(morph, 0.45, 1)) * 0.8; ctx.fillStyle = g; ctx.fillRect(W / 2 - 26, 0, 52, H);
        }
        for (const p of dust) {
          let m = clamp(morph * 1.75 - p[4] * 0.75); const a = sm(m * 7); if (!a) continue;
          m = m * m * (3 - 2 * m);
          const w = m * (1 - m) * min(W, 700) * 0.28, r = p[4] * 44 + clock * 1.5;
          ctx.globalAlpha = a * (0.65 + 0.35 * sin(r * 3)); ctx.fillStyle = p[4] > 0.5 ? '#ffd68a' : '#fff0cc';
          ctx.fillRect(p[0] + (p[2] - p[0]) * m + cos(r) * w, p[1] + (p[3] - p[1]) * m + sin(p[4] * 71) * w, p[5], p[5]);
        }
      }
    }

    function step(dt, paint = true) {
      t += dt * (opt.speed || 1); clock += dt;
      cx += (px - cx) * min(1, dt * 4); cy += (py - cy) * min(1, dt * 4);
      if (paint) render();
      if (words < 1 && t > TL.w1) { words = 1; opt.onWords(0); }
      if (words < 2 && t > TL.w2) { words = 2; opt.onWords(1); }
      if (words < 3 && t > TL.w3) { words = 3; opt.onWords(2); }
      if (words < 4 && t > TL.done - 0.35) { words = 4; opt.onWords(-1); }
      if (!sealed && t >= TL.done) { sealed = true; opt.onDone(); }
    }
    function tick(now) {
      if (dead) return;
      const dt = last ? (now - last) / 1000 : 0.016;
      last = now;
      if (dt > 0.034 && dt < 0.3) slow++;
      if (++frames === 40) { if (slow > 16 && quality > 1 && t < TL.morph) { quality = quality > 1.5 ? 1.5 : 1; resize(); } frames = slow = 0; } // máy yếu: hạ độ nét
      step(clamp(dt, 0, 0.1));
      raf = requestAnimationFrame(tick);
    }
    return {
      start: () => { raf = requestAnimationFrame(tick); },
      skip: () => { t = max(t, TL.done); },
      seek: (s) => { while (t < s) step(1 / 30, false); render(); },
      pause: () => { cancelAnimationFrame(raf); },
      dispose: () => {
        dead = true; cancelAnimationFrame(raf);
        removeEventListener('resize', resize); removeEventListener('pointermove', move);
        for (const c of [layer, paper, mono, shade]) c.width = c.height = 0;
      },
    };
  }

  App.intro3d = (canvas, opt) => (opt.style === 'long-phung-2d' ? flat(canvas, opt) : other(canvas, opt));
})();
