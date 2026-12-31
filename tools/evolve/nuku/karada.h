// 形を知らない体。kiru/karada.h から育てた。動き方の数字は、形ごとでなく、「体のどこにいるか」から決まりが出す
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define GW 18
#define GH 9
#define MC 340
#define MN 460
#define NP 18 // 三つの動き × (時計の sin cos) × (いつも、上下のむき、左右のむき)
#define HZ 480
static const float K=8000,C=45,G=22,KA=9000,KG=9000,CG=40,MU=1.0f,DAMP=.9994f,SMAX=.25f,OM=6.2831853f*1.6f;
typedef struct{int n,m,c[MC],q[MC][4];float x0[MN],y0[MN];}Kake; // n ます、m 角
static float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
// ますの地図から、体を一つ作る。いちばん大きいつながりだけ
#define MW0 22
#define MH0 20
typedef unsigned char Chizu[MH0][MW0];
static int kumu(Chizu z,Kake*k,int*gx,int*gy){int best=0,lab[MH0][MW0];memset(lab,0,sizeof lab);int st[MH0*MW0],bl=0,nl=0;
 for(int r=0;r<MH0;r++)for(int c=0;c<MW0;c++)if(z[r][c]&&!lab[r][c]){int sp=0,n=0;nl++;lab[r][c]=nl;st[sp++]=r*MW0+c;while(sp){int a=st[--sp],R=a/MW0,C=a%MW0;n++;for(int d=0;d<4;d++){int X=C+(d==0)-(d==1),Y=R+(d==2)-(d==3);if(X>=0&&Y>=0&&X<MW0&&Y<MH0&&z[Y][X]&&!lab[Y][X]){lab[Y][X]=nl;st[sp++]=Y*MW0+X;}}}if(n>best){best=n;bl=nl;}}
 if(best>MC)return 0;static __thread int id[MH0+1][MW0+1];memset(id,-1,sizeof id);k->n=k->m=0;
 for(int r=0;r<MH0;r++)for(int c=0;c<MW0;c++)if(lab[r][c]==bl&&bl){int j=k->n++;gx[j]=c;gy[j]=r;k->c[j]=j;for(int e=0;e<4;e++){int X=c+(e&1),Y=r+(e>>1);if(id[Y][X]<0){if(k->m>=MN)return 0;k->x0[k->m]=X;k->y0[k->m]=Y;id[Y][X]=k->m++;}k->q[j][e]=id[Y][X];}}
 return k->n;}
// ますが、体のどこにいるか。これだけを見て、動き方を決める(形の名前は知らない)
#define NF 24
static void basho(const Kake*k,const int*gx,const int*gy,float*F){int n=k->n;float mx=0,my=0;int x0=99,x1=-1,y0=99,y1=-1;static __thread unsigned char o[MH0+8][MW0+8];memset(o,0,sizeof o);
 for(int j=0;j<n;j++){mx+=gx[j];my+=gy[j];o[gy[j]+4][gx[j]+4]=1;if(gx[j]<x0)x0=gx[j];if(gx[j]>x1)x1=gx[j];if(gy[j]<y0)y0=gy[j];if(gy[j]>y1)y1=gy[j];}mx/=n;my/=n;float w=x1-x0+1,h=y1-y0+1,sxx=0,syy=0,sxy=0;
 for(int j=0;j<n;j++){float a=gx[j]-mx,b=gy[j]-my;sxx+=a*a/n;syy+=b*b/n;sxy+=a*b/n;}
 for(int j=0;j<n;j++){float*f=F+NF*j,a=gx[j]-mx,b=gy[j]-my;int X=gx[j]+4,Y=gy[j]+4,r[4]={0};static const int D[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int d=0;d<4;d++)while(r[d]<4&&o[Y+D[d][1]*(r[d]+1)][X+D[d][0]*(r[d]+1)])r[d]++;int m=0;for(int p=-2;p<3;p++)for(int q=-2;q<3;q++)m+=o[Y+p][X+q];
  int i=0;f[i++]=a/6;f[i++]=b/6;f[i++]=2*(gx[j]-x0+.5f)/w-1;f[i++]=2*(gy[j]-y0+.5f)/h-1;f[i++]=w/12-1;f[i++]=h/12-1;f[i++]=n/80.f-1;for(int d=0;d<4;d++)f[i++]=r[d]/2.f-1;f[i++]=m/12.f-1;f[i++]=(gy[j]-y0)/4.f-1;f[i++]=(gy[j]==y0);f[i++]=sxx/10-1;f[i++]=syy/10-1;f[i++]=sxy/6;f[i++]=n/(w*h)*2-1;
  f[i++]=sinf(a*.45f);f[i++]=cosf(a*.45f);f[i++]=sinf(a*.9f);f[i++]=cosf(a*.9f);f[i++]=sinf(b*.6f);f[i++]=cosf(b*.6f);}}
