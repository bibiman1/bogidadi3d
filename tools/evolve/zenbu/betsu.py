# 別の書き方で、同じ答えになるかを見る。まとめず、部屋をひとつずつ、全部の入口から、本当に歩かせる(numpy で横に並べる)
import numpy as np,sys
W,H=int(sys.argv[1]),int(sys.argv[2]);N=W*H;tot=3**N;best=0;hit=[]
for ent in [('ue',i) for i in range(W)]+[('hidari',i) for i in range(H)]+[('shita',i) for i in range(W)]+[('migi',i) for i in range(H)]:
    s,i=ent;x0,y0,dx0,dy0={'ue':(i,0,0,1),'shita':(i,H-1,0,-1),'hidari':(0,i,1,0),'migi':(W-1,i,-1,0)}[s];top=0;cnt=0
    for a in range(0,tot,2000000):
        ids=np.arange(a,min(tot,a+2000000));g=np.stack([ids//3**j%3 for j in range(N)],1).astype(np.int8);g[g==2]=-1   # 0 なし 1 は \ -1 は /
        n=len(ids);x=np.full(n,x0);y=np.full(n,y0);dx=np.full(n,dx0);dy=np.full(n,dy0);k=0;al=np.arange(n)
        while len(al):
            q=y*W+x;v=g[al,q];ndx=np.where(v==0,dx,v*dy);ndy=np.where(v==0,dy,v*dx);g[al,q]=-v;x=x+ndx;y=y+ndy;k+=1;ok=(x>=0)&(y>=0)&(x<W)&(y<H);out=(~ok).sum()
            if out:
                if k>top:top=k;cnt=0
                if k==top:cnt+=out
            al,x,y,dx,dy=al[ok],x[ok],y[ok],ndx[ok],ndy[ok]
    print(s,i,'いちばん長い',top,'その部屋の数',cnt,flush=True)
