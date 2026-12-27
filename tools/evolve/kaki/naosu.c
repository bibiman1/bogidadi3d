// 絵の束 → 粒の置き場所。どの粒も、かきまぜを k 回うけた時に、k 番めの絵の、自分の色の所にいる。
// 粒に行き先は教えない。「置き場所を少しだけずらして、ぜんぶの絵にいるなら、そこへうつる」をくりかえすだけ
// oku 道.txt 色 集める数 出す所 絵1.bin 絵2.bin ... (出す所: 回ごとの場所 double[数][回][2])
#include "nagare.h"
#include <time.h>
#define V 16
static int K;static unsigned char*IM[12];static int col;
static double R(){return drand48();}
static inline int iro(int k,double x,double y){int i=(x+1)*256,j=(y+1)*256;return i>=0&&j>=0&&i<512&&j<512&&IM[k][j*512+i]==col;}
// 公開する nagare.js と、終わりのけたまで同じ数になる進め方(-ffp-contract=off で、-ffast-math なしで作ること)。粒ごとに、落ちついたら止める
static void mawV(double*X,double*Y){for(int i=0;i<N;i++){const double ax=PX[2*i],ay=PY[2*i],bx=PX[2*i+2],by=PY[2*i+2],px=(ax+bx)/2,py=(ay+by)/2,vx=(bx-ax)*1,vy=(by-ay)*1,pq=px*px+py*py,b=1-pq*pq*pq,wp=b*b;
  double U[V],W[V],mae[V],E[V];long D[V];for(int l=0;l<V;l++){U[l]=W[l]=0;mae[l]=9;D[l]=0;}
  for(int t=0;t<40;t++){for(int l=0;l<V;l++){const double x=X[l]+U[l]/2,y=Y[l]+W[l]/2,q=x*x+y*y,q2=q*q,a=1-q2*q,w=a*a,dx=x-px,dy=y-py,g=1/(1+(dx*dx+dy*dy)/S2),G=g*g,c=vx*dy-vy*dx,dw=-12*a*q2,dG=-4*G*g/S2,
     u=(dw*y*c*G+w*(vx*G+c*dG*dy))/wp,v=-(dw*x*c*G+w*(-vy*G+c*dG*dx))/wp,e=fabs(u-U[l])+fabs(v-W[l]);U[l]=D[l]?U[l]:u;W[l]=D[l]?W[l]:v;D[l]=D[l]|(e==0)|((e<1e-15)&(e>=mae[l]));mae[l]=e;}
   long al=1;for(int l=0;l<V;l++)al&=D[l];if(al)break;}
  for(int l=0;l<V;l++){X[l]=X[l]+U[l];Y[l]=Y[l]+W[l];}}}
typedef struct{double x[12],y[12];}T;
// 集めた粒を、公開する計算で通しなおす。小数の終わりのほうのちがいで外れた粒は、ほんの少し(1e-9 から 1e-16)ずらして、また全部の絵にいる所をさがす
// naosu 道.txt 色 集めた物 出す所 絵...
int main(int c,char**v){FILE*f=fopen(v[1],"r");if(fscanf(f,"%lf",&S2)<1)return 1;for(int k=0;k<15;k++){double*p[3]={AX,AY,CY};if(fscanf(f,"%lf",&p[k/5][k%5+1])<1)return 1;}if(!michi())return 1;
 col=atoi(v[2]);K=c-5;for(int k=0;k<K;k++){IM[k]=malloc(1<<18);FILE*g=fopen(v[5+k],"rb");if(!fread(IM[k],1,1<<18,g))return 1;fclose(g);}srand48(col*7+1);
 int hos=getenv("HOSHII")?atoi(getenv("HOSHII")):2;FILE*g=fopen(v[3],"rb"),*o=fopen(v[4],"wb");double z[24];long n=0,ok=0,out=0;while(fread(z,16,K,g)==(size_t)K){n++;int s=0;for(int t=0;t<10&&s<hos;t++){T q[V];double X[V],Y[V];int k[V];for(int l=0;l<V;l++){double r=pow(10,-9.5-6.5*R()),h=6.2831853*R();if(!t&&!l)r=0;X[l]=z[0]+r*cos(h);Y[l]=z[1]+r*sin(h);k[l]=iro(0,X[l],Y[l]);q[l].x[0]=X[l];q[l].y[0]=Y[l];}
   for(int m=1;m<K;m++){mawV(X,Y);int any=0;for(int l=0;l<V;l++){q[l].x[m]=X[l];q[l].y[m]=Y[l];k[l]=k[l]&&iro(m,X[l],Y[l]);any|=k[l];}if(!any)break;}
   for(int l=0;l<V&&s<hos;l++)if(k[l]){s++;out++;for(int m=0;m<K;m++){fwrite(&q[l].x[m],8,1,o);fwrite(&q[l].y[m],8,1,o);}}}
  ok+=s>0;}fclose(o);printf("色%d もとの粒 %ld 通った %ld 出した %ld %lds\n",col,n,ok,out,(long)(clock()/CLOCKS_PER_SEC));}