static float chikarano(int n){return n>150?.16f:.25f;} // 大きな体は、力をおさえる(丸まって、穴が見えなくなるから)
// ひとつの決まり(どの形の、どのますも、これを使う): 24 → 40 → 40 → 18
#define H1 40
#define NW ((NF+1)*H1+(H1+1)*H1+(H1+1)*NP)
static void kimari(const float*W,const float*f,float*a,float*b,float*p){const float*w=W;for(int i=0;i<H1;i++,w+=NF+1){float s=w[NF];for(int j=0;j<NF;j++)s+=w[j]*f[j];a[i]=tanhf(s);}for(int i=0;i<H1;i++,w+=H1+1){float s=w[H1];for(int j=0;j<H1;j++)s+=w[j]*a[j];b[i]=tanhf(s);}for(int i=0;i<NP;i++,w+=H1+1){float s=w[H1];for(int j=0;j<H1;j++)s+=w[j]*b[j];p[i]=1.6f*tanhf(s);}}
static void gyaku(const float*W,const float*f,const float*a,const float*b,const float*p,const float*gp,float*G){float db[H1]={0},da[H1]={0};int o3=(NF+1)*H1+(H1+1)*H1,o2=(NF+1)*H1;for(int i=0;i<NP;i++){float z=gp[i]*1.6f*(1-p[i]*p[i]/2.56f);const float*w=W+o3+i*(H1+1);float*g=G+o3+i*(H1+1);for(int j=0;j<H1;j++){g[j]+=z*b[j];db[j]+=z*w[j];}g[H1]+=z;}
 for(int i=0;i<H1;i++){float z=db[i]*(1-b[i]*b[i]);const float*w=W+o2+i*(H1+1);float*g=G+o2+i*(H1+1);for(int j=0;j<H1;j++){g[j]+=z*a[j];da[j]+=z*w[j];}g[H1]+=z;}
 for(int i=0;i<H1;i++){float z=da[i]*(1-a[i]*a[i]);float*g=G+i*(NF+1);for(int j=0;j<NF;j++)g[j]+=z*f[j];g[NF]+=z;}}
// 育てる時の形。でたらめな、かたまり、つぎはぎ、太い線、あなのあいた板。見せる形(星や魚)は、ここにない
static void katamari(unsigned*s,Chizu z,float cx,float cy,float r,int v){float A[5],B[5];for(int i=1;i<5;i++){A[i]=(rnd(s)-.5f)*1.1f/i;B[i]=(rnd(s)-.5f)*1.1f/i;}for(int Y=0;Y<MH0;Y++)for(int X=0;X<MW0;X++){float a=X+.5f-cx,b=Y+.5f-cy,t=atan2f(b,a),R=1;for(int i=1;i<5;i++)R+=A[i]*cosf(i*t)+B[i]*sinf(i*t);if(a*a+b*b<R*R*r*r&&R>0)z[Y][X]=v;}}
static void futoi(unsigned*s,Chizu z){float x=4+rnd(s)*12,y=4+rnd(s)*11,w=.9f+rnd(s)*1.5f;int n=2+rnd(s)*4;for(int i=0;i<n;i++){float X=2+rnd(s)*17,Y=2+rnd(s)*15;for(int r=0;r<MH0;r++)for(int c=0;c<MW0;c++){float a=c+.5f-x,b=r+.5f-y,dx=X-x,dy=Y-y,u=(a*dx+b*dy)/(dx*dx+dy*dy+.01f);u=u<0?0:u>1?1:u;a-=u*dx;b-=u*dy;if(a*a+b*b<w*w)z[r][c]=1;}x=X;y=Y;}}
static void detarame(unsigned*s,Chizu z){memset(z,0,sizeof(Chizu));float k=rnd(s);
 if(k<.35f)katamari(s,z,10.5f,9.5f,3.2f+rnd(s)*3.6f,1);
 else if(k<.55f){int n=2+rnd(s)*4;for(int i=0;i<n;i++){int x=rnd(s)*14,y=rnd(s)*12,w=2+rnd(s)*8,h=2+rnd(s)*8;for(int r=y;r<y+h&&r<MH0;r++)for(int c=x;c<x+w&&c<MW0;c++)z[r][c]=1;}}
 else if(k<.72f)futoi(s,z);
 else{int w=10+rnd(s)*11,h=8+rnd(s)*11;for(int r=0;r<h;r++)for(int c=0;c<w;c++)z[r][c]=1;int n=1+rnd(s)*4;for(int i=0;i<n;i++)katamari(s,z,1+rnd(s)*(w-2),1.5f+rnd(s)*(h-1),1.8f+rnd(s)*2.6f,0);}}
