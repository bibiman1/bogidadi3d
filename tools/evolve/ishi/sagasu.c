// 机の上の線 → 石の面の上の線 → ふれる幅。どこがいちばん細いかを返す
#include <math.h>
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
int FW=0;// 1: ゆがみも禁じる(つなぎ目を合わせる)
static double CW=1,TE=.01;int FZ=1;// 1: 大きさは変えない(いくつもの石で一つの絵にするので、場所を動かせない)
#define MX 4096
static double n[MX][3],a[MX][3],b[MX][3];
// c: 机の道(M点)、d: 芯から面までの高さ。R: 石のいちばん外の半径。出: n,T向き,幅の左右
double haba(int M,const double*c,const double*d,double R,double w0,double*out){
 double N[3]={0,0,-1},A[3]={1,0,0},B[3]={0,1,0};
 static double x0[MX][3],lb[MX][3];
 for(int i=0;i<M;i++){memcpy(n[i],N,24);memcpy(a[i],A,24);memcpy(b[i],B,24);if(i==M-1)break;
  double dx=c[2*i+2]-c[2*i],dy=c[2*i+3]-c[2*i+1],l=hypot(dx,dy);if(l<1e-12)continue;double r=l*2/(d[i]+d[i+1]),u=dx/l,v=dy/l,C=cos(r),S=sin(r);
  for(int k=0;k<3;k++){double T=u*A[k]+v*B[k],L=-v*A[k]+u*B[k],n0=N[k];N[k]=C*n0+S*T;double T2=C*T-S*n0;A[k]=u*T2-v*L;B[k]=v*T2+u*L;}}
 double J=0,mn=9;static float nf[4][MX];for(int i=0;i<M;i++){for(int k=0;k<3;k++)nf[k][i]=n[i][k];nf[3][i]=d[i];}
 for(int i=0;i<M;i++){int p=i?i-1:0,q=i<M-1?i+1:i;double T[3],l=0,dot=0;for(int k=0;k<3;k++){T[k]=n[q][k]-n[p][k];dot+=T[k]*n[i][k];}for(int k=0;k<3;k++){T[k]-=dot*n[i][k];l+=T[k]*T[k];}l=sqrt(l)+1e-12;double e=(d[q]-d[p])/l;for(int k=0;k<3;k++){T[k]/=l;x0[i][k]=d[i]*n[i][k]+e*T[k];}
  double*nn=n[i];lb[i][0]=nn[1]*T[2]-nn[2]*T[1];lb[i][1]=nn[2]*T[0]-nn[0]*T[2];lb[i][2]=nn[0]*T[1]-nn[1]*T[0];
  float m=sqrt(fmax(0,R*R-d[i]*d[i])),wp=m,wm=m,mg=1,X0=x0[i][0],X1=x0[i][1],X2=x0[i][2],L0=lb[i][0],L1=lb[i][1],L2=lb[i][2];
  for(int h_=0;h_<2;h_++){int j0=h_?i+3:0,j1=h_?M:i-2;
  for(int j=j0;j<j1;j++){float g=nf[3][j]-(X0*nf[0][j]+X1*nf[1][j]+X2*nf[2][j])+3e-5f,h=L0*nf[0][j]+L1*nf[1][j]+L2*nf[2][j];mg=g<mg?g:mg;float gp=g>0?g:0,q=gp/(fabsf(h)+1e-7f),qp=h>0?q:9.f,qm=h<0?q:9.f;wp=qp<wp?qp:wp;wm=qm<wm?qm:wm;}}
  if(mg<0)wp=wm=mg*8;
  double w=fmin(wp,wm);if(w<mn)mn=w;if(w<w0){double z=(w0-w)/w0;J+=z*z;if(w<.1){z=(.1-w)/.1;if(z>1.6)z=1.6;J+=4*z*z;}}
  if(out){double*o=out+i*14;for(int k=0;k<3;k++){o[k]=n[i][k];o[3+k]=lb[i][k];o[6+k]=x0[i][k];}o[9]=wp;o[10]=wm;o[11]=a[i][0];o[12]=b[i][0];}}
 if(mn<.1)J+=CW*M*.2*fmin(2,(.1-mn)/.1);return J/M;}
