# はじめて見る並びで、国の中と、国と国のあいだを数える。python3 tamesu.py 国1.npz 国2.npz ...
import sys,numpy as np,kotoba as k
from miru import load
U=[load(f) for f in sys.argv[1:]];s=k.get(np.random.default_rng(2027),4000,True)
print('並び',len(s),'(作る間に一度も見せていない)')
for a in(0.,1.,k.FURUE):
    print('手のふるえ',a)
    for i,(w,_) in enumerate(U):print('  書く国',i+1,' 読む国ごとの(全部, 物):',[tuple(round(float(x),3) for x in k.hakaru(w,r,s,np.random.default_rng(1),a)[:2]) for _,r in U])
p=k.hakaru(U[0][0],U[0][1],s)[2]
for n in range(1,5):m=(s>0).sum(1)==n;print('物が',n,'つ:',int(m.sum()),'のうち全部合った',round(float((p[m]==s[m]).all(1).mean()),3))
