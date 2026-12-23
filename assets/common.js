/* Shared by every page: theme button and generated cover art. */
const esc = s => s.replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const pageURL = p => p.page || `project.html?p=${p.slug}`;

function initTheme(){
  const root = document.documentElement, btn = document.getElementById('theme-btn'), lbl = document.getElementById('theme-lbl');
  const sync = () => lbl.textContent = root.dataset.theme === 'dark' ? 'day shift' : 'night shift';
  sync();
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch(e){}
    sync();
  });
}

/* Click into a project: the page breaks into particles that gather, then the project page assembles its illustration. */
(function(){
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pageshow', () => { document.body.style.opacity = ''; document.getElementById('brk')?.remove(); });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="project.html?p="], a[href$="shopshadow.html"]');
    if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    e.preventDefault();
    const url = a.href, u0 = new URL(url), slug = u0.searchParams.get('p') || u0.pathname.split('/').pop().replace('.html', '');
    const pr = (window.PROJECTS || []).find(q => q.slug === slug);
    const r = a.getBoundingClientRect(), W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    const cv = document.createElement('canvas'); cv.id = 'brk';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:none;';
    cv.width = W * d; cv.height = H * d; document.documentElement.appendChild(cv);
    const x = cv.getContext('2d'); x.scale(d, d);
    const cols = [pr ? pr.colors[0] : '#ff4a1c', '#fff6ea', '#ffd27a'];
    const ps = Array.from({ length: 900 }, (_, i) => {
      const a2 = Math.random() * 6.283, sp = 2 + Math.random() * 11;
      return { x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height, vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp, c: cols[i % 3], s: 1.5 + Math.random() * 3 };
    });
    document.body.style.transition = 'opacity .5s ease'; document.body.style.opacity = '.0';
    const t0 = performance.now(), T = 1000;
    (function f(now){
      const t = now - t0; x.clearRect(0, 0, W, H);
      for (const p of ps){
        if (t < 380){ p.x += p.vx; p.y += p.vy; p.vx *= .955; p.vy *= .955; }
        else { const k = Math.min(1, (t - 380) / 520) * .13; p.x += (W / 2 - p.x) * k + Math.sin(p.y / 38 + t / 180) * .9; p.y += (H / 2 - p.y) * k; }
        x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s);
      }
      if (t < T) requestAnimationFrame(f);
      else { try { sessionStorage.setItem('reform', '1'); } catch(_){} location.href = url; }
    })(t0);
  });
})();
