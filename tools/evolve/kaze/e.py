# 走る馬の影絵をかく。uma(phase, L) → 0..1 の絵(鼻は右)。L は胸から尻までの升の数。python3 e.py で手本の絵 /tmp/kaze/e.png
import numpy as np, math, os
from PIL import Image, ImageDraw
SS = 4
def kado(p, a, l):  # a は真下から前への角(度)
    a = math.radians(a); return (p[0] + l * math.sin(a), p[1] - l * math.cos(a))
def kata(d, a, b, ra, rb, T):  # 太さの変わる棒
    A, B = T(a), T(b); s = T.s; n = 14
    for i in range(n + 1):
        t = i / n; r = (ra + (rb - ra) * t) * s; x = A[0] + (B[0] - A[0]) * t; y = A[1] + (B[1] - A[1]) * t
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)
def key(ks, u):  # 輪になった見本の間を、なめらかに
    n = len(ks); u = (u % 1) * n; i = int(u); t = u - i; p = [ks[(i + j) % n] for j in (-1, 0, 1, 2)]
    return [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3) for a, b, c, e in zip(*p)]
# 前足: 上、下、ひづめ。0 着地 → うしろへ → たたむ → 前へのばす
MAE = [(38, 34, 45), (12, 10, 25), (-16, -24, -30), (-28, -62, -95), (2, -88, -130), (42, -48, -80), (62, 6, -10), (56, 40, 40)]
# 後足: もも、すね、管、ひづめ
ATO = [(52, 2, 30, 50), (28, -18, 16, 30), (2, -40, -4, 5), (-20, -58, -34, -50), (-10, -82, -58, -90), (22, -72, -30, -60), (52, -38, 4, -10), (62, -10, 30, 35)]
def uma(ph, L, W=None, H=None, bx=None, by=None):
    W = W or int(L * 2.0); H = H or int(L * 1.45); im = Image.new("L", (W * SS, H * SS), 0); d = ImageDraw.Draw(im)
    s = L * SS; ox = (bx if bx is not None else W * .47) * SS; oy = (by if by is not None else H * .93) * SS
    w = 2 * math.pi * ph; bob = .035 * math.cos(w + 2.2); pit = math.radians(5 * math.sin(w + .6))
    def T(p):
        return (ox + p[0] * s, oy - p[1] * s)
    T.s = s
    def B(x, y):  # 胴についた点
        y0 = .74; return (x * math.cos(pit) - (y - y0) * math.sin(pit), y0 + bob + x * math.sin(pit) + (y - y0) * math.cos(pit))
    sh, hp = B(.34, .70), B(-.38, .74)
    for o, f in ((.0, 1), (.13, 1)):
        a = key(ATO, ph + o); p = hp; q = kado(p, a[0], .25); r = kado(q, a[1], .25); t = kado(r, a[2], .25); u = kado(t, a[3], .09)
        kata(d, p, q, .15, .088, T); kata(d, q, r, .085, .042, T); kata(d, r, t, .038, .028, T); kata(d, t, u, .03, .04, T)
    for o in (.56, .74):
        a = key(MAE, ph + o); p = sh; q = kado(p, a[0], .30); r = kado(q, a[1], .26); t = kado(r, a[2], .10)
        kata(d, p, q, .105, .048, T); kata(d, q, r, .042, .028, T); kata(d, r, t, .03, .04, T)
    kata(d, B(-.36, .78), B(-.05, .74), .165, .165, T); kata(d, B(-.05, .74), B(.30, .75), .165, .175, T)
    n = 5 * math.sin(w + 2.6); nk = B(.36, .82); po = kado(nk, 128 + n, .50)
    kata(d, nk, po, .165, .085, T); hd = kado(po, 46 + n, .33); kata(d, po, hd, .088, .05, T)
    kata(d, po, kado(po, 172, .13), .028, .012, T)
    for i in range(6):  # たてがみ
        t = i / 5; b = (nk[0] + (po[0] - nk[0]) * t, nk[1] + (po[1] - nk[1]) * t + .11 - .03 * t); kata(d, b, kado(b, -105 + 10 * math.sin(w + i), .13), .035, .012, T)
    tl = B(-.50, .84); a = -72 + 8 * math.sin(w)
    for i in range(4): m = kado(tl, a, .11); kata(d, tl, m, .05 + .012 * math.sin(i * 1.0), .055 - .012 * i, T); tl = m; a += 13
    return np.asarray(im.resize((W, H), Image.BOX), float) / 255
if __name__ == "__main__":
    os.makedirs("/tmp/kaze", exist_ok=True); F = [uma(i / 8, 110) for i in range(8)]
    Image.fromarray((255 * np.vstack([np.hstack(F[:4]), np.hstack(F[4:])])).astype("uint8")).save("/tmp/kaze/e.png")
