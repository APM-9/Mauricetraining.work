// Home screen story, scrubbed by scroll while the hero is pinned:
// dough → ladle of sauce → cheese → into the oven → out baked → tabletop → sliced → boxed.
//
// The scene is one inline SVG (viewBox 1000 × 1000). The pie is seen at an angle: everything lying flat
// is drawn in "plan" coordinates (top-down, pie radius 300) inside a group squashed to K of its height,
// and the crust has a side wall, so the pie reads as a thick disc on a table. The pie's surfaces are
// lit textures made by tools/textures.py (public/img/tex/*.webp).
import { gsap } from 'gsap';
import { reduced } from './env.js';

const C = { x: 500, y: 600 };   // pie centre on screen
const R = 300;                  // crust radius (plan units)
const K = 0.62;                 // how much flat things are squashed by the viewing angle
const TP = 58;                  // crust thickness in plan units (36 px on screen)
const PLAN = `translate(${C.x} ${C.y}) scale(1 ${K})`;
const TEX = ['dough', 'crust', 'sauce', 'cheese'];

const STEPS = [
  ['Ladle the sauce', 'sauce'],
  ['Sprinkle the mozzarella', 'cheese'],
  ['Into the oven', 'oven'],
  ['Out of the oven', 'out'],
  ['Slice it', 'slice'],
  ['Box it up', 'box'],
];

// Small seeded random, so the shreds land in the same places on every visit.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(1995);
const between = (a, b) => a + rand() * (b - a);
const inDisc = (r) => { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r; return [Math.cos(a) * d, Math.sin(a) * d]; };
// wobbly closed blob around the origin (the edge of the spreading sauce)
function blob(r, wobble, n = 16) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = r * (1 + between(-wobble, wobble));
    return [Math.cos(a) * k, Math.sin(a) * k];
  });
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const f = (v) => v.map((n) => n.toFixed(1)).join(' ');
  let d = `M${f(mid(pts[n - 1], pts[0]))}`;
  pts.forEach((p, i) => { d += ` Q${f(p)} ${f(mid(p, pts[(i + 1) % n]))}`; });
  return d + 'Z';
}
const img = (name, extra = '') => `<image href="./img/tex/${name}.webp" x="-320" y="-320" width="640" height="640" ${extra}/>`;
// side wall of a disc of radius r and thickness t (plan units): the band below its front half
const side = (r, t) => `M${-r} 0 L${-r} ${t} A${r} ${r} 0 0 0 ${r} ${t} L${r} 0 A${r} ${r} 0 0 1 ${-r} 0Z`;

