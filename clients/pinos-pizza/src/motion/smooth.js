// Lenis smooth scroll driven by the GSAP ticker, plus in-page anchor links.
// Other modules can intercept wheel gestures with addWheelHook (used by day.js).
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const hooks = [];
export const addWheelHook = (fn) => hooks.push(fn);
export let lenis;

export function initSmooth() {
  lenis = new Lenis({
    lerp: 0.1,
    virtualScroll: (data) => {
      for (const fn of hooks) if (fn(data) === false) return false;
      return true;
    },
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.4 });
  });
  return lenis;
}
