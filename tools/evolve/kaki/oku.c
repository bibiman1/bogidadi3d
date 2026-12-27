// 絵の束 → 粒の置き場所。どの粒も、かきまぜを k 回うけた時に、k 番めの絵の、自分の色の所にいる。
// 粒に行き先は教えない。「置き場所を少しだけずらして、ぜんぶの絵にいるなら、そこへうつる」をくりかえすだけ
// oku 道.txt 色 集める数 出す所 絵1.bin 絵2.bin ... (出す所: 回ごとの場所 double[数][回][2])
#include "nagare.h"
#include <time.h>
#define V 16
static int K;static unsigned char*IM[12];static int col;
static double R(){return drand48();}
static inline int iro(int k,double x,double y){int i=(x+1)*256,j=(y+1)*256;return i>=0&&j>=0&&i<512&&j<512&&IM[k][j*512+i]==col;}
// 前からも後ろからも、同じ道を通る進め方(まんなかの点の流れで一歩)
static void mawV(double*X,double*Y){for(int i=0;i<N;i++){double px=(PX[2*i]+PX[2*i+2])/2,py=(PY[2*i]+PY[2*i+2])/2,vx=PX[2*i+2]-PX[2*i],vy=PY[2*i+2]-PY[2*i];double U[V],W[V];for(int l=0;l<V;l++)U[l]=W[l]=0;
  for(int t=0;t<40;t++){double e=0;for(int l=0;l<V;l++){double u,v,x=X[l]+U[l]/2,y=Y[l]+W[l]/2;double q=x*x+y*y,q2=q*q,a=1-q2*q,w=a*a,pq=px*px+py*py,b=1-pq*pq*pq,wp=b*b,dx=x-px,dy=y-py,g=1/(1+(dx*dx+dy*dy)/S2),G=g*g,c=vx*dy-vy*dx,dw=-12*a*q2,dG=-4*G*g/S2;
     u=(dw*y*c*G+w*(vx*G+c*dG*dy))/wp;v=-(dw*x*c*G+w*(-vy*G+c*dG*dx))/wp;double d=fabs(u-U[l])+fabs(v-W[l]);e=e>d?e:d;U[l]=u;W[l]=v;}if(e<2e-15)break;}
  for(int l=0;l<V;l++){X[l]+=U[l];Y[l]+=W[l];}}}
