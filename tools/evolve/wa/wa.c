// 部屋を渡すと、「あとのことが、前のことを決める」部屋で、つじつまの合う成り行きを、ひとつ残らず返す。
// 決まり: 一歩に一ます。板(1=\ 2=/)では曲がる。板のない所で二人以上が出会うと、みんな自分の右へ曲がる。
// 右のはしから出ると、T 歩前の、左のはしの同じ段から入ってくる。左のはしが人を出すのは、時刻 0〜M-1 だけ。ほかのはしから出たら、いなくなる。
// gcc -O3 -march=native wa.c -lm -o /tmp/wa ; /tmp/wa sagasu 横 縦 T M 種 秒 [g=どこからも来ない子]; /tmp/wa zenbu 横 縦 T M ; /tmp/wa miru 横 縦 T M 列 時刻 部屋
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <math.h>
#include <time.h>
typedef uint64_t U; typedef uint32_t u32; typedef uint8_t u8;
int W,H,T,M,EN; U ALL,COL; // ます (x,y) = ビット y*8+x。向き 0=右 1=下 2=左 3=上
static double BU=.2; static int NB; static double LW=.8; typedef struct { U a,b; int e,s; } R; typedef struct { U d[4]; } S;
static uint64_t rs; static inline u32 rn(void){ rs^=rs<<13; rs^=rs>>7; rs^=rs<<17; return rs>>16; } static double uf(void){ return rn()/4294967296.0; }
static inline U step(const R*r,S*s){ U a=r->a,b=r->b,f=~(a|b),*d=s->d,m=((d[0]&d[1])|(d[2]&d[3])|((d[0]|d[1])&(d[2]|d[3])))&f,k=f&~m,o[4];
  o[0]=(d[0]&k)|(d[3]&m)|(d[1]&a)|(d[3]&b); o[1]=(d[1]&k)|(d[0]&m)|(d[0]&a)|(d[2]&b); o[2]=(d[2]&k)|(d[1]&m)|(d[3]&a)|(d[1]&b); o[3]=(d[3]&k)|(d[2]&m)|(d[2]&a)|(d[0]&b);
  U x=o[0]>>(W-1)&COL; d[0]=(o[0]&~(COL<<(W-1)))<<1; d[1]=(o[1]<<8)&ALL; d[2]=(o[2]&~COL)>>1; d[3]=o[3]>>8; return x; } // 返り値: 右へ出た段
typedef U A_t[64];
static long cnt,lim; static A_t A,sol[8]; static const R*G; static uint64_t nodes; static int CL,OG; // CL: 市松のどちらの組か(二つの組は、けっして出会わない)
static void go(S s,int t){ if(cnt>=lim) return; if(t==M+T){ if(cnt<8) memcpy(sol[cnt],A,sizeof(U)*M); cnt++; return; } int w=t+1-T,ck=w>=0&&w<M; if(OG&&t==G->s) s.d[3]|=1ull<<((H-1)*8+G->e);
  if(t>=M){ nodes++; U x=step(G,&s); if(!ck||x==A[w]) go(s,t+1); return; } U z=0,V=0; for(int y=0;y<H;y++) if(((y+t)&1)==CL) V|=1ull<<(y*8); do { S q=s; q.d[0]|=z; A[t]=z; nodes++; U x=step(G,&q); if(!ck||x==A[w]) go(q,t+1); z=(z-V)&V; } while(z&&cnt<lim); }
long kumi(const R*r,long l,int og){ S s={{0,0,0,0}}; G=r; cnt=0; lim=l; OG=og; CL=((r->e+H-1+r->s)&1)^!og; go(s,0); return cnt; }
// はじめの子とおなじ組の成り行きの数。もう一方の組(はじめの子がいない)にも、からっぽ以外があれば、かける。横と T の偶奇がおなじ時だけ
long kazoeru(const R*r,long l){ long b=kumi(r,l,0); long a=kumi(r,l,1); return a*b; }
int kurikaesu(const R*r,A_t a,int n){ // 流す → 出た時刻を、入る時刻にする → また流す。動かなくなったら、それは成り行きのひとつ
  while(n--){ S s={{0,0,0,0}}; A_t b; int same=1; memset(b,0,sizeof(U)*M); for(int t=0;t<M+T;t++){ if(t==r->s) s.d[3]|=1ull<<((H-1)*8+r->e); if(t<M) s.d[0]|=a[t]; U x=step(r,&s); int w=t+1-T; if(w>=0&&w<M){ b[w]=x; } } for(int t=0;t<M;t++) if(a[t]!=b[t]) same=0; if(same) return 1; memcpy(a,b,sizeof(U)*M); } return 0; }
