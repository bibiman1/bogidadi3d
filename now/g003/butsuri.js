// 石を転がす物理。ここにあるのは、重さと机だけ。知っているのは石の角(かど)の場所だけで、道は、どこにも書いていない(形にけずりこんである)
// 石の重さは芯に集まっている。いちばん低い角で机にふれ、芯が下がる向きへ、すべらず、ひねらずに転がる。ころがりまさつは、ないものとする
"use strict";
const BETA = 8000, G = 260, VMAX = 1.15;
function ishi(P) { // P: Float32Array x,y,z…(芯が原点)
  return { P, n: P.length / 3, a: [1, 0, 0], b: [0, 1, 0], d: [0, 0, -1], x: 0, y: 0, h: 1, v: 0, near: new Int32Array(P.length / 3), m: 0, old: null, fuda: 0 };
}
function chikai(s) { // 机に近い角だけを、ときどき選びなおす
  const { P, n, d, near } = s; let mx = -9, m = 0; for (let i = 0, k = 0; i < n; i++, k += 3) { const q = P[k] * d[0] + P[k + 1] * d[1] + P[k + 2] * d[2]; if (q > mx) mx = q; } const c = mx - 0.09; for (let i = 0, k = 0; i < n; i++, k += 3) if (P[k] * d[0] + P[k + 1] * d[1] + P[k + 2] * d[2] > c) near[m++] = k; s.m = m; s.old = d.slice();
}
function mawasu(s, u, v) { // 進む向き (u,v) へ、その長さの角度だけ転がす
  const t = Math.hypot(u, v); if (t < 1e-12) return; u /= t; v /= t; const c = Math.cos(t), q = Math.sin(t), { a, b, d } = s;
  for (let i = 0; i < 3; i++) { const T = u * a[i] + v * b[i], L = -v * a[i] + u * b[i], n = d[i], T2 = c * T - q * n; d[i] = c * n + q * T; a[i] = u * T2 - v * L; b[i] = v * T2 + u * L; }
  const w = (p, k) => { let l = 0; for (const z of p) l += z * z; l = k / Math.sqrt(l); p[0] *= l; p[1] *= l; p[2] *= l; }; w(d, 1); let e = a[0] * d[0] + a[1] * d[1] + a[2] * d[2]; for (let i = 0; i < 3; i++) a[i] -= e * d[i]; w(a, 1); b[0] = a[1] * d[2] - a[2] * d[1]; b[1] = a[2] * d[0] - a[0] * d[2]; b[2] = a[0] * d[1] - a[1] * d[0];
}
function susumu(s, dt) {
  const { P, a, b, d, near } = s; if (!s.old || s.old[0] * d[0] + s.old[1] * d[1] + s.old[2] * d[2] < 0.9995) chikai(s);
  let mx = -9; const m = s.m; for (let j = 0; j < m; j++) { const k = near[j], q = P[k] * d[0] + P[k + 1] * d[1] + P[k + 2] * d[2]; if (q > mx) mx = q; }
  let W = 0, X = 0, Y = 0, XX = 0, XY = 0, YY = 0; for (let j = 0; j < m; j++) { const k = near[j], q = (P[k] * d[0] + P[k + 1] * d[1] + P[k + 2] * d[2] - mx) * BETA; if (q < -14) continue; const w = Math.exp(q), x = P[k] * a[0] + P[k + 1] * a[1] + P[k + 2] * a[2], y = P[k] * b[0] + P[k + 1] * b[1] + P[k + 2] * b[2]; W += w; X += w * x; Y += w * y; XX += w * x * x; XY += w * x * y; YY += w * y * y; }
  X /= W; Y /= W; XX = XX / W - X * X; XY = XY / W - X * Y; YY = YY / W - Y * Y; s.h = mx + Math.log(W) / BETA; const g = dt * G, A = 1 + g * BETA * XX, B = g * BETA * XY, C = 1 + g * BETA * YY, D = A * C - B * B; let u = -g * (C * X - B * Y) / D, v = -g * (A * Y - B * X) / D, l = Math.hypot(u, v); if (l > VMAX * dt) { u *= VMAX * dt / l; v *= VMAX * dt / l; l = VMAX * dt; }
  mawasu(s, u, v); s.x += u * s.h; s.y += v * s.h; s.v = l / dt; s.sx = X; s.sy = Y;
}
if (typeof module !== "undefined") module.exports = { ishi, susumu, mawasu };
