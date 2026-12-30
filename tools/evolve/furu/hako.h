// 箱と積み木の決まり。重さ、ぶつかり、こすれ、はねかえりだけ。g023 の butsuri.js を C にうつし、「動く箱」を足した。
// さがす時(gcc)と、見せる時(wasm)で、おなじこの一枚を使う。足す・引く・かける・わる・平方根だけなので、最後の桁まで同じに動く。
#ifdef __wasm__
#define SQ __builtin_sqrt
#define EXP __attribute__((visibility("default")))
void *memset(void *p, int c, unsigned long n) { char *q = p; while (n--) *q++ = c; return p; }
void *memcpy(void *p, const void *s, unsigned long n) { char *q = p; const char *r = s; while (n--) *q++ = *r++; return p; }
#else
#include <math.h>
#include <string.h>
#define SQ sqrt
#define EXP
#endif
#define DT (1. / 240)
#define G 42.
#define MU .55
#define EE .32
#define SLOP .004
#define IT 12
#define NB 16
#define KB 3 // はじめの三つは、箱(床、左、右)
#define KG 4 // ひとふりの、曲がり角の数
typedef struct { int n; double vx[4], vy[4], nx[4], ny[4], R; } Kata;
typedef struct { double x, y, c, s, vx, vy, w, im, ii; double X[4], Y[4], NX[4], NY[4]; } Mono;
typedef struct { double x, y, d, jn, jt, ax, ay, bx, by, mn, mt, e; int k; } Ten;
typedef struct { int n; double nx, ny; Ten p[2]; } Fure;
typedef struct { double x[KG], y[KG], a[KG], d[KG]; } Furi; // 角ごとの、横、縦、かたむき、かかる秒。さいごの角は (0,0,0)
typedef struct { int nb, t, shizu, neru, fu, ft; double oto, hx, hy, ha; Furi f; Mono b[NB]; Fure c[NB][NB]; } Sekai;
static Kata KT[NB]; static double HW = 4.5, HH = 4;
static double mn2(double a, double b) { return a < b ? a : b; } static double mx2(double a, double b) { return a > b ? a : b; } static double ab(double a) { return a < 0 ? -a : a; }
static void sc(double a, double *s, double *c) { double q = a * a; *s = a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72)))); *c = 1 - q / 2 * (1 - q / 12 * (1 - q / 30 * (1 - q / 56))); double l = SQ(*s * *s + *c * *c); *s /= l; *c /= l; }
static void kata(int i, int n, const double *vx, const double *vy, Mono *b) { Kata *K = &KT[i]; K->n = n; double A = 0, I = 0, R = 0;
  for (int k = 0; k < n; k++) { int j = (k + 1) % n; double ex = vx[j] - vx[k], ey = vy[j] - vy[k], l = SQ(ex * ex + ey * ey), cr = vx[k] * vy[j] - vy[k] * vx[j]; K->vx[k] = vx[k]; K->vy[k] = vy[k]; K->nx[k] = ey / l; K->ny[k] = -ex / l; A += cr / 2; I += cr * (vx[k] * vx[k] + vx[k] * vx[j] + vx[j] * vx[j] + vy[k] * vy[k] + vy[k] * vy[j] + vy[j] * vy[j]) / 12; R = mx2(R, SQ(vx[k] * vx[k] + vy[k] * vy[k])); }
  K->R = R; b->im = i < KB ? 0 : 1 / A; b->ii = i < KB ? 0 : 1 / I; }
