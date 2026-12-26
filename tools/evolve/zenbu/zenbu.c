// すべての部屋を調べつくす。部屋は 横W×縦H の床。床ごとに、板なし、/ の板、\ の板 のどれか。板は、当たった者を直角に曲げ、自分も反対にたおれる
// まだ踏んでいない床は「決めていない」ままにし、踏んだ時に三つに分ける。踏まれない床のちがう部屋は、まとめて数えられる。だから、ひとつも抜けない
// gcc -O3 -march=native zenbu.c -o zenbu && ./zenbu 6 5 → 入口ごとの、いちばん長い歩数、同じ長さの部屋の数、歩数ごとの部屋の数。heya の字は 0 板なし 1 \の板 2 /の板 9 どれでもよい
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
typedef uint64_t u;enum{X=1024};static int W,H,N;static u leaves,h[X],P[64];static int best;static u tie,TB[64],TO[64],TK[64];
static const int DX[4]={1,0,-1,0},DY[4]={0,1,0,-1},R[2][4]={{3,2,1,0},{1,0,3,2}};
static void go(int x,int y,int d,u k,u b,u o,u o0,int n){for(;;){
  if(x<0||y<0||x>=W||y>=H){leaves++;h[n]+=P[N-__builtin_popcountll(k)];if(n>best){best=n;tie=0;}if(n==best){if(tie<64)TB[tie]=b,TO[tie]=o0,TK[tie]=k;tie++;}return;}
  u m=1ull<<(y*W+x);if(!(k&m)){k|=m;int e=R[0][d],f=R[1][d];go(x+DX[d],y+DY[d],d,k,b,o,o0,n+1);go(x+DX[e],y+DY[e],e,k,b|m,o|m,o0,n+1);go(x+DX[f],y+DY[f],f,k,b|m,o,o0|m,n+1);return;}
  if(b&m){d=R[(o&m)!=0][d];o^=m;}x+=DX[d];y+=DY[d];n++;}}
int main(int c,char**v){W=atoi(v[1]);H=atoi(v[2]);N=W*H;P[0]=1;for(int i=1;i<40;i++)P[i]=P[i-1]*3;
 for(int s=0;s<2;s++){if(s&&W==H)break;for(int i=0;i<((s?H:W)+1)/2;i++){memset(h,0,sizeof h);best=0;tie=0;leaves=0;if(s)go(0,i,0,0,0,0,0,0);else go(i,0,1,0,0,0,0,0);
  u t=0;for(int j=0;j<X;j++)t+=h[j];printf("{\"w\":%d,\"h\":%d,\"kara\":\"%s\",\"i\":%d,\"nagasa\":%d,\"onaji\":%lu,\"michi\":%lu,\"zenbu\":%lu,\"nukenashi\":%s,\"heya\":\"",W,H,s?"hidari":"ue",i,best,tie,leaves,t,t==P[N]?"true":"false");
  for(int j=0;j<N;j++)putchar(!(TK[0]>>j&1)?'9':!(TB[0]>>j&1)?'0':(TO[0]>>j&1)?'1':'2');printf("\",\"kazu\":[");for(int j=0;j<=best;j++)printf("%s%lu",j?",":"",h[j]);puts("]}");fflush(stdout);}}}