// ---- ここから、さがす所。筆順、向き、筆を上げている間の道、わずかなゆがみ、下がり方をためす
#include <stdlib.h>
#include <stdint.h>
#define KM 16
#define SM 96
typedef struct{int o[KM],f[KM];double l[KM][6],w[18],z,sx,b[3];}X;
static double st[KM][SM][2];static int ns[KM],K;static double big,drp,Rr,W0;static uint64_t rs=1;
static double U(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (rs>>11)*(1./9007199254740992.);}
static double G(){return sqrt(-2*log(U()+1e-300))*cos(6.283185307179586*U());}
static double cc[2*MX],dd[MX];static int kk[MX];
// 曲がりのきつさに限りのある道(円、まっすぐ、円)。面がふれる幅を残すには、急に曲がれない
static double md(double a){a=fmod(a,2*M_PI);return a<0?a+2*M_PI:a;}
static int leg(const double*p,double th,const double*q,double ph,double r,double ty,double(*o)[2],int m,int mx){
 double bL=1e9,bt[3];int bs[2]={1,1},want=ty<0?-1:((int)ty)%4;
 for(int pass=0;pass<2&&bL>1e8;pass++)for(int k=0;k<4;k++){if(pass==0&&want>=0&&k!=want)continue;int s=k&1?-1:1,e=k&2?-1:1;double ax=p[0]-s*r*sin(th),ay=p[1]+s*r*cos(th),bx=q[0]-e*r*sin(ph),by=q[1]+e*r*cos(ph),dx=bx-ax,dy=by-ay,D=hypot(dx,dy),h=atan2(dy,dx),S;
  if(s==e)S=D;else{if(D<2*r)continue;S=sqrt(D*D-4*r*r);h+=s*asin(2*r/D);}double t1=md(s*(h-th)),t2=md(e*(ph-h)),L=(t1+t2)*r+S;if(t1>2*M_PI-1e-4)t1=0;if(t2>2*M_PI-1e-4)t2=0;L=(t1+t2)*r+S;if(L<bL){bL=L;bt[0]=t1*r;bt[1]=S;bt[2]=t2*r;bs[0]=s;bs[1]=e;}}
 double x=p[0],y=p[1],t=th;for(int g=0;g<3;g++){double c=g==1?0:(g?bs[1]:bs[0])/r;int n=(int)ceil(bt[g]/.08);for(int i=0;i<n;i++){if(m>=mx)return -1;double l=bt[g]/n,a=c*l,f=fabs(a)>1e-9?sin(a/2)/(a/2)*l:l;x+=f*cos(t+a/2);y+=f*sin(t+a/2);t+=a;o[m][0]=x;o[m++][1]=y;}}
 return m;}
static int age(const double*e,const double*e1,const double*q,const double*q1,const double*l,double(*o)[2],int m,int mx){ // 筆を上げている間の道
 double r=.3+.6/(1+exp(-l[3])),M_[2]={(e[0]+q[0])/2+l[0],(e[1]+q[1])/2+l[1]},t0=atan2(e[1]-e1[1],e[0]-e1[0]),t1=atan2(q1[1]-q[1],q1[0]-q[0]);m=leg(e,t0,M_,l[2],r,l[4],o,m,mx);if(m<0)return -1;return leg(M_,l[2],q,t1,r,l[5],o,m,mx);}
int michi(const X*x,double ds){
 static double P[KM*(SM+48)][2],Q0[KM][SM][2];static int I[KM*(SM+48)];int m=0;double B=big*(1+x->z);
 for(int i=0;i<K;i++)for(int j=0;j<ns[i];j++){double p=st[i][j][0],q=st[i][j][1],a=p*M_PI,b=q*M_PI,g[3]={1,cos(a),cos(b)},h[3]={sin(a),sin(b),sin(a+b)},u=p,v=q;for(int s=0;s<3;s++)for(int t=0;t<3;t++){u+=x->w[s*3+t]*g[s]*h[t];v+=x->w[9+s*3+t]*g[s]*h[t];}Q0[i][j][0]=u*B*(1+x->sx);Q0[i][j][1]=v*B*(1-x->sx);}
#define PT(k,j) Q0[x->o[k]][x->f[k]?ns[x->o[k]]-1-(j):(j)]
 for(int k=0;k<K;k++){int i=x->o[k],n_=ns[i];for(int j=0;j<n_;j++){P[m][0]=PT(k,j)[0];P[m][1]=PT(k,j)[1];I[m++]=i;}
  if(k<K-1){int i2=x->o[k+1];int m0=m;m=age(PT(k,n_-1),PT(k,n_-3),PT(k+1,0),PT(k+1,2),x->l[k],P,m,KM*(SM+48)-SM);if(m<0)return -1;if(m>m0)m--;for(int j=m0;j<m;j++)I[j]=-1;}}
 static double C[2*MX];int n_=0;double left=0;C[0]=P[0][0];C[1]=P[0][1];kk[0]=I[0];n_=1;
 for(int i=1;i<m;i++){double u=P[i][0]-P[i-1][0],v=P[i][1]-P[i-1][1],l=hypot(u,v),t=ds-left;while(t<=l){if(n_>=MX-2)return -1;C[2*n_]=P[i-1][0]+u*t/l;C[2*n_+1]=P[i-1][1]+v*t/l;kk[n_++]=(I[i]==I[i-1])?I[i]:-1;t+=ds;}left=l-(t-ds);}
 // 角をまるめる
 double sg=.09/ds;int r=(int)ceil(3*sg);double e[256],es=0;for(int i=0;i<=r;i++){e[i]=exp(-.5*i*i/sg/sg);es+=i?2*e[i]:e[i];}
 for(int i=0;i<n_;i++)for(int c=0;c<2;c++){double s=e[0]*C[2*i+c];for(int j=1;j<=r;j++){int p=i-j,q=i+j;s+=e[j]*((p<0?2*C[c]-C[2*(-p<n_?-p:n_-1)+c]:C[2*p+c])+(q>=n_?2*C[2*(n_-1)+c]-C[2*(2*n_-2-q>0?2*n_-2-q:0)+c]:C[2*q+c]));}cc[2*i+c]=s/es;}
 double s=0;for(int i=0;i<n_;i++){double t=i/(n_-1.),q=1;for(int j=0;j<3;j++)q+=x->b[j]*cos((j+1)*M_PI*t);if(q<.6)q=.6;if(i)s+=q;dd[i]=s;}for(int i=0;i<n_;i++)dd[i]=1-drp*dd[i]/s;return n_;}
