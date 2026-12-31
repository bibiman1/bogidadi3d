// 育てる: ./sodateru 出.txt 回数 切る(1/0) [始め.txt]   どう切られても歩くように、時計をなおす。逆から傾きを流す
#include "karada.h"
#ifndef CLIP
#define CLIP 3
#endif
#include <omp.h>
#include <time.h>
#ifndef T
#define T (HZ*5)
#endif
#ifndef T0
#define T0 (HZ*1)
#endif
typedef struct{float x[T+1][MN],y[T+1][MN],u[T+1][MN],v[T+1][MN];}Ki;
static float hito(const Kake*k,const float*P,float ph,float tilt,Ki*S,float*g){int m=k->m;float dt=1.f/HZ,cx=0,cy=0,mn=1e9;for(int i=0;i<m;i++){cx+=k->x0[i]/m;cy+=k->y0[i]/m;}
 float ct=cosf(tilt),st=sinf(tilt);for(int i=0;i<m;i++){float a=k->x0[i]-cx,b=k->y0[i]-cy;S->x[0][i]=cx+ct*a-st*b;S->y[0][i]=cy+st*a+ct*b;S->u[0][i]=S->v[0][i]=0;mn=fminf(mn,S->y[0][i]);}if(mn<0)for(int i=0;i<m;i++)S->y[0][i]-=mn;
 for(int t=0;t<T;t++){memcpy(S->x[t+1],S->x[t],m*4);memcpy(S->y[t+1],S->y[t],m*4);memcpy(S->u[t+1],S->u[t],m*4);memcpy(S->v[t+1],S->v[t],m*4);susumu(k,P,ph+t*dt,S->x[t+1],S->y[t+1],S->u[t+1],S->v[t+1]);}
 float d=0;for(int i=0;i<m;i++)d+=(S->x[T][i]-S->x[T0][i])/m;if(!(fabsf(d)<200))return -99;if(!g)return d;
 float lx[MN]={0},ly[MN]={0},lu[MN]={0},lv[MN]={0};for(int i=0;i<m;i++)lx[i]=1.f/m;
 for(int t=T-1;t>=0;t--){float*x=S->x[t],*y=S->y[t],*u=S->u[t],*v=S->v[t],bx[MN],by[MN],fx[MN],fy[MN],J[MN];float s=sinf(OM*(ph+t*dt)),c=cosf(OM*(ph+t*dt));chikara(k,P,s,c,x,y,u,v,fx,fy,J);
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
#ifndef CLIP
#define CLIP 3
#endif
#define B 48
int main(int n,char**a){yomu();int it=atoi(a[2]),kr=atoi(a[3]),NN=nc*NP;static float P[MC*NP],M[MC*NP],V[MC*NP];unsigned sd=12345+kr;for(int i=0;i<NN;i++)P[i]=.15f*(rnd(&sd)-.5f);if(n>4){FILE*f=fopen(a[4],"r");for(int i=0;i<NN;i++)if(fscanf(f,"%f",P+i)!=1)return 1;fclose(f);}
 if(n>5&&!strcmp(a[5],"g")){Kake k[8];kiru(0,0,k,1);Ki*S=malloc(sizeof*S);static float g[MC*NP];for(int i=0;i<4;i++)P[7*i+3]+=.5f;hito(k,P,.1,0.05,S,g);for(int j=0;j<400;j+=37){float o=P[j],h=2e-3;P[j]=o+h;float A=hito(k,P,.1,.05,S,0);P[j]=o-h;float Bb=hito(k,P,.1,.05,S,0);P[j]=o;printf("%g %g\n",g[j],(A-Bb)/2/h);}return 0;}
 Ki*S[8];for(int i=0;i<8;i++)S[i]=malloc(sizeof(Ki));time_t st=time(0);float av=0,lo=0;
 for(int e=1;e<=it;e++){static float g[B][MC*NP];float d[B];memset(g,0,sizeof g);Kake ks[B];float ph[B],ti[B];
  for(int b=0;b<B;b++){float L[4][3];int nl=kr&&b>=2?1+(int)(rnd(&sd)*rnd(&sd)*3.99f):0;Kake o[40];int np;do{for(int l=0;l<nl;l++){L[l][0]=rnd(&sd)*3.14159f*2;int c=rnd(&sd)*nc;L[l][1]=cgx[c]+rnd(&sd);L[l][2]=cgy[c]+rnd(&sd);}np=kiru(nl,L,o,5);}while(!np);ks[b]=o[(int)(rnd(&sd)*np*.9999f)];ph[b]=rnd(&sd)*.625f;ti[b]=(rnd(&sd)-.5f)*.3f;}
  #pragma omp parallel for schedule(dynamic,1)
  for(int b=0;b<B;b++)d[b]=hito(ks+b,P,ph[b],ti[b],S[omp_get_thread_num()],g[b]);
  float w[B],sw=0,mean=0;int ok=0;for(int b=0;b<B;b++){if(d[b]<-90){w[b]=0;continue;}w[b]=1/(1+expf((d[b]-5)/1.2f))-.5f/(1+expf(10-d[b]));sw+=fabsf(w[b]);mean+=d[b];ok+=d[b]>3;}
  mean/=B;av=e<2?mean:av*.95f+.05f*mean;lo=lo*.95f+.05f*ok/B;float G2[MC*NP]={0};
  for(int b=0;b<B;b++){float z=0;for(int i=0;i<NN;i++)z+=g[b][i]*g[b][i];z=sqrtf(z)+1e-9f;if(z!=z)continue;for(int i=0;i<NN;i++)G2[i]+=w[b]/(sw+4)*g[b][i]/z;}
  float lr=.03f*(1-.9f*e/it);for(int i=0;i<NN;i++){M[i]=.9f*M[i]+.1f*G2[i];V[i]=.99f*V[i]+.01f*G2[i]*G2[i];P[i]+=lr*M[i]/(1-powf(.9f,e))/(sqrtf(V[i]/(1-powf(.99f,e)))+1e-6f);P[i]=fmaxf(-1.6f,fminf(1.6f,P[i]));}
  if(e%50==0){printf("%d %lds 平均 %.2f 三ます以上 %.2f\n",e,time(0)-st,av,lo);fflush(stdout);FILE*f=fopen(a[1],"w");for(int i=0;i<NN;i++)fprintf(f,"%.4f\n",P[i]);fclose(f);}}
}
