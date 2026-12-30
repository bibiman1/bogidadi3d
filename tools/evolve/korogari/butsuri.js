// ころがる石。まっすぐな坂の上の、かたい凸の物。道のことは、ここには何も書いていない。
// 重さ、床のおしかえし、こすれ、ころがりの重さ(毛糸のやわらかさ)、石どうしのぶつかり、だけ。長さは芯の半径、時は √(半径/重力)
(function (G) {
  const DT = .0025, K = 1500, CN = 45, CT = 90, MU = .8, I = .32, NAMAE = { DT };
  const ishi = (V, x, y, R, z) => ({ V, n: V.length / 3, x, y, z: z || 1, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, R: R.slice(), k: 0, L: null, cx: x, cy: y, fz: 0, r: 0, om: 1 }), tama = (r, x, y) => ({ ...ishi([], x, y, [1, 0, 0, 0, 1, 0, 0, 0, 1], r), r, maru: r }); // tama: ただの丸い玉
  function susumu(S, o) { // o: {sa: 坂, om: ころがりの重さ}
    for (const b of S) { const { V, R } = b;
      if (b.k-- <= 0) { b.k = 16; const L = []; const m = -b.z + .08; for (let i = 0, j = 0; i < b.n; i++, j += 3) if (R[6] * V[j] + R[7] * V[j + 1] + R[8] * V[j + 2] < m) L.push(j); b.L = L; }
      let fx = 0, fy = o.sa, fz = -o.co, tx = 0, ty = 0, tz = 0, N = 0, cx = 0, cy = 0; const C = [];
      if (b.maru) { const dep = b.maru - b.z; if (dep > 0) { N = K * dep; C.push(0, 0, -b.maru, N, b.vz); } }
      for (const j of b.L) { const a = V[j], c = V[j + 1], d = V[j + 2], rz = R[6] * a + R[7] * c + R[8] * d, dep = -(b.z + rz); if (dep <= 0) continue;
        const rx = R[0] * a + R[1] * c + R[2] * d, ry = R[3] * a + R[4] * c + R[5] * d, uz = b.vz + b.wx * ry - b.wy * rx; let n = K * dep; C.push(rx, ry, rz, n, uz); N += n; }
      if (N) { let M = 0; for (let i = 0; i < C.length; i += 5) { const g = C[i + 3] / N, f = Math.max(0, C[i + 3] - CN * g * C[i + 4]); C[i + 3] = f; M += f; }
        if (M) for (let i = 0; i < C.length; i += 5) { const rx = C[i], ry = C[i + 1], rz = C[i + 2], n = C[i + 3]; const ux = b.vx + b.wy * rz - b.wz * ry, uy = b.vy + b.wz * rx - b.wx * rz; let k = CT * n / M; const u = Math.sqrt(ux * ux + uy * uy); if (k * u > MU * n) k = MU * n / u; const gx = -k * ux, gy = -k * uy;
          fx += gx; fy += gy; fz += n; tx += ry * n - rz * gy; ty += rz * gx - rx * n; tz += rx * gy - ry * gx; cx += rx * n; cy += ry * n; }
        if (M) { b.cx = b.x + cx / M; b.cy = b.y + cy / M; } b.fz = M; } else b.fz = 0;
      if (b.fz) { tx -= o.om * b.wx; ty -= o.om * b.wy; tz -= o.om * b.wz; }
      b.ax = fx; b.ay = fy; b.az = fz; b.tx = tx; b.ty = ty; b.tz = tz; }
    if (o.rr) for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) { const a = S[i], b = S[j], dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d2 = dx * dx + dy * dy + dz * dz, D = (a.r || o.rr) + (b.r || o.rr); if (d2 >= D * D) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, u = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz, f = Math.max(0, 400 * (D - d) - 8 * u); o.atari = (o.atari || 0) + 1; a.ax += f * nx; a.ay += f * ny; a.az += f * nz; b.ax -= f * nx; b.ay -= f * ny; b.az -= f * nz; }
    for (const b of S) { b.vx += b.ax * DT; b.vy += b.ay * DT; b.vz += b.az * DT; b.wx += b.tx * DT / I; b.wy += b.ty * DT / I; b.wz += b.tz * DT / I; b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; mawasu(b.R, b.wx * DT, b.wy * DT, b.wz * DT); } }
  function mawasu(R, x, y, z) { for (let c = 0; c < 3; c++) { const a = R[c], b = R[c + 3], d = R[c + 6]; const p = a - z * b / 2 + y * d / 2, q = b + z * a / 2 - x * d / 2, r = d - y * a / 2 + x * b / 2; R[c] = a - z * q + y * r; R[c + 3] = b + z * p - x * r; R[c + 6] = d - y * p + x * q; }
    // 直角にもどす
    let l = 1 / Math.sqrt(R[0] * R[0] + R[1] * R[1] + R[2] * R[2]); R[0] *= l; R[1] *= l; R[2] *= l; const e = R[0] * R[3] + R[1] * R[4] + R[2] * R[5]; R[3] -= e * R[0]; R[4] -= e * R[1]; R[5] -= e * R[2]; l = 1 / Math.sqrt(R[3] * R[3] + R[4] * R[4] + R[5] * R[5]); R[3] *= l; R[4] *= l; R[5] *= l; R[6] = R[1] * R[5] - R[2] * R[4]; R[7] = R[2] * R[3] - R[0] * R[5]; R[8] = R[0] * R[4] - R[1] * R[3]; }
  Object.assign(NAMAE, { ishi, tama, susumu }); if (typeof module !== "undefined") module.exports = NAMAE; else G.Butsuri = NAMAE;
})(this);
