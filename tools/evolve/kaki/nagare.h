// かきまぜの決まり。さじ p が速さ v で動くと、まわりの水がおしのけられて回りこむ(ふえも、へりもしない流れ)。
// 四則だけで書く(どの機械でも同じ数になるように)。流れの式は now/g012/nagare.js と同じ
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifndef F
#define F double
#endif
#ifndef MAWARI
#define MAWARI 3
#endif
#ifndef HO
#define HO 450 // 一回のかきまぜの歩数
#endif
#define N HO
static double S2=.1; static F PX[2*N+1],PY[2*N+1];
static double AX[6],AY[6],CY[6],TOP; // さじの道。下のふち(0,.8)から出て、もどる
static double hayasa(double t){const double r=.07,e=1-r;return (t<r?t*t/2/r:t>1-r?e-(1-t)*(1-t)/2/r:t-r/2)/e;}
static int michi(void){static double hx[4001],hy[4001],l[4001];l[0]=0;double top=0;for(int i=0;i<=4000;i++){double h=2*M_PI*MAWARI*i/4000,x=0,y=.8;for(int k=1;k<6;k++){x+=AX[k]*sin(k*h);y+=AY[k]*(cos(k*h)-1)+CY[k]*sin(k*h);}if(i*MAWARI/4000&1)x=-x;/* ひとまわりごとに、左右をひっくりかえす */hx[i]=x;hy[i]=y;if(x*x+y*y>.645)return 0;if(i)l[i]=l[i-1]+hypot(x-hx[i-1],y-hy[i-1]);}
  TOP=l[4000];int j=0;for(int i=0;i<=2*N;i++){double s=hayasa(i/(2.0*N))*TOP;while(j<3999&&l[j+1]<s)j++;double f=(s-l[j])/(l[j+1]-l[j]);PX[i]=round((hx[j]+f*(hx[j+1]-hx[j]))*1048576)/1048576;PY[i]=round((hy[j]+f*(hy[j+1]-hy[j]))*1048576)/1048576;}return 1;}
static inline void sok(F x,F y,F px,F py,F vx,F vy,F*u,F*v){F q=x*x+y*y,q2=q*q,a=1-q2*q,w=a*a,pq=px*px+py*py,b=1-pq*pq*pq,wp=b*b;if(a<=0){*u=*v=0;return;}
  F dx=x-px,dy=y-py,g=1/(1+(dx*dx+dy*dy)/(F)S2),G=g*g,c=vx*dy-vy*dx,dw=-12*a*q2,dG=-4*G*g/(F)S2; // dw,dG は x,y を掛ける前
  *u=(dw*y*c*G+w*(vx*G+c*dG*dy))/wp;*v=-(dw*x*c*G+w*(-vy*G+c*dG*dx))/wp;}
static void susumu(F*X,F*Y,int i){F x=*X,y=*Y,k[8];const int j=2*i;const F v0x=(PX[j+2]-PX[j]),v0y=(PY[j+2]-PY[j]); // 一こまのあいだ、さじの速さは同じ
  F mx=(PX[j]+PX[j+2])/2,my=(PY[j]+PY[j+2])/2;
  sok(x,y,PX[j],PY[j],v0x,v0y,k,k+1);sok(x+k[0]/2,y+k[1]/2,mx,my,v0x,v0y,k+2,k+3);sok(x+k[2]/2,y+k[3]/2,mx,my,v0x,v0y,k+4,k+5);sok(x+k[4],y+k[5],PX[j+2],PY[j+2],v0x,v0y,k+6,k+7);
  *X=x+(k[0]+2*k[2]+2*k[4]+k[6])/6;*Y=y+(k[1]+2*k[3]+2*k[5]+k[7])/6;}
static void mawasu(F*x,F*y){for(int i=0;i<N;i++)susumu(x,y,i);}
