// 絵の束を渡すと、どの絵にも巻ける、一本の玉のひも(色の列)と、絵ごとの巻き方を返す。gcc -O3 -march=native toku.c -o toku -lm; ./toku 値段.txt 回数 種 出す所.txt
// 値段.txt: 絵の数 K、玉の数 L、色ごとの数 3 つ、そのあと K×26×26×4 の「その升をその色(0 はなし)にした時のまずさ」
// ひもは升から升へ、となりにだけ進み、二度おなじ所を通らない。巻き方を少し変えると、そこから先の玉が全部ずれる。それでも合う巻き方を、温度を下げながらさがす
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 26
#define S 28
#define A (S*S)
#define LX 700
static int K,L,CN[3];static float C[16][A][4];static int own[16][A];static short P[16][LX];static unsigned char s[LX],bs[LX];static short bP[16][LX];
static unsigned long long sd;static inline unsigned R(){sd^=sd<<13;sd^=sd>>7;sd^=sd<<17;return sd>>32;}static inline double U(){return R()/4294967296.0;}static inline int RI(int n){return ((unsigned long long)R()*n)>>32;}
static const int DD[4]={1,S,-1,-S};
static float cost(int k){float e=0;for(int i=0;i<L;i++)e+=C[k][P[k][i]][s[i]];return e;}
static short Q[LX];
// 新しい巻き方 Q の、変わった所 [a,b) だけくらべる
static inline int uke(int k,int a,int b,double T){float d=0;short*p=P[k];for(int i=a;i<b;i++)d+=C[k][Q[i]][s[i]]-C[k][p[i]][s[i]];if(d>0&&U()>=exp(-d/T))return 0;
 for(int i=a;i<b;i++)own[k][p[i]]=0;memcpy(p+a,Q+a,2*(b-a));for(int i=a;i<b;i++)own[k][p[i]]=i+1;return 1;}
static int tonari(int a,int b){int d=a-b;return d==1||d==-1||d==S||d==-S;}
#define BAN(q) (o[q]>L?-1:o[q]-1)
static void te(int k,double T){short*p=P[k];int*o=own[k];double r=U();
 if(r<.12){int i=1+RI(L-2),q=p[i-1]+p[i+1]-p[i];if(q==p[i]||o[q])return;if(p[i-1]-p[i]==p[i]-p[i+1])return;Q[i]=q;uke(k,i,i+1,T);}
 else if(r<.62){int i=RI(L-3);if(!tonari(p[i],p[i+3]))return;int a=p[i+1],b=p[i+2],x,y,u,v,d=a-p[i]; // こぶ(二つの玉)をのけて、よそのひもの横にふくらませる
  if(U()<.7){x=a+d;y=b+d;u=a;v=b;}else{x=RI(A);y=x+DD[RI(4)];if(y<0||y>=A)return;int g=(abs(y-x)==1?S:1)*(R()&1?1:-1);u=x+g;v=y+g;if(u<0||v<0||u>=A||v>=A)return;}
  if(x<0||y<0||x>=A||y>=A)return;int j=BAN(x),m=BAN(y);if(j<0||m<0||abs(j-m)!=1)return;int lo=j<m?j:m;if(lo>=i&&lo<i+3)return;if((o[u]&&u!=a&&u!=b)||(o[v]&&v!=a&&v!=b))return;if(j>m){int t=u;u=v;v=t;}
  if(lo>i){int c=i+1;for(int t=i+3;t<=lo;t++)Q[c++]=p[t];Q[c++]=u;Q[c++]=v;uke(k,i+1,lo+1,T);}
  else{int c=lo+1;Q[c++]=u;Q[c++]=v;for(int t=lo+1;t<=i;t++)Q[c++]=p[t];uke(k,lo+1,i+3,T);}}
 else if(r<.9){int i=RI(L-1),e=p[i+1]-p[i],d=(abs(e)==1?S:1)*(R()&1?1:-1);int j=BAN(p[i]+d),m=BAN(p[i+1]+d);if(j<0||m<0)return;
  if(m==j+1){int a=i<j?i:j,b=i<j?j:i;for(int t=a+1;t<=b;t++)Q[t]=p[a+1+b-t];uke(k,a+1,b+1,T);}
  else if(j==m+1){ // 輪が切れて離れる。輪のほかの所でつなぎなおす
   int a=i<m?i:m,b=i<m?m:i; if(b-a<3)return; // 輪: a+1..b
   int n=b-a;for(int z=0;z<12;z++){int t=RI(n),u=a+1+t,w=a+1+(t+1)%n;int f=p[w]-p[u];if(!tonari(p[w],p[u]))continue;int g=(abs(f)==1?S:1)*(R()&1?1:-1);int x=BAN(p[u]+g),y=BAN(p[w]+g);if(x<0||y<0||abs(x-y)!=1)continue;if((x>a&&x<=b)||(y>a&&y<=b))continue;
     int lo=x<y?x:y; if(lo==a)continue; // 輪を lo と lo+1 の間に入れる。はじめは p[lo] のとなりから
     int st=(x<y)?t:(t+1)%n,dr=(x<y)?-1:1;
     if(lo>b){int c=a+1;for(int q=b+1;q<=lo;q++)Q[c++]=p[q];for(int q=0;q<n;q++)Q[c++]=p[a+1+((st+dr*q)%n+n)%n];uke(k,a+1,lo+1,T);}
     else{int c=lo+1;for(int q=0;q<n;q++)Q[c++]=p[a+1+((st+dr*q)%n+n)%n];for(int q=lo+1;q<=a;q++)Q[c++]=p[q];uke(k,lo+1,b+1,T);}
     return;}}}
 else if(r<.96){int q=R()&1; // はしの向きを変える
  int e=q?p[L-1]:p[0],x=e+DD[RI(4)],j=BAN(x);if(o[x]>L)return;if(!o[x]){ // はしを一つのばし、反対を一つちぢめる(全部がずれる)
    if(C[k][x][1]>1e6)return;if(q){for(int t=0;t<L-1;t++)Q[t]=p[t+1];Q[L-1]=x;}else{for(int t=1;t<L;t++)Q[t]=p[t-1];Q[0]=x;}uke(k,0,L,T);return;}
  if(q){if(j>=L-2)return;for(int t=j+1;t<L;t++)Q[t]=p[L+j-t];uke(k,j+1,L,T);}else{if(j<=1)return;for(int t=0;t<j;t++)Q[t]=p[j-1-t];uke(k,0,j,T);}}
 else{int q=R()&1,i=q?L-1:0,b=q?p[L-2]:p[1],x=b+DD[RI(4)];if(o[x])return;Q[i]=x;uke(k,i,i+1,T);}
}
static void iro(double T){double r=U();unsigned char t[LX];if(r<.6){int i=RI(L),j=RI(L);if(U()<.5){j=i+1+RI(6);if(j>=L)return;}if(s[i]==s[j])return;float d=0;for(int k=0;k<K;k++)d+=C[k][P[k][i]][s[j]]-C[k][P[k][i]][s[i]]+C[k][P[k][j]][s[i]]-C[k][P[k][j]][s[j]];if(d<=0||U()<exp(-d/T)){int c=s[i];s[i]=s[j];s[j]=c;}}
 else{int i=RI(L),j=RI(L);if(U()<.7)j=i-20+RI(41);if(j<0||j>=L||i==j)return;int a=i<j?i:j,b=i<j?j:i;if(i<j){memcpy(t+a,s+a+1,b-a);t[b]=s[a];}else{memcpy(t+a+1,s+a,b-a);t[a]=s[b];}float d=0;for(int k=0;k<K;k++)for(int q=a;q<=b;q++)d+=C[k][P[k][q]][t[q]]-C[k][P[k][q]][s[q]];if(d<=0||U()<exp(-d/T))memcpy(s+a,t+a,b-a+1);}}
