// 一次元の下がわの包みを、たて、よこ、と二度かけて、 out(y)=min_x |x-y|^2/2 - in(x) を、全部の点で出す
// gcc -O3 -march=native -shared -fPIC -o /tmp/k/lt.so lt.c -lm
#include <stdlib.h>
static void one(const double*f,double*g,int n,int st,double h,int*v,double*z,double*t){
 int k=0;for(int i=0;i<n;i++)t[i]=f[i*st];v[0]=0;z[0]=-1e30;z[1]=1e30;double a=h*h*.5;
 for(int q=1;q<n;q++){double s;for(;;){int p=v[k];s=((t[q]+a*q*q)-(t[p]+a*(double)p*p))/(2*a*(q-p));if(s<=z[k]&&k>0)k--;else break;}
  if(s<=z[k]){v[k]=q;}else{k++;v[k]=q;z[k]=s;}z[k+1]=1e30;}
 k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;double d=q-v[k];g[q*st]=a*d*d+t[v[k]];}}
void ct(const double*in,double*out,int n,double h){int*v=malloc(sizeof(int)*(n+1));double*z=malloc(8*(n+2)),*t=malloc(8*n);
 for(int i=0;i<n*n;i++)out[i]=-in[i];for(int i=0;i<n;i++)one(out+i*n,out+i*n,n,1,h,v,z,t);for(int i=0;i<n;i++)one(out+i,out+i,n,n,h,v,z,t);free(v);free(z);free(t);}
