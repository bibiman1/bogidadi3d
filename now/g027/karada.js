// やわらかい体。ます一つは、ばね六本。ますが知っているのは、自分の時計と、どちらが下かだけ。切ると、となりと角を分けあわなくなる
const KARADA = (() => {
  const KATA = ["..............XXX.", "X.............XXXX", "XX...........XXXXX", ".XXXXXXXXXXXXXXXX.", ".XXXXXXXXXXXXXXX..", ".XXXXXXXXXXXXXXX..", ".XX..XX....XX..XX.", ".XX..XX....XX..XX.", ".XX..XX....XX..XX."], GH = 9, GW = 18;
  const K = 8000, C = 45, G = 22, KA = 9000, KG = 9000, CG = 40, MU = 1, DAMP = .9994, SMAX = .25, OM = 6.2831853 * 1.6, HZ = 480, dt = 1 / HZ, SA = [0, 2, 0, 1, 0, 1], SB = [1, 3, 2, 3, 3, 2], cx = [], cy = [], id = {};
  KATA.forEach((r, i) => [...r].forEach((h, c) => { if (h === "X") { id[c + "," + (GH - 1 - i)] = cx.length; cx.push(c); cy.push(GH - 1 - i); } }));
  const nc = cx.length;
  function kumu(cells, pos) { // pos(ます, かど) → [x,y,vx,vy]
    const nid = new Map(), q = [], S = []; for (const a of cells) { const f = []; for (let e = 0; e < 4; e++) { const k = (cx[a] + (e & 1)) + "," + (cy[a] + (e >> 1)); if (!nid.has(k)) { nid.set(k, S.length); S.push(pos(a, e)); } f.push(nid.get(k)); } q.push(f); }
    const m = S.length, o = { cells, q, m, x: new Float64Array(m), y: new Float64Array(m), u: new Float64Array(m), v: new Float64Array(m), fx: new Float64Array(m), fy: new Float64Array(m), J: new Float64Array(m) }; S.forEach((s, i) => { [o.x[i], o.y[i], o.u[i], o.v[i]] = s; });
    // ふち。kawa: 生まれつきの皮か、切り口か
    const has = new Set(cells), nx = new Map(); cells.forEach((a, j) => { [[0, 1, 0, -1], [1, 3, 1, 0], [3, 2, 0, 1], [2, 0, -1, 0]].forEach(([p, r, X, Y]) => { const b = id[(cx[a] + X) + "," + (cy[a] + Y)]; if (b === undefined || !has.has(b)) { const s = q[j][p]; if (!nx.has(s)) nx.set(s, []); nx.get(s).push({ to: q[j][r], kawa: b === undefined, X, Y, a }); } }); });
    o.fuchi = []; for (;;) { let s0 = -1; for (const [s, l] of nx) if (l.length) { s0 = s; break; } if (s0 < 0) break; const L = []; let s = s0, pr = null; do { const l = nx.get(s); let i = 0; if (l.length > 1 && pr) { i = l.findIndex((e) => e.a === pr.a); if (i < 0) i = 0; } const e = l.splice(i, 1)[0]; L.push([s, e.kawa]); s = e.to; pr = e; } while (s !== s0 && nx.get(s) && nx.get(s).length); o.fuchi.push(L); }
    return o; }
  const zentai = (X = 0, Y = 0) => kumu(cx.map((_, i) => i), (a, e) => [X + cx[a] + (e & 1), Y + cy[a] + (e >> 1), 0, 0]);
  const naka = (o, j) => { let X = 0, Y = 0; for (const n of o.q[j]) { X += o.x[n] / 4; Y += o.y[n] / 4; } return [X, Y]; };
  function kiru(o, th, px, py) { const c = Math.cos(th), s = Math.sin(th), side = new Map(), at = new Map(); o.cells.forEach((a, j) => { const [X, Y] = naka(o, j); side.set(a, c * (X - px) + s * (Y - py) > 0); at.set(a, j); }); const done = new Set(), R = [];
    for (const a of o.cells) if (!done.has(a)) { const st = [a], L = []; done.add(a); while (st.length) { const b = st.pop(); L.push(b); for (const [X, Y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = id[(cx[b] + X) + "," + (cy[b] + Y)]; if (d !== undefined && at.has(d) && !done.has(d) && side.get(d) === side.get(a)) { done.add(d); st.push(d); } } } R.push(kumu(L, (b, e) => { const n = o.q[at.get(b)][e]; return [o.x[n], o.y[n], o.u[n], o.v[n]]; })); }
    return R; }
  function susumu(o, P, t) { const { x, y, u, v, fx, fy, J, q, cells, m } = o, s = Math.sin(OM * t), c = Math.cos(OM * t); fx.fill(0); fy.fill(0); J.fill(0);
    for (let j = 0; j < q.length; j++) { const p = cells[j] * 18, [n0, n1, n2, n3] = q[j], X = x[n2] + x[n3] - x[n0] - x[n1], Y = y[n2] + y[n3] - y[n0] - y[n1], l0 = Math.sqrt(X * X + Y * Y) + 1e-6, ux = X / l0, uy = Y / l0, ch = (i) => SMAX * Math.tanh((P[i] + uy * P[i + 2] + ux * P[i + 4]) * s + (P[i + 1] + uy * P[i + 3] + ux * P[i + 5]) * c), h0 = ch(p), h1 = ch(p + 6), z = ch(p + 12), w = 1 + h0, g = 1 + h1, side = Math.sqrt(g * g + z * z), f4 = q[j];
      for (let e = 0; e < 6; e++) { const a = f4[SA[e]], b = f4[SB[e]], R = e < 2 ? w : e < 4 ? side : Math.sqrt((e === 4 ? w + z : w - z) ** 2 + g * g); let dx = x[b] - x[a], dy = y[b] - y[a]; const l = Math.sqrt(dx * dx + dy * dy) + 1e-6; dx /= l; dy /= l; const f = (e < 4 ? .5 : .7) * (K * (l - R) + C * (dx * (u[b] - u[a]) + dy * (v[b] - v[a]))); fx[a] += f * dx; fy[a] += f * dy; fx[b] -= f * dx; fy[b] -= f * dy; }
      const A = KA * .5 * (.5 * ((x[n3] - x[n0]) * (y[n2] - y[n1]) - (x[n2] - x[n1]) * (y[n3] - y[n0])) - w * g), kd = [n0, n1, n3, n2]; for (let e = 0; e < 4; e++) { const a = kd[e], b = kd[(e + 1) & 3], c = kd[(e + 3) & 3]; fx[a] -= A * (y[b] - y[c]); fy[a] -= A * (x[c] - x[b]); } }
    for (let i = 0; i < m; i++) { fy[i] -= G; if (y[i] < 0) { const N = -KG * y[i] - CG * v[i]; if (N > 0) { fy[i] += N; J[i] = MU * N * dt; } } const a = u[i] + dt * fx[i]; u[i] = (a > J[i] ? a - J[i] : a < -J[i] ? a + J[i] : 0) * DAMP; v[i] = (v[i] + dt * fy[i]) * DAMP; x[i] += dt * u[i]; y[i] += dt * v[i]; } }
  return { zentai, kiru, susumu, naka, HZ, nc, cx, cy };
})();
if (typeof module !== "undefined") module.exports = KARADA;
