#include <math.h>
#include <string.h>
#include <stdlib.h>
#include <omp.h>
static inline int setup(int N,int P,const float*v,int py,int px,float*o,float*d,int*n){float h=N*.5f,s=(float)N/P,a=(px+.5f)*s-h,b=h-(py+.5f)*s,r2=h*h-a*a-b*b;if(r2<=1)return 0;float t=sqrtf(r2);int m=(int)(2*t);for(int i=0;i<3;i++){d[i]=v[6+i];o[i]=v[i]*a+v[3+i]*b-d[i]*(m*.5f-.5f)+h-.5f;}*n=m;return 1;}
#define W int x=(int)X,y=(int)Y,z=(int)Z;if(X<0||Y<0||Z<0||x>=N-1||y>=N-1||z>=N-1)continue;float fx=X-x,fy=Y-y,fz=Z-z;long q=((long)z*N+y)*N+x;const long A=N,B2=(long)N*N;float a00=(1-fy)*(1-fz),a10=fy*(1-fz),a01=(1-fy)*fz,a11=fy*fz;
void fwd(int N,int K,int P,const float*v,const float*V,float*img){
#pragma omp parallel for schedule(dynamic,1)
for(int k=0;k<K;k++)for(int j=0;j<P;j++)for(int i=0;i<P;i++){float*I=img+((long)k*P+j)*P+i;*I=0;float o[3],d[3];int n;if(!setup(N,P,V+9*k,j,i,o,d,&n))continue;float a=0;for(int s=0;s<n;s++){float X=o[0]+d[0]*s,Y=o[1]+d[1]*s,Z=o[2]+d[2]*s;W const float*p=v+q;a+=(1-fx)*(a00*p[0]+a10*p[A]+a01*p[B2]+a11*p[B2+A])+fx*(a00*p[1]+a10*p[A+1]+a01*p[B2+1]+a11*p[B2+A+1]);}*I=a;}}
void adj(int N,int K,int P,const float*img,const float*V,float*vol){long T=(long)N*N*N;memset(vol,0,T*4);
#pragma omp parallel
{float*B=calloc(T,4);
#pragma omp for schedule(dynamic,1)
for(int k=0;k<K;k++)for(int j=0;j<P;j++)for(int i=0;i<P;i++){float I=img[((long)k*P+j)*P+i];if(I==0)continue;float o[3],d[3];int n;if(!setup(N,P,V+9*k,j,i,o,d,&n))continue;for(int s=0;s<n;s++){float X=o[0]+d[0]*s,Y=o[1]+d[1]*s,Z=o[2]+d[2]*s;W float*p=B+q;float e=(1-fx)*I,f=fx*I;p[0]+=a00*e;p[A]+=a10*e;p[B2]+=a01*e;p[B2+A]+=a11*e;p[1]+=a00*f;p[A+1]+=a10*f;p[B2+1]+=a01*f;p[B2+A+1]+=a11*f;}}
#pragma omp critical
for(long t=0;t<T;t++)vol[t]+=B[t];free(B);}}
