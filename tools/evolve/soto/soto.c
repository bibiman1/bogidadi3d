// 言葉も、手も、目も、見つけた物で変わっていくさがし方。1) いまの言葉に手をひとつで言える絵を全部作る(箱) 2) 手をふたつで言える絵を全部作り、箱のどの絵からもいちばん遠い一枚をえらぶ
// 3) その絵を言葉に足し、その作り方を手に足し、「もう見た変わり方」を目がちぢめる 4) 1 へもどる
// gcc -O3 -march=native -ffast-math -fopenmp -o soto soto.c -lm ; ./soto 44 1 0 1 .05 G.ppm > kekka.txt
// 出す行: いまの言葉の数、箱の数、見た二手の絵の数、箱からの遠さ、作り方 |きーだけの言葉にほどいた手の数
#define GAIN 1.
// ./soto 言葉の数 手もふえる(0|1) 言葉はふえない(0|1) 目も変わる(0|1) 地(.05) [絵.ppm]
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <immintrin.h>
#include <omp.h>
#define S 32
#define P (S*S*4)
typedef unsigned char B;
#define NG 9
#define NC 9
#define NU0 10
static const char UN[]="rmthszdpgc",BN[]="oxkl";
static float X[3][4]={{-1.823f,2.189f,-1.416f,332.946f},{-.334f,.171f,.817f,81.268f},{.93f,-.917f,1.276f,-77.125f}};
static inline B cl(float v){return v<0?0:v>255?255:(B)(v+.5f);}
static struct{short i[4];short w[4];}M[NG][S*S];
static int geo(int k,double x,double y,double*u,double*v){ // 0..1 の紙。戻り 0 は、紙の外
 double a,b;switch(k){case 0:*u=y;*v=1-x;return 1;case 1:*u=1-x;*v=y;return 1;case 2:*u=fmod(x*2,1);*v=fmod(y*2,1);return 1;case 3:*u=x*2-.5;*v=y*2-.5;break;
 case 4:*u=fmod(x+.5,1);*v=fmod(y+.5,1);return 1;case 5:*u=x/2+.25;*v=y/2+.25;return 1;case 6:a=x-.5;b=y-.5;*u=.5+a+b;*v=.5-a+b;break;
 case 7:a=x-.5;b=y-.5;*u=atan2(a,-b)/6.283185307179586+.5;*v=1-hypot(a,b)*2;break;
 case 8:*u=x+.25*sin(y*6.283185307179586);*u-=floor(*u);*v=y;return 1;}
 return *u>=0&&*u<1&&*v>=0&&*v<1;}
static void mkm(void){for(int k=0;k<NG;k++)for(int y=0;y<S;y++)for(int x=0;x<S;x++)for(int q=0;q<4;q++){double u,v;int in=geo(k,(x+.25+.5*(q&1))/S,(y+.25+.5*(q>>1))/S,&u,&v);int X_=(int)(u*S),Y_=(int)(v*S);if(X_>S-1)X_=S-1;if(Y_>S-1)Y_=S-1;M[k][y*S+x].i[q]=in?Y_*S+X_:S*S;}}
static void geom(int k,const B*a,B*o){for(int i=0;i<S*S;i++)for(int c=0;c<4;c++){int s=2;for(int q=0;q<4;q++){int j=M[k][i].i[q];if(j<S*S)s+=a[j*4+c];}o[i*4+c]=s>>2;}}
static void col(const B*a,B*o){for(int i=0;i<S*S;i++){const B*s=a+i*4;float al=s[3]/255.f;o[i*4+3]=s[3];for(int c=0;c<3;c++){float v=X[c][0]*s[0]+X[c][1]*s[1]+X[c][2]*s[2]+X[c][3]*al;o[i*4+c]=cl(v>s[3]?s[3]:v);}}}
static void bi(int k,const B*a,const B*b,B*o){
 if(k<2){for(int i=0;i<S*S*4;i+=4){int t=255-(k?b[i+3]:a[i+3]);for(int c=0;c<4;c++){int v=((k?a[i+c]:b[i+c])*t+127)/255+(k?0:a[i+c]);o[i+c]=v>255?255:v;}}return;}
 for(int y=0;y<S;y++)for(int x=0;x<S;x++){int i=(y*S+x)*4;if(k==3){memcpy(o+i,(x<S/2?a:b)+i,4);continue;}
  const B*s=((x>=S/2)^(y>=S/2)?b:a)+((y*2%S)*S+x*2%S)*4;for(int c=0;c<4;c++)o[i+c]=(s[c]+s[4+c]+s[S*4+c]+s[S*4+4+c]+2)>>2;}}
