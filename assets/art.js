/* Hand-drawn project illustrations as SVG: shaded, with highlights and soft shadows.
   Art.svg(project) -> SVG string (viewBox 0 0 500 500). Artwork stays above y≈430 so the title fits underneath. */
(function(){
  let uid = 0;
  const WHITE = '#fff';

  /* shared helpers (all take the unique id prefix `u` so gradients never collide) */
  const defs = (u, c1, c2) => `<defs>
    <radialGradient id="${u}bg" cx="30%" cy="22%" r="95%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
    <linearGradient id="${u}fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${u}steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7d8792"/></linearGradient>
    <linearGradient id="${u}dark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a525c"/><stop offset="1" stop-color="#1a1e24"/></linearGradient>
    <linearGradient id="${u}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff4ff" stop-opacity=".95"/><stop offset="1" stop-color="#5a8fb0" stop-opacity=".85"/></linearGradient>
    <linearGradient id="${u}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".55" stop-color="#e0a82e"/><stop offset="1" stop-color="#9a6a10"/></linearGradient>
    <linearGradient id="${u}pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f9d62"/><stop offset="1" stop-color="#0b5a36"/></linearGradient>
    <filter id="${u}sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".38"/></filter>
    <filter id="${u}blur"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${u}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;
  const floor = (y = 418, w = 320) => `<ellipse cx="250" cy="${y}" rx="${w / 2}" ry="${w / 12}" fill="#000" opacity=".28" filter="url(#BLUR)"/>`;
  const wheel = (u, cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${u}dark)"/><circle cx="${cx}" cy="${cy}" r="${r * .62}" fill="#12151a"/><circle cx="${cx}" cy="${cy}" r="${r * .46}" fill="url(#${u}steel)"/><circle cx="${cx}" cy="${cy}" r="${r * .14}" fill="#2a3038"/><path d="M${cx - r * .8} ${cy - r * .35}A${r} ${r} 0 0 1 ${cx + r * .1} ${cy - r * .96}" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>`;
  const person = (x, y, s, col = '#f4efe6') => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-92" r="15" fill="${col}"/><path d="M-22 -70Q0 -80 22 -70L26 -10-26 -10Z" fill="${col}"/><rect x="-22" y="-12" width="18" height="70" rx="8" fill="${col}"/><rect x="4" y="-12" width="18" height="70" rx="8" fill="${col}"/></g>`;
  const arcs = (x, y, r0, n, c, a0 = -38, a1 = 38, o = .8) => Array.from({ length: n }, (_, i) => {
    const r = r0 + i * 22, p = a => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];
    const [ax, ay] = p(a0), [bx, by] = p(a1);
    return `<path d="M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none" opacity="${o - i * .18}"/>`;
  }).join('');
  const tag = (x, y, w, text, col) => `<g><rect x="${x}" y="${y - 16}" width="${w}" height="18" rx="3" fill="${col}"/><text x="${x + 6}" y="${y - 3}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700" fill="#06140d">${text}</text></g>`;

  const ART = {
    /* shopping cart with a wire basket, trailing a shopper, UWB rings */
    shopshadow: u => `
      ${floor(414, 360)}
      <g filter="url(#${u}sh)">
        <path d="M118 190H330L312 316H138Z" fill="url(#${u}steel)" stroke="#6a737e" stroke-width="3" stroke-linejoin="round"/>
        <path d="M118 190H330L322 236H125Z" fill="#fff" opacity=".25"/>
        ${[160, 200, 240, 280].map(x => `<path d="M${x} 192L${x - 6 + (x < 220 ? 6 : 0)} 314" stroke="#7d8792" stroke-width="3"/>`).join('')}
        ${[225, 262, 296].map(y => `<path d="M${124 + (y - 190) * .1} ${y}H${326 - (y - 190) * .15}" stroke="#7d8792" stroke-width="3"/>`).join('')}
        <path d="M118 190L92 148H66" stroke="#2a3038" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <rect x="136" y="316" width="176" height="20" rx="6" fill="url(#${u}dark)"/>
        <rect x="182" y="296" width="62" height="20" rx="4" fill="#0b5a36"/><circle cx="196" cy="306" r="4" fill="#5bffb0"/><rect x="208" y="302" width="26" height="8" rx="2" fill="#5bffb0" opacity=".7"/>
      </g>
      ${wheel(u, 168, 366, 26)}${wheel(u, 290, 366, 26)}
      <circle cx="338" cy="176" r="9" fill="#ffb347" filter="url(#${u}glow)"/>
      ${arcs(338, 176, 22, 3, '#ffd9b0')}
      ${person(410, 410, 1.1, '#f6efe4')}
      <path d="M392 306q8-30 30-26" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>`,

    /* robot arm over a 3x3 board in perspective */
    'act-tac-toe': u => {
      const P = (c, r) => [120 + c * 86 + r * 30 - r * r * 4, 320 + r * 38 - c * 0];
      const grid = [], mark = [];
      const quadPt = (c, r) => { const t = r / 3, w = 270 + t * 60, x0 = 250 - w / 2; return [x0 + c / 3 * w, 292 + r * 40]; };
      for (let i = 0; i <= 3; i++) { const [a, b] = [quadPt(i, 0), quadPt(i, 3)]; grid.push(`<path d="M${a}L${b}" stroke="#bfc8ff" stroke-width="3"/>`); const [c, d] = [quadPt(0, i), quadPt(3, i)]; grid.push(`<path d="M${c}L${d}" stroke="#bfc8ff" stroke-width="3"/>`); }
      const cell = (c, r) => { const q = [quadPt(c, r), quadPt(c + 1, r), quadPt(c + 1, r + 1), quadPt(c, r + 1)]; return [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, (q[1][0] - q[0][0]) / 2.6]; };
      const X = (c, r) => { const [x, y, s] = cell(c, r); return `<g stroke="#ffd36a" stroke-width="9" stroke-linecap="round"><path d="M${x - s} ${y - s * .5}L${x + s} ${y + s * .5}M${x + s} ${y - s * .5}L${x - s} ${y + s * .5}"/></g>`; };
      const O = (c, r) => { const [x, y, s] = cell(c, r); return `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * .55}" fill="none" stroke="#fff" stroke-width="9"/>`; };
      return `
      <path d="M${quadPt(0, 0)}L${quadPt(3, 0)}L${quadPt(3, 3)}L${quadPt(0, 3)}Z" fill="#0d1370" opacity=".75"/>
      <path d="M${quadPt(0, 0)}L${quadPt(3, 0)}L${quadPt(3, 3)}L${quadPt(0, 3)}Z" fill="none" stroke="#8f9cff" stroke-width="4" stroke-linejoin="round"/>
      ${grid.join('')}${X(0, 0)}${O(1, 0)}${O(0, 1)}${X(1, 1)}${X(2, 2)}${O(2, 0)}
      <g filter="url(#${u}sh)">
        <ellipse cx="136" cy="384" rx="52" ry="14" fill="url(#${u}dark)"/>
        <rect x="104" y="340" width="64" height="44" rx="10" fill="url(#${u}steel)"/>
        <path d="M136 340L192 232" stroke="url(#${u}steel)" stroke-width="30" stroke-linecap="round"/>
        <path d="M192 232L288 206" stroke="url(#${u}steel)" stroke-width="24" stroke-linecap="round"/>
        <path d="M288 206L338 264" stroke="url(#${u}steel)" stroke-width="18" stroke-linecap="round"/>
        <path d="M338 264l-8 22M338 264l14 18" stroke="#2a3038" stroke-width="7" stroke-linecap="round"/>
        <circle cx="136" cy="340" r="15" fill="#2a3038"/><circle cx="192" cy="232" r="14" fill="#ffb21f"/><circle cx="288" cy="206" r="12" fill="#2a3038"/><circle cx="338" cy="264" r="9" fill="#ffb21f"/>
      </g>
      <path d="M130 330L186 222" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`;
    },

    /* wheeled robot with flywheel launcher and a beacon */
    gyro: u => `
      ${floor(408, 330)}
      <g filter="url(#${u}sh)">
        <path d="M110 340L128 296H372L392 340Z" fill="url(#${u}dark)"/>
        <rect x="104" y="334" width="292" height="30" rx="10" fill="#23272e"/>
        <rect x="104" y="334" width="292" height="8" rx="4" fill="#fff" opacity=".12"/>
        <rect x="190" y="270" width="130" height="28" rx="6" fill="url(#${u}steel)"/>
        <rect x="222" y="210" width="70" height="62" rx="10" fill="#1b1e24"/>
        <circle cx="246" cy="236" r="26" fill="url(#${u}gold)" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="246" cy="236" r="8" fill="#3a2706"/>
        <circle cx="290" cy="236" r="26" fill="url(#${u}gold)" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="290" cy="236" r="8" fill="#3a2706"/>
        <path d="M232 220q14 -10 28 0M276 220q14 -10 28 0" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none"/>
        <rect x="320" y="170" width="10" height="130" rx="4" fill="#23272e"/><circle cx="325" cy="160" r="14" fill="#ff5a2e" filter="url(#${u}glow)"/>
      </g>
      ${[140, 360].map(x => `<rect x="${x - 34}" y="352" width="68" height="44" rx="16" fill="url(#${u}dark)"/><path d="M${x - 24} 358l12 32M${x - 8} 358l12 32M${x + 8} 358l12 32M${x + 22} 358l8 32" stroke="#ffb21f" stroke-width="5" stroke-linecap="round" opacity=".9"/>`).join('')}
      ${arcs(325, 160, 26, 3, '#ffd37a', 140, 220)}${arcs(325, 160, 26, 3, '#ffd37a', -40, 40, .55)}
      <path d="M232 160l-90 -22" stroke="#fff" stroke-opacity=".0"/>`,

    /* path-planning grid with obstacles, a glowing path, and stacked layers */
    qubo: u => {
      const cells = [], o = [[2, 1], [2, 2], [4, 3], [5, 3], [1, 4], [3, 5], [5, 1]];
      const iso = (c, r, z = 0) => [250 + (c - r) * 38, 150 + (c + r) * 22 - z];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const [x, y] = iso(c, r), blocked = o.some(([a, b]) => a === c && b === r), h = blocked ? 24 : 0;
        const top = `M${x} ${y - h}l38 22l-38 22l-38 -22Z`;
        if (blocked) cells.push(`<path d="M${x - 38} ${y - h + 22}v${h}l38 22v-${h}Z" fill="#3b1a8f"/><path d="M${x + 38} ${y - h + 22}v${h}l-38 22v-${h}Z" fill="#2a1070"/>`);
        cells.push(`<path d="${top}" fill="${blocked ? '#9b72ff' : (c + r) % 2 ? '#5a2ad0' : '#6a3cea'}" stroke="#b79cff" stroke-opacity=".35" stroke-width="1.5"/>`);
      }
      const path = [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 4], [4, 4], [4, 5], [5, 5]].map(([c, r]) => iso(c, r)).map(([x, y]) => [x, y + 22]);
      return `
      <g filter="url(#${u}sh)">${cells.join('')}</g>
      <path d="M${path.map(p => p.join(' ')).join('L')}" stroke="#ffd36a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#${u}glow)"/>
      <circle cx="${path[0][0]}" cy="${path[0][1]}" r="10" fill="#5bffb0" filter="url(#${u}glow)"/><circle cx="${path.at(-1)[0]}" cy="${path.at(-1)[1]}" r="11" fill="#ff5a8a" filter="url(#${u}glow)"/>
      <path d="M96 392h308" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-dasharray="3 8"/>
      <text x="96" y="410" font-family="JetBrains Mono,monospace" font-size="13" fill="#d8c8ff">min  E = Σ cost(x) + λ·conflicts</text>`;
    },

    /* a road scene: clear on the left, stormed on the right, with a car */
    dreamloop: u => `
      <clipPath id="${u}cl"><rect x="56" y="70" width="388" height="340" rx="22"/></clipPath>
      <g clip-path="url(#${u}cl)" filter="url(#${u}sh)">
        <rect x="56" y="70" width="388" height="340" fill="#7fd0ee"/>
        <circle cx="130" cy="130" r="28" fill="#fff6c8"/>
        <rect x="250" y="70" width="194" height="340" fill="#25323e"/>
        <ellipse cx="320" cy="116" rx="70" ry="30" fill="#4a5866"/><ellipse cx="400" cy="130" rx="60" ry="26" fill="#3a4753"/><ellipse cx="270" cy="140" rx="50" ry="22" fill="#566574"/>
        <path d="M56 280L190 230H310L444 280V410H56Z" fill="#2d3238"/>
        <path d="M250 232L180 410M250 232L320 410" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-dasharray="14 18"/>
        <path d="M56 280L190 230H250V410H56Z" fill="#7b8794" opacity=".0"/>
        ${Array.from({ length: 34 }, (_, i) => { const x = 262 + (i * 37) % 180, y = 84 + (i * 53) % 300; return `<path d="M${x} ${y}l-9 24" stroke="#bfe6ff" stroke-width="2.2" opacity=".75"/>`; }).join('')}
        <path d="M250 70V410" stroke="#fff" stroke-width="3" stroke-dasharray="6 7"/>
        <g transform="translate(250 330)">
          <path d="M-62 0h124l8 26h-140Z" fill="#e23a3a"/><path d="M-44 -28h88l18 28h-124Z" fill="#c92c2c"/>
          <path d="M-36 -22h72l11 20h-94Z" fill="url(#${u}glass)"/>
          <circle cx="-46" cy="26" r="14" fill="#14171c"/><circle cx="46" cy="26" r="14" fill="#14171c"/>
          <rect x="-56" y="8" width="16" height="7" rx="3" fill="#ffe27a"/><rect x="40" y="8" width="16" height="7" rx="3" fill="#ffe27a"/>
        </g>
      </g>
      <rect x="56" y="70" width="388" height="340" rx="22" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>
      <rect x="64" y="78" width="54" height="22" rx="6" fill="#000" opacity=".5"/><text x="73" y="93" font-family="JetBrains Mono,monospace" font-size="12" fill="#fff">clear</text>
      <rect x="378" y="78" width="58" height="22" rx="6" fill="#000" opacity=".5"/><text x="386" y="93" font-family="JetBrains Mono,monospace" font-size="12" fill="#fff">storm</text>`,

    /* car and pedestrian with detection boxes, Raspberry Pi in the corner */
    'backseat-driver': u => `
      <rect x="40" y="76" width="420" height="300" rx="18" fill="#143828"/>
      <rect x="40" y="76" width="420" height="140" rx="18" fill="#6cc2a0" opacity=".6"/>
      <path d="M40 270h420v86a18 18 0 0 1 -18 18H58a18 18 0 0 1 -18 -18Z" fill="#26302d"/>
      <path d="M40 270L460 270" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
      <g filter="url(#${u}sh)">
        <path d="M120 292l16 -34h128l24 34h38v34H108v-34Z" fill="#e8ecef"/><path d="M146 262h96l18 28h-132Z" fill="url(#${u}glass)"/>
        <circle cx="156" cy="328" r="19" fill="#14171c"/><circle cx="156" cy="328" r="8" fill="#b9c0c8"/><circle cx="296" cy="328" r="19" fill="#14171c"/><circle cx="296" cy="328" r="8" fill="#b9c0c8"/>
      </g>
      ${person(386, 346, .62)}
      <g fill="none" stroke="#5bffb0" stroke-width="3.5"><rect x="98" y="244" width="238" height="102" rx="3"/><rect x="354" y="228" width="64" height="124" rx="3" stroke="#ffd36a"/></g>
      ${tag(98, 244, 78, 'car 0.94', '#5bffb0')}${tag(354, 228, 82, 'person 0.88', '#ffd36a')}
      <g filter="url(#${u}sh)" transform="rotate(-6 390 120)">
        <rect x="328" y="90" width="126" height="86" rx="8" fill="url(#${u}pcb)"/>
        <rect x="360" y="108" width="40" height="40" rx="4" fill="#cfd5db"/><rect x="336" y="130" width="14" height="30" rx="2" fill="#9aa3ad"/><rect x="420" y="100" width="26" height="26" rx="3" fill="#9aa3ad"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${344 + i * 7}" cy="97" r="2" fill="#f4d57a"/>`).join('')}
        <text x="356" y="168" font-family="JetBrains Mono,monospace" font-size="10" fill="#d6ffe9">Pi 4B</text>
      </g>`,

    /* car side view with part segmentation */
    'car-perception': u => `
      ${floor(408, 380)}
      <g filter="url(#${u}sh)">
        <path d="M70 322l22 -62q8 -22 38 -26l60 -4q30 -48 80 -50h40q50 0 80 52l30 6q40 10 40 46v38H70Z" fill="#e9ecef"/>
        <path d="M176 232q26 -36 66 -40h44q40 2 66 44Z" fill="url(#${u}glass)"/>
        <path d="M248 192v44" stroke="#8a929c" stroke-width="3"/>
      </g>
      <g opacity=".62">
        <path d="M70 322l22 -62q8 -22 38 -26l46 -4v92Z" fill="#ffb21f"/>
        <path d="M176 232q26 -36 66 -40h44q40 2 66 44Z" fill="#2ea8ff"/>
        <path d="M250 236H376q40 10 40 46v40H250Z" fill="#ff5a8a"/>
        <path d="M176 236H250V322H176Z" fill="#5bffb0"/>
      </g>
      <path d="M296 270l18 8m-6 -22l12 14" stroke="#1a0402" stroke-width="3" stroke-linecap="round"/><path d="M300 262l30 20l-12 10" stroke="#ff2a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${wheel(u, 144, 330, 40)}${wheel(u, 350, 330, 40)}
      ${tag(86, 218, 66, 'bumper', '#ffb21f')}${tag(262, 176, 62, 'glass', '#2ea8ff')}${tag(330, 258, 74, 'dent 0.91', '#ff9a9a')}
      <rect x="60" y="388" width="140" height="8" rx="4" fill="#fff" opacity=".4"/><rect x="60" y="388" width="104" height="8" rx="4" fill="#fff"/>
      <text x="212" y="397" font-family="JetBrains Mono,monospace" font-size="12" fill="#fff">make · parts · damage</text>`,

    /* one image, three outputs: segmentation, depth, normals */
    'multi-task-perception': u => {
      const scene = (x, mode) => {
        const sky = mode === 0 ? '#5aa9e6' : mode === 1 ? '#f4f0d0' : '#8a9dff';
        const road = mode === 0 ? '#59606a' : mode === 1 ? '#5a2d82' : '#9ad1ff';
        const bld1 = mode === 0 ? '#c97b5a' : mode === 1 ? '#c2410c' : '#ff9ad8';
        const bld2 = mode === 0 ? '#9ab' : mode === 1 ? '#f59e0b' : '#9affc7';
        const car = mode === 0 ? '#2ea8ff' : mode === 1 ? '#fde047' : '#ffd16a';
        return `<g transform="translate(${x} 0)">
          <rect width="124" height="236" y="110" fill="${sky}"/>
          <rect y="110" x="0" width="46" height="120" fill="${bld1}"/><rect y="150" x="78" width="46" height="80" fill="${bld2}"/>
          <path d="M0 230L48 176H76L124 230V346H0Z" fill="${road}"/>
          <rect x="34" y="258" width="56" height="26" rx="6" fill="${car}"/><rect x="42" y="244" width="40" height="18" rx="5" fill="${car}" opacity=".85"/>
        </g>`;
      };
      return `
      <g filter="url(#${u}sh)">
        <clipPath id="${u}mt"><rect x="40" y="110" width="124" height="236" rx="10"/></clipPath>
        <clipPath id="${u}mt2"><rect x="188" y="110" width="124" height="236" rx="10"/></clipPath>
        <clipPath id="${u}mt3"><rect x="336" y="110" width="124" height="236" rx="10"/></clipPath>
        <g clip-path="url(#${u}mt)">${scene(40, 0)}</g><g clip-path="url(#${u}mt2)">${scene(188, 1)}</g><g clip-path="url(#${u}mt3)">${scene(336, 2)}</g>
      </g>
      <g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"><rect x="40" y="110" width="124" height="236" rx="10"/><rect x="188" y="110" width="124" height="236" rx="10"/><rect x="336" y="110" width="124" height="236" rx="10"/></g>
      <g font-family="JetBrains Mono,monospace" font-size="13" fill="#fff" text-anchor="middle"><text x="102" y="372">segment</text><text x="250" y="372">depth</text><text x="398" y="372">normals</text></g>
      <path d="M166 228h20M312 228h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M180 222l8 6l-8 6M328 222l8 6l-8 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="196" y="58" width="108" height="36" rx="10" fill="#000" opacity=".4"/><text x="250" y="82" font-family="JetBrains Mono,monospace" font-size="14" fill="#fff" text-anchor="middle">1 image in</text>`;
    },

    /* phone showing a hand, with speech output */
    signbridge: u => `
      ${floor(414, 260)}
      <g filter="url(#${u}sh)">
        <rect x="150" y="64" width="190" height="348" rx="34" fill="#15161b"/>
        <rect x="160" y="76" width="170" height="324" rx="26" fill="#2a2d3a"/>
        <rect x="160" y="76" width="170" height="324" rx="26" fill="url(#${u}fade)" opacity=".0"/>
        <rect x="214" y="82" width="62" height="14" rx="7" fill="#15161b"/>
        <path d="M200 340q-6 -40 -2 -80l-12 -40q-3 -12 8 -14t14 10l8 28V150q0 -14 12 -14t12 14v66l2 -78q0 -14 12 -14t12 14l-2 80 4 -64q2 -12 13 -11t10 13l-6 90q-2 40 -14 70Z" fill="#ffd9c0" stroke="#e6a98a" stroke-width="3" stroke-linejoin="round"/>
        <g fill="none" stroke="#5bffb0" stroke-width="3"><circle cx="198" cy="206" r="4"/><circle cx="222" cy="140" r="4"/><circle cx="246" cy="132" r="4"/><circle cx="268" cy="140" r="4"/><circle cx="286" cy="176" r="4"/><path d="M198 206L222 140L246 132L268 140L286 176" stroke-opacity=".7"/></g>
        <rect x="178" y="360" width="134" height="26" rx="13" fill="#d9467a"/><text x="245" y="378" font-family="Space Grotesk,sans-serif" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">“Hello”</text>
      </g>
      <g>
        <rect x="352" y="150" width="104" height="54" rx="18" fill="#fff"/><path d="M366 204l-8 14l24 -14Z" fill="#fff"/>
        <text x="404" y="183" font-family="Space Grotesk,sans-serif" font-size="17" font-weight="700" fill="#43081f" text-anchor="middle">Hello!</text>
        ${arcs(352, 270, 18, 3, '#fff', -50, 50, .85)}
        <path d="M356 262v16M364 256v28M372 262v16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      </g>`,

    /* document stack, retrieval, and a chat bubble */
    jarvis: u => `
      <g filter="url(#${u}sh)">
        ${[0, 1, 2].map(i => `<rect x="${70 + i * 18}" y="${130 + i * 20}" width="160" height="200" rx="10" fill="#f6f4ff" opacity="${.7 + i * .15}"/>`).join('')}
        <rect x="106" y="170" width="160" height="200" rx="10" fill="#fff"/>
        ${[196, 214, 232, 262, 280].map((y, i) => `<rect x="124" y="${y}" width="${i === 3 ? 60 : 124}" height="8" rx="4" fill="${i === 2 || i === 3 ? '#8c7cff' : '#c9c6e6'}"/>`).join('')}
        <rect x="124" y="298" width="90" height="8" rx="4" fill="#c9c6e6"/>
      </g>
      <g stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none" stroke-dasharray="4 7"><path d="M266 258C300 258 300 200 336 200"/><path d="M266 280C310 280 300 310 336 310"/></g>
      <g filter="url(#${u}glow)"><circle cx="336" cy="200" r="11" fill="#ffd36a"/><circle cx="336" cy="310" r="9" fill="#8cf2ff"/></g>
      <g filter="url(#${u}sh)">
        <rect x="290" y="96" width="170" height="76" rx="20" fill="#fff"/><path d="M330 172l-8 22l30 -22Z" fill="#fff"/>
        <rect x="312" y="116" width="108" height="9" rx="4.5" fill="#cfcaff"/><rect x="312" y="134" width="80" height="9" rx="4.5" fill="#cfcaff"/>
        <rect x="300" y="236" width="160" height="116" rx="20" fill="#241b6e"/><path d="M420 352l8 22l-28 -22Z" fill="#241b6e"/>
        <rect x="322" y="258" width="116" height="9" rx="4.5" fill="#9b8fff"/><rect x="322" y="276" width="96" height="9" rx="4.5" fill="#9b8fff"/><rect x="322" y="294" width="108" height="9" rx="4.5" fill="#9b8fff"/>
        <rect x="322" y="316" width="44" height="14" rx="7" fill="#ffd36a"/>
      </g>`,

    /* proof tree: natural language to Prolog, with a logic engine */
    'llm-reasoning': u => `
      <g filter="url(#${u}sh)">
        <rect x="64" y="86" width="372" height="86" rx="16" fill="#f3e7cf"/>
        <text x="88" y="120" font-family="Instrument Serif,serif" font-size="20" font-style="italic" fill="#3b2a08">“All humans are mortal. Socrates is human.</text>
        <text x="88" y="148" font-family="Instrument Serif,serif" font-size="20" font-style="italic" fill="#3b2a08"> Is Socrates mortal?”</text>
      </g>
      <path d="M250 176v24" stroke="#fff" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/><path d="M242 192l8 10l8 -10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g filter="url(#${u}sh)"><rect x="64" y="212" width="372" height="62" rx="12" fill="#1c1608"/>
        <text x="84" y="236" font-family="JetBrains Mono,monospace" font-size="14" fill="#ffd36a">mortal(X) :- human(X).</text>
        <text x="84" y="258" font-family="JetBrains Mono,monospace" font-size="14" fill="#8cf2c2">human(socrates).  ?- mortal(socrates).</text>
      </g>
      <g stroke="#e8d3a0" stroke-width="3" fill="none"><path d="M250 308L170 366M250 308L330 366"/></g>
      <g filter="url(#${u}sh)">
        <circle cx="250" cy="308" r="20" fill="#ffd36a"/><circle cx="170" cy="366" r="17" fill="#f6efe0"/><circle cx="330" cy="366" r="17" fill="#f6efe0"/>
        <path d="M241 308l7 7l12 -14" stroke="#3b2a08" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="170" y="371" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700" fill="#3b2a08" text-anchor="middle">H</text>
        <text x="330" y="371" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700" fill="#3b2a08" text-anchor="middle">M</text>
      </g>`,
  };

  function svg(p, opts = {}){
    const u = 'a' + (++uid) + '_', c = p.colors || ['#333', '#000'];
    const body = (ART[p.slug] ? ART[p.slug](u) : '').replace(/url\(#BLUR\)/g, `url(#${u}blur)`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" role="img" aria-label="Illustration of ${p.title}">
      ${defs(u, c[0], c[1])}${opts.bare ? '' : `<rect width="500" height="500" fill="url(#${u}bg)"/>
      <g opacity=".08" stroke="#fff">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 50} 0V500M0 ${i * 50}H500"/>`).join('')}</g>`}
      ${body.replace(/<ellipse([^>]*)filter="url\(#BLUR\)"/g, '<ellipse$1filter="url(#' + u + 'blur)"')}
      ${opts.bare ? '' : `<rect width="500" height="500" fill="url(#${u}fade)"/>`}
      ${opts.title === false ? '' : `<text x="28" y="468" font-family="Space Grotesk,sans-serif" font-size="34" font-weight="700" fill="${WHITE}" textLength="${Math.min(444, p.title.length * 20)}" lengthAdjust="spacingAndGlyphs">${p.title.replace(/&/g, '&amp;')}</text>`}
    </svg>`;
  }

  /* ---- hardware diagrams (used on the project pages) ---- */
  const lab = (x, y, t, anchor = 'middle') => '<text x="' + x + '" y="' + y + '" font-family="JetBrains Mono,monospace" font-size="11.5" fill="#fff" fill-opacity=".85" text-anchor="' + anchor + '">' + t + '</text>';
  const wire = (d, c = '#ffd36a', t) => '<path d="' + d + '" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round" fill="none" stroke-dasharray="1 0"/>' + (t ? '' : '');
  const HWP = {
    pi: (u, x, y, w) => { const k = w / 200; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="200" height="130" rx="9" fill="url(#' + u + 'pcb)" stroke="#0a3d25" stroke-width="2"/>' +
      '<rect x="12" y="8" width="150" height="14" rx="2" fill="#111"/>' + Array.from({ length: 20 }, (_, i) => '<circle cx="' + (19 + i * 7.2) + '" cy="15" r="2" fill="#f4d57a"/>').join('') +
      '<rect x="62" y="46" width="44" height="44" rx="4" fill="url(#' + u + 'steel)" stroke="#6a737e"/><text x="84" y="73" font-family="JetBrains Mono,monospace" font-size="8" fill="#333" text-anchor="middle">BCM</text>' +
      '<rect x="116" y="50" width="28" height="22" rx="3" fill="#15171b"/><rect x="26" y="52" width="22" height="30" rx="3" fill="#15171b"/>' +
      '<rect x="160" y="34" width="40" height="30" rx="3" fill="url(#' + u + 'steel)"/><rect x="160" y="70" width="40" height="30" rx="3" fill="url(#' + u + 'steel)"/><rect x="152" y="104" width="48" height="22" rx="3" fill="#2a3038"/>' +
      [[8, 8], [8, 118], [186, 8], [186, 118]].map(([cx, cy]) => '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#0a3d25" stroke="#cfa" stroke-width="1"/>').join('') +
      '<rect x="10" y="100" width="40" height="8" rx="2" fill="#f2f2f2"/></g>'; },
    arduino: (u, x, y, w) => { const k = w / 190; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="190" height="130" rx="10" fill="#0a8a94" stroke="#066a72" stroke-width="2"/>' +
      '<rect x="-6" y="14" width="44" height="40" rx="3" fill="url(#' + u + 'steel)"/><rect x="108" y="56" width="62" height="20" rx="2" fill="#15171b"/>' +
      Array.from({ length: 14 }, (_, i) => '<rect x="' + (112 + i * 4) + '" y="46" width="2" height="8" fill="#15171b"/><rect x="' + (112 + i * 4) + '" y="78" width="2" height="8" fill="#15171b"/>').join('') +
      '<rect x="46" y="8" width="130" height="12" rx="1" fill="#111"/><rect x="46" y="110" width="130" height="12" rx="1" fill="#111"/>' + Array.from({ length: 16 }, (_, i) => '<circle cx="' + (52 + i * 8) + '" cy="14" r="2" fill="#555"/><circle cx="' + (52 + i * 8) + '" cy="116" r="2" fill="#555"/>').join('') +
      '<circle cx="62" cy="72" r="9" fill="#ff4a4a"/><text x="62" y="98" font-family="JetBrains Mono,monospace" font-size="9" fill="#fff" text-anchor="middle">UNO</text></g>'; },
    oakd: (u, x, y, w) => { const k = w / 240; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="240" height="62" rx="12" fill="#14171c" stroke="#3a4048" stroke-width="2"/><rect x="4" y="4" width="232" height="10" rx="5" fill="#fff" opacity=".07"/>' +
      [[48, 31, 17], [120, 31, 22], [192, 31, 17]].map(([cx, cy, r], i) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + u + 'steel)"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 5) + '" fill="#0b0d10"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 10) + '" fill="' + (i === 1 ? '#27418a' : '#1d2a3a') + '"/><circle cx="' + (cx - r * .25) + '" cy="' + (cy - r * .25) + '" r="' + r * .18 + '" fill="#fff" opacity=".6"/>').join('') +
      '<circle cx="226" cy="10" r="2.5" fill="#5bffb0"/></g>'; },
    sonar: (u, x, y, w) => { const k = w / 150; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="150" height="70" rx="6" fill="#1d5fd1" stroke="#0f3d8f" stroke-width="2"/>' +
      [[38, 34], [112, 34]].map(([cx, cy]) => '<circle cx="' + cx + '" cy="' + cy + '" r="23" fill="url(#' + u + 'steel)"/><circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#8a929c"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#3b424b"/>').join('') +
      '<rect x="62" y="22" width="26" height="22" rx="2" fill="#111"/>' + Array.from({ length: 4 }, (_, i) => '<rect x="' + (56 + i * 10) + '" y="60" width="3" height="10" fill="#f4d57a"/>').join('') + '</g>'; },
    uwb: (u, x, y, w) => { const k = w / 130; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="130" height="70" rx="8" fill="#101216" stroke="#3a4048" stroke-width="2"/>' +
      '<rect x="12" y="14" width="34" height="34" rx="3" fill="url(#' + u + 'steel)"/><rect x="56" y="18" width="26" height="18" rx="2" fill="#2a3038"/>' +
      '<path d="M96 54V20h14v14h-14M110 20v-8" stroke="#ffd36a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="110" cy="10" r="3" fill="#ffb347"/></g>'; },
    pic: (u, x, y, w) => { const k = w / 240; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="240" height="170" rx="10" fill="#0f6b45" stroke="#074a2e" stroke-width="2"/>' +
      '<rect x="70" y="40" width="86" height="86" rx="3" fill="#15171b"/>' + Array.from({ length: 12 }, (_, i) => '<rect x="' + (74 + i * 6.8) + '" y="34" width="3" height="8" fill="#cfd5db"/><rect x="' + (74 + i * 6.8) + '" y="124" width="3" height="8" fill="#cfd5db"/><rect x="64" y="' + (44 + i * 6.8) + '" width="8" height="3" fill="#cfd5db"/><rect x="154" y="' + (44 + i * 6.8) + '" width="8" height="3" fill="#cfd5db"/>').join('') +
      '<text x="113" y="78" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">PIC32</text><text x="113" y="94" font-family="JetBrains Mono,monospace" font-size="8" fill="#9ad" text-anchor="middle">MIPS32</text><circle cx="82" cy="52" r="3" fill="#fff" opacity=".6"/>' +
      '<rect x="14" y="16" width="170" height="10" fill="#111"/><rect x="14" y="146" width="170" height="10" fill="#111"/>' + Array.from({ length: 22 }, (_, i) => '<circle cx="' + (19 + i * 7.6) + '" cy="21" r="2" fill="#f4d57a"/><circle cx="' + (19 + i * 7.6) + '" cy="151" r="2" fill="#f4d57a"/>').join('') +
      '<rect x="190" y="60" width="22" height="9" rx="4.5" fill="url(#' + u + 'steel)"/><rect x="196" y="100" width="30" height="22" rx="3" fill="#15171b"/></g>'; },
    motor: (u, x, y, flip) => '<g transform="translate(' + x + ' ' + y + ')" filter="url(#' + u + 'sh)">' +
      '<rect x="0" y="6" width="84" height="46" rx="10" fill="url(#' + u + 'dark)"/><rect x="8" y="12" width="68" height="10" rx="5" fill="#ffb21f"/><rect x="8" y="30" width="68" height="10" rx="5" fill="#ff7a2e"/>' +
      '<rect x="84" y="24" width="30" height="10" rx="3" fill="url(#' + u + 'steel)"/>' +
      '<ellipse cx="128" cy="29" rx="16" ry="44" fill="url(#' + u + 'gold)" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><ellipse cx="128" cy="29" rx="7" ry="20" fill="#5a3b06"/><ellipse cx="124" cy="22" rx="3" ry="10" fill="#fff" opacity=".5"/></g>',
    front: (u, x, y, w) => { const k = w / 140; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="140" height="76" rx="7" fill="#1d3a2a" stroke="#0f2418" stroke-width="2"/><path d="M14 56q18-34 40-8t40-8q16 10 32-6" stroke="#ffd36a" stroke-width="3" fill="none"/>' +
      '<path d="M96 16a16 16 0 0 1 32 0v14H96Z" fill="#ff5a2e"/><rect x="96" y="30" width="32" height="8" fill="#9aa3ad"/><path d="M104 14a8 8 0 0 1 8-6" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>'; },
    sensors: (u, x, y, w) => { const k = w / 200; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      [0, 1, 2].map(i => '<g transform="translate(' + i * 68 + ' 0)"><rect width="60" height="40" rx="5" fill="#15171b" stroke="#3a4048"/><circle cx="18" cy="18" r="8" fill="#ff4a6a"/><circle cx="42" cy="18" r="8" fill="#222a33" stroke="#5a6672"/></g>').join('') + '</g>'; },
    mecanum: (u, cx, cy, r) => '<g filter="url(#' + u + 'sh)"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#23272e"/>' +
      Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = cx + Math.cos(a) * r * .74, y = cy + Math.sin(a) * r * .74; return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r * .26 + '" ry="' + r * .13 + '" fill="#ffb21f" transform="rotate(' + (a * 180 / Math.PI + 45) + ' ' + x + ' ' + y + ')"/>'; }).join('') +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .3 + '" fill="url(#' + u + 'steel)"/></g>',
    webcam: (u, x, y) => '<g transform="translate(' + x + ' ' + y + ')" filter="url(#' + u + 'sh)">' +
      '<path d="M44 96h40l-6-22H50Z" fill="url(#' + u + 'dark)"/><rect x="0" y="0" width="128" height="76" rx="16" fill="#14171c" stroke="#3a4048" stroke-width="2"/>' +
      '<circle cx="64" cy="38" r="26" fill="url(#' + u + 'steel)"/><circle cx="64" cy="38" r="19" fill="#0b0d10"/><circle cx="64" cy="38" r="12" fill="#24396b"/><circle cx="58" cy="32" r="4" fill="#fff" opacity=".7"/><circle cx="110" cy="12" r="3" fill="#5bffb0"/></g>',
    lcd: (u, x, y, w) => { const k = w / 220; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" filter="url(#' + u + 'sh)">' +
      '<rect width="220" height="80" rx="8" fill="#0d3b2a" stroke="#07251a" stroke-width="2"/><rect x="12" y="10" width="196" height="60" rx="4" fill="#9fe8b0"/>' +
      '<text x="22" y="34" font-family="JetBrains Mono,monospace" font-size="15" font-weight="700" fill="#0d3b2a">CAR 2  PED 1</text><text x="22" y="58" font-family="JetBrains Mono,monospace" font-size="15" font-weight="700" fill="#0d3b2a">STOPPED: 0</text></g>'; },
  };
  const HWART = {
    shopshadow: u => HWP.oakd(u, 130, 36, 240) + lab(250, 118, 'OAK-D · YOLOv8 on-device') +
      HWP.pi(u, 40, 160, 200) + lab(140, 306, 'Raspberry Pi · EKF + cart logic') +
      HWP.arduino(u, 276, 160, 190) + lab(371, 306, 'Arduino · sensor reads') +
      HWP.uwb(u, 40, 346, 130) + lab(105, 436, 'UWB + Bluetooth ranging') +
      HWP.sonar(u, 290, 346, 150) + lab(365, 436, 'ultrasonic / IR pairs ×3') +
      wire('M250 100V130Q250 150 160 160', '#7fd0ff') + wire('M240 220H276', '#ffd36a') + wire('M371 290V346', '#5bffb0') + wire('M105 346V290', '#ffb347'),
    gyro: u => HWP.mecanum(u, 70, 70, 34) + lab(70, 120, 'Mecanum drive') +
      HWP.motor(u, 296, 40) + lab(360, 112, 'BLDC + flywheel A') + HWP.motor(u, 296, 148) + lab(360, 220, 'BLDC + flywheel B') +
      HWP.pic(u, 36, 150, 220) + lab(146, 312, 'PIC32 · ES Framework HSM') +
      HWP.front(u, 296, 262, 140) + lab(366, 356, 'beacon optical front-end') +
      HWP.sensors(u, 36, 340, 200) + lab(136, 398, 'bump · tape · IR sensors') +
      wire('M256 200H274Q285 200 285 168H296', '#ffd36a') + wire('M256 220H274Q285 220 285 268H296', '#7fd0ff') + wire('M256 244Q280 244 296 260', '#5bffb0') + wire('M146 320V340', '#ffb347'),
    'backseat-driver': u => HWP.webcam(u, 320, 36) + lab(384, 148, 'USB webcam') +
      HWP.pi(u, 40, 150, 200) + lab(140, 296, 'Raspberry Pi 4B · YOLOv8n + NCNN') +
      HWP.arduino(u, 290, 190, 170) + lab(375, 328, 'Arduino') +
      HWP.lcd(u, 40, 340, 220) + lab(150, 440, 'heads-up style display') +
      wire('M320 92Q250 92 220 150', '#7fd0ff') + wire('M240 215H290', '#ffd36a') + wire('M300 320Q280 372 260 372', '#5bffb0'),
  };
  function hw(p, opts = {}){
    const u = 'h' + (++uid) + '_', c = p.colors || ['#333', '#000'];
    let body = (HWART[p.slug] ? HWART[p.slug](u) : '').replace(/<ellipse([^>]*)filter="url\(#BLUR\)"/g, '<ellipse$1');
    if (opts.mono){ const wires = []; body = body.replace(/<path d="[^"]*" stroke="#[0-9a-fA-F]{6}" stroke-width="3.5"[^>]*\/>/g, m => { wires.push(m.replace(/stroke="#[0-9a-fA-F]{6}"/, 'stroke="#8dff4a"')); return ''; });
      body = '<g style="filter:grayscale(1) contrast(1.08)">' + body + '</g><g filter="url(#' + u + 'glow)">' + wires.join('') + '</g>'; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (opts.view || '0 0 500 500') + '" role="img" aria-label="Hardware inside ' + p.title + '">' + defs(u, c[0], c[1]) + (opts.mono ? '<rect width="500" height="500" fill="#161616"/>' : '<rect width="500" height="500" fill="url(#' + u + 'bg)"/>') + '<g opacity=".08" stroke="#fff">' + Array.from({ length: 10 }, (_, i) => '<path d="M' + i * 50 + ' 0V500M0 ' + i * 50 + 'H500"/>').join('') + '</g>' + body + '</svg>';
  }
  window.Art = { svg, hw, has: slug => !!ART[slug], hasHW: slug => !!HWART[slug] };
})();
