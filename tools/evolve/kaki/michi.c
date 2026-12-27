// 道.txt → さじの道の数(1048576 倍の整数)
#include "nagare.h"
int main(int c,char**v){FILE*f=fopen(v[1],"r");double*p[3]={AX,AY,CY};if(fscanf(f,"%lf",&S2)<1)return 1;for(int k=0;k<15;k++)if(fscanf(f,"%lf",&p[k/5][k%5+1])<1)return 1;if(!michi())return 1;printf("[");for(int i=0;i<=N;i++)printf("%s%.0f,%.0f",i?",":"",PX[2*i]*1048576,PY[2*i]*1048576);puts("]");}