static B W[200][P];
// 動詞: 見つかった絵の作り方の、はじめの葉を穴にしたもの。二手まで。 st: 種類 (k, 穴の側, 相手の言葉か一手の絵)
typedef struct{int n;struct{int k,side;B c[P];}s[2];int cost;}V;static V vb[200];static int nv;
static void un(int k,const B*a,B*o){if(k<NG)geom(k,a,o);else if(k==NC)col(a,o);else{V*q=&vb[k-NU0];B t[2][P];memcpy(t[0],a,P);for(int i=0;i<q->n;i++){int K=q->s[i].k;if(K<100000)un(K,t[i&1],t[~i&1]);else if(q->s[i].side)bi(K-100000,q->s[i].c,t[i&1],t[~i&1]);else bi(K-100000,t[i&1],q->s[i].c,t[~i&1]);}memcpy(o,t[q->n&1],P);}}
#define NB 4
#define BK 100000
static const int G[3]={36,52,96};
#define D 104
// 目: 絵をひとつ見て、D この数にする。明るさと色、ますめの平均、ちかく・とおくとの違い(四つの向き、五つの遠さ)、まわした・折った・ずらした時の重なり、輪ごとの平均
static void feat(const B*a,float*f){float Y[S*S],U[S*S],Z[S*S];int n=0;for(int i=0;i<S*S;i++){int t=255-a[i*4+3];float r=a[i*4]+G[0]*t/255.f,g=a[i*4+1]+G[1]*t/255.f,b=a[i*4+2]+G[2]*t/255.f;Y[i]=(.35f*r+.5f*g+.15f*b)/255;U[i]=(r-b)/255*.6f;Z[i]=(r-g)/255*.6f;}
 float*C[3]={Y,U,Z};for(int c=0;c<3;c++){float*q=C[c],s=0,v=0;for(int i=0;i<S*S;i++)s+=q[i];s/=S*S;for(int i=0;i<S*S;i++)v+=(q[i]-s)*(q[i]-s);f[n++]=s;f[n++]=sqrtf(v/(S*S));}
 for(int c=0;c<3;c++)for(int y=0;y<S;y+=8)for(int x=0;x<S;x+=8){float s=0;for(int j=0;j<8;j++)for(int i=0;i<8;i++)s+=C[c][(y+j)*S+x+i];f[n++]=s/64*.25f;}
 static const int dx[4]={1,0,1,1},dy[4]={0,1,1,-1};for(int c=0;c<2;c++)for(int e=1;e<=(c?4:16);e*=2)for(int d=0;d<4;d++){int ox=dx[d]*e,oy=dy[d]*e;if(d>1&&e>1){ox=ox*3/4;oy=oy*3/4;}float s=0;for(int y=0;y<S;y++){int y2=(y+oy)&(S-1);float*p=C[c]+y*S,*q=C[c]+y2*S;for(int x=0;x<S-ox;x++)s+=fabsf(p[x]-q[x+ox]);for(int x=S-ox;x<S;x++)s+=fabsf(p[x]-q[x+ox-S]);}f[n++]=s/(S*S)*(e==1?1.f:e==2?1.2f:1.5f);}
 float s0=0,s1=0,s2=0,s3=0,s4=0;for(int y=0;y<S;y++)for(int x=0;x<S;x++){float v=Y[y*S+x];s0+=fabsf(v-Y[(S-1-x)*S+y]);s1+=fabsf(v-Y[y*S+S-1-x]);s2+=fabsf(v-Y[(S-1-y)*S+x]);s3+=fabsf(v-Y[(S-1-y)*S+S-1-x]);s4+=fabsf(v-Y[x*S+y]);}
 f[n++]=s0/(S*S);f[n++]=s1/(S*S);f[n++]=s2/(S*S);f[n++]=s3/(S*S);f[n++]=s4/(S*S);
 float rs[5]={0},rv[5]={0};static int rg[S*S],rc[5];if(!rc[0])
 #pragma omp critical
 if(!rc[0]){for(int i=S*S-1;i>=0;i--){double q=hypot(i%S-15.5,i/S-15.5)/4;rg[i]=q>4?4:(int)q;}for(int k=4;k>=0;k--){int z=0;for(int i=0;i<S*S;i++)z+=rg[i]==k;rc[k]=z;}}
 for(int i=0;i<S*S;i++)rs[rg[i]]+=Y[i];for(int k=0;k<5;k++)rs[k]/=rc[k];for(int i=0;i<S*S;i++)rv[rg[i]]+=fabsf(Y[i]-rs[rg[i]]);for(int k=0;k<5;k++){f[n++]=rs[k]*.5f;f[n++]=rv[k]/rc[k];}
 while(n<D)f[n++]=0;}
