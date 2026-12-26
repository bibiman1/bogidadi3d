// 一本の線を、にじむ墨の絵にする。線の点についての、かたむきも返す
// 点は紙の升(幅 W、高さ H)の単位。墨 = exp(-いちばん近い所までの距離の二乗 / 2s^2)
#include <math.h>
void sumi(int B,int M,int W,int H,float s,const float*P,float*I,int*J,float*T){
#pragma omp parallel for schedule(static)
 for(int b=0;b<B;b++){const float*p=P+b*M*2;float*im=I+(long)b*W*H,*tt=T+(long)b*W*H;int*jj=J+(long)b*W*H;
  for(int i=0;i<W*H;i++){im[i]=1e9f;jj[i]=0;tt[i]=0;}
  float R=3.2f*s;
  for(int m=0;m<M-1;m++){float ax=p[m*2],ay=p[m*2+1],dx=p[m*2+2]-ax,dy=p[m*2+3]-ay,l=dx*dx+dy*dy+1e-9f;
   int x0=(int)floorf(fminf(ax,ax+dx)-R),x1=(int)ceilf(fmaxf(ax,ax+dx)+R),y0=(int)floorf(fminf(ay,ay+dy)-R),y1=(int)ceilf(fmaxf(ay,ay+dy)+R);
   if(x0<0)x0=0;if(y0<0)y0=0;if(x1>W-1)x1=W-1;if(y1>H-1)y1=H-1;
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float qx=x+.5f-ax,qy=y+.5f-ay,t=(qx*dx+qy*dy)/l;t=t<0?0:t>1?1:t;qx-=t*dx;qy-=t*dy;float d=qx*qx+qy*qy;int i=y*W+x;if(d<im[i]){im[i]=d;jj[i]=m;tt[i]=t;}}}
  for(int i=0;i<W*H;i++)im[i]=im[i]>1e8f?0:expf(-im[i]/(2*s*s));}}
void sumi_g(int B,int M,int W,int H,float s,const float*P,const float*I,const int*J,const float*T,const float*G,float*O){
#pragma omp parallel for schedule(static)
 for(int b=0;b<B;b++){const float*p=P+b*M*2;float*o=O+b*M*2;for(int i=0;i<M*2;i++)o[i]=0;
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){long i=(long)b*W*H+y*W+x;if(I[i]<1e-4f)continue;int m=J[i];float t=T[i],cx=p[m*2]*(1-t)+p[m*2+2]*t,cy=p[m*2+1]*(1-t)+p[m*2+3]*t,g=G[i]*I[i]/(s*s),gx=g*(x+.5f-cx),gy=g*(y+.5f-cy);
   o[m*2]+=gx*(1-t);o[m*2+1]+=gy*(1-t);o[m*2+2]+=gx*t;o[m*2+3]+=gy*t;}}}
