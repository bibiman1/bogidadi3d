// 石をほんとうに転がして、ねらいの道からどれだけ外れるかを見る。node tamesu.js 束.json(python が書く)→ 一行ずつ
const B = require("./butsuri.js"), fs = require("fs"), L = JSON.parse(fs.readFileSync(process.argv[2])), sa = +(process.env.SA || .12), om = +(process.env.OM || .35), PN = +(process.env.PN || 6);
L.forEach((q, k) => { const V = Float64Array.from(q.V.flat()), b = B.ishi(V, q.X0, q.Y0, q.R), o = { sa, co: Math.sqrt(1 - sa * sa), om }, n = q.x.length; let mx = 0, t = 0, per = 0, last = 0; const T = [];
  for (; t < 1200 / B.DT; t++) { B.susumu([b], o); if (t % 40) continue; if (b.y > (per + 1) * q.P) { per++; T.push((t * B.DT - last)); last = t * B.DT; if (per >= PN) break; } let y = b.y % q.P; if (y < 0) y = 0; let i = 0; while (i < n - 1 && q.y[i + 1] < y) i++; const e = Math.abs(q.x[i] - b.x); if (e > mx) mx = e; if (mx > 1.2) break; }
  console.log(JSON.stringify({ k: q.k, per, zure: +mx.toFixed(3), T: T.map((v) => +v.toFixed(1)) })); });
