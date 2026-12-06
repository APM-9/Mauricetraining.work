// "A day at Pino's": pinned for 3 screens, four hours. Colors per hour, pills, and
// one-hour-per-gesture wheel scrolling down (free scrolling up). Touch uses ScrollTrigger snap.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis, addWheelHook } from './smooth.js';

const HOURS = [
  { bg: '#1F3263', fg: '#F7EEDB' }, // 9 AM  night
  { bg: '#F7EEDB', fg: '#E03A23' }, // 11 AM dough (tomato text)
  { bg: '#6BAA3A', fg: '#F7EEDB' }, // 12 PM basil
  { bg: '#1A1614', fg: '#F7EEDB' }, // 10 PM char
];
const STOPS = [0, 1 / 3, 2 / 3, 1];

export function initDay() {
  const sec = document.querySelector('.day');
  const hours = sec.querySelectorAll('.day__hour');
  const copies = sec.querySelectorAll('.day__copy');
  const pairs = sec.querySelectorAll('.day__pair');
  const pills = sec.querySelectorAll('.day__pills button');
  const nav = document.querySelector('.nav');
  const coarse = matchMedia('(pointer: coarse)').matches;

  gsap.set(sec, { backgroundColor: HOURS[0].bg, color: HOURS[0].fg });
  [hours, copies].forEach((list) => list.forEach((el, i) => i && gsap.set(el, { yPercent: 110, autoAlpha: 0 })));
  pairs.forEach((p, i) => i && gsap.set(p.children, { autoAlpha: 0, rotation: -28, xPercent: 60, filter: 'blur(10px)' }));

  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 } });
  for (let i = 1; i < 4; i++) {
    const at = i - 1 + 0.15;
    tl.to(sec, { backgroundColor: HOURS[i].bg, color: HOURS[i].fg, duration: .7 }, at)
      .to([hours[i - 1], copies[i - 1]], { yPercent: -110, autoAlpha: 0, duration: .5 }, at)
      .fromTo([hours[i], copies[i]], { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .55 }, at + .2)
      .to(pairs[i - 1].children, { rotation: 30, xPercent: -70, autoAlpha: 0, filter: 'blur(10px)', duration: .6, stagger: .06 }, at)
      .fromTo(pairs[i].children, { rotation: -28, xPercent: 60, autoAlpha: 0, filter: 'blur(10px)' },
        { rotation: 0, xPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: .6, stagger: .06 }, at + .15);
  }
  tl.to({}, { duration: .15 }, 2.85); // keep total length 3 so stops land at thirds

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    pills.forEach((b, k) => b.classList.toggle('is-active', k === i));
  };
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => `+=${innerHeight * 3}`,
    pin: true, scrub: true, animation: tl, invalidateOnRefresh: true,
    snap: coarse ? { snapTo: STOPS, duration: { min: .3, max: .8 }, ease: 'power2.inOut' } : false,
    onUpdate: (self) => setActive(Math.round(self.progress * 3)),
  });
  // While 10 PM (char background) sits behind the nav, the char "Order now" button gets a cream border.
  ScrollTrigger.create({
    start: () => st.start + (st.end - st.start) * (2.5 / 3),
    end: () => st.end + innerHeight - nav.offsetHeight / 2,
    toggleClass: { targets: nav, className: 'nav--dark' },
    invalidateOnRefresh: true,
  });
  setActive(0);

  const stopY = (i) => st.start + (st.end - st.start) * STOPS[i];
  pills.forEach((b, i) => b.addEventListener('click', () => lenis.scrollTo(stopY(i), { duration: 1.1 })));

  // ---- one hour per wheel gesture (down only) ----
  let lastT = 0, lastAbs = 0, animating = false, swallowing = false;
  addWheelHook(({ deltaY, event }) => {
    if (event.type !== 'wheel') return true;
    const now = performance.now();
    const abs = Math.abs(deltaY);
    const newGesture = now - lastT > 250 || abs > lastAbs * 2.2 + 6;
    lastT = now; lastAbs = abs;

    if (deltaY <= 0) { // scrolling up is free
      if (!animating) swallowing = false;
      return animating ? (event.preventDefault(), false) : true;
    }
    if (newGesture && !animating) swallowing = false;

    const y = lenis.animatedScroll;
    const { start, end } = st;
    const inZone = y >= start - 2 && y < end - 2;
    const approaching = y < start - 2 && lenis.targetScroll + deltaY >= start;

    if (!inZone && !approaching) {
      if (swallowing) { event.preventDefault(); return false; } // leftover inertia after 10 PM
      return true;
    }
    event.preventDefault();
    if (animating || swallowing) return false;

    const next = approaching ? start : STOPS.map((_, i) => stopY(i)).find((s) => s > y + 4);
    animating = true; swallowing = true;
    lenis.scrollTo(next, {
      duration: approaching ? .6 : .9, force: true, lock: true,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onComplete: () => { animating = false; },
    });
    return false;
  });
}
