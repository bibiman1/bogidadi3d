# 絵を、いくつかの石に分ける。どの筆とどの筆を同じ石に持たせられるかを、ためして決める(交わる線は、同じ石に持たせられないことがある)
# python3 kumi.py 大きさ 下がる量 → /tmp/ishi/kumi.json(案。ishi.py で最後まで書けない組は、手で分けなおして、ここの kumi.json に置く)
import sys,json,time,itertools;A=sys.argv[1:];sys.argv=['x']
import ishi as I,numpy as np,ctypes
from multiprocessing import Pool
BIG,DROP=float(A[0]),float(A[1])
def f(a):
    nm,g,it=a;x,J=I.sagasu([I.moji.E[nm][i] for i in g],BIG,DROP,it,0);c,d,k=I.michi(x,.02);o=np.zeros((len(c),14));I.L.haba(len(c),c,d,I.R,.3,o.ctypes.data_as(ctypes.c_void_p));w=np.minimum(o[:,9],o[:,10]);return nm,g,float(w.min()),len(c)*.02
if __name__=='__main__':
    t=time.time();ok={}
    with Pool(2) as p:
        for n in(1,2,3):
            L=[]
            for nm,S in I.moji.E.items():
                for g in itertools.combinations(range(len(S)),n):
                    if n==1 or all((nm,h) in ok for h in itertools.combinations(g,n-1)):L.append((nm,g,30000*n))
            print(n,'組',len(L),flush=True)
            for nm,g,w,l in p.imap_unordered(f,L):
                if w>.06:ok[nm,g]=(w,l)
                elif n==1:print('ひとつでも書けない',nm,g,round(w,3),flush=True)
            print(n,sum(len(g)==n for _,g in ok),int(time.time()-t),'秒',flush=True)
    R=[]
    for nm,S in I.moji.E.items():
        best=None
        def rec(left,gs):
            global best
            if not left:
                k=(len(gs),max(ok[nm,g][1] for g in gs))
                if best is None or k<best[0]:best=(k,gs)
                return
            for n in(3,2,1):
                for r in itertools.combinations(left[1:],n-1):
                    g=(left[0],)+r
                    if (nm,g) in ok:rec([i for i in left if i not in g],gs+[g])
        rec(list(range(len(S))),[])
        print(nm,best,flush=True);R+=[[nm,list(g),BIG] for g in best[1]] if best else []
    print('石',len(R));json.dump(R,open(I.O+'kumi.json','w'))