int main(int c,char**v){FILE*f=fopen(v[1],"r");if(fscanf(f,"%d %d %d %d %d",&K,&L,CN,CN+1,CN+2)!=5)return 1;for(int k=0;k<K;k++){for(int i=0;i<A;i++)for(int j=0;j<4;j++)C[k][i][j]=1e9;for(int y=0;y<N;y++)for(int x=0;x<N;x++){float*q=C[k][(y+1)*S+x+1];if(fscanf(f,"%f %f %f %f",q,q+1,q+2,q+3)!=4)return 1;q[1]-=q[0];q[2]-=q[0];q[3]-=q[0];}}fclose(f);
 double IT=atof(v[2]);sd=atoll(v[3])*2654435761ULL+88172645463325252ULL;for(int i=0;i<20;i++)R();double T0=getenv("T0")?atof(getenv("T0")):.6,T1=getenv("T1")?atof(getenv("T1")):.05;
 for(int k=0;k<K;k++){memset(own[k],0,sizeof own[k]);for(int y=0;y<S;y++)for(int x=0;x<S;x++)if(!x||!y||x==S-1||y==S-1)own[k][y*S+x]=30000;int n=0,h=L/20+1;for(int y=0;n<L;y++)for(int i=0;i<20&&n<L;i++){int x=y&1?19-i:i;P[k][n]=(y+1+(N-h)/2)*S+x+4;own[k][P[k][n]]=n+1;n++;}}
 // 番兵の升 30000 は、となりの番号の計算から外す
 int n=0;for(int j=0;j<3;j++)for(int i=0;i<CN[j];i++)s[n++]=j+1;for(int i=L-1;i>0;i--){int j=RI(i+1);int t=s[i];s[i]=s[j];s[j]=t;}
 if(c>5){f=fopen(v[5],"r");for(int i=0;i<L;i++){int q;if(fscanf(f,"%d",&q)!=1)return 1;s[i]=q;}for(int k=0;k<K;k++){for(int i=0;i<L;i++)own[k][P[k][i]]=0;for(int i=0;i<L;i++){int q;if(fscanf(f,"%d",&q)!=1)return 1;P[k][i]=q;own[k][q]=i+1;}}fclose(f);}
 double be=1e18;long M=(long)IT;for(long it=0;it<M;it++){double T;static double TT;if(it%1024==0)TT=T0*pow(T1/T0,(double)it/M);T=TT;if(R()%8==0)iro(T);else te(RI(K),T);
  if(it%(M/20)==0||it==M-1){double e=0;fprintf(stderr,"%3ld%% T%.3f ",it*100/M,T);for(int k=0;k<K;k++){double q=cost(k);for(int i=0;i<A;i++)if(C[k][i][0]<1e8)q+=C[k][i][0];e+=q;fprintf(stderr,"%.1f ",q);}fprintf(stderr,"= %.1f\n",e);}
  if((it%20000==0&&it>M*.8)||it==M-1){double e=0;for(int k=0;k<K;k++)e+=cost(k);if(e<be){be=e;memcpy(bs,s,L);memcpy(bP,P,sizeof P);}}}
 f=fopen(v[4],"w");for(int i=0;i<L;i++)fprintf(f,"%d ",bs[i]);fprintf(f,"\n");for(int k=0;k<K;k++){for(int i=0;i<L;i++)fprintf(f,"%d ",bP[k][i]);fprintf(f,"\n");}fclose(f);return 0;}