function pieSVG() {
  const shreds = Array.from({ length: 150 }, () => {
    const [x, y] = inDisc(236);
    return `<rect class="bk-shred" visibility="hidden" x="-3.5" y="-12" width="7" height="24" rx="3.5" fill="url(#bk-shred${rand() < .5 ? 'a' : 'b'})" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" data-r="${between(0, 180).toFixed(0)}"/>`;
  }).join('');
  const leaf = 'M0 -32 C22 -20 22 18 0 32 C-22 18 -22 -20 0 -32Z';
  const basil = [[-120, -90, 20], [110, -120, -35], [140, 90, 60], [-60, 140, -10], [10, 0, 45]]
    .map(([x, y, r]) => `<g class="bk-leaf" transform="translate(${x} ${y}) rotate(${r})">
      <path d="${leaf}" transform="translate(4 9)" fill="rgba(60,20,5,.35)"/>
      <path d="${leaf}" fill="url(#bk-basil)" stroke="#1F4A16" stroke-width="2"/>
      <path d="M0 -28 V28 M0 -8 L10 -16 M0 6 L-10 -2 M0 14 L9 8" stroke="#2C6A1F" stroke-width="2.5" fill="none"/>
      <path d="M-9 -12 Q-6 -22 0 -26" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join('');
  const cuts = [90, 0, 45, 135].map((deg) => {
    const a = (deg * Math.PI) / 180, x = Math.cos(a) * R, y = Math.sin(a) * R;
    return `<line class="bk-cut" x1="${(-x).toFixed(1)}" y1="${(-y).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#4A220C" stroke-opacity=".75" stroke-width="6" stroke-linecap="round" stroke-dasharray="${2 * R}" stroke-dashoffset="${2 * R}"/>`;
  }).join('');

  return `
    <g id="bk-pie">
      <ellipse cx="18" cy="${TP + 26}" rx="${R + 34}" ry="${R + 30}" fill="url(#bk-shadow)"/>
      <path d="${side(R - 2, TP)}" fill="url(#bk-side-raw)"/>
      ${img('dough')}
      <g class="bk-baked" opacity="0">
        <path d="${side(R - 2, TP)}" fill="url(#bk-side-baked)"/>
        ${img('crust')}
      </g>
      <g class="bk-sauce" clip-path="url(#bk-sauce-clip)">${img('sauce')}</g>
      <g class="bk-shreds">${shreds}</g>
      <g class="bk-melt" opacity="0">${img('cheese')}</g>
      <circle class="bk-fire" r="${R + 4}" fill="url(#bk-firelight)" opacity="0"/>
      <g class="bk-basil">${basil}</g>
      <g class="bk-cuts">${cuts}</g>
    </g>`;
}

function wedges() {
  let defs = '', uses = '';
  for (let i = 0; i < 8; i++) {
    const a0 = ((i * 45 - 90) * Math.PI) / 180, a1 = (((i + 1) * 45 - 90) * Math.PI) / 180;
    const p = (a) => `${(Math.cos(a) * 460).toFixed(1)} ${(Math.sin(a) * 460).toFixed(1)}`;
    defs += `<clipPath id="bk-w${i}"><path d="M0 0 L${p(a0)} A460 460 0 0 1 ${p(a1)} Z"/></clipPath>`;
    uses += `<g class="bk-slice" data-a="${(i * 45 - 90 + 22.5)}" clip-path="url(#bk-w${i})"><use href="#bk-pie"/></g>`;
  }
  return { defs, uses };
}

function defs(w) {
  const lin = (id, stops, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rad = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  return `<defs>
    <pattern id="bk-check" width="140" height="140" patternUnits="userSpaceOnUse">
      <rect width="140" height="140" fill="#F4EAD5"/><rect width="70" height="70" fill="#B8281A"/><rect x="70" y="70" width="70" height="70" fill="#B8281A"/>
      <path d="M0 35 H140 M0 105 H140 M35 0 V140 M105 0 V140" stroke="rgba(0,0,0,.05)" stroke-width="3"/>
    </pattern>
    ${lin('bk-side-raw', [[0, '#B99A68'], [.25, '#E7CC98'], [.5, '#F1DAAA'], [.8, '#D7B67C'], [1, '#A88552']])}
    ${lin('bk-side-baked', [[0, '#7A3E15'], [.25, '#C27A34'], [.5, '#D99448'], [.8, '#B06A2A'], [1, '#6C3511']])}
    ${rad('bk-shadow', [[0, '#1A0A05', .5], [.7, '#1A0A05', .28], [1, '#1A0A05', 0]])}
    ${lin('bk-shreda', [[0, '#F6D978'], [.5, '#FFF1C2'], [1, '#E9C25E']])}
    ${lin('bk-shredb', [[0, '#F2CF6A'], [.5, '#FBE7A6'], [1, '#DDB24C']])}
    ${rad('bk-basil', [[0, '#6FB548'], [.7, '#3F8A2E'], [1, '#2A6620']], .4, .35, .7)}
    ${rad('bk-cloth-light', [[0, '#FFFFFF', .18], [.6, '#000000', 0], [1, '#000000', .35]], .45, .4, .75)}
    <linearGradient id="bk-drape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    ${rad('bk-dome', [[0, '#D8674A'], [.6, '#B5452B'], [1, '#7E2C19']], .42, .3, .75)}
    ${rad('bk-glow', [[0, '#FFC35A'], [.4, '#E0601F'], [.8, '#5A1E10'], [1, '#2B1510']], .5, .9, .8)}
    ${lin('bk-metal', [[0, '#F4F6F9'], [.45, '#C3CAD4'], [.55, '#9AA3AF'], [1, '#E3E7EC']], 1, 1)}
    ${rad('bk-wheel', [[0, '#FFFFFF'], [.5, '#CBD2DB'], [.85, '#8C96A3'], [1, '#5E6773']], .4, .35, .65)}
    ${lin('bk-handle', [[0, '#F0644A'], [.5, '#D2321C'], [1, '#8E1F12']], 1, 1)}
    ${rad('bk-wood', [[0, '#D99A5E'], [.7, '#B3713A'], [1, '#7D4A22']], .45, .3, .8)}
    ${rad('bk-peel', [[0, '#DDA568'], [.75, '#C38A4C'], [1, '#93612F']], .4, .35, .7)}
    ${lin('bk-sauce-g', [[0, '#E04A2C'], [.5, '#B8261A'], [1, '#7E140C']], 1, 1)}
    ${lin('bk-card', [[0, '#E8BE82'], [1, '#C68E4E']], 0, 1)}
    ${lin('bk-card-face', [[0, '#D9A45E'], [1, '#A9733A']], 0, 1)}
    ${lin('bk-card-in', [[0, '#9A6532'], [1, '#C38C52']], 0, 1)}
    <clipPath id="bk-sauce-clip"><path class="bk-sauce-mask" transform="rotate(-120) scale(0.001)" d="${blob(268, .06)}"/></clipPath>
    ${rad('bk-firelight', [[0, '#FF9A3C', .15], [.7, '#FF7A2A', .45], [1, '#FF5A1A', .7]], .5, .8, .8)}
    ${lin('bk-log', [[0, '#7A4524'], [.5, '#5A3018'], [1, '#2E180C']], 0, 1)}
    <filter id="bk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    ${w.defs}
  </defs>`;
}

function stageSVG() {
  const w = wedges();
  const arch = 'M250 900 L250 765 Q250 640 500 640 Q750 640 750 765 L750 900';
  const bricks = Array.from({ length: 16 }, () => {
    const x = between(90, 860), y = between(260, 900);
    if (x > 220 && x < 780 && y > 590) return '';
    return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="74" height="30" rx="5" fill="#C65638" stroke="#7E2C19" stroke-width="3" opacity=".75"/>`;
  }).join('');
  const box = { x: 110, w: 780, floorTop: C.y - 390 * K, floorBot: C.y + 390 * K, wall: 70 };
  const rimTop = box.floorTop - box.wall, rimBot = box.floorBot - box.wall;
  const lidPlan = `translate(${C.x} ${(rimTop + rimBot) / 2 - 6}) scale(1 ${K})`;
  const hinge = rimTop - 6;

  return `
  <svg class="bake__svg" viewBox="0 0 1000 1000" overflow="visible" aria-hidden="true" focusable="false">
    ${defs(w)}

    <g class="bk-table" opacity="0">
      <rect x="44" y="${C.y - 560 * K + 18}" width="940" height="${1120 * K + 90}" rx="12" fill="rgba(40,10,5,.3)" filter="url(#bk-soft)"/>
      <g transform="${PLAN}">
        <rect x="-470" y="-560" width="940" height="1120" rx="10" fill="url(#bk-check)"/>
        <rect x="-470" y="-560" width="940" height="1120" rx="10" fill="url(#bk-cloth-light)"/>
      </g>
      <g>
        <rect x="30" y="${C.y + 560 * K - 2}" width="940" height="90" fill="url(#bk-check)"/>
        <rect x="30" y="${C.y + 560 * K - 2}" width="940" height="90" fill="url(#bk-drape)"/>
        <path d="M30 ${C.y + 560 * K + 88} q40 14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t60 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="6"/>
      </g>
    </g>

    <g class="bk-oven-back">
      <path d="${arch}Z" fill="url(#bk-glow)"/>
      <ellipse cx="500" cy="880" rx="240" ry="34" fill="#3A1A10" opacity=".7"/>
      <g class="bk-logs">
        <rect x="560" y="842" width="150" height="30" rx="15" fill="url(#bk-log)" transform="rotate(-8 635 857)"/>
        <rect x="590" y="862" width="140" height="28" rx="14" fill="url(#bk-log)" transform="rotate(6 660 876)"/>
        <ellipse cx="712" cy="848" rx="9" ry="14" fill="#C98A52"/>
        <ellipse cx="728" cy="879" rx="8" ry="13" fill="#C98A52"/>
        ${Array.from({ length: 14 }, () => `<circle class="bk-ember" cx="${between(560, 740).toFixed(0)}" cy="${between(870, 896).toFixed(0)}" r="${between(2.5, 6).toFixed(1)}" fill="${rand() < .5 ? '#FFB13A' : '#FF6A1A'}"/>`).join('')}
      </g>
      <g class="bk-flames" transform="translate(330 900) scale(1 1)">
        <path d="M0 0 C-40 -10 -36 -70 4 -120 C10 -70 46 -40 40 0Z" fill="#F36B21" opacity=".9"/>
        <path d="M60 0 C30 -10 34 -60 62 -96 C70 -56 96 -36 92 0Z" fill="#FFC24A" opacity=".9"/>
        <path d="M290 0 C260 -10 262 -64 296 -104 C302 -60 330 -36 326 0Z" fill="#F36B21" opacity=".9"/>
      </g>
    </g>

    <g class="bk-boxbase" opacity="0">
      <rect x="${box.x - 10}" y="${rimTop + 20}" width="${box.w + 40}" height="${box.floorBot - rimTop}" rx="14" fill="rgba(40,10,5,.35)" filter="url(#bk-soft)"/>
      <rect x="${box.x}" y="${rimTop}" width="${box.w}" height="${box.wall}" fill="url(#bk-card-in)"/>
      <g transform="${PLAN}"><rect x="-390" y="-390" width="780" height="780" fill="url(#bk-card)"/></g>
      <path d="M${box.x} ${rimTop} V${box.floorBot} M${box.x + box.w} ${rimTop} V${box.floorBot}" stroke="#8A5A2B" stroke-width="6"/>
      <rect x="${box.x}" y="${rimTop - 4}" width="${box.w}" height="8" rx="3" fill="#E9C48C"/>
    </g>

    <g transform="${PLAN}">
      <g class="bk-carrier" transform="translate(0 0) scale(1 1)">
        <g class="bk-peel" opacity="0" transform="translate(0 260) rotate(0)">
          <rect x="-36" y="300" width="72" height="470" rx="30" fill="url(#bk-wood)" stroke="#6B3C18" stroke-width="4"/>
          <path d="${side(345, 18)}" fill="#8C5A2A"/>
          <circle r="345" fill="url(#bk-peel)"/>
          <path d="M-300 -120 Q0 -134 300 -120 M-330 0 Q0 -10 330 0 M-300 120 Q0 132 300 120" stroke="rgba(110,64,26,.35)" stroke-width="5" fill="none"/>
        </g>
        ${pieSVG()}
      </g>
      <g class="bk-slices" style="display:none">${w.uses}</g>
    </g>

    <g class="bk-boxfront" opacity="0">
      <rect x="${box.x}" y="${rimBot}" width="${box.w}" height="${box.wall}" fill="url(#bk-card-face)"/>
      <rect x="${box.x}" y="${rimBot - 4}" width="${box.w}" height="8" rx="3" fill="#F0CE98"/>
      <path d="M${box.x + 30} ${rimBot + 40} H${box.x + box.w - 30}" stroke="rgba(90,50,20,.25)" stroke-width="3" stroke-dasharray="14 10"/>
    </g>

    <g class="bk-oven-front">
      <path fill-rule="evenodd" d="M60 990 L60 520 Q60 130 500 130 Q940 130 940 520 L940 990Z ${arch}Z" fill="url(#bk-dome)" stroke="#5A1E10" stroke-width="6"/>
      ${bricks}
      <path d="${arch}" fill="none" stroke="#6E2615" stroke-width="44" stroke-dasharray="40 7"/>
      <path d="${arch}" fill="none" stroke="rgba(255,190,120,.35)" stroke-width="4" transform="translate(0 -24)"/>
      <rect x="190" y="896" width="620" height="46" rx="8" fill="#7E2C19" stroke="#4A160B" stroke-width="5"/>
      <rect x="190" y="896" width="620" height="10" rx="5" fill="#A8442A"/>
      <rect x="430" y="40" width="140" height="110" fill="#9A3A24" stroke="#5A1E10" stroke-width="6"/>
      <text x="506" y="476" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="96" fill="#4A160B" opacity=".6">FORNO</text>
      <text x="500" y="470" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="96" fill="#F7EEDB">FORNO</text>
    </g>

    <g class="bk-steam" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="16" stroke-linecap="round" opacity="0" filter="url(#bk-soft)">
      <path d="M420 440 q-30 -45 0 -90 q30 -45 0 -90"/>
      <path d="M500 420 q-30 -45 0 -90 q30 -45 0 -90 q-30 -45 0 -90"/>
      <path d="M580 440 q-30 -45 0 -90 q30 -45 0 -90"/>
    </g>

    <g transform="translate(640 250)"><g class="bk-ladle">
      <g class="bk-ladle-tilt" transform="rotate(0)">
        <path d="M86 -4 L330 -300" stroke="#59606B" stroke-width="30" stroke-linecap="round"/>
        <path d="M86 -4 L330 -300" stroke="url(#bk-metal)" stroke-width="22" stroke-linecap="round"/>
        <circle cx="330" cy="-300" r="20" fill="url(#bk-metal)" stroke="#59606B" stroke-width="4"/>
        <path d="M-96 0 A96 96 0 0 0 96 0Z" fill="url(#bk-metal)" stroke="#59606B" stroke-width="5"/>
        <path d="M-70 18 A80 70 0 0 0 -20 80" stroke="rgba(255,255,255,.8)" stroke-width="8" fill="none" stroke-linecap="round"/>
        <ellipse class="bk-ladle-sauce" transform="translate(-40 6) scale(1 1) translate(40 -6)" cx="0" cy="4" rx="88" ry="20" fill="url(#bk-sauce-g)"/>
        <ellipse cx="0" cy="0" rx="96" ry="22" fill="none" stroke="#59606B" stroke-width="5"/>
      </g>
    </g></g>
    <path class="bk-stream" d="M584 322 Q570 460 508 596" fill="none" stroke="url(#bk-sauce-g)" stroke-width="20" stroke-linecap="round" stroke-dasharray="300" stroke-dashoffset="300"/>
    <g class="bk-drops" fill="url(#bk-sauce-g)">
      ${Array.from({ length: 7 }, () => '<path d="M0 -18 C10 -4 12 6 0 12 C-12 6 -10 -4 0 -18Z" transform="translate(584 330)" opacity="0"/>').join('')}
    </g>

    <g transform="translate(300 170)"><g class="bk-bowl">
      <g class="bk-bowl-tilt" transform="rotate(0)">
        <path d="M-110 -22 Q-60 -92 0 -66 Q50 -100 108 -22Z" fill="#F8DA78"/>
        ${Array.from({ length: 26 }, () => `<rect x="${between(-95, 85).toFixed(0)}" y="${between(-70, -30).toFixed(0)}" width="6" height="20" rx="3" fill="url(#bk-shreda)" transform="rotate(${between(0, 180).toFixed(0)})" transform-origin="${0} ${-40}"/>`).join('')}
        <path d="M-130 -20 L130 -20 Q120 90 0 96 Q-120 90 -130 -20Z" fill="url(#bk-wood)" stroke="#5E3416" stroke-width="5"/>
        <ellipse cx="0" cy="-20" rx="130" ry="12" fill="none" stroke="#E2A86A" stroke-width="5"/>
        <path d="M-96 6 Q-80 60 -30 78" stroke="rgba(255,230,190,.45)" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>
    </g></g>

    <g transform="translate(${C.x} ${C.y})">
      <g class="bk-cutter" opacity="0">
        <ellipse cx="20" cy="56" rx="60" ry="14" fill="rgba(40,10,5,.35)" filter="url(#bk-soft)"/>
        <path d="M14 -14 L190 -190" stroke="#6E1A0E" stroke-width="40" stroke-linecap="round"/>
        <path d="M14 -14 L190 -190" stroke="url(#bk-handle)" stroke-width="32" stroke-linecap="round"/>
        <path d="M60 -70 L176 -186" stroke="rgba(255,255,255,.4)" stroke-width="6" stroke-linecap="round"/>
        <g class="bk-wheel" transform="rotate(0)">
          <circle r="52" fill="url(#bk-wheel)" stroke="#4E5661" stroke-width="4"/>
          <path d="M-36 0 H36 M0 -36 V36" stroke="rgba(80,88,100,.6)" stroke-width="5"/>
          <circle r="11" fill="#3C434C"/>
        </g>
      </g>
    </g>

    <g class="bk-lid-under" transform="translate(0 ${hinge}) scale(1 0.0001) translate(0 ${-hinge})">
      <g transform="${lidPlan}">
        <rect x="-390" y="-390" width="780" height="780" rx="12" fill="#B07A40"/>
        <rect x="-356" y="-356" width="712" height="712" rx="6" fill="none" stroke="#8E5C2C" stroke-width="6"/>
      </g>
    </g>
    <g class="bk-lid" opacity="0" transform="translate(0 ${hinge}) scale(1 0.0001) translate(0 ${-hinge})">
      <rect x="${box.x - 4}" y="${rimBot - 6}" width="${box.w + 8}" height="34" fill="url(#bk-card-face)"/>
      <g transform="${lidPlan}">
        <rect x="-394" y="-394" width="788" height="788" rx="12" fill="url(#bk-card)"/>
        <rect x="-364" y="-364" width="728" height="728" rx="8" fill="none" stroke="#B98244" stroke-width="5" stroke-dasharray="18 12"/>
        <circle cy="-20" r="232" fill="#E03A23"/>
        <circle cy="-20" r="200" fill="none" stroke="#F7EEDB" stroke-width="5" stroke-dasharray="10 10"/>
        <text x="8" y="18" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="122" fill="#1A1614">PINO'S</text>
        <text x="0" y="10" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="122" fill="#F7EEDB">PINO'S</text>
        <text y="78" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="28" letter-spacing="5" fill="#F7EEDB">PIZZA &amp; RESTAURANT</text>
        <text y="-100" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="26" letter-spacing="6" fill="#F7EEDB">EST. 1995</text>
        <text y="310" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="30" letter-spacing="3" fill="#5A3414">WOODBRIDGE, NJ · (732) 634-9304</text>
      </g>
    </g>
    <g class="bk-stamp" transform="translate(790 330) rotate(14)" opacity="0">
      <rect x="-128" y="-46" width="256" height="92" rx="14" fill="#6BAA3A" stroke="#1A1614" stroke-width="6"/>
      <text y="16" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="44" fill="#F7EEDB">HOT!</text>
    </g>
  </svg>`;
}

