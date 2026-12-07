"""Procedural, lit pizza textures for the home screen story (src/motion/bake.js).

Each layer is a top-down RGBA image covering plan coordinates -320..320 (the pie has radius 300).
Height maps from fractal noise are lit with a light from the top left, so the layers read as 3D.

    python3 tools/textures.py      # writes public/img/tex/*.webp
"""
from pathlib import Path
import numpy as np
from PIL import Image

N = 1024
U = 640 / N                      # plan units per pixel
OUT = Path(__file__).resolve().parent.parent / 'public' / 'img' / 'tex'
rs = np.random.default_rng(1995)

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
X = (xx - N / 2 + .5) * U
Y = (yy - N / 2 + .5) * U
R = np.hypot(X, Y)
TH = np.arctan2(Y, X)


def fbm(scales, pers=.55):
    out = np.zeros((N, N), np.float32); amp = 1; tot = 0
    for g in scales:
        a = rs.random((g, g)).astype(np.float32)
        out += amp * np.asarray(Image.fromarray(a, 'F').resize((N, N), Image.BICUBIC)); tot += amp; amp *= pers
    out /= tot
    return (out - out.min()) / (out.max() - out.min())


def ring(n=48, amp=1.0):
    """Noise around the circle, -amp..amp, as a function of angle."""
    v = rs.uniform(-1, 1, n)
    t = (TH + np.pi) / (2 * np.pi) * n
    i = np.floor(t).astype(int) % n; f = t - np.floor(t); f = f * f * (3 - 2 * f)
    return amp * (v[i] * (1 - f) + v[(i + 1) % n] * f)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, r):
    k = np.exp(-.5 * (np.arange(-int(3 * r) - 1, int(3 * r) + 2) / r) ** 2); k /= k.sum()
    a = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, a.astype(np.float32))
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, a)


L = np.array([-.45, -.55, .70]); L /= np.linalg.norm(L)
H = L + np.array([0, 0, 1.]); H /= np.linalg.norm(H)


def light(h, k=1.0):
    gy, gx = np.gradient(h / U)
    n = np.stack([-gx * k, -gy * k, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return np.clip(n @ L, 0, 1), np.clip(n @ H, 0, 1)


def mix(a, b, t):
    t = t[..., None]
    return a * (1 - t) + np.asarray(b, np.float32) * t


def save(name, rgb, alpha):
    img = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
    Image.fromarray(img, 'RGBA').resize((768, 768), Image.LANCZOS).save(OUT / f'{name}.webp', quality=84, method=6)


OUT.mkdir(parents=True, exist_ok=True)

# ---- crust geometry, shared by raw and baked -------------------------------------------------
edge = 300 + ring(56, 4.5) + ring(14, 3)
crust_a = smooth(edge + 1.2, edge - 1.2, R)
w = 27 + ring(20, 4)
lump = fbm([6, 12, 24, 48])
rim = np.sqrt(np.clip(1 - ((R - (edge - 25)) / w) ** 2, 0, 1)) * (24 + 9 * lump)
base = 3 + 1.5 * fbm([16, 64, 128])
h_crust = np.maximum(rim, base) + 1.2 * fbm([96, 192, 384])
h_crust = blur(h_crust, 1.2)
lam, spec = light(h_crust, 1.1)
ao = 0.82 + 0.18 * smooth(2, 14, h_crust)  # a little darker where the rim meets the middle

# raw dough
grain = fbm([64, 128, 256])
dough = mix(np.full((N, N, 3), (242, 206, 146), np.float32), (246, 220, 170), smooth(6, 26, h_crust))
dough = mix(dough, (222, 198, 150), (grain - .5).clip(0) * .5)
flour = (fbm([128, 384]) > .74) * (0.4 + 0.6 * fbm([32, 64]))
dough = mix(dough, (252, 250, 244), np.clip(flour, 0, 1) * .8)
save('dough', dough * (0.58 + 0.5 * lam)[..., None] * ao[..., None] + 18 * spec[..., None] ** 8, crust_a)

# baked crust
toast = np.clip(.25 + h_crust / 34 + (lump - .5) * .55, 0, 1)
baked = mix(np.full((N, N, 3), (240, 200, 124), np.float32), (214, 140, 60), smooth(.25, .7, toast))
baked = mix(baked, (152, 80, 32), smooth(.72, 1, toast))
blister = smooth(.68, .8, fbm([30, 60, 120])) * smooth(9, 18, h_crust)
baked = mix(baked, (66, 36, 20), blister * .9)
baked = mix(baked, (228, 170, 92), smooth(14, 2, h_crust) * .5)  # pale under the toppings
lamb, specb = light(h_crust + blister * 4, 1.1)
save('crust', baked * (0.56 + 0.52 * lamb)[..., None] * ao[..., None] + 46 * specb[..., None] ** 14, crust_a)

# ---- sauce --------------------------------------------------------------------------------
s_edge = 251 + ring(40, 6) + ring(9, 4)
s_a = smooth(s_edge + 2, s_edge - 3, R) * (0.88 + 0.12 * smooth(s_edge, s_edge - 16, R))
pulp = blur(fbm([10, 20, 40, 80]), 2)
sauce = mix(np.full((N, N, 3), (172, 28, 16), np.float32), (124, 18, 10), smooth(.55, .2, pulp))
sauce = mix(sauce, (208, 66, 32), smooth(.62, .86, pulp) * .9)
herbs = (fbm([160, 320]) > .83) * smooth(s_edge - 4, s_edge - 20, R)
sauce = mix(sauce, (62, 74, 30), herbs * .85)
h_s = 1.6 * pulp + .35 * fbm([60, 120])
lams, specs = light(blur(h_s, 2.5), 1.4)
save('sauce', sauce * (0.74 + 0.32 * lams)[..., None] + 170 * specs[..., None] ** 60, s_a)

# ---- melted mozzarella with browned bubbles -----------------------------------------------------
c = fbm([12, 24, 48, 96], .5) * .85 + .15 * smooth(250, 100, R)
c_edge = 240 + ring(30, 7)
inside = smooth(c_edge + 2, c_edge - 6, R)
cover = smooth(.33, .40, c) * inside
h_c = blur(cover, 4) * 6 + 1.4 * fbm([40, 80, 160]) * cover
bub = fbm([24, 48, 96])
bubbles = smooth(.58, .72, bub) * cover
dark = smooth(.76, .87, bub) * cover
cheese = mix(np.full((N, N, 3), (252, 236, 180), np.float32), (244, 200, 100), fbm([20, 40]) * .9)
cheese = mix(cheese, (214, 140, 58), bubbles * .8)
cheese = mix(cheese, (138, 72, 28), dark * .8)
grease = smooth(.40, .36, c) * smooth(.28, .34, c) * inside
cheese = mix(cheese, (236, 150, 62), grease * .7)
lamc, specc = light(h_c + bubbles * 3, 1.3)
alpha_c = np.clip(cover + grease * .6, 0, 1)
save('cheese', cheese * (0.66 + 0.42 * lamc)[..., None] + 120 * specc[..., None] ** 30, alpha_c)

print('wrote', sorted(p.name for p in OUT.glob('*.webp')))
