"""Poster-style SVG food art for the Pino's site (flat color, thick char outline)."""
import math, random, sys, os
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
CH = "#1A1614"

def blob(cx, cy, r, n, rnd, jitter=0.28):
    pts = []
    for i in range(n):
        a = 2*math.pi*i/n
        rr = r*(1+rnd.uniform(-jitter, jitter))
        pts.append((cx+rr*math.cos(a), cy+rr*math.sin(a)))
    # smooth closed path through points (Catmull-Rom -> bezier)
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f} "
    for i in range(n):
        p0, p1, p2, p3 = pts[i-1], pts[i], pts[(i+1)%n], pts[(i+2)%n]
        c1 = (p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6)
        c2 = (p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        d += f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f} "
    return d + "Z"

def inside(rnd, rmax):
    a = rnd.uniform(0, 2*math.pi); r = rmax*math.sqrt(rnd.random())
    return 300+r*math.cos(a), 300+r*math.sin(a)

def spread(rnd, count, rmax, mind):
    pts = []
    tries = 0
    while len(pts) < count and tries < 4000:
        tries += 1
        p = inside(rnd, rmax)
        if all(math.dist(p, q) > mind for q in pts): pts.append(p)
    return pts

def pizza(name, seed, kind, bg=None, size=600):
    rnd = random.Random(seed)
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="{size}" height="{size}">']
    s.append('<defs><radialGradient id="sh" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs>')
    if bg: s.append(f'<rect width="600" height="600" fill="{bg}"/>')
    crust = "#E7A24E"
    s.append(f'<path d="{blob(300,300,272,40,rnd,0.025)}" fill="{crust}" stroke="{CH}" stroke-width="10"/>')
    for _ in range(26):  # char spots on crust
        a = rnd.uniform(0, 2*math.pi); r = rnd.uniform(246, 266)
        s.append(f'<ellipse cx="{300+r*math.cos(a):.1f}" cy="{300+r*math.sin(a):.1f}" rx="{rnd.uniform(5,12):.1f}" ry="{rnd.uniform(3,7):.1f}" transform="rotate({math.degrees(a)+90:.0f} {300+r*math.cos(a):.1f} {300+r*math.sin(a):.1f})" fill="#8A4A1C" opacity=".75"/>')
    sauce = {"white": "#F3E6C8", "vodka": "#E2795A"}.get(kind, "#C8321E")
    s.append(f'<path d="{blob(300,300,232,36,rnd,0.03)}" fill="{sauce}" stroke="{CH}" stroke-width="5"/>')
    cheese = "#FBE3A0" if kind != "white" else "#FFF6DD"
    if kind == "margherita":
        for (x, y) in spread(rnd, 7, 165, 95):
            s.append(f'<path d="{blob(x,y,rnd.uniform(40,52),10,rnd,0.22)}" fill="#FFF7E6" stroke="{CH}" stroke-width="4"/>')
    else:
        s.append(f'<path d="{blob(300,300,214,30,rnd,0.07)}" fill="{cheese}"/>')
        for _ in range(30):
            x, y = inside(rnd, 195)
            s.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rnd.uniform(6,16):.1f}" ry="{rnd.uniform(4,10):.1f}" fill="#E9B95A" opacity=".55"/>')
    tops = []
    if kind in ("pepperoni", "supreme"):
        for (x, y) in spread(rnd, 13 if kind == "pepperoni" else 8, 180, 62):
            r = rnd.uniform(26, 32)
            tops.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#B5241B" stroke="{CH}" stroke-width="4"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.62:.1f}" fill="#9C1C14"/><ellipse cx="{x-r*.3:.1f}" cy="{y-r*.35:.1f}" rx="{r*.3:.1f}" ry="{r*.16:.1f}" fill="#fff" opacity=".35"/>')
    if kind in ("supreme", "veggie"):
        for (x, y) in spread(rnd, 9, 185, 40):  # peppers
            a = rnd.uniform(0, 180)
            tops.append(f'<path d="M{x-22:.1f},{y:.1f} q22,-20 44,0" fill="none" stroke="#3C8A2E" stroke-width="10" stroke-linecap="round" transform="rotate({a:.0f} {x:.1f} {y:.1f})"/>')
        for (x, y) in spread(rnd, 10, 185, 40):  # olives
            tops.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="11" fill="none" stroke="{CH}" stroke-width="7"/>')
        for (x, y) in spread(rnd, 7, 180, 50):  # mushrooms
            tops.append(f'<path d="M{x-18:.1f},{y:.1f} a18,16 0 0 1 36,0 z M{x-6:.1f},{y:.1f} h12 v14 h-12 z" fill="#E8DCC4" stroke="{CH}" stroke-width="3"/>')
    if kind == "veggie":
        for (x, y) in spread(rnd, 8, 180, 50):
            tops.append(f'<path d="M{x-16:.1f},{y:.1f} a16,16 0 0 1 32,0" fill="none" stroke="#C04A8A" stroke-width="7" stroke-linecap="round"/>')
    if kind == "vodka":
        for (x, y) in spread(rnd, 8, 170, 80):
            tops.append(f'<path d="{blob(x,y,rnd.uniform(30,40),9,rnd,0.22)}" fill="#FFF7E6" stroke="{CH}" stroke-width="4"/>')
    if kind in ("margherita", "white", "pepperoni", "vodka"):
        n = {"margherita": 7, "white": 6, "pepperoni": 4, "vodka": 6}[kind]
        for (x, y) in spread(rnd, n, 175, 70):
            a = rnd.uniform(0, 360)
            tops.append(f'<g transform="rotate({a:.0f} {x:.1f} {y:.1f})"><path d="M{x-30:.1f},{y:.1f} Q{x:.1f},{y-22:.1f} {x+30:.1f},{y:.1f} Q{x:.1f},{y+22:.1f} {x-30:.1f},{y:.1f}Z" fill="#3E9B34" stroke="{CH}" stroke-width="3.5"/><path d="M{x-24:.1f},{y:.1f} H{x+24:.1f}" stroke="#2A6E24" stroke-width="2.5"/></g>')
    if kind == "white":
        for (x, y) in spread(rnd, 14, 190, 30):
            tops.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(5,9):.1f}" fill="#F2C94C" stroke="{CH}" stroke-width="2"/>')
    if kind == "cheese":
        for _ in range(16):
            x, y = inside(rnd, 190)
            tops.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rnd.uniform(10,22):.1f}" ry="{rnd.uniform(7,13):.1f}" fill="#D9932F" opacity=".6"/>')
    s += tops
    for _ in range(50):  # oregano flecks
        x, y = inside(rnd, 215)
        s.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="3" height="3" fill="#2E5A1C" opacity=".6"/>')
    s.append('<circle cx="300" cy="300" r="272" fill="url(#sh)"/>')
    # slice cuts
    for k in range(4):
        a = math.radians(22 + k*45)
        s.append(f'<line x1="{300-262*math.cos(a):.1f}" y1="{300-262*math.sin(a):.1f}" x2="{300+262*math.cos(a):.1f}" y2="{300+262*math.sin(a):.1f}" stroke="{CH}" stroke-width="3" opacity=".35"/>')
    s.append('</svg>')
    open(os.path.join(OUT, name), "w").write("\n".join(s))

