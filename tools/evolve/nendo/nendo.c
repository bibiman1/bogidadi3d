// 粘土を、光の粒で写す道具。手の仕事(押す・つまむ・指紋・つなぐ)を、順に受けとる
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct{float x,y,z;}V;static inline V v(float x,float y,float z){V a={x,y,z};return a;}static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static inline V mm(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-12f));}static inline float cl(float a,float b,float c){return a<b?b:a>c?c:a;}
typedef struct{int k;V p,n,u;float r,d,e,ph;}Op; // k: 1 指で押す 2 ひっかく 3 つまむ
static Op O[400];static int NO;static float P[64];static int W=540,H=675,SPP=64;static float*IM;static int NX;
// P: 0-2 体の半径 3 平たさ 4 目の間 5 目の高さ 6 目の大きさ 7 鼻の太さ 8 鼻の長さ 9 鼻の高さ 10 すける 11 光の角 12 光の大きさ 13 カメラ高 14 カメラ距離 15 画角 16 でこぼこ 17 つや 18-20 体の色 21-23 地の色 24 鼻うめ 25 目うめ 26 ほこり 27 光の強さ 28 空の強さ 29 ゆがみ
static inline float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffffff)/16777216.f;}
static float ns(V p){float fx=floorf(p.x),fy=floorf(p.y),fz=floorf(p.z);int x=fx,y=fy,z=fz;float a=p.x-fx,b=p.y-fy,c=p.z-fz;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define L(p,q,t)((p)+((q)-(p))*(t))
return L(L(L(h3(x,y,z),h3(x+1,y,z),a),L(h3(x,y+1,z),h3(x+1,y+1,z),a),b),L(L(h3(x,y,z+1),h3(x+1,y,z+1),a),L(h3(x,y+1,z+1),h3(x+1,y+1,z+1),a),b),c);}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);}
static float body(V p){float ry=p.y<P[1]*.86f?P[1]*(1-P[3]):P[1]*1.f;V q=v(p.x/P[0],(p.y-P[1]*.86f)/ry,p.z/P[2]);float e=2.25f,r=powf(powf(fabsf(q.x),e)+powf(fabsf(q.y),e)+powf(fabsf(q.z),e),1/e);float d=(r-1)*fminf(ry,fminf(P[0],P[2]))*.8f;
 if(d<.35f){if(P[29]>0){d+=(ns(v(p.x*1.1f+3,p.y*1.3f,p.z*1.1f))-.5f)*P[29];}
  for(int i=0;i<NO;i++){Op*o=O+i;V s=sub(p,o->p);float l2=dot(s,s),R=o->r*2.1f;if(l2>R*R)continue;float h=dot(s,o->n);V t=sub(s,mul(o->n,h));float a=dot(t,o->u);V w=cross(o->n,o->u);float b=dot(t,w);
   if(o->k==1){float m=sqrtf(a*a/(o->e*o->e)+b*b)/o->r;if(m<1.9f){float g=expf(-m*m*2.6f),rim=expf(-(m-1.12f)*(m-1.12f)*14)*.28f;d+=o->d*(g-rim);if(m<1.05f&&P[16]>0){float rr=sqrtf(a*a*.55f+(b+o->r*.35f)*(b+o->r*.35f));float wv=rr*62+ns(mul(add(p,v(o->ph,0,0)),7))*5;d+=sinf(wv)*.0034f*P[16]*(1-m*m*.9f);}}}
   else if(o->k==2){float m=fabsf(b)/(o->r*.08f),q2=fabsf(a)/(o->r);if(q2<1)d+=o->d*(expf(-m*m)-.35f*expf(-(m-1.8f)*(m-1.8f)*2))*(1-q2*q2);}
   else{float m=sqrtf(a*a+b*b)/o->r;d-=o->d*expf(-m*m*3);}}
  if(P[16]>0)d+=(ns(mul(p,9))-.5f)*.010f*P[16]+(ns(mul(p,31))-.5f)*.0035f*P[16];}
 return d;}
