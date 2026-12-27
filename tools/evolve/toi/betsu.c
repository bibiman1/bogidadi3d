// べつの計算: N×N の絵を一枚残らず作り(5×5 で 33,554,432 枚)、絵のほうから「何と何が出てくるか」を書きとって数える。toi.c とは道がちがう。./betsu N < kN.txt
#include <stdio.h>
#include <stdlib.h>
typedef unsigned u; static u A[1 << 18], B[1 << 18]; static char many[1 << 18], has[1 << 18];
int main(int c, char **a) { int N = atoi(a[1]), M = N * N; static u T[200][25]; int nT = 0;
  for (int s = 0; s < 8; s++) for (int d = 0; d < M; d++, nT++) for (int i = 0; i < M; i++) { int x = i % N, y = i / N, t; if (s & 1) x = N - 1 - x; if (s & 2) y = N - 1 - y; if (s & 4) t = x, x = y, y = t; T[nT][i] = (y + d / N) % N * N + (x + d % N) % N; }
  for (u p = 0; p < 1u << M; p++) { u q = 0; for (int i = 0; i < M; i++) { int n = 0; for (int y = N - 1; y <= N + 1; y++) for (int x = N - 1; x <= N + 1; x++) if (x != N || y != N) n += p >> ((i / N + y) % N * N + (i % N + x) % N) & 1; q |= 1u << (n + (p >> i & 1 ? 0 : 9)); }
    if (many[q]) continue; if (!has[q]) { has[q] = 1; A[q] = p; continue; } int same = 0; for (int t = 0; t < nT && !same; t++) { u r = 0; for (int i = 0; i < M; i++) r |= (p >> i & 1) << T[t][i]; same = r == A[q]; } if (!same) many[q] = 1; }
  long bad = 0, h[5] = {0}; for (u q = 0; q < 1 << 18; q++) { int k = 0; u s = 0; for (u r = q; k < 2; r = (r - 1) & q) { if (many[r]) k = 2; else if (has[r]) k++, s = A[r]; if (!r) break; } int v = k > 1 ? 4 : !k ? 0 : !s ? 1 : s == (1u << M) - 1 ? 2 : 3; h[v]++; bad += getchar() != '0' + v; }
  printf("N=%d なし %ld 白 %ld 黒 %ld ひとつ %ld 多い %ld / くいちがい %ld\n", N, h[0], h[1], h[2], h[3], h[4], bad); }
