import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './sections/loader.css';
import './sections/nav.css';
import './sections/hero.css';
import './sections/strips.css';
import './sections/day.css';
import './sections/pano.css';
import './sections/menu.css';
import './sections/cater.css';
import './sections/wall.css';
import './sections/closing.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmooth, lenis } from './motion/smooth.js';
import { fit } from './motion/fit.js';
import { buildStrips } from './motion/strips.js';
import { runLoader } from './motion/loader.js';
import { initHero, heroEntrance } from './motion/hero.js';
import { initBake } from './motion/bake.js';
import { initPetals } from './motion/petals.js';
import { initDay } from './motion/day.js';
import { initPanorama } from './motion/panorama.js';
import { initMenu } from './motion/menu.js';
import { initMural } from './motion/mural.js';
import { initClosing } from './motion/closing.js';
import { initHours } from './motion/hours.js';
import { initCatering } from './motion/catering.js';

gsap.registerPlugin(ScrollTrigger);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

async function start() {
  buildStrips();
  initHours();
  initSmooth();
  await document.fonts.ready;
  fit();
  initHero();
  initBake();
  initDay();
  initPanorama();
  initMenu();
  initCatering();
  initMural();
  initClosing();
  initPetals();
  await runLoader();
  document.body.classList.remove('is-loading');
  lenis.start();
  heroEntrance();
  ScrollTrigger.refresh();
}

start();
