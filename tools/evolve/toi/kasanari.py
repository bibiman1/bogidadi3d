# 紙の大きさがちがっても、広げれば同じ柄になる物を、ひとつと数える(16×16 の窓で見る)。python3 kasanari.py kN と hN のある所
import sys, numpy as np
D = {}; tot = 0; inv = 0
for n in range(3, 9):
    P = {int(l.split()[1]) for l in open(f"{sys.argv[1]}/h{n}.txt")}; tot += len(P)
    for p in P:
        a = np.array([[p >> (y * n + x) & 1 for x in range(n)] for y in range(n)], np.uint8); best = None
        for k in range(8):
            b = np.rot90(a, k % 4); b = b.T if k > 3 else b
            for dy in range(n):
                for dx in range(n):
                    s = np.tile(np.roll(b, (dy, dx), (0, 1)), (6, 6))[:16, :16].tobytes()
                    if best is None or s < best: best = s
        D.setdefault(best, []).append(n)
print("大きさごとの合計", tot, "広げて同じをひとつと数えると", len(D)); print("いちばん多くの紙に出る", sorted(D.values(), key=len)[-4:])
