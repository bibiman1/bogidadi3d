// 見せる時の口。hako.h を wasm にするだけ。sh dasu.sh で now/g025/hako.js ができる
#include "hako.h"
static Sekai W; static Furi F; static double D[NB * 4 + 8];
EXP void hajime(void) { hako(&W); }
EXP void oku(double w, double h, int san, double x, double y, double c, double s) { tasu(&W, w, h, san, x, y, c, s); }
EXP void kado(int k, double x, double y, double a, double d) { F.x[k] = x; F.y[k] = y; F.a[k] = a; F.d[k] = d; }
EXP void hure(void) { furu(&W, &F); }
EXP void ippo(void) { susumu(&W); }
EXP int nemuri(void) { return W.neru; }
EXP double *miru(void) { double s, c; sc(W.ha, &s, &c); D[0] = W.hx; D[1] = W.hy; D[2] = c; D[3] = s; for (int i = KB; i < W.nb; i++) { double *p = D + (i - KB + 1) * 4; p[0] = W.b[i].x; p[1] = W.b[i].y; p[2] = W.b[i].c; p[3] = W.b[i].s; } return D; }
// 見る人がふった時だけ、箱のかべを見えるとおりのうすさにする(こぼれた物が、かべの外で浮かないように)。さがした時のかべは、外がわに厚い
EXP void usuku(void) { double T = .35, a[4] = {-HW - T, HW + T, HW + T, -HW - T}, b[4] = {-T, -T, 0, 0}, c[4] = {-HW - T, -HW, -HW, -HW - T}, d[4] = {-T, -T, HH, HH}, e[4] = {HW, HW + T, HW + T, HW}; kata(0, 4, a, b, &W.b[0]); kata(1, 4, c, d, &W.b[1]); kata(2, 4, e, d, &W.b[2]); hakoOku(&W); }