static V NC,ND,EC[2],EN[2];static float map(V p,int*m){float g=p.y;*m=0;float bz=p.z<-3.2f?0:0;(void)bz;float bk=p.z+4.2f;if(p.y<2.2f&&bk<2.2f){float a=2.2f-p.y,b=2.2f-bk;g=2.2f-sqrtf(a*a+b*b);}else g=fminf(p.y,bk);
 float bd=sqrtf(p.x*p.x+(p.y-.6f)*(p.y-.6f)+p.z*p.z)-1.62f;if(bd>.4f)return fminf(g,bd);
 float d=body(p);if(P[24]>0){V s=sub(p,NC);float h=dot(s,ND);float r=sqrtf(fmaxf(0,dot(s,s)-h*h));float ring=sqrtf((r-P[7]*1.06f)*(r-P[7]*1.06f)+(h*.8f)*(h*.8f))-.012f*P[24];d=smin(d,ring,.05f*P[24]);}
 if(P[25]>0)for(int i=0;i<2;i++){float r=sqrtf(dot(sub(p,EC[i]),sub(p,EC[i])));d=fmaxf(d,-(r-P[6]*1.22f)*.9f);}
 int k=1;float D=d;if(P[7]>0){V s=sub(p,NC);float h=dot(s,ND),r=sqrtf(fmaxf(0,dot(s,s)-h*h));if(P[16]>0){float an=ns(mul(s,8));r+=(an-.5f)*.03f*P[16];h+=(ns(mul(s,6))-.5f)*.025f*P[16];}float qx=r-P[7]+.035f,qy=fabsf(h)-P[8]+.035f;float n=fminf(fmaxf(qx,qy),0)+sqrtf(fmaxf(qx,0)*fmaxf(qx,0)+fmaxf(qy,0)*fmaxf(qy,0))-.035f;if(P[16]>0)n+=(ns(mul(p,34))-.5f)*.004f*P[16];if(n<D){D=n;k=2;}}
 for(int i=0;i<2;i++){V s=sub(p,EC[i]);float r=sqrtf(dot(s,s))-P[6]+(P[16]>0?(ns(mul(p,26))-.5f)*.006f*P[16]:0);if(r<D){D=r;k=3;}}
 if(g<D){D=g;k=0;}*m=k;return D;}
typedef unsigned long long U;static inline float rf(U*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return(*s>>40)/16777216.f;}
static V grad(V p){int m;float e=.0022f,d=map(p,&m);return nrm(v(map(v(p.x+e,p.y,p.z),&m)-d,map(v(p.x,p.y+e,p.z),&m)-d,map(v(p.x,p.y,p.z+e),&m)-d));}
static int hit(V o,V d,float mx,float*t,int*m){float s=.004f;for(int i=0;i<140&&s<mx;i++){float q=map(add(o,mul(d,s)),m);if(q<.0009f+.0003f*s){*t=s;return 1;}s+=q*.82f;}return 0;}
static V hemi(V n,U*s){float a=6.2831853f*rf(s),z=2*rf(s)-1,r=sqrtf(1-z*z);return nrm(add(n,v(r*cosf(a),r*sinf(a),z*.999f)));}
static V LD;static V sky(V d){float h=cl(d.y*.5f+.5f,0,1);V c=add(mul(v(.62f,.70f,.86f),h),mul(v(.80f,.66f,.48f),1-h));float a=dot(d,nrm(v(.9f,.35f,.5f)));if(a>.86f)c=add(c,v(.9f,.8f,.7f));return mul(c,P[28]);}
static V alb(int m,V p){if(m==0){float n=ns(mul(p,2.2f))*.07f+ns(mul(p,40))*.05f;return mul(v(P[21],P[22],P[23]),.94f+n);}if(m==1){float n=ns(mul(p,3))*.06f-.03f;V c=v(P[18]+n,P[19]+n*.9f,P[20]+n*.7f);if(P[26]>0){float q=ns(mul(p,58));if(q>.93f-.03f*P[26])c=mul(c,.55f);}return c;}if(m==2)return v(.90f,.35f,.055f);return v(.022f,.018f,.016f);}
static V trace(V o,V d,U*s){V T=v(1,1,1),C=v(0,0,0);for(int b=0;b<5;b++){float t;int m;if(!hit(o,d,30,&t,&m)){V k=sky(d);if(b==0)k=v(P[21],P[22],P[23]);C=add(C,mm(T,k));break;}V p=add(o,mul(d,t)),n=grad(p);if(dot(n,d)>0)n=mul(n,-1);
 float gl=m==3?.9f:m==0?.0f:P[17],F=.04f+.96f*powf(1-cl(-dot(n,d),0,1),5);F*=gl;if(rf(s)<F){float ro=m==3?.10f:.38f;V r=sub(d,mul(n,2*dot(d,n)));V q=hemi(r,s);d=nrm(add(mul(r,1-ro),mul(q,ro)));if(dot(d,n)<0)d=sub(d,mul(n,2*dot(d,n)));o=add(p,mul(n,.004f));
   if(1){V L=nrm(add(LD,mul(v(rf(s)-.5f,rf(s)-.5f,rf(s)-.5f),P[12])));float c=powf(cl(dot(d,L),0,1),m==3?500:22);float tt;int mo;if(c>.001f&&!hit(o,L,20,&tt,&mo))C=add(C,mul(mm(T,v(1,.93f,.82f)),c*P[27]*(m==3?6:1.0f)));}continue;}
 V a=alb(m,p);
 if((m==1||m==2)&&P[10]>0&&rf(s)<.62f){ // 粘土の中へ少しもぐって、ちがう所から出てくる
  V q=add(p,mul(n,-.012f)),e=hemi(mul(n,-1),s);V tk=v(1,1,1);int ok=0;for(int i=0;i<26;i++){float l=-logf(rf(s)+1e-6f)*P[10];q=add(q,mul(e,l));int mk;float dd=map(q,&mk);tk=mm(tk,m==1?v(.985f,.955f,.88f):v(.97f,.72f,.25f));if(dd>-.001f){ok=1;break;}float z=2*rf(s)-1,ph=6.2831853f*rf(s),r=sqrtf(1-z*z);e=v(r*cosf(ph),r*sinf(ph),z);}
  if(!ok||q.y<.004f)break;V nn=grad(q);p=add(q,mul(nn,.003f));n=nn;T=mm(T,mm(tk,v(sqrtf(a.x),sqrtf(a.y),sqrtf(a.z))));}
 else T=mm(T,a);
 o=add(p,mul(n,.004f));V L=nrm(add(LD,mul(v(rf(s)-.5f,rf(s)-.5f,rf(s)-.5f),P[12])));float nl=dot(n,L);float tt;int mo;if(nl>0&&!hit(o,L,20,&tt,&mo))C=add(C,mul(mm(T,v(1.f,.90f,.74f)),nl*P[27]));
 d=hemi(n,s);if(b>2){float q=fmaxf(T.x,fmaxf(T.y,T.z));if(rf(s)>q)break;T=mul(T,1/q);}}return C;}
