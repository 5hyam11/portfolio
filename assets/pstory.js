/* Scroll story for a project page: one pinned point-and-line model (the same one as its card),
   a focus window slides along it as chapters change, and the camera moves in on that part. */
const PStory = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = ['#f2f0ea', '#8dff4a', '#8d8b84'];
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  function mount(hero, key, C){
    const stage = hero.querySelector('.stage'), cv = document.createElement('canvas'); stage.prepend(cv);
    hero.classList.add('live'); hero.style.height = (C * 78 + 16) + 'vh';
    const ctx = cv.getContext('2d'), m = PCard.model(key), N = C - 2, ax = m.axis, span = m.max - m.min, sc = !!(m.foci && m.sr), R = sc ? m.sr * 1.25 : m.R, D = R * 3.4;
    const near = x => { let b = 0, bd = 1e9; m.foci.forEach((f, i) => { const d = Math.abs(x - f.c); if (d < bd){ bd = d; b = i; } }); return b; };
    const rnd = () => ({ ox: (Math.random() - .5) * R * 5, oy: (Math.random() - .5) * R * 3.5, oz: (Math.random() - .5) * R * 5, d: Math.random() * .6 });
    const P = m.pts.map(p => { const st = sc ? near(p[0]) : -1, fx = sc ? m.foci[st].c : 0; return Object.assign({ x: p[0] - fx, y: p[1], z: p[2], k: p[3], st: st + 1 }, rnd()); });
    const L = m.lines.map(l => { const st = sc ? near((l[0] + l[3]) / 2) : -1, fx = sc ? m.foci[st].c : 0; return Object.assign({ a: [l[0] - fx, l[1], l[2]], b: [l[3] - fx, l[4], l[5]], k: l[6], st: st + 1 }, rnd()); });

    /* camera + focus keyframes, one per chapter: 0 overview, 1..N story, last results */
    const K = [];
    for (let c = 0; c < C; c++){
      if (sc) K.push({ yaw: c === 0 ? .4 : (c % 2 ? 1 : -1) * (.3 + c * .08), pitch: c === 0 ? .3 : .24 + .08 * (c % 2), zoom: 1, t: [0, m.foci[0].y, m.foci[0].z], fa: 0, fc: 0, fw: span, ff: span * .7 });
      else if (c === 0 || c === C - 1) K.push({ yaw: sc ? (c ? -.32 : .36) : (c ? .95 : .55), pitch: .3, zoom: sc ? 1.3 : 1, t: [0, 0, 0], fa: 0, fc: 0, fw: span, ff: span * .7 });
      else if (sc){ const f = m.foci[Math.min(c - 1, m.foci.length - 1)]; K.push({ yaw: (c % 2 ? 1 : -1) * (.3 + c * .1), pitch: .22 + .1 * (c % 2), zoom: R / m.sr * .8, t: [f.c, f.y, f.z], fa: 1, fc: f.c, fw: f.w * 1.1, ff: f.ff * 1.4 }); }
      else { const fc = m.min + span * (c - .5) / N, t = [0, 0, 0]; t[ax] = fc; const fw = span / (2 * N) * 1.2; K.push({ yaw: (c % 2 ? 1 : -1) * (.45 + c * .3) + .15, pitch: .22 + .1 * (c % 2), zoom: 1.28, t, fa: 1, fc, fw, ff: fw * .7 }); }
    }
    const mix = (a, b, e) => a + (b - a) * e;
    function cam(c){
      const i = Math.min(Math.floor(c), C - 2), e = c - i, a = K[i], b = K[Math.min(i + 1, C - 1)];
      return { yaw: mix(a.yaw, b.yaw, e), pitch: mix(a.pitch, b.pitch, e), zoom: mix(a.zoom, b.zoom, e), t: a.t.map((v, j) => mix(v, b.t[j], e)), fa: mix(a.fa, b.fa, e), fc: mix(a.fc, b.fc, e), fw: mix(a.fw, b.fw, e), ff: mix(a.ff, b.ff, e) };
    }

    const titleEl = stage.querySelector('.hero-title');
    const reveals = [...stage.querySelectorAll('[data-c]')].map(el => ({ el, cs: el.dataset.c.split(' ').map(Number), pan: el.classList.contains('pan'), counters: [...el.querySelectorAll('[data-n]')], done: false }));
    reveals.forEach(r => { if (!reduce) r.counters.forEach(c => { c.textContent = '0'; }); });
    function countUp(el){ const end = +el.dataset.n, t1 = performance.now(); (function tick(now){ const k = Math.min((now - t1) / 1200, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t1); }

    let W = 1, H = 1, dpr = 1, land = true, mx = 0, my = 0;
    const size = () => { const r = stage.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; land = W > 900; cv.width = W * dpr; cv.height = H * dpr; const res = document.getElementById('hudRes'); if (res) res.textContent = Math.round(W) + '×' + Math.round(H); };
    new ResizeObserver(size).observe(stage); size();
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

    const storySpan = () => Math.max(hero.offsetHeight - innerHeight, 1);
    const prog = () => clamp(-hero.getBoundingClientRect().top / storySpan());
    const chapterOf = p => { const f = p * (C - 1), i = Math.min(Math.floor(f), C - 2), t = clamp((f - i - .26) / .48); return i + t * t * (3 - 2 * t); };
    const jump = c => scrollTo({ top: hero.getBoundingClientRect().top + scrollY + storySpan() * c / (C - 1), behavior: reduce ? 'auto' : 'smooth' });
    document.querySelectorAll('[data-c].pill-link, .pill a[data-c]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); jump(+a.dataset.c); }));
    const cta = document.getElementById('cta'); if (cta) cta.addEventListener('click', e => { e.preventDefault(); jump(1); });

    /* gentle snap points + always begin at the top */
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) scrollTo(0, 0);
    document.documentElement.style.scrollSnapType = 'y proximity';
    const snaps = Array.from({ length: C }, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;width:1px;height:1px;scroll-snap-align:start;pointer-events:none;'; hero.appendChild(d); return d; });
    const place = () => { const s = storySpan(); snaps.forEach((d, i) => { d.style.top = (s * i / (C - 1)) + 'px'; }); };
    new ResizeObserver(place).observe(hero); place();

    const pillA = [...document.querySelectorAll('.pill a')], hudFps = document.getElementById('hudFps'), hudCh = document.getElementById('hudCh'), hudTc = document.getElementById('hudTc');
    let t0 = performance.now(), last = t0, fAcc = 0, fN = 0, vis = true;
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    const LB = COL.map(() => Array.from({ length: 6 }, () => [])), PB = COL.map(() => Array.from({ length: 6 }, () => []));
    const ease = k => 1 - Math.pow(1 - clamp(k), 3), out = [0, 0];

    (function frame(now){
      requestAnimationFrame(frame);
      fAcc += now - last; last = now; fN++; if (fAcc > 500){ if (hudFps) hudFps.textContent = Math.round(fN * 1000 / fAcc) + 'fps'; fAcc = 0; fN = 0; }
      const c = chapterOf(prog()), ci = Math.round(c);
      /* panels */
      reveals.forEach(r => {
        let dist = 9; r.cs.forEach(k => { dist = Math.min(dist, Math.abs(c - k)); });
        const o = clamp(1 - (dist - .16) * 2.6); r.el.style.opacity = o; r.el.style.visibility = o < .01 ? 'hidden' : 'visible';
        if (r.pan) r.el.style.transform = 'translateY(' + ((c - r.cs[0]) * -26) + 'px)';
        r.el.style.pointerEvents = o > .5 ? 'auto' : 'none';
        if (!r.done && r.counters.length && o > .55){ r.done = true; if (!reduce) r.counters.forEach(countUp); }
      });
      if (titleEl) titleEl.style.opacity = clamp(1 - c * 2.4);
      if (hudCh) hudCh.textContent = 'CH ' + String(ci).padStart(2, '0') + '/' + String(C - 1).padStart(2, '0');
      if (hudTc){ const s = Math.floor((now - t0) / 1000); hudTc.textContent = '00:' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
      const past = hero.getBoundingClientRect().bottom < innerHeight * .6, key2 = past ? 'built' : ci <= 0 ? 'hero' : ci >= C - 1 ? 'numbers' : 'story';
      pillA.forEach(a => a.classList.toggle('on', a.dataset.s === key2));
      if (!vis) return;

      /* draw */
      const cc = clamp(c, 1, N), pr = [0]; for (let s2 = 1; s2 <= N; s2++) pr[s2] = ease(1 - Math.abs(cc - s2) * 1.9);
      const q = cam(c), t = (now - t0) / 1000, yaw = q.yaw + (reduce ? 0 : Math.sin(t * .4) * .1) + mx * .16, pitch = q.pitch + my * .06;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cx = land ? W * (.64 + .04 * clamp((q.zoom - 1.5) / 2)) : W * .5, cyy = land ? H * .5 : H * .3, f = Math.min(W, H) * (land ? .4 : .34) / R * q.zoom;
      const [tx, ty, tz] = q.t;
      const proj = (x, y, z) => { x -= tx; y -= ty; z -= tz; const rx = x * cy + z * sy, rz = -x * sy + z * cy, ry = y * cp - rz * sp, rz2 = y * sp + rz * cp, s = D / Math.max(D - rz2, D * .3); out[0] = cx + rx * f * s; out[1] = cyy - ry * f * s; };
      const wt = v => { if (q.fa < .005) return 1; const s = clamp(1 - (Math.abs(v - q.fc) - q.fw) / q.ff); return 1 - q.fa * (1 - s); };
      LB.forEach(a => a.forEach(b => { b.length = 0; })); PB.forEach(a => a.forEach(b => { b.length = 0; }));
      for (const l of L){
        let k = reduce ? 1 : ease((t - l.d) / 1.5); if (sc) k = Math.min(k, pr[l.st]); const u = 1 - k;
        proj(l.a[0] + l.ox * u, l.a[1] + l.oy * u, l.a[2] + l.oz * u); const x1 = out[0], y1 = out[1];
        proj(l.b[0] + l.ox * u, l.b[1] + l.oy * u, l.b[2] + l.oz * u);
        const w = wt((l.a[ax] + l.b[ax]) / 2) * (sc ? k : .3 + .7 * k); if (sc && w < .1) continue; LB[l.k][Math.round(w * 5)].push(x1, y1, out[0], out[1]);
      }
      for (const p of P){
        let k = reduce ? 1 : ease((t - p.d) / 1.5); if (sc) k = Math.min(k, pr[p.st]); const u = 1 - k;
        proj(p.x + p.ox * u, p.y + p.oy * u, p.z + p.oz * u);
        const w = wt(ax === 0 ? p.x : ax === 1 ? p.y : p.z) * (sc ? k : .3 + .7 * k); if (sc && w < .1) continue; PB[p.k][Math.round(w * 5)].push(out[0], out[1]);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
      for (let kd = 0; kd < 3; kd++) for (let b = 0; b < 6; b++){
        const arr = LB[kd][b]; if (!arr.length) continue;
        ctx.globalAlpha = (.15 + .85 * b / 5) * (kd === 2 ? .7 : 1); ctx.strokeStyle = COL[kd]; ctx.lineWidth = kd === 1 ? 1.6 : 1.1;
        ctx.beginPath(); for (let i = 0; i < arr.length; i += 4){ ctx.moveTo(arr[i], arr[i + 1]); ctx.lineTo(arr[i + 2], arr[i + 3]); } ctx.stroke();
      }
      const ps = (q.zoom > 1.2 || sc) ? 2.2 : 1.7;
      for (let kd = 0; kd < 3; kd++) for (let b = 0; b < 6; b++){
        const arr = PB[kd][b]; if (!arr.length) continue;
        ctx.globalAlpha = (.18 + .82 * b / 5) * (kd === 2 ? .7 : 1); ctx.fillStyle = COL[kd];
        for (let i = 0; i < arr.length; i += 2) ctx.fillRect(arr[i] - ps / 2, arr[i + 1] - ps / 2, ps, ps);
      }
      if (m.labels.length && (q.fa > .05 || sc)){
        ctx.font = '600 ' + (land ? 12 : 10.5) + 'px "JetBrains Mono", ui-monospace, Consolas, monospace'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const intro = reduce ? 1 : clamp((t - 1.3) / .7);
        for (const lb of m.labels){
          const a = (sc ? pr[lb.c[0]] : clamp(1 - Math.abs(c - lb.c[0]) * 2.4)) * intro; if (a < .04) continue;
          proj(lb.p[0] - (sc ? m.foci[lb.c[0] - 1].c : 0), lb.p[1], lb.p[2]); const x = out[0], y = out[1], tw = ctx.measureText(lb.t).width, right = x + 26 + tw > W - 10, dx = right ? -16 : 16;
          ctx.globalAlpha = a; ctx.strokeStyle = COL[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y - 15); ctx.lineTo(x + dx + (right ? -tw - 8 : tw + 8), y - 15); ctx.stroke();
          ctx.fillStyle = COL[1]; ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          ctx.textAlign = right ? 'right' : 'left'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(11,11,11,.85)'; ctx.strokeText(lb.t, x + dx + (right ? -4 : 4), y - 21); ctx.fillStyle = COL[0]; ctx.fillText(lb.t, x + dx + (right ? -4 : 4), y - 21);
        }
        ctx.textAlign = 'left';
      }
    })(performance.now());
  }
  return { mount };
})();
