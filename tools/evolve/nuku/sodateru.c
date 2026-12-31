// 育てる: gcc -O3 -march=native -ffast-math -fopenmp sodateru.c -lm -o sodateru; ./sodateru 出.txt 秒 [始め.txt] [g=傾きをたしかめる]
// ひとつの決まり(小さな網)が、でたらめな形のどれでも歩かせるように、逆から傾きを流す
#include "karada.h"
#ifndef CLIP
#define CLIP 3
#endif
#include <omp.h>
#include <time.h>
#ifndef T
#define T (HZ*4)
#endif
#ifndef T0
#define T0 (HZ*1)
#endif
typedef struct{float x[T+1][MN],y[T+1][MN],u[T+1][MN],v[T+1][MN];}Ki;
#define LU 9.f // 立ったまま(もとの形のまま)でいることの重み。ますに直して
#define DU 48
static float omosa(float d){return 1/(1+expf((d-4.5f)/1.2f))-.8f/(1+expf(8-d));}
static float hito(const Kake*k,const float*P,float ph,float tilt,Ki*S,float*g,float*tatsu){int m=k->m;SM=chikarano(k->n);float dt=1.f/HZ,cx=0,cy=0,mn=1e9;for(int i=0;i<m;i++){cx+=k->x0[i]/m;cy+=k->y0[i]/m;}
 float ct=cosf(tilt),st=sinf(tilt);for(int i=0;i<m;i++){float a=k->x0[i]-cx,b=k->y0[i]-cy;S->x[0][i]=cx+ct*a-st*b;S->y[0][i]=cy+st*a+ct*b;S->u[0][i]=S->v[0][i]=0;mn=fminf(mn,S->y[0][i]);}float ue=fmaxf(0,sinf(ph*97.f))*7;/* 半分は、上から落として始める */for(int i=0;i<m;i++)S->y[0][i]+=ue-mn;
 for(int t=0;t<T;t++){memcpy(S->x[t+1],S->x[t],m*4);memcpy(S->y[t+1],S->y[t],m*4);memcpy(S->u[t+1],S->u[t],m*4);memcpy(S->v[t+1],S->v[t],m*4);susumu(k,P,ph+t*dt,S->x[t+1],S->y[t+1],S->u[t+1],S->v[t+1]);}
 float d=0;for(int i=0;i<m;i++)d+=(S->x[T][i]-S->x[T0][i])/m;if(!(fabsf(d)<200))return -99;
 float r2=0,X0[MN],Y0[MN],U=0;for(int i=0;i<m;i++){X0[i]=k->x0[i]-cx;Y0[i]=k->y0[i]-cy;r2+=X0[i]*X0[i]+Y0[i]*Y0[i];}int nu=0;for(int t=DU;t<=T;t+=DU,nu++)for(int i=0;i<m;i++)U+=(X0[i]*S->x[t][i]+Y0[i]*S->y[t][i])/r2;U/=nu;if(tatsu)*tatsu=U;if(!g)return d;float wd=omosa(d);
#ifdef MIRU
 wd=1;
#endif
 float lx[MN]={0},ly[MN]={0},lu[MN]={0},lv[MN]={0};for(int i=0;i<m;i++)lx[i]=wd/m;
 for(int t=T-1;t>=0;t--){if((t+1)%DU==0)for(int i=0;i<m;i++){lx[i]+=LU/nu*X0[i]/r2;ly[i]+=LU/nu*Y0[i]/r2;}if(t+1==T0)for(int i=0;i<m;i++)lx[i]-=wd/m;float*x=S->x[t],*y=S->y[t],*u=S->u[t],*v=S->v[t],bx[MN],by[MN],fx[MN],fy[MN],J[MN];float s=sinf(OM*(ph+t*dt)),c=cosf(OM*(ph+t*dt));chikara(k,P,s,c,x,y,u,v,fx,fy,J);
  for(int i=0;i<m;i++){float gu=(lu[i]+dt*lx[i])*DAMP,gv=(lv[i]+dt*ly[i])*DAMP,au=u[i]+dt*fx[i],sg=au>J[i]?1:au<-J[i]?-1:0;if(J[i]>0){float q=gv*dt-sg*gu*MU*dt;if(!sg)gu=0;by[i]=q;}else by[i]=0;float qn=by[i];bx[i]=gu*dt;by[i]=gv*dt;lu[i]=gu;lv[i]=gv;if(J[i]>0){ly[i]-=KG*qn;lv[i]-=CG*qn;}}
  for(int j=0;j<k->n;j++){float R[6],dR[6][3],lm[4],gh[3]={0,0,0},ux,uy,ul;const int*q=k->q[j];muki(q,x,y,&ux,&uy,&ul);const float*p=P+NP*k->c[j];nagasa(p,s,c,ux,uy,R,dR,lm);
   for(int e=0;e<6;e++){int a=q[SA[e]],b=q[SB[e]];float w=e<4?.5f:.7f,dx=x[b]-x[a],dy=y[b]-y[a],l=sqrtf(dx*dx+dy*dy)+1e-6f;dx/=l;dy/=l;float wx=u[b]-u[a],wy=v[b]-v[a],px=w*(bx[a]-bx[b]),py=w*(by[a]-by[b]),ub=dx*px+dy*py,uw=dx*wx+dy*wy,f=K*(l-R[e])+C*uw;
    float gx=K*ub*dx+(f*(px-ub*dx)+C*ub*(wx-uw*dx))/l,gy=K*ub*dy+(f*(py-ub*dy)+C*ub*(wy-uw*dy))/l;
    lx[b]+=gx;lx[a]-=gx;ly[b]+=gy;ly[a]-=gy;lu[b]+=C*ub*dx;lu[a]-=C*ub*dx;lv[b]+=C*ub*dy;lv[a]-=C*ub*dy;for(int h=0;h<3;h++)gh[h]-=K*ub*dR[e][h];}
   {float A=-R[0]*lm[3],X[4],Y[4],bX[4],bY[4],gX[4],gY[4],ab=0;for(int e=0;e<4;e++){int a=q[MW[e]];X[e]=x[a];Y[e]=y[a];bX[e]=bx[a];bY[e]=by[a];}
    for(int e=0;e<4;e++){int b=(e+1)&3,c=(e+3)&3;A+=.5f*(X[e]*Y[b]-X[b]*Y[e]);gX[e]=.5f*(Y[b]-Y[c]);gY[e]=.5f*(X[c]-X[b]);ab+=gX[e]*bX[e]+gY[e]*bY[e];}
    for(int e=0;e<4;e++){int b=(e+1)&3,c=(e+3)&3,a=q[MW[e]];lx[a]-=KA*(ab*gX[e]+A*.5f*(bY[b]-bY[c]));ly[a]-=KA*(ab*gY[e]+A*.5f*(bX[c]-bX[b]));}gh[0]+=KA*ab*lm[3];gh[1]+=KA*ab*R[0];}
   float gx=0,gy=0,*o=g+NP*k->c[j];for(int h=0;h<3;h++){float z=gh[h]*lm[h],*w=o+6*h;const float*r=p+6*h;w[0]+=z*s;w[1]+=z*c;w[2]+=z*uy*s;w[3]+=z*uy*c;w[4]+=z*ux*s;w[5]+=z*ux*c;gx+=z*(r[4]*s+r[5]*c);gy+=z*(r[2]*s+r[3]*c);}
   float r=gx*ux+gy*uy;gx=(gx-r*ux)/ul;gy=(gy-r*uy)/ul;for(int e=0;e<4;e++){float z=e>1?1:-1;lx[q[e]]+=z*gx;ly[q[e]]+=z*gy;}}
  if(t%16==0){float z=0;for(int i=0;i<m;i++)z+=lx[i]*lx[i]+ly[i]*ly[i]+(lu[i]*lu[i]+lv[i]*lv[i])*1;z=sqrtf(z);if(z>CLIP){z=3/z;for(int i=0;i<m;i++){lx[i]*=z;ly[i]*=z;lu[i]*=z;lv[i]*=z;}}}}
 return d;}