export function initBake() {
  const hero = document.querySelector('.hero');
  const stage = hero.querySelector('.bake');
  stage.insertAdjacentHTML('afterbegin', stageSVG());
  // the opening waits for these (see loader.js)
  stage.ready = Promise.all(TEX.map((n) => { const i = new Image(); i.src = `./img/tex/${n}.webp`; return i.decode().catch(() => {}); }));
  const hinge = C.y - 390 * K - 70 - 6;
  const lid = (f) => `translate(0 ${hinge}) scale(1 ${f}) translate(0 ${-hinge})`;

  const cap = hero.querySelector('.bake__cap');
  const num = cap.querySelector('.bake__num');
  const txt = cap.querySelector('.bake__txt');
  const dots = cap.querySelector('.bake__dots');
  dots.innerHTML = STEPS.map(() => '<i></i>').join('');
  const qa = (s) => [...stage.querySelectorAll(s)];

  // starting state
  gsap.set('.bk-leaf', { autoAlpha: 0 });
  gsap.set(['.bk-oven-back', '.bk-oven-front'], { y: 3200 });
  gsap.set('.bk-ladle', { x: 520, y: -620 });
  gsap.set('.bk-bowl', { x: -560, y: -560 });
  gsap.set('.bk-cutter', { x: 640, y: -420 });

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    paused: reduced,
    scrollTrigger: reduced ? undefined : {
      trigger: hero, start: 'top top', end: () => `+=${innerHeight * 6.5}`,
      pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
    },
  });
  const at = {};

  // 0 — clear the poster clutter off the counter
  // (these move the wrappers; the opening entrance animates the items inside them, so the two never fight)
  tl.fromTo('.hero__food', { y: 0, autoAlpha: 1 }, { y: () => -innerHeight * .35, autoAlpha: 0, duration: .6, immediateRender: false }, .05)
    .fromTo('.hero__badges', { scale: 1, autoAlpha: 1 }, { scale: .6, autoAlpha: 0, duration: .45, immediateRender: false }, .05)
    .fromTo('.hero__bottom', { y: 0, autoAlpha: 1 }, { y: 30, autoAlpha: 0, duration: .45, immediateRender: false }, .05)
    .fromTo(cap, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .4, immediateRender: false }, .4);

  // 1 — ladle of sauce
  at.sauce = .45;
  tl.to('.bk-ladle', { x: 0, y: 0, duration: .7, ease: 'power3.out' }, .45)
    .to('.bk-ladle-tilt', { attr: { transform: 'rotate(-50)' }, duration: .45 }, 1.1)
    .to('.bk-stream', { strokeDashoffset: 0, duration: .35, ease: 'none' }, 1.4)
    .to('.bk-ladle-sauce', { attr: { transform: 'translate(-40 6) scale(.25 .4) translate(40 -6)' }, duration: .6, ease: 'none' }, 1.45)
    .to('.bk-sauce-mask', { attr: { transform: 'rotate(-90) scale(.3)' }, duration: .55, ease: 'power1.out' }, 1.5);
  qa('.bk-drops path').forEach((d, i) => {
    const t = 1.5 + i * .08;
    tl.set(d, { opacity: 1 }, t)
      .fromTo(d, { x: 584, y: 330, scale: .6 }, { x: 505 + between(-60, 40), y: 600 + between(-25, 25), scale: 1.1, duration: .32, ease: 'power2.in', immediateRender: false }, t)
      .to(d, { opacity: 0, duration: .06 }, t + .32);
  });
  tl.to('.bk-stream', { strokeDashoffset: -300, duration: .25, ease: 'none' }, 1.95)
    .to('.bk-ladle-tilt', { attr: { transform: 'rotate(0)' }, duration: .25 }, 2.0)
    // the back of the ladle drops onto the pool and spreads it out in widening circles
    .to('.bk-ladle', { x: -135, y: 330, duration: .25, ease: 'power2.inOut' }, 2.2);
  const turns = 10;
  for (let k = 1; k <= turns; k++) {
    const a = (k / turns) * Math.PI * 3.2, rr = 20 + (k / turns) * 150;
    tl.to('.bk-ladle', { x: -135 + Math.cos(a) * rr, y: 330 + Math.sin(a) * rr * K, duration: .07, ease: 'none' }, 2.45 + (k - 1) * .07);
  }
  tl.to('.bk-sauce-mask', { attr: { transform: 'rotate(0) scale(1)' }, duration: turns * .07, ease: 'power1.out' }, 2.45)
    .to('.bk-ladle', { x: 560, y: -640, duration: .5, ease: 'power3.in' }, 3.18);

  // 2 — cheese from the bowl (shreds fly in plan coordinates, from above the bowl's lip)
  at.cheese = 3.35;
  tl.to('.bk-bowl', { x: 0, y: 0, duration: .55, ease: 'power3.out' }, 3.35)
    .to('.bk-bowl-tilt', { attr: { transform: 'rotate(38)' }, duration: .35 }, 3.8);
  qa('.bk-shred').forEach((s, i) => {
    const t = 3.95 + (i / 150) * 1.05;
    const x = +s.dataset.x, y = +s.dataset.y, r = +s.dataset.r;
    const sx = (-80 + between(-50, 70)).toFixed(0), sy = (-620 + between(-30, 30)).toFixed(0);
    tl.set(s, { attr: { visibility: 'visible' } }, t)
      .fromTo(s, { attr: { transform: `translate(${sx} ${sy}) rotate(${r - 200})` } },
        { attr: { transform: `translate(${x} ${y}) rotate(${r})` }, duration: .38, ease: 'power1.in', immediateRender: false }, t);
  });
  tl.to('.bk-bowl-tilt', { attr: { transform: 'rotate(0)' }, duration: .3 }, 5.05)
    .to('.bk-bowl', { x: -600, y: -600, duration: .5, ease: 'power3.in' }, 5.2);

  // 3 — onto the peel, into the oven, and bake
  at.oven = 5.6;
  tl.to('.bk-peel', { opacity: 1, attr: { transform: 'translate(0 0) rotate(0)' }, duration: .45 }, 5.6)
    .to(['.bk-oven-back', '.bk-oven-front'], { y: 0, duration: .7, ease: 'power3.out' }, 5.85)
    .to('.bk-carrier', { attr: { transform: 'translate(0 300) scale(.66 .5)' }, duration: .7 }, 6.45)
    .to('.bk-flames', { attr: { transform: 'translate(330 900) scale(1 1.3)' }, duration: .1, repeat: 9, yoyo: true, ease: 'sine.inOut' }, 6.9)
    .to('.bk-fire', { opacity: 1, duration: .4 }, 6.7)
    .to('.bk-fire', { opacity: .6, duration: .12, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 7.1)
    .to('.bk-ember', { opacity: .35, duration: .15, stagger: { each: .02, repeat: 5, yoyo: true } }, 6.9)
    .to('.bk-melt', { opacity: 1, duration: .8 }, 7.0)
    .to('.bk-shreds', { opacity: 0, duration: .8 }, 7.0)
    .to('.bk-baked', { opacity: 1, duration: .8 }, 7.0);

  // 4 — out of the oven, onto the table
  at.out = 8.0;
  tl.to('.bk-carrier', { attr: { transform: 'translate(0 0) scale(1 1)' }, duration: .7, ease: 'power3.out' }, 8.0)
    .to('.bk-fire', { opacity: 0, duration: .5 }, 8.1)
    .to('.bk-table', { opacity: 1, duration: .4 }, 8.55)
    .to(['.bk-oven-back', '.bk-oven-front'], { y: 3200, duration: .6, ease: 'power3.in' }, 8.55)
    .to('.bk-peel', { attr: { transform: 'translate(260 2900) rotate(14)' }, duration: .6, ease: 'power3.in' }, 9.0)
    .fromTo('.bk-steam', { opacity: 0, y: 30 }, { opacity: .9, y: -10, duration: .5, immediateRender: false }, 8.7)
    .to('.bk-steam', { opacity: 0, y: -60, duration: .4 }, 9.6);
  qa('.bk-leaf').forEach((l, i) => {
    tl.fromTo(l, { autoAlpha: 0, y: -260 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, 9.15 + i * .08);
  });

  // 5 — slice: the cutter rolls along four lines through the middle (plan → screen: y × K)
  at.slice = 9.9;
  const cuts = qa('.bk-cut');
  tl.to('.bk-cutter', { opacity: 1, duration: .1 }, 9.9);
  [90, 0, 45, 135].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180, x = Math.cos(a) * (R + 30), y = Math.sin(a) * (R + 30) * K;
    const t = 9.9 + i * .62;
    tl.to('.bk-cutter', { x: -x, y: -y, duration: .17, ease: 'power2.out' }, t)
      .to('.bk-cutter', { x, y, duration: .42, ease: 'power1.inOut' }, t + .17)
      .to('.bk-wheel', { attr: { transform: `rotate(${(i + 1) * 576})` }, duration: .42, ease: 'power1.inOut' }, t + .17)
      .to(cuts[i], { strokeDashoffset: 0, duration: .42, ease: 'power1.inOut' }, t + .17);
  });
  tl.to('.bk-cutter', { x: 700, y: -500, opacity: 0, duration: .4, ease: 'power3.in' }, 12.4)
    .set('.bk-slices', { display: 'inline' }, 12.5)
    .set('.bk-carrier', { opacity: 0 }, 12.5);
  qa('.bk-slice').forEach((s) => {
    const a = (+s.dataset.a * Math.PI) / 180;
    tl.to(s, { x: Math.cos(a) * 24, y: Math.sin(a) * 24, duration: .35, ease: 'back.out(2)' }, 12.5);
  });

  // 6 — box it up: walls rise around the pie, then the lid swings shut on its back hinge
  at.box = 13.0;
  tl.fromTo(['.bk-boxbase', '.bk-boxfront'], { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out', immediateRender: false }, 13.0)
    .to('.bk-lid-under', { attr: { transform: lid(-0.8) }, duration: .35, ease: 'power2.out' }, 13.1);
  qa('.bk-slice').forEach((s) => tl.to(s, { x: 0, y: 0, duration: .3 }, 13.45));
  tl.to('.bk-lid-under', { attr: { transform: lid(-0.0001) }, duration: .3, ease: 'power1.in' }, 13.85)
    .set('.bk-lid', { opacity: 1 }, 14.15)
    .to('.bk-lid', { attr: { transform: lid(1) }, duration: .35, ease: 'power2.out' }, 14.15)
    .fromTo('.bk-stamp', { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2.5)', immediateRender: false }, 14.6)
    .fromTo('.bk-steam', { opacity: 0, y: -40 }, { opacity: .9, y: -170, duration: .5, immediateRender: false }, 14.6)
    .to(cap, { autoAlpha: 0, y: 20, duration: .3 }, 14.7)
    .fromTo('.hero__bottom', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, immediateRender: false }, 14.8)
    .to({}, { duration: .5 }, 15.2); // a short hold on the closed box before the page moves on

  // step caption follows the timeline
  const starts = STEPS.map(([, k]) => at[k]);
  let shown = -1;
  const setStep = (i) => {
    if (i === shown) return;
    shown = i;
    const s = Math.max(0, i);
    num.textContent = String(s + 1).padStart(2, '0');
    txt.textContent = STEPS[s][0];
    [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k <= i));
    if (i >= 0 && !reduced) gsap.fromTo(txt, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .3, ease: 'back.out(2)', overwrite: true });
  };
  tl.eventCallback('onUpdate', () => {
    const t = tl.time();
    let i = -1;
    starts.forEach((s, k) => { if (t >= s) i = k; });
    setStep(i);
  });
  setStep(-1);

  if (reduced) {
    // No pinning and no scrubbing: show the finished, sliced pie on the table.
    tl.seek(12.45);
    gsap.set('.bk-cutter', { opacity: 0 });
    gsap.set(['.hero__bottom', '.hero__badges', '.hero__food'], { clearProps: 'transform,opacity,visibility' });
    cap.hidden = true;
  }
  return tl;
}
