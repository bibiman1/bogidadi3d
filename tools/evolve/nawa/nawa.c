// ひもの力(となりとの引っぱり、まげにくさ、床のこすれ)。kugiri.c から読みこむ
#include <math.h>
#include <string.h>
#include "nawa.h"
static void acc(const P*p,const double*x,const double*y,const double*u,const double*w,double*ax,double*ay){
  double fx[N],fy[N],bx[N],by[N];
  double tx[N],ty[N];
  for(int i=0;i<N-1;i++){double dx=x[i+1]-x[i],dy=y[i+1]-y[i],r=sqrt(dx*dx+dy*dy),k=p->ks*(1-p->l/r);tx[i]=k*dx;ty[i]=k*dy;}
  for(int i=0;i<N;i++){fx[i]=0;fy[i]=0;bx[i]=0;by[i]=0;}
  for(int i=1;i<N-1;i++){fx[i]=tx[i]-tx[i-1];fy[i]=ty[i]-ty[i-1];}
  fx[N-1]=-tx[N-2];fy[N-1]=-ty[N-2];
  for(int i=1;i<N-1;i++){bx[i]=p->kb*(x[i-1]-2*x[i]+x[i+1])+p->cb*(u[i-1]-2*u[i]+u[i+1]);by[i]=p->kb*(y[i-1]-2*y[i]+y[i+1])+p->cb*(w[i-1]-2*w[i]+w[i+1]);}
  for(int i=1;i<N-1;i++){fx[i]-=bx[i-1]-2*bx[i]+bx[i+1];fy[i]-=by[i-1]-2*by[i]+by[i+1];}
  fx[N-1]-=bx[N-2];fy[N-1]-=by[N-2];
  for(int i=1;i<N;i++){double s=p->mug/sqrt(u[i]*u[i]+w[i]*w[i]+p->eps*p->eps)+p->cv;ax[i]=fx[i]-s*u[i];ay[i]=fy[i]-s*w[i];}
}
