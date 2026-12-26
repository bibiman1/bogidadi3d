# べつの書き方(人をひとりずつ歩かせ、入る時刻の組を、ひとつ残らず最初から流す)で、toki.js の数と合うかを確かめる。python3 betsu.py 部屋の数
# 5×5・18 歩では組が多すぎるので、toki.js の横縦と長さだけを小さくした写しと比べる
import random, subprocess, json, re, os, sys
DX = (1, 0, -1, 0); DY = (0, 1, 0, -1); N = 3; T = 5; M = 6
def nagasu(e, s, hy, A):
    P = []; out = set()
    for t in range(M + T):
        if t == s: P.append((e, N - 1, 3))
        P += [(0, y, 0) for (w, y) in A if w == t]
        c = {}
        for p in P: c[p[:2]] = c.get(p[:2], 0) + 1
        Q = []
        for x, y, d in P:
            m = hy[y * N + x]; o = {1: {0: 1, 1: 0, 2: 3, 3: 2}, 2: {0: 3, 3: 0, 1: 2, 2: 1}}[m][d] if m else (d + 1) % 4 if c[x, y] > 1 else d
            x += DX[o]; y += DY[o]
            if x == N and 0 <= t + 1 - T < M: out.add((t + 1 - T, y))
            if 0 <= x < N and 0 <= y < N: Q.append((x, y, o))
        P = Q
    return out
def zenbu(e, s, hy):
    n = 1
    for cl in (0, 1): # 市松の組ごと。はじめの子は片方だけ
        S = [(t, y) for t in range(M) for y in range(N) if (t + y) % 2 == cl]; mine = (e + N - 1 + s) % 2 == cl; k = 0
        for b in range(1 << len(S)):
            A = {S[i] for i in range(len(S)) if b >> i & 1}; k += nagasu(e, s if mine else -9, hy, A) == A
        n *= k
    return n
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../now/g007/toki.js")).read()
src = src.replace("T = 7, M = 18, ALL = 2 ** 25 - 1, L = 1 | 1 << 5 | 1 << 10 | 1 << 15 | 1 << 20, RR = L << 4", "T = %d, M = %d, ALL = 511, L = 1 | 8 | 64, RR = L << 2" % (T, M)).replace("i < 25", "i < 9").replace("(e + 4 + s)", "(e + 2 + s)").replace("(20 + e)", "(6 + e)").replace("y < 5", "y < 3").replace("(y * 5)", "(y * 3)").replace("(o0 >> 4)", "(o0 >> 2)").replace("<< 5) & ALL", "<< 3) & ALL").replace(">> 5, t + 1", ">> 3, t + 1").replace("out.length < 4", "false")
random.seed(3); K = [([random.choice([0, 0, 1, 2]) for _ in range(9)], random.randrange(3), random.randrange(M)) for _ in range(int(sys.argv[1]))]
js = src + "\nconsole.log(JSON.stringify(%s.map(([h,e,s])=>arieru(h.join(''),e,s,1e9).kazu)))" % json.dumps(K)
b = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout); a = [zenbu(e, s, h) for h, e, s in K]
from collections import Counter; print("合った", sum(x == y for x, y in zip(a, b)), "/", len(K), "成り行きの数の内わけ", sorted(Counter(a).items()))
