// やわらかい体。ます一つが、ばね六本(よこ二、たて二、ななめ二)。ますが知っているのは、自分の時計と、どちらが下かだけ。
// 切ると、つながっていないますは、角を分けあわなくなる。それだけ。頭も、命令も、ない。
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define GW 18
#define GH 9
#define MC 100
#define MN 200
#define NP 18 // 三つの動き × (時計の sin cos) × (いつも、上下のむき、左右のむき)
#define HZ 480
static const char*KATA[GH]={
"..............XXX.",
"X.............XXXX",
"XX...........XXXXX",
".XXXXXXXXXXXXXXXX.",
".XXXXXXXXXXXXXXX..",
".XXXXXXXXXXXXXXX..",
".XX..XX....XX..XX.",
".XX..XX....XX..XX.",
".XX..XX....XX..XX."};
static const float K=8000,C=45,G=22,KA=9000,KG=9000,CG=40,MU=1.0f,DAMP=.9994f,SMAX=.25f,OM=6.2831853f*1.6f;
static int nc,cgx[MC],cgy[MC],cid[GH][GW];
static void yomu(void){nc=0;for(int r=0;r<GH;r++)for(int c=0;c<GW;c++){cid[r][c]=-1;if(KATA[r][c]=='X'){cgx[nc]=c;cgy[nc]=GH-1-r;cid[r][c]=nc++;}}}
typedef struct{int n,m,c[MC],q[MC][4];float x0[MN],y0[MN];}Kake; // n ます、m 角
static float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
// 線の集まりで切り、つながりごとに分ける。out に入れて数を返す
static int kiru(int nl,float(*L)[3],Kake*out,int least){int lab[MC],np=0;for(int i=0;i<nc;i++)lab[i]=-1;static __thread int st[MC];
 int sd[MC];for(int i=0;i<nc;i++){sd[i]=0;for(int l=0;l<nl;l++)if(cosf(L[l][0])*(cgx[i]+.5f-L[l][1])+sinf(L[l][0])*(cgy[i]+.5f-L[l][2])>0)sd[i]|=1<<l;}
 for(int i=0;i<nc;i++)if(lab[i]<0){int sp=0;st[sp++]=i;lab[i]=np;Kake*k=out+np;k->n=0;while(sp){int a=st[--sp];k->c[k->n++]=a;for(int b=0;b<nc;b++)if(lab[b]<0&&sd[b]==sd[a]&&abs(cgx[a]-cgx[b])+abs(cgy[a]-cgy[b])==1){lab[b]=np;st[sp++]=b;}}
  if(k->n<least){for(int j=0;j<k->n;j++)lab[k->c[j]]=999;continue;}
  int nid[GH+1][GW+1];memset(nid,-1,sizeof nid);k->m=0;for(int j=0;j<k->n;j++){int a=k->c[j];for(int e=0;e<4;e++){int X=cgx[a]+(e&1),Y=cgy[a]+(e>>1);if(nid[Y][X]<0){nid[Y][X]=k->m;k->x0[k->m]=X;k->y0[k->m]=Y;k->m++;}k->q[j][e]=nid[Y][X];}}np++;}
 return np;}
static const int SA[6]={0,2,0,1,0,1},SB[6]={1,3,2,3,3,2}; // 下 上 左 右 ななめ ななめ
static void muki(const int*q,const float*x,const float*y,float*ux,float*uy,float*l){float X=x[q[2]]+x[q[3]]-x[q[0]]-x[q[1]],Y=y[q[2]]+y[q[3]]-y[q[0]]-y[q[1]];*l=sqrtf(X*X+Y*Y)+1e-6f;*ux=X/ *l;*uy=Y/ *l;}
static const int MW[4]={0,1,3,2};
// lim[3] は、たての長さ。広さ w*v をたもつ力(KA)で、ますが裏がえらない
static void nagasa(const float*p,float s,float c,float ux,float uy,float*R,float dR[6][3],float*lim){float h[3];for(int j=0;j<3;j++){const float*z=p+6*j;float a=(z[0]+uy*z[2]+ux*z[4])*s+(z[1]+uy*z[3]+ux*z[5])*c,t=tanhf(a);h[j]=SMAX*t;lim[j]=SMAX*(1-t*t);}
 float w=1+h[0],v=1+h[1],z=h[2];lim[3]=v;float d1=sqrtf((w+z)*(w+z)+v*v),d2=sqrtf((w-z)*(w-z)+v*v);R[0]=R[1]=w;R[2]=R[3]=sqrtf(v*v+z*z);R[4]=d1;R[5]=d2;
 if(dR){memset(dR,0,18*sizeof(float));dR[0][0]=dR[1][0]=1;dR[2][1]=dR[3][1]=v/R[2];dR[2][2]=dR[3][2]=z/R[2];dR[4][0]=(w+z)/d1;dR[4][1]=v/d1;dR[4][2]=(w+z)/d1;dR[5][0]=(w-z)/d2;dR[5][1]=v/d2;dR[5][2]=-(w-z)/d2;}}
// 一歩。S=x,y,vx,vy。lost: 長さの表
static void chikara(const Kake*k,const float*P,float s,float c,const float*x,const float*y,const float*u,const float*v,float*fx,float*fy,float*J){
 for(int i=0;i<k->m;i++){fx[i]=fy[i]=J[i]=0;}
 for(int j=0;j<k->n;j++){float R[6],lm[4],ux,uy,ul;const int*q=k->q[j];muki(q,x,y,&ux,&uy,&ul);nagasa(P+NP*k->c[j],s,c,ux,uy,R,0,lm);for(int e=0;e<6;e++){int a=q[SA[e]],b=q[SB[e]];float dx=x[b]-x[a],dy=y[b]-y[a],l=sqrtf(dx*dx+dy*dy)+1e-6f;dx/=l;dy/=l;float f=(e<4?.5f:.7f)*(K*(l-R[e])+C*(dx*(u[b]-u[a])+dy*(v[b]-v[a])));fx[a]+=f*dx;fy[a]+=f*dy;fx[b]-=f*dx;fy[b]-=f*dy;}
  float A=-R[0]*lm[3];for(int e=0;e<4;e++){int a=q[MW[e]],b=q[MW[(e+1)&3]];A+=.5f*(x[a]*y[b]-x[b]*y[a]);}A*=KA*.5f;for(int e=0;e<4;e++){int a=q[MW[e]],b=q[MW[(e+1)&3]],c=q[MW[(e+3)&3]];fx[a]-=A*(y[b]-y[c]);fy[a]-=A*(x[c]-x[b]);}}
 for(int i=0;i<k->m;i++){fy[i]-=G;if(y[i]<0){float N=-KG*y[i]-CG*v[i];if(N>0){fy[i]+=N;J[i]=MU*N/HZ;}}}}
static void susumu(const Kake*k,const float*P,float t,float*x,float*y,float*u,float*v){float fx[MN],fy[MN],J[MN],dt=1.f/HZ;chikara(k,P,sinf(OM*t),cosf(OM*t),x,y,u,v,fx,fy,J);for(int i=0;i<k->m;i++){float a=u[i]+dt*fx[i];u[i]=(a>J[i]?a-J[i]:a<-J[i]?a+J[i]:0)*DAMP;v[i]=(v[i]+dt*fy[i])*DAMP;x[i]+=dt*u[i];y[i]+=dt*v[i];}}