static void*work(void*a){(void)a;for(;;){int y=__sync_fetch_and_add(&NX,1);if(y>=H)return 0;U s=0x9E3779B97F4A7C15ull*(y+7);V e=v(P[30],P[13],P[14]),f=nrm(sub(v(0,P[31],0),e)),r=nrm(cross(f,v(0,1,0))),u=cross(r,f);for(int x=0;x<W;x++){V c=v(0,0,0);for(int i=0;i<SPP;i++){float X=((x+rf(&s))/W-.5f)*P[15],Y=-((y+rf(&s))/H-.5f)*P[15]*H/W;V d=nrm(add(f,add(mul(r,X),mul(u,Y))));float fd=(P[14]-.9f)/-1;(void)fd;float ap=.03f,ar=6.283f*rf(&s),aq=sqrtf(rf(&s))*ap;V of=add(mul(r,cosf(ar)*aq),mul(u,sinf(ar)*aq));V fp=add(e,mul(d,(P[14]-.85f)/fmaxf(.2f,-d.z)));V k=trace(add(e,of),nrm(sub(fp,add(e,of))),&s);float mx=fmaxf(k.x,fmaxf(k.y,k.z));if(mx>7)k=mul(k,7/mx);c=add(c,k);}IM[(y*W+x)*3]=c.x/SPP;IM[(y*W+x)*3+1]=c.y/SPP;IM[(y*W+x)*3+2]=c.z/SPP;}}}
int main(int c,char**a){FILE*f=fopen(a[1],"r");W=atoi(a[3]);H=atoi(a[4]);SPP=atoi(a[5]);for(int i=0;i<32;i++)if(fscanf(f,"%f",P+i)!=1)return 2;if(fscanf(f,"%d",&NO)!=1)NO=0;IM=malloc(W*H*12);LD=nrm(v(-cosf(P[11])*.8f,.85f,.62f+sinf(P[11])*.4f));
 for(int i=0;i<NO;i++){float x,y;Op*o=O+i;if(fscanf(f,"%d %f %f %f %f %f %f %f",&o->k,&x,&y,&o->r,&o->d,&o->e,&o->ph,&o->p.x)!=8)return 3;float an=o->p.x;int sv=NO;NO=i;V d=nrm(v(sinf(x)*cosf(y),sinf(y),cosf(x)*cosf(y))),p=v(0,P[1]*.8f,0);float t=0;for(int j=0;j<90;j++){float q=body(add(p,mul(d,2.2f-t)));if(q<.001f)break;t+=q*.7f;}o->p=add(p,mul(d,2.2f-t));V n;float e=.02f,b=body(o->p);n=nrm(v(body(add(o->p,v(e,0,0)))-b,body(add(o->p,v(0,e,0)))-b,body(add(o->p,v(0,0,e)))-b));o->n=n;V q=nrm(cross(fabsf(n.y)<.9f?v(0,1,0):v(1,0,0),n));V w=cross(n,q);o->u=add(mul(q,cosf(an)),mul(w,sinf(an)));NO=sv;}
 for(int i=0;i<3;i++){float x=i==2?0:(i?1:-1)*P[4],y=i==2?P[9]:P[5];float z=2;for(int j=0;j<120;j++){float q=body(v(x,y,z));if(q<.001f)break;z-=q*.6f;}V p=v(x,y,z);if(i==2){float e=.05f,b=body(p);V n=nrm(v(0,body(v(x,y+e,z))-b,body(v(x,y,z+e))-b));ND=nrm(add(n,v(0,.0f,.25f)));NC=add(p,mul(ND,P[8]*.45f));}else{EC[i]=v(x,y,z-P[6]*(P[25]>0?.62f:.25f));}}
 pthread_t T[2];for(int i=0;i<2;i++)pthread_create(T+i,0,work,0);for(int i=0;i<2;i++)pthread_join(T[i],0);f=fopen(a[2],"wb");fwrite(IM,4,W*H*3,f);fclose(f);return 0;}
