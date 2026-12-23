/* ShopShadow story: one pinned wireframe shopping cart, drawn in code (no photos).
   Scrolling drives the camera and which parts are lit. Hidden-line look = a background-coloured fill under every edge set. */
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const hero = document.getElementById('hero');
const stage = hero && hero.querySelector('.stage');
if (!hero || !stage) throw new Error('no stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BG = 0x141414;
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setClearColor(BG, 1);
stage.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-hidden', 'true');
hero.classList.add('live');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, .1, 90);
const root = new THREE.Group(); scene.add(root);

/* materials */
const lineMats = [];
const mkLine = (color, w, op = 1) => { const m = new LineMaterial({ color, linewidth: w, transparent: op < 1, opacity: op }); lineMats.push(m); return m; };
const MAIN = mkLine(0xdededb, 1.7), SOFT = mkLine(0x8f8f8c, 1.15), WIRE = mkLine(0xb4b4b1, 1.05, .85), IRM = mkLine(0x8dff4a, 1.7);
const FILL = new THREE.MeshBasicMaterial({ color: BG, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
let W = 1, H = 1, dist = 9, land = true;
const dimMap = new Map();
const dimOf = m => { let d = dimMap.get(m); if (!d){ d = new LineMaterial({ color: m.color.getHex(), linewidth: m.linewidth, transparent: true, opacity: .12 }); d.resolution.set(W, H); lineMats.push(d); dimMap.set(m, d); } return d; };

/* parts, each assembling from a random offset */
const parts = [], tagged = [];
function put(obj, pos, rot){ obj.position.set(...pos); if (rot) obj.rotation.set(...rot); return obj; }
function edges(geo, thr, mat){ return new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo, thr)), mat); }
function mesh(geo, { thr = 25, mat = MAIN, fill = true } = {}){
  const g = new THREE.Group();
  if (fill) g.add(new THREE.Mesh(geo, FILL));
  g.add(edges(geo, thr, mat));
  return g;
}
function add(parent, obj, spread, tag){
  const target = obj.position.clone();
  const a = Math.random() * Math.PI * 2, b = (Math.random() - .5) * Math.PI;
  obj.userData = Object.assign(obj.userData || {}, { tag, target, from: target.clone().add(new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) * .8 + .3, Math.sin(a) * Math.cos(b)).multiplyScalar(spread * (.6 + Math.random() * .8))), d: Math.random() * .7 });
  parts.push(obj); tagged.push(obj); parent.add(obj); return obj;
}
const L = (pairs, mat = MAIN) => { const pos = []; pairs.forEach(([a, b]) => pos.push(...a, ...b)); const g = new LineSegmentsGeometry(); g.setPositions(pos); return new LineSegments2(g, mat); };
function curve(points, mat = WIRE, n = 46){
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), pts = c.getPoints(n), pairs = [];
  for (let i = 0; i < pts.length - 1; i++) pairs.push([pts[i].toArray(), pts[i + 1].toArray()]);
  return L(pairs, mat);
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const loop = pts => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);

/* the cart */
const BW = 1.0, BD = 1.55, TW = 1.4, TD = 2.0, Y0 = 1.1, Y1 = 2.15;
const Bp = (sx, sz) => [sx * BW, Y0, sz * BD], Tp = (sx, sz) => [sx * TW, Y1, sz * TD];
function face(p0, p1, p2, p3, nu, nv){ const P = (u, v) => lerp3(lerp3(p0, p1, u), lerp3(p3, p2, u), v), out = [];
  for (let i = 1; i < nu; i++) out.push([P(i / nu, 0), P(i / nu, 1)]);
  for (let j = 1; j < nv; j++) out.push([P(0, j / nv), P(1, j / nv)]);
  return out; }
let mesh5 = [];
mesh5 = mesh5.concat(face(Bp(-1, 1), Bp(1, 1), Tp(1, 1), Tp(-1, 1), 12, 5), face(Bp(1, -1), Bp(-1, -1), Tp(-1, -1), Tp(1, -1), 12, 5),
  face(Bp(-1, -1), Bp(-1, 1), Tp(-1, 1), Tp(-1, -1), 18, 5), face(Bp(1, 1), Bp(1, -1), Tp(1, -1), Tp(1, 1), 18, 5), face(Bp(-1, -1), Bp(1, -1), Bp(1, 1), Bp(-1, 1), 8, 16));
