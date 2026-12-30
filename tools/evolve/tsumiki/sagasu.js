// 建てたい物を渡すと、上からばらまくだけで、ぶつかり、はねて、ひとりでにそれが建つ、落とし方を返す。
// node sagasu.js shiro [種=1] [1こあたりの秒=60] → out-shiro.json。いま動いている世界に一つ足し、何万とおりも落としてみて、おさまる物だけを残す。
// 一段め: ほかの積み木の動きは録画のまま、足した一つだけを落とす(速い)。二段め: 全部をいっしょに計算しなおす(本当)。
const B = require(process.env.B || "../../../now/g023/butsuri.js"), fs = require("fs"), K = require("./kata.js"), [na, seed = 1, sec = 60] = process.argv.slice(2), Z = K[na];
let r0 = (+seed * 2654435761) >>> 0; const R = () => { r0 = (r0 + 0x6D2B79F5) | 0; let t = Math.imul(r0 ^ r0 >>> 15, 1 | r0); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = (v) => Math.round(v * 1e4) / 1e4;
const Y0 = +(process.env.Y0 || 24), UE = 400;
const mk = (p) => B.mono(p.k, p.x, p.y, p.c, p.s, p.vx, p.vy, p.w);
const fuku = (w) => { const b = w.b.map((q) => ({ ...q, X: q.X.slice(), Y: q.Y.slice(), NX: q.NX.slice(), NY: q.NY.slice() })), c = new Map(); for (const [k, m] of w.c) c.set(k, { ...m, p: m.p.map((q) => ({ ...q })) }); return { b, c, t: w.t, oto: 0 }; };
const mato = Z.map(([k, x, y]) => ({ k, x, y: y + (k[2] === 3 ? k[1] / 3 : k[1] / 2) }));
const muki = (b, k) => k[2] === 3 ? b.c > .998 : k[0] === k[1] ? Math.max(Math.abs(b.c), Math.abs(b.s)) > .998 : Math.abs(b.c) > .998;
const zure = (b, m) => Math.max(Math.abs(b.x - m.x), Math.abs(b.y - m.y) * 1.5);
function rokuga(w, n) { const F = [], o = fuku(w); for (let i = 0; i < n; i++) { const pre = F.length ? F[F.length - 1] : null; F.push(o.b.map((q, j) => pre && q.neru && pre[j].neru ? pre[j] : ({ neru: q.neru, K: q.K, R: q.R, yuka: q.yuka, x: q.x, y: q.y, vx: q.vx, vy: q.vy, w: q.w, X: q.X.slice(), Y: q.Y.slice(), NX: q.NX.slice(), NY: q.NY.slice() }))); if (o.b.every((q) => q.neru)) break; B.susumu(o); } return F; }
function hitori(F, p, m) { // 録画の中へ、一つだけ
  const b = mk(p); let old = new Map(), calm = 0, hit = 0, last = -99, kai = 0; const w = { oto: 0 };
  for (let t = 0; t < 1100; t++) { const f = F[Math.min(t, F.length - 1)], C = [], now = new Map(); b.vy -= B.G * B.DT;
    for (let j = 0; j < f.length; j++) { const A = f[j]; if (j) { const dx = A.x - b.x, dy = A.y - b.y, r = A.R + b.R + .03; if (dx * dx + dy * dy > r * r) continue; } else if (b.y - b.R > .03) continue; const c = B.ataru(A, b); if (!c) continue; B.awase(c, old.get(j)); now.set(j, c); c.A = { x: A.x, y: A.y, vx: A.vx, vy: A.vy, w: A.w }; c.B = b; c.ma = c.ia = 0; c.mb = b.im; c.ib = b.ii; C.push(c); }
    old = now; w.oto = 0; if (C.length) B.toku(C, w); if (w.oto < -4 && t - last > 12) { hit++; last = t; } kai += Math.abs(b.w) * B.DT; B.ugoku(b);
    if (hit && (b.y < m.y - 1.2 && b.vy < 0 && b.y + 9 < m.y || Math.abs(b.x - m.x) > 9)) return null;
    if (C.length && b.vx * b.vx + b.vy * b.vy < .02 && b.w * b.w < .02) { if (++calm > 24) { if (zure(b, m) < .16 && muki(b, m.k)) return { hit, kai, z: zure(b, m) }; return null; } } else calm = 0; } return null; }
function minna(w, p, k) { const o = fuku(w); o.b.push(mk(p)); let i = 0; for (; i < 1500; i++) { B.susumu(o); if (i > 200 && o.b.every((q) => q.neru)) break; } let z = 0; for (let j = 0; j <= k; j++) { const q = o.b[j + 1]; if (!q.neru || !muki(q, mato[j].k)) return null; z = Math.max(z, zure(q, mato[j])); } return { z, t: o.t }; }
let W = B.sekai(), out = [], T = 0; const t00 = Date.now(), gap = +(process.env.GAP || 26); let wait = 0;
const sasae = (k) => { const m = Z[k]; let a = -1e9; for (let j = 0; j < k; j++) { const q = Z[j]; if (Math.abs(q[2] + q[0][1] - m[2]) < .01 && Math.abs(q[1] - m[1]) < (q[0][0] + m[0][0]) / 2) a = Math.max(a, out[j].ok); } return a; };
for (let k = 0; k < Z.length; k++) { const m = mato[k]; let best = null, more = 0;
  while (!best && more < 6) { const at = Math.max(k ? out[k - 1].t + gap : 0, sasae(k) - 215) + more * 40, w = fuku(W); while (w.t < at) B.susumu(w); const F = rokuga(w, 1100), t0 = Date.now(); let n = 0, a = 0;
    while (Date.now() - t0 < sec * 1000) { n++; const u = R() * 2 - 1, v = R() * 2 - 1, l = Math.sqrt(u * u + v * v) || 1; let p; if (best && R() < .3) { p = { ...best.p }; p.x = ri(p.x + (R() - .5) * .2); p.vx = ri(p.vx + (R() - .5) * .3); p.w = ri(p.w + (R() - .5) * .3); } else p = { k: m.k, x: ri(m.x + (R() - .5) * 9), y: Y0, c: ri(u / l), s: ri(v / l), vx: ri((R() - .5) * 12), vy: ri(-4 - R() * 10), w: ri((R() - .5) * 24) }; const h = hitori(F, p, m); if (!h) continue; a++; const ten = Math.min(h.hit, 5) + Math.min(h.kai, 9) * .25; if (best && ten - 1.2 <= best.ten) continue; const q = minna(w, p, k); if (!q || q.z > .2) continue; const te = Math.min(h.hit, 5) + Math.min(h.kai, 9) * .25 - q.z * 12 - Math.max(0, (q.t - at) / 240 - 1) * 2.5; if (!best || te > best.ten) best = { p, ten: te, h, q, n }; }
    if (!best) { more++; console.log(" ", k, "なし", n, a); continue; } W = w; W.b.push(mk(best.p)); out.push({ t: w.t, ok: best.q.t, p: best.p }); console.log(k, JSON.stringify(m.k), "とおり", n, "おさまる", a, "ぶつかり", best.h.hit, "まわり", best.h.kai.toFixed(1), "ずれ", best.q.z.toFixed(3), "時", w.t, "→", best.q.t); }
  if (!best) { console.log("だめ", k); process.exit(1); } fs.writeFileSync(__dirname + `/out-${na}.json`, JSON.stringify(out.map((q) => [q.t, q.p.x, q.p.y, q.p.c, q.p.s, q.p.vx, q.p.vy, q.p.w, ...q.p.k])));
}
console.log("できた", ((Date.now() - t00) / 1000).toFixed(0), "秒");
