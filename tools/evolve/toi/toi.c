// 問いを全部ならべる。問い =「黒のますは、まわり八ますの黒の数が A のどれか。白のますは、B のどれか」。A も B も 0..8 の集まりなので、問いは 2^18 = 262144
// 紙は N×N で、右と左、上と下がつながる。ずらす・まわす・うらがえすは同じ絵と数える
// 小さい問いから順に。小さい問いの答えは、大きい問いの答えでもあるので受けつぐ。足りない時だけ、その問いの許す数をぜんぶ使う絵をさがす
// gcc -O3 -march=native -o toi toi.c ; ./toi N 出す所 [一問の手数の上限]
// 出す物: 262144 字(0 答えなし / 1 白だけ / 2 黒だけ / 3 ひとつ / 4 ふたつ以上 / 9 上限で分からず)と、「ひとつ」の問いと絵の一覧
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef unsigned long long u;
static int N, M, nb[81][8], g[81], cnt[81], left_[81], Q; static u lim, step; static int over;

static int nsol, need; static u sol[2];
static u canon(u p) { u b = ~0ull; for (int s = 0; s < 8; s++) for (int dy = 0; dy < N; dy++) for (int dx = 0; dx < N; dx++) { u q = 0; for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { int a = x, c = y, t; if (s & 1) a = N - 1 - a; if (s & 2) c = N - 1 - c; if (s & 4) t = a, a = c, c = t; if (p >> (((c + dy) % N) * N + (a + dx) % N) & 1) q |= 1ull << (y * N + x); } if (q < b) b = q; } return b; }
static int tr[81], nt, first;
// ひとつ決めると決まってしまうますを、つぎつぎ決める。むじゅんしたら 0
static int put(int i0, int v0) { int st[6000], n = 0; st[n++] = i0 * 2 + v0;
  while (n) { int e = st[--n], i = e >> 1, v = e & 1; if (g[i] != 2) { if (g[i] != v) return 0; continue; }
    g[i] = v; tr[nt++] = i; for (int k = 0; k < 8; k++) { int j = nb[i][k]; left_[j]--; cnt[j] += v; }
    for (int k = -1; k < 8; k++) { int j = k < 0 ? i : nb[i][k], w = (1 << (left_[j] + 1)) - 1, m1 = g[j] ? (Q & 511) >> cnt[j] & w : 0, m0 = g[j] == 1 ? 0 : (Q >> 9) >> cnt[j] & w, m = m1 | m0; if (!m) return 0;
      if (j == 0 && first >= 0 && !(first % 9 >= cnt[0] && first % 9 <= cnt[0] + left_[0])) return 0;
      if (g[j] == 2) { if (!m1) st[n++] = j * 2; else if (!m0) st[n++] = j * 2 + 1; }
      if (j == 0 && first >= 0) m = 1 << (first % 9 - cnt[0]);
      if (left_[j]) { if (m == 1) { for (int q = 0; q < 8; q++) if (g[nb[j][q]] == 2) st[n++] = nb[j][q] * 2; } else if (m == 1 << left_[j]) for (int q = 0; q < 8; q++) if (g[nb[j][q]] == 2) st[n++] = nb[j][q] * 2 + 1; } } }
  return 1; }
static void back(int t) { while (nt > t) { int i = tr[--nt], v = g[i]; g[i] = 2; for (int k = 0; k < 8; k++) { int j = nb[i][k]; left_[j]++; cnt[j] -= v; } } }
static void dfs(int d) {
  if (nsol >= need || over) return; if (++step > lim) { over = 1; return; }
  while (d < M && g[d] != 2) d++;
  if (d == M) { int use = 0; u p = 0; for (int i = 0; i < M; i++) { use |= 1 << (cnt[i] + (g[i] ? 0 : 9)); if (g[i]) p |= 1ull << i; } if (use != Q) return; p = canon(p); for (int i = 0; i < nsol; i++) if (sol[i] == p) return; sol[nsol++] = p; return; }
  int t = nt; for (int v = 1; v >= 0; v--) { if (put(d, v)) dfs(d + 1); back(t); if (nsol >= need || over) return; } }
// 許す数はぜんぶ使うのだから、左上のますは、どの種類だと決めてもよい。いちばん早くすむ種類をさがす
static void sagasu(u L) { int b0 = nsol; for (u l = 300; ; l *= 8) { if (l > L) l = L; for (int t = 0; t < 18; t++) if (Q >> t & 1) { nsol = b0; first = t; step = 0; over = 0; lim = l; if (put(0, t < 9)) dfs(0); back(0); if (nsol >= 2 || !over) return; } if (l == L) return; } }
int main(int c, char **a) { N = atoi(a[1]); M = N * N; u L0 = c > 3 ? strtoull(a[3], 0, 10) : 20000000ull;
  for (int i = 0; i < M; i++) { int k = 0; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) if (x || y) nb[i][k++] = (i / N + y + N) % N * N + (i % N + x + N) % N; g[i] = 2; left_[i] = 8; }
  static char R[1 << 18]; static u S[1 << 18]; static int by[1 << 18]; int n = 0; for (int b = 0; b <= 18; b++) for (int q = 0; q < 1 << 18; q++) if (__builtin_popcount(q) == b) by[n++] = q;
  static char has[1 << 18]; int run = 0, ov = 0; long h[10] = {0};
  for (int t = 0; t < n; t++) { Q = by[t]; if (!(t % 5000)) fprintf(stderr, "%d 不明 %d\n", t, ov); int many = 0, unk = 0; nsol = 0;
    for (int b = 0; b < 18 && !many; b++) if (Q >> b & 1) { int q = Q ^ 1 << b; if (R[q] == 4) many = 1; else if (R[q] == 9) unk = 1; if (has[q]) { int f = 0; for (int i = 0; i < nsol; i++) f |= sol[i] == S[q]; if (!f) { if (nsol == 1) many = 1; else sol[nsol++] = S[q]; } } }
    if (many) { R[Q] = 4; h[4]++; continue; }
    need = 2; step = 0; over = 0; if (Q) { run++; sagasu(L0); }
    if (nsol >= 2) R[Q] = 4; else if (over || unk) { R[Q] = 9; ov++; if (nsol) S[Q] = sol[0], has[Q] = 1; } else if (nsol) { S[Q] = sol[0]; has[Q] = 1; R[Q] = sol[0] == 0 ? 1 : sol[0] == (M == 64 ? ~0ull : (1ull << M) - 1) ? 2 : 3; } h[(int)R[Q]]++; }
  char f[200]; sprintf(f, "%s/k%d.txt", a[2], N); FILE *o = fopen(f, "w"); for (int q = 0; q < 1 << 18; q++) fputc('0' + R[q], o); fclose(o);
  sprintf(f, "%s/h%d.txt", a[2], N); o = fopen(f, "w"); int nu = 0; static u U[1 << 18]; for (int q = 0; q < 1 << 18; q++) if (R[q] == 3) { fprintf(o, "%d %llu\n", q, S[q]); int e = 0; for (int i = 0; i < nu; i++) e |= U[i] == S[q]; if (!e) U[nu++] = S[q]; } fclose(o);
  printf("N=%d さがした %d なし %ld 白 %ld 黒 %ld ひとつ %ld(絵は %d) 多い %ld 不明 %ld\n", N, run, h[0], h[1], h[2], h[3], nu, h[4], h[9]); }
