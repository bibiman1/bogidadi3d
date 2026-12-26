// 絵(点の白黒)を渡すと、「まわり九ますの黒い点の数」を、その九ますにふくまれる自分や隣の字の点までふくめて、ぜんぶ正しく書く
// 字は、絵の黒い所では白く、白い所では黒くなる(ひっくり返す)。同じ数字にも、ふつうにある書き方のちがいが二つか三つある
"use strict";
(function (G) {
  const CW = 16, CH = 9, GX = [1, 6, 11], GY = 1;
  const F = {
    0: ["0110 1001 1001 1001 1001 0110", "0110 1001 1011 1101 1001 0110", "1111 1001 1001 1001 1001 1111"],
    1: ["0010 0110 0010 0010 0010 0010", "0010 0110 0010 0010 0010 0111", "0010 0110 1010 0010 0010 1111"],
    2: ["0110 1001 0001 0010 0100 1111", "1111 0001 1111 1000 1000 1111", "1110 0001 0001 0110 1000 1111"],
    3: ["1110 0001 0110 0001 0001 1110", "1111 0001 0111 0001 0001 1111", "1111 0010 0110 0001 1001 0110"],
    4: ["1001 1001 1001 1111 0001 0001", "0010 0110 1010 1111 0010 0010", "1000 1010 1010 1111 0010 0010"],
    5: ["1111 1000 1110 0001 0001 1110", "1111 1000 1111 0001 0001 1111", "1111 1000 1110 0001 1001 0110"],
    6: ["0110 1000 1110 1001 1001 0110", "1111 1000 1111 1001 1001 1111", "0010 0100 1110 1001 1001 0110"],
    7: ["1111 0001 0001 0010 0010 0010", "1111 1001 0001 0010 0100 0100", "1111 0001 0010 0111 0010 0010"],
    8: ["0110 1001 0110 1001 1001 0110", "1111 1001 1111 1001 1001 1111", "0110 1001 1111 1001 1001 0110"],
    9: ["0110 1001 1001 0111 0001 0110", "1111 1001 1001 1111 0001 1111", "0110 1001 0111 0001 0010 0100"]
  };
  // 字の形: グリフ番号 = 数字*3 + 書き方
  const GL = []; for (let d = 0; d < 10; d++) for (const s of F[d]) { const p = []; s.split(" ").forEach((r, y) => [...r].forEach((c, x) => c === "1" && p.push([x, y]))); GL.push(p); }
  const K3 = [], K9 = []; for (let c = 0; c < 27; c++) { K3.push((c / 3 | 0) % 3); K9.push(c / 9 | 0); }
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const NZ = new Float64Array(4096), nr = rng(77); for (let i = 0; i < 4096; i++) NZ[i] = -Math.log(nr() + 1e-9);
  class Kami {
    constructor(C, R, seed = 1) { this.C = C; this.R = R; this.N = C * R; this.W = C * CW; this.H = R * CH; this.art = new Uint8Array(this.W * this.H); this.v = new Int16Array(this.N); this.k = new Uint8Array(this.N); this.ab = new Int16Array(this.N); this.dl = new Int16Array(this.N * 90); this.S = new Int16Array(this.N); this.r = rng(seed); this.te = 0;
      this.nb = Array.from({ length: this.N }, (_, i) => { const x = i % C, y = i / C | 0, o = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (x + a >= 0 && x + a < C && y + b >= 0 && y + b < R) o.push(i + a + b * C); return o; }); }
    // 絵が変わったますだけ、下地の点の数と、字をのせた時の増えぐあいを数えなおす
    kazoe(L) { for (const i of L || Array(this.N).keys()) { const x0 = i % this.C * CW, y0 = (i / this.C | 0) * CH, { art, W } = this; let n = 0; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) n += art[(y0 + y) * W + x0 + x]; this.ab[i] = n; for (let p = 0; p < 3; p++) for (let g = 0; g < 30; g++) { let d = 0; for (const [x, y] of GL[g]) d += 1 - 2 * art[(y0 + GY + y) * W + x0 + GX[p] + x]; this.dl[i * 90 + p * 30 + g] = d; } } }
    ink(i, v, k) { const b = i * 90, D = this.dl; let s = this.ab[i] + D[b + 60 + v % 10 * 3 + k % 3]; if (v > 9) s += D[b + 30 + (v / 10 | 0) % 10 * 3 + (k / 3 | 0) % 3]; if (v > 99) s += D[b + (v / 100 | 0) * 3 + (k / 9 | 0)]; return s; }
    wa() { const I = this.I = new Int16Array(this.N); for (let i = 0; i < this.N; i++) I[i] = this.ink(i, this.v[i], this.k[i]); for (let i = 0; i < this.N; i++) { let s = 0; for (const j of this.nb[i]) s += I[j]; this.S[i] = s; } }
    uso() { let n = 0; for (let i = 0; i < this.N; i++) n += this.v[i] !== this.S[i]; return n; }
    // うそのますを選び、まわりのひとつを書きかえる。ぜんぶ本当になるまで。ms をこえたら途中で返す
    toku(ms = 1e9, T0 = .5) { const { N, nb, v, k, S, r } = this, t0 = Date.now(), E = (d) => d ? Math.min(5, Math.abs(d)) * .1 : 0; this.wa(); const I = this.I, bad = [], pos = new Int32Array(N).fill(-1), up = (i) => { const b = v[i] !== S[i]; if (b && pos[i] < 0) { pos[i] = bad.length; bad.push(i); } else if (!b && pos[i] >= 0) { const q = bad.pop(); if (q !== i) { bad[pos[i]] = q; pos[q] = pos[i]; } pos[i] = -1; } };
      for (let i = 0; i < N; i++) up(i); const memo = new Float64Array(400), mk = new Int32Array(400); let st = 0;
      while (bad.length) { if (!(st & 255) && Date.now() - t0 > ms) break; st++; const T = T0 * (.35 + .65 * Math.abs(Math.sin((this.te + st) / 4000))); const i = bad[r() * bad.length | 0], j = r() < .4 ? i : nb[i][r() * nb[i].length | 0], L = nb[j], I0 = I[j]; let best = 1e9, bv = v[j], bk = k[j], e0 = 0; for (const q of L) e0 += E(v[q] - S[q]);
        const lo = Math.max(1, S[j] - 14), hi = Math.min(999, S[j] + 14), B = j * 90, D = this.dl, h = this.ab[j] - I0 + 200; let z = r() * 4096 | 0;
        for (let a = lo; a <= hi; a++) { const A = B + 60 + a % 10 * 3, P = B + 30 + (a / 10 | 0) % 10 * 3, Q = B + (a / 100 | 0) * 3, nc = a > 99 ? 27 : a > 9 ? 9 : 3, o = S[j] - 200; for (let c = 0; c < nc; c++) { const m = h + D[A + c % 3] + (a > 9 ? D[P + K3[c]] : 0) + (a > 99 ? D[Q + K9[c]] : 0); if (mk[m] !== st) { mk[m] = st; let e = 0; const d = m - 200; for (const q of L) if (q !== j) e += E(v[q] - S[q] - d); memo[m] = e; } const e = memo[m] + E(a - o - m) + T * NZ[z = z + 1 & 4095]; if (e < best && (a !== v[j] || c !== k[j])) { best = e; bv = a; bk = c; } } }
        if (best < 1e9) { v[j] = bv; k[j] = bk; const d = this.ink(j, bv, bk) - I0; I[j] += d; for (const q of L) S[q] += d; for (const q of L) up(q); } }
      this.te += st; return bad.length; }
    // できあがりの点(絵と字を合わせた物)。ここから数えなおせば、本当かどうかが分かる
    ten(v = this.v, k = this.k) { const o = this.art.slice(), W = this.W; for (let i = 0; i < this.N; i++) { const x0 = i % this.C * CW, y0 = (i / this.C | 0) * CH; let n = v[i], c = k[i]; for (let p = 2; p >= 0 && n; p--) { for (const [x, y] of GL[n % 10 * 3 + c % 3]) o[(y0 + GY + y) * W + x0 + GX[p] + x] ^= 1; n = n / 10 | 0; c = c / 3 | 0; } } return o; }
    // 点だけを見て数えなおす(さがす計算とは別の道)
    tashikame(o = this.ten(), v = this.v) { let ng = 0; for (let i = 0; i < this.N; i++) { const x = i % this.C, y = i / this.C | 0; let s = 0; for (let b = Math.max(0, (y - 1) * CH); b < Math.min(this.H, (y + 2) * CH); b++) for (let a = Math.max(0, (x - 1) * CW); a < Math.min(this.W, (x + 2) * CW); a++) s += o[b * this.W + a]; ng += s !== v[i]; } return ng; }
  }
  G.Kami = Kami; G.KAMI = { CW, CH, GX, GY, GL };
})(typeof window === "undefined" ? module.exports : window);
