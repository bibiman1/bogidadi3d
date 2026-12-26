// 池の水。ここにあるのは、水と、底の深さと、浮いている物の重さだけ。
// 落とされた物が何かを当てる計算は、どこにも書いていない。どの浮きも、おなじ決まりで動く
"use strict";
const W = 128, H = 224, DT = .6, OX = 20, OY = 14, OG = 88, UKI = [[26, 168], [64, 168], [102, 168], [26, 202], [64, 202], [102, 202]], RU = 5, FUKASA = [.2, .8];
const TOKI = Array.from({ length: 24 }, (_, i) => { const t = (i - 9) * DT; return -t / 1.8 * Math.exp(-t * t / 2 / 3.24 + .5); }); // 小石が水をおす、時の形
const kishi = (x, y) => { const a = Math.abs(x - 63.5) - 38.5, b = Math.abs(y - 111.5) - 86.5; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 22; }; // 岸までの遠さ
function ike(D) { // D: 深さ(0..255)
  const N = W * H, h = new Float32Array(N), hx = new Float32Array(N), hy = new Float32Array(N), sg = new Float32Array(N), m = new Uint8Array(N);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const k = kishi(x, y); h[i] = FUKASA[0] + FUKASA[1] * D[i] / 255; m[i] = k < 0; const s = Math.max(0, Math.min(1, 1 + k / 5)); sg[i] = .0012 + .03 * s * s; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (x < W - 1 && m[i] && m[i + 1]) hx[i] = (h[i] + h[i + 1]) / 2; if (y < H - 1 && m[i] && m[i + W]) hy[i] = (h[i] + h[i + W]) / 2; }
  const uk = UKI.map(([X, Y]) => { const c = []; let s = 0; for (let y = Y - 7; y <= Y + 7; y++) for (let x = X - 7; x <= X + 7; x++) { const w = Math.max(0, Math.min(1, RU + .5 - Math.hypot(x - X, y - Y))); if (w) { c.push([y * W + x, w]); s += w; } } return { c: c.map(([i, w]) => [i, w / s]), y: 0, e: 0 }; });
  return { h, hx, hy, sg, m, uk, u: new Float32Array(N), o: new Float32Array(N), n: new Float32Array(N), src: null, t: 0, nagi: 0 };
}
function otosu(P, ishi) { // 小石を水へ。重さは、みんなで 1
  const s = new Float32Array(W * H); let a = 0; for (const [X, Y] of ishi) for (let y = Math.round(Y) - 5; y <= Math.round(Y) + 5; y++) for (let x = Math.round(X) - 5; x <= Math.round(X) + 5; x++) { if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue; const g = Math.exp(-((x - X) ** 2 + (y - Y) ** 2) / 5.12); s[y * W + x] += g; a += g; } for (let i = 0; i < s.length; i++) s[i] /= a; P.src = s; P.t = 0;
}
const TAKASA = 2200; // 絵にするときの波の高さ
function ippo(P) {
  const { hx, hy, sg, u, o, n, src } = P, d = DT * DT, g = P.nagi;
  for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) { const c = u[i], S = sg[i] + g; n[i] = (2 * c - (1 - S) * o[i] + d * (hx[i] * (u[i + 1] - c) - hx[i - 1] * (c - u[i - 1]) + hy[i] * (u[i + W] - c) - hy[i - W] * (c - u[i - W]))) / (1 + S); }
  if (src && P.t < TOKI.length) { const s = TOKI[P.t] * d; for (let i = 0; i < n.length; i++) n[i] += src[i] * s / (1 + sg[i]); }
  P.o = u; P.u = n; P.n = o; P.t++;
for (const k of P.uk) { let y = 0; for (const [i, w] of k.c) y += n[i] * w; k.y = y * TAKASA; k.e += k.y * k.y; } // 浮きは水に乗って、ゆれた分をためるだけ
}
// 色とふくらみは、みんなで決まった量しかない。ゆれた分(の三乗)ずつ、分けあう。決まりは、どの浮きもおなじ
const wakeru = (P) => { let s = 1e-9, a = 0; for (const k of P.uk) { s += (k.e / 1e3) ** 3; a += k.e; } return P.uk.map((k) => (k.e / 1e3) ** 3 / s * (1 - Math.exp(-a / 7000))); };
function tsubu(S, ox, oy, sz, step = 2.2) { // 線を、おなじ間の小石にする
  const o = []; for (const s of S) { const z = s.map(([x, y]) => [x * sz + ox, y * sz + oy]), d = [0]; for (let i = 1; i < z.length; i++) d.push(d[i - 1] + Math.hypot(z[i][0] - z[i - 1][0], z[i][1] - z[i - 1][1])); const L = d[d.length - 1], m = Math.max(1, Math.round(L / step)); for (let j = 0, i = 0; j <= m; j++) { const q = L * j / m; while (i < z.length - 2 && d[i + 1] < q) i++; const f = d[i + 1] > d[i] ? Math.min(1, (q - d[i]) / (d[i + 1] - d[i])) : 0, b = z[i + 1] || z[i], x = z[i][0] + (b[0] - z[i][0]) * f, y = z[i][1] + (b[1] - z[i][1]) * f; if (Math.round(x) >= 5 && Math.round(x) < OG - 5 && Math.round(y) >= 5 && Math.round(y) < OG - 5) o.push([x + OX, y + OY]); } } return o;
}
if (typeof module !== "undefined") module.exports = { W, H, OG, ike, otosu, ippo, tsubu, wakeru };
