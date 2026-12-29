# 草の種類をつくり、ほしい絵をならべる。草は、おもり二つとばね二つの棒。風のひと打ちで、穂がどうゆれるかは、これで決まる
# python3 kusa.py [何回めの種まき] → /tmp/kaze/{shurui.f32(種類ごとの形), hoshii.f32(升ごとのほしいゆれ)}, shurui.npy
import numpy as np, os, sys
from e import uma
P, H, V, NT, DT, R = 384, 540, 93.0, 160, 5.6 / 160, 48
NAMI = .3  # 草原ぜんぶを渡る、風の先の波(馬を 1 として)
# 馬: 胴の長さ、足もとの行、一またぎの升、鼻までのおくれ(秒)、足の出だし
UMA = [(42, 128, 192, 1.05, .30), (60, 226, 192, .45, .80), (84, 374, 384, 1.10, .72), (114, 522, 384, .50, .52)]
def kusa(q, t=np.arange(NT) * DT):  # 一種類の草: (上のおもり、ばね二つの速さ、ゆるみ二つ、風のあたり方、大きさ)の log。だめな草は None
    m2, k1, k2, c1, c2 = 10 ** q[:5]; k1, k2 = (2 * np.pi * k1) ** 2, (2 * np.pi * k2) ** 2 * m2; c2 *= m2; f1 = min(1, max(0, q[5])); f2 = 1 - f1
    A = np.array([[0, 0, 1, 0], [0, 0, 0, 1], [-(k1 + k2), k2, -(c1 + c2), c2], [k2 / m2, -k2 / m2, c2 / m2, -c2 / m2]]); w, U = np.linalg.eig(A)
    if (np.abs(w.imag) < .3).any() or w.imag.max() > 2 * np.pi * 4.6 or w.real.max() > -.45: return None
    a = np.linalg.solve(U, np.array([0, 0, f1, f2 / m2], complex)) * U[1]; z = [(-w[j].real, w[j].imag, 2 * abs(a[j]), np.angle(a[j])) for j in np.where(w.imag > 0)[0]]
    g = sum(v[2] * np.exp(-v[0] * t) * np.cos(v[1] * t + v[3]) for v in z); s = 10 ** min(0, q[6]) / np.abs(g).max(); return [v for y in z for v in (y[0], y[1], y[2] * s, y[3])]
def shurui(n, oya=None, seed=1):  # oya(前の回に植えられた草)があれば、のこして、少しずつ変えた子でうめる
    r = np.random.default_rng(seed); O, Q = [], []
    if oya is not None:
        for q in oya[:n // 2]: O.append(kusa(q)); Q.append(q)
    while len(O) < n:
        q = np.r_[r.uniform(-1.6, .5), r.uniform(-1, .7, 2), r.uniform(-.5, 1.1, 2), r.uniform(0, 1), r.uniform(-1.2, 0)] if oya is None or r.random() < .15 else oya[int(len(oya) * r.random() ** 1.5)] + r.normal(0, 1, 7) * [.12, .06, .06, .1, .1, .08, .12] * r.choice([.4, 1, 2.5])
        g = kusa(q)
        if g: O.append(g); Q.append(q)
    return np.array(O), np.array(Q)
def yure(S, t): return sum(S[:, k + 2, None] * np.exp(-S[:, k, None] * t) * np.cos(S[:, k + 1, None] * t + S[:, k + 3, None]) for k in (0, 4))
def hoshii():
    t = np.arange(NT) * DT; T = np.zeros((H, P, NT), np.float32) + (NAMI * np.where(t < .7, np.sin(np.pi * np.minimum(t / .7, 1)) ** 2, 0)).astype('f4'); NF = 64
    for L, y0, st, de, ph in UMA:
        w, h = int(L * 2.2), int(L * 1.5); bx = w * .5; F = np.stack([uma(i / NF, L, w, h, bx, h * .93) for i in range(NF)]); nose = bx + 1.02 * L; top = int(y0 - h * .93)
        for x in range(P):
            u = nose - V * (t - de); f = np.floor(((x + V * (t - de)) / st + ph) % 1 * NF).astype(int) % NF; ok = (u >= 0) & (u < w - 1); i = np.clip(u.astype(int), 0, w - 2); fr = u - i
            c = (F[f, :, i] * (1 - fr)[:, None] + F[f, :, i + 1] * fr[:, None]) * ok[:, None]; a, b = max(0, top), min(H, top + h); T[a:b, x] = np.maximum(T[a:b, x], c.T[a - top:b - top])
    return T
if __name__ == "__main__":
    os.makedirs("/tmp/kaze", exist_ok=True); k = int(sys.argv[1]) if len(sys.argv) > 1 else 0; oya = None
    if k: J = np.bincount(np.fromfile("/tmp/kaze/ueru.u16", "u2"), minlength=8192); i = np.argsort(-J); oya = np.load("/tmp/kaze/moto.npy")[i[J[i] > 0]]
    S, Q = shurui(8192, oya, k); np.save("/tmp/kaze/shurui.npy", S); np.save("/tmp/kaze/moto.npy", Q); G = yure(S, np.arange(NT) * DT); T = hoshii(); np.save("/tmp/kaze/T.npy", T)
    _, s, Vt = np.linalg.svd(G, full_matrices=False); B = Vt[:R]; print("種類の広がり", (s[:R] ** 2).sum() / (s ** 2).sum()); X = T.reshape(-1, NT) @ B.T; print("ほしい絵のうち、草のゆれで書ける分", (X ** 2).sum() / (T ** 2).sum())
    (G @ B.T).astype("f4").tofile("/tmp/kaze/shurui.f32"); X.astype("f4").tofile("/tmp/kaze/hoshii.f32"); np.save("/tmp/kaze/B.npy", B)