add(root, put(L(mesh5, SOFT), [0, 0, 0]), 3.2, 'basket');
const rimT = loop([Tp(-1, -1), Tp(1, -1), Tp(1, 1), Tp(-1, 1)]), rimB = loop([Bp(-1, -1), Bp(1, -1), Bp(1, 1), Bp(-1, 1)]);
const posts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [Bp(x, z), Tp(x, z)]);
add(root, put(L(rimT.concat(rimB, posts), MAIN), [0, 0, 0]), 3.2, 'basket');

const LY = .62, LX = 1.06, LZ = 1.75, LF = (sx, sz) => [sx * LX, LY, sz * LZ];
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
add(root, put(L(loop(corners.map(([x, z]) => LF(x, z))).concat(corners.map(([x, z]) => [Bp(x, z), LF(x, z)]), [[LF(-1, 0), LF(1, 0)]]), MAIN), [0, 0, 0]), 3.2, 'frame');
function wheel(){
  const w = new THREE.Group();
  w.add(mesh(new THREE.CylinderGeometry(.62, .62, .36, 26, 1), { thr: 1 }));
  w.add(mesh(new THREE.CylinderGeometry(.36, .36, .4, 20, 1), { thr: 15, mat: SOFT }));
  w.add(mesh(new THREE.CylinderGeometry(.1, .1, .46, 12), { thr: 20, mat: SOFT }));
  w.rotation.z = Math.PI / 2; return w;
}
corners.forEach(([sx, sz]) => {
  const g = new THREE.Group(); const wh = wheel(); wh.scale.setScalar(.36); g.add(wh);
  g.add(L([[[0, .32, 0], [0, .44, 0]]], SOFT));
  add(root, put(g, [sx * LX, .22, sz * LZ]), 2.6, 'frame');
});

/* handle + UWB / RSSI receiver */
const HY = 2.72, HZ = -2.5, HX = 1.2;
add(root, put(L([[Tp(-1, -1), [-HX, HY, HZ]], [Tp(1, -1), [HX, HY, HZ]], [[-HX, HY, HZ], [HX, HY, HZ]], [[-HX, HY, HZ], [-HX, HY - .95, HZ + .05]], [[HX, HY, HZ], [HX, HY - .95, HZ + .05]]], MAIN), [0, 0, 0]), 3.2, 'uwb');
add(root, put(mesh(new THREE.CylinderGeometry(.07, .07, 1.8, 16), { thr: 20 }), [0, HY, HZ], [0, 0, Math.PI / 2]), 3, 'uwb');
const uwb = new THREE.Group();
uwb.add(mesh(box(.78, .24, .46), { thr: 20 }));
uwb.add(put(mesh(box(.4, .02, .24), { mat: SOFT, thr: 20 }), [.1, .13, 0]));
uwb.add(L([[[-.22, .12, -.1], [-.26, .62, -.14]], [[.22, .12, -.1], [.26, .62, -.14]]], MAIN));
add(root, put(uwb, [0, HY + .17, HZ]), 3.4, 'uwb');
const RX = [0, HY + .55, HZ];

/* servo-swept USS + IR combo pod: one servo turns a bracket carrying three combos.
   USS = white round transducer pair, IR = lime rectangular module with emitter + receiver windows */
