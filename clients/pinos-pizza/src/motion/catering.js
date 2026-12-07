// Catering: the three package cards pop in when the section arrives.
import { gsap } from 'gsap';
import { reduced } from './env.js';

export function initCatering() {
  if (reduced) return;
  gsap.from('.pack', {
    y: 80, scale: .85, autoAlpha: 0, duration: .8, stagger: .12, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.cater__packs', start: 'top 85%' },
  });
}
