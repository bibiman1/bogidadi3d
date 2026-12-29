# 風のひと吹きを、点の明るさだけで見る。/tmp/kaze/m.png
import numpy as np, sys
from PIL import Image
from kusa import *
from scipy.ndimage import gaussian_filter as gf
S = np.load("/tmp/kaze/shurui.npy"); J = np.fromfile("/tmp/kaze/ueru.u16", "u2").reshape(H, P); J = np.hstack([J, J]); q = S[J]; x = np.arange(2 * P)[None]; O = []; sg = float(sys.argv[1]) if len(sys.argv) > 1 else .7
for T in [1.6, 2.4, 3.2, 4.0]:
    t = T - x[:, :300] / V; p = q[:, :300]; g = sum(p[..., k + 2] * np.exp(-p[..., k] * np.maximum(t, 0)) * np.cos(p[..., k + 1] * t + p[..., k + 3]) for k in (0, 4)) * (t > 0); O.append(np.clip(.3 + 1.1 * gf(g, sg), 0, 1))
Image.fromarray((255 * np.hstack(O)).astype("uint8")).resize((1800, 810)).save("/tmp/kaze/m.png")
