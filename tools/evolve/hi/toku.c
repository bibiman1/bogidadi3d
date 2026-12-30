// 今の紙: mkdir k; HABA=360 python3 e.py k; cp kumi.txt k; gcc に -DW=360; SM=.0008 RR=100 DL=.08 BL=1 ./toku k k/o.f32 2400。それを始めの紙にして、手本や重みを直しながら、あと二度解いた
// 燃える紙を解く。gcc -O3 -march=native -fopenmp toku.c -lm -o toku
// ./toku 入 出 回数 [始めの紙.f32] ; 入/ に手本(名前.f32)、どこを大事にするか(名前.w)、kumi.txt に「名前 x y τ」(紙の幅を 100 とする。x<0 は、ふちの全部に火をつける)
// 紙の升ごとの「燃えるのにかかる時間」s を一枚だけ持つ。火の着く時刻 T は |∇T|=s を火元から順に解いて出し(FMM)、その順を逆にたどって s の直し方を出す
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#ifndef W
#define W 240
#endif
#define H (W*6/5)
#define N (W*H)
#define KM 8
#define N2 (2*N)
static float M[KM][N],WT[KM][N]; static float u[N2],s[N2],m1[N2],m2[N2],best[N2],z0[N2];static int BL=1;static float A=.12f;

static int K,sx[KM],sy[KM]; static float tau[KM]; static char nm[KM][32];
typedef struct{float T[N],da[N],db[N],ds[N],de[N],g[N],gs[N2];int ia[N],ib[N],ord[N],pos[N],hp[N];char st[N];int n,no;}F;static F f[KM];
static float SMIN=.0012f,R=60,DL=.13f;
static void up(F*q,int i){int v=q->hp[i];while(i){int p=(i-1)/2;if(q->T[q->hp[p]]<=q->T[v])break;q->hp[i]=q->hp[p];q->pos[q->hp[i]]=i;i=p;}q->hp[i]=v;q->pos[v]=i;}
static void dn(F*q,int i){int v=q->hp[i];for(;;){int c=2*i+1;if(c>=q->n)break;if(c+1<q->n&&q->T[q->hp[c+1]]<q->T[q->hp[c]])c++;if(q->T[q->hp[c]]>=q->T[v])break;q->hp[i]=q->hp[c];q->pos[q->hp[i]]=i;i=c;}q->hp[i]=v;q->pos[v]=i;}
static void relax(F*q,int j){int x=j%W,y=j/W;float a=1e9,b=1e9;int ia=-1,ib=-1;
 if(x>0&&q->st[j-1]==2&&q->T[j-1]<a){a=q->T[j-1];ia=j-1;}if(x<W-1&&q->st[j+1]==2&&q->T[j+1]<a){a=q->T[j+1];ia=j+1;}
 if(y>0&&q->st[j-W]==2&&q->T[j-W]<b){b=q->T[j-W];ib=j-W;}if(y<H-1&&q->st[j+W]==2&&q->T[j+W]<b){b=q->T[j+W];ib=j+W;}
 float t,da,db,dd,de,z=s[j],w=s[j+N];if(a+z<=b){t=a+z;da=1;db=0;dd=1;de=0;ib=-1;}else if(b+w<=a){t=b+w;da=0;db=1;dd=0;de=1;ia=-1;}
 else{float P=1/(z*z),Q=1/(w*w),d=b-a,S=P+Q,r=sqrtf(fmaxf(1e-12f,S-P*Q*d*d));t=a+(Q*d+r)/S;float X=(t-a)*P,Y=(t-b)*Q,Z=X+Y;da=X/Z;db=Y/Z;dd=X*(t-a)/z/Z;de=Y*(t-b)/w/Z;}
 if(t<q->T[j]){q->T[j]=t;q->da[j]=da;q->db[j]=db;q->ds[j]=dd;q->de[j]=de;q->ia[j]=ia;q->ib[j]=ib;if(!q->st[j]){q->st[j]=1;q->hp[q->n]=j;q->pos[j]=q->n++;}up(q,q->pos[j]);}}
static void solve(F*q,int X,int Y){memset(q->st,0,N);q->n=q->no=0;for(int i=0;i<N;i++){q->T[i]=1e9;q->ia[i]=q->ib[i]=-1;q->da[i]=q->db[i]=q->ds[i]=0;}
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x,on=X<0?(x==0||y==0||x==W-1||y==H-1):((x-X)*(x-X)+(y-Y)*(y-Y)<=5*(W/240)*(W/240));if(on){q->T[i]=0;q->st[i]=1;q->hp[q->n]=i;q->pos[i]=q->n++;up(q,q->n-1);}}
 while(q->n){int i=q->hp[0];q->n--;if(q->n){q->hp[0]=q->hp[q->n];q->pos[q->hp[0]]=0;dn(q,0);}q->st[i]=2;q->ord[q->no++]=i;int x=i%W,y=i/W;if(x>0&&q->st[i-1]!=2)relax(q,i-1);if(x<W-1&&q->st[i+1]!=2)relax(q,i+1);if(y>0&&q->st[i-W]!=2)relax(q,i-W);if(y<H-1&&q->st[i+W]!=2)relax(q,i+W);}}
