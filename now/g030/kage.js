// 動く影絵 → 紙きれのはねかた。いちど はねたあとは、だれもさわらないのに、ランプが壁にうつす影が、その絵になって動く
// 紙きれの決まりは、これだけ: (1) 空気が、速さを TAU 秒で なじませる。(2) みな、おなじ速さ VF で落ちる。(3) 横へは、まっすぐすべりながら、みなとおなじ拍子で、ゆれる
// 一枚ずつちがうのは、はねる速さと、すべる向きと、ゆれる幅。これを紙の上で数えると、横に八つ、高さに一つ。影の一点の動き(場所、流れ、ゆれ)も、横とたてで八つ。だから合う
// 影は (x/u, y/u)。落ちる分だけランプに近づけば、影はとまったまま。ゆれの前後ぶんが、影の上下になる。toku は、一枚ずつ、最小二乗で出す
"use strict";
const KAGE = (() => {
  const L = [-.8, .16, 0], D = 3, TAU = .22, VF = .085, T0 = 1, T1 = 6.4, K = 48; // ランプ、壁までの遠さ、なじむ時間、落ちる速さ、絵でいる始めと終わり
  const hako = (om) => { const B = [], M = Array.from({ length: 4 }, () => [0, 0, 0, 0, 1, 0, 0, 0]); for (let k = 0; k < K; k++) { const t = T0 + (T1 - T0) * k / (K - 1), b = [1, t, Math.cos(om * t), Math.sin(om * t)]; B.push(b); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) M[i][j] += b[i] * b[j]; }
    M.forEach((r, i) => { for (let j = 0; j < 4; j++) r[4 + j] = +(i === j); }); for (let i = 0; i < 4; i++) { let p = i; for (let r = i; r < 4; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const q = M[i][i]; M[i] = M[i].map((v) => v / q); for (let r = 0; r < 4; r++) if (r !== i) { const w = M[r][i]; M[r] = M[r].map((v, j) => v - w * M[i][j]); } } return { B, I: M.map((r) => r.slice(4)) }; };
  // S(i, t) = 影の点 i の、壁の上の [x, y]。p0 = いまの場所(3つずつ)。返す物: X,Z の四つずつ、y0、始めの速さ
  function toku(S, n, om, p0, rnd) { const { B, I } = hako(om), A = new Float32Array(n * 9), v0 = new Float32Array(n * 3); let zure = 0;
    for (let i = 0; i < n; i++) { const P = []; let lo = 9; for (let k = 0; k < K; k++) { P.push(S(i, B[k][1])); lo = Math.min(lo, P[k][1]); } const u0 = Math.max(.29, (VF * (T1 - T0) + .34) / (lo - L[1])), u = u0 + (.74 - u0) * rnd() ** 1.3, y1 = L[1] + u * (P[0][1] - L[1]), y0 = y1 + VF * T0, rx = [0, 0, 0, 0], rz = [0, 0, 0, 0];
      for (let k = 0; k < K; k++) { const q = (y0 - VF * B[k][1] - L[1]) / (P[k][1] - L[1]), x = L[0] + q * (P[k][0] - L[0]), z = q * D; for (let j = 0; j < 4; j++) { rx[j] += B[k][j] * x; rz[j] += B[k][j] * z; } }
      for (let j = 0; j < 4; j++) for (let m = 0; m < 4; m++) { A[i * 9 + j] += I[j][m] * rx[m]; A[i * 9 + 4 + j] += I[j][m] * rz[m]; } A[i * 9 + 8] = y0;
      const a = A.subarray(i * 9, i * 9 + 9), f0 = [a[0] + a[2], y0, a[4] + a[6]], d0 = [a[1] + om * a[3], -VF, a[5] + om * a[7]]; for (let c = 0; c < 3; c++) v0[i * 3 + c] = d0[c] - (p0[i * 3 + c] - f0[c]) / TAU; // はねる速さ
      for (let k = 0; k < K; k += 6) { const s = utsusu(basho(A, i, om, B[k][1])); zure += Math.hypot(s[0] - P[k][0], s[1] - P[k][1]); } }
    return { A, v0, om, zure: zure / n / 8 }; }
  const basho = (A, i, om, t) => { const o = i * 9, c = Math.cos(om * t), s = Math.sin(om * t); return [A[o] + A[o + 1] * t + A[o + 2] * c + A[o + 3] * s, A[o + 8] - VF * t, A[o + 4] + A[o + 5] * t + A[o + 6] * c + A[o + 7] * s]; };
  const utsusu = (p, l = L) => { const u = (p[2] - l[2]) / (D - l[2]); return [l[0] + (p[0] - l[0]) / u, l[1] + (p[1] - l[1]) / u, u]; };
  return { L, D, TAU, VF, T0, T1, toku, basho, utsusu };
})();
if (typeof module !== "undefined") module.exports = KAGE;
