// 動く影絵 → 割れた鏡の、かけらごとのかたむき。前にあるのは、ひとまわりで一度だけ黒くなる、うずまきの板ひとつ
// 板は、まん中からの遠さで「黒い長さ」が 0 から 1 まで変わる。だから、かけらが「どちら側を見るか」で始まる時が、「どれだけ遠くを見るか」で続く長さが決まる
"use strict";
const KAGAMI = (() => {
  const T = 64, R0 = .2, R1 = .9; // うずまきが始まる所と、終わる所(板の半径を 1 として)
  // F[t][i] = その時、かけら i が黒いか。返す物: s 始まる時、l 続く長さ(どちらも 0..1)、chigai まちがいの数(T こまのうち)
  function toku(F, n) { const s = new Float32Array(n), l = new Float32Array(n), c = new Uint8Array(n), P = new Int16Array(2 * T + 1);
    for (let i = 0; i < n; i++) { for (let t = 0; t < 2 * T; t++) P[t + 1] = P[t] + F[t % T][i]; const K = P[T]; let b = K, bs = 0, bl = 0; if (T - K < b) { b = T - K; bl = T; }
      for (let a = 0; a < T; a++) for (let k = 1; k < T; k++) { const m = P[a + k] - P[a], e = (k - m) + (K - m); if (e < b) { b = e; bs = a; bl = k; } } s[i] = bs / T; l[i] = bl / T; c[i] = b; } return { s, l, c }; }
  const tosa = (l) => l <= 0 ? 0 : l >= 1 ? (R1 + 1) / 2 : R0 + (R1 - R0) * l;
  // かけら p から、板の上の q が、目 e に映る向き
  function muki(p, e, q) { const f = (a, b) => { const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], k = 1 / Math.hypot(...d); return d.map((v) => v * k); }, a = f(e, p), b = f(q, p), n = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], k = 1 / Math.hypot(...n); return n.map((v) => v * k); }
  return { T, R0, R1, toku, tosa, muki };
})();
if (typeof module !== "undefined") module.exports = KAGAMI;
