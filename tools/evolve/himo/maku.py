# python3 maku.py 値段.txt [絵の番号,...] → 値段を書く。python3 maku.py miru 出す所.txt [番号] → 巻いた絵を /tmp/look/maita.png に
import sys,numpy as np,e
from PIL import Image
def yomu(f): a=[list(map(int,l.split())) for l in open(f)];return np.array(a[0]),np.array([[(q%28-1,q//28-1) for q in r] for r in a[1:]])
if __name__=='__main__':
    ks=[int(x) for x in (sys.argv[3] if sys.argv[1]=='miru' else sys.argv[2]).split(',')] if len(sys.argv)>(3 if sys.argv[1]=='miru' else 2) else range(len(e.E_))
    if sys.argv[1]=='miru':
        s,P=yomu(sys.argv[2]);R=[]
        for k,p in zip(ks,P):
            assert len({tuple(q) for q in p})==len(p) and (abs(np.diff(p,axis=0)).sum(1)==1).all();a=np.zeros((26,26),int);a[p[:,1],p[:,0]]=s;R.append(np.vstack([e.nuru(e.hiritsu(k)[0].argmax(2)),e.nuru(a)]))
        Image.fromarray(np.hstack(R)).save('/tmp/look/maita.png')
    else:
        with open(sys.argv[1],'w') as f:
            print(len(ks),sum(e.COUNT),*e.COUNT,file=f)
            for k in ks: np.savetxt(f,e.nedan(k).reshape(-1,4),fmt='%.4f')
