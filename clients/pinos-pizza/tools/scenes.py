"""Poster-style placeholder scenes (day photos, panorama, wall photos). Swap for real photos later."""
import os, sys, random, math
OUT = sys.argv[1]; CH = "#1A1614"
def inner(f):
    return open(os.path.join(OUT, f)).read().split(">", 1)[1].rsplit("</svg>", 1)[0]
def save(n, body, w, h):
    open(os.path.join(OUT, n), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>')
def check(w, h, c1, c2, sz=60, op=1):
    return f'<defs><pattern id="ck" width="{sz*2}" height="{sz*2}" patternUnits="userSpaceOnUse"><rect width="{sz*2}" height="{sz*2}" fill="{c1}"/><rect width="{sz}" height="{sz}" fill="{c2}" opacity="{op}"/><rect x="{sz}" y="{sz}" width="{sz}" height="{sz}" fill="{c2}" opacity="{op}"/></pattern></defs><rect width="{w}" height="{h}" fill="url(#ck)"/>'
W, H = 600, 800
r = random.Random(5)
# 9 AM: dough balls in a tray / flour
def dough():
    b = f'<rect width="{W}" height="{H}" fill="#2B3F73"/>'
    b += f'<rect x="60" y="120" width="480" height="600" rx="24" fill="#9AA3AE" stroke="{CH}" stroke-width="10"/>'
    for i in range(3):
        for j in range(4):
            x, y = 160+i*140, 210+j*140
            b += f'<ellipse cx="{x}" cy="{y}" rx="58" ry="54" fill="#F6E7C8" stroke="{CH}" stroke-width="6"/><ellipse cx="{x-16}" cy="{y-18}" rx="20" ry="10" fill="#fff" opacity=".7"/>'
    for _ in range(160):
        b += f'<circle cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,H):.0f}" r="{r.uniform(1,3):.1f}" fill="#fff" opacity=".6"/>'
    return b
def flour():
    b = f'<rect width="{W}" height="{H}" fill="#F7EEDB"/>'
    b += f'<path d="M150 200 h300 l30 520 h-360z" fill="#EADBB8" stroke="{CH}" stroke-width="10"/>'
    b += f'<path d="M150 200 q150 -60 300 0" fill="#EADBB8" stroke="{CH}" stroke-width="10"/>'
    b += f'<text x="300" y="440" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="64" fill="#C4241D">00</text><text x="300" y="510" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="40" fill="{CH}">FLOUR</text>'
    b += f'<ellipse cx="300" cy="740" rx="260" ry="30" fill="#fff" opacity=".8"/>'
    return b
def tomatoes():
    b = f'<rect width="{W}" height="{H}" fill="#F7EEDB"/>'
    for (x, y) in [(170,230),(330,200),(470,280),(230,400),(400,430),(150,580),(320,600),(480,560)]:
        b += f'<circle cx="{x}" cy="{y}" r="88" fill="#D8301F" stroke="{CH}" stroke-width="8"/><ellipse cx="{x-28}" cy="{y-30}" rx="24" ry="14" fill="#fff" opacity=".45"/><path d="M{x-24} {y-80} l24 14 l24 -14 l-10 22 h-28z" fill="#3E9B34" stroke="{CH}" stroke-width="4"/>'
    return b
def pot():
    b = f'<rect width="{W}" height="{H}" fill="#E8D7B2"/>'
    b += f'<rect x="80" y="330" width="440" height="360" rx="40" fill="#5A5F66" stroke="{CH}" stroke-width="10"/>'
    b += f'<ellipse cx="300" cy="330" rx="220" ry="60" fill="#B5241B" stroke="{CH}" stroke-width="10"/>'
    b += f'<rect x="270" y="80" width="40" height="300" rx="16" fill="#B87A3C" stroke="{CH}" stroke-width="8" transform="rotate(18 290 330)"/>'
    for i in range(3):
        b += f'<path d="M{200+i*90} 250 q-20 -40 0 -80 q20 -40 0 -80" fill="none" stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round"/>'
    return b
def slice_():
    b = check(W, H, "#F7EEDB", "#C4241D", 75)
    b += f'<circle cx="300" cy="420" r="250" fill="#fff" stroke="{CH}" stroke-width="8"/>'
    b += f'<g transform="translate(300 420)"><path d="M-150 -170 Q0 -230 150 -170 L0 200 Z" fill="#FBE3A0" stroke="{CH}" stroke-width="8"/><path d="M-160 -175 Q0 -245 160 -175" fill="none" stroke="#E7A24E" stroke-width="34" stroke-linecap="round"/><path d="M-160 -175 Q0 -245 160 -175" fill="none" stroke="{CH}" stroke-width="6" stroke-dasharray="1 0"/>'
    for (x, y) in [(-60,-110),(50,-120),(0,-40),(-20,50),(40,-50)]:
        b += f'<circle cx="{x}" cy="{y}" r="24" fill="#B5241B" stroke="{CH}" stroke-width="4"/>'
    return b + '</g>'
def storefront():
    b = f'<rect width="{W}" height="{H}" fill="#7DB84A"/>'
    b += f'<rect x="60" y="160" width="480" height="560" fill="#F7EEDB" stroke="{CH}" stroke-width="10"/>'
    for i in range(8):
        c = "#C4241D" if i % 2 == 0 else "#F7EEDB"
        b += f'<path d="M{60+i*60} 160 h60 v70 q-30 30 -60 0z" fill="{c}" stroke="{CH}" stroke-width="6"/>'
    b += f'<rect x="100" y="300" width="230" height="300" fill="#2B3F73" stroke="{CH}" stroke-width="8"/><rect x="360" y="300" width="140" height="420" fill="#5A3A22" stroke="{CH}" stroke-width="8"/>'
    b += f'<text x="215" y="470" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="56" fill="#F2A93B">OPEN</text>'
    return b
def box():
    b = f'<rect width="{W}" height="{H}" fill="#1A1614"/>'
    b += f'<path d="M80 420 h440 v220 h-440z" fill="#E9D3A6" stroke="#F7EEDB" stroke-width="8"/><path d="M80 420 l60 -240 h320 l60 240" fill="#D9BE88" stroke="#F7EEDB" stroke-width="8"/>'
    b += f'<text x="300" y="560" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="58" fill="#C4241D">HOT!</text>'
    for i in range(3):
        b += f'<path d="M{200+i*100} 160 q-20 -40 0 -70 q20 -40 0 -70" fill="none" stroke="#F7EEDB" stroke-width="8" opacity=".5" stroke-linecap="round"/>'
    return b
def neon():
    b = f'<rect width="{W}" height="{H}" fill="#120F1E"/>'
    b += f'<text x="300" y="360" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="120" fill="none" stroke="#FF5A3C" stroke-width="8" style="filter:drop-shadow(0 0 18px #FF5A3C)">PIZZA</text>'
    b += f'<text x="300" y="520" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="100" fill="none" stroke="#7DE07A" stroke-width="7" style="filter:drop-shadow(0 0 18px #7DE07A)">OPEN</text>'
    return b
def sub():
    b = check(W, H, "#F7EEDB", "#3E9B34", 75, .9)
    b += f'<g transform="rotate(-12 300 400)"><rect x="40" y="300" width="520" height="200" rx="90" fill="#D99A4E" stroke="{CH}" stroke-width="10"/>'
    b += f'<path d="M60 390 q60 -40 120 0 t120 0 t120 0 t120 0" fill="none" stroke="#3E9B34" stroke-width="22" stroke-linecap="round"/>'
    b += f'<path d="M60 410 h480" stroke="#C4241D" stroke-width="26" stroke-linecap="round"/><path d="M70 432 h460" stroke="#F2C94C" stroke-width="16" stroke-linecap="round"/>'
    b += f'<path d="M50 400 q250 -170 500 0" fill="#E7A24E" stroke="{CH}" stroke-width="10"/>'
    for x in (160, 260, 360, 460):
        b += f'<path d="M{x-22} 352 l44 -20" stroke="#B87A3C" stroke-width="7" stroke-linecap="round"/>'
    return b + '</g>'
def soda():
    b = f'<rect width="{W}" height="{H}" fill="#E8D7B2"/>'
    b += f'<path d="M170 230 h260 l-30 470 h-200z" fill="#C4241D" stroke="{CH}" stroke-width="10"/><rect x="150" y="190" width="300" height="50" rx="14" fill="#F7EEDB" stroke="{CH}" stroke-width="9"/>'
    b += f'<rect x="320" y="60" width="26" height="150" rx="10" fill="#F7EEDB" stroke="{CH}" stroke-width="7" transform="rotate(12 333 200)"/><path d="M190 420 h220" stroke="#F7EEDB" stroke-width="22"/>'
    return b
def pasta():
    b = f'<rect width="{W}" height="{H}" fill="#2B3F73"/>'
    b += f'<circle cx="300" cy="400" r="250" fill="#F7EEDB" stroke="{CH}" stroke-width="10"/><circle cx="300" cy="400" r="190" fill="none" stroke="#D8CBAE" stroke-width="6"/>'
    for k in range(16):
        a = r.uniform(0, 6.28); rr = r.uniform(30, 140)
        x, y = 300 + rr * math.cos(a), 400 + rr * math.sin(a)
        b += f'<path d="M{x-50:.0f} {y:.0f} q25 -30 50 0 t50 0" fill="none" stroke="#F2C94C" stroke-width="12" stroke-linecap="round"/>'
    b += f'<path d="{"M210 380 q90 -70 180 0 q-20 90 -90 80 q-80 0 -90 -80z"}" fill="#C8321E" opacity=".85"/>'
    for (x, y) in [(260, 360), (340, 370), (300, 420)]:
        b += f'<circle cx="{x}" cy="{y}" r="26" fill="#7A3B22" stroke="{CH}" stroke-width="5"/>'
    b += f'<path d="M280 330 q20 -20 40 0 q-20 20 -40 0z" fill="#3E9B34" stroke="{CH}" stroke-width="3"/>'
    return b
def salad():
    b = check(W, H, "#F7EEDB", "#C4241D", 75, .9)
    b += f'<path d="M70 360 h460 q0 230 -230 230 q-230 0 -230 -230z" fill="#F7EEDB" stroke="{CH}" stroke-width="10"/>'
    for k in range(22):
        x, y = r.uniform(110, 490), r.uniform(250, 380)
        b += f'<path d="M{x-34:.0f} {y:.0f} q34 -40 68 0 q-34 30 -68 0z" fill="{r.choice(["#3E9B34", "#6BAA3A", "#2E7D2A"])}" stroke="{CH}" stroke-width="3"/>'
    for (x, y) in [(200, 300), (320, 280), (420, 320), (260, 340)]:
        b += f'<circle cx="{x}" cy="{y}" r="22" fill="#D8301F" stroke="{CH}" stroke-width="4"/>'
    for (x, y) in [(360, 330), (160, 340)]:
        b += f'<circle cx="{x}" cy="{y}" r="13" fill="none" stroke="{CH}" stroke-width="8"/>'
    return b
for n, f in [("day-lunch-1", sub), ("day-lunch-2", soda), ("day-dinner-1", pasta), ("day-dinner-2", salad),
             ("day-open-1", slice_), ("day-open-2", storefront), ("day-late-1", box), ("day-late-2", neon)]:
    save(n + ".svg", f(), W, H)

# panorama 3:1 — oven -> counter -> booths
PW, PH = 3000, 1000
p = f'<rect width="{PW}" height="{PH}" fill="#2A1712"/>'
for i in range(0, PW, 80):  # brick wall
    for j in range(0, 620, 40):
        off = 40 if (j // 40) % 2 else 0
        p += f'<rect x="{i+off}" y="{j}" width="76" height="36" fill="#5B2A1E" opacity=".55"/>'
# oven
p += f'<path d="M180 760 v-330 a250 250 0 0 1 500 0 v330z" fill="#8C8C8C" stroke="{CH}" stroke-width="14"/><path d="M290 760 v-220 a140 140 0 0 1 280 0 v220z" fill="#1A0A06"/>'
p += f'<path d="M330 760 q40 -140 80 -40 q30 -120 70 -10 q30 -100 60 50z" fill="#FF8A2B"/><path d="M370 760 q30 -80 50 -20 q30 -70 50 20z" fill="#FFD25A"/>'
p += f'<rect x="120" y="760" width="620" height="240" fill="#6B4A33" stroke="{CH}" stroke-width="12"/>'
# counter with three cooks
p += f'<rect x="820" y="660" width="1000" height="340" fill="#C4241D" stroke="{CH}" stroke-width="12"/><rect x="800" y="630" width="1040" height="50" fill="#F7EEDB" stroke="{CH}" stroke-width="10"/>'
for k, x in enumerate([980, 1320, 1660]):
    p += f'<circle cx="{x}" cy="430" r="70" fill="#E2A57A" stroke="{CH}" stroke-width="10"/><rect x="{x-60}" y="330" width="120" height="70" rx="20" fill="#fff" stroke="{CH}" stroke-width="8"/><path d="M{x-110} 630 v-90 q0 -80 110 -80 q110 0 110 80 v90z" fill="#F7EEDB" stroke="{CH}" stroke-width="10"/>'
for x in [1150, 1490]:
    p += f'<ellipse cx="{x}" cy="620" rx="110" ry="26" fill="#E7A24E" stroke="{CH}" stroke-width="8"/>'
# menu board
p += f'<rect x="880" y="80" width="880" height="170" fill="{CH}" stroke="#B87A3C" stroke-width="14"/><text x="1320" y="190" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="82" fill="#F7EEDB">SLICES · PIES · TO GO</text>'
# booths
for k, x in enumerate([2000, 2480]):
    p += f'<rect x="{x}" y="520" width="80" height="420" rx="20" fill="#B5241B" stroke="{CH}" stroke-width="10"/><rect x="{x+340}" y="520" width="80" height="420" rx="20" fill="#B5241B" stroke="{CH}" stroke-width="10"/>'
    p += f'<rect x="{x+90}" y="700" width="240" height="40" fill="#F7EEDB" stroke="{CH}" stroke-width="8"/><rect x="{x+195}" y="740" width="30" height="200" fill="{CH}"/>'
    for c in range(6):
        p += f'<rect x="{x+90+c*40}" y="700" width="20" height="40" fill="#C4241D" opacity=".9"/>'
    p += f'<ellipse cx="{x+210}" cy="690" rx="90" ry="18" fill="#E7A24E" stroke="{CH}" stroke-width="6"/>'
for x in [400, 1000, 1660, 2210, 2690]:  # pendant lamps
    p += f'<line x1="{x}" y1="0" x2="{x}" y2="300" stroke="{CH}" stroke-width="6"/><path d="M{x-70} 360 q70 -110 140 0z" fill="#F2A93B" stroke="{CH}" stroke-width="8"/><ellipse cx="{x}" cy="380" rx="140" ry="60" fill="#FFD25A" opacity=".18"/>'
p += f'<rect y="940" width="{PW}" height="60" fill="#1A0F0B"/>'
save("panorama.svg", p, PW, PH)

# wall "customer" photos: pizzas on different tables
tables = [("#F7EEDB", "#C4241D"), ("#2B3F73", "#3A5293"), ("#E8D7B2", "#D2BC8C"), ("#F7EEDB", "#3E9B34"), ("#5A3A22", "#6B4A33"), ("#1A1614", "#2A2522")]
pz = ["pizza-pepperoni", "pizza-nona", "pizza-supreme", "pizza-cheese", "pizza-white", "pizza-vodka"]
for i, ((c1, c2), z) in enumerate(zip(tables, pz)):
    rot = [-12, 8, -4, 15, -9, 5][i]
    b = check(600, 600, c1, c2, 50, .9) + f'<g transform="rotate({rot} 300 300)"><svg x="40" y="60" width="520" height="520" viewBox="0 0 600 600">{inner(z + ".svg")}</svg></g>'
    b += '<rect width="600" height="600" fill="#FFB060" opacity=".08"/>'
    save(f"wall-{i+1}.svg", b, 600, 600)
print("ok")
