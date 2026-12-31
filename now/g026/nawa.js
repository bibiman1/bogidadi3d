// 床のひも。0番だけが、きーについていく。あとは、となりとの引っぱり、まげにくさ、床のこすれだけ(tools/evolve/nawa/nawa.c と同じ計算)
"use strict";
function Nawa(o) { const { N, DT, l, ks, kb, cb, mug, eps, cv } = o, A = () => new Float64Array(N), x = A(), y = A(), u = A(), w = A(), tx = A(), ty = A(), bx = A(), by = A(), fx = A(), fy = A();
  function ippo(hx, hy) { for (let i = 0; i < N - 1; i++) { const a = x[i + 1] - x[i], b = y[i + 1] - y[i], k = ks * (1 - l / Math.sqrt(a * a + b * b)); tx[i] = k * a; ty[i] = k * b; }
    for (let i = 1; i < N - 1; i++) { bx[i] = kb * (x[i - 1] - 2 * x[i] + x[i + 1]) + cb * (u[i - 1] - 2 * u[i] + u[i + 1]); by[i] = kb * (y[i - 1] - 2 * y[i] + y[i + 1]) + cb * (w[i - 1] - 2 * w[i] + w[i + 1]); }
    for (let i = 1; i < N; i++) { const n = i < N - 1, s = mug / Math.sqrt(u[i] * u[i] + w[i] * w[i] + eps * eps) + cv; fx[i] = (n ? tx[i] - tx[i - 1] - (bx[i - 1] - 2 * bx[i] + bx[i + 1]) : -tx[i - 1] - bx[i - 1]) - s * u[i]; fy[i] = (n ? ty[i] - ty[i - 1] - (by[i - 1] - 2 * by[i] + by[i + 1]) : -ty[i - 1] - by[i - 1]) - s * w[i]; }
    for (let i = 1; i < N; i++) { u[i] += DT * fx[i]; w[i] += DT * fy[i]; x[i] += DT * u[i]; y[i] += DT * w[i]; } u[0] = (hx - x[0]) / DT; w[0] = (hy - y[0]) / DT; x[0] = hx; y[0] = hy; }
  return { x, y, u, w, ippo, oku(X, Y) { x.set(X); y.set(Y); u.fill(0); w.fill(0); } }; }
