// 問いを全部きく。答えはどこにも置いていない。toi.c と同じ決まりを、書きなおした物
// 問い q: 下の九けたが「藍のますのまわり八ますに、藍がいくつあってよいか」(0..8)、上の九けたが「白のますのまわり」。全部で 2^18
((G) => {
  class Toi {
    constructor(N) { this.N = N; const M = this.M = N * N; this.nb = new Uint8Array(M * 8); this.g = new Uint8Array(M).fill(2); this.c = new Uint8Array(M); this.l = new Uint8Array(M).fill(8); this.tr = new Uint8Array(M + 8); this.nt = 0; this.st = new Int32Array(M * 80); this.sol = []; this.P = [];
      for (let i = 0; i < M; i++) { let k = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (x || y) this.nb[i * 8 + k++] = ((i / N | 0) + y + N) % N * N + (i % N + x + N) % N; }
      for (let s = 0; s < 8; s++) for (let d = 0; d < M; d++) this.P.push(Uint8Array.from({ length: M }, (_, i) => { let x = i % N, y = i / N | 0; if (s & 1) x = N - 1 - x; if (s & 2) y = N - 1 - y; if (s & 4) [x, y] = [y, x]; return (y + (d / N | 0)) % N * N + (x + d % N) % N; }));
      this.R = new Uint8Array(1 << 18); this.S = new Map(); const L = this.by = new Int32Array(1 << 18), n = new Int32Array(20), pc = (q) => { let c = 0; while (q) q &= q - 1, c++; return c; }; for (let q = 0; q < 1 << 18; q++) n[pc(q) + 1]++; for (let b = 1; b < 20; b++) n[b] += n[b - 1]; for (let q = 0; q < 1 << 18; q++) L[n[pc(q)]++] = q; }
    // ずらす、まわす、うらがえすで重なる絵は、同じ名前になる
    na(p) { let b = this.P[0]; for (const t of this.P) for (let i = 0; i < this.M; i++) { const d = p[t[i]] - p[b[i]]; if (d) { if (d < 0) b = t; break; } } let s = ""; for (let i = 0; i < this.M; i++) s += p[b[i]]; return s; }
    // ひとつ決めると決まってしまうますを、つぎつぎ決める。むじゅんしたら false
    put(i0, v0) { const { g, c, l, nb, st, tr } = this, A = this.Q & 511, B = this.Q >> 9, F = this.first % 9; let n = 0; st[n++] = i0 * 2 + v0;
      while (n) { const e = st[--n], i = e >> 1, v = e & 1; if (g[i] !== 2) { if (g[i] !== v) return false; continue; } g[i] = v; tr[this.nt++] = i; for (let k = i * 8, z = k + 8; k < z; k++) { l[nb[k]]--; c[nb[k]] += v; }
        for (let k = -1; k < 8; k++) { const j = k < 0 ? i : nb[i * 8 + k], w = (1 << l[j] + 1) - 1, m1 = g[j] ? A >> c[j] & w : 0, m0 = g[j] === 1 ? 0 : B >> c[j] & w; let m = m1 | m0; if (!m) return false; if (j === 0 && (F < c[0] || F > c[0] + l[0])) return false;
          if (g[j] === 2) { if (!m1) st[n++] = j * 2; else if (!m0) st[n++] = j * 2 + 1; } if (j === 0) m = 1 << F - c[0];
          if (l[j]) { const f = m === 1 ? 0 : m === 1 << l[j] ? 1 : 2; if (f < 2) for (let q = j * 8, z = q + 8; q < z; q++) if (g[nb[q]] === 2) st[n++] = nb[q] * 2 + f; } } } return true; }
    back(t) { const { g, c, l, nb, tr } = this; while (this.nt > t) { const i = tr[--this.nt], v = g[i]; g[i] = 2; for (let k = i * 8, z = k + 8; k < z; k++) { l[nb[k]]++; c[nb[k]] -= v; } } }
    dfs(d) { if (++this.step > this.lim) { this.over = true; return; } const { g, M } = this; while (d < M && g[d] !== 2) d++;
      if (d === M) { let u = 0; for (let i = 0; i < M; i++) u |= 1 << this.c[i] + (g[i] ? 0 : 9); if (u !== this.Q) return; const s = this.na(g); if (!this.sol.includes(s)) this.sol.push(s); return; }
      const t = this.nt; for (let v = 1; v >= 0; v--) { if (this.put(d, v)) this.dfs(d + 1); this.back(t); if (this.sol.length > 1 || this.over) return; } }
    // 許す数はぜんぶ使うはずだから、左上のますは、どの種類と決めてもよい。いちばん早くすむ種類をさがす
    sagasu(L = 3e6) { const h = this.sol.slice(); for (let l = 300; ; l *= 8) { this.lim = Math.min(l, L); for (let t = 0; t < 18; t++) if (this.Q >> t & 1) { this.sol = h.slice(); this.first = t; this.step = 0; this.over = false; if (this.put(0, t < 9 ? 1 : 0)) this.dfs(0); this.back(0); if (this.sol.length > 1 || !this.over) return; } if (l >= L) return; } }
    // 問い q にこたえる。小さい問いの答えは受けつぐ。0 ない / 1 白だけ / 2 藍だけ / 3 ひとつ / 4 ふたつ以上 / 9 分からない
    kiku(q) { const { R, S } = this; this.Q = q; let unk = false, a = null; for (let b = 0; b < 18; b++) if (q >> b & 1) { const p = q ^ 1 << b, r = R[p]; if (r === 4) return R[q] = 4; if (r === 9) unk = true; const s = S.get(p); if (s) { if (a && a !== s) return R[q] = 4; a = s; } }
      this.sol = a ? [a] : []; if (q) this.sagasu(); else this.over = false; const n = this.sol.length; if (n > 1) return R[q] = 4; if (n) S.set(q, this.sol[0]); return R[q] = this.over || unk ? 9 : !n ? 0 : !this.sol[0].includes("1") ? 1 : !this.sol[0].includes("0") ? 2 : 3; }
  }
  G.Toi = Toi;
  // 裏の手として動く時: 紙の大きさをかえながら、小さい問いから順に、ひとつ残らずきく。画面が追いつくまで待つ
  if (typeof WorkerGlobalScope !== "undefined") { let mate = null, yurushi = 0; self.onmessage = (e) => { yurushi += e.data; if (mate) { const f = mate; mate = null; f(); } };
    (async () => { for (const N of [3, 4, 5, 6, 7, 8]) { const T = new Toi(N), me = new Set; let from = 0, t0 = Date.now(); const okuru = async (k, x) => { postMessage({ N, from, q: T.by.slice(from, k), r: T.by.slice(from, k).map((q) => T.R[q]), e: x }); from = k; t0 = Date.now(); if (--yurushi < 1) await new Promise((f) => { if (yurushi > 0) f(); else mate = f; }); };
        for (let k = 0; k < 1 << 18; k++) { const q = T.by[k], r = T.kiku(q); if (r === 3 && !me.has(T.S.get(q))) { me.add(T.S.get(q)); await okuru(k + 1, { q, p: T.S.get(q) }); } else if (Date.now() - t0 > 250) await okuru(k + 1); } await okuru(1 << 18); } postMessage({ end: 1 }); })(); }
})(typeof self === "undefined" ? module.exports : self);
