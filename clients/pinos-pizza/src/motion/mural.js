// Pizza wall: polaroids drop in spinning once their (lazy) photos are decoded; drag with a mouse.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, finePointer } from './env.js';

export function initMural() {
  const wall = document.querySelector('.wall');
  const cards = [...wall.querySelectorAll('.polaroid')];
  const imgs = cards.map((c) => c.querySelector('img'));
  let decoded = null;
  const decodeAll = () => decoded ??= Promise.race([
    Promise.all(imgs.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })),
    new Promise((r) => setTimeout(r, 1500)),
  ]);

  ScrollTrigger.create({ trigger: wall, start: () => `top bottom+=${innerHeight * 1.5}`, once: true, onEnter: decodeAll });

  if (!reduced) {
    gsap.set(cards, { autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: wall, start: 'top 70%', once: true,
      onEnter: () => decodeAll().then(() => {
        gsap.fromTo(cards, { autoAlpha: 0, y: -innerHeight * .8, rotation: () => gsap.utils.random(-50, 50) },
          { autoAlpha: 1, y: 0, rotation: 0, duration: 1.1, stagger: .09, ease: 'bounce.out' });
      }),
    });
  }
  if (finePointer) cards.forEach(drag);

  let z = 10;
  function drag(card) {
    let s = null;
    card.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || innerWidth <= 760) return;
      e.preventDefault();
      card.setPointerCapture(e.pointerId);
      card.style.zIndex = ++z;
      card.classList.add('is-dragging');
      s = { px: e.clientX, py: e.clientY, x: gsap.getProperty(card, 'x'), y: gsap.getProperty(card, 'y') };
      gsap.to(card, { scale: 1.06, rotation: 0, duration: .2 });
    });
    card.addEventListener('pointermove', (e) => {
      if (!s) return;
      gsap.set(card, { x: s.x + e.clientX - s.px, y: s.y + e.clientY - s.py });
    });
    const up = () => {
      if (!s) return;
      s = null; card.classList.remove('is-dragging');
      gsap.to(card, { scale: 1, rotation: gsap.utils.random(-9, 9), duration: .6, ease: 'back.out(3)' });
    };
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
  }
}