def peel():
    rnd = random.Random(7)
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 780"><defs><clipPath id="pc"><circle cx="420" cy="380" r="340"/></clipPath></defs>']
    s.append(f'<rect x="560" y="430" width="300" height="72" rx="30" transform="rotate(32 560 430)" fill="#B87A3C" stroke="{CH}" stroke-width="10"/>')
    s.append(f'<circle cx="420" cy="380" r="345" fill="#C98C4A" stroke="{CH}" stroke-width="10"/>')
    for i in range(9):
        y = 90 + i*68
        s.append(f'<path clip-path="url(#pc)" d="M{110+rnd.uniform(0,40):.0f},{y} q300,{rnd.uniform(-14,14):.0f} 620,0" stroke="#A86F35" stroke-width="4" fill="none" opacity=".7"/>')
    s.append(f'<circle cx="420" cy="380" r="345" fill="none" stroke="{CH}" stroke-width="10"/>')
    s.append('')
    s.append('</svg>')
    # inline pizza instead of <image> so it works as <img>
    pz = open(os.path.join(OUT, "pizza-pepperoni.svg")).read()
    inner = pz.split(">", 1)[1].rsplit("</svg>", 1)[0]
    s[-2] = f'<svg x="120" y="80" width="600" height="600" viewBox="0 0 600 600">{inner}</svg>'
    open(os.path.join(OUT, "hero-pizza.svg"), "w").write("\n".join(s))