static void utsu(int i, Mono *b) { Kata *K = &KT[i]; for (int k = 0; k < K->n; k++) { b->X[k] = b->x + b->c * K->vx[k] - b->s * K->vy[k]; b->Y[k] = b->y + b->s * K->vx[k] + b->c * K->vy[k]; b->NX[k] = b->c * K->nx[k] - b->s * K->ny[k]; b->NY[k] = b->s * K->nx[k] + b->c * K->ny[k]; } }
static void hakoOku(Sekai *w) { double s, c; sc(w->ha, &s, &c); for (int i = 0; i < KB; i++) { Mono *b = &w->b[i]; b->x = w->hx; b->y = w->hy; b->c = c; b->s = s; utsu(i, b); } }
static double hanare(int ia, int ib, const Mono *A, const Mono *B, int *si) { double m = -1e9; int n = KT[ia].n, k = KT[ib].n; for (int i = 0; i < n; i++) { double nx = A->NX[i], ny = A->NY[i], d = nx * A->X[i] + ny * A->Y[i], q = 1e9; for (int j = 0; j < k; j++) { double t = nx * B->X[j] + ny * B->Y[j]; if (t < q) q = t; } q -= d; if (q > m) { m = q; *si = i; if (m > .02) return m; } } return m; }
static int ataru(int ia, int ib, const Mono *A, const Mono *B, Fure *o) { int i, i1, k1; double a = hanare(ia, ib, A, B, &i1); if (a > .02) return 0; double b = hanare(ib, ia, B, A, &k1); if (b > .02) return 0;
  const Mono *P = A, *Q = B; int pi = ia, qi = ib; double f = 1; i = i1; if (b > a + .002) { P = B; Q = A; pi = ib; qi = ia; i = k1; f = -1; }
  double nx = P->NX[i], ny = P->NY[i]; int pn = KT[pi].n, qn = KT[qi].n, j = 0; double m = 1e9; for (int k = 0; k < qn; k++) { double d = nx * Q->NX[k] + ny * Q->NY[k]; if (d < m) { m = d; j = k; } }
  int i2 = (i + 1) % pn, j2 = (j + 1) % qn; double tx = -ny, ty = nx, lo = tx * P->X[i] + ty * P->Y[i], hi = tx * P->X[i2] + ty * P->Y[i2], d0 = nx * P->X[i] + ny * P->Y[i], x1 = Q->X[j], y1 = Q->Y[j], x2 = Q->X[j2], y2 = Q->Y[j2], t1 = tx * x1 + ty * y1, t2 = tx * x2 + ty * y2;
  if (t1 < t2) { double q = x1; x1 = x2; x2 = q; q = y1; y1 = y2; y2 = q; q = t1; t1 = t2; t2 = q; } if (t1 < lo || t2 > hi) return 0;
  double t0 = t1; if (t1 > hi) { double u = (hi - t2) / (t1 - t2); x1 = x2 + (x1 - x2) * u; y1 = y2 + (y1 - y2) * u; t0 = hi; } if (t2 < lo) { double u = (lo - t2) / (t0 - t2); x2 = x2 + (x1 - x2) * u; y2 = y2 + (y1 - y2) * u; }
  int n = 0; double s1 = nx * x1 + ny * y1 - d0, s2 = nx * x2 + ny * y2 - d0; int kk = (f > 0 ? 1 : 512) * 1 + (i * 64 + j * 2);
  if (s1 < .02) { Ten *p = &o->p[n++]; p->x = x1; p->y = y1; p->d = s1; p->k = kk; p->jn = p->jt = 0; } if (s2 < .02) { Ten *p = &o->p[n++]; p->x = x2; p->y = y2; p->d = s2; p->k = kk + 1; p->jn = p->jt = 0; }
  o->n = n; o->nx = nx * f; o->ny = ny * f; return n; }
