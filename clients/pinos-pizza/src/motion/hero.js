// Hero: entrance after the opening, scroll parallax, and the draggable pizza cutters.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, finePointer } from './env.js';

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!reduced) {
    hero.querySelectorAll('[data-speed]').forEach((el) => {
      gsap.to(el, {
        y: () => parseFloat(el.dataset.speed) * innerHeight,
        rotation: parseFloat(el.dataset.spin || 0),
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    });
    gsap.to('.hero__name', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.set(['.hero__name span', '.cut', '.hero__tag', '.hero__seal', '.hero__bottom > *'], { autoAlpha: 0 });
  }
  if (finePointer) hero.querySelectorAll('.drag-tool').forEach((t) => draggable(t, hero));
}

export function heroEntrance() {
  if (reduced) return;
  const tl = gsap.timeline();
  tl.fromTo('.hero__name span', { autoAlpha: 0, yPercent: 70 }, { autoAlpha: 1, yPercent: 0, duration: .8, stagger: .07, ease: 'back.out(1.8)' })
    .fromTo('.cut--peel', { autoAlpha: 0, y: -innerHeight * .7, rotation: -40 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.3, ease: 'elastic.out(1, .65)' }, .15)
    .fromTo('.cut--shakers', { autoAlpha: 0, x: -innerWidth * .4 }, { autoAlpha: 1, x: 0, duration: .9, ease: 'power3.out' }, .45)
    .fromTo('.cut--oil', { autoAlpha: 0, x: innerWidth * .3 }, { autoAlpha: 1, x: 0, duration: .9, ease: 'power3.out' }, .5)
    .fromTo('.cut--cutter-r', { autoAlpha: 0, x: innerWidth * .3, y: -80 }, { autoAlpha: 1, x: 0, y: 0, duration: .9, ease: 'power3.out' }, .55)
    .fromTo('.cut--cutter-l', { autoAlpha: 0, x: -innerWidth * .3, y: -60 }, { autoAlpha: 1, x: 0, y: 0, duration: .9, ease: 'power3.out' }, .6)
    .fromTo(['.hero__tag', '.hero__seal'], { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .6, stagger: .12, ease: 'back.out(2.5)' }, .9)
    .fromTo('.hero__bottom > *', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .1, ease: 'power2.out' }, 1);
  return tl;
}

// Drag with the mouse; offset lives in CSS `translate` (GSAP owns `transform`), lift in `scale`.
// On release the cutter keeps the drag's velocity (last 100 ms) and brakes to a stop.
function draggable(el, bounds) {
  const mirrored = el.classList.contains('cut--cutter-l');
  const baseScale = mirrored ? [-1, 1] : [1, 1];
  const pos = { x: 0, y: 0 };
  let start = null, samples = [], glide = null;

  const apply = () => { el.style.translate = `${pos.x}px ${pos.y}px`; };
  const clamp = () => {
    const b = bounds.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = Math.min(0, b.right - cx) + Math.max(0, b.left - cx);
    const dy = Math.min(0, b.bottom - cy) + Math.max(0, b.top - cy);
    if (dx || dy) { pos.x += dx; pos.y += dy; apply(); return true; }
    return false;
  };
  const setLift = (on) => {
    const k = on ? 1.08 : 1;
    el.style.scale = `${baseScale[0] * k} ${baseScale[1] * k}`;
    el.classList.toggle('is-lifted', on);
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    glide?.kill();
    el.setPointerCapture(e.pointerId);
    start = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
    samples = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
    setLift(true);
  });
  el.addEventListener('pointermove', (e) => {
    if (!start) return;
    pos.x = start.x + e.clientX - start.px;
    pos.y = start.y + e.clientY - start.py;
    apply(); clamp();
    const now = performance.now();
    samples.push({ t: now, x: e.clientX, y: e.clientY });
    while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
  });
  const end = (e) => {
    if (!start) return;
    start = null; setLift(false);
    const now = performance.now();
    const first = samples[0], last = samples[samples.length - 1];
    if (!first || now - last.t > 60 || last.t === first.t) return; // mouse already still: stay
    const dt = (last.t - first.t) / 1000;
    const vx = (last.x - first.x) / dt, vy = (last.y - first.y) / dt;
    const speed = Math.hypot(vx, vy);
    if (speed < 40) return;
    const duration = gsap.utils.clamp(.7, 1.4, .7 + speed / 3000);
    const k = duration / 3.2; // distance proportional to speed
    glide = gsap.to(pos, {
      x: pos.x + vx * k, y: pos.y + vy * k, duration, ease: 'power3.out',
      onUpdate: () => { apply(); if (clamp()) glide.kill(); },
    });
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