function pod(w){
  const p = new THREE.Group();
  const sweep = new THREE.Group(); p.add(sweep); p.userData.sweep = sweep;
  sweep.add(mesh(box(w, .2, .1), { thr: 20 }));
  [-1, 0, 1].forEach(i => {
    const x = i * w * .33;
    [-1, 1].forEach(s => {
      sweep.add(put(mesh(new THREE.CylinderGeometry(.088, .088, .1, 22), { thr: 1 }), [x + s * .105, -.005, .09], [Math.PI / 2, 0, 0]));
      sweep.add(put(mesh(new THREE.CylinderGeometry(.052, .052, .11, 16), { thr: 20, mat: SOFT }), [x + s * .105, -.005, .095], [Math.PI / 2, 0, 0]));
    });
    sweep.add(put(mesh(box(.15, .085, .075), { thr: 20, mat: IRM }), [x, .165, .055]));
    [-1, 1].forEach(s => sweep.add(put(mesh(box(.036, .04, .02), { thr: 20, mat: IRM, fill: false }), [x + s * .036, .165, .1])));
  });
  const sv = new THREE.Group();
  sv.add(mesh(box(.36, .2, .22), { thr: 20, mat: SOFT }));
  sv.add(put(mesh(new THREE.CylinderGeometry(.055, .055, .07, 14), { thr: 20, mat: SOFT }), [0, .135, 0]));
  sv.add(L([[[-.2, -.02, -.12], [-.26, -.02, -.12]], [[.2, -.02, -.12], [.26, -.02, -.12]]], SOFT));
  sv.position.set(0, -.2, -.04); p.add(sv);
  return p;
}
const frac = y => (y - Y0) / (Y1 - Y0), fz = y => BD + (TD - BD) * frac(y), fx = y => BW + (TW - BW) * frac(y);
const podList = [
  [pod(1.25), [0, 1.78, fz(1.78) + .09], null, 0],
  [pod(1.0), [0, 1.34, fz(1.34) + .09], null, 2.1],
  [pod(1.25), [fx(1.78) + .09, 1.78, 0], [0, Math.PI / 2, 0], 1.7],
  [pod(1.25), [-fx(1.78) - .09, 1.78, 0], [0, -Math.PI / 2, 0], 3.4],
].map(([p, pos, rot, ph]) => { p.userData.phase = ph; add(root, put(p, pos, rot), 3.6, 'pods'); return p; });

const wires = new THREE.Group(); root.add(wires); wires.userData = { tag: 'pods' }; tagged.push(wires);
[
  [[0, HY + .1, HZ], [0, 2.3, -1.8], [.1, 1.95, .4], [0, 1.78, fz(1.78) + .05]],
  [[.1, 1.78, fz(1.78) - .1], [.1, 1.5, 1.8], [0, 1.34, fz(1.34) + .05]],
  [[.3, HY + .1, HZ], [1.0, 2.3, -1.2], [fx(1.78) + .05, 1.9, -.3], [fx(1.78) + .09, 1.78, 0]],
  [[-.3, HY + .1, HZ], [-1.0, 2.3, -1.2], [-fx(1.78) - .05, 1.9, -.3], [-fx(1.78) - .09, 1.78, 0]],
].forEach(p => wires.add(curve(p)));
wires.visible = false;

/* ---- scene extras that appear in their chapter ---- */
const extras = {};
function extra(name, gs){ gs.forEach(g => { g.visible = false; if (!g.parent) root.add(g); }); extras[name] = { gs, k: 0 }; }

/* tracking: shopper walking ahead, signal rings from the receiver, dashed link */
const shopper = new THREE.Group(); shopper.position.set(0, 0, 6.4);
[-1, 1].forEach(s => shopper.add(put(mesh(new THREE.CapsuleGeometry(.27, 1.5, 6, 14), { thr: 20 }), [s * .32, 1.15, 0])));
shopper.add(put(mesh(new THREE.CapsuleGeometry(.52, 1.3, 6, 16), { thr: 20 }), [0, 3.1, 0]));
shopper.add(put(mesh(new THREE.SphereGeometry(.42, 18, 14), { thr: 15 }), [0, 4.55, 0]));
[-1, 1].forEach(s => shopper.add(put(mesh(new THREE.CapsuleGeometry(.16, 1.2, 5, 10), { thr: 20 }), [s * .78, 2.9, 0], [0, 0, s * .12])));
const PH = [.78, 2.35, .05];
shopper.add(put(mesh(box(.22, .4, .05), { thr: 20, mat: IRM }), PH));
const LINK = new LineMaterial({ color: 0x8dff4a, linewidth: 1.6, transparent: true, opacity: .9 }); LINK.dashed = true; LINK.dashSize = .24; LINK.gapSize = .18; lineMats.push(LINK);
const link = L([[RX, [PH[0], PH[1], PH[2] + 6.4]]], LINK); link.computeLineDistances();
const packet = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0x8dff4a }));
const ringMats = [0, 1, 2].map(() => mkLine(0x8dff4a, 1.2, .5));
const ringGeo = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(new THREE.SphereGeometry(1, 18, 12), 1));
const rings = ringMats.map(m => { const r = new LineSegments2(ringGeo, m); r.position.set(...RX); return r; });
shopper.userData.static = true;
extra('shopper', [shopper]); extra('link', [link, packet]); extra('rings', rings);

