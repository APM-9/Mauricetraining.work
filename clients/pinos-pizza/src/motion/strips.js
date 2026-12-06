// Builds the running strips: "Name|image" items, duplicated so a CSS translateX(-50%) loops seamlessly.
export function buildStrips() {
  document.querySelectorAll('.strip[data-items]').forEach((strip) => {
    const items = strip.dataset.items.split(';').map((s) => s.split('|'));
    const group = () => {
      const g = document.createElement('div');
      g.className = 'strip__group';
      for (let k = 0; k < 2; k++) {
        for (const [name, img] of items) {
          const it = document.createElement('span');
          it.className = 'strip__item';
          it.textContent = name;
          if (img) {
            const i = new Image();
            i.src = `./img/${img}.svg`; i.alt = ''; i.loading = 'lazy';
            it.append(i);
          }
          g.append(it);
        }
      }
      return g;
    };
    const track = document.createElement('div');
    track.className = 'strip__track';
    track.append(group(), group());
    strip.append(track);
  });
}
