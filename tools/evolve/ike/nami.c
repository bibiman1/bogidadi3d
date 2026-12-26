// 池の水。浅い水の波 u_tt = div(h grad u)。h は水の深さ(底の形)。
// 相反(そうはん): 浮きから波を出して、描く場所で聞くと、描く場所から出して浮きで聞いたのと、おなじになる。
// だから、浮きの数だけ波を流せば、どんな絵を落とした答えも、かけ算だけで分かる。
// gcc -O3 -march=native -ffast-math -shared -fPIC -o /tmp/nami.so nami.c
#include <stdlib.h>
#include <string.h>
#define I(x,y) ((y)*W+(x))
// 一歩。hx: 右どなりとの間の深さ、hy: 下どなりとの間の深さ。sg: 岸で弱まる分
static void ippo(int W,int H,const float*hx,const float*hy,const float*sg,const float*u,const float*o,float*n,float d2){
  for(int y=1;y<H-1;y++){const float*a=u+y*W,*b=o+y*W,*X=hx+y*W,*Y=hy+y*W,*S=sg+y*W;float*c=n+y*W;
    for(int x=1;x<W-1;x++){float L=X[x]*(a[x+1]-a[x])-X[x-1]*(a[x]-a[x-1])+Y[x]*(a[x+W]-a[x])-Y[x-W]*(a[x]-a[x-W]);
      c[x]=(2*a[x]-(1-S[x])*b[x]+d2*L)/(1+S[x]);}}}
// 前へ。src(場所の重み), st(時の形,T), U に全部の時を残す(T+1 枚)
void mae(int W,int H,int T,const float*hx,const float*hy,const float*sg,float d2,const float*src,const float*st,float*U){
  int N=W*H;float*z=calloc(N,4);memset(U,0,(size_t)N*4*(T+1));
  for(int t=0;t<T;t++){float*u=U+(size_t)t*N,*n=u+N;ippo(W,H,hx,hy,sg,u,t?u-N:z,n,d2);
    if(st[t]!=0)for(int i=0;i<N;i++)n[i]+=d2*src[i]*st[t]/(1+sg[i]);}
  free(z);}
// うしろへ。G: 描く場所(gx,gy,gw,gh)で、every 歩ごとの、しくじりのかたむき。ghx, ghy に足す
void ushiro(int W,int H,int T,const float*hx,const float*hy,const float*sg,float d2,const float*U,const float*G,int every,int gx,int gy,int gw,int gh,float*ghx,float*ghy){
  int N=W*H;float*a=calloc(N,4),*b=calloc(N,4),*c=calloc(N,4);// a=λ^m, b=λ^{m+1}
  for(int m=T;m>=1;m--){ippo(W,H,hx,hy,sg,a,b,c,d2);
    if(m%every==0){const float*g=G+(size_t)(m/every-1)*gw*gh;for(int y=0;y<gh;y++)for(int x=0;x<gw;x++){int i=I(gx+x,gy+y);c[i]+=g[y*gw+x]/(1+sg[i]);}}
    // c=λ^{m-1}(符号を逆にした物)
    const float*u=U+(size_t)(m-1)*N;for(int y=1;y<H-1;y++)for(int x=1,i=I(1,y);x<W-1;x++,i++){ghx[i]-=d2*(c[i+1]-c[i])*(u[i+1]-u[i]);ghy[i]-=d2*(c[i+W]-c[i])*(u[i+W]-u[i]);}
    float*t=b;b=a;a=c;c=t;}
  free(a);free(b);free(c);}