/* obstacles: range fans on the pods, an obstacle ahead, a detour line */
function fan(){
  const g = new THREE.Group(), usp = [], irp = [];
  [-.42, 0, .42].forEach(a => usp.push([[0, 0, 0], [Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4]]));
  [2.1, 3.4].forEach(r => { for (let i = 0; i < 24; i++){ const a0 = -.42 + i * .84 / 24, a1 = -.42 + (i + 1) * .84 / 24; usp.push([[Math.sin(a0) * r, 0, Math.cos(a0) * r], [Math.sin(a1) * r, 0, Math.cos(a1) * r]]); } });
  [-.07, .07].forEach(a => irp.push([[0, .22, 0], [Math.sin(a) * 2.5, .22, Math.cos(a) * 2.5]]));
  g.add(L(usp, WIRE)); g.add(L(irp, IRM)); return g;
}
const fans = [podList[0], podList[2], podList[3]].map(p => { const f = fan(); p.add(f); return f; });
const crate = new THREE.Group();
crate.add(put(mesh(box(2.0, 2.2, 1.0), { thr: 20 }), [0, 1.1, 5.2]));
crate.add(L([[[-.9, 1.1, 4.68], [.9, 1.1, 4.68]]], SOFT));
crate.add(curve([[0, .06, 2.7], [.5, .06, 3.6], [2.0, .06, 4.5], [2.6, .06, 6.6]], IRM, 36));
extra('fans', fans); extra('crate', [crate]);

/* vision: two items in the basket, detection boxes and labels (labels are the two real detections from the demo) */
const items = new THREE.Group();
items.add(put(mesh(box(.7, .95, .14), { thr: 20 }), [-.5, 1.58, .2], [0, .25, .12]));
const bottle = new THREE.Group();
bottle.add(put(mesh(new THREE.CylinderGeometry(.18, .18, .9, 18), { thr: 20 }), [0, 0, 0]));
bottle.add(put(mesh(new THREE.CylinderGeometry(.085, .12, .26, 14), { thr: 20 }), [0, .57, 0]));
bottle.add(put(mesh(new THREE.CylinderGeometry(.09, .09, .06, 14), { thr: 20, mat: SOFT }), [0, .73, 0]));
items.add(put(bottle, [.45, 1.55, -.3]));
items.add(put(mesh(box(.92, 1.18, .42), { thr: 20, mat: IRM, fill: false }), [-.5, 1.62, .2], [0, .25, .12]));
items.add(put(mesh(box(.52, 1.48, .52), { thr: 20, mat: IRM, fill: false }), [.45, 1.76, -.3]));
extra('items', [items]);
const tags = [['oats 0.99', [-.5, 2.28, .2]], ['bottle 1.00', [.45, 2.62, -.3]]].map(([txt, pos]) => { const el = document.createElement('div'); el.className = 'tag3d mono'; el.textContent = txt; stage.appendChild(el); return { el, pos: new THREE.Vector3(...pos) }; });

/* chapters: camera keyframes + which tags stay lit + which extras show */
const K = [
  { yaw: .62, pitch: .36, dm: 1.0, t: [0, 1.5, -.25] },
  { yaw: .98, pitch: .30, dm: 1.12, t: [0, 1.5, -.25] },
  { yaw: .42, pitch: .16, dm: .50, t: [.1, 1.55, 1.5] },
  { yaw: 2.55, pitch: .2, dm: 1.5, t: [0, 2.4, 2.4] },
  { yaw: 1.35, pitch: .34, dm: 1.42, t: [0, 1.2, 3.2] },
  { yaw: .30, pitch: 1.0, dm: .68, t: [0, 1.4, 0] },
  { yaw: 1.05, pitch: .32, dm: 1.12, t: [0, 1.5, -.25] },
];
const FOCUS = [
  { tags: null, ex: [] }, { tags: null, ex: [] },
  { tags: ['pods', 'uwb'], ex: [] },
  { tags: ['uwb'], ex: ['shopper', 'link', 'rings'] },
  { tags: ['pods'], ex: ['fans', 'crate'] },
  { tags: ['basket'], ex: ['items'] },
  { tags: null, ex: [] },
];
let focusIdx = -1;
function applyFocus(i){
  focusIdx = i; const set = FOCUS[i].tags;
  tagged.forEach(o => { const dim = !!set && !set.includes(o.userData.tag); o.traverse(n => { if (n.isLineSegments2){ n.userData.nm = n.userData.nm || n.material; n.material = dim ? dimOf(n.userData.nm) : n.userData.nm; } }); });
}

