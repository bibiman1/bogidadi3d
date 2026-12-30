// さがす: いまの箱を、何万とおりもふってみて、建ちかけの物がのこり、一つでもふえた物だけを残す。ふりなおすのは、たまに下の段からも。
#include "hako.h"
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <pthread.h>
typedef struct { double w, h; int san; double x, y; } Oki; // 建てたい所: 幅、高さ、三角か、まん中の x、底の y(支える物を先に)
typedef struct Mato { Oki o[NB]; int n; int ato; double yuru; unsigned sasae[NB]; struct Mato *hoka; } Mato; // ato: のこりの幾つかは、上のどこにのってもよい。hoka: これでもよい、べつの建て方
static double KS[NB][3];
static void sasaeru(Mato *m) { if (m->hoka) sasaeru(m->hoka); for (int i = 0; i < m->n; i++) { m->sasae[i] = 0; for (int j = 0; j < i; j++) if (ab(m->o[j].y + m->o[j].h - m->o[i].y) < .01 && ab(m->o[j].x - m->o[i].x) < (m->o[j].w + m->o[i].w) / 2 - .01) m->sasae[i] |= 1u << j; } }
// いくつ建っているか。横のどこに建ってもよい。おなじ形の物は、入れかわってよい
static int kazu1(const Sekai *w, const Mato *m, double *ox, unsigned *mask, int *who) { int best = 0; if (mask) *mask = 0; double pw[NB], ph[NB]; for (int i = KB; i < w->nb; i++) { const Mono *b = &w->b[i]; pw[i] = 0; if (KS[i][2] > 0) { if (b->c > .997) { pw[i] = KS[i][0]; ph[i] = KS[i][1]; } } else if (ab(b->c) > .997) { pw[i] = KS[i][0]; ph[i] = KS[i][1]; } else if (ab(b->s) > .997) { pw[i] = KS[i][1]; ph[i] = KS[i][0]; } for (int k = 0; k < KT[i].n; k++) if (ab(b->X[k]) > HW - .25) pw[i] = 0; } // かべによりかかった物は、建ったと数えない
  for (int a = KB; a < w->nb; a++) if (pw[a] > 0) for (int g = 0; g < m->n && m->o[g].y == 0; g++) { if (ab(pw[a] - m->o[g].w) > .01 || ab(ph[a] - m->o[g].h) > .01) continue; double dx = w->b[a].x - m->o[g].x; for (int zz = -1; zz <= 1; zz++) { double ddx = dx + zz * .12; unsigned f = 0, u = 0; int k = 0, wh[NB]; for (int i = 0; i < NB; i++) wh[i] = -1; for (int i = 0; i < m->n; i++) { wh[i] = -1; if ((m->sasae[i] & f) != m->sasae[i]) continue; const Oki *o = &m->o[i]; double cy = o->y + (o->san ? o->h / 3 : o->h / 2); for (int j = KB; j < w->nb; j++) if (!(u >> j & 1) && pw[j] > 0 && (KS[j][2] > 0) == o->san && ab(pw[j] - o->w) < .01 && ab(ph[j] - o->h) < .01 && ab(w->b[j].x - o->x - ddx) < (o->w > 2.5 ? .33 : m->yuru) && ab(w->b[j].y - cy) < .1) { u |= 1u << j; f |= 1u << i; k++; wh[i] = j; break; } }
      if (k == m->n && m->ato) { int z = 1; while (z && k < m->n + m->ato) { z = 0; for (int j = KB; j < w->nb && !z; j++) if (!(u >> j & 1) && pw[j] > 0) for (int q = KB; q < w->nb; q++) if ((u >> q & 1) && !(KS[q][2] > 0)) { double bj = w->b[j].y - (KS[j][2] > 0 ? ph[j] / 3 : ph[j] / 2), tq = w->b[q].y + ph[q] / 2; if (ab(bj - tq) < .08 && ab(w->b[j].x - w->b[q].x) < pw[q] / 2) { u |= 1u << j; wh[k++] = j; z = 1; break; } } } }
      if (k > best) { best = k; if (ox) *ox = ddx; if (mask) *mask = f; if (who) memcpy(who, wh, sizeof wh); } } } return best; }