def cutter():
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 640">
<rect x="78" y="250" width="64" height="360" rx="30" fill="#C4241D" stroke="{CH}" stroke-width="9"/>
<rect x="92" y="290" width="12" height="290" rx="6" fill="#fff" opacity=".25"/>
<rect x="88" y="226" width="44" height="40" rx="6" fill="#9AA3AE" stroke="{CH}" stroke-width="8"/>
<path d="M110 230 L110 150" stroke="{CH}" stroke-width="22" stroke-linecap="round"/>
<path d="M110 230 L110 150" stroke="#B8C1CB" stroke-width="10" stroke-linecap="round"/>
<circle cx="110" cy="110" r="96" fill="#D5DCE3" stroke="{CH}" stroke-width="9"/>
<circle cx="110" cy="110" r="76" fill="none" stroke="#9AA3AE" stroke-width="6"/>
<path d="M60 70 A66 66 0 0 1 150 52" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
<circle cx="110" cy="110" r="18" fill="#8B949E" stroke="{CH}" stroke-width="7"/>
<circle cx="110" cy="590" r="10" fill="{CH}"/>
</svg>'''
    open(os.path.join(OUT, "cutter.svg"), "w").write(s)

def shakers():
    rnd = random.Random(3)
    flakes = "".join(f'<rect x="{rnd.uniform(70,250):.0f}" y="{rnd.uniform(120,190):.0f}" width="{rnd.uniform(4,9):.0f}" height="{rnd.uniform(3,6):.0f}" fill="{rnd.choice(["#C4241D","#E5322B","#F2C94C","#7A1410"])}" transform="rotate({rnd.uniform(0,180):.0f} 160 160)"/>' for _ in range(90))
    parm = "".join(f'<circle cx="{rnd.uniform(330,510):.0f}" cy="{rnd.uniform(130,200):.0f}" r="{rnd.uniform(3,6):.0f}" fill="#FFF7E0"/>' for _ in range(70))
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 330">
<rect x="10" y="40" width="580" height="270" rx="135" fill="#F7EEDB" stroke="{CH}" stroke-width="9"/>
<circle cx="160" cy="165" r="110" fill="#fff" stroke="{CH}" stroke-width="8"/>
<circle cx="160" cy="165" r="88" fill="#8E1B12"/>{flakes}
<circle cx="430" cy="165" r="110" fill="#fff" stroke="{CH}" stroke-width="8"/>
<circle cx="430" cy="165" r="88" fill="#E8D7A8"/>{parm}
</svg>'''
    open(os.path.join(OUT, "shakers.svg"), "w").write(s)

def oil():
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 520">
<rect x="82" y="20" width="56" height="70" rx="10" fill="{CH}"/>
<path d="M90 90 h40 v60 q60 30 60 110 v210 q0 30 -30 30 h-100 q-30 0 -30 -30 v-210 q0 -80 60 -110z" fill="#E36B1E" stroke="{CH}" stroke-width="9"/>
<path d="M45 300 h130 v150 h-130z" fill="#F7EEDB" stroke="{CH}" stroke-width="6"/>
<text x="110" y="355" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="30" fill="#C4241D">HOT</text>
<text x="110" y="395" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="30" fill="{CH}">OIL</text>
<path d="M60 200 q10 -40 40 -60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/>
</svg>'''
    open(os.path.join(OUT, "oil.svg"), "w").write(s)

def stone():
    pz = open(os.path.join(OUT, "pizza-supreme.svg")).read()
    inner = pz.split(">", 1)[1].rsplit("</svg>", 1)[0]
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720">
<circle cx="360" cy="360" r="345" fill="#4A4744" stroke="{CH}" stroke-width="10"/>
<circle cx="360" cy="360" r="320" fill="none" stroke="#6A6662" stroke-width="5" stroke-dasharray="2 18"/>
<svg x="45" y="45" width="630" height="630" viewBox="0 0 600 600">{inner}</svg>
</svg>'''
    open(os.path.join(OUT, "pizza-stone.svg"), "w").write(s)