/* 燃えやすさを、となりへにじませる(一升だけの細い道を作らせない) */static void boke(float*a){static float b[N2];for(int q=0;q<BL;q++)for(int c=0;c<2;c++){float*p=a+c*N,*o=b+c*N;for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;o[i]=(2*p[i]+p[x?i-1:i]+p[x<W-1?i+1:i])/4;}for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;p[i]=(2*o[i]+o[y?i-W:i]+o[y<H-1?i+W:i])/4;}}}
int main(int c,char**v){char p[512];float fx,fy;int it=atoi(v[3]);if(getenv("BL"))BL=atoi(getenv("BL"));if(getenv("AA"))A=atof(getenv("AA"));if(getenv("DL"))DL=atof(getenv("DL"));if(getenv("SM"))SMIN=atof(getenv("SM"));SMIN*=240.f/W;if(getenv("RR"))R=atof(getenv("RR"));if(getenv("SEED"))srand(atoi(getenv("SEED")));snprintf(p,512,"%s/kumi.txt",v[1]);FILE*h=fopen(p,"r");while(fscanf(h,"%31s %f %f %f",nm[K],&fx,&fy,&tau[K])==4){sx[K]=fx<0?-1:fx*W/100;sy[K]=fy*W/100;snprintf(p,512,"%s/%s.f32",v[1],nm[K]);FILE*e=fopen(p,"rb");if(!e||fread(M[K],4,N,e)!=N){puts(p);return 1;}fclose(e);snprintf(p,512,"%s/%s.w",v[1],nm[K]);e=fopen(p,"rb");if(!e||fread(WT[K],4,N,e)!=N)return 1;fclose(e);K++;}fclose(h);
 for(int i=0;i<N2;i++)u[i]=-.8f+.2f*(rand()/(float)RAND_MAX-.5f);if(c>4){FILE*e=fopen(v[4],"rb");if(fread(s,4,N2,e)!=N2)return 1;fclose(e);for(int i=0;i<N2;i++){float z=logf(s[i]/SMIN)/logf(R);z=fminf(.98f,fmaxf(.02f,z));u[i]=logf(z/(1-z));}}
 double bl=1e9;for(int t=1;t<=it;t++){float pr=(float)t/it,lr=.12f*(1-.85f*pr);for(int i=0;i<N2;i++)z0[i]=1/(1+expf(-u[i]));boke(z0);for(int i=0;i<N2;i++)s[i]=SMIN*powf(R,z0[i]);
  double L=0;int bad[KM];
#pragma omp parallel for schedule(dynamic) reduction(+:L)
  for(int k=0;k<K;k++){F*q=&f[k];solve(q,sx[k],sy[k]);memset(q->g,0,sizeof q->g);memset(q->gs,0,sizeof q->gs);bad[k]=0;float te=tau[k];
   for(int i=0;i<N;i++){float w=2*M[k][i]-1,T=q->T[i]/te,e;if(w>0){e=T-(1-DL);if(T>1)bad[k]++;}else{e=(1+DL)-T;if(T<1&&w<-.01)bad[k]++;}if(e<=0)continue;w=fabsf(w)*WT[k][i];
    /* 頭打ちの損: 少しのずれは二乗、大きいずれは log */ L+=w*logf(1+e*e/(A*A));float d=w*2*e/(A*A+e*e)/te;q->g[i]=(M[k][i]>.5f)?d:-d;}
   for(int o=q->no-1;o>=0;o--){int i=q->ord[o];float g=q->g[i];if(g==0)continue;q->gs[i]+=g*q->ds[i];q->gs[i+N]+=g*q->de[i];if(q->ia[i]>=0)q->g[q->ia[i]]+=g*q->da[i];if(q->ib[i]>=0)q->g[q->ib[i]]+=g*q->db[i];}}
  double lr2=lr;static float GG[N2];for(int i=0;i<N2;i++){float G=0;for(int k=0;k<K;k++)G+=f[k].gs[i];GG[i]=G*s[i]*logf(R);}boke(GG);for(int i=0;i<N2;i++){float z=1/(1+expf(-u[i])),G=GG[i]*z*(1-z);G+=2e-3f*u[i];m1[i]=.9f*m1[i]+.1f*G;m2[i]=.99f*m2[i]+.01f*G*G;u[i]-=lr2*(m1[i]/(1-powf(.9f,t)))/(sqrtf(m2[i]/(1-powf(.99f,t)))+1e-3f);if(u[i]>5)u[i]=5;if(u[i]<-5)u[i]=-5;}
  if(L<bl){bl=L;memcpy(best,s,sizeof s);}
  if(t%100==0||t==1){printf("%d L %.0f best %.0f まちがい",t,L,bl);for(int k=0;k<K;k++)printf(" %s %.2f%%",nm[k],100.*bad[k]/N);puts("");fflush(stdout);FILE*e=fopen(v[2],"wb");fwrite(best,4,N2,e);fclose(e);}
 }
 memcpy(s,best,sizeof s);for(int k=0;k<K;k++){solve(&f[k],sx[k],sy[k]);snprintf(p,512,"%s.%s.T",v[2],nm[k]);FILE*e=fopen(p,"wb");fwrite(f[k].T,4,N,e);fclose(e);}
}