typedef struct { int loops,n,mx,bump,self,ghost,glen,own,bad,end,early,first; } I;
static const int DX[4]={1,0,-1,0},DY[4]={0,1,0,-1};
I ou(const R*r,const U*a,int pr){ I i={0}; static U hit[256]; U bd=r->a|r->b; int E=M+T+60,Z=E; i.first=-1;
  S s={{0,0,0,0}}; for(int t=0;t<E;t++){ if(t==r->s) s.d[3]|=1ull<<((H-1)*8+r->e); if(t<M) s.d[0]|=a[t],i.n+=__builtin_popcountll(a[t]); U*d=s.d,al=d[0]|d[1]|d[2]|d[3],m=(d[0]&d[1])|(d[2]&d[3])|((d[0]|d[1])&(d[2]|d[3])),tr=(d[0]&d[1]&(d[2]|d[3]))|(d[2]&d[3]&(d[0]|d[1])); hit[t]=m; if(al){ if(i.first<0) i.first=t; int n=0; for(int k=0;k<4;k++) n+=__builtin_popcountll(d[k]); if(n>i.mx) i.mx=n; i.end=t; if(m){ i.bump+=__builtin_popcountll(m&~bd); i.bad+=__builtin_popcountll(m&bd)+__builtin_popcountll(tr); } } else if(t>=M&&t>r->s){ Z=t; break; } step(r,&s); }
  U used[64]={0}; for(int g=-1;g<M*8;g++){ int x,y,d,t; if(g<0){x=r->e;y=H-1;d=3;t=r->s;} else { int q=g>>3; U b=1ull<<((g&7)*8); if((g&7)>=H||!(a[q]&b)||(used[q]&b)) continue; used[q]|=b; i.ghost++; x=0;y=g&7;d=0;t=q; } int len=0,lp=0; if(pr) printf("%s[",g<0?"":",");
    for(;;){ if(t>=Z) { i.bad+=100; break; } if(pr) printf("%s[%d,%d,%d,%d",len?",":"",t,x,y,d); int c=hit[t]>>(y*8+x)&1,m=(r->a>>(y*8+x)&1)?1:(r->b>>(y*8+x)&1)?2:0; if(m==1) d^=1; else if(m==2) d=3-d; else if(c) d=(d+1)&3; if(g<0&&c&&!m) i.self++; if(pr) printf(",%d,%d]",d,c&&!m); len++; int nx=x+DX[d],ny=y+DY[d]; t++;
      if(nx==W){ int w=t-T; if(w>=0&&w<M){ lp++; U b=1ull<<(ny*8); if(used[w]&b){ if(g<0||w!=(g>>3)||ny!=(g&7)) i.bad+=1000; break; } used[w]|=b; x=0;y=ny;d=0;t=w; continue; } else i.early++; }
      if(nx<0||ny<0||nx>=W||ny>=H) break; x=nx;y=ny; } if(pr) printf("]"); if(g<0){ i.loops=lp; i.own=len; } else i.glen+=len; }
  return i; }
