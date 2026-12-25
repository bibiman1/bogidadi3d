// 面の間引き(QEM、頂点は片方へ寄せる。色と法線は元の細かいものを残す)
#include <vector>
#include <queue>
#include <cmath>
#include <algorithm>
#include <cstdint>
using namespace std;struct Q{double a[10]={0};void add(double x,double y,double z,double d,double w){double p[4]={x,y,z,d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)a[k++]+=w*p[i]*p[j];}void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}
double e(double x,double y,double z)const{return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
struct E{double c;int a,b,va,vb;bool operator<(const E&o)const{return c>o.c;}};
extern "C" int dec(const float*V,const float*C,int nv,int*T,int nt,int target){
 vector<Q>q(nv);vector<vector<int>>f(nv);vector<char>dead(nt,0);vector<int>ver(nv,0);vector<char>gone(nv,0);
 auto nrm=[&](int a,int b,int c,double*n){double u[3],v[3];for(int i=0;i<3;i++){u[i]=V[b*3+i]-V[a*3+i];v[i]=V[c*3+i]-V[a*3+i];}n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l>1e-14)for(int i=0;i<3;i++)n[i]/=l;return l;};
 for(int t=0;t<nt;t++){int*p=T+t*3;double n[3];double l=nrm(p[0],p[1],p[2],n);double d=-(n[0]*V[p[0]*3]+n[1]*V[p[0]*3+1]+n[2]*V[p[0]*3+2]);for(int k=0;k<3;k++){q[p[k]].add(n[0],n[1],n[2],d,l);f[p[k]].push_back(t);}}
 priority_queue<E>h;auto push=[&](int a,int b){double dc=0,dl=0;for(int i=0;i<3;i++){double x=C[a*3+i]-C[b*3+i];dc+=x*x;x=V[a*3+i]-V[b*3+i];dl+=x*x;}double pen=dl*dc*.02*sqrt(dl)+dl*1e-5;Q s=q[a];s.add(q[b]);double ea=s.e(V[a*3],V[a*3+1],V[a*3+2]),eb=s.e(V[b*3],V[b*3+1],V[b*3+2]);if(ea<eb)h.push({ea+pen,b,a,ver[b],ver[a]});else h.push({eb+pen,a,b,ver[a],ver[b]});};
 for(int t=0;t<nt;t++)for(int k=0;k<3;k++){int a=T[t*3+k],b=T[t*3+(k+1)%3];if(a<b)push(a,b);}
 int live=nt;while(live>target&&!h.empty()){E e=h.top();h.pop();int a=e.a,b=e.b;if(gone[a]||gone[b]||ver[a]!=e.va||ver[b]!=e.vb)continue;
  bool bad=false;for(int t:f[a])if(!dead[t]){int*p=T+t*3;if(p[0]==b||p[1]==b||p[2]==b)continue;double n0[3],n1[3];nrm(p[0],p[1],p[2],n0);int r[3];for(int k=0;k<3;k++)r[k]=p[k]==a?b:p[k];double l=nrm(r[0],r[1],r[2],n1);if(l<1e-12||n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.2){bad=true;break;}}
  if(bad)continue;
  for(int t:f[a])if(!dead[t]){int*p=T+t*3;if(p[0]==b||p[1]==b||p[2]==b){dead[t]=1;live--;}else{for(int k=0;k<3;k++)if(p[k]==a)p[k]=b;f[b].push_back(t);}}
  gone[a]=1;f[a].clear();q[b].add(q[a]);ver[b]++;auto&F=f[b];F.erase(remove_if(F.begin(),F.end(),[&](int t){return dead[t];}),F.end());
  vector<int>nb;for(int t:F)for(int k=0;k<3;k++)if(T[t*3+k]!=b)nb.push_back(T[t*3+k]);sort(nb.begin(),nb.end());nb.erase(unique(nb.begin(),nb.end()),nb.end());for(int x:nb)push(x,b);}
 int o=0;for(int t=0;t<nt;t++)if(!dead[t]){for(int k=0;k<3;k++)T[o*3+k]=T[t*3+k];o++;}return o;}