static __thread const Mato *KM; // いちばん建っている建て方
static int kazu(const Sekai *w, const Mato *m, double *ox, unsigned *mask, int *who) { int b = 0, wh[NB]; double x = 0; unsigned f = 0; if (who) for (int i = 0; i < NB; i++) who[i] = -1; for (; m; m = m->hoka) { for (int i = 0; i < NB; i++) wh[i] = -1; int k = kazu1(w, m, &x, &f, wh); if (k > b) { b = k; KM = m; if (ox) *ox = x; if (mask) *mask = f; if (who) memcpy(who, wh, sizeof wh); } } return b; }
typedef struct { unsigned long long s; } Ran; static double R(Ran *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (r->s >> 11) * (1. / 9007199254740992.); }
static double r4(double v) { return round(v * 1e4) / 1e4; }
static int soto(const Sekai *o) { for (int i = KB; i < o->nb; i++) { const Mono *b = &o->b[i]; if (ab(b->x) > HW + 1.2 && b->y < 20 || b->y < -.8 || b->y > 22) return 1; } return 0; }
static int dame(const Sekai *o) { for (int i = KB; i < o->nb; i++) { if (o->b[i].y < .3) return 1; for (int k = 0; k < KT[i].n; k++) if (ab(o->b[i].X[k]) > HW + .06 || o->b[i].Y[k] < -.06) return 1; } return 0; }
// nerau: つぎの所(まん中の横、幅の半分、高さ)に、のこりの物がどこまで近づいたか。うまくいかなかったふり方にも、点がつく
typedef struct { double x, hw, y, d; unsigned who; } Nerai;
static void nerau(Nerai *a, const Sekai *w, int l, double ox, unsigned f, const int *wh) { const Mato *m = KM; a->who = 0; a->d = 1e9; unsigned u = 0; for (int i = 0; i < NB; i++) if (wh[i] >= 0) u |= 1u << wh[i]; double W = 0, H = 0; int san = -1;
  if (l >= m->n) { const Mono *b = &w->b[wh[m->n - 1]]; const Oki *o = &m->o[m->n - 1]; a->x = b->x; a->hw = o->w / 2 - .2; a->y = o->y + o->h + .5; if (o->san) { a->x = w->b[wh[0]].x; a->hw = 1.8; a->y = 2.4; } }
  else for (int i = 0; i < m->n; i++) if (!(f >> i & 1) && (m->sasae[i] & f) == m->sasae[i]) { const Oki *o = &m->o[i]; a->x = ox + o->x; a->hw = .15; a->y = o->y + o->h / 2; W = o->w; H = o->h; san = o->san; break; }
  for (int j = KB; j < w->nb; j++) if (!(u >> j & 1) && (san < 0 || (KS[j][2] > 0) == san && (KS[j][0] == W && KS[j][1] == H || KS[j][1] == W && KS[j][0] == H))) a->who |= 1u << j; }
static void chikai(Nerai *a, const Sekai *o) { double hs = o->b[0].s, hc = o->b[0].c; for (int i = KB; i < o->nb; i++) if (a->who >> i & 1) { double x = o->b[i].x - o->hx, y = o->b[i].y - o->hy, lx = x * hc + y * hs, ly = -x * hs + y * hc, d = mx2(0, ab(lx - a->x) - a->hw) + mx2(0, a->y - ly); if (d < a->d) a->d = d; } }
// mamoru: 建っている物の印。ひっくり返ったり、段から落ちたら、そこでやめる
static int yaru(Sekai *o, const Furi *f, int mx, unsigned mamoru, Nerai *ne) { double y0[NB], c0[NB], s0[NB]; for (int i = KB; i < o->nb; i++) { y0[i] = o->b[i].y; c0[i] = o->b[i].c; s0[i] = o->b[i].s; } furu(o, f); int t = 0; for (; t < mx && !o->neru; t++) { susumu(o); if (ne && ne->who && !(t & 3)) chikai(ne, o); if (!(t & 15)) { if (soto(o)) return -1; if (mamoru) { double hs = o->b[0].s, hc = o->b[0].c; for (int i = KB; i < o->nb; i++) if (mamoru >> i & 1) { const Mono *b = &o->b[i]; double ly = -(b->x - o->hx) * hs + (b->y - o->hy) * hc; if (b->c * c0[i] + b->s * s0[i] < .75 || ly < y0[i] - .6) return -2; } } } } return !o->neru || dame(o) ? -1 : t; }
