// 部屋を渡すと、つじつまの合う成り行きを、ひとつ残らず返す。答えは、どこにも書いていない。ひらくたびに、ここで見つける
// 決まり: 一歩に一ます。板(1=\ 2=/)では曲がる。板のない所で出会うと、みんな自分の右へ曲がる。右のはしから出ると、七歩前の、左のはしから入ってくる
"use strict";
const N5 = 5, T = 7, M = 18, ALL = 2 ** 25 - 1, L = 1 | 1 << 5 | 1 << 10 | 1 << 15 | 1 << 20, RR = L << 4; // ます (x,y) = ビット y*5+x。向き 0=右 1=下 2=左 3=上
function arieru(heya, e, s, lim) { // e=入る列 s=入る時刻。左のはしが人を出すのは、時刻 0〜17 だけ
  let a = 0, b = 0; for (let i = 0; i < 25; i++) { if (heya[i] === "1") a |= 1 << i; if (heya[i] === "2") b |= 1 << i; } const f = ~(a | b), A = new Int32Array(M), out = [], my = (e + 4 + s) & 1; let og, cl, cnt, mita = 0;
  const go = (d0, d1, d2, d3, t) => { if (cnt >= lim) return; if (t === M + T) { cnt++; if (og && out.length < 4) out.push(A.slice()); return; } if (og && t === s) d3 |= 1 << (20 + e); const w = t + 1 - T, ck = w >= 0 && w < M; let V = 0, z = 0; if (t < M) for (let y = 0; y < 5; y++) if (((y + t) & 1) === cl) V |= 1 << (y * 5);
    do { mita++; const c0 = d0 | z; if (t < M) A[t] = z; const m = ((c0 & d1) | (d2 & d3) | ((c0 | d1) & (d2 | d3))) & f, k = f & ~m, o0 = (c0 & k) | (d3 & m) | (d1 & a) | (d3 & b), x = (o0 >> 4) & L; if (!ck || x === A[w]) go((o0 & ~RR) << 1, (((d1 & k) | (c0 & m) | (c0 & a) | (d2 & b)) << 5) & ALL, (((d2 & k) | (d1 & m) | (d3 & a) | (d1 & b)) & ~L) >> 1, ((d3 & k) | (d2 & m) | (d2 & a) | (c0 & b)) >> 5, t + 1); z = (z - V) & V; } while (z && cnt < lim); };
  og = true; cl = my; cnt = 0; go(0, 0, 0, 0, 0); let n = cnt; og = false; cl = my ^ 1; cnt = 0; go(0, 0, 0, 0, 0); n *= cnt; // 市松のもう一方の組は、はじめの子とけっして出会わない。別に数えて、かける
  return { kazu: n, mita, michi: out.map((q) => ou(heya, e, s, q)) }; }
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
function ou(heya, e, s, A) { // ひとりずつの道にほどく。返すのは [時刻, x, y, 入る向き, 出る向き, ぶつかったか] のならび。0 番が、はじめの子
  const at = new Map(), E = M + T + 60; let P = []; for (let t = 0; t < E; t++) { if (t === s) P.push([e, 4, 3]); if (t < M) for (let y = 0; y < 5; y++) if (A[t] >> (y * 5) & 1) P.push([0, y, 0]); const c = {}; for (const p of P) { const i = p[1] * 5 + p[0]; c[i] = (c[i] || 0) + 1; } const Q = []; for (const [x, y, d] of P) { const i = y * 5 + x, m = +heya[i], bu = !m && c[i] > 1, o = m === 1 ? d ^ 1 : m === 2 ? 3 - d : bu ? (d + 1) & 3 : d; at.set(t * 100 + i * 4 + d, [t, x, y, d, o, bu ? 1 : 0]); const nx = x + DX[o], ny = y + DY[o]; if (nx >= 0 && ny >= 0 && nx < 5 && ny < 5) Q.push([nx, ny, o]); } P = Q; }
  const used = new Set(), one = (t, x, y, d) => { const r = [], g = t * 100 + (y * 5 + x) * 4 + d; for (let k = g, n = 0; n < 400; n++) { const q = at.get(k); if (!q || (n && k === g)) break; used.add(k); r.push(q); let nx = q[1] + DX[q[4]], ny = q[2] + DY[q[4]], nt = q[0] + 1; if (nx === 5) { nt -= T; nx = 0; if (nt < 0 || nt >= M) break; } if (nx < 0 || ny < 0 || ny > 4) break; k = nt * 100 + (ny * 5 + nx) * 4 + q[4]; } return r; };
  const R = [one(s, e, 4, 3)]; for (const [k, q] of at) if (!used.has(k)) R.push(one(q[0], q[1], q[2], q[3])); return R; } // 残りは、入口のない輪
if (typeof module !== "undefined") module.exports = { arieru, T, M }; else if (typeof WorkerGlobalScope !== "undefined") onmessage = (e) => postMessage({ i: e.data.i, ...arieru(e.data.heya, e.data.e, e.data.s, 99) });
