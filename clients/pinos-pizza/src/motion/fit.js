// Sizes a giant word so its width is an exact fraction of the viewport, in vw (no resize work needed).
export function fit(root = document) {
  root.querySelectorAll('[data-fit]').forEach((el) => {
    const frac = parseFloat(el.dataset.fit);
    el.style.fontSize = '100px';
    const w = el.getBoundingClientRect().width + 5.5; // + the 0.055em hard shadow
    el.style.fontSize = `${(1e4 * frac) / w}vw`;
  });
}
