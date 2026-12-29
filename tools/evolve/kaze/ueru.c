// どこに、どの種類の草を植えるか。となりどうしのゆれを足して、ほしいゆれに近づくように、一本ずつ植えかえる
// gcc -O3 -march=native -ffast-math -fopenmp ueru.c -o /tmp/kaze/ueru -lm; /tmp/kaze/ueru 濃さ 回数 あばれる草の損 → /tmp/kaze/ueru.u16
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define P 384
#define H 540
#define R 48
#define N 8192
#define KR 4
static float G[N][R], n2[N], E[H][P][R], K[2*KR+1][2*KR+1]; static unsigned short J[H][P];
static void ado(int y, int x, const float *g, float s) { for (int a=-KR;a<=KR;a++) { int yy=y+a; if(yy<0||yy>=H) continue; for (int b=-KR;b<=KR;b++) { float k=s*K[a+KR][b+KR], *e=E[yy][(x+b+P)%P]; for(int r=0;r<R;r++) e[r]-=k*g[r]; } } }
int main(int c, char **v) {
  float A=atof(v[1]); int it=atoi(v[2]); float lam=atof(v[3]); FILE *f=fopen("/tmp/kaze/shurui.f32","rb"); if(fread(G,4,N*R,f)!=N*R) return 1; fclose(f); f=fopen("/tmp/kaze/hoshii.f32","rb"); static float X[H][P][R]; if(fread(X,4,H*P*R,f)!=H*P*R) return 1; fclose(f);
  float s=0,k2=0; for(int a=-KR;a<=KR;a++)for(int b=-KR;b<=KR;b++) s+=K[a+KR][b+KR]=exp(-a*a/(2*1.7*1.7)-b*b/(2*1.5*1.5)); for(int a=0;a<=2*KR;a++)for(int b=0;b<=2*KR;b++){K[a][b]/=s;k2+=K[a][b]*K[a][b];}
  double t0=0; for(int y=0;y<H;y++)for(int x=0;x<P;x++)for(int r=0;r<R;r++){E[y][x][r]=A*X[y][x][r];t0+=E[y][x][r]*E[y][x][r];}
  for(int j=0;j<N;j++){n2[j]=0;for(int r=0;r<R;r++)n2[j]+=G[j][r]*G[j][r];}
  srand(1); for(int y=0;y<H;y++)for(int x=0;x<P;x++){J[y][x]=rand()%N;ado(y,x,G[J[y][x]],1);}
  for(int q=0;q<it;q++){ long ch=0; for(int cy=0;cy<9;cy++)for(int cx=0;cx<16;cx++){
    #pragma omp parallel for reduction(+:ch) schedule(dynamic,2)
    for(int y=(cy*2)%9;y<H;y+=9)for(int x=(cx*5)%16;x<P;x+=16){ float d[R]={0}; int o=J[y][x]; for(int a=-KR;a<=KR;a++){int yy=y+a;if(yy<0||yy>=H)continue;for(int b=-KR;b<=KR;b++){float k=K[a+KR][b+KR],*e=E[yy][(x+b+P)%P];for(int r=0;r<R;r++)d[r]+=k*e[r];}} for(int r=0;r<R;r++)d[r]+=k2*G[o][r];
      int bj=o;float bs=1e30;for(int j=0;j<N;j++){float p=0;for(int r=0;r<R;r++)p+=d[r]*G[j][r];float z=(k2+lam)*n2[j]-2*p;if(z<bs){bs=z;bj=j;}} if(bj!=o){ado(y,x,G[o],-1);ado(y,x,G[bj],1);J[y][x]=bj;ch++;} } }
    double e=0;for(int y=0;y<H;y++)for(int x=0;x<P;x++)for(int r=0;r<R;r++)e+=E[y][x][r]*E[y][x][r]; printf("%d 植えかえ %ld のこり %.4f\n",q,ch,e/t0);fflush(stdout); }
  f=fopen("/tmp/kaze/ueru.u16","wb");fwrite(J,2,H*P,f);fclose(f);return 0; }
