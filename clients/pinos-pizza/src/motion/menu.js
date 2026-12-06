// Menu: pinned; the cards cross right-to-left in front of the giant word, swaying as they go.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isMobile, reduced } from './env.js';

export function initMenu() {
  const sec = document.querySelector('.menu');
  const row = sec.querySelector('.menu__row');
  const cards = [...row.children];
  const startX = () => (isMobile() ? (innerWidth - cards[0].offsetWidth) / 2 : innerWidth * .78);
  const endX = () => (isMobile() ? innerWidth - row.scrollWidth - (innerWidth - cards[0].offsetWidth) / 2 : -row.scrollWidth + innerWidth * .2);
  const dist = () => startX() - endX();

  gsap.fromTo(row, { x: startX }, {
    x: endX, ease: 'none',
    scrollTrigger: {
      trigger: sec, start: 'top top', end: () => `+=${dist() * (isMobile() ? 1.2 : 0.9)}`,
      pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (reduced) return;
        cards.forEach((c, i) => gsap.set(c, { rotation: (i % 2 ? 4 : -4) + Math.sin(self.progress * Math.PI * 5 + i * 1.3) * 3.5, y: Math.cos(self.progress * Math.PI * 4 + i) * 14 }));
      },
    },
  });
  cards.forEach((c, i) => gsap.set(c, { rotation: i % 2 ? 4 : -4 }));
  gsap.from('.menu__word', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
}
