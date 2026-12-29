# 解く計算とは別に、草を一本ずつ、ばねとおもりの式を細かい時間で進めて(形の式を使わない)、ほしい絵とくらべる。でたらめ植え、縦の風もためす
import numpy as np
from kusa import *
from scipy.ndimage import gaussian_filter as gf
Q = np.load("/tmp/kaze/moto.npy"); S = np.load("/tmp/kaze/shurui.npy"); J = np.fromfile("/tmp/kaze/ueru.u16", "<u2").reshape(H, P); T = hoshii()
b = np.fromfile("../../../now/g021/kusa.bin", "<u2")[8192 * 16:].reshape(H, P); assert (b == J).all()
m2, k1, k2, c1, c2 = 10 ** Q[:, :5].T; k1 = (2 * np.pi * k1) ** 2; k2 = (2 * np.pi * k2) ** 2 * m2; c2 = c2 * m2; f1 = np.clip(Q[:, 5], 0, 1); f2 = 1 - f1
h = 1 / 4000; x1 = np.zeros(8192); x2 = np.zeros(8192); v1 = f1.copy(); v2 = f2 / m2; X = []; pk = np.zeros(8192); n = int(round(DT / h))
for i in range(NT * n):
    if i % n == 0: X.append(x2.copy())
    F = k2 * (x2 - x1) + c2 * (v2 - v1); v1 += h * (F - k1 * x1 - c1 * v1); v2 += h * (-F / m2); x1 += h * v1; x2 += h * v2; pk = np.maximum(pk, abs(x2))
X = np.array(X).T / pk[:, None] * 10 ** np.minimum(0, Q[:, 6])[:, None]
print("ばねを進めた形と、式の形のずれ(平均)", abs(X - yure(S, np.arange(NT) * DT)).mean(), "大きさの平均", abs(X).mean())
bo = lambda a: gf(a, (1.7, 1.5), mode=("constant", "wrap"))
def niru(J, na):  # 風が 384 升を進むあいだの絵(馬のいる行)と、ほしい絵の似かた
    r = []
    for t0 in np.arange(1.2, 4.2, .3):
        t = t0 - np.arange(P) / V; i = np.clip((t / DT).round().astype(int), 0, NT - 1); ok = t > 0; x = np.arange(P); g = X[J, i] * ok; m = np.stack([T[:, k, i[k]] * ok[k] for k in x], 1); r.append(np.corrcoef(bo(g).ravel(), bo(m).ravel())[0, 1])
    print(na, "似かた %.2f (低い時 %.2f)" % (np.mean(r), min(r)))
niru(J, "植えたとおり"); r = np.random.default_rng(0); niru(r.permutation(J.ravel()).reshape(H, P), "同じ草を、でたらめに植えた"); niru(np.roll(J, 1, 0)[:, ::-1], "左右を返して植えた")
