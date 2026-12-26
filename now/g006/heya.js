// 部屋の決まりと、部屋をぜんぶ調べる計算。0 板なし 1 \の板 2 /の板。板は、当たった者を直角に曲げ、自分も反対を向く
(function (G) {
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], R = [[0, 1, 2, 3], [1, 0, 3, 2], [3, 2, 1, 0]];
  function aruku(w, h, heya) { // 左上から右向きに入れて、出るまで
    const g = Array.from(heya, Number), o = []; let x = 0, y = 0, d = 0; while (x >= 0 && y >= 0 && x < w && y < h) { const c = y * w + x, e = R[g[c]][d]; o.push({ x, y, c, i: d, o: e, ita: g[c] }); if (g[c]) g[c] = 3 - g[c]; d = e; x += DX[d]; y += DY[d]; } return o;
  }
  // まだ踏んでいない床は決めずにおき、踏んだ時に三つに分ける。踏まれない床のちがいは、3 の何乗かで数える。ひとつも抜けない
  function shiraberu(w, h) {
    const n = w * h, kazu = [], P = Array.from({ length: n + 1 }, (_, i) => 3 ** i); let best = 0, heya = null, onaji = 0;
    (function go(x, y, d, k, b, o, o0, nk, t) { for (;;) { if (x < 0 || y < 0 || x >= w || y >= h) { kazu[t] = (kazu[t] || 0) + P[n - nk]; if (t > best) { best = t; onaji = 0; } if (t === best) { onaji += P[n - nk]; heya = [k, b, o0]; } return; } const m = 1 << (y * w + x); if (!(k & m)) { k |= m; nk++; t++; go(x + DX[d], y + DY[d], d, k, b, o, o0, nk, t); let e = R[2][d]; go(x + DX[e], y + DY[e], e, k, b | m, o | m, o0, nk, t); e = R[1][d]; go(x + DX[e], y + DY[e], e, k, b | m, o, o0 | m, nk, t); return; } if (b & m) { d = R[o & m ? 1 : 2][d]; o ^= m; } x += DX[d]; y += DY[d]; t++; } })(0, 0, 0, 0, 0, 0, 0, 0, 0);
    let s = ""; for (let i = 0; i < n; i++) s += heya[1] >> i & 1 ? heya[2] >> i & 1 ? 1 : 2 : 0; return { w, h, heya: s, kazu: Array.from({ length: best + 1 }, (_, i) => kazu[i] || 0), onaji };
  }
  G.HEYA = { DX, DY, aruku, shiraberu };
})(typeof window === "undefined" ? module.exports : window);
