// noboru 道.txt 種。mazaru.c で見つけた道を、少しずつ動かして、もっとよくまざる道にする。五つの丸が一回と二回でどれだけ散るか + のび方
#include "nagare.h"
int cmp(const void*a,const void*b){double d=*(double*)a-*(double*)b;return d<0?-1:d>0;}
double R(){return drand48();}double G(){return R()+R()+R()-1.5;}
double LL[400],z0,z1,mm;
double ten(){if(!michi()||TOP>25)return 1e9;srand48(5);mm=0;for(int i=0;i<400;i++){double x,y;do{x=2*R()-1;y=2*R()-1;}while(x*x+y*y>.6);double e=1e-9,X=x+e,Y=y;mawasu(&x,&y);mawasu(&x,&y);mawasu(&X,&Y);mawasu(&X,&Y);LL[i]=log(hypot(X-x,Y-y)/e)/2;mm+=LL[i]/400;}qsort(LL,400,8,cmp);
 z0=z1=0;double C[5][2]={{0,0},{.42,.1},{-.42,.1},{0,-.42},{0,.42}};for(int b=0;b<5;b++){double x[500],y[500];for(int i=0;i<500;i++){double r=.3*sqrt(R()),t=6.2832*R();x[i]=C[b][0]+r*cos(t);y[i]=C[b][1]+r*sin(t);}
 for(int k=0;k<2;k++){int h[100]={0};for(int i=0;i<500;i++){mawasu(x+i,y+i);h[(int)((y[i]+1)*5)*10+(int)((x[i]+1)*5)]++;}double a=0;int cc=0;for(int j=0;j<100;j++){double X=(j%10+.5)/5-1,Y=(j/10+.5)/5-1;if(X*X+Y*Y<.64){cc++;double e=500/78.5;a+=(h[j]-e)*(h[j]-e)/e;}}*(k?&z1:&z0)+=a/cc/5;}}
 return 2*z0+z1-LL[40];}
int main(int c,char**v){int q=atoi(v[2]);FILE*f=fopen(v[1],"r");double*p[4]={AX,AY,CY,&S2};if(fscanf(f,"%lf",&S2)<1)return 1;for(int k=0;k<15;k++)if(fscanf(f,"%lf",&p[k/5][k%5+1])<1)return 1;
 double b=ten();unsigned short s[3]={q,q*7,7};printf("%.2f %.2f %.2f\n",b,z0,z1);for(int n=0;n<1000000;n++){double o[16];o[15]=S2;for(int k=0;k<15;k++)o[k]=p[k/5][k%5+1];double g=.3*pow(erand48(s),3);for(int k=0;k<15;k++)if(erand48(s)<.4)p[k/5][k%5+1]+=g*(erand48(s)-.5);S2=fmin(.15,fmax(.05,S2+g*.1*(erand48(s)-.5)));
  double t=ten();if(t<b){b=t;printf("%d 点%.2f 長さ%.2f ln%.2f p10 %.2f chi %.1f %.1f | %.5f",n,b,TOP,mm,LL[40],z0,z1,S2);for(int k=0;k<15;k++)printf(" %.5f",p[k/5][k%5+1]);puts("");fflush(stdout);}else{for(int k=0;k<15;k++)p[k/5][k%5+1]=o[k];S2=o[15];}}}
