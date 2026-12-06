# Pino's Pizza — landing page

A one-page site for Pino's Pizza in a retro pop-poster style: flat colors that change per section, heavy
titles with a hard offset shadow, food art cut out on top, and the restaurant's day told in hours.
Built from the "Shari" restaurant template, re-themed for pizza.

## Run it

```bash
npm install
npm run dev       # http://localhost:5193
npm run build     # outputs dist/ — upload that folder to any static host (Netlify, GitHub Pages, cPanel…)
npm run preview   # serve the built dist/ locally
```

## Still to confirm with Pino's (placeholders)

Everything below is sample content. Replace it in `index.html` unless noted otherwise.

| What | Where it appears | Current placeholder |
|---|---|---|
| Address | Ticket in the footer | 123 Main Street, Your City, ST 00000 |
| Phone | Ticket links | (555) 010-0142 (fake number) |
| Hours | Hero status line + ticket rows | Mon–Thu 11–10, Fri & Sat 11–11, Sun 12–9 |
| Lunch deal | 12 PM copy + ticket | Slice + soda $5 |
| Menu (6 cards) | Menu section | Pepperoni $18.99, Cheese $15.99, Margherita $17.99, Supreme $21.99, Veggie $19.99, White pie $18.99 |
| Day-in-hours facts | "A day at Pino's" | 9 AM dough, 11 AM sauce, 12 PM doors open, 10 PM last slice |
| Instagram handle | Wall captions, closing strip, ticket | @pinospizza |
| Order / delivery links | Every "Order" button (`href="#order"`) | Point to the real online-ordering / DoorDash / Uber Eats URLs |
| Full menu link | "See the full menu" (`href="#full-menu"`) | Point to a menu page or PDF |
| Frame caption | Hero, right edge | "Your neighborhood pizzeria" → city/neighborhood |
| Hero tag | Hero | "Dough made every morning" |
| Logo | Nav pill (text "PINO'S") | Swap for the real logo if they have one |

The pizza wall uses "Your photo here · tag @pinospizza" captions rather than invented customer reviews.
Swap in real customer photos and quotes only with the customer's permission.

## Images

All art is in `public/img/` as poster-style SVG illustrations (made by `tools/art.py` and `tools/scenes.py`; run
with `python3 tools/art.py public/img && python3 tools/scenes.py public/img`). To use photos instead, drop a file in with the **same name** (or change the `src`):

| File | Used for | Shape |
|---|---|---|
| `hero-pizza.svg` | Hero: pizza on a peel, seen from above (cut-out, transparent background) | ~9:8 |
| `cutter.svg` | Hero: the two draggable pizza cutters (one mirrored) | tall, transparent |
| `shakers.svg`, `oil.svg` | Hero: chili flakes & parmesan, chili oil (cut-outs) | transparent |
| `pizza-*.svg` | Menu cards and strip thumbnails | 1:1 |
| `day-*-1/2.svg` | Two photos per hour | 3:4 vertical |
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
  `menu.js`, `mural.js` (polaroid drop + drag), `closing.js` (ticket prints, giant name rises).
- Reduced motion: no opening animation, no hero entrance, no parallax, no petals, no ticket printing,
  strips stop. Pinned sections still move with the scroll.
