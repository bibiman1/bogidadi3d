// 紙を折る。折り目 [c,s,d] は、c*x+s*y>=d の側をそのままにし、反対の側を鏡うつしにかぶせる
"use strict";
const ORI = {
  // 紙の面を、折り目で切って重ねる。下から上の順。u は、うら返しか
  kiru(F, l) { const a = [], b = []; for (const f of F) { const P = f.p, n = P.length, x = [], y = []; for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n], p = l[0] * A[0] + l[1] * A[1] - l[2], q = l[0] * B[0] + l[1] * B[1] - l[2]; (p >= 0 ? x : y).push(A); if ((p >= 0) !== (q >= 0)) { const t = p / (p - q), C = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; x.push(C); y.push(C); } } if (ORI.men(x) > 1e-6) a.push({ p: x, u: f.u }); if (ORI.men(y) > 1e-6) b.push({ p: y, u: f.u }); } return [a, b]; },
  men(P) { let s = 0; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length]; s += A[0] * B[1] - A[1] * B[0]; } return Math.abs(s) / 2; },
  utsu(q, l) { const e = 2 * (l[0] * q[0] + l[1] * q[1] - l[2]); return [q[0] - e * l[0], q[1] - e * l[1]]; },
  tatamu(q, L, k) { for (let i = 0; i < k; i++) if (L[i][0] * q[0] + L[i][1] * q[1] < L[i][2]) q = ORI.utsu(q, L[i]); return q; },
  // 針を p に一度さした紙を、後ろからほどいて、穴の全部を出す
  hiraku(p, L, w, h) { let S = [p]; for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; S = S.filter((s) => l[0] * s[0] + l[1] * s[1] >= l[2]); if (S.length > 4000) break; S = S.concat(S.map((s) => ORI.utsu(s, l))); } return S.filter((s) => Math.abs(s[0]) < w && Math.abs(s[1]) < h); }
};
if (typeof module !== "undefined") module.exports = ORI;