typedef struct{double x[12],y[12];}T;
#define P 8192
#define GD 64
#define CE(x,y) ((int)(((y)+1)*GD/2)*GD+(int)(((x)+1)*GD/2))
static double lw[12][GD*GD],H[12][GD*GD],TG[12][GD*GD];
// 絵のどこにも粒が行きわたるように、うすい所に重みをつけて、うつりつづける(重みは log。64×64 のます)
static void utsuru(T*a,int KK,int rd,int iu){long ac=0,tr=0;
  for(int s=0;s<5;s++)for(int i=0;i<P;i+=V){T z[V];double X[V],Y[V];int ok[V],any=0;for(int l=0;l<V;l++){double r=.3*pow(10,-(R()<.6?3+6*R():9*R())),t=6.2831853*R();X[l]=a[i+l].x[0]+r*cos(t);Y[l]=a[i+l].y[0]+r*sin(t);ok[l]=iro(0,X[l],Y[l]);z[l].x[0]=X[l];z[l].y[0]=Y[l];any|=ok[l];}
   for(int m=1;m<KK&&any;m++){mawV(X,Y);any=0;for(int l=0;l<V;l++){z[l].x[m]=X[l];z[l].y[m]=Y[l];ok[l]=ok[l]&&iro(m,X[l],Y[l]);any|=ok[l];}}
   tr+=V;if(any)for(int l=0;l<V;l++)if(ok[l]){double d=0;for(int k=0;k<KK;k++)d+=lw[k][CE(z[l].x[k],z[l].y[k])]-lw[k][CE(a[i+l].x[k],a[i+l].y[k])];if(d>=0||R()<exp(d)){a[i+l]=z[l];ac++;}}}
  for(int k=0;k<KK;k++){for(int q=0;q<GD*GD;q++)H[k][q]*=.7;for(int i=0;i<P;i++)H[k][CE(a[i].x[k],a[i].y[k])]+=.3/P;for(int q=0;q<GD*GD;q++)if(TG[k][q]>0){double r=(H[k][q]+1e-4)/(TG[k][q]+1e-4),g=r<.6?.35*fmin(3,log(.6/r)):r>2.5?-.35*log(r/2.5):0;lw[k][q]=fmax(-9,fmin(9,lw[k][q]+g));}}
  if(iu){printf("色%d %d 回%d うつれた %.4f 空のます",col,KK-1,rd,ac/(double)tr);for(int k=0;k<KK;k++){double e=0;for(int q=0;q<GD*GD;q++)if(H[k][q]<TG[k][q]*.2)e+=TG[k][q];printf(" %.2f",e);}printf(" %lds\n",(long)(clock()/CLOCKS_PER_SEC));fflush(stdout);}
}
int main(int c,char**v){FILE*f=fopen(v[1],"r");double q;fscanf(f,"%lf",&S2);for(int k=0;k<15;k++){double*p[3]={AX,AY,CY};fscanf(f,"%lf",&p[k/5][k%5+1]);}if(!michi())return puts("道がだめ"),1;
 col=atoi(v[2]);int M=atoi(v[3]);K=c-5;for(int k=0;k<K;k++){IM[k]=malloc(1<<18);FILE*g=fopen(v[5+k],"rb");fread(IM[k],1,1<<18,g);fclose(g);}srand48(col*77+3);
for(int k=0;k<K;k++){double t=0;for(int q=0;q<1<<18;q++)if(IM[k][q]==col){TG[k][(q/512/8)*GD+q%512/8]++;t++;}for(int q=0;q<GD*GD;q++)TG[k][q]/=t;}
 T*a=malloc(sizeof(T)*P);for(int i=0;i<P;i++){do{a[i].x[0]=2*R()-1;a[i].y[0]=2*R()-1;}while(!iro(0,a[i].x[0],a[i].y[0]));}
 // 一枚ずつふやす。前の絵ぜんぶにいる粒を動かしつづけながら、つぎの絵にもいる物をたくさん集め、うすい所をひいきしてえらぶ
 int PB=P*16;T*b=malloc(sizeof(T)*PB);double*cw=malloc(8*PB);
 for(int k=1;k<K;k++){int n=0;long mita=0;
  for(int s=0;s<16&&n<PB-P;s++){if(s)utsuru(a,k,s,0);for(int i=0;i<P;i+=V){double X[V],Y[V];for(int l=0;l<V;l++){X[l]=a[i+l].x[k-1];Y[l]=a[i+l].y[k-1];}mawV(X,Y);for(int l=0;l<V;l++){a[i+l].x[k]=X[l];a[i+l].y[k]=Y[l];}}
   for(int i=0;i<P;i++)if(iro(k,a[i].x[k],a[i].y[k]))b[n++]=a[i];mita+=P;}
  if(!n)return puts("だめ"),1;printf("のこり %.3f(%d)\n",n/(double)mita,n);
  static int ct[12][GD*GD];memset(ct,0,sizeof ct);for(int i=0;i<n;i++)for(int m=0;m<=k;m++)ct[m][CE(b[i].x[m],b[i].y[m])]++;
  double z=0;for(int i=0;i<n;i++){double w=0;for(int m=0;m<=k;m++){int q=CE(b[i].x[m],b[i].y[m]);w+=(TG[m][q]+1e-4)/ct[m][q];}cw[i]=z+=w;}
  for(int i=0;i<P;i++){double r=(i+R())/P*z;int lo=0,hi=n-1;while(lo<hi){int m=(lo+hi)/2;if(cw[m]<r)lo=m+1;else hi=m;}a[i]=b[lo];}
  for(int m=0;m<=k;m++)for(int q=0;q<GD*GD;q++)if(TG[m][q]>0){lw[m][q]=fmax(-9,fmin(9,.8*log((TG[m][q]+2e-4)/(ct[m][q]/(double)n+2e-4))));H[m][q]=TG[m][q];}
  for(int q=0;q<20;q++)utsuru(a,k+1,q,q%19==0);}
FILE*o=fopen(v[4],"wb");int n=0,mw=4;for(int rd=0;n<M;rd++){
  utsuru(a,K,rd,rd%20==0);
  if(rd>=mw&&rd%3==0){for(int i=0;i<P;i++)for(int k=0;k<K;k++){fwrite(&a[i].x[k],8,1,o);fwrite(&a[i].y[k],8,1,o);}n+=P;}}
 fclose(o);printf("色%d 集めた %d %lds\n",col,n,(long)(clock()/CLOCKS_PER_SEC));}
