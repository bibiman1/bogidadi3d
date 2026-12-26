#include <math.h>
#include <string.h>
#include <stdlib.h>
#include <omp.h>
// vol: N^3*C (z,y,x,c). views: K x 9 (right,up,dir). img: K,P,P,C. 平行投影、三線補間
static inline int setup(int N,int P,const float*v,int py,int px,float*o,float*d,int*n){float h=N*.5f,s=(float)N/P,a=(px+.5f)*s-h,b=h-(py+.5f)*s,r2=h*h-a*a-b*b;if(r2<=1)return 0;float t=sqrtf(r2);int m=(int)(2*t);for(int i=0;i<3;i++){d[i]=v[6+i];o[i]=v[i]*a+v[3+i]*b-d[i]*(m*.5f-.5f)+h-.5f;}*n=m;return 1;}
#define W int x=(int)X,y=(int)Y,z=(int)Z;if(X<0||Y<0||Z<0||x>=N-1||y>=N-1||z>=N-1)continue;float fx=X-x,fy=Y-y,fz=Z-z;long q=((long)z*N+y)*N+x;long id[8]={q,q+1,q+N,q+N+1,q+(long)N*N,q+(long)N*N+1,q+(long)N*N+N,q+(long)N*N+N+1};float w[8]={(1-fx)*(1-fy)*(1-fz),fx*(1-fy)*(1-fz),(1-fx)*fy*(1-fz),fx*fy*(1-fz),(1-fx)*(1-fy)*fz,fx*(1-fy)*fz,(1-fx)*fy*fz,fx*fy*fz};
void fwd(int N,int K,int P,const float*vol,const float*V,float*img){
#pragma omp parallel for collapse(2) schedule(dynamic,4)
for(int k=0;k<K;k++)for(int j=0;j<P;j++)for(int i=0;i<P;i++){float*I=img+(((long)k*P+j)*P+i)*3;I[0]=I[1]=I[2]=0;float o[3],d[3];int n;if(!setup(N,P,V+9*k,j,i,o,d,&n))continue;float a=0,b=0,c=0;for(int s=0;s<n;s++){float X=o[0]+d[0]*s,Y=o[1]+d[1]*s,Z=o[2]+d[2]*s;W for(int e=0;e<8;e++){const float*p=vol+id[e]*3;a+=w[e]*p[0];b+=w[e]*p[1];c+=w[e]*p[2];}}I[0]=a;I[1]=b;I[2]=c;}}
void adj(int N,int K,int P,const float*img,const float*V,float*vol){long T=(long)N*N*N*3;memset(vol,0,T*4);
#pragma omp parallel
{float*B=calloc(T,4);
#pragma omp for schedule(dynamic,1)
for(int k=0;k<K;k++)for(int j=0;j<P;j++)for(int i=0;i<P;i++){const float*I=img+(((long)k*P+j)*P+i)*3;float o[3],d[3];int n;if(!setup(N,P,V+9*k,j,i,o,d,&n))continue;for(int s=0;s<n;s++){float X=o[0]+d[0]*s,Y=o[1]+d[1]*s,Z=o[2]+d[2]*s;W for(int e=0;e<8;e++){float*p=B+id[e]*3;p[0]+=w[e]*I[0];p[1]+=w[e]*I[1];p[2]+=w[e]*I[2];}}}
#pragma omp critical
for(long t=0;t<T;t++)vol[t]+=B[t];free(B);}}
