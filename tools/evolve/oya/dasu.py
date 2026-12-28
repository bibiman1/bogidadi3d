# 体の線 → 自分を描く鼻の数字(now/gNNN/hana.json)。python3 dasu.py 出す所
import json,sys,numpy as np
from kizu import gen,B
from zo import ROOT
o={}
rng=np.random.default_rng(5)
for nm,D,s,tau in (('tate',1.05+1.0j,.72,.34),('yoko',1.5+.55j,.72,.34)):
    R=gen(D,s,tau,60); c=R['c']; off=R['off']
    # くぎり:鼻、もどり、体、うつり、耳、うつり、目、うつり
    p=R['pen']; k=np.flatnonzero(np.diff(p)); print(nm,'本数',len(c),'鼻の長さ',abs(c).sum(),'ずれ 最大',R['err']/s,'平均',R['rms']/s,'もどる力(1より小さければ直る)',R['rho'])
    m=0;ws=0
    for _ in range(2000):
        q=c.copy(); j=rng.integers(1,4); q[j:]=q[j:]*np.exp(1j*rng.uniform(.45,.8)*rng.choice([-1,1])); d=[]
        for g in range(14): d.append(abs(q-c).sum()); q=R['rd'](q)+off
        m=max(m,max(d)); ws=max(ws,d[9])
    print('  二千回きずつけて:いちばん大きなずれ',m,'十代めに残るずれ',ws)
    o[nm]=dict(s=s,D=[D.real,D.imag],tau=tau,root=ROOT.tolist(),f=R['f'].tolist(),c=[[round(float(x.real),6),round(float(x.imag),6)] for x in c],marks=[round(float(x),6) for x in R['marks']],pen=[round(float(R['t'][i+1]),5) for i in k])
json.dump(o,open(sys.argv[1],'w'),separators=(',',':'))
