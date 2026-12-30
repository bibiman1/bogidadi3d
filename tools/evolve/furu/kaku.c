// 積み木の形を書きだす
#include "sagasu.h"
#include "mato.h"
int main() { Mato M; int n = matoErabu("shiro", &M, KS); printf("["); for (int i = 0; i < n; i++) printf("%s[%g,%g,%d]", i ? "," : "", KS[KB + i][0], KS[KB + i][1], KS[KB + i][2] > 0); puts("]"); }