#define B 32
int main(int n,char**a){float lim=atof(a[2]);static float W[NW],M[NW],V[NW];unsigned sd=time(0)|1;sd=777;for(int i=0;i<NW;i++)W[i]=(rnd(&sd)-.5f)*.5f;for(int i=NW-(H1+1)*NP;i<NW;i++)W[i]*=.6f;
 if(n>3&&a[3][0]!='-'){FILE*f=fopen(a[3],"r");for(int i=0;i<NW;i++)if(fscanf(f,"%f",W+i)!=1)return 1;fclose(f);sd=time(0)|1;}
 Ki*S[8];for(int i=0;i<8;i++)S[i]=malloc(sizeof(Ki));time_t st=time(0);float av=0,lo=0,ua=0;
 if(n>4){static Kake k;int gx[MC],gy[MC];static float F[MC*NF],A[MC][H1],C[MC][H1],P[MC*NP],g[MC*NP],G[NW];for(int q=0;q<3;q++){int m=hitotsu(&sd,&k,gx,gy);basho(&k,gx,gy,F);for(int j=0;j<m;j++)kimari(W,F+NF*j,A[j],C[j],P+NP*j);memset(g,0,sizeof g);memset(G,0,sizeof G);printf("ます %d 進み %g\n",m,hito(&k,P,.1,.05,S[0],g,0));for(int j=0;j<m;j++)gyaku(W,F+NF*j,A[j],C[j],P+NP*j,g+NP*j,G);
   for(int w=5;w<NW;w+=701){float o=W[w],h=1e-3,D[2],D2[2];for(int e=0;e<2;e++){W[w]=o+(e?h:-h);for(int j=0;j<m;j++)kimari(W,F+NF*j,A[j],C[j],P+NP*j);D[e]=hito(&k,P,.1,.05,S[0],0,D2+e);D[e]+=LU*D2[e];}W[w]=o;printf("%g %g\n",G[w],(D[1]-D[0])/2/h);}}return 0;}
 for(int e=1;;e++){float el=time(0)-st;if(el>lim)break;static float G[B][NW];static Kake ks[B];static int gx[B][MC],gy[B][MC];float d[B],ph[B],ti[B],us[B];memset(G,0,sizeof G);for(int b=0;b<B;b++){hitotsu(&sd,ks+b,gx[b],gy[b]);ph[b]=rnd(&sd)*.625f;ti[b]=(rnd(&sd)-.5f)*.5f;}
  #pragma omp parallel for schedule(dynamic,1)
  for(int b=0;b<B;b++){static __thread float F[MC*NF],A[MC][H1],C[MC][H1],P[MC*NP],g[MC*NP];memset(g,0,sizeof g);int m=ks[b].n;basho(ks+b,gx[b],gy[b],F);for(int j=0;j<m;j++)kimari(W,F+NF*j,A[j],C[j],P+NP*j);d[b]=hito(ks+b,P,ph[b],ti[b],S[omp_get_thread_num()],g,us+b);if(d[b]>-90)for(int j=0;j<m;j++)gyaku(W,F+NF*j,A[j],C[j],P+NP*j,g+NP*j,G[b]);}
  float w[B],sw=0,mean=0,um=0;int ok=0;for(int b=0;b<B;b++){if(d[b]<-90){w[b]=0;continue;}w[b]=1;sw+=fabsf(w[b]);mean+=d[b]/B;um+=us[b]/B;ok+=d[b]>3;}
  av=e<2?mean:av*.96f+.04f*mean;ua=ua*.96f+.04f*um;lo=lo*.96f+.04f*ok/B;static float G2[NW];memset(G2,0,sizeof G2);
  for(int b=0;b<B;b++){float z=0;for(int i=0;i<NW;i++)z+=G[b][i]*G[b][i];z=sqrtf(z)+1e-9f;if(!(z<1e12f))continue;for(int i=0;i<NW;i++)G2[i]+=w[b]/(sw+3)*G[b][i]/z;}
  float lr=.004f*(1-.92f*el/lim);for(int i=0;i<NW;i++){M[i]=.9f*M[i]+.1f*G2[i];V[i]=.99f*V[i]+.01f*G2[i]*G2[i];W[i]+=lr*M[i]/(1-powf(.9f,e))/(sqrtf(V[i]/(1-powf(.99f,e)))+1e-7f);}
  if(e%20==0){printf("%d %.0fs 平均 %.2f 三ます以上 %.2f 立つ %.2f\n",e,el,av,lo,ua);fflush(stdout);FILE*f=fopen(a[1],"w");for(int i=0;i<NW;i++)fprintf(f,"%.5g\n",W[i]);fclose(f);}}
}
