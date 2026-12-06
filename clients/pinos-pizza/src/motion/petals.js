// Falling basil leaves / flour flakes in three canvas layers around the giant name and the pizza.
import { reduced, isMobile } from './env.js';

const LAYERS = [
  { sel: '.petals--back', count: 26, size: [5, 9], speed: [18, 32], color: '#C02E1A', backColor: '#A82614' },
  { sel: '.petals--mid', count: 16, size: [8, 13], speed: [30, 52], color: '#6BAA3A', backColor: '#4C8326' },
  { sel: '.petals--front', count: 7, size: [12, 18], speed: [60, 95], color: '#F7EEDB', backColor: '#DCCBA6' },
];

export function initPetals() {
  if (reduced) return;
  const hero = document.querySelector('.hero');
  const layers = LAYERS.map((cfg) => {
    const c = hero.querySelector(cfg.sel);
    return { cfg, c, ctx: c.getContext('2d'), parts: [] };
  });
  const rand = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0, dpr = 1;
  const make = (cfg, anywhere) => ({
    x: rand(-w * .1, w), y: anywhere ? rand(-h, h) : rand(-h * .25, -20),
    s: rand(...cfg.size), v: rand(...cfg.speed), drift: rand(.25, .45),
    rot: rand(0, Math.PI * 2), vr: rand(-1.2, 1.2), flip: rand(0, Math.PI * 2), vf: rand(1.2, 2.8),
    sway: rand(0, Math.PI * 2),
  });
  const resize = () => {
    w = hero.clientWidth; h = hero.clientHeight; dpr = Math.min(devicePixelRatio, 2);
    for (const L of layers) {
      L.c.width = w * dpr; L.c.height = h * dpr;
      const n = Math.round(L.cfg.count * (isMobile() ? .5 : 1));
      L.parts = Array.from({ length: n }, () => make(L.cfg, true));
    }
  };
  resize();
  addEventListener('resize', resize);

  let running = false, last = 0, raf = 0;
  const draw = (t) => {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    for (const L of layers) {
      const { ctx, cfg } = L;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of L.parts) {
        p.y += p.v * dt; p.sway += dt; p.x += (p.v * p.drift + Math.sin(p.sway) * 12) * dt;
        p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (p.y > h + 30 || p.x > w + 30) Object.assign(p, make(cfg, false));
        const fy = Math.cos(p.flip);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, fy);
        ctx.fillStyle = fy < 0 ? cfg.backColor : cfg.color;
        ctx.beginPath();
        ctx.moveTo(-p.s, 0);
        ctx.quadraticCurveTo(0, -p.s * .7, p.s, 0);
        ctx.quadraticCurveTo(0, p.s * .7, -p.s, 0);
        ctx.fill();
        ctx.restore();
      }
    }
    raf = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(draw); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }).observe(hero);
}
