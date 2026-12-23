/* Particle card covers: a small point-cloud model that assembles, slowly turns,
   and scatters away from the cursor. Drawn in code, no images. */
const PCard = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LIME = '#8dff4a';

  /* ---- shape: a full-size shopping cart with sensor pods ---- */
  function cart(){
    const P = [];                                  // [x,y,z,kind] kind 0 white, 1 lime
    const seg = (a, b, n, k = 0) => { for (let i = 0; i <= n; i++){ const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, k]); } };
    const tw = 1.5, bw = 1.0, tl = 2.2, bl = 1.7, yt = 1.7, yb = .55;   // top/bottom half-width, half-length, heights
    const C = (s, y) => { const w = bw + (tw - bw) * s, l = bl + (tl - bl) * s; return [[-w, y, -l], [w, y, -l], [w, y, l], [-w, y, l]]; };
    const top = C(1, yt), bot = C(0, yb);
    for (let i = 0; i < 4; i++){ seg(top[i], top[(i + 1) % 4], 26); seg(bot[i], bot[(i + 1) % 4], 20); seg(bot[i], top[i], 10); }
    for (let s = 1; s < 4; s++){ const y = yb + (yt - yb) * s / 4, f = s / 4, ring = C(f, y); for (let i = 0; i < 4; i++) seg(ring[i], ring[(i + 1) % 4], 22); }   // mesh rings
    for (let i = 1; i < 8; i++){ const x = -bw + 2 * bw * i / 8, X = -tw + 2 * tw * i / 8; seg([x, yb, -bl], [x, yb, bl], 14); seg([X, yt, -tl], [X, yt, tl], 14); }      // slats
    const fl = [[-1, .08, -1.5], [1, .08, -1.5], [1, .08, 1.5], [-1, .08, 1.5]];                    // lower rack
    for (let i = 0; i < 4; i++) seg(fl[i], fl[(i + 1) % 4], 14);
    [[-1, -1.5], [1, -1.5], [1, 1.5], [-1, 1.5]].forEach(([x, z]) => { seg([x, .08, z], [x, .35, z], 4); wheel(x * 1.0, z); });
    function wheel(x, z){ for (let i = 0; i < 18; i++){ const a = i / 18 * Math.PI * 2; P.push([x, -.1 + Math.sin(a) * .22, z + Math.cos(a) * .22, 0]); } seg([x, .08, z], [x, -.1, z], 3); }
    seg([-tw, yt, -tl], [-tw, 2.55, -tl - .35], 12); seg([tw, yt, -tl], [tw, 2.55, -tl - .35], 12); seg([-tw, 2.55, -tl - .35], [tw, 2.55, -tl - .35], 22);   // handle
    /* sensor pods (lime): front + both sides, three combos each */
    for (let i = -1; i <= 1; i++){ pod(i * .5, 1.35, tl + .06, 0); pod(tw * .88 + .06, 1.35, i * .7, 1); pod(-tw * .88 - .06, 1.35, i * .7, 1); }
    function pod(x, y, z, side){ for (let j = 0; j < 7; j++){ const a = j / 7 * Math.PI * 2, dx = Math.cos(a) * .12, dy = Math.sin(a) * .12; if (side) P.push([x, y + dy, z + dx, 1]); else P.push([x + dx, y + dy, z, 1]); } }
    seg([-.35, 2.55, -tl - .35], [.35, 2.55, -tl - .35], 6, 1); seg([0, 2.55, -tl - .35], [0, 3.05, -tl - .35], 8, 1);   // UWB receiver + antenna
    return P;
  }
  const SHAPES = { cart };

  function mount(cv){
    const pts = (SHAPES[cv.dataset.shape] || cart)().map(p => ({ x: p[0], y: p[1] - 1.5, z: p[2], k: p[3], ox: (Math.random() - .5) * 14, oy: (Math.random() - .5) * 10, oz: (Math.random() - .5) * 14, d: Math.random() * .5, sx: 0, sy: 0, vx: 0, vy: 0 }));
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, vis = true, t0 = performance.now(), mx = -1e4, my = -1e4;
    const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(cv);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -1e4; });
    const ease = k => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3);
    (function frame(now){
      requestAnimationFrame(frame);
      if (!vis || !W) return;
      const t = (now - t0) / 1000, yaw = reduce ? .7 : .7 + t * .35, cy = Math.cos(yaw), sy = Math.sin(yaw), pitch = .34, cp = Math.cos(pitch), sp = Math.sin(pitch);
      const f = Math.min(W, H) * .125, cx = W * .5, cyy = H * .46;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const p of pts){
        const k = reduce ? 1 : ease((t - p.d) / 1.4), x = p.x + p.ox * (1 - k), y = p.y + p.oy * (1 - k), z = p.z + p.oz * (1 - k);
        const rx = x * cy + z * sy, rz = -x * sy + z * cy, ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
        const s = 7 / Math.max(7 + rz2 * .6, 2.5), px = cx + rx * f * s, py = cyy - ry * f * s;
        let dx = px - mx, dy = py - my; const d2 = dx * dx + dy * dy, R = 46;
        if (d2 < R * R){ const d = Math.sqrt(d2) || 1, push = (R - d) / R * 22; p.vx += dx / d * push * .12; p.vy += dy / d * push * .12; }
        p.sx += p.vx; p.sy += p.vy; p.vx *= .84; p.vy *= .84; p.sx *= .9; p.sy *= .9;
        const a = .25 + .75 * (rz2 + 4) / 8;
        ctx.globalAlpha = Math.min(Math.max(a, .2), 1) * (.35 + .65 * k);
        ctx.fillStyle = p.k ? LIME : '#f2f0ea';
        const r = Math.max((p.k ? 1.9 : 1.3) * s, .3);
        ctx.beginPath(); ctx.arc(px + p.sx, py + p.sy, r, 0, 7); ctx.fill();
      }
    })(performance.now());
  }
  return { mount };
})();
