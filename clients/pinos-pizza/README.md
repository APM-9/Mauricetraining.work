# Pino's Pizza & Restaurant — landing page

A one-page site for Pino's Pizza & Restaurant (est. 1995, 280 Woodbridge Ave, Woodbridge, NJ) in a retro pop-poster style: flat colors that change per section, heavy
titles with a hard offset shadow, food art cut out on top, and the restaurant's day told in hours.
Built from the "Shari" restaurant template, re-themed for pizza.

## Run it

```bash
npm install
npm run dev       # http://localhost:5193
npm run build     # outputs dist/ — upload that folder to any static host (Netlify, GitHub Pages, cPanel…)
npm run preview   # serve the built dist/ locally
```

## Content

Business details come from Pino's printed menu, catering menu (11/2026) and current website: address, phone,
fax, hours, prices, "Est. 1995", the owner Mark, the Monday lunch specials, the party packages and the three
customer quotes on the pizza wall (John, Michelle, Tony, as published on their site).

- `public/menu.html` shows the printed menu (`public/menu/`).
- `public/catering.html` shows the catering menu (`public/catering/`).

| What | Where to edit |
|---|---|
| Weekly hours | `src/motion/hours.js` (hero "Today, …" line and open/closed dot) **and** the ticket rows in `index.html` |
| The 6 featured pies and prices | Menu cards in `index.html` |
| Day-in-hours text (10 AM / 12 PM / 6 PM / 10 PM) | "A day at Pino's" in `index.html` |
| Phone / address | Nav button, hero button, day text, ticket (`index.html`), `public/menu.html` |
| Full menu | Replace `public/menu/pinos-menu-1.jpg` and `-2.jpg` when the printed menu changes |
| Catering section (packages, tray sizes, sub and platter prices) | "Catering" in `index.html` |
| Catering menu | Replace `public/catering/pinos-catering-1…5.jpg` |
| Lunch specials (12 PM text) | "A day at Pino's" in `index.html`. Only Monday's sheet was available |

### Still to confirm with Pino's

- **Online ordering link.** Their current site (built on bringDat) has "Order Lunch Specials Online". Every
  "Call to order" button dials (732) 634-9304 until we have that ordering link.
- **Lunch sheets change.** `public/lunch.html` shows the Mon–Fri sheets in `public/lunch/lunch-<day>.jpg`.
  Replace those five images when the specials change.
- **Facebook page URL.** The wall captions say "tag Pino's on Facebook". Link to the page once you have its address.
- **Hours conflict.** The printed menu says Mon 10–8:30, Tue–Thu 10–10, Fri 10–11, Sat 11–11, Sun 12–10
  (used on this site). Their current website says Mon–Thu 10–10, Fri–Sat 11–11, Sun 12–10. Confirm with the owner,
  then edit `src/motion/hours.js` and the ticket in `index.html`.
- **Logo.** The nav uses the text "PINO'S". Swap in their logo file if they want it.
- **Wall photos.** Three cards use Pino's own food photos; three still say "Your photo here". Use customer photos only with permission.
- **Photos** in `public/photos/` are cropped from screenshots of their current site, so they are phone resolution.
  Ask for the originals for sharper images.

## Images

All art is in `public/img/` as poster-style SVG illustrations (made by `tools/art.py` and `tools/scenes.py`; run
with `python3 tools/art.py public/img && python3 tools/scenes.py public/img`). To use photos instead, drop a file in with the **same name** (or change the `src`):

| File | Used for | Shape |
|---|---|---|
| `cutter.svg` | Hero: the two draggable pizza cutters (one mirrored) | tall, transparent |
| `shakers.svg`, `oil.svg` | Hero: chili flakes & parmesan, chili oil (cut-outs) | transparent |
| `pizza-*.svg` | Menu cards and strip thumbnails (`pizza-sicilian`, `pizza-nona` are square pies) | 1:1 |
| `day-open/lunch/dinner/late-1/2.svg` | Two pictures per hour | 3:4 vertical |
| `panorama.svg` | Dining room: oven → counter → booths | 3:1 |
| `wall-1…6.svg` | Pizza wall polaroids (phone-style shots) | 1:1 |
| `pizza-stone.svg` | Closing: pizza on a stone (cut-out) | 1:1 |

## How it's built

Vite, no framework. `src/main.js` runs in this order: build the strips → wait for fonts → size the giant
words (`fit.js`) → create the ScrollTriggers → run the opening with scrolling locked → release scrolling,
play the hero entrance, refresh ScrollTrigger.

- `src/styles/tokens.css` — colors (tomato, dough, char, night, crust, basil), fonts, shadows.
- `src/sections/*.css` — one stylesheet per section.
- `src/motion/` — `smooth.js` (Lenis + anchors), `loader.js` (slice assembles), `hero.js` (entrance,
  parallax, draggable cutters with glide), `petals.js` (falling basil/flour, 3 canvas layers),
  `day.js` (pinned hours, one hour per wheel gesture down, free up, touch snap), `panorama.js`,
  `menu.js`, `hours.js` (today's hours), `mural.js` (polaroid drop + drag), `closing.js` (ticket prints, giant name rises).
- Reduced motion: no opening animation, no hero entrance, no parallax, no petals, no ticket printing,
  strips stop. Pinned sections still move with the scroll.

## Home screen story (`src/motion/bake.js`)

The opening screen pins while you scroll through 6.5 screen-heights, and one drawing (inline SVG, built in
`bake.js`) plays out the pizza being made:

1. A ladle pours sauce onto the dough, and it spreads.
2. Mozzarella sprinkles on from a bowl.
3. A peel slides it into the brick oven, where it bakes.
4. It comes out onto a checkered tabletop, steaming, and basil drops on.
5. A cutter rolls through it four times, and the slices spread apart.
6. A Pino's box closes over it, and the HOT! sticker lands.

The pie is seen at an angle (flat things are drawn top-down and squashed by `K` in `bake.js`) with a
thick crust edge and soft shadows. Its surfaces are lit textures in `public/img/tex/` (raw dough, baked
crust, sauce, melted cheese), made by `python3 tools/textures.py` (needs numpy and Pillow); change the
colors or noise there and re-run it.

A caption at the bottom (bottom-left on desktop) shows the step. With reduced motion, nothing pins and the
sliced pie is shown on the table. Step timings are the numbers in the timeline (`at.sauce` …); the pin
length is `innerHeight * 6.5` in the `scrollTrigger` options.