static double DS=.09;static double J_(const X*x){int n_=michi(x,DS);if(n_<0||n_*DS>60)return 9;double j=haba(n_,cc,dd,Rr,W0,0),w=0;for(int i=0;i<18;i++)w+=x->w[i]*x->w[i];return j+2.*w+1.*x->sx*x->sx+.0005*n_*DS;}
static void mut(X*y,double T){double u=U();if(u<.05&&K>1){int i=U()*K,j=U()*K,t=y->o[i];y->o[i]=y->o[j];y->o[j]=t;}else if(u<.1){int i=U()*K;y->f[i]^=1;}else if(u<.65&&K>1){int i=U()*(K-1);for(int c=0;c<4;c++)if(U()<.6)y->l[i][c]+=G()*(c==2?.8:c==3?1:.6)*T;if(U()<.1*T)y->l[i][4+(U()<.5)]=U()<.5?-1:U()*4;y->l[i][3]=fmax(-4,fmin(3,y->l[i][3]));}
 else if(u<.85){if(!FW)for(int i=0;i<18;i++)if(U()<.4)y->w[i]+=G()*.02*T;}else if(u<.93){if(FZ)return;y->z=fmax(-.06,fmin(.3,y->z+G()*.06*T));y->sx=fmax(-.12,fmin(.12,y->sx+G()*.04*T));}else for(int c=0;c<3;c++)y->b[c]=fmax(-.3,fmin(.3,y->b[c]+G()*.2*T));}
// 生き残り方式ではなく、焼きなまし。at 回の入口を短くためし、よいものを長く
double sagasu(int k,const int*n_,const double*pts,double b_,double dr,double R,double w0,long it,int seed,X*best){
 K=k;big=b_;drp=dr;Rr=R;W0=w0;rs=seed*7919ULL+12345;for(int i=0;i<50;i++)U();for(int i=0,m=0;i<K;i++){ns[i]=n_[i];for(int j=0;j<n_[i];j++,m++){st[i][j][0]=pts[2*m];st[i][j][1]=pts[2*m+1];}}
 DS=.09;enum{E0=48};static X po[E0];double pj[E0];int ne=E0;
 for(int e=0;e<ne;e++){X x;double bj=99;for(int t=0;t<200;t++){memset(&x,0,sizeof x);for(int i=0;i<K;i++)x.o[i]=i;for(int i=K-1;i>0;i--){int j=U()*(i+1),t2=x.o[i];x.o[i]=x.o[j];x.o[j]=t2;}for(int i=0;i<K;i++){x.f[i]=U()<.5;for(int c=0;c<2;c++)x.l[i][c]=G()*.6;x.l[i][2]=U()*6.283;x.l[i][3]=G()-.5;x.l[i][4]=x.l[i][5]=-1;}double j=J_(&x);if(j<bj){bj=j;po[e]=x;}}pj[e]=bj;}
 for(int rd=0;rd<4;rd++){CW=rd==0?.25:rd==1?.6:1;for(int e=0;e<ne;e++)pj[e]=J_(&po[e]);long per=it/4/ne;if(rd==3){DS=.045;per/=2;pj[0]=J_(&po[0]);}else DS=.09;for(int e=0;e<ne;e++){X x=po[e];double j=pj[e];X bx=x;double bj=j;for(long t=0;t<per;t++){double T=(1-(rd*per+t)/(4.*per));T=T*T;X y=x;mut(&y,T*1.0+.02);if(U()<.3)mut(&y,T+.02);double q=J_(&y);if(q<j||U()<exp((j-q)/(TE*T*T+1e-6))){x=y;j=q;}if(j<bj){bj=j;bx=x;}}po[e]=bx;pj[e]=bj;}
  for(int a=0;a<ne;a++)for(int c=a+1;c<ne;c++)if(pj[c]<pj[a]){double t=pj[a];pj[a]=pj[c];pj[c]=t;X q=po[a];po[a]=po[c];po[c]=q;}ne=ne>3?ne/3:1;}
 CW=1;*best=po[0];return pj[0];}

int michi_out(const X*x,double ds,double*c,double*d,int*k){int m=michi(x,ds);if(m>0){memcpy(c,cc,16*m);memcpy(d,dd,8*m);memcpy(k,kk,4*m);}return m;}
int xsize(){return sizeof(X);}
