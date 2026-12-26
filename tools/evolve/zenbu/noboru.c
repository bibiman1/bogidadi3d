// 調べつくせない大きさの部屋で、長い物を手さぐりでさがす(いちばんだとは言えない)。./noboru 横 縦 秒 種 [はじめの部屋]
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <stdint.h>
static int W,H,N;static uint64_t s;static double rnd(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>11)*0x1p-53;}
static int run(const char*r){char g[256];memcpy(g,r,N);int x=0,y=0,d=1,n=0;static const int DX[4]={1,0,-1,0},DY[4]={0,1,0,-1},R[3][4]={{0,1,2,3},{1,0,3,2},{3,2,1,0}};while(x>=0&&y>=0&&x<W&&y<H){char*q=g+y*W+x;d=R[(int)*q][d];if(*q)*q=3-*q;x+=DX[d];y+=DY[d];n++;}return n;}
int main(int c,char**v){W=atoi(v[1]);H=atoi(v[2]);N=W*H;double T=atof(v[3]);s=atoi(v[4])*7919+12345;char r[256],b[256];int best=0;clock_t t0=clock();if(c>5){for(int i=0;i<N;i++)r[i]=v[5][i]-'0';printf("もとの部屋 %d\n",run(r));}
 for(int k=0;;k++){double el=(double)(clock()-t0)/CLOCKS_PER_SEC;if(el>T)break;if(k||c<=5)for(int i=0;i<N;i++)r[i]=rnd()*3;int cur=run(r);const int M=1500000;for(int i=0;i<M;i++){double t=.12*pow(.03,(double)i/M);int m=1+(rnd()<.5)+(rnd()<.2),p[3];char o[3];for(int j=0;j<m;j++){p[j]=rnd()*N;o[j]=r[p[j]];r[p[j]]=(o[j]+1+(rnd()<.5))%3;}int e=run(r);if(e>=cur||rnd()<exp((log(e)-log(cur))/t)){cur=e;if(e>best){best=e;memcpy(b,r,N);}}else for(int j=m-1;j>=0;j--)r[p[j]]=o[j];}}
 printf("%dx%d 見つけた長さ %d\n",W,H,best);for(int i=0;i<N;i++){putchar(".\\/"[(int)b[i]]);if(i%W==W-1)puts("");}}
