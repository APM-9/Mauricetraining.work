// Dining room panorama: the 3:1 picture runs right-to-left while pinned; tags pop via containerAnimation.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './env.js';

export function initPanorama() {
  const sec = document.querySelector('.pano');
  const track = sec.querySelector('.pano__track');
  const overflow = () => Math.max(0, track.offsetWidth - innerWidth);
  const run = gsap.to(track, {
    x: () => -overflow(), ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${overflow()}`, pin: true, scrub: true, invalidateOnRefresh: true },
  });
  sec.querySelectorAll('.pano__tag').forEach((tag) => {
    gsap.from(tag, {
      scale: 0, rotation: -12, autoAlpha: 0, duration: reduced ? 0 : .55, ease: 'back.out(2.4)',
      scrollTrigger: { trigger: tag, containerAnimation: run, start: 'left 85%', toggleActions: 'play none none reverse' },
    });
  });
}
