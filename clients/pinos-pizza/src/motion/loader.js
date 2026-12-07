// Opening: a pizza slice assembles in four steps, then the screen lifts with a wavy edge.
import { gsap } from 'gsap';
import { reduced } from './env.js';

const steps = ['Stretching the dough…', 'Ladling the sauce…', 'Melting the mozzarella…', 'Mangia!'];

function ready() {
  const imgs = [...document.querySelectorAll('.hero img')];
  return Promise.all([
    document.fonts.ready,
    ...imgs.map((i) => i.decode().catch(() => {})),
    document.querySelector('.bake')?.ready,
  ]);
}

export function runLoader() {
  const el = document.querySelector('.loader');
  const cap = el.querySelector('.loader__caption');
  const q = (s) => el.querySelector(s);
  const minTime = new Promise((r) => setTimeout(r, reduced ? 0 : 2600));

  if (reduced) {
    return Promise.all([ready(), minTime]).then(() => { el.remove(); });
  }

  const tl = gsap.timeline();
  gsap.set(['.ls-crust', '.ls-sauce', '.ls-cheese', '.ls-pep'], { opacity: 0 });
  tl.fromTo('.ls-crust', { opacity: 0, y: 60, scaleY: .4 }, { opacity: 1, y: 0, scaleY: 1, duration: .55, ease: 'back.out(2)' })
    .to('.ls-crust', { scaleY: .94, duration: .12, yoyo: true, repeat: 1 })
    .call(() => (cap.textContent = steps[1]), null, '+=.05')
    .fromTo('.ls-sauce', { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2.4)', transformOrigin: '50% 30%' })
    .call(() => (cap.textContent = steps[2]), null, '+=.1')
    .fromTo('.ls-cheese', { opacity: 0, y: -120 }, { opacity: 1, y: 0, duration: .6, ease: 'bounce.out' })
    .call(() => (cap.textContent = steps[3]), null, '+=.05')
    .fromTo('.ls-pep circle', { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: .45, stagger: .08, ease: 'back.out(3)' }, '<')
    .set('.ls-pep', { opacity: 1 }, '<')
    .to(q('.loader__slice'), { rotation: 5, duration: .12, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '50% 90%' });

  return Promise.all([ready(), minTime, tl]).then(() => new Promise((resolve) => {
    el.classList.add('is-done');
    gsap.to(el, {
      yPercent: -100, y: -70, duration: 1, ease: 'power3.inOut',
      onComplete: () => { el.remove(); },
    });
    setTimeout(resolve, 450); // start the hero entrance while the curtain is lifting
  }));
}