static int hitotsu(unsigned*s,Kake*k,int*gx,int*gy){Chizu z;for(;;){detarame(s,z);int n=kumu(z,k,gx,gy);if(n>=22&&n<=320)return n;}}
static const int SA[6]={0,2,0,1,0,1},SB[6]={1,3,2,3,3,2}; // 下 上 左 右 ななめ ななめ
static void muki(const int*q,const float*x,const float*y,float*ux,float*uy,float*l){float X=x[q[2]]+x[q[3]]-x[q[0]]-x[q[1]],Y=y[q[2]]+y[q[3]]-y[q[0]]-y[q[1]];*l=sqrtf(X*X+Y*Y)+1e-6f;*ux=X/ *l;*uy=Y/ *l;}
static const int MW[4]={0,1,3,2};
// lim[3] は、たての長さ。広さ w*v をたもつ力(KA)で、ますが裏がえらない
static __thread float SM=.25f;
static void nagasa(const float*p,float s,float c,float ux,float uy,float*R,float dR[6][3],float*lim){float h[3];for(int j=0;j<3;j++){const float*z=p+6*j;float a=(z[0]+uy*z[2]+ux*z[4])*s+(z[1]+uy*z[3]+ux*z[5])*c,t=tanhf(a);h[j]=SM*t;lim[j]=SM*(1-t*t);}
 float w=1+h[0],v=1+h[1],z=h[2];lim[3]=v;float d1=sqrtf((w+z)*(w+z)+v*v),d2=sqrtf((w-z)*(w-z)+v*v);R[0]=R[1]=w;R[2]=R[3]=sqrtf(v*v+z*z);R[4]=d1;R[5]=d2;
 if(dR){memset(dR,0,18*sizeof(float));dR[0][0]=dR[1][0]=1;dR[2][1]=dR[3][1]=v/R[2];dR[2][2]=dR[3][2]=z/R[2];dR[4][0]=(w+z)/d1;dR[4][1]=v/d1;dR[4][2]=(w+z)/d1;dR[5][0]=(w-z)/d2;dR[5][1]=v/d2;dR[5][2]=-(w-z)/d2;}}
// 一歩。S=x,y,vx,vy。lost: 長さの表
static void chikara(const Kake*k,const float*P,float s,float c,const float*x,const float*y,const float*u,const float*v,float*fx,float*fy,float*J){
 for(int i=0;i<k->m;i++){fx[i]=fy[i]=J[i]=0;}
 for(int j=0;j<k->n;j++){float R[6],lm[4],ux,uy,ul;const int*q=k->q[j];muki(q,x,y,&ux,&uy,&ul);nagasa(P+NP*k->c[j],s,c,ux,uy,R,0,lm);for(int e=0;e<6;e++){int a=q[SA[e]],b=q[SB[e]];float dx=x[b]-x[a],dy=y[b]-y[a],l=sqrtf(dx*dx+dy*dy)+1e-6f;dx/=l;dy/=l;float f=(e<4?.5f:.7f)*(K*(l-R[e])+C*(dx*(u[b]-u[a])+dy*(v[b]-v[a])));fx[a]+=f*dx;fy[a]+=f*dy;fx[b]-=f*dx;fy[b]-=f*dy;}
  float A=-R[0]*lm[3];for(int e=0;e<4;e++){int a=q[MW[e]],b=q[MW[(e+1)&3]];A+=.5f*(x[a]*y[b]-x[b]*y[a]);}A*=KA*.5f;for(int e=0;e<4;e++){int a=q[MW[e]],b=q[MW[(e+1)&3]],c=q[MW[(e+3)&3]];fx[a]-=A*(y[b]-y[c]);fy[a]-=A*(x[c]-x[b]);}}
 for(int i=0;i<k->m;i++){fy[i]-=G;if(y[i]<0){float N=-KG*y[i]-CG*v[i];if(N>0){fy[i]+=N;J[i]=MU*N/HZ;}}}}
static void susumu(const Kake*k,const float*P,float t,float*x,float*y,float*u,float*v){float fx[MN],fy[MN],J[MN],dt=1.f/HZ;chikara(k,P,sinf(OM*t),cosf(OM*t),x,y,u,v,fx,fy,J);for(int i=0;i<k->m;i++){float a=u[i]+dt*fx[i];u[i]=(a>J[i]?a-J[i]:a<-J[i]?a+J[i]:0)*DAMP;v[i]=(v[i]+dt*fy[i])*DAMP;x[i]+=dt*u[i];y[i]+=dt*v[i];}}
