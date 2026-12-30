// 積み木の決まり。重さ、ぶつかり、こすれ、はねかえりだけ。行き先は、どこにも書いていない。
// 足す、引く、かける、わる、平方根だけで書いてあるので、どの機械でも、最後の桁まで同じに動く。
(function (g) {
  const DT = 1 / 240, G = 42, MU = .55, E = .32, SLOP = .004, IT = 12;
  function katachi(k) { // 形: [幅, 高さ] の箱、[幅, 高さ, 3] の三角屋根、[r, r, 0] は玉(十六角)
    const [w, h, t] = k; let v;
    if (t === 3) v = [[-w / 2, -h / 3], [w / 2, -h / 3], [0, h * 2 / 3]];
    else if (t === 0) { v = []; let c = 1, s = 0; const C = .9238795325112867, S = .3826834323650898; for (let i = 0; i < 16; i++) { v.push([c * w, s * w]); const n = c * C - s * S; s = s * C + c * S; c = n; } }
    else v = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    const n = v.length, N = []; let A = 0, I = 0, R = 0;
    for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.sqrt(ex * ex + ey * ey), cr = a[0] * b[1] - a[1] * b[0]; N.push([ey / l, -ex / l]); A += cr / 2; I += cr * (a[0] * a[0] + a[0] * b[0] + b[0] * b[0] + a[1] * a[1] + a[1] * b[1] + b[1] * b[1]) / 12; R = Math.max(R, Math.sqrt(a[0] * a[0] + a[1] * a[1])); }
    return { v, N, n, A, I, R };
  }
  function mono(k, x, y, c, s, vx, vy, w, om = 1) { const K = katachi(k), b = { k, K, x, y, c, s, vx, vy, w, im: 1 / (K.A * om), ii: 1 / (K.I * om), R: K.R, shizu: 0, neru: false, X: new Float64Array(K.n), Y: new Float64Array(K.n), NX: new Float64Array(K.n), NY: new Float64Array(K.n) }; utsu(b); return b; }
  function utsu(b) { const { c, s, x, y, K } = b; for (let i = 0; i < K.n; i++) { const v = K.v[i], n = K.N[i]; b.X[i] = x + c * v[0] - s * v[1]; b.Y[i] = y + s * v[0] + c * v[1]; b.NX[i] = c * n[0] - s * n[1]; b.NY[i] = s * n[0] + c * n[1]; } }
  function yuka() { const b = mono([400, 20], 0, -10, 1, 0, 0, 0, 0); b.im = b.ii = 0; b.yuka = true; b.neru = true; b.R = 1e9; return b; }
  let sI = 0; function hanare(A, B) { let m = -1e9; const n = A.K.n, k = B.K.n; for (let i = 0; i < n; i++) { const nx = A.NX[i], ny = A.NY[i], d = nx * A.X[i] + ny * A.Y[i]; let q = 1e9; for (let j = 0; j < k; j++) { const t = nx * B.X[j] + ny * B.Y[j]; if (t < q) q = t; } q -= d; if (q > m) { m = q; sI = i; if (m > .02) return m; } } return m; }
  function ataru(A, B) { // ふれている所を返す(二つまで)
    const a = hanare(A, B), ia = sI; if (a > .02) return null; const b = hanare(B, A), ib = sI; if (b > .02) return null;
    let P = A, Q = B, i = ia, f = 1; if (b > a + .002) { P = B; Q = A; i = ib; f = -1; }
    const nx = P.NX[i], ny = P.NY[i], pn = P.K.n, qn = Q.K.n; let j = 0, m = 1e9; for (let k = 0; k < qn; k++) { const d = nx * Q.NX[k] + ny * Q.NY[k]; if (d < m) { m = d; j = k; } }
    const i2 = (i + 1) % pn, j2 = (j + 1) % qn, tx = -ny, ty = nx, lo = tx * P.X[i] + ty * P.Y[i], hi = tx * P.X[i2] + ty * P.Y[i2], d0 = nx * P.X[i] + ny * P.Y[i];
    let x1 = Q.X[j], y1 = Q.Y[j], x2 = Q.X[j2], y2 = Q.Y[j2], t1 = tx * x1 + ty * y1, t2 = tx * x2 + ty * y2; // t1 が大きいほう
    if (t1 < t2) { let q = x1; x1 = x2; x2 = q; q = y1; y1 = y2; y2 = q; q = t1; t1 = t2; t2 = q; }
    if (t1 < lo || t2 > hi) return null;
    if (t1 > hi) { const u = (hi - t2) / (t1 - t2); x1 = x2 + (x1 - x2) * u; y1 = y2 + (y1 - y2) * u; } if (t2 < lo) { const u = (lo - t2) / (t1 - t2); x2 = x2 + (x1 - x2) * u; y2 = y2 + (y1 - y2) * u; }
    const r = [], s1 = nx * x1 + ny * y1 - d0, s2 = nx * x2 + ny * y2 - d0; if (s1 < .02) r.push({ x: x1, y: y1, d: s1, k: f * (i * 64 + j * 2 + 1), jn: 0, jt: 0 }); if (s2 < .02) r.push({ x: x2, y: y2, d: s2, k: f * (i * 64 + j * 2 + 2), jn: 0, jt: 0 });
    return r.length ? { nx: nx * f, ny: ny * f, p: r } : null; // 向きは A から B
  }
  // 世界。b[0] は床
  function sekai() { return { b: [yuka()], c: new Map(), t: 0, oto: 0 }; }
  function toku(C, w) { // ふれている所の力を、かわるがわる直す
    for (const m of C) { const A = m.A, B = m.B, ma = m.ma, mb = m.mb, ia = m.ia, ib = m.ib; for (const p of m.p) { p.ax = p.x - A.x; p.ay = p.y - A.y; p.bx = p.x - B.x; p.by = p.y - B.y; const ra = p.ax * m.ny - p.ay * m.nx, rb = p.bx * m.ny - p.by * m.nx, ta = p.ax * m.nx + p.ay * m.ny, tb = p.bx * m.nx + p.by * m.ny; p.mn = 1 / (ma + mb + ia * ra * ra + ib * rb * rb); p.mt = 1 / (ma + mb + ia * ta * ta + ib * tb * tb);
        const vn = (B.vx - B.w * p.by - A.vx + A.w * p.ay) * m.nx + (B.vy + B.w * p.bx - A.vy - A.w * p.ax) * m.ny; p.e = p.d > 0 ? -p.d / DT : Math.min(-(p.d + SLOP) * .12 / DT, 6); if (p.d > -SLOP && p.d <= 0) p.e = 0; if (vn < -2.5 && p.d < .012) p.e = Math.max(p.e, -E * vn); if (vn < w.oto) w.oto = vn; } }
    for (const m of C) for (const p of m.p) if (p.jn || p.jt) oshi(m, p, p.jn, p.jt);
    for (let k = 0; k < IT; k++) for (const m of C) { const A = m.A, B = m.B; for (const p of m.p) {
      let dx = B.vx - B.w * p.by - A.vx + A.w * p.ay, dy = B.vy + B.w * p.bx - A.vy - A.w * p.ax; const vt = -dx * m.ny + dy * m.nx; let j = -vt * p.mt, o = p.jt; const mx = MU * p.jn; p.jt = Math.max(-mx, Math.min(mx, o + j)); oshi(m, p, 0, p.jt - o);
      dx = B.vx - B.w * p.by - A.vx + A.w * p.ay; dy = B.vy + B.w * p.bx - A.vy - A.w * p.ax; const vn = dx * m.nx + dy * m.ny; j = (p.e - vn) * p.mn; o = p.jn; p.jn = Math.max(0, o + j); oshi(m, p, p.jn - o, 0); } }
  }
  function oshi(m, p, n, t) { const A = m.A, B = m.B, x = m.nx * n - m.ny * t, y = m.ny * n + m.nx * t; A.vx -= x * m.ma; A.vy -= y * m.ma; A.w -= (p.ax * y - p.ay * x) * m.ia; B.vx += x * m.mb; B.vy += y * m.mb; B.w += (p.bx * y - p.by * x) * m.ib; }
  function ugoku(b) { b.x += b.vx * DT; b.y += b.vy * DT; const a = b.w * DT, c = b.c - b.s * a - b.c * a * a / 2, s = b.s + b.c * a - b.s * a * a / 2, l = Math.sqrt(c * c + s * s); b.c = c / l; b.s = s / l; utsu(b); }
  function awase(m, o) { if (o) for (const p of m.p) for (const q of o.p) if (p.k === q.k) { p.jn = q.jn; p.jt = q.jt; } }
  function susumu(w) { // 240 分の 1 秒
    const b = w.b, n = b.length, C = new Map(); w.oto = 0;
    for (let i = 1; i < n; i++) if (!b[i].neru) b[i].vy -= G * DT;
    const okosu = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = b[i], B = b[j], key = i * 1024 + j; if (A.neru && B.neru) { const o = w.c.get(key); if (o) C.set(key, o); continue; } if (i) { const dx = A.x - B.x, dy = A.y - B.y, R = A.R + B.R + .03; if (dx * dx + dy * dy > R * R) continue; } else if (B.y - B.R > .03) continue;
      const m = ataru(A, B); if (!m) continue; m.i = i; m.j = j; const o = w.c.get(key); awase(m, o); C.set(key, m); if (i && (A.neru || B.neru)) okosu.push(A.neru ? i : j); }
    // 眠っている山に何かがふれたら、つながっている物を全部おこす
    if (okosu.length) { const L = okosu; while (L.length) { const i = L.pop(); if (!b[i].neru || !i) continue; b[i].neru = false; b[i].shizu = 0; for (const m of C.values()) { if (m.i === i && b[m.j].neru) L.push(m.j); else if (m.j === i && m.i && b[m.i].neru) L.push(m.i); } } }
    const D = []; for (const m of C.values()) { const A = b[m.i], B = b[m.j]; if (A.neru && B.neru) continue; m.A = A; m.B = B; m.ma = A.neru ? 0 : A.im; m.ia = A.neru ? 0 : A.ii; m.mb = B.neru ? 0 : B.im; m.ib = B.neru ? 0 : B.ii; D.push(m); }
    toku(D, w); for (let i = 1; i < n; i++) if (!b[i].neru) { ugoku(b[i]); const q = b[i]; if (q.vx * q.vx + q.vy * q.vy < .012 && q.w * q.w < .012) q.shizu++; else q.shizu = 0; }
    // つながった山ごとに、しずまったら眠る
    const u = new Int32Array(n); for (let i = 0; i < n; i++) u[i] = i; const f = (i) => { while (u[i] !== i) i = u[i]; return i; }; for (const m of C.values()) if (m.i) { const p = f(m.i), q = f(m.j); if (p !== q) u[q] = p; } const mn = new Int32Array(n).fill(1 << 20); for (let i = 1; i < n; i++) { const r = f(i), s = b[i].neru ? 1 << 20 : b[i].shizu; if (s < mn[r]) mn[r] = s; } for (let i = 1; i < n; i++) if (!b[i].neru && mn[f(i)] > 60) { b[i].neru = true; b[i].vx = b[i].vy = b[i].w = 0; }
    w.c = C; w.t++;
  }
  const api = { DT, mono, sekai, susumu, ataru, toku, ugoku, awase, utsu, G }; if (typeof module !== "undefined") module.exports = api; else g.B = api;
})(this);