static float WH[D][D];static float LAM=.03f; // 見あきた向きを、ちぢめる
static void see(const float*f,float*o){for(int i=0;i<D;i++)o[i]=0;for(int j=0;j<D;j++){float v=f[j];for(int i=j;i<D;i++)o[i]+=WH[j][i]*v;}}
// Σ = L Lt、 W = L^-1
static void eye(float*F,int n,int grow){static double A[D][D],L[D][D],N[D][D];double mu[D]={0};memset(A,0,sizeof A);memset(L,0,sizeof L);memset(N,0,sizeof N);if(grow){for(int k=0;k<n;k++)for(int i=0;i<D;i++)mu[i]+=F[k*D+i]/n;for(int k=0;k<n;k++)for(int i=0;i<D;i++)for(int j=0;j<D;j++)A[i][j]+=(F[k*D+i]-mu[i])*(F[k*D+j]-mu[j])*(GAIN);}
 for(int i=0;i<D;i++)A[i][i]+=LAM*LAM;for(int i=0;i<D;i++)for(int j=0;j<=i;j++){double s=A[i][j];for(int k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i==j?sqrt(s):s/L[j][j];}
 for(int c=0;c<D;c++)for(int i=c;i<D;i++){double s=i==c;for(int k=c;k<i;k++)s-=L[i][k]*N[k][c];N[i][c]=s/L[i][i];}for(int i=0;i<D;i++)for(int j=0;j<D;j++)WH[j][i]=N[i][j];}
static inline float ds(const float*a,const float*b,float lim){float t=0;for(int h=0;h<D;h+=8){__m256 d=_mm256_sub_ps(_mm256_loadu_ps(a+h),_mm256_loadu_ps(b+h));d=_mm256_mul_ps(d,d);__m128 u=_mm_add_ps(_mm256_castps256_ps128(d),_mm256_extractf128_ps(d,1));u=_mm_hadd_ps(u,u);u=_mm_hadd_ps(u,u);t+=_mm_cvtss_f32(u);if(t>lim)return t;}return t;}
typedef struct{int k,a,b;}R; // k<NU: un(a) ; else bi(k-NU,a,b); k=-1 word
static B*I;static float*F;static R*r;static int m,cap;
static void add(int k,int a,int b){if(m==cap){cap*=2;I=realloc(I,(size_t)cap*P);F=realloc(F,(size_t)cap*D*4);r=realloc(r,cap*sizeof(R));}r[m]=(R){k,a,b};B*o=I+(size_t)m*P;if(k<BK)un(k,I+(size_t)a*P,o);else bi(k-BK,I+(size_t)a*P,I+(size_t)b*P,o);feat(o,F+(size_t)m*D);m++;}
// ---- 作り方から、点ひとつずつを、まちがいなく出す(絵を絵から作らず、いつも、きーまで問いもどす)
typedef struct Nd{int t,k;struct Nd*a,*b;}Nd; // t: 0 言葉 k / 1 穴 / 2 ひとり手 k / 3 ふたり手 k
typedef struct Ar{Nd*n;struct Ar*e;}Ar;static Nd*Wr[200],*Vr[200];static long pt;
static int key(double x,double y,float*o){x*=16;y*=16;
 #define EL(x0,y0,x1,y1) (((x-(x0+x1)/2)/((x1-x0)/2))*((x-(x0+x1)/2)/((x1-x0)/2))+((y-(y0+y1)/2)/((y1-y0)/2))*((y-(y0+y1)/2)/((y1-y0)/2))<=1)
 if(!EL(.9,2.6,15.1,13.6))return 0;if(EL(6.2,8.,9.8,10.7)){o[0]=236;o[1]=120;o[2]=36;}else if(EL(4.4,6.1,6.,7.8)||EL(10.,6.1,11.6,7.8)){o[0]=24;o[1]=20;o[2]=22;}else{o[0]=246;o[1]=228;o[2]=186;}return 1;}
static int ev(Nd*n,Ar*e,double x,double y,float*o){
 #pragma omp atomic
 pt++;
 switch(n->t){case 0:return n->k?ev(Wr[n->k],0,x,y,o):key(x,y,o);case 1:return ev(e->n,e->e,x,y,o);
 case 2:if(n->k<NG){double u,v;if(!geo(n->k,x,y,&u,&v))return 0;return ev(n->a,e,u,v,o);}if(n->k==NC){if(!ev(n->a,e,x,y,o))return 0;float q[3];for(int c=0;c<3;c++){float v=X[c][0]*o[0]+X[c][1]*o[1]+X[c][2]*o[2]+X[c][3];q[c]=v<0?0:v>255?255:v;}memcpy(o,q,12);return 1;}{Ar z={n->a,e};return ev(Vr[n->k-NU0],&z,x,y,o);}
 default:switch(n->k){case 0:return ev(n->a,e,x,y,o)||ev(n->b,e,x,y,o);case 1:{float q[3];return ev(n->b,e,x,y,q)?0:ev(n->a,e,x,y,o);}case 2:return ev((x>=.5)^(y>=.5)?n->b:n->a,e,fmod(x*2,1),fmod(y*2,1),o);default:return ev(x<.5?n->a:n->b,e,x,y,o);}}}
static void kaku(Nd*n,int R,B*o){
 #pragma omp parallel for schedule(dynamic,1)
 for(int y=0;y<R;y++)for(int x=0;x<R;x++){float s[4]={0},p[3];for(int q=0;q<16;q++)if(ev(n,0,(x+(q%4+.5)/4)/R,(y+(q/4+.5)/4)/R,p)){s[3]+=255;for(int c=0;c<3;c++)s[c]+=p[c];}for(int c=0;c<4;c++)o[(y*R+x)*4+c]=(B)(s[c]/16+.5f);}}
static Nd*nd(int i,int*h){R q=r[i];Nd*n=calloc(1,sizeof(Nd));if(q.k<0){if(h&&*h){*h=0;n->t=1;}else{n->t=0;n->k=q.a;}return n;}if(q.k<BK){n->t=2;n->k=q.k;n->a=nd(q.a,h);return n;}n->t=3;n->k=q.k-BK;if(h&&r[q.a].k<0&&r[q.b].k>=0){n->b=nd(q.b,h);n->a=nd(q.a,h);}else{n->a=nd(q.a,h);n->b=nd(q.b,h);}return n;}
// 手の数: きーだけの言葉に、ぜんぶほどいた時の、手の数。u = 穴のほかの手の数、 h = 穴の数
static double Wc[200],Vc[200],Vh[200];static double kz(Nd*n,double*h){double p=0,q=0,a,b=0;switch(n->t){case 0:*h=0;return Wc[n->k];case 1:*h=1;return 0;case 2:a=kz(n->a,&p);if(n->k<NU0){*h=p;return a+1;}*h=p*Vh[n->k-NU0];return Vc[n->k-NU0]+Vh[n->k-NU0]*a;default:a=kz(n->a,&p);b=kz(n->b,&q);*h=p+q;return a+b+1;}}
static void pr(int i){R q=r[i];if(q.k<0)printf("w%d",q.a);else if(q.k<BK){if(q.k<NU0)printf("(%c ",UN[q.k]);else printf("(v%d ",q.k-NU0);pr(q.a);printf(")");}else{printf("(%c ",BN[q.k-BK]);pr(q.a);printf(" ");pr(q.b);printf(")");}}
static void verb(int i){V*q=&vb[nv];q->n=0;q->cost=0;int st[3],n=0;while(r[i].k>=0){st[n++]=i;int a=r[i].a,b=r[i].b;i=(r[i].k>=BK&&r[a].k<0&&r[b].k>=0)?b:a;}
 while(n--){R z=r[st[n]];int j=q->n++;q->s[j].k=z.k;q->cost+=z.k<BK&&z.k>=NU0?vb[z.k-NU0].cost:1;if(z.k>=BK){int side=r[z.a].k<0&&r[z.b].k>=0;q->s[j].side=side;memcpy(q->s[j].c,I+(size_t)(side?z.a:z.b)*P,P);}}nv++;}
int main(int c,char**v){int T=atoi(v[1]),uv=atoi(v[2]),fix=atoi(v[3]);mkm();cap=1<<17;I=malloc((size_t)cap*P);F=malloc((size_t)cap*D*4);r=malloc(cap*sizeof(R));int n=1,n0=1;{Nd k0={0,0};kaku(&k0,S,W[0]);}static float FX[200*D];int nf=0,grow=atoi(v[4]);if(c>5)LAM=atof(v[5]);
 for(int i=0;i<n;i++)feat(W[i],FX+i*D);
 for(int t=0;t<T;t++){int nw=fix?n0:n,NU=NU0+nv;m=0;eye(FX,n,grow);for(int i=0;i<nw;i++){memcpy(I+(size_t)m*P,W[i],P);feat(W[i],F+(size_t)m*D);r[m++]=(R){-1,i,0};}
  for(int i=0;i<nw;i++){for(int k=0;k<NU;k++)add(k,i,0);for(int j=0;j<nw;j++)if(i!=j)for(int k=0;k<NB;k++)add(BK+k,i,j);}
  int hi=m,nb=hi+(fix?n:0);float*bx=malloc((size_t)nb*D*4);for(int i=0;i<nb;i++)see(i<hi?F+(size_t)i*D:FX+(i-hi)*D,bx+(size_t)i*D);
  float best=-1;R br={0};long cn=0;
  #pragma omp parallel reduction(+:cn)
  {B o[P];float e0[D],e[D];int hint[8]={0};
  #define TRY(K,A_,B_) {cn++;feat(o,e0);see(e0,e);float d=1e30;int ok=1;for(int h=0;h<8&&ok;h++){float z=ds(e,bx+(size_t)hint[h]*D,best);if(z<best)ok=0;}for(int z=0;z<nb&&ok;z++){float q=ds(e,bx+(size_t)z*D,d);if(q<d){d=q;if(d<best){ok=0;hint[(cn)&7]=z;}}}if(ok){ \
   _Pragma("omp critical") if(d>best||(d==best&&(A_<br.a||(A_==br.a&&(K<br.k||(K==br.k&&B_<br.b)))))){best=d;br=(R){K,A_,B_};}}}
  #pragma omp for schedule(dynamic,16)
  for(int i=0;i<hi;i++){if(i>=nw)for(int k=0;k<NU;k++){un(k,I+(size_t)i*P,o);TRY(k,i,0)}
   for(int j=i<nw?nw:0;j<(i<nw?hi:nw);j++)for(int k=0;k<NB;k++){bi(k,I+(size_t)i*P,I+(size_t)j*P,o);TRY(BK+k,i,j)}}}
  add(br.k,br.a,br.b);{int h=1;double z;Wr[n]=nd(m-1,0);Vr[nv]=nd(m-1,&h);Wc[n]=kz(Wr[n],&z);Vc[nv]=kz(Vr[nv],&Vh[nv]);}if(uv)verb(m-1);printf("%d %d %ld %.2f ",n,hi,cn,sqrt(best));pr(m-1);printf(" |%.0f\n",Wc[n]);fflush(stdout);
  kaku(Wr[n],S,W[n]);feat(W[n],FX+n*D);n++;free(bx);}
 if(c>6){int Z=192,C=10,H=(n+C-1)/C;B*o=malloc(Z*Z*4),*g=calloc(1,(size_t)Z*C*Z*H*3);for(int i=0;i<n;i++){Nd w={0,i};pt=0;kaku(&w,Z,o);fprintf(stderr,"%d 点あたり %.1f\n",i,pt/(Z*Z*16.));for(int y=2;y<Z-2;y++)for(int x=2;x<Z-2;x++)for(int k=0;k<3;k++)g[(((size_t)(i/C*Z+y))*Z*C+i%C*Z+x)*3+k]=o[(y*Z+x)*4+k]+G[k]*(255-o[(y*Z+x)*4+3])/255;}FILE*f=fopen(v[6],"wb");fprintf(f,"P6 %d %d 255\n",Z*C,Z*H);fwrite(g,1,(size_t)Z*C*Z*H*3,f);fclose(f);}
}
