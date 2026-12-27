// (-DMAWARI=1 で作る。いまの道はこれと noboru で見つけ、michi.txt に置いた)どのさじの道が、よくまざるか。でたらめな道をためし、丸が一回でどれだけ散るか(chi)と、のび方(ln の平均、下の一割)で見る
#include "nagare.h"
int cmp(const void*a,const void*b){double d=*(double*)a-*(double*)b;return d<0?-1:d>0;}
double R(){return drand48();}double G(){return R()+R()+R()-1.5;}
int main(int c,char**v){int s0=atoi(v[1]),n=atoi(v[2]);double best=1e9;
 for(int q=s0;q<s0+n;q++){srand48(q);S2=.06+.08*R();int ok=0;for(int z=0;z<200000&&!ok;z++){for(int k=1;k<6;k++){AX[k]=.7*G();AY[k]=.6*G();CY[k]=.6*G();}ok=michi()&&TOP>11&&TOP<14.5;}if(!ok)continue;
 double L[400],m=0;for(int i=0;i<400;i++){double x,y;do{x=2*R()-1;y=2*R()-1;}while(x*x+y*y>.6);double e=1e-9,X=x+e,Y=y;mawasu(&x,&y);mawasu(&x,&y);mawasu(&X,&Y);mawasu(&X,&Y);L[i]=log(hypot(X-x,Y-y)/e)/2;m+=L[i]/400;}qsort(L,400,8,cmp);
 double z[2];static double x[1500],y[1500];for(int i=0;i<1500;i++){double r=.42*sqrt(R()),t=6.2832*R();x[i]=r*cos(t);y[i]=r*sin(t);}
 for(int k=0;k<2;k++){int h[400]={0};for(int i=0;i<1500;i++){mawasu(x+i,y+i);h[(int)((y[i]+1)*10)*20+(int)((x[i]+1)*10)]++;}double a=0;int cc=0;for(int j=0;j<400;j++){double X=(j%20+.5)/10-1,Y=(j/20+.5)/10-1;if(X*X+Y*Y<.64){cc++;double e=1500/314.;a+=(h[j]-e)*(h[j]-e)/e;}}z[k]=a/cc;}
 double sc=z[0]+z[1]-2*L[40]-m;if(sc<best){best=sc;printf("種%d S2 %.3f 長さ%.1f ln%.2f p10 %.2f p90 %.2f chi %.1f %.1f\n",q,S2,TOP,m,L[40],L[360],z[0],z[1]);fflush(stdout);}}}