void kaku(const R*r,const U*a,long c){ printf("{\"w\":%d,\"h\":%d,\"T\":%d,\"M\":%d,\"e\":%d,\"s\":%d,\"heya\":\"",W,H,T,M,r->e,r->s); for(int y=0;y<H;y++)for(int x=0;x<W;x++) putchar('0'+(int)(r->a>>(y*8+x)&1)+2*(int)(r->b>>(y*8+x)&1)); I q=ou(r,a,0); printf("\",\"kazu\":%ld,\"loops\":%d,\"n\":%d,\"mx\":%d,\"bump\":%d,\"ghost\":%d,\"glen\":%d,\"own\":%d,\"bad\":%d,\"early\":%d,\"first\":%d,\"end\":%d}\n",c,q.loops,q.n,q.mx,q.bump,q.ghost,q.glen,q.own,q.bad,q.early,q.first,q.end); fflush(stdout); }
void sag(int seed,double sec,int gh){ rs=88172645463325252ull^((uint64_t)seed*0x9E3779B97F4A7C15ull); for(int i=0;i<20;i++) rn(); clock_t c0=clock(); double best=-9; uint64_t tot=0,ch=0,h[3]={0};
#define SEC ((clock()-c0)/(double)CLOCKS_PER_SEC)
  while(SEC<sec){ R r={0}; r.e=rn()%W; r.s=rn()%M; int den=4+rn()%8; for(int y=0;y<H;y++)for(int x=0;x<W;x++){ int v=rn()%den; if(v==0) r.a|=1ull<<(y*8+x); else if(v==1) r.b|=1ull<<(y*8+x); } A_t ca; memset(ca,0,sizeof ca);
    double cur=-99; int NS=60000; for(int st=0;st<NS;st++){ if(!(st&1023)&&SEC>=sec) break; double te=1.5*(1-st/(double)NS)+.08; R q=r; int k=1+rn()%2; while(k--){ int z=rn()%12; if(z==0) q.s=rn()%M; else if(z==1) q.e=rn()%W; else { U b=1ull<<((rn()%H)*8+rn()%W); int v=rn()%3; q.a&=~b;q.b&=~b; if(v==1)q.a|=b; if(v==2)q.b|=b; } }
      tot++; A_t a; if(rn()%2) memcpy(a,ca,sizeof a); else { memset(a,0,sizeof a); if(gh||rn()%2) for(int j=1+rn()%3;j--;) a[rn()%M]|=1ull<<(8*(rn()%H)); } double sc=-3; I i; if(kurikaesu(&q,a,60)){ i=ou(&q,a,0); sc=(gh?(i.ghost?5:0)+i.ghost+i.loops*LW:i.loops*2-i.ghost*2)+i.mx*.5-i.bad*1.5-i.early*1.5+(i.self<12?i.self:12)*BU-.25*__builtin_popcountll(q.a|q.b); } else i.bad=9;
      if(sc>=cur||uf()<exp((sc-cur)/te)){ cur=sc; r=q; memcpy(ca,a,sizeof ca); if((sc>best||(getenv("MIN")&&!(rn()%300)&&i.bump>=1))&&(gh||i.self>=NB)&&!i.bad&&!i.early&&(gh?i.ghost>0:!i.ghost)){ ch++; long c=kazoeru(&q,2); h[c>2?2:c]++; if(c==1){ if(sc>best) best=sc; kaku(&q,a,1); } } } } }
  fprintf(stderr,"見た %llu 全部の成り行きを調べた %llu うち ひとつ %llu ふたつ以上 %llu\n",(unsigned long long)tot,(unsigned long long)ch,(unsigned long long)h[1],(unsigned long long)h[2]); }
void zen(void){ int N=W*H; uint64_t K=1; for(int i=0;i<N;i++) K*=3; uint64_t hist[10]={0},sum=0; R r={0}; r.e=W/2; r.s=EN; int dg[36]={0}; for(uint64_t k=0;k<K;k++){ long c=kazoeru(&r,1l<<40); hist[c>9?9:c]++; sum+=c; int i=0; while(i<N){ U b=1ull<<((i/W)*8+i%W); r.a&=~b;r.b&=~b; if(dg[i]==2){ dg[i++]=0; continue; } dg[i]++; if(dg[i]==1)r.a|=b; else r.b|=b; break; } }
  printf("%dx%d T=%d M=%d 部屋 %llu 成り行きの合計 %llu\n",W,H,T,M,(unsigned long long)K,(unsigned long long)sum); for(int i=0;i<10;i++) printf("  成り行き %d%s: %llu\n",i,i==9?"以上":"",(unsigned long long)hist[i]); }
