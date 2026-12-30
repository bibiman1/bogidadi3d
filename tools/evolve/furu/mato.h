// 建てたい物。幅、高さ、三角か、まん中の x、底の y。支える物を先に書く。一つの名に、いくつかの建て方をならべてよい
static int matoErabu(const char *nm, Mato *m, double K[][3]) { static const double KO[][3] = {{1,2,0},{1,2,0},{4,1,0},{1,1,0},{1,1,0},{3,1,0},{1,2,0},{1.6,1.5,1}};
  int nb = 8; for (int i = 0; i < nb; i++) for (int k = 0; k < 3; k++) K[KB + i][k] = KO[i][k];
#define HASHIRA {1,2,0,-1.4,0},{1,2,0,1.4,0},{1,2,0,0,0}
  static const Oki shiro[][8] = {{HASHIRA,{4,1,0,0,2},{3,1,0,0,3}}, {{1,2,0,-1.05,0},{1,2,0,1.05,0},{1,2,0,0,0},{3,1,0,0,2},{4,1,0,0,3}}};
  static const Oki tou[][8] = {{{4,1,0,0,0},{3,1,0,0,1},{1,2,0,0,2},{1,2,0,0,4},{1.6,1.5,1,0,6}}, {{3,1,0,0,0},{4,1,0,0,1},{1,2,0,0,2},{1,2,0,0,4},{1.6,1.5,1,0,6}}};
  static const Oki mon[][8] = {{{1,2,0,-1.45,0},{1,2,0,1.45,0},{4,1,0,0,2},{3,1,0,0,3}}};
  const Oki (*o)[8] = shiro; int n = 5, h = 2, ato = 3; if (!strcmp(nm, "tou")) { o = tou; ato = 2; } if (!strcmp(nm, "mon")) { o = mon; n = 4; h = 1; ato = 4; } static Mato A[8]; for (int i = 0; i < h; i++) { Mato *a = i ? &A[i] : m; a->n = n; a->ato = ato; a->yuru = .42; a->hoka = i + 1 < h ? &A[i + 1] : 0; memcpy(a->o, o[i], n * sizeof(Oki)); } return nb; }
