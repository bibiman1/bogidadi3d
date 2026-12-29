// 紙の折り方を、ひらいた絵から逆にさがす。gcc -O3 -march=native toku.c -o toku -lm; ./toku 手本.txt 折る数 回数 種 出す所.txt [始め.txt]
// 折り目 i は (c,s,d): c*x+s*y>=d の側はそのまま、反対の側を鏡うつしにかぶせる。針の穴 p から、折りを後ろからほどくと、穴の全部が出る。
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define MX 1024
#define KX 80
typedef struct{int k;double L[KX][3],p[2];}G;
static int M;static double T[4000][3],PW,PH;static float*DF;enum{GR=512};static double GS;
static unsigned long long sd;static double U(){sd^=sd<<13;sd^=sd>>7;sd^=sd<<17;return (sd>>11)*(1.0/9007199254740992.0);}
static double NN(){return sqrt(-2*log(U()+1e-300))*cos(6.283185307*U());}
static double S[MX*2][2];static int hiraku(const G*g,int to){int n=1;S[0][0]=g->p[0];S[0][1]=g->p[1];
 for(int i=g->k-1;i>=to;i--){const double*l=g->L[i];int m=0;for(int j=0;j<n;j++){double q=l[0]*S[j][0]+l[1]*S[j][1]-l[2];if(q>=0){S[m][0]=S[j][0];S[m++][1]=S[j][1];}}
  if(!m)return 0;if(m*2>MX)return -1;for(int j=0;j<m;j++){double q=l[0]*S[j][0]+l[1]*S[j][1]-l[2];S[m+j][0]=S[j][0]-2*q*l[0];S[m+j][1]=S[j][1]-2*q*l[1];}n=2*m;
  /* 紙の外接円より遠い所は、紙ではない */int c=0;double R=(PW*PW+PH*PH)*9;for(int j=0;j<n;j++)if(S[j][0]*S[j][0]+S[j][1]*S[j][1]<R){S[c][0]=S[j][0];S[c++][1]=S[j][1];}n=c;}
 if(to==0){int c=0;for(int j=0;j<n;j++)if(fabs(S[j][0])<PW&&fabs(S[j][1])<PH){S[c][0]=S[j][0];S[c++][1]=S[j][1];}n=c;}return n;}
static int NMAX=110;static double SP=.075,WE=1;static double last[4];
static double cost(const G*g){int n=hiraku(g,0);if(n<=0||n>NMAX)return 1e9;double a=0,b=0,c=0;
 for(int j=0;j<n;j++){int x=(S[j][0]+PW)/GS,y=(S[j][1]+PH)/GS;double d=DF[y*GR+x];double e=d/.03;a+=e<1?e*e*.5:(e<8?e-.5:7.5);}
 static float X[MX],Y[MX];for(int j=0;j<n;j++){X[j]=S[j][0];Y[j]=S[j][1];}for(int i=0;i<M;i++){float mm=1e9f,tx=T[i][0],ty=T[i][1];for(int j=0;j<n;j++){float dx=X[j]-tx,dy=Y[j]-ty,q=dx*dx+dy*dy;mm=q<mm?q:mm;}double m=sqrt(mm);double tol=T[i][2]>2?.015:SP*.5;double e=(m-tol)/(SP*.5);if(e>0)c+=T[i][2]*(e<6?e:6);}
 for(int j=0;j<n;j++){int z=0;float tx=X[j],ty=Y[j];for(int k=0;k<j;k++){float dx=X[k]-tx,dy=Y[k]-ty;z+=dx*dx+dy*dy<.0012f;}b+=.4*z;}
 last[0]=n;last[1]=a;last[2]=c;last[3]=b;return a*WE+c*.55+b;}
static void tatamu(const G*g,int to,double*q){for(int i=0;i<to;i++){const double*l=g->L[i];double e=l[0]*q[0]+l[1]*q[1]-l[2];if(e<0){q[0]-=2*e*l[0];q[1]-=2*e*l[1];}}}
static void naname(G*g,int i){ // 折り目 i を、今ある穴 s が、手本の点 t に写るように置く
 int n=hiraku(g,i+1);if(n<=0)return;int j=U()*n;double s[2]={S[j][0],S[j][1]};int t=U()*M;double q[2]={T[t][0],T[t][1]};tatamu(g,i,q);double dx=s[0]-q[0],dy=s[1]-q[1],r=hypot(dx,dy);if(r<.02)return;
 g->L[i][0]=dx/r;g->L[i][1]=dy/r;g->L[i][2]=(dx*(s[0]+q[0])+dy*(s[1]+q[1]))/(2*r);}
