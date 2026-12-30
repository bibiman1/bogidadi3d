#include "hako.h"
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
static unsigned long long S=88172645463325252ull; static double R(){S^=S<<13;S^=S>>7;S^=S<<17;return (S>>11)*(1./9007199254740992.);} 
static double r4(double v){return round(v*1e4)/1e4;}
int main(int c,char**v){ S+=atoi(v[1])*7919ull*1000003; for(int i=0;i<20;i++)R(); Sekai w,o; hako(&w);
 double K[][3]={{1,2,0},{1,2,0},{4,1,0},{1,1,0},{1,1,0},{2,1,0},{1.6,1.5,1},{2,1,0}}; int n=8;
 for(int i=0;i<n;i++){double a=R()*6.28;tasu(&w,K[i][0],K[i][1],K[i][2],(R()-.5)*5,2+i*2.6,cos(a),sin(a));}
 for(int t=0;t<3000&&!w.neru;t++)susumu(&w); printf("neru %d t%d\n",w.neru,w.t); for(int i=3;i<w.nb;i++)printf("%.2f %.2f %.3f\n",w.b[i].x,w.b[i].y,w.b[i].c);
 clock_t t0=clock(); long st=0;int out=0,nn=0; double top=0; int N=2000; for(int q=0;q<N;q++){o=w; Furi f; for(int k=0;k<KG;k++){f.x[k]=k<KG-1?r4((R()-.5)*4):0;f.y[k]=k<KG-1?r4((R()-.3)*3):0;f.a[k]=k<KG-1?r4((R()-.5)*.9):0;f.d[k]=r4(.09+R()*.2);} furu(&o,&f); int t=0; for(;t<900&&!o.neru;t++)susumu(&o); st+=t; nn+=o.neru; int ot=0; for(int i=3;i<o.nb;i++){if(o.b[i].x*o.b[i].x>HW*HW||o.b[i].y<0)ot=1; } out+=ot; if(!ot&&o.neru)for(int i=3;i<o.nb;i++)top=mx2(top,o.b[i].y);}
 double s=(double)(clock()-t0)/CLOCKS_PER_SEC; printf("%d in %.2fs, steps avg %ld, us/step %.2f, out %d neru %d top %.2f\n",N,s,st/N,s/st*1e6,out,nn,top); }
