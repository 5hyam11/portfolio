/* Particle card covers: each project is a small point-cloud model that assembles,
   turns (or sways), and scatters away from the cursor. Drawn in code, no images. */
const PCard = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = ['#f2f0ea', '#8dff4a', '#8d8b84'];             // 0 white, 1 lime accent, 2 dim

  /* ---------- tiny point-builder ---------- */
  let lastB = null;
  function B(){
    const P = [], L = [], Lb = [];
    const o = {
      P, L, Lb,
      label: (x, y, z, t) => Lb.push({ p: [x, y, z], t, c: [] }),
      merge(s, dx, ci){ s.P.forEach(p => P.push([p[0] + dx, p[1], p[2], p[3]])); s.L.forEach(l => L.push([l[0] + dx, l[1], l[2], l[3] + dx, l[4], l[5], l[6]])); s.Lb.forEach(t => Lb.push({ p: [t.p[0] + dx, t.p[1], t.p[2]], t: t.t, c: [ci] })); },
      cyl(c, r, h, axis = 'y', n = 16, k = 0){ const i = axis === 'y' ? 1 : axis === 'x' ? 0 : 2, a = c.slice(), b2 = c.slice(); a[i] -= h / 2; b2[i] += h / 2; o.ring(a, r, axis, n, k); o.ring(b2, r, axis, n, k); for (let q = 0; q < 4; q++){ const t = q * Math.PI / 2, u = Math.cos(t) * r, v = Math.sin(t) * r, d = axis === 'y' ? [u, 0, v] : axis === 'x' ? [0, u, v] : [u, v, 0]; o.seg([a[0] + d[0], a[1] + d[1], a[2] + d[2]], [b2[0] + d[0], b2[1] + d[1], b2[2] + d[2]], 4, k); } },
      sph(c, r, k = 0, n = 14){ o.ring(c, r, 'x', n, k); o.ring(c, r, 'y', n, k); o.ring(c, r, 'z', n, k); },
      pt: (x, y, z, k = 0) => P.push([x, y, z, k]),
      seg(a, b, n = 12, k = 0){ L.push([a[0], a[1], a[2], b[0], b[1], b[2], k]); for (let i = 0; i <= n; i++){ const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, k]); } },
      poly(pts, n = 10, k = 0, close = false){ for (let i = 0; i < pts.length - (close ? 0 : 1); i++) o.seg(pts[i], pts[(i + 1) % pts.length], n, k); },
      arc(c, r, a0, a1, axis = 'y', n = 24, k = 0, close = false){ const q = []; for (let i = 0; i <= n; i++){ const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * r, v = Math.sin(a) * r, p = axis === 'y' ? [c[0] + u, c[1], c[2] + v, k] : axis === 'x' ? [c[0], c[1] + u, c[2] + v, k] : [c[0] + u, c[1] + v, c[2], k]; P.push(p); q.push(p); } for (let i = 0; i < q.length - 1; i++) L.push([q[i][0], q[i][1], q[i][2], q[i + 1][0], q[i + 1][1], q[i + 1][2], k]); if (close) L.push([q[q.length - 1][0], q[q.length - 1][1], q[q.length - 1][2], q[0][0], q[0][1], q[0][2], k]); },
      ring: (c, r, axis = 'y', n = 24, k = 0) => o.arc(c, r, 0, Math.PI * 2 * (1 - 1 / n), axis, n - 1, k, true),
      rect(c, w, h, axis = 'z', n = 8, k = 0){ const a = w / 2, b = h / 2, q = axis === 'z' ? [[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]] : axis === 'x' ? [[0, -b, -a], [0, -b, a], [0, b, a], [0, b, -a]] : [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]]; o.poly(q.map(p => [c[0] + p[0], c[1] + p[1], c[2] + p[2]]), n, k, true); },
      box(c, w, h, d, n = 8, k = 0){ const [x, y, z] = c, a = w / 2, b = h / 2, e = d / 2, V = [[-a, -b, -e], [a, -b, -e], [a, -b, e], [-a, -b, e], [-a, b, -e], [a, b, -e], [a, b, e], [-a, b, e]].map(p => [x + p[0], y + p[1], z + p[2]]); for (let i = 0; i < 4; i++){ o.seg(V[i], V[(i + 1) % 4], n, k); o.seg(V[4 + i], V[4 + (i + 1) % 4], n, k); o.seg(V[i], V[4 + i], n, k); } },
      grid(c, w, d, nx, nz, n = 14, k = 0){ for (let i = 0; i <= nx; i++){ const x = c[0] - w / 2 + w * i / nx; o.seg([x, c[1], c[2] - d / 2], [x, c[1], c[2] + d / 2], n, k); } for (let j = 0; j <= nz; j++){ const z = c[2] - d / 2 + d * j / nz; o.seg([c[0] - w / 2, c[1], z], [c[0] + w / 2, c[1], z], n, k); } },
      car(x, y, z, k = 0, wk = 0){ o.box([x, y + .5, z], 4, .7, 1.8, 10, k); o.box([x - .2, y + 1.1, z], 2.2, .55, 1.5, 8, k); [[-1.3, -.95], [1.3, -.95], [-1.3, .95], [1.3, .95]].forEach(([dx, dz]) => o.ring([x + dx, y + .22, z + dz], .38, 'z', 16, wk)); }
    };
    lastB = o;
    return o;
  }

  /* ---------- shapes (y up; auto-centred and auto-scaled) ---------- */
  const SHAPES = {
    cart: { spin: true, build(){
      const b = B(), tw = 1.5, bw = 1.0, tl = 2.2, bl = 1.7, yt = 1.7, yb = .55;
      const C = (s, y) => { const w = bw + (tw - bw) * s, l = bl + (tl - bl) * s; return [[-w, y, -l], [w, y, -l], [w, y, l], [-w, y, l]]; };
      const top = C(1, yt), bot = C(0, yb);
      for (let i = 0; i < 4; i++){ b.seg(top[i], top[(i + 1) % 4], 26); b.seg(bot[i], bot[(i + 1) % 4], 20); b.seg(bot[i], top[i], 10); }
      for (let s = 1; s < 4; s++){ const r = C(s / 4, yb + (yt - yb) * s / 4); for (let i = 0; i < 4; i++) b.seg(r[i], r[(i + 1) % 4], 22); }
      for (let i = 1; i < 8; i++){ const x = -bw + 2 * bw * i / 8, X = -tw + 2 * tw * i / 8; b.seg([x, yb, -bl], [x, yb, bl], 14); b.seg([X, yt, -tl], [X, yt, tl], 14); }
      b.rect([0, .08, 0], 2, 3, 'y', 14);
      [[-1, -1.5], [1, -1.5], [1, 1.5], [-1, 1.5]].forEach(([x, z]) => { b.seg([x, .08, z], [x, .35, z], 4); b.ring([x, -.1, z], .22, 'x', 16); });
      b.seg([-tw, yt, -tl], [-tw, 2.55, -tl - .35], 12); b.seg([tw, yt, -tl], [tw, 2.55, -tl - .35], 12); b.seg([-tw, 2.55, -tl - .35], [tw, 2.55, -tl - .35], 22);
      for (let i = -1; i <= 1; i++){ b.ring([i * .5, 1.35, tl + .06], .12, 'z', 8, 1); b.ring([tw * .88 + .06, 1.35, i * .7], .12, 'x', 8, 1); b.ring([-tw * .88 - .06, 1.35, i * .7], .12, 'x', 8, 1); }
      b.seg([-.35, 2.55, -tl - .35], [.35, 2.55, -tl - .35], 6, 1); b.seg([0, 2.55, -tl - .35], [0, 3.05, -tl - .35], 8, 1);
      return b.P; } },

    arm: { pitch: .42, build(){            /* ACT-Tac-Toe: robot arm over a 3x3 board */
      const b = B();
      b.grid([0, 0, 0], 3, 3, 3, 3, 14);
      b.seg([-.5, .02, -.5], [.5, .02, .5], 8, 1); b.seg([-.5, .02, .5], [.5, .02, -.5], 8, 1);
      b.ring([1, .02, 1], .34, 'y', 16); b.ring([-1, .02, 1], .34, 'y', 16); b.ring([0, .02, -1], .34, 'y', 16, 1);
      b.seg([1 - .3, .02, -1 - .3], [1 + .3, .02, -1 + .3], 6); b.seg([1 - .3, .02, -1 + .3], [1 + .3, .02, -1 - .3], 6);
      b.ring([-3.4, 0, 0], .6, 'y', 20); b.ring([-3.4, .35, 0], .45, 'y', 18);
      [-.07, .07].forEach(o => { b.seg([-3.4, .35, o], [-2.5, 2.3, o], 16); b.seg([-2.5, 2.3, o], [-.4, 1.35, o], 18); });
      b.ring([-2.5, 2.3, 0], .2, 'z', 10, 1); b.ring([-.4, 1.35, 0], .16, 'z', 8, 1);
      b.seg([-.4, 1.35, -.1], [-.4, .7, -.18], 5); b.seg([-.4, 1.35, .1], [-.4, .7, .18], 5);
      b.seg([2.9, 0, -2.2], [2.9, 2.4, -2.2], 12); b.box([2.9, 2.6, -2.2], .7, .4, .45, 5, 1); b.ring([2.9, 2.6, -1.95], .13, 'z', 8, 1);
      b.seg([2.9, 2.4, -2.2], [.2, .4, 0], 14, 2);
      return b.P; } },

    gyro: { spin: true, build(){           /* Gyro: mecanum robot, flywheels, beacon mast */
      const b = B();
      b.box([0, .75, 0], 2.8, .45, 2.3, 10);
      b.box([0, 1.15, .55], 1.6, .4, .9, 6);
      [[-1.6, -.9], [1.6, -.9], [-1.6, .9], [1.6, .9]].forEach(([x, z]) => { b.ring([x, .42, z], .42, 'x', 18); b.seg([x - .12, .42 - .3, z - .0], [x + .12, .42 + .3, z], 4, 2); });
      b.ring([-.45, 1.45, .55], .42, 'y', 18, 1); b.ring([.45, 1.45, .55], .42, 'y', 18, 1);
      b.seg([0, .98, -.85], [0, 3.1, -.85], 16); b.ring([0, 3.1, -.85], .32, 'y', 14, 1); b.ring([0, 3.1, -.85], .16, 'y', 10, 1); b.pt(0, 3.1, -.85, 1);
      b.arc([0, 3.1, -.85], .75, -.7, .7, 'x', 8, 1); b.arc([0, 3.1, -.85], 1.05, -.7, .7, 'x', 8, 1);
      for (let i = -2; i <= 2; i++){ b.pt(i * .5, .62, 1.18, 1); }
      return b.P; } },

    qubo: { pitch: .62, spin: true, build(){  /* QUBO: grid, obstacles, a lime path */
      const b = B(), N = 6, S = 5, c = S / N, h = S / 2;
      b.grid([0, 0, 0], S, S, N, N, 12);
      [[1, 1], [2, 3], [3, 1], [4, 4], [1, 4], [3, 3]].forEach(([i, j]) => b.box([-h + c * (i + .5), .28, -h + c * (j + .5)], c * .75, .56, c * .75, 4));
      const P = [[0, 0], [0, 2], [2, 2], [2, 0], [4, 0], [4, 2], [5, 2], [5, 5]].map(([i, j]) => [-h + c * (i + .5), .06, -h + c * (j + .5)]);
      b.poly(P, 9, 1); b.ring(P[0], .2, 'y', 12, 1); b.seg(P[7], [P[7][0], 1.6, P[7][2]], 10, 1); b.ring([P[7][0], 1.6, P[7][2]], .2, 'y', 12, 1);
      for (let i = 0; i < 26; i++) b.pt((Math.random() - .5) * S * 1.1, .9 + Math.random() * 1.6, (Math.random() - .5) * S * 1.1, 2);
      return b.P; } },

    dream: { spin: true, build(){          /* DreamLoop: generated rain over a car + camera frustum */
      const b = B();
      b.car(0, 0, 0);
      for (let i = 0; i < 50; i++){ const x = (Math.random() - .5) * 7, z = (Math.random() - .5) * 4, y = 1.9 + Math.random() * 1.8; b.seg([x, y, z], [x - .12, y - .55, z], 3, 2); }
      const a = [-3.8, 1.1, 0]; [[-2.6, .1, -1.4], [-2.6, .1, 1.4], [-2.6, 2.1, 1.4], [-2.6, 2.1, -1.4]].forEach(p => b.seg(a, p, 10, 1));
      b.rect([-2.6, 1.1, 0], 2.8, 2, 'x', 8, 1);
      return b.P; } },

    backseat: { spin: true, build(){       /* Backseat Driver: car, detection box, Raspberry Pi */
      const b = B();
      b.car(-.9, 0, 0);
      b.box([-.9, 1.0, 0], 4.7, 2.0, 2.3, 9, 1);
      b.box([3.5, .25, 0], 1.7, .1, 1.15, 6); b.box([3.5, .4, -.2], .5, .22, .5, 4); b.box([3.9, .4, .3], .35, .2, .35, 4);
      for (let i = 0; i < 8; i++){ b.pt(2.9 + i * .1, .32, -.5, 1); b.pt(2.9 + i * .1, .32, -.42, 1); }
      b.seg([1.5, 1.0, 0], [2.7, .35, 0], 12, 1);
      return b.P; } },

    carnet: { spin: true, build(){         /* Car Perception Net: make, parts, damage */
      const b = B();
      b.car(0, 0, 0, 0, 1);
      b.rect([0, .55, .93], 1.0, .45, 'z', 6, 1); b.rect([1.1, .55, .93], .85, .42, 'z', 6, 1);
      b.seg([2.0, .35, -.8], [2.0, .35, .8], 10, 1); b.seg([-2.0, .35, -.8], [-2.0, .35, .8], 10, 1);
      b.poly([[1.95, .9, -.3], [2.05, .75, -.1], [1.95, .6, .1], [2.05, .45, .3]], 5, 1);
      b.rect([-.2, 1.1, .78], 1.4, .38, 'z', 6, 2);
      return b.P; } },

    multitask: { pitch: .16, build(){      /* Multi-Task: one image in, three outputs out */
      const b = B();
      b.rect([-3.5, 0, 0], 2.3, 2.3, 'x', 8); b.seg([-3.5, -.4, -1.15], [-3.5, -.4, 1.15], 8); b.seg([-3.5, .4, -1.15], [-3.5, .4, 1.15], 8); b.seg([-3.5, -1.15, -.4], [-3.5, 1.15, -.4], 8); b.seg([-3.5, -1.15, .4], [-3.5, 1.15, .4], 8);
      [2.1, 1.6, 1.1, .7].forEach((s, i) => b.rect([-1.5 + i * .85, 0, 0], s, s, 'x', 8));
      [[-2.5, 0], [0, 1], [2.5, 2]].forEach(([z, k]) => { b.rect([3.5, 0, z], 1.6, 1.6, 'x', 8, k); b.seg([3.5, -.8, z - .3], [3.5, .8, z + .3], 8, k); b.seg([3.5, -.3, z - .8], [3.5, .5, z + .8], 8, k); b.seg([1.5, 0, 0], [3.5, 0, z], 16, 2); });
      return b.P; } },

    sign: { pitch: .12, build(){           /* SignBridge: hand sign to phone to speech */
      const b = B();
      b.rect([0, 0, 0], 2.1, 3.7, 'z', 10); b.rect([0, .05, 0], 1.8, 3.2, 'z', 9, 2); b.seg([-.35, -1.6, 0], [.35, -1.6, 0], 4);
      b.rect([0, .6, 0], 1.2, .55, 'z', 5, 1);
      b.rect([-3.3, -.6, 0], 1.3, 1.2, 'z', 7);
      [[-3.8, .4], [-3.55, .75], [-3.3, .85], [-3.05, .75], [-2.8, .55]].forEach(([x, y], i) => b.seg([x + (i - 2) * .05, 0, 0].map((v, j) => j === 1 ? .0 : v).map((v, j) => j === 1 ? -.0 : v), [x, y + 1.0, 0], 8, 1));
      b.seg([-2.6, -.9, 0], [-2.1, -.5, 0], 5);
      [.9, 1.4, 1.9].forEach(r => b.arc([1.6, .6, 0], r, -.75, .75, 'z', 10, 1));
      return b.P; } },

    jarvis: { pitch: .14, build(){         /* Jarvis: documents grounded into an answer */
      const b = B();
      [0, 1, 2].forEach(i => { const c = [-2.2 + i * .45, .3 - i * .3, -i * .4]; b.rect(c, 2.1, 2.8, 'z', 9, i === 2 ? 0 : 2); if (i === 2) for (let j = 0; j < 6; j++) b.seg([c[0] - .8, c[1] + 1 - j * .32, 0], [c[0] + .8 - (j % 3) * .25, c[1] + 1 - j * .32, 0], 8); });
      b.rect([2.3, .9, 0], 2.4, 1.3, 'z', 9, 1); b.seg([1.5, .25, 0], [1.2, -.3, 0], 4, 1); b.seg([1.2, -.3, 0], [1.9, .25, 0], 4, 1);
      for (let j = 0; j < 3; j++) b.seg([1.4, 1.25 - j * .35, 0], [3.0 - (j % 2) * .5, 1.25 - j * .35, 0], 8, 1);
      b.seg([-.6, -.2, 0], [1.2, .6, 0], 16, 1); b.seg([1.2, .6, 0], [.85, .55, 0], 3, 1); b.seg([1.2, .6, 0], [.95, .3, 0], 3, 1);
      return b.P; } },

    tree: { pitch: .14, build(){           /* LLM-Symbolic: a proof tree, one lime derivation */
      const b = B(), N = { r: [0, 2.2], a: [-2.2, .8], b: [0, .8], c: [2.2, .8], d: [-3.1, -.6], e: [-1.3, -.6], f: [.9, -.6], g: [3.1, -.6] };
      const E = [['r', 'a'], ['r', 'b'], ['r', 'c'], ['a', 'd'], ['a', 'e'], ['c', 'f'], ['c', 'g']], hot = new Set(['r-c', 'c-f']);
      E.forEach(([p, q]) => { const A = N[p], Bq = N[q], d = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), ux = (Bq[0] - A[0]) / d, uy = (Bq[1] - A[1]) / d; b.seg([A[0] + ux * .3, A[1] + uy * .3, 0], [Bq[0] - ux * .3, Bq[1] - uy * .3, 0], 12, hot.has(p + '-' + q) ? 1 : 0); });
      Object.entries(N).forEach(([k, [x, y]]) => b.ring([x, y, 0], .28, 'z', 14, k === 'r' || k === 'c' || k === 'f' ? 1 : 0));
      for (let j = 0; j < 4; j++) b.seg([-3.4 + j * 1.9, -1.8, 0], [-2.1 + j * 1.9, -1.8, 0], 8, 2);
      b.rect([0, 3.35, 0], 3.6, .5, 'z', 10, 2);
      return b.P; } }
  };

  function mount(cv){
    const S = SHAPES[cv.dataset.shape] || SHAPES.cart, raw = S.build();
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; raw.forEach(p => { for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } });
    const cen = mn.map((v, i) => (v + mx[i]) / 2); let R = 1; raw.forEach(p => { R = Math.max(R, Math.hypot(p[0] - cen[0], p[1] - cen[1], p[2] - cen[2])); });
    const pts = raw.map(p => ({ x: p[0] - cen[0], y: p[1] - cen[1], z: p[2] - cen[2], k: p[3], ox: (Math.random() - .5) * R * 4, oy: (Math.random() - .5) * R * 3, oz: (Math.random() - .5) * R * 4, d: Math.random() * .5, sx: 0, sy: 0, vx: 0, vy: 0 }));
    const ctx = cv.getContext('2d'), pitch = S.pitch || .34, sway = !S.spin, ph = Math.random() * 6;
    let W = 0, H = 0, dpr = 1, vis = true, t0 = performance.now(), mx_ = -1e4, my_ = -1e4;
    const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(cv);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx_ = e.clientX - r.left; my_ = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mx_ = my_ = -1e4; });
    const ease = k => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3), cp = Math.cos(pitch), sp = Math.sin(pitch);
    (function frame(now){
      requestAnimationFrame(frame);
      if (!vis || !W) return;
      const t = (now - t0) / 1000, yaw = reduce ? .7 : sway ? .4 + Math.sin(t * .55 + ph) * .48 : .7 + t * .35, cy = Math.cos(yaw), sy = Math.sin(yaw);
      const f = Math.min(W, H) * .5 / R, cx = W * .5, cyy = H * .42;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const p of pts){
        const k = reduce ? 1 : ease((t - p.d) / 1.4), x = p.x + p.ox * (1 - k), y = p.y + p.oy * (1 - k), z = p.z + p.oz * (1 - k);
        const rx = x * cy + z * sy, rz = -x * sy + z * cy, ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
        const s = 1 / Math.max(1 + rz2 * .06 / (R / 3.6), .35), px = cx + rx * f * s, py = cyy - ry * f * s;
        const dx = px - mx_, dy = py - my_, d2 = dx * dx + dy * dy, RR = 46;
        if (d2 < RR * RR){ const d = Math.sqrt(d2) || 1, push = (RR - d) / RR * 22; p.vx += dx / d * push * .12; p.vy += dy / d * push * .12; }
        p.sx += p.vx; p.sy += p.vy; p.vx *= .84; p.vy *= .84; p.sx *= .9; p.sy *= .9;
        const a = .3 + .7 * (rz2 / R + 1) / 2;
        ctx.globalAlpha = Math.min(Math.max(a, .22), 1) * (.35 + .65 * k) * (p.k === 2 ? .7 : 1);
        ctx.fillStyle = COL[p.k] || COL[0];
        ctx.beginPath(); ctx.arc(px + p.sx, py + p.sy, Math.max((p.k === 1 ? 1.9 : 1.3) * s, .3), 0, 7); ctx.fill();
      }
    })(performance.now());
  }
  function model(key){
    const SC = (typeof SCENES !== 'undefined') && SCENES[key], S = SC || SHAPES[key] || SHAPES.cart; let b; if (SC) b = SC.build(); else { S.build(); b = lastB; }
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; b.P.forEach(p => { for (let i = 0; i < 3; i++){ mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); } });
    const cen = mn.map((v, i) => (v + mx[i]) / 2), ext = mx.map((v, i) => v - mn[i]); let R = 1;
    const pts = b.P.map(p => [p[0] - cen[0], p[1] - cen[1], p[2] - cen[2], p[3]]);
    const lines = b.L.map(l => [l[0] - cen[0], l[1] - cen[1], l[2] - cen[2], l[3] - cen[0], l[4] - cen[1], l[5] - cen[2], l[6]]);
    pts.forEach(p => { R = Math.max(R, Math.hypot(p[0], p[1], p[2])); });
    const axis = SC ? 0 : (ext[0] >= ext[2] ? 0 : 2);
    const labels = (b.Lb || []).map(t => ({ p: [t.p[0] - cen[0], t.p[1] - cen[1], t.p[2] - cen[2]], t: t.t, c: t.c }));
    const foci = SC ? SC.stations.map(x => ({ c: x - cen[0], y: 1.4 - cen[1], z: -cen[2], w: SC.D * .41, ff: SC.D * .16 })) : null;
    return { pts, lines, R, axis, min: -ext[axis] / 2, max: ext[axis] / 2, pitch: S.pitch, labels, foci, sr: SC ? SC.sr : 0 };
  }
  return { mount, model, B };
})();