def square(name, seed, kind, thick=True):
    rnd = random.Random(seed)
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">']
    s.append('<defs><linearGradient id="sq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>')
    m = 46 if thick else 40
    s.append(f'<rect x="{m}" y="{m}" width="{600-2*m}" height="{600-2*m}" rx="34" fill="#E7A24E" stroke="{CH}" stroke-width="10"/>')
    for _ in range(30):
        x, y = rnd.uniform(m+8, 600-m-8), rnd.choice([rnd.uniform(m+6, m+22), rnd.uniform(600-m-22, 600-m-6)])
        if rnd.random() < .5: x, y = y, x
        s.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rnd.uniform(5,11):.0f}" ry="{rnd.uniform(3,6):.0f}" fill="#8A4A1C" opacity=".7"/>')
    i = m + (32 if thick else 22)
    if kind == "nona":
        s.append(f'<rect x="{i}" y="{i}" width="{600-2*i}" height="{600-2*i}" rx="18" fill="#C8321E" stroke="{CH}" stroke-width="5"/>')
        for (x, y) in [(170,170),(330,150),(440,250),(230,320),(400,420),(170,450),(300,470)]:
            s.append(f'<path d="{blob(x,y,rnd.uniform(34,44),10,rnd,0.22)}" fill="#FFF7E6" stroke="{CH}" stroke-width="4"/>')
        for _ in range(9):
            x, y, a = rnd.uniform(i+30, 600-i-30), rnd.uniform(i+30, 600-i-30), rnd.uniform(0, 360)
            s.append(f'<g transform="rotate({a:.0f} {x:.0f} {y:.0f})"><path d="M{x-26:.0f},{y:.0f} Q{x:.0f},{y-19:.0f} {x+26:.0f},{y:.0f} Q{x:.0f},{y+19:.0f} {x-26:.0f},{y:.0f}Z" fill="#3E9B34" stroke="{CH}" stroke-width="3.5"/></g>')
        for _ in range(60):
            s.append(f'<circle cx="{rnd.uniform(i,600-i):.0f}" cy="{rnd.uniform(i,600-i):.0f}" r="2.2" fill="#FFF3D6" opacity=".9"/>')
    else:
        s.append(f'<rect x="{i}" y="{i}" width="{600-2*i}" height="{600-2*i}" rx="18" fill="#C8321E" stroke="{CH}" stroke-width="5"/>')
        s.append(f'<rect x="{i+10}" y="{i+10}" width="{600-2*i-20}" height="{600-2*i-20}" rx="40" fill="#FBE3A0"/>')
        for _ in range(34):
            s.append(f'<ellipse cx="{rnd.uniform(i+20,600-i-20):.0f}" cy="{rnd.uniform(i+20,600-i-20):.0f}" rx="{rnd.uniform(8,18):.0f}" ry="{rnd.uniform(5,11):.0f}" fill="#D9932F" opacity=".55"/>')
    for _ in range(50):
        s.append(f'<rect x="{rnd.uniform(i,600-i):.0f}" y="{rnd.uniform(i,600-i):.0f}" width="3" height="3" fill="#2E5A1C" opacity=".6"/>')
    s.append(f'<rect x="{m}" y="{m}" width="{600-2*m}" height="{600-2*m}" rx="34" fill="url(#sq)"/>')
    for k in (1, 2):
        c = m + (600-2*m)*k/3
        s.append(f'<line x1="{c:.0f}" y1="{m+8}" x2="{c:.0f}" y2="{600-m-8}" stroke="{CH}" stroke-width="3" opacity=".3"/><line x1="{m+8}" y1="{c:.0f}" x2="{600-m-8}" y2="{c:.0f}" stroke="{CH}" stroke-width="3" opacity=".3"/>')
    s.append('</svg>')
    open(os.path.join(OUT, name), "w").write("\n".join(s))

kinds = [("pepperoni", 11), ("cheese", 12), ("supreme", 14), ("white", 16), ("vodka", 17)]
for k, sd in kinds:
    pizza(f"pizza-{k}.svg", sd, k)
peel(); cutter(); shakers(); oil(); stone()
square("pizza-sicilian.svg", 21, "sicilian"); square("pizza-nona.svg", 22, "nona", thick=False)
print("ok", sorted(os.listdir(OUT)))