void tama(int seed,double sec){ rs=88172645463325252ull^((uint64_t)seed*0x9E3779B97F4A7C15ull); for(int i=0;i<20;i++) rn(); clock_t c0=clock(); uint64_t tot=0,h[3]={0},hs[8]={0},wa=0,nashi=0; double best=-9; // でたらめな部屋を、ひとつずつ全部の成り行きまで調べる
  while(SEC<sec){ R r={0}; r.e=rn()%W; r.s=rn()%M; int den=3+rn()%6; for(int y=0;y<H;y++)for(int x=0;x<W;x++){ int v=rn()%den; if(v==0) r.a|=1ull<<(y*8+x); else if(v==1) r.b|=1ull<<(y*8+x); } long c=kazoeru(&r,2); tot++; h[c>2?2:c]++; if(c==1){ I i=ou(&r,sol[0],0); hs[i.self>7?7:i.self]++; if(i.bump){ if(i.ghost) wa++; else nashi++; } double v=i.self+i.loops+i.ghost*.5-i.bad*2-i.early; if(i.bump&&!i.bad&&!i.early&&v>best){ best=v; kaku(&r,sol[0],1); } } }
  printf("部屋 %llu 成り行き 0:%llu 1:%llu 2以上:%llu / ひとつの中で、じぶん(か、だれか)にぶつかる回数 ",(unsigned long long)tot,(unsigned long long)h[0],(unsigned long long)h[1],(unsigned long long)h[2]); for(int i=0;i<8;i++) printf("%d:%llu ",i,(unsigned long long)hs[i]); printf("/ ぶつかりがあり、入口のない子がいる %llu いない %llu\n",(unsigned long long)wa,(unsigned long long)nashi); }
void futari(int seed,double sec){ rs=88172645463325252ull^((uint64_t)seed*0x9E3779B97F4A7C15ull); for(int i=0;i<20;i++) rn(); clock_t c0=clock(); // 成り行きがちょうど二つで、片方では、自分にぶつかる部屋
  while(SEC<sec){ R r={0}; r.e=rn()%W; r.s=rn()%M; int den=4+rn()%7; for(int y=0;y<H;y++)for(int x=0;x<W;x++){ int v=rn()%den; if(v==0) r.a|=1ull<<(y*8+x); else if(v==1) r.b|=1ull<<(y*8+x); } if(kazoeru(&r,3)!=2) continue; I i=ou(&r,sol[0],0),j=ou(&r,sol[1],0); if(i.bad||j.bad||i.early||j.early||i.ghost||j.ghost) continue; if(!i.self&&!j.self) continue; printf("%d %d | ",i.self,j.self); kaku(&r,sol[i.self?0:1],2); } }
int main(int n,char**v){ W=atoi(v[2]);H=atoi(v[3]);T=atoi(v[4]);M=atoi(v[5]); for(int y=0;y<H;y++){ COL|=1ull<<(y*8); for(int x=0;x<W;x++) ALL|=1ull<<(y*8+x); } EN=M/2; if(getenv("LW")) LW=atof(getenv("LW")); if(getenv("NB")) NB=atoi(getenv("NB")); if(getenv("BU")) BU=atof(getenv("BU"));
  if(!strcmp(v[1],"sagasu")) sag(atoi(v[6]),atof(v[7]),n>8); else if(!strcmp(v[1],"futari")) futari(atoi(v[6]),atof(v[7])); else if(!strcmp(v[1],"tama")) tama(atoi(v[6]),atof(v[7])); else if(!strcmp(v[1],"zenbu")) zen(); else if(!strcmp(v[1],"miru")){ R r={0}; r.e=atoi(v[6]); r.s=atoi(v[7]); for(int i=0;i<W*H;i++){ U b=1ull<<((i/W)*8+i%W); if(v[8][i]=='1') r.a|=b; if(v[8][i]=='2') r.b|=b; } long c=kazoeru(&r,1l<<40); printf("{\"kazu\":%ld,\"nodes\":%llu,\"michi\":[",c,(unsigned long long)nodes); for(int j=0;j<c&&j<8;j++){ printf("%s[",j?",":""); ou(&r,sol[j],1); printf("]"); } printf("]}\n"); } return 0; }