/* sizing */
function size(){
  W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false);
  camera.aspect = W / H; lineMats.forEach(m => m.resolution.set(W, H));
  const a = W / H; land = a > 1.15; dist = Math.max(11.8, 17.5 / a) * (a < 1 ? .84 : 1.0);
  const el = document.getElementById('hudRes'); if (el) el.textContent = W + '×' + H;
}
new ResizeObserver(size).observe(stage); size();

let mx = 0, my = 0, tmx = 0, tmy = 0;
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; });
let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(hero);

/* scroll -> chapter position (eased with a dwell at each chapter) */
const N = K.length - 1;
const storySpan = () => Math.max(hero.offsetHeight - stage.clientHeight, 1);
const storyP = () => clamp(-hero.getBoundingClientRect().top / storySpan());
function chapterOf(p){ const c = p * N, i = Math.floor(c), f = c - i, s = clamp((f - .2) / .6), e = s * s * (3 - 2 * s); return Math.min(i + e, N); }
function jump(c){ scrollTo({ top: hero.getBoundingClientRect().top + scrollY + storySpan() * c / N, behavior: reduce ? 'auto' : 'smooth' }); }
const pill = [...document.querySelectorAll('.pill a')];
pill.forEach(a => { if (a.dataset.c != null) a.addEventListener('click', e => { e.preventDefault(); jump(+a.dataset.c); }); });
document.getElementById('cta')?.addEventListener('click', e => { e.preventDefault(); jump(1); });
function navUpdate(){
  let key;
  if (hero.getBoundingClientRect().bottom < innerHeight * .5) key = 'numbers';
  else { const c = Math.round(storyP() * N); key = c <= 1 ? 'hero' : c === 2 ? 'hardware' : c <= 5 ? 'following' : 'numbers'; }
  pill.forEach(l => l.classList.toggle('on', l.dataset.s === key));
}
addEventListener('scroll', navUpdate, { passive: true }); navUpdate();