static inline void oshi(Mono *A, Mono *B, const Fure *m, const Ten *p, double n, double t) { double x = m->nx * n - m->ny * t, y = m->ny * n + m->nx * t; A->vx -= x * A->im; A->vy -= y * A->im; A->w -= (p->ax * y - p->ay * x) * A->ii; B->vx += x * B->im; B->vy += y * B->im; B->w += (p->bx * y - p->by * x) * B->ii; }
// ひとふりの t 秒めの、箱の場所。角と角のあいだは、なめらかに
static int furiAt(const Furi *f, double t, double *x, double *y, double *a) { double px = 0, py = 0, pa = 0; for (int k = 0; k < KG; k++) { if (t < f->d[k]) { double u = t / f->d[k]; u = u * u * (3 - 2 * u); *x = px + (f->x[k] - px) * u; *y = py + (f->y[k] - py) * u; *a = pa + (f->a[k] - pa) * u; return 1; } t -= f->d[k]; px = f->x[k]; py = f->y[k]; pa = f->a[k]; } *x = px; *y = py; *a = pa; return 0; }
static void susumu(Sekai *w) { w->t++; w->oto = 0; if (w->neru && !w->fu) return; int n = w->nb;
  if (w->fu) { w->neru = 0; w->shizu = 0; w->ft++; double x, y, a; int mada = furiAt(&w->f, w->ft * DT, &x, &y, &a); double vx = (x - w->hx) / DT, vy = (y - w->hy) / DT, va = (a - w->ha) / DT; for (int i = 0; i < KB; i++) { Mono *b = &w->b[i]; b->vx = vx; b->vy = vy; b->w = va; } if (!mada) w->fu = 0; }
  else for (int i = 0; i < KB; i++) w->b[i].vx = w->b[i].vy = w->b[i].w = 0;
  for (int i = KB; i < n; i++) w->b[i].vy -= G * DT;
  int L[NB * NB][2], nl = 0;
  for (int i = 0; i < n; i++) for (int j = i < KB ? KB : i + 1; j < n; j++) { Mono *A = &w->b[i], *B = &w->b[j]; Fure *o = &w->c[i][j], q; if (i >= KB) { double dx = A->x - B->x, dy = A->y - B->y, R = KT[i].R + KT[j].R + .03; if (dx * dx + dy * dy > R * R) { o->n = 0; continue; } }
    if (!ataru(i, j, A, B, &q)) { o->n = 0; continue; } for (int a = 0; a < q.n; a++) for (int b = 0; b < o->n; b++) if (q.p[a].k == o->p[b].k) { q.p[a].jn = o->p[b].jn; q.p[a].jt = o->p[b].jt; } *o = q; L[nl][0] = i; L[nl++][1] = j; }
  for (int l = 0; l < nl; l++) { Mono *A = &w->b[L[l][0]], *B = &w->b[L[l][1]]; Fure *m = &w->c[L[l][0]][L[l][1]]; for (int k = 0; k < m->n; k++) { Ten *p = &m->p[k]; p->ax = p->x - A->x; p->ay = p->y - A->y; p->bx = p->x - B->x; p->by = p->y - B->y; double ra = p->ax * m->ny - p->ay * m->nx, rb = p->bx * m->ny - p->by * m->nx, ta = p->ax * m->nx + p->ay * m->ny, tb = p->bx * m->nx + p->by * m->ny; p->mn = 1 / (A->im + B->im + A->ii * ra * ra + B->ii * rb * rb); p->mt = 1 / (A->im + B->im + A->ii * ta * ta + B->ii * tb * tb);
      double vn = (B->vx - B->w * p->by - A->vx + A->w * p->ay) * m->nx + (B->vy + B->w * p->bx - A->vy - A->w * p->ax) * m->ny; p->e = p->d > 0 ? -p->d / DT : mn2(-(p->d + SLOP) * .12 / DT, 6); if (p->d > -SLOP && p->d <= 0) p->e = 0; if (vn < -2.5 && p->d < .012) p->e = mx2(p->e, -EE * vn); if (vn < w->oto) w->oto = vn; } }
  for (int l = 0; l < nl; l++) { Fure *m = &w->c[L[l][0]][L[l][1]]; for (int k = 0; k < m->n; k++) oshi(&w->b[L[l][0]], &w->b[L[l][1]], m, &m->p[k], m->p[k].jn, m->p[k].jt); }
  for (int q = 0; q < IT; q++) for (int l = 0; l < nl; l++) { Mono *A = &w->b[L[l][0]], *B = &w->b[L[l][1]]; Fure *m = &w->c[L[l][0]][L[l][1]]; for (int k = 0; k < m->n; k++) { Ten *p = &m->p[k];
      double dx = B->vx - B->w * p->by - A->vx + A->w * p->ay, dy = B->vy + B->w * p->bx - A->vy - A->w * p->ax, vt = -dx * m->ny + dy * m->nx, j = -vt * p->mt, o = p->jt, mx = MU * p->jn; p->jt = mx2(-mx, mn2(mx, o + j)); oshi(A, B, m, p, 0, p->jt - o);
      dx = B->vx - B->w * p->by - A->vx + A->w * p->ay; dy = B->vy + B->w * p->bx - A->vy - A->w * p->ax; double vn = dx * m->nx + dy * m->ny; j = (p->e - vn) * p->mn; o = p->jn; p->jn = mx2(0, o + j); oshi(A, B, m, p, p->jn - o, 0); } }
  int calm = !w->fu; for (int i = KB; i < n; i++) { Mono *b = &w->b[i]; b->x += b->vx * DT; b->y += b->vy * DT; double a = b->w * DT, c = b->c - b->s * a - b->c * a * a / 2, s = b->s + b->c * a - b->s * a * a / 2, l = SQ(c * c + s * s); b->c = c / l; b->s = s / l; utsu(i, b); if (b->vx * b->vx + b->vy * b->vy > .012 || b->w * b->w > .012) calm = 0; }
  if (w->ft) { double x, y, a; furiAt(&w->f, w->ft * DT, &x, &y, &a); w->hx = x; w->hy = y; w->ha = a; hakoOku(w); if (!w->fu) w->ft = 0; }
  w->shizu = calm ? w->shizu + 1 : 0; if (w->shizu > 40) { w->neru = 1; for (int i = KB; i < n; i++) w->b[i].vx = w->b[i].vy = w->b[i].w = 0; } }
static void hako(Sekai *w) { memset(w, 0, sizeof *w); w->nb = KB; double T = 3, a[4] = {-HW - T, HW + T, HW + T, -HW - T}, b[4] = {-T, -T, 0, 0}, c[4] = {-HW - T, -HW, -HW, -HW - T}, d[4] = {-T, -T, HH, HH}, e[4] = {HW, HW + T, HW + T, HW}; kata(0, 4, a, b, &w->b[0]); kata(1, 4, c, d, &w->b[1]); kata(2, 4, e, d, &w->b[2]); hakoOku(w); }
static void tasu(Sekai *w, double W, double H, int san, double x, double y, double c, double s) { int i = w->nb++; double a[4] = {-W / 2, W / 2, W / 2, -W / 2}, b[4] = {-H / 2, -H / 2, H / 2, H / 2}, a3[3] = {-W / 2, W / 2, 0}, b3[3] = {-H / 3, -H / 3, H * 2 / 3}; if (san) kata(i, 3, a3, b3, &w->b[i]); else kata(i, 4, a, b, &w->b[i]); w->b[i].x = x; w->b[i].y = y; w->b[i].c = c; w->b[i].s = s; utsu(i, &w->b[i]); }
static void furu(Sekai *w, const Furi *f) { w->f = *f; w->fu = 1; w->ft = 0; w->neru = 0; }
