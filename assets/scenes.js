/* Story scenes: each project becomes a row of detailed stations, one per chapter.
   Illustrative models drawn in code. Station i is what chapter i+1 talks about. */
const SCENES = (() => {
  const B = PCard.B, D = 6.4, TAU = Math.PI * 2;
  const reg = {};

  /* ---------- shared parts ---------- */
  const arrow = (b, a, c, k = 1) => { b.seg(a, c, 12, k); const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; b.seg(c, [c[0] - ux * .22 - uy * .12, c[1] - uy * .22 + ux * .12, c[2]], 3, k); b.seg(c, [c[0] - ux * .22 + uy * .12, c[1] - uy * .22 - ux * .12, c[2]], 3, k); };
  const wave = (b, x, y, z, len, amp, cyc, k = 0, n = 70, noise = 0) => { const pts = []; for (let i = 0; i <= n; i++){ const t = i / n; pts.push([x + len * t, y + Math.sin(t * cyc * TAU) * amp + (noise ? (Math.random() - .5) * noise : 0), z]); } b.poly(pts, 1, k); };
  const frame = (b, x, y, z, w, h, k = 0) => b.rect([x, y, z], w, h, 'z', 8, k);
  const lines = (b, x, y, z, w, n, gap, k = 0, jag = true) => { for (let i = 0; i < n; i++) b.seg([x - w / 2, y - i * gap, z], [x + w / 2 - (jag && i % 3 === 2 ? w * .3 : 0), y - i * gap, z], 8, k); };
  const doc = (b, x, y, z, w, h, k = 0, n = 5) => { b.rect([x, y, z], w, h, 'z', 8, k); lines(b, x, y + h / 2 - .22, z, w * .72, n, h / (n + 1.4), k === 1 ? 1 : 2); };
  const chip = (b, x, y, z, w, d, pins = 7, k = 0) => { b.box([x, y, z], w, .14, d, 6, k); for (let i = 0; i < pins; i++){ const px = x - w / 2 + w * (i + .5) / pins; b.seg([px, y, z - d / 2], [px, y, z - d / 2 - .14], 1, 2); b.seg([px, y, z + d / 2], [px, y, z + d / 2 + .14], 1, 2); } };
  const axes = (b, x, y, z, w, h, k = 2) => { b.seg([x, y, z], [x + w, y, z], 12, k); b.seg([x, y, z], [x, y + h, z], 10, k); };
  const bars = (b, x, y, z, hs, w, gap, hot = -1) => hs.forEach((h, i) => b.rect([x + i * (w + gap) + w / 2, y + h / 2, z], w, h, 'z', 6, i === hot ? 1 : 0));
  const person = (b, x, y, z, k = 0, s = 1) => { b.sph([x, y + 1.62 * s, z], .17 * s, k, 10); b.box([x, y + 1.1 * s, z], .38 * s, .62 * s, .2 * s, 3, k); b.seg([x - .1 * s, y + .8 * s, z], [x - .16 * s, y, z], 5, k); b.seg([x + .1 * s, y + .8 * s, z], [x + .16 * s, y, z], 5, k); b.seg([x - .19 * s, y + 1.35 * s, z], [x - .45 * s, y + .9 * s, z], 5, k); b.seg([x + .19 * s, y + 1.35 * s, z], [x + .45 * s, y + .9 * s, z], 5, k); };
  const car = (b, x, y, z, s = 1, k = 0, wk = 0) => {
    const prof = [[-2, .35], [-2, .95], [-1.25, 1.05], [-.75, 1.7], [.7, 1.7], [1.3, 1.05], [2, .95], [2, .35]].map(([u, v]) => [x + u * s, y + v * s]);
    [-.9, .9].forEach(w => b.poly(prof.map(p => [p[0], p[1], z + w * s]), 6, k, true));
    prof.forEach(p => b.seg([p[0], p[1], z - .9 * s], [p[0], p[1], z + .9 * s], 6, k));
    [-.9, .9].forEach(w => { b.poly([[-.62, 1.1], [-.4, 1.62], [.62, 1.62], [1.0, 1.1]].map(p => [x + p[0] * s, y + p[1] * s, z + w * s]), 4, 2, true); b.seg([x + .15 * s, y + 1.1 * s, z + w * s], [x + .15 * s, y + 1.62 * s, z + w * s], 4, 2); });
    [[-1.3, -.9], [1.3, -.9], [-1.3, .9], [1.3, .9]].forEach(([dx, dz]) => { b.ring([x + dx * s, y + .35 * s, z + dz * s], .38 * s, 'z', 18, wk); b.ring([x + dx * s, y + .35 * s, z + dz * s], .16 * s, 'z', 8, wk); });
    [-.55, .55].forEach(dz => { b.pt(x + 2 * s, y + .8 * s, z + dz * s, 1); b.pt(x - 2 * s, y + .8 * s, z + dz * s, 1); });
  };
  const hand = (b, x, y, z, s = 1, k = 0, ext = [1, 1, 1, 1, 1], dots = true) => {
    b.poly([[x - .34 * s, y], [x + .34 * s, y], [x + .38 * s, y + .75 * s], [x - .38 * s, y + .75 * s]].map(p => [p[0], p[1], z]), 6, k, true);
    const bases = [-.3, -.1, .1, .3], len = [.78, .92, .86, .66];
    bases.forEach((u, i) => { const e = ext[i + 1], L = len[i] * s * (e ? 1 : .38); let px = x + u * s, py = y + .75 * s; for (let q = 0; q < 3; q++){ const nx = px + (e ? 0 : (q + 1) * .02 * s), ny = py + (e ? L / 3 : (q ? -L * .1 : L / 3)); b.seg([px, py, z], [nx, ny, z], 3, k); if (dots){ b.pt(nx, ny, z, 1); b.ring([nx, ny, z], .05 * s, 'z', 6, 1); } px = nx; py = ny; } });
    const th = ext[0] ? [[x - .36 * s, y + .15 * s], [x - .66 * s, y + .45 * s], [x - .86 * s, y + .78 * s], [x - .95 * s, y + 1.02 * s]] : [[x - .36 * s, y + .15 * s], [x - .55 * s, y + .35 * s], [x - .38 * s, y + .5 * s]];
    th.forEach((p, i) => { if (i) b.seg([th[i - 1][0], th[i - 1][1], z], [p[0], p[1], z], 3, k); if (dots && i){ b.pt(p[0], p[1], z, 1); b.ring([p[0], p[1], z], .05 * s, 'z', 6, 1); } });
    if (dots) [[-.3, 0], [-.1, 0], [.1, 0], [.3, 0], [0, .38], [-.2, .38], [.2, .38]].forEach(([u, v]) => b.ring([x + u * s, y + .02 + v * s + .1, z], .045 * s, 'z', 6, 1));
  };
  const phone = (b, x, y, z, k = 0, s = 1) => { b.rect([x, y, z], 1.1 * s, 2.0 * s, 'z', 8, k); b.rect([x, y + .04 * s, z], .94 * s, 1.7 * s, 'z', 6, 2); b.seg([x - .2 * s, y - .88 * s, z], [x + .2 * s, y - .88 * s, z], 3, k); };
  const net = (b, x, y, z, cols, k = 0) => { const P = cols.map((n, c) => Array.from({ length: n }, (_, i) => [x + c * .9, y + (i - (n - 1) / 2) * .5, z])); P.forEach((col, c) => col.forEach(p => { b.ring(p, .1, 'z', 8, k); if (c) P[c - 1].forEach(q => b.seg(q, p, 1, 2)); })); };
  const server = (b, x, y, z, k = 0) => { for (let i = 0; i < 4; i++){ b.box([x, y + .22 + i * .42, z], 1.5, .34, 1.0, 4, k); b.pt(x + .55, y + .22 + i * .42, z + .52, 1); b.seg([x - .55, y + .22 + i * .42, z + .52], [x + .2, y + .22 + i * .42, z + .52], 5, 2); } };
  const gauge = (b, x, y, z, r, frac, k = 1) => { b.ring([x, y, z], r, 'z', 28, 2); b.arc([x, y, z], r * .85, Math.PI / 2, Math.PI / 2 - TAU * frac, 'z', 34, k); };
  const stack = (b, x, y, z, w, h, n, k = 0) => { for (let i = 0; i < n; i++) b.rect([x + i * .18, y + i * .12, z - i * .22], w, h, 'z', 6, i === n - 1 ? k : 2); };
  const cloud = (b, x, y, z, s = 1, k = 0) => { [[-.55, 0, .45], [0, .25, .6], [.55, 0, .45]].forEach(([dx, dy, r]) => b.arc([x + dx * s, y + dy * s, z], r * s, 0, Math.PI, 'z', 12, k)); b.seg([x - 1 * s, y, z], [x + 1 * s, y, z], 8, k); };
  const road = (b, x, y, z, len, w, k = 2) => { b.seg([x - len / 2, y, z - w / 2], [x + len / 2, y, z - w / 2], 18, k); b.seg([x - len / 2, y, z + w / 2], [x + len / 2, y, z + w / 2], 18, k); for (let i = 0; i < 8; i++) b.seg([x - len / 2 + i * len / 8 + .15, y, z], [x - len / 2 + (i + .55) * len / 8, y, z], 2, k); };
  const rain = (b, x, y, z, w, h, d, n, k = 2) => { for (let i = 0; i < n; i++){ const px = x + (Math.random() - .5) * w, py = y + Math.random() * h, pz = z + (Math.random() - .5) * d; b.seg([px, py, pz], [px - .1, py - .5, pz], 2, k); } };
  const gear = (b, x, y, z, r, k = 0) => { b.ring([x, y, z], r, 'z', 22, k); b.ring([x, y, z], r * .45, 'z', 12, k); for (let i = 0; i < 8; i++){ const a = i / 8 * TAU; b.seg([x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, z], 1, k); } };
  const arm = (b, bx, s = 1, k = 0, z = 0) => {
    b.cyl([bx, .2 * s, z], .65 * s, .4 * s, 'y', 20); b.ring([bx, .46 * s, z], .45 * s, 'y', 16); b.sph([bx, .95 * s, z], .26 * s, 1, 12);
    const e = [bx + 1.1 * s, 2.7 * s, z], w = [bx + 2.7 * s, 1.75 * s, z];
    [-.09 * s, .09 * s].forEach(o => { b.seg([bx, .95 * s, z + o], [e[0], e[1], z + o], 14, k); b.seg([e[0], e[1], z + o], [w[0], w[1], z + o], 14, k); });
    b.sph(e, .2 * s, 1, 12); b.sph(w, .16 * s, 1, 12);
    const g = [w[0] + .28 * s, w[1] - .12 * s, z]; b.seg(w, g, 3, k); [-.13 * s, .13 * s].forEach(o => b.seg([g[0], g[1], z + o], [g[0], g[1] - .5 * s, z + o], 4, k));
    return { e, w, g: [g[0], g[1] - .5 * s, z] };
  };
  const grid3 = (b, x, y, z, s, marks = [], k = 0) => { b.grid([x, y, z], s, s, 3, 3, 8, k); marks.forEach(([i, j, m, c]) => { const cx = x - s / 2 + s * (i + .5) / 3, cz = z - s / 2 + s * (j + .5) / 3; if (m === 'X'){ b.seg([cx - s * .1, y + .02, cz - s * .1], [cx + s * .1, y + .02, cz + s * .1], 4, c); b.seg([cx - s * .1, y + .02, cz + s * .1], [cx + s * .1, y + .02, cz - s * .1], 4, c); } else b.ring([cx, y + .02, cz], s * .11, 'y', 14, c); }); };
  const ground = (b, w = 4.6, d = 3.4) => b.grid([0, 0, 0], w, d, 8, 6, 8, 2);

  /* a scene = stations laid out along x; station i matches chapter i+1 */
  function scene(key, fns, sr = 2.9){
    const S = reg[key] = { D, sr, stations: [], D, build(){
      const m = B(); S.stations = [];
      fns.forEach((fn, i) => { const s = B(); fn(s); const dx = (i - (fns.length - 1) / 2) * D; m.merge(s, dx, i + 1); S.stations.push(dx); });
      return m; } };
  }

  /* ================= ACT-Tac-Toe ================= */
  scene('arm', [
    b => { ground(b); grid3(b, 1.4, 0, 0, 2.3, [[0, 0, 'X', 0], [1, 1, 'O', 0], [2, 0, 'X', 1]]); arm(b, -2.2, .85); b.ring([-1.9, 2.0, -.9], .18, 'z', 10, 1); b.seg([-2.1, 1.3, -.2], [-1.9, 1.9, -.9], 4, 1); arrow(b, [-1.4, 3.3, 0], [.3, 3.3, 0]); b.label(-.6, 3.5, 0, 'Strategy ➜ Execution'); },
    b => { const N = [[0, 3.1], [-1.7, 2.1], [0, 2.1], [1.7, 2.1], [-2.15, 1.1], [-1.25, 1.1], [-.45, 1.1], [.45, 1.1], [1.25, 1.1], [2.15, 1.1]];
      const E = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8], [3, 9]], hot = new Set(['0-2', '2-7']);
      E.forEach(([a, c]) => b.seg([N[a][0], N[a][1], 0], [N[c][0], N[c][1], 0], 8, hot.has(a + '-' + c) ? 1 : 0)); N.forEach(([x, y], i) => b.ring([x, y, 0], i ? .17 : .24, 'z', 12, i === 0 || i === 2 || i === 7 ? 1 : 0));
      [4, 5, 6, 7, 8, 9].forEach(i => grid3(b, N[i][0], .1, 0, .55, [[1, 1, 'X', 0]], 2)); b.label(0, 3.6, 0, 'Minimax · never loses'); },
    b => { ground(b, 5, 3.4); grid3(b, 1.7, 0, 0, 1.9, [[1, 1, 'O', 0]]); const a = arm(b, -2.0, .8); const tr = []; for (let i = 0; i <= 7; i++){ const t = i / 7; tr.push([a.g[0] - 1.2 + t * 1.5, 1.2 + Math.sin(t * Math.PI) * .9, 0.7]); } b.poly(tr, 4, 1); tr.forEach(p => b.pt(p[0], p[1], p[2], 1));
      b.seg([1.8, 0, -1.9], [1.8, 2.5, -1.9], 8); b.box([1.8, 2.7, -1.9], .7, .38, .42, 4, 1); b.ring([1.8, 2.7, -1.68], .12, 'z', 8, 1); [[.3, 0, -.8], [3.1, 0, -.8], [3.1, 0, .8], [.3, 0, .8]].forEach(p => b.seg([1.8, 2.6, -1.7], p, 8, 2));
      b.label(1.8, 3.2, -1.9, 'RGB-D camera'); b.label(-.1, 2.6, .7, 'action chunk'); },
    b => { ground(b, 5, 3.4); arm(b, -2.1, .55, 0, 1.4); const a2 = arm(b, 1.6, .55, 0, 1.4); frame(b, -.2, 2.9, -1.2, 1.9, 1.1, 2); b.poly([[-.9, 2.5, -1.2], [-.5, 3.1, -1.2], [-.2, 2.7, -1.2], [.2, 3.2, -1.2], [.6, 2.6, -1.2]], 1, 1);
      for (let i = 0; i < 5; i++) b.rect([-.2 + i * .1, 1.2 + i * .06, -1.9 - i * .25], 1.2, .8, 'z', 5, i === 4 ? 1 : 2); b.box([2.2, .4, -1.8], 1.0, .7, .8, 4, 0); b.box([2.2, 1.0, -1.8], 1.0, .35, .8, 4, 1); b.label(-.2, 3.7, -1.2, '100 teleop demos'); b.label(2.2, 1.7, -1.8, 'A100 / H100 · 10–15 GPU-h'); },
    b => { ground(b, 5, 3.4); grid3(b, 0, 0, 0, 2.6, [[0, 0, 'X', 0], [1, 1, 'O', 0], [2, 2, 'X', 0], [2, 0, 'O', 0]]); [[1, 0], [0, 2], [1, 2]].forEach(([i, j]) => b.ring([-1.3 + 2.6 * (i + .5) / 3, .04, -1.3 + 2.6 * (j + .5) / 3], .3, 'y', 16, 1)); const a = arm(b, -3.0, .6, 0, 0); gauge(b, 2.4, 2.3, -.4, .75, .85); b.label(2.4, 3.3, -.4, '85% on held-out squares'); b.label(0, 1.2, 0, 'positions never seen in training'); }
]);

  /* ================= Gyro ================= */
  scene('gyro', [
    b => { b.box([0, .85, 0], 3.0, .26, 2.3, 8); b.box([0, 1.25, 0], 2.7, .12, 2.0, 6, 2); [[-1.7, -1.05], [1.7, -1.05], [-1.7, 1.05], [1.7, 1.05]].forEach(([x, z]) => { b.ring([x, .5, z], .5, 'x', 20); b.cyl([x, .5, z], .5, .38, 'x', 14, 2); for (let i = 0; i < 8; i++){ const a = i / 8 * TAU; b.seg([x - .19, .5 + Math.cos(a) * .5, z + Math.sin(a) * .5], [x + .19, .5 + Math.cos(a) * .5 + .12, z + Math.sin(a) * .5 + .12], 1, 1); } });
      b.cyl([.5, 1.65, .5], .4, .12, 'y', 16, 1); b.cyl([-.5, 1.65, .5], .4, .12, 'y', 16, 1); b.box([0, 1.45, .55], 1.5, .25, .9, 4, 2); b.seg([0, 1.35, -.8], [0, 3.2, -.8], 14); b.sph([0, 3.3, -.8], .22, 1, 10); b.arc([0, 3.3, -.8], .6, -.7, .7, 'x', 8, 1); b.arc([0, 3.3, -.8], .9, -.7, .7, 'x', 8, 1); b.label(0, 3.9, -.8, 'PIC32 · autonomous'); },
    b => { chip(b, 0, .8, 0, 1.5, 1.2, 9, 1); b.label(0, 1.25, 0, 'PIC32'); [[-2.1, 0], [2.1, 0]].forEach(([x, z], i) => { b.cyl([x, 1.0, 0], .5, .5, 'y', 16); b.ring([x, 1.25, 0], .22, 'y', 10, 1); b.poly([[x, .75, 0], [x * .55, .8, 0], [x * .32, .8, 0]], 6, 1); }); b.label(-2.1, 1.9, 0, 'BLDC ×2'); b.label(2.1, 1.9, 0, 'PWM per motor');
      for (let i = 0; i < 3; i++){ b.box([-.9 + i * .9, .35, 1.5], .6, .22, .5, 3, 2); b.seg([-.9 + i * .9, .45, 1.3], [-.9 + i * .9, .8, .5], 5, 1); } b.label(0, .2, 2.1, 'bump · tape · IR'); b.poly([[-1.1, 1.0, -1.5], [-.5, 1.4, -1.5], [-.5, .6, -1.5], [-1.1, 1.0, -1.5]], 1, 0); b.seg([-1.5, 1.0, -1.5], [-1.1, 1.0, -1.5], 3); b.seg([-.5, 1.0, -1.5], [-.1, 1.0, -1.5], 3); b.label(-.6, 1.9, -1.5, 'analog front-end'); },
    b => { b.seg([-2.3, 0, 0], [-2.3, 2.6, 0], 12); b.sph([-2.3, 2.75, 0], .22, 1, 10); [.5, .9, 1.3].forEach(r => b.arc([-2.3, 2.75, 0], r, -.9, .9, 'z', 12, 1)); b.box([.4, .5, 0], .5, .35, .35, 3, 0); b.label(-2.3, 3.4, 0, 'beacon · 2.3 kHz');
      wave(b, -.5, 2.9, .3, 2.7, .28, 5, 0, 80); wave(b, -.5, 1.9, .3, 2.7, .28, 2.5, 1, 60); const f = [.2, .35, .55, 2.2, .3, .25, .15, .1]; f.forEach((h, i) => b.rect([-.4 + i * .3, .35 + h * .5, .3], .2, h, 'z', 3, h > 1 ? 1 : 2)); b.label(2.3, 3.4, .3, 'sampled at 9.3 kHz'); b.label(.9, 1.0, .3, 'frequency domain'); },
    b => { const S = [[-1.9, 2.4, 'Search'], [1.9, 2.4, 'Aim'], [1.9, .6, 'Launch'], [-1.9, .6, 'Reload']]; S.forEach(([x, y, t], i) => { b.rect([x, y, 0], 1.7, .8, 'z', 6, i === 1 ? 1 : 0); b.label(x, y + .55, 0, t); }); arrow(b, [-1.05, 2.4, 0], [1.05, 2.4, 0]); arrow(b, [1.9, 2.0, 0], [1.9, 1.0, 0]); arrow(b, [1.05, .6, 0], [-1.05, .6, 0]); arrow(b, [-1.9, 1.0, 0], [-1.9, 2.0, 0]); b.arc([0, 1.5, 0], .55, 0, TAU * .85, 'z', 18, 1); b.label(0, 1.5, 0, 'ES Framework · events'); },
    b => { b.sph([-1.9, 3.0, 0], .5, 1, 14); for (let i = 0; i < 12; i++){ const a = i / 12 * TAU; b.seg([-1.9 + Math.cos(a) * .7, 3.0 + Math.sin(a) * .7, 0], [-1.9 + Math.cos(a) * 1.1, 3.0 + Math.sin(a) * 1.1, 0], 1, 1); } b.label(-1.9, 4.0, 0, 'ambient light');
      wave(b, -2.4, 1.6, 0, 4.8, .22, 6, 2, 100, .35); wave(b, -2.4, .7, 0, 4.8, .22, 6, 1, 100); b.label(2.0, 2.0, 0, 'noisy on the field'); b.label(2.0, 1.1, 0, 'retuned filter · clean'); b.seg([-2.4, 1.15, 0], [2.4, 1.15, 0], 14, 2); }
]);

  /* ================= QUBO ================= */
  scene('qubo', [
    b => { const N = 5, c = 3.2 / N; b.grid([0, 0, 0], 3.2, 3.2, N, N, 6, 2); [[1, 1], [3, 1], [2, 3], [4, 3], [1, 3]].forEach(([i, j]) => b.box([-1.6 + c * (i + .5), .22, -1.6 + c * (j + .5)], c * .75, .44, c * .75, 3)); const P = [[0, 0], [0, 2], [2, 2], [2, 0], [4, 0], [4, 2], [4, 4]].map(([i, j]) => [-1.6 + c * (i + .5), .05, -1.6 + c * (j + .5)]); b.poly(P, 8, 1); b.ring(P[0], .16, 'y', 10, 1); b.seg(P[6], [P[6][0], 1.2, P[6][2]], 8, 1); b.ring([P[6][0], 1.2, P[6][2]], .16, 'y', 10, 1); b.label(0, 1.9, 0, 'A* · RRT* · QUBO + SA'); },
    b => { for (let t = 0; t < 4; t++){ b.grid([0, t * .85, 0], 2.8, 2.8, 4, 4, 5, t === 2 ? 0 : 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j + t) % 5 === 0) b.pt(-1.05 + i * .7, t * .85, -1.05 + j * .7, 1); } const pth = [[-1.05, 0, -1.05], [-.35, .85, -1.05], [-.35, 1.7, -.35], [.35, 2.55, -.35]]; b.poly(pth, 6, 1); pth.forEach(p => b.ring(p, .12, 'y', 8, 1)); b.label(0, 3.2, 0, 'x(i,t): robot in cell i at time t'); b.label(2.1, 1.3, 0, 'P1–P6 penalties'); },
    b => { [[-2.0, 1.2, 5], [0, 1.0, 7], [2.1, .8, 10]].forEach(([x, z, n]) => { const S = .5 + n * .1; b.grid([x, 0, 0], S, S, n > 7 ? 8 : n, n > 7 ? 8 : n, 4, 2); }); b.label(-2, .9, 0, '5×5'); b.label(0, 1.2, 0, '7×7'); b.label(2.1, 1.5, 0, '10×10');
      for (let i = 0; i < 21; i++) b.rect([-2.2 + i * .22, 2.4, -1.6], .16, .16 + i * .018, 'z', 2, i % 5 === 0 ? 1 : 2); b.label(0, 3.3, -1.6, '21 obstacle densities · 0–50%'); b.label(0, 2.2, 1.6, '135,000 planner runs'); },
    b => { axes(b, -2.4, .2, 0, 4.8, 2.8); const c = []; for (let i = 0; i <= 24; i++){ const t = i / 24; c.push([-2.4 + t * 4.8, .2 + 2.4 * (1 / (1 + Math.exp((t - .55) * 14))), 0]); } b.poly(c, 1, 1); b.seg([.0, .2, 0], [.0, 2.9, 0], 8, 2); b.ring([-.45, 1.95, 0], .1, 'z', 8, 1); b.ring([.35, .35, 0], .1, 'z', 8, 1); b.label(-1.0, 2.5, 0, '425 vars · 70%'); b.label(1.2, 1.0, 0, '756 vars · 0%'); b.rect([-1.2, 3.2, 1.2], .5, .12, 'z', 2, 1); b.rect([1.0, 3.5, 1.2], .5, 1.0, 'z', 4, 2); b.label(-1.2, 3.6, 1.2, 'A* 0.05 ms'); b.label(1.0, 4.4, 1.2, 'QUBO+SA ~5,000 ms'); },
    b => { b.grid([0, 0, 0], 3.2, 3.2, 6, 6, 5, 2); const R = [[-1.3, -1.3, 1.3, 1.3], [1.3, -1.3, -1.3, 1.3], [-1.3, 0, 1.3, 0], [0, 1.3, 0, -1.3]]; R.forEach((r, i) => { b.seg([r[0], .05, r[1]], [r[2], .05, r[3]], 14, i === 0 ? 1 : 0); b.cyl([r[0], .22, r[1]], .16, .35, 'y', 8, i === 0 ? 1 : 0); }); b.sph([0, .1, 0], .26, 1, 10); b.label(0, .9, 0, 'collision cell · one term (P6)');
      b.box([2.8, 1.0, -1.6], 1.2, 1.4, .9, 4, 1); for (let i = 0; i < 3; i++) b.ring([2.8, .55 + i * .4, -1.1], .38, 'z', 12, 2); b.label(2.8, 2.2, -1.6, 'D-Wave · next'); b.label(-2.2, 1.6, 0, 'RRT* 70% → 6% (2→4 robots)'); }
], 3.2);

  /* ================= DreamLoop ================= */
  scene('dream', [
    b => { road(b, 0, 0, 0, 5, 2.2); car(b, -.2, 0, 0, .55); rain(b, 0, 1.5, 0, 4.6, 1.8, 1.8, 40); b.cyl([-2.2, 1.0, -1.4], .22, .5, 'x', 10, 1); b.seg([-2.0, 1.0, -1.4], [-.2, .8, -.5], 10, 1); b.seg([-2.0, 1.0, -1.4], [-.2, .8, .4], 10, 1); b.label(0, 2.4, 0, 'real Waymo clip ➜ new weather'); },
    b => { b.box([0, .55, 0], 2.6, .9, 1.8, 6, 0); for (let i = 0; i < 10; i++) b.seg([-1.1 + i * .24, .3, .92], [-1.1 + i * .24, .8, .92], 1, 2); b.seg([-1.2, .95, .92], [1.2, .95, .92], 12, 1); b.label(0, 1.3, 0, 'NVIDIA DGX Spark · GB10'); b.cyl([-2.4, .6, 1.8], .6, 1.0, 'y', 14, 2); b.label(-2.4, 1.4, 1.8, '~150 GB weights'); b.box([2.4, .65, 1.6], 1.1, 1.1, 1.1, 4, 0); b.label(2.4, 1.5, 1.6, 'NGC container'); b.label(2.4, .1, -1.7, 'Cosmos · Helios'); b.box([2.4, .3, -1.6], .9, .5, .6, 3, 2); },
    b => { [[-2.5, 0, 'clean'], [0, 1, 'Cosmos base'], [2.5, 2, 'Helios flood']].forEach(([x, k, t], i) => { frame(b, x, 1.6, 0, 1.9, 1.3, i === 2 ? 1 : 0); road(b, x, 1.2, 0, 1.6, .3, 2); car(b, x, .95, 0, .17); if (i === 2){ wave(b, x - .9, 1.1, 0, 1.8, .06, 4, 1, 30); rain(b, x, 1.7, 0, 1.6, .8, .2, 14, 1); } if (i === 1) for (let q = 0; q < 14; q++) b.pt(x + (Math.random() - .5) * 1.7, 1.6 + (Math.random() - .5) * 1.1, 0, 2); b.label(x, 2.5, 0, t); if (i) arrow(b, [x - 1.5, 1.6, 0], [x - 1.05, 1.6, 0]); });
      b.label(0, .3, 0, 'video-to-video · five outputs'); },
    b => { [[-1.9, 'trained'], [1.9, 'untrained']].forEach(([x, t], i) => { frame(b, x, 1.8, 0, 3.0, 2.0, 0); road(b, x, 1.0, 0, 2.6, .4, 2); car(b, x, .95, 0, .3); b.rect([x, 1.55, 0], 1.55, 1.0, 'z', 8, i ? 2 : 1); if (i){ b.rect([x + .75, 1.75, 0], 1.45, 1.0, 'z', 4, 2); b.rect([x - 1.1, 2.4, 0], .5, .4, 'z', 4, 2); } b.label(x, 3.15, 0, i ? 'dropout · jitter · ghost boxes' : 'clean ground-truth boxes'); }); bars(b, -.7, .1, 0, [.5, .9, .6, 1.1], .26, .1, 3); b.label(0, 1.7, 0, 'React before/after'); },
    b => { for (let i = 0; i < 5; i++){ b.rect([-2.0 + i * 1.0, 1.5, 0], .8, 1.0, 'z', 5, 0); b.poly([[-2.2 + i, 1.45, 0], [-2.05 + i, 1.3, 0], [-1.75 + i, 1.7, 0]], 4, 1); } b.label(0, 2.4, 0, '5 outputs verified'); b.ring([-1.4, 3.1, 0], .35, 'z', 16, 0); b.seg([-1.4, 3.1, 0], [-1.4, 3.35, 0], 3, 1); b.seg([-1.4, 3.1, 0], [-1.25, 3.0, 0], 3, 1); b.label(-1.4, 3.7, 0, 'time gates'); b.box([1.5, .5, 0], 1.4, .4, .9, 4, 2); b.label(1.5, 1.05, 0, 'smoke test · fallback path'); }
], 3.0);

  /* ================= Backseat Driver ================= */
  scene('backseat', [
    b => { road(b, 0, 0, 0, 5, 2.4); car(b, -1.6, 0, 0, .55); person(b, 1.8, 0, -.5, 1, .7); b.cyl([-.2, 1.0, 1.3], .2, .4, 'x', 8, 1); [[1.8, .1, -1.6], [1.8, 1.9, -1.6]].forEach(p => b.seg([-.1, 1.0, 1.3], p, 12, 2)); b.rect([1.8, 1.0, -.5], .7, 1.7, 'z', 4, 1); b.label(0, 2.3, 0, 'a second pair of eyes'); },
    b => { chip(b, 0, .4, 0, 2.2, 1.4, 10, 1); b.box([-.4, .55, 0], .6, .2, .6, 3, 0); b.label(0, 1.0, 0, 'Raspberry Pi 4B'); b.cyl([-2.3, .5, 1.1], .35, .6, 'x', 10); b.sph([-2.8, .5, 1.1], .2, 1, 8); b.label(-2.3, 1.2, 1.1, 'USB webcam'); b.box([2.3, .35, 1.0], 1.0, .2, .7, 3, 0); b.label(2.3, .9, 1.0, 'Arduino'); frame(b, 2.3, 1.7, -1.0, 1.6, .8, 1); b.seg([1.5, 1.4, -1.0], [1.8, 1.4, -1.0], 2, 1); b.label(2.3, 2.4, -1.0, 'heads-up display'); [[-2.0, 1.1], [1.5, 1.0], [2.0, -.6]].forEach(p => b.seg([0, .5, 0], [p[0], .4, p[1]], 10, 2)); },
    b => { axes(b, -2.4, .0, 0, 5.0, 2.6); bars(b, -2.1, 0, 0, [.35, 1.7, 2.2, .45, .2], .5, .35, 2); b.label(-1.85, 3.0, 0, 'PyTorch 640 · <1'); b.label(-.65, 3.5, 0, 'NCNN 320 · 5–7 FPS'); b.label(.2, 3.0, 0, 'NCNN 256 · 7–10'); b.label(1.2, 1.2, 0, 'PyTorch 320 · ~2'); b.label(0, -.5, 0, 'frames per second on a Pi'); },
    b => { road(b, 0, 0, 0, 5.4, 2.6); car(b, -1.5, 0, 0, .48, 1); car(b, 1.4, 0, .0, .4); person(b, 2.6, 0, -.9, 1, .6); b.rect([-1.5, .55, 0], 2.0, 1.2, 'z', 8, 1); b.rect([1.4, .5, 0], 1.7, 1.0, 'z', 8, 0); b.rect([2.6, .55, -.9], .6, 1.1, 'z', 4, 2); b.seg([-.45, .0, 1.3], [.9, 0, 1.3], 8, 1); b.label(-1.5, 1.9, 0, 'moving'); b.label(1.4, 1.7, 0, 'stopped'); b.label(2.6, 1.6, -.9, 'pedestrian'); b.label(0, 2.6, 0, 'clear · moderate · slowing · stopped'); },
    b => { b.rect([-.9, 1.6, 0], 3.0, 2.0, 'z', 8, 0); b.seg([-2.4, 2.35, 0], [.6, 2.35, 0], 12, 0); [0, 1, 2].forEach(i => b.pt(-2.3 + i * .18, 2.5, 0, 1)); b.rect([-.9, 1.4, 0], 2.4, 1.1, 'z', 6, 2); b.rect([-1.5, 1.4, 0], .8, .6, 'z', 3, 1); b.poly([[-.1, 1.7, 0], [-.1, 1.1, 0]], 1, 2); b.label(-.9, 2.9, 0, 'live view · :8080'); b.poly([[1.9, 2.5, 0], [2.2, 2.5, 0], [2.2, 1.2, 0], [1.9, 1.2, 0]], 3, 1); lines(b, 2.45, 2.3, 0, .8, 5, .25, 1); b.label(2.4, 2.9, 0, 'JSON · 500 ms'); b.ring([2.3, .3, 1.5], .35, 'y', 12, 2); b.seg([2.55, .3, 1.75], [2.9, .3, 2.1], 3, 2); b.label(2.3, 1.0, 1.5, 'probe · mock · headless'); }
], 3.0);

  /* ================= Car Perception Net ================= */
  scene('carnet', [
    b => { car(b, 0, 0, 0, 1, 0, 0); b.label(0, 2.5, 0, 'make · parts · damage'); b.rect([0, 1.15, 1.0], 4.2, 1.5, 'z', 10, 2); },
    b => { [[1.0, .55, 1.0], [.8, .45, .85], [.62, .36, .7], [.45, .3, .55]].forEach(([h, d], i) => b.box([-2.4 + i * .85, h * .9, 0], .5, h * 1.8, h * 1.6, 4, i === 3 ? 1 : 0)); b.seg([-.8, 1.2, 0], [.5, 1.2, 0], 6, 2); [[1.6, 2.2, 'classify · 10 makes'], [1.6, 1.2, 'part seg · 9 classes'], [1.6, .2, 'damage · 5 classes']].forEach(([x, y, t], i) => { b.box([x, y, 0], .85, .6, .7, 4, 1); b.seg([.3, 1.2, 0], [x - .45, y, 0], 8, 2); b.label(x + 1.3, y, 0, t); }); b.label(-1.4, 2.6, 0, 'shared ResNet-18 · 4 scales'); },
    b => { [0, 1, 2].forEach(i => { const y = 3.0 - i * .85; b.box([-2.5, y, 0], .8, .55, .55, 3, 2); b.seg([-2.1, y, 0], [-1.5, y, 0], 3, 2); b.rect([-1.2, y, 0], .55, .4, 'z', 3, 2); }); b.label(-2.0, 3.8, 0, '3 separate nets'); b.label(-2.4, -.1, 0, '3× weights · 3× time'); b.seg([-.45, .4, 0], [-.45, 3.6, 0], 14, 2);
      [0, 1, 2, 3].forEach(i => b.box([1.0 + i * .02, .6 + i * .5, 0], 1.3 - i * .15, .38, .7, 4, i === 3 ? 1 : 0)); b.seg([1.7, 2.3, 0], [2.3, 3.3, 0], 6, 1); b.seg([1.7, 2.1, 0], [2.4, 2.2, 0], 6, 1); b.seg([1.7, 1.9, 0], [2.3, 1.0, 0], 6, 1); [[2.5, 3.4], [2.6, 2.2], [2.5, 1.0]].forEach(([x, y]) => { b.box([x + .25, y, 0], .5, .4, .5, 3, 1); }); b.label(1.4, 3.8, 0, 'one encoder · 3 heads'); b.label(2.5, 4.4, 0, 'tasks help each other'); },
    b => { b.seg([-2.0, 1.0, 0], [2.0, 1.0, 0], 12, 0); b.seg([0, 1.0, 0], [0, .6, 0], 3); b.box([0, .35, 0], 1.2, .5, .5, 3, 2); [[-1.6, 1.4], [0, .8], [1.6, 1.8]].forEach(([x, s], i) => { b.cyl([x, 1.0 + s * .4 + .0, 0], .35, .12, 'y', 10, 1); b.label(x, 2.9 + i * .0, 0, 'σ' + (i + 1)); }); axes(b, -2.0, 3.3, 0, 4.0, 1.4); wave(b, -2.0, 3.6, 0, 4.0, .0, 0, 2, 2); const ce = [], fl = []; for (let i = 0; i <= 20; i++){ const t = i / 20; ce.push([-2.0 + t * 4, 3.3 + 1.2 * Math.pow(1 - t, 1.1), 0]); fl.push([-2.0 + t * 4, 3.3 + 1.2 * Math.pow(1 - t, 4), 0]); } b.poly(ce, 1, 2); b.poly(fl, 1, 1); b.label(.6, 4.3, 0, 'focal loss ➜ rare damage pixels'); },
    b => { [[-2.2, 'Stanford Cars'], [0, 'Car parts'], [2.2, 'Damage (COCO)']].forEach(([x, t], i) => { stack(b, x - .3, .3, 0, 1.2, 1.5, 5, i === 1 ? 1 : 0); b.label(x, 2.4, 0, t); }); gauge(b, 2.8, 3.2, 0, .6, .9); b.label(2.8, 4.1, 0, 'recall'); b.label(-1.4, 3.1, 0, 'top-1 · top-3 · mIoU · F1'); b.label(0, -.35, 0, 'partial labels are fine'); }
], 3.0);

  /* ================= Multi-Task Perception ================= */
  const room = (b, x, y, z, w, h, mode) => { frame(b, x, y, z, w, h, 0); if (mode === 'rgb'){ b.rect([x - .3, y - .25, z], .9, .5, 'z', 4, 0); b.rect([x + .5, y - .2, z], .5, .6, 'z', 4, 0); b.seg([x - w / 2, y - h * .25, z], [x + w / 2, y - h * .25, z], 8, 2); } if (mode === 'seg'){ b.poly([[x - .8, y - .6, z], [x - .1, y - .6, z], [x - .1, y + .1, z], [x - .8, y + .1, z]], 2, 1, true); b.poly([[x + .2, y - .6, z], [x + .8, y - .6, z], [x + .8, y + .5, z], [x + .2, y + .5, z]], 2, 0, true); } if (mode === 'depth') for (let i = 0; i < 7; i++) b.seg([x - w / 2, y - h / 2 + i * h / 7, z], [x + w / 2, y - h / 2 + i * h / 7 + .25, z], 6, i % 2 ? 1 : 2); if (mode === 'norm') for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++){ const px = x - w / 2 + (i + .5) * w / 5, py = y - h / 2 + (j + .5) * h / 4; b.seg([px, py, z], [px + .13 * (i - 2) * .6 + .05, py + .22, z], 1, j > 1 ? 1 : 0); } };
  scene('multitask', [
    b => { room(b, -1.8, 1.6, 0, 1.7, 1.3, 'rgb'); [[2.0, 2.6, 'seg'], [2.0, 1.45, 'depth'], [2.0, .3, 'norm']].forEach(([x, y, m]) => { room(b, x, y, 0, 1.45, .95, m); arrow(b, [-.8, 1.6, 0], [1.1, y, 0], 2); }); b.label(-1.8, 2.5, 0, 'one RGB image'); b.label(2.0, 3.25, 0, 'what · how far · which way'); },
    b => { [[1.9, 1.5], [1.5, 1.2], [1.0, .9], [.6, .6]].forEach(([s, h], i) => { b.box([-2.3 + i * 1.5, 1.4, 0], .38, s, s, 4, i === 3 ? 1 : 0); }); ['edges', 'parts', 'objects', 'identity'].forEach((t, i) => b.label(-2.3 + i * 1.5, -.15 - (i % 2) * .5, 0, t)); b.label(-.4, 3.1, 0, 'ResNet · four stages · H/4 → H/32'); },
    b => { for (let i = 0; i < 4; i++) b.rect([-2.4 + i * .1, 1.9 - i * .38, 0], 1.2, .3, 'z', 5, 0); b.label(-2.1, 2.7, 0, 'ASPP · dilations'); b.seg([-1.7, 1.2, 0], [-.7, 1.4, 0], 6, 1); [[.0, .8], [1.0, 1.1], [2.0, 1.5]].forEach(([x, s], i) => { frame(b, x, 1.4, 0, s, s, i === 2 ? 1 : 0); }); b.label(1.0, 2.6, 0, 'upsample · skip connections'); b.seg([-.1, 3.0, 0], [2.0, 2.3, 0], 12, 2); },
    b => { [[-1.6, 1.6], [0, .9], [1.6, 2.1]].forEach(([x, h], i) => { b.rect([x, h / 2, 0], .55, h, 'z', 5, 0); b.cyl([x, h + .25, 0], .3, .1, 'y', 10, 1); b.label(x, h + .8, 0, ['segmentation', 'depth', 'normals'][i]); }); b.seg([-2.2, 3.4, 0], [2.2, 3.4, 0], 14, 2); b.label(0, 3.9, 0, 'learned σ per task · Kendall et al.'); },
    b => { [[-2.2, 'seg'], [0, 'depth'], [2.2, 'norm']].forEach(([x, m], i) => { room(b, x, 1.6, 0, 1.7, 1.3, m); b.label(x, 2.55, 0, ['mIoU', 'abs rel · RMSE · δ<1.25', 'angle · 11.25°'][i]); }); b.label(0, .6, 0, 'NYUv2 · 13 classes'); }
], 3.1);

  /* ================= SignBridge ================= */
  scene('sign', [
    b => { person(b, -2.1, 0, 0, 0, 1.0); person(b, 2.1, 0, 0, 0, 1.0); phone(b, 0, 1.4, 0, 1, 1.0); arrow(b, [-1.4, 2.2, 0], [-.7, 2.2, 0]); arrow(b, [1.4, 1.2, 0], [.7, 1.2, 0]); b.label(-2.1, 2.3, 0, 'signs'); b.label(2.1, 2.3, 0, 'speaks'); b.label(0, 3.0, 0, 'sign ↔ speech'); },
    b => { hand(b, 0, .2, 0, 1.2, 0); b.sph([0, .05, 0], .08, 1, 6); b.label(0, 2.6, 0, '21 joints · Apple Vision'); b.label(1.9, 1.3, 0, 'normalised · smoothed'); },
    b => { const G = ['HELLO', 'STOP', 'YES', 'NO', 'HELP', 'THANK YOU', 'PLEASE', 'MORE'], ex = [[1, 1, 1, 1, 1], [0, 1, 1, 1, 1], [0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [1, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 1, 1, 1], [1, 1, 1, 1, 1]]; G.forEach((g, i) => { const x = -2.4 + (i % 4) * 1.6, y = i < 4 ? 2.1 : .5; b.rect([x, y + .45, 0], 1.3, 1.45, 'z', 6, i === 2 ? 1 : 2); hand(b, x, y - .1, 0, .62, i === 2 ? 1 : 0, ex[i], false); if (i < 8) b.label(x, y - .5, 0, g); }); },
    b => { ['hello', 'help', 'please'].forEach((t, i) => { b.rect([-2.3 + i * .9, 1.8, 0], .7, .45, 'z', 4, 1); }); arrow(b, [.55, 1.8, 0], [1.2, 1.8, 0]); b.rect([2.2, 1.8, 0], 1.8, .6, 'z', 8, 0); lines(b, 2.2, 1.95, 0, 1.4, 2, .2, 1); b.label(-1.4, 2.4, 0, 'gesture tokens'); b.label(2.2, 2.5, 0, 'phrase predictor'); b.cyl([-.2, .45, 0], .3, .3, 'x', 10, 0); b.seg([.0, .45, 0], [.55, .85, 0], 4, 0); b.seg([.0, .45, 0], [.55, .05, 0], 4, 0); [.7, 1.0].forEach(r => b.arc([.0, .45, 0], r, -.6, .6, 'z', 8, 1)); b.label(.3, 1.6, 0, 'speech synthesis'); },
    b => { b.cyl([-1.9, 1.3, 0], .3, .9, 'y', 12); b.seg([-1.9, .85, 0], [-1.9, .2, 0], 5); b.seg([-2.3, .2, 0], [-1.5, .2, 0], 4); wave(b, -1.3, 1.3, 0, 1.7, .35, 5, 1, 60); arrow(b, [.5, 1.3, 0], [.95, 1.3, 0]); phone(b, 2.1, 1.3, 0, 0, 1.0); lines(b, 2.1, 1.85, 0, .7, 4, .3, 1); b.label(-1.9, 2.3, 0, 'speaker'); b.label(.8, 2.3, 0, 'speech recognition'); b.label(2.1, 2.7, 0, 'transcript'); }
], 3.0);

  /* ================= Jarvis ================= */
  scene('jarvis', [
    b => { stack(b, -2.3, .8, 0, 1.4, 1.8, 4, 1); b.label(-1.9, 2.9, 0, 'your PDFs'); b.rect([.1, 2.1, 0], 1.7, .7, 'z', 6, 0); b.label(.1, 2.7, 0, 'question'); arrow(b, [-.6, 1.5, 0], [.9, 1.5, 0]); b.rect([2.0, 1.1, 0], 2.0, 1.2, 'z', 8, 1); lines(b, 2.0, 1.5, 0, 1.5, 3, .3, 1); b.seg([1.3, .45, 0], [1.1, .15, 0], 3, 1); b.label(2.0, 1.95, 0, 'grounded answer'); },
    b => { doc(b, -2.5, 1.5, 0, 1.1, 1.5, 0); [0, 1, 2, 3].forEach(i => b.rect([-.9, 2.2 - i * .5, 0], 1.0, .38, 'z', 4, i === 1 ? 1 : 0)); b.label(-.9, 3.0, 0, 'chunks'); arrow(b, [-1.9, 1.5, 0], [-1.5, 1.5, 0]); [0, 1, 2, 3].forEach(i => { b.seg([-.35, 2.2 - i * .5, 0], [.55, 1.5 + (i - 1.5) * .1, 0], 6, 2); b.pt(.55, 1.5 + (i - 1.5) * .1, 0, 1); }); b.label(-.2, 3.0, 0, 'embeddings'); b.cyl([2.1, .9, 0], .6, .35, 'y', 14, 0); b.cyl([2.1, 1.4, 0], .6, .35, 'y', 14, 0); b.cyl([2.1, 1.9, 0], .6, .35, 'y', 14, 1); b.label(2.2, 2.35, 0, 'ChromaDB'); arrow(b, [.8, 1.5, 0], [1.4, 1.5, 0]); },
    b => { server(b, 0, 0, 0, 0); b.label(0, 2.2, 0, 'FastAPI + LlamaIndex'); b.cyl([-2.3, .6, 0], .5, 1.0, 'y', 12, 2); b.label(-2.3, 1.4, 0, 'vector store'); b.box([2.4, .7, 0], 1.0, 1.0, 1.0, 4, 1); b.label(2.4, 1.5, 0, 'LLM'); arrow(b, [-1.7, 1.0, 0], [-.9, 1.0, 0]); arrow(b, [.9, 1.0, 0], [1.7, 1.0, 0]); b.label(0, -.5, 0, '<1 s · concurrent users'); },
    b => { b.rect([-.8, 1.7, 0], 3.2, 2.3, 'z', 8, 0); b.seg([-2.4, 2.4, 0], [.8, 2.4, 0], 12, 0); [0, 1, 2].forEach(i => b.pt(-2.3 + i * .18, 2.55, 0, 1)); b.rect([-1.5, 1.85, 0], 1.5, .4, 'z', 4, 2); b.rect([-.3, 1.3, 0], 1.5, .4, 'z', 4, 1); b.rect([-1.5, .8, 0], 1.2, .35, 'z', 4, 2); b.label(-.8, 3.1, 0, 'React'); cloud(b, 2.3, 2.1, 0, 1, 1); b.label(2.3, 3.0, 0, 'Render'); arrow(b, [1.0, 1.6, 0], [1.9, 1.9, 0]); }
], 3.0);

  /* ================= LLM-Symbolic Reasoning ================= */
  scene('tree', [
    b => { b.rect([-2.0, 2.3, 0], 2.2, 1.1, 'z', 8, 0); lines(b, -2.0, 2.65, 0, 1.7, 3, .3, 2); b.label(-2.0, 3.1, 0, 'natural language'); arrow(b, [-.8, 2.2, 0], [.2, 2.2, 0]); [[1.5, 2.6], [.7, 1.6], [2.3, 1.6], [.3, .7], [1.1, .7]].forEach(([x, y], i) => { b.ring([x, y, 0], .2, 'z', 12, i === 0 || i === 2 ? 1 : 0); if (i) b.seg([[1.5, 2.6], [1.5, 2.6], [.7, 1.6], [.7, 1.6]][i - 1].concat(0), [x, y, 0], 6, i === 2 ? 1 : 0); }); b.label(1.5, 3.2, 0, 'logic checks the reasoning'); },
    b => { const N = { g: [0, 3.0], a: [-1.8, 1.9], b: [1.8, 1.9], c: [-2.6, .8], d: [-1.0, .8], e: [1.0, .8], f: [2.6, .8] }, E = [['g', 'a'], ['g', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e'], ['b', 'f']]; E.forEach(([p, q]) => b.seg([N[p][0], N[p][1], 0], [N[q][0], N[q][1], 0], 8, (p === 'g' && q === 'b') || (p === 'b' && q === 'e') ? 1 : 0)); Object.entries(N).forEach(([k, [x, y]]) => b.ring([x, y, 0], .24, 'z', 12, ['g', 'b', 'e'].includes(k) ? 1 : 0)); b.seg([.6, .5, 0], [1.4, 1.1, 0], 2, 1); b.label(0, 3.7, 0, 'backward chaining'); b.label(-1.0, .2, 0, 'unification'); b.seg([-1.3, .5, 0], [-.7, 1.1, 0], 2, 2); b.seg([-1.3, 1.1, 0], [-.7, .5, 0], 2, 2); b.label(1.9, .2, 0, 'negation-as-failure'); },
    b => { b.rect([-2.5, 1.6, 0], 1.3, 1.5, 'z', 6, 0); lines(b, -2.5, 2.1, 0, 1.0, 4, .3, 2); b.label(-2.5, 2.6, 0, 'problem'); arrow(b, [-1.7, 1.6, 0], [-1.1, 1.6, 0]); b.box([-.3, 1.6, 0], 1.1, 1.1, 1.1, 4, 1); b.label(-.3, 2.5, 0, 'LLM translates'); arrow(b, [.5, 1.6, 0], [1.05, 1.6, 0]); b.rect([1.9, 1.6, 0], 1.3, 1.5, 'z', 6, 1); lines(b, 1.9, 2.1, 0, 1.0, 4, .3, 1); b.label(1.9, 2.6, 0, 'Prolog'); gear(b, 3.2, .7, 0, .45, 0); b.label(3.2, 1.4, 0, 'solver'); },
    b => { for (let i = 0; i < 15; i++) for (let j = 0; j < 20; j++) b.pt(-2.4 + j * .25, .4 + i * .17, 0, (i * 20 + j) % 7 === 0 ? 1 : 0); b.rect([0, 1.65, 0], 5.2, 2.9, 'z', 10, 2); b.label(-.2, 3.4, 0, '300 logic programs · LogicalDeduction'); b.poly([[1.4, 3.7, 0], [1.6, 3.5, 0], [2.0, 3.95, 0]], 3, 1); b.label(1.9, 4.2, 0, '100% on custom KB'); }
], 3.1);

  /* ---------- registry ---------- */
  return new Proxy({}, { get: (_, k) => reg[k] });
})();