static void nori(double*l){double r=hypot(l[0],l[1]);l[0]/=r;l[1]/=r;}
int main(int c,char**v){FILE*f=fopen(v[1],"r");if(fscanf(f,"%d %lf %lf",&M,&PW,&PH)!=3)return 1;for(int i=0;i<M;i++)if(fscanf(f,"%lf %lf %lf",T[i],T[i]+1,T[i]+2)!=3)return 1;fclose(f);
 int K=atoi(v[2]);double IT=atof(v[3]);sd=atoll(v[4])*2654435761ULL+88172645463325252ULL;for(int i=0;i<20;i++)U();if(getenv("NMAX"))NMAX=atoi(getenv("NMAX"));if(getenv("SP"))SP=atof(getenv("SP"));if(getenv("WE"))WE=atof(getenv("WE"));double T0=getenv("T0")?atof(getenv("T0")):6;
 GS=2*fmax(PW,PH)/(GR-1);DF=malloc(GR*GR*4);for(int y=0;y<GR;y++)for(int x=0;x<GR;x++){double m=1e9;for(int i=0;i<M;i++){double dx=x*GS-PW-T[i][0],dy=y*GS-PH-T[i][1];double q=dx*dx+dy*dy;if(q<m)m=q;}DF[y*GR+x]=fmax(0,sqrt(m)-.006);}
 G g,b;double e;if(c>6){f=fopen(v[6],"r");if(fscanf(f,"%d %lf %lf",&g.k,g.p,g.p+1)!=3)return 1;for(int i=0;i<g.k;i++)if(fscanf(f,"%lf %lf %lf",g.L[i],g.L[i]+1,g.L[i]+2)!=3)return 1;fclose(f);}
 else{g.k=0;int t=U()*M;g.p[0]=T[t][0];g.p[1]=T[t][1];}
 e=cost(&g);b=g;double be=e;
 for(double it=0;it<IT;it++){double te=T0*pow(.02/T0*1.,it/IT);G h=g;double r=U();
  if(r<.12&&h.k<K){int i=U()*(h.k+1);memmove(h.L[i+1],h.L[i],sizeof(double)*3*(h.k-i));h.k++;h.L[i][0]=1;h.L[i][1]=0;h.L[i][2]=-9;naname(&h,i);if(h.L[i][2]==-9)continue;}
  else if(r<.2&&h.k>1){int i=U()*h.k;memmove(h.L[i],h.L[i+1],sizeof(double)*3*(h.k-i-1));h.k--;}
  else if(r<.38&&h.k){naname(&h,(int)(U()*h.k));}
  else if(r<.42&&h.k>1){int i=U()*(h.k-1);double q[3];memcpy(q,h.L[i],24);memcpy(h.L[i],h.L[i+1],24);memcpy(h.L[i+1],q,24);}
  else if(r<.47){double s=pow(10,-1-3*U());h.p[0]+=s*NN();h.p[1]+=s*NN();}
  else if(h.k){int m=U()<.7?1:2;while(m--){int i=U()*h.k;double s=pow(10,-1-3*U());double a=s*NN(),x=h.L[i][0],y=h.L[i][1];/* 穴の近くを中心に回す */double px=h.p[0]*x+h.p[1]*y;(void)px;h.L[i][0]=x-a*y;h.L[i][1]=y+a*x;nori(h.L[i]);h.L[i][2]+=s*NN()*.7;}}
  double n=cost(&h);if(n<=e||U()<exp((e-n)/te)){g=h;e=n;if(e<be){be=e;b=g;}}}
 cost(&b);printf("%s 種%s 折り%d 穴%.0f ずれ%.2f ぬけ%.2f 近すぎ%.1f 計%.3f\n",v[1],v[4],b.k,last[0],last[1],last[2],last[3],be);
 f=fopen(v[5],"w");fprintf(f,"%d %.15g %.15g\n",b.k,b.p[0],b.p[1]);for(int i=0;i<b.k;i++)fprintf(f,"%.15g %.15g %.15g\n",b.L[i][0],b.L[i][1],b.L[i][2]);fclose(f);}
