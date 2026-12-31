// 時間をくぎって解くための、ひとくぎりの行きと帰り。gcc -O3 -march=native -ffp-contract=off -shared -fPIC kugiri.c -o /tmp/kugiri.so -lm
#include "nawa.c"
// h: はしの位置(全体の x,y のならび、こま数+1)。a..b こま。s0(4N) から out(4N)。st: 途中 4N*(b-a+1)
void sf(const P*p,int t0,int t1,const double*h,const double*s0,double*st){double ax[N],ay[N];memcpy(st,s0,sizeof(double)*4*N);int m=t0?t0-1:0;
  st[0]=h[2*t0];st[N]=h[2*t0+1];st[2*N]=(h[2*t0]-h[2*m])/DT;st[3*N]=(h[2*t0+1]-h[2*m+1])/DT;
  for(int t=t0;t<t1;t++){double*a=st+4*N*(t-t0),*b=a+4*N;acc(p,a,a+N,a+2*N,a+3*N,ax,ay);
    for(int i=1;i<N;i++){b[2*N+i]=a[2*N+i]+DT*ax[i];b[3*N+i]=a[3*N+i]+DT*ay[i];b[i]=a[i]+DT*b[2*N+i];b[N+i]=a[N+i]+DT*b[3*N+i];}
    b[0]=h[2*t+2];b[N]=h[2*t+3];b[2*N]=(b[0]-a[0])/DT;b[3*N]=(b[N]-a[N])/DT;}}
// gin[8][4N] → gs[4N][8](始めの状態), gc[2*nb][8](つまみ)。Bs: (こま+1)×w の値、off: こまごとの最初のつまみ
#define Q 8
typedef double V[Q] __attribute__((aligned(64)));
#define F for(int q=0;q<Q;q++)
void sb(const P*p,int t0,int t1,const double*st,const double*gin,double*gs,double*gc,const double*Bs,const int*off,int wd,int nb){
  V gx[N],gy[N],gu[N],gw[N],qx[N],qy[N],bx[N],by[N];
  for(int i=0;i<N;i++)F{gx[i][q]=gin[q*4*N+i];gy[i][q]=gin[q*4*N+N+i];gu[i][q]=gin[q*4*N+2*N+i];gw[i][q]=gin[q*4*N+3*N+i];}
  memset(gc,0,sizeof(double)*2*nb*Q);
  #define PUT(tt,A,B) {const double*bb=Bs+(tt)*wd;int o=off[tt];for(int j=0;j<wd;j++)F{gc[(o+j)*Q+q]+=bb[j]*(A);gc[(nb+o+j)*Q+q]+=bb[j]*(B);}}
  for(int t=t1-1;t>=t0;t--){const double*a=st+4*N*(t-t0),*x=a,*y=a+N,*u=a+2*N,*w=a+3*N;
    PUT(t+1,gx[0][q]+gu[0][q]/DT,gy[0][q]+gw[0][q]/DT);PUT(t,-gu[0][q]/DT,-gw[0][q]/DT);
    F qx[0][q]=qy[0][q]=gx[0][q]=gy[0][q]=gu[0][q]=gw[0][q]=0;
    for(int i=1;i<N;i++)F{gu[i][q]+=DT*gx[i][q];gw[i][q]+=DT*gy[i][q];qx[i][q]=DT*gu[i][q];qy[i][q]=DT*gw[i][q];}
    for(int i=0;i<N-1;i++){double dx=x[i+1]-x[i],dy=y[i+1]-y[i],r2=dx*dx+dy*dy,r=sqrt(r2),k=p->ks*(1-p->l/r),c=p->ks*p->l/(r2*r),kxx=k+c*dx*dx,kxy=c*dx*dy,kyy=k+c*dy*dy;
      F{double ex=qx[i][q]-qx[i+1][q],ey=qy[i][q]-qy[i+1][q],jx=kxx*ex+kxy*ey,jy=kxy*ex+kyy*ey;gx[i+1][q]+=jx;gx[i][q]-=jx;gy[i+1][q]+=jy;gy[i][q]-=jy;}}
    F bx[0][q]=by[0][q]=bx[N-1][q]=by[N-1][q]=0;
    for(int i=1;i<N-1;i++)F{bx[i][q]=-(qx[i-1][q]-2*qx[i][q]+qx[i+1][q]);by[i][q]=-(qy[i-1][q]-2*qy[i][q]+qy[i+1][q]);}
    for(int i=0;i<N;i++)F{double X=-2*bx[i][q],Y=-2*by[i][q];if(i){X+=bx[i-1][q];Y+=by[i-1][q];}if(i<N-1){X+=bx[i+1][q];Y+=by[i+1][q];}gx[i][q]+=p->kb*X;gy[i][q]+=p->kb*Y;gu[i][q]+=p->cb*X;gw[i][q]+=p->cb*Y;}
    for(int i=1;i<N;i++){double z=1/sqrt(u[i]*u[i]+w[i]*w[i]+p->eps*p->eps),s=p->mug*z,c=s*z*z,cx=c*u[i],cy=c*w[i];s+=p->cv;F{double d=u[i]*qx[i][q]+w[i]*qy[i][q];gu[i][q]+=cx*d-s*qx[i][q];gw[i][q]+=cy*d-s*qy[i][q];}}
  }
  if(t0)PUT(t0-1,-gu[0][q]/DT,-gw[0][q]/DT);
  PUT(t0,gx[0][q]+(t0?gu[0][q]/DT:0),gy[0][q]+(t0?gw[0][q]/DT:0));
  for(int i=0;i<N;i++)F{gs[i*Q+q]=i?gx[i][q]:0;gs[(N+i)*Q+q]=i?gy[i][q]:0;gs[(2*N+i)*Q+q]=i?gu[i][q]:0;gs[(3*N+i)*Q+q]=i?gw[i][q]:0;}
}
