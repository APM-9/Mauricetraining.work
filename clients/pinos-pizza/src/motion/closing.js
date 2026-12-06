// Closing: the pizza spins in, the ticket "prints" top to bottom, the giant name rises with scroll.
import { gsap } from 'gsap';
import { reduced } from './env.js';

export function initClosing() {
  const sec = document.querySelector('.closing');
  const name = sec.querySelector('.closing__name');
  const inner = document.createElement('span');
  inner.className = 'closing__name-inner';
  inner.textContent = name.textContent;
  name.textContent = '';
  name.append(inner);

  gsap.fromTo(inner, { yPercent: 75 }, { yPercent: 2, ease: 'none', scrollTrigger: { trigger: name, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  if (reduced) return;
  gsap.from('.closing__pizza', { rotation: -200, x: -innerWidth * .3, autoAlpha: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
  gsap.fromTo('.ticket', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 2.2, ease: 'steps(18)', scrollTrigger: { trigger: '.ticket', start: 'top 80%' } });
}
