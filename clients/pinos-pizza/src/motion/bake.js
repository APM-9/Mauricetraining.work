// Home screen story, scrubbed by scroll while the hero is pinned:
// dough → ladle of sauce → cheese → into the oven → out baked → tabletop → sliced → boxed.
// The whole scene is one inline SVG (viewBox 1000 × 1000) built here, so every part can be animated.
import { gsap } from 'gsap';
import { reduced } from './env.js';

const C = { x: 500, y: 590 };   // pie centre in the stage
const R = 300;                  // crust radius
const INK = '#1A1614';
const SAUCE = '#C8321E';

const STEPS = [
  ['Ladle the sauce', 'sauce'],
  ['Sprinkle the mozzarella', 'cheese'],
  ['Into the oven', 'oven'],
  ['Out of the oven', 'out'],
  ['Slice it', 'slice'],
  ['Box it up', 'box'],
];

// Small seeded random, so the shreds and flour land in the same places on every visit.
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

// Wobbly closed blob around the origin.
function blob(r, wobble, n = 14) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = r * (1 + between(-wobble, wobble));
    return [Math.cos(a) * k, Math.sin(a) * k];
  });
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map((v) => v.toFixed(1)).join(' ')}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % n]); d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
  return d + 'Z';
}

function pieSVG() {
  const flour = Array.from({ length: 34 }, () => { const [x, y] = inDisc(250); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${between(2, 5).toFixed(1)}"/>`; }).join('');
  const shreds = Array.from({ length: 150 }, () => {
    const [x, y] = inDisc(238);
    const fill = rand() < .5 ? '#FBE8A6' : '#F5D46E';
    return `<rect class="bk-shred" visibility="hidden" x="-3.5" y="-11" width="7" height="22" rx="3.5" fill="${fill}" stroke="#C99A2E" stroke-width="1.5" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" data-r="${between(0, 180).toFixed(0)}"/>`;
  }).join('');
  const spots = Array.from({ length: 22 }, () => { const [x, y] = inDisc(225); return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${between(9, 24).toFixed(0)}" ry="${between(7, 16).toFixed(0)}" fill="#D58A35" opacity=".8"/>`; }).join('')
    + Array.from({ length: 9 }, () => { const [x, y] = inDisc(215); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${between(10, 18).toFixed(0)}" fill="${SAUCE}" opacity=".85"/>`; }).join('');
  const blisters = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + between(-.15, .15), d = between(270, 292);
    return `<ellipse cx="${(Math.cos(a) * d).toFixed(0)}" cy="${(Math.sin(a) * d).toFixed(0)}" rx="${between(8, 16).toFixed(0)}" ry="${between(5, 9).toFixed(0)}" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(0)} ${(Math.cos(a) * d).toFixed(0)} ${(Math.sin(a) * d).toFixed(0)})" fill="#7E4019"/>`;
  }).join('');
  const leaf = 'M0 -30 C20 -18 20 18 0 30 C-20 18 -20 -18 0 -30Z';
  const basil = [[-120, -90, 20], [110, -120, -35], [140, 90, 60], [-60, 140, -10], [0, 0, 45]]
    .map(([x, y, r]) => `<g class="bk-leaf" transform="translate(${x} ${y}) rotate(${r})"><path d="${leaf}" fill="#3F8A2E" stroke="${INK}" stroke-width="4"/><path d="M0 -26 V26" stroke="#2C6A1F" stroke-width="3"/></g>`).join('');
  const cuts = [90, 0, 45, 135].map((deg) => {
    const a = (deg * Math.PI) / 180, x = Math.cos(a) * R, y = Math.sin(a) * R;
    return `<line class="bk-cut" x1="${(-x).toFixed(1)}" y1="${(-y).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#6B3410" stroke-width="7" stroke-linecap="round" stroke-dasharray="${2 * R}" stroke-dashoffset="${2 * R}"/>`;
  }).join('');

  return `
    <g id="bk-pie">
      <circle r="${R}" fill="#F2DDB0" stroke="${INK}" stroke-width="8"/>
      <circle r="262" fill="none" stroke="#DDBF85" stroke-width="5"/>
      <g class="bk-baked" opacity="0">
        <circle r="${R}" fill="#DE9744" stroke="${INK}" stroke-width="8"/>
        <circle r="262" fill="none" stroke="#B36A27" stroke-width="5"/>
        ${blisters}
      </g>
      <g class="bk-flour" fill="#FFFFFF" opacity=".9">${flour}</g>
      <path class="bk-sauce" transform="rotate(-120) scale(0.001)" d="${blob(256, .04)}" fill="${SAUCE}" stroke="#8E1F12" stroke-width="5"/>
      <path class="bk-melt" d="${blob(244, .05, 18)}" fill="#F8DA78" opacity="0"/>
      <g class="bk-shreds">${shreds}</g>
      <g class="bk-spots" opacity="0">${spots}</g>
      <g class="bk-basil">${basil}</g>
      <g class="bk-cuts">${cuts}</g>
    </g>`;
}

function wedges() {
  let defs = '', uses = '';
  for (let i = 0; i < 8; i++) {
    const a0 = ((i * 45 - 90) * Math.PI) / 180, a1 = (((i + 1) * 45 - 90) * Math.PI) / 180;
    const p = (a) => `${(Math.cos(a) * 420).toFixed(1)} ${(Math.sin(a) * 420).toFixed(1)}`;
    defs += `<clipPath id="bk-w${i}"><path d="M0 0 L${p(a0)} A420 420 0 0 1 ${p(a1)} Z"/></clipPath>`;
    uses += `<g class="bk-slice" data-a="${(i * 45 - 90 + 22.5)}" clip-path="url(#bk-w${i})"><use href="#bk-pie"/></g>`;
  }
  return { defs, uses };
}

function stageSVG() {
  const w = wedges();
  const archTop = 'M250 900 L250 765 Q250 640 500 640 Q750 640 750 765 L750 900';
  const bricks = Array.from({ length: 14 }, () => {
    const x = between(90, 860), y = between(250, 900);
    if (x > 230 && x < 770 && y > 600) return '';
    return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="70" height="30" rx="4" fill="#C9583B" stroke="#8E3520" stroke-width="4"/>`;
  }).join('');
  return `
  <svg class="bake__svg" viewBox="0 0 1000 1000" overflow="visible" aria-hidden="true" focusable="false">
    <defs>
      <pattern id="bk-check" width="120" height="120" patternUnits="userSpaceOnUse">
        <rect width="120" height="120" fill="#F7EEDB"/><rect width="60" height="60" fill="#C02E1A"/><rect x="60" y="60" width="60" height="60" fill="#C02E1A"/>
        <rect x="60" width="60" height="60" fill="#F7EEDB"/>
      </pattern>
      <radialGradient id="bk-glow" cx="50%" cy="85%" r="70%"><stop offset="0" stop-color="#FFB03A"/><stop offset=".45" stop-color="#C5401C"/><stop offset="1" stop-color="#2B1510"/></radialGradient>
      ${w.defs}
    </defs>

    <g class="bk-table" opacity="0">
      <rect x="44" y="196" width="912" height="790" rx="34" fill="${INK}" transform="translate(14 18)"/>
      <rect x="44" y="196" width="912" height="790" rx="34" fill="url(#bk-check)" stroke="${INK}" stroke-width="8"/>
    </g>

    <g class="bk-oven-back">
      <path d="${archTop}Z" fill="url(#bk-glow)"/>
      <g class="bk-flames" transform="translate(330 900) scale(1 1)">
        <path d="M0 0 C-40 -10 -36 -70 4 -120 C10 -70 46 -40 40 0Z" fill="#F36B21"/>
        <path d="M60 0 C30 -10 34 -60 62 -96 C70 -56 96 -36 92 0Z" fill="#FFB938"/>
        <path d="M290 0 C260 -10 262 -64 296 -104 C302 -60 330 -36 326 0Z" fill="#F36B21"/>
      </g>
    </g>

    <g class="bk-boxbase" opacity="0">
      <rect x="110" y="200" width="780" height="780" rx="18" fill="#C98D4C" stroke="${INK}" stroke-width="10"/>
      <rect x="146" y="236" width="708" height="708" rx="8" fill="#E7BE84" stroke="#B07A3F" stroke-width="5"/>
    </g>

    <g transform="translate(${C.x} ${C.y})">
      <g class="bk-carrier" transform="translate(0 0) scale(1 1)">
        <g class="bk-peel" opacity="0" transform="translate(0 260) rotate(0)">
          <rect x="-34" y="290" width="68" height="420" rx="26" fill="#A8692F" stroke="${INK}" stroke-width="8"/>
          <circle r="345" fill="#C98C4A" stroke="${INK}" stroke-width="8"/>
          <path d="M-300 -120 Q0 -134 300 -120 M-330 0 Q0 -10 330 0 M-300 120 Q0 132 300 120" stroke="#A86F35" stroke-width="5" fill="none"/>
        </g>
        ${pieSVG()}
      </g>
      <g class="bk-slices" style="display:none">${w.uses}</g>
    </g>

    <g class="bk-oven-front">
      <path fill-rule="evenodd" d="M60 990 L60 520 Q60 130 500 130 Q940 130 940 520 L940 990Z ${archTop}Z" fill="#B5452B" stroke="${INK}" stroke-width="10"/>
      ${bricks}
      <path d="${archTop}" fill="none" stroke="#7E2C19" stroke-width="44" stroke-dasharray="40 7"/>
      <path d="${archTop}" fill="none" stroke="${INK}" stroke-width="8"/>
      <rect x="190" y="896" width="620" height="46" rx="8" fill="#7E2C19" stroke="${INK}" stroke-width="8"/>
      <rect x="430" y="40" width="140" height="110" fill="#9A3A24" stroke="${INK}" stroke-width="10"/>
      <text x="506" y="476" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="96" fill="${INK}">FORNO</text>
      <text x="500" y="470" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="96" fill="#F7EEDB">FORNO</text>
    </g>

    <g class="bk-steam" fill="none" stroke="#F7EEDB" stroke-width="12" stroke-linecap="round" opacity="0">
      <path d="M420 400 q-30 -45 0 -90 q30 -45 0 -90"/>
      <path d="M500 380 q-30 -45 0 -90 q30 -45 0 -90 q-30 -45 0 -90"/>
      <path d="M580 400 q-30 -45 0 -90 q30 -45 0 -90"/>
    </g>

    <g transform="translate(640 250)"><g class="bk-ladle">
      <g class="bk-ladle-tilt" transform="rotate(0)">
        <path d="M86 -4 L330 -300" stroke="${INK}" stroke-width="40" stroke-linecap="round"/>
        <path d="M86 -4 L330 -300" stroke="#C7CDD6" stroke-width="24" stroke-linecap="round"/>
        <circle cx="330" cy="-300" r="22" fill="#C7CDD6" stroke="${INK}" stroke-width="8"/>
        <path d="M-96 0 A96 96 0 0 0 96 0Z" fill="#C7CDD6" stroke="${INK}" stroke-width="9"/>
        <ellipse class="bk-ladle-sauce" transform="translate(-40 6) scale(1 1) translate(40 -6)" cx="0" cy="4" rx="86" ry="20" fill="${SAUCE}" stroke="#8E1F12" stroke-width="4"/>
        <ellipse cx="0" cy="0" rx="96" ry="22" fill="none" stroke="${INK}" stroke-width="8"/>
      </g>
    </g></g>
    <path class="bk-stream" d="M584 322 Q560 440 512 560" fill="none" stroke="${SAUCE}" stroke-width="20" stroke-linecap="round" stroke-dasharray="270" stroke-dashoffset="270"/>
    <g class="bk-drops" fill="${SAUCE}" stroke="#8E1F12" stroke-width="3">
      ${Array.from({ length: 7 }, () => '<path d="M0 -18 C10 -4 12 6 0 12 C-12 6 -10 -4 0 -18Z" transform="translate(584 330)" opacity="0"/>').join('')}
    </g>

    <g transform="translate(300 170)"><g class="bk-bowl">
      <g class="bk-bowl-tilt" transform="rotate(0)">
        <path d="M-70 -30 Q-40 -86 0 -64 Q40 -96 76 -40 Q98 -60 120 -20Z" fill="#F8DA78" stroke="${INK}" stroke-width="6"/>
        <path d="M-130 -20 L130 -20 Q120 90 0 96 Q-120 90 -130 -20Z" fill="#B8733A" stroke="${INK}" stroke-width="9"/>
        <path d="M-112 20 Q0 34 112 20" stroke="#8C5226" stroke-width="6" fill="none"/>
      </g>
    </g></g>

    <g transform="translate(${C.x} ${C.y})">
      <g class="bk-cutter" opacity="0">
        <path d="M14 -14 L190 -190" stroke="${INK}" stroke-width="44" stroke-linecap="round"/>
        <path d="M14 -14 L190 -190" stroke="#E03A23" stroke-width="28" stroke-linecap="round"/>
        <g class="bk-wheel" transform="rotate(0)">
          <circle r="52" fill="#D4D9E0" stroke="${INK}" stroke-width="8"/>
          <path d="M-40 0 H40 M0 -40 V40" stroke="#9AA2AE" stroke-width="6"/>
          <circle r="12" fill="${INK}"/>
        </g>
      </g>
    </g>

    <g class="bk-lid-under">
      <rect x="110" y="200" width="780" height="780" rx="18" fill="#B87D40" stroke="${INK}" stroke-width="10"/>
      <rect x="146" y="236" width="708" height="708" rx="8" fill="none" stroke="#9A6532" stroke-width="5"/>
    </g>
    <g class="bk-lid" opacity="0">
      <rect x="110" y="200" width="780" height="780" rx="18" fill="#E6B26C" stroke="${INK}" stroke-width="10"/>
      <rect x="140" y="230" width="720" height="720" rx="10" fill="none" stroke="#B98244" stroke-width="5" stroke-dasharray="18 12"/>
      <circle cx="500" cy="560" r="232" fill="#E03A23" stroke="${INK}" stroke-width="9"/>
      <circle cx="500" cy="560" r="200" fill="none" stroke="#F7EEDB" stroke-width="5" stroke-dasharray="10 10"/>
      <text x="508" y="598" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="122" fill="${INK}">PINO'S</text>
      <text x="500" y="590" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="122" fill="#F7EEDB">PINO'S</text>
      <text x="500" y="658" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="28" letter-spacing="5" fill="#F7EEDB">PIZZA &amp; RESTAURANT</text>
      <text x="500" y="480" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="26" letter-spacing="6" fill="#F7EEDB">EST. 1995</text>
      <text x="500" y="890" text-anchor="middle" font-family="'Zen Kaku Gothic New', system-ui, sans-serif" font-weight="700" font-size="30" letter-spacing="3" fill="${INK}">WOODBRIDGE, NJ · (732) 634-9304</text>
    </g>
    <g class="bk-stamp" transform="translate(800 260) rotate(14)" opacity="0">
      <rect x="-128" y="-46" width="256" height="92" rx="14" fill="#6BAA3A" stroke="${INK}" stroke-width="8"/>
      <text y="16" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="44" fill="#F7EEDB">HOT!</text>
    </g>
  </svg>`;
}

export function initBake() {
  const hero = document.querySelector('.hero');
  const stage = hero.querySelector('.bake');
  stage.insertAdjacentHTML('afterbegin', stageSVG());
  const cap = hero.querySelector('.bake__cap');
  const num = cap.querySelector('.bake__num');
  const txt = cap.querySelector('.bake__txt');
  const dots = cap.querySelector('.bake__dots');
  dots.innerHTML = STEPS.map(() => '<i></i>').join('');
  const q = (s) => stage.querySelector(s);
  const qa = (s) => [...stage.querySelectorAll(s)];

  // starting state
  gsap.set('.bk-leaf', { autoAlpha: 0 });
  gsap.set(['.bk-oven-back', '.bk-oven-front'], { y: 3200 });
  gsap.set('.bk-ladle', { x: 520, y: -620 });
  gsap.set('.bk-bowl', { x: -560, y: -560 });
  gsap.set('.bk-cutter', { x: 640, y: -420 });
  gsap.set('.bk-lid-under', { scaleY: 0.0001, svgOrigin: '500 200' });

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
  tl.fromTo('.cut--shakers', { x: 0, autoAlpha: 1 }, { x: () => -innerWidth * .6, autoAlpha: 0, duration: .7, immediateRender: false }, .05)
    .fromTo('.cut--oil', { x: 0, autoAlpha: 1 }, { x: () => innerWidth * .6, autoAlpha: 0, duration: .7, immediateRender: false }, .05)
    .fromTo('.cut--cutter-r', { y: 0, autoAlpha: 1 }, { y: () => -innerHeight, autoAlpha: 0, duration: .7, immediateRender: false }, .1)
    .fromTo('.cut--cutter-l', { y: 0, autoAlpha: 1 }, { y: () => -innerHeight, autoAlpha: 0, duration: .7, immediateRender: false }, .1)
    .fromTo(['.hero__tag', '.hero__seal'], { scale: 1, autoAlpha: 1 }, { scale: 0, autoAlpha: 0, duration: .45, immediateRender: false }, .05)
    .fromTo('.hero__bottom > *', { y: 0, autoAlpha: 1 }, { y: 30, autoAlpha: 0, duration: .45, immediateRender: false }, .05)
    .fromTo(cap, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .4, immediateRender: false }, .4);

  // 1 — ladle of sauce
  at.sauce = .45;
  tl.to('.bk-ladle', { x: 0, y: 0, duration: .7, ease: 'power3.out' }, .45)
    .to('.bk-ladle-tilt', { attr: { transform: 'rotate(-50)' }, duration: .45 }, 1.1)
    .to('.bk-stream', { strokeDashoffset: 0, duration: .35, ease: 'none' }, 1.4)
    .to('.bk-ladle-sauce', { attr: { transform: 'translate(-40 6) scale(.25 .4) translate(40 -6)' }, duration: 1.1, ease: 'none' }, 1.45)
    .to('.bk-sauce', { attr: { transform: 'rotate(0) scale(1)' }, duration: 1.2, ease: 'power1.out' }, 1.6)
    .to('.bk-flour', { autoAlpha: 0, duration: .8 }, 1.7);
  qa('.bk-drops path').forEach((d, i) => {
    const t = 1.55 + i * .17, x = between(-60, 40);
    tl.set(d, { opacity: 1 }, t)
      .fromTo(d, { x: 584, y: 330, scale: .6 }, { x: 512 + x, y: 560 + between(-30, 40), scale: 1.1, duration: .32, ease: 'power2.in', immediateRender: false }, t)
      .to(d, { opacity: 0, duration: .06 }, t + .32);
  });
  tl.to('.bk-stream', { strokeDashoffset: -270, duration: .3, ease: 'none' }, 2.6)
    .to('.bk-ladle-tilt', { attr: { transform: 'rotate(0)' }, duration: .3 }, 2.7)
    .to('.bk-ladle', { x: 560, y: -640, duration: .55, ease: 'power3.in' }, 2.85);

  // 2 — cheese from the bowl
  at.cheese = 3.3;
  tl.to('.bk-bowl', { x: 0, y: 0, duration: .55, ease: 'power3.out' }, 3.3)
    .to('.bk-bowl-tilt', { attr: { transform: 'rotate(38)' }, duration: .35 }, 3.8);
  qa('.bk-shred').forEach((s, i) => {
    const t = 3.95 + (i / 150) * 1.05;
    const x = +s.dataset.x, y = +s.dataset.y, r = +s.dataset.r;
    const sx = (-110 + between(-50, 70)).toFixed(0), sy = (-400 + between(-20, 20)).toFixed(0);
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
    .to('.bk-carrier', { attr: { transform: 'translate(0 205) scale(.66 .2)' }, duration: .7 }, 6.45)
    .to('.bk-flames', { attr: { transform: 'translate(330 900) scale(1 1.3)' }, duration: .1, repeat: 9, yoyo: true, ease: 'sine.inOut' }, 6.9)
    .to('.bk-melt', { opacity: 1, duration: .8 }, 7.0)
    .to('.bk-shreds', { opacity: .5, duration: .8 }, 7.0)
    .to('.bk-baked', { opacity: 1, duration: .8 }, 7.0)
    .to('.bk-spots', { opacity: 1, duration: .8 }, 7.1);

  // 4 — out of the oven, onto the table
  at.out = 8.0;
  tl.to('.bk-carrier', { attr: { transform: 'translate(0 0) scale(1 1)' }, duration: .7, ease: 'power3.out' }, 8.0)
    .to('.bk-table', { opacity: 1, duration: .4 }, 8.55)
    .to(['.bk-oven-back', '.bk-oven-front'], { y: 3200, duration: .6, ease: 'power3.in' }, 8.55)
    .to('.bk-peel', { attr: { transform: 'translate(260 2900) rotate(14)' }, duration: .6, ease: 'power3.in' }, 9.0)
    .fromTo('.bk-steam', { opacity: 0, y: 30 }, { opacity: .9, y: -10, duration: .5, immediateRender: false }, 8.7)
    .to('.bk-steam', { opacity: 0, y: -60, duration: .4 }, 9.6);
  qa('.bk-leaf').forEach((l, i) => {
    tl.fromTo(l, { autoAlpha: 0, y: -260 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, 9.15 + i * .08);
  });

  // 5 — slice: the cutter rolls along four lines through the middle
  at.slice = 9.9;
  const cuts = qa('.bk-cut');
  tl.to('.bk-cutter', { opacity: 1, duration: .1 }, 9.9);
  [90, 0, 45, 135].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180, x = Math.cos(a) * (R + 30), y = Math.sin(a) * (R + 30);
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
    tl.to(s, { x: Math.cos(a) * 26, y: Math.sin(a) * 26, duration: .35, ease: 'back.out(2)' }, 12.5);
  });

  // 6 — box it up
  at.box = 13.0;
  tl.to('.bk-boxbase', { opacity: 1, duration: .35 }, 13.0)
    .fromTo('.bk-boxbase', { scale: 1.15, svgOrigin: '500 590' }, { scale: 1, svgOrigin: '500 590', duration: .4, ease: 'back.out(1.6)', immediateRender: false }, 13.0)
    .fromTo('.bk-lid-under', { scaleY: 0.0001, svgOrigin: '500 200' }, { scaleY: -0.5, svgOrigin: '500 200', duration: .35, ease: 'power2.out', immediateRender: false }, 13.1)
    .to('.bk-table', { opacity: .85, duration: .3 }, 13.1);
  qa('.bk-slice').forEach((s) => tl.to(s, { x: 0, y: 0, duration: .3 }, 13.45));
  tl.to('.bk-lid-under', { scaleY: -0.0001, svgOrigin: '500 200', duration: .3, ease: 'power1.in' }, 13.85)
    .set('.bk-lid', { opacity: 1 }, 14.15)
    .fromTo('.bk-lid', { scaleY: 0.0001, svgOrigin: '500 200' }, { scaleY: 1, svgOrigin: '500 200', duration: .35, ease: 'power2.out', immediateRender: false }, 14.15)
    .fromTo('.bk-stamp', { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2.5)', immediateRender: false }, 14.6)
    .fromTo('.bk-steam', { opacity: 0, y: -40 }, { opacity: .9, y: -120, duration: .5, immediateRender: false }, 14.6)
    .to(cap, { autoAlpha: 0, y: 20, duration: .3 }, 14.7)
    .fromTo('.hero__bottom > *', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, immediateRender: false }, 14.8)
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
    gsap.set(['.hero__bottom > *', '.hero__tag', '.hero__seal', '.cut'], { clearProps: 'transform,opacity,visibility' });
    cap.hidden = true;
  }
  return tl;
}