/* chapter snap points, and always begin at the top so the story is never skipped */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash || location.hash === '#hero') scrollTo(0, 0);
document.documentElement.style.scrollSnapType = 'y proximity';
const snaps = Array.from({ length: N + 1 }, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;width:1px;height:1px;scroll-snap-align:start;pointer-events:none;'; hero.appendChild(d); return d; });
function placeSnaps(){ const s = storySpan(); snaps.forEach((d, i) => { d.style.top = (s * i / N) + 'px'; }); }
new ResizeObserver(placeSnaps).observe(hero); placeSnaps();

/* per-frame */
const reveals = [...stage.querySelectorAll('[data-c]')].map(el => ({ el, cs: el.dataset.c.split(' ').map(Number), pan: el.classList.contains('pan'), counters: [...el.querySelectorAll('[data-n]')], done: false }));
reveals.forEach(r => { if (!reduce) r.counters.forEach(c => { c.textContent = '0'; }); });
function countUp(el){ const end = +el.dataset.n, t1 = performance.now(); (function tick(now){ const k = Math.min((now - t1) / 1300, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t1); }
const titleEl = stage.querySelector('.hero-title'), chEl = document.getElementById('hudCh');
const fpsEl = document.getElementById('hudFps'), tcEl = document.getElementById('hudTc');
const ease = t => 1 - Math.pow(1 - t, 3);
const t0 = performance.now(); let last = t0, fps = 60, tcSec = -1, csS = chapterOf(storyP());
const tmp = new THREE.Vector3(), cpos = new THREE.Vector3(), ctgt = new THREE.Vector3();
function frame(now){
  requestAnimationFrame(frame);
  if (!visible) { last = now; return; }
  const dt = Math.min(now - last, 100); last = now; fps += (1000 / Math.max(dt, 1) - fps) * .06;
  const t = (now - t0) / 1000;
  csS += (chapterOf(storyP()) - csS) * (reduce ? 1 : .12);
  const fi = clamp(Math.round(csS), 0, N); if (fi !== focusIdx) applyFocus(fi);

  /* assemble on load */
  parts.forEach(p => { const k = reduce ? 1 : ease(clamp((t - .15 - p.userData.d) / 1.9)); p.position.lerpVectors(p.userData.from, p.userData.target, k); });
  wires.visible = reduce || t > 2.2;

  /* pods sweep (gently always, wide while the obstacle chapter is up) */
  const amp = .22 + .42 * clamp(1 - Math.abs(csS - 4) * 1.5);
  podList.forEach(p => { const a = reduce ? 0 : Math.sin(t * 1.1 + p.userData.phase) * amp; p.userData.sweep.rotation.y = a; });
  fans.forEach((f, i) => { f.rotation.y = reduce ? 0 : Math.sin(t * 1.1 + podList[[0, 2, 3][i]].userData.phase) * amp; });

  /* extras fade/scale in */
  const want = new Set(FOCUS[fi].ex);
  Object.entries(extras).forEach(([name, e]) => { e.k += ((want.has(name) ? 1 : 0) - e.k) * .12; const on = e.k > .02; e.gs.forEach(g => { g.visible = on; g.scale.setScalar(.55 + .45 * e.k); }); });
  rings.forEach((r, i) => { const k = (t * .45 + i / 3) % 1; r.scale.setScalar(.25 + k * 2.1); ringMats[i].opacity = (1 - k) * .55; });
  packet.position.lerpVectors(new THREE.Vector3(...RX), new THREE.Vector3(PH[0], PH[1], PH[2] + 6.4), (t * .35) % 1);

  /* camera */
  mx += (tmx - mx) * .04; my += (tmy - my) * .04;
  const i = Math.min(Math.floor(csS), N - 1), f = csS - i, a = K[i], b = K[i + 1], m = (x, y) => x + (y - x) * f;
  const sway = reduce ? 0 : Math.sin(t * .22) * .5 * clamp(1 - csS);
  const yaw = m(a.yaw, b.yaw) + sway + mx * .3, pitch = m(a.pitch, b.pitch) - my * .1, d = dist * m(a.dm, b.dm);
  ctgt.set(m(a.t[0], b.t[0]), m(a.t[1], b.t[1]), m(a.t[2], b.t[2]));
  cpos.set(ctgt.x + Math.sin(yaw) * Math.cos(pitch) * d, ctgt.y + Math.sin(pitch) * d, ctgt.z + Math.cos(yaw) * Math.cos(pitch) * d);
  camera.position.copy(cpos); camera.lookAt(ctgt);
  const sh = clamp(csS);                                   // slide the cart clear of the text once the chapters start
  camera.setViewOffset(W, H, land ? -W * .23 * sh : 0, land ? 0 : H * .15 * sh, W, H);
  renderer.render(scene, camera);

  /* html overlays */
  if (titleEl){ titleEl.style.opacity = clamp(1 - csS * 2.4); titleEl.style.transform = 'translateY(' + (-csS * 26) + 'px)'; }
  reveals.forEach(r => { const o = Math.max(...r.cs.map(c => clamp(1 - Math.abs(csS - c) * 2.4))); r.el.style.opacity = o; r.el.style.visibility = o < .02 ? 'hidden' : 'visible'; r.el.style.pointerEvents = o > .5 ? 'auto' : 'none'; if (!r.done && r.counters.length && o > .55){ r.done = true; if (!reduce) r.counters.forEach(countUp); } if (r.pan) r.el.style.transform = 'translateY(' + ((csS - r.cs[0]) * -28) + 'px)'; });
  tags.forEach(g => { const e = extras.items, o = clamp((e.k - .6) / .4); tmp.copy(g.pos); tmp.applyMatrix4(root.matrixWorld).project(camera); const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H; g.el.style.left = x + 'px'; g.el.style.top = y + 'px'; g.el.style.opacity = tmp.z > 1 ? 0 : o; });

  /* HUD */
  if (fpsEl) fpsEl.textContent = Math.round(fps) + 'fps';
  if (chEl) chEl.textContent = 'CH 0' + fi + '/06';
  const s = Math.floor(t); if (tcEl && s !== tcSec){ tcSec = s; const p2 = n => String(n).padStart(2, '0'); tcEl.textContent = '00:' + p2(Math.floor(s / 60) % 60) + ':' + p2(s % 60); }
}
requestAnimationFrame(frame);
