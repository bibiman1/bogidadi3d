// 板のゆれを解く(裏の手)。もらうのは、板の厚みと、音の高さだけ。返すのは、場所ごとのゆれ(大きさと、ずれ)
// うすい板の式: まげの強さは厚みの三乗、重さは厚み。まわりは自由。ピン二本で、同じにゆする。どこにも絵はない
"use strict";
function toku(H, N, om, eta, pin) {
  const n = N * N, b = 2 * N, w = b + 1, R = new Float64Array(n * w), J = new Float64Array(n * w), nu = .3; // 帯の下半分。R[i*w+(i-j)]
  const add = (D, c, ids, v) => { for (let p = 0; p < ids.length; p++) for (let q = 0; q < ids.length; q++) { const d = ids[p] - ids[q]; if (d < 0) continue; const k = ids[p] * w + d, a = D * c * v[p] * v[q]; R[k] += a; J[k] += a * eta; } };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, D = H[i] ** 3, X = x > 0 && x < N - 1, Y = y > 0 && y < N - 1;
    if (X) add(D, 1 - nu, [i - 1, i, i + 1], [1, -2, 1]); if (Y) add(D, 1 - nu, [i - N, i, i + N], [1, -2, 1]);
    if (X && Y) add(D, nu, [i - N, i - 1, i, i + 1, i + N], [1, 1, -4, 1, 1]); else if (X) add(D, nu, [i - 1, i, i + 1], [1, -2, 1]); else if (Y) add(D, nu, [i - N, i, i + N], [1, -2, 1]);
    if (x < N - 1 && y < N - 1) add(D, 2 * (1 - nu), [i, i + N + 1, i + 1, i + N], [1, 1, -1, -1]); R[i * w] -= om * om * H[i]; }
  // 帯のまま L D L^T に分ける(複素)
  const dr = new Float64Array(n), di = new Float64Array(n), tr = new Float64Array(w), ti = new Float64Array(w);
  // 列ごとに持ちかえる: C[j*w+k] = A[j+k][j]
  const C = new Float64Array(n * w), E = new Float64Array(n * w); for (let i = 0; i < n; i++) for (let d = 0; d <= b && d <= i; d++) { C[(i - d) * w + d] = R[i * w + d]; E[(i - d) * w + d] = J[i * w + d]; }
  for (let j = 0; j < n; j++) { const o = j * w, a = C[o], c = E[o], m = a * a + c * c, ir = a / m, ii = -c / m, K = Math.min(b, n - 1 - j); dr[j] = ir; di[j] = ii;
    for (let k = 1; k <= K; k++) { const x = C[o + k], y = E[o + k]; tr[k] = x * ir - y * ii; ti[k] = x * ii + y * ir; }
    for (let k = 1; k <= K; k++) { const x = tr[k], y = ti[k]; if (x === 0 && y === 0) continue; const q = (j + k) * w - k; for (let l = k; l <= K; l++) { const u = C[o + l], v = E[o + l]; C[q + l] -= x * u - y * v; E[q + l] -= x * v + y * u; } }
    for (let k = 1; k <= K; k++) { C[o + k] = tr[k]; E[o + k] = ti[k]; } }
  const x = new Float64Array(n), y = new Float64Array(n); for (const p of pin) x[p] = 1;
  for (let j = 0; j < n; j++) { const a = x[j], c = y[j], o = j * w, K = Math.min(b, n - 1 - j); if (a || c) for (let k = 1; k <= K; k++) { const u = C[o + k], v = E[o + k]; x[j + k] -= u * a - v * c; y[j + k] -= u * c + v * a; } }
  for (let j = n - 1; j >= 0; j--) { let a = x[j] * dr[j] - y[j] * di[j], c = x[j] * di[j] + y[j] * dr[j]; const o = j * w, K = Math.min(b, n - 1 - j); for (let k = 1; k <= K; k++) { const u = C[o + k], v = E[o + k], p = x[j + k], q = y[j + k]; a -= u * p - v * q; c -= u * q + v * p; } x[j] = a; y[j] = c; }
  return [x, y];
}
if (typeof self !== "undefined" && typeof window === "undefined" && self.postMessage) onmessage = (e) => { const { H, N, om, eta, pin } = e.data; for (let i = 0; i < om.length; i++) { const [x, y] = toku(H, N, om[i], eta, pin); postMessage({ i, x, y }); } };
if (typeof module !== "undefined") module.exports = toku;
