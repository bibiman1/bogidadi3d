# 効いた所を止めてくらべる。python3 tomeru.py 出た物.txt
# (1) おなじ巻き方に、でたらめな色の列。(2) おなじ色の列を、まちがった絵の巻き方の順(さかさ)で。(3) ふつうに端から往復して巻く
import sys,numpy as np,e,maku
s,P=maku.yomu(sys.argv[1]);r=np.random.default_rng(1)
def au(k,p,s): t=e.hiritsu(k)[0].argmax(2);a=np.zeros((26,26),int);a[p[:,1],p[:,0]]=s;n=(t>0)&(a>0);return 100*(a==t)[n].mean()
def ofuku(t):
    q=[(x,y) for y in range(26) for x in (range(26) if y%2 else range(25,-1,-1)) if t[y,x]];return np.array(q)
for k,p in enumerate(P):
    q=ofuku(e.hiritsu(k)[0].argmax(2))[:len(s)];print(e.NA[k],'そのまま %.0f%%'%au(k,p,s),'色をまぜる %.0f%%'%np.mean([au(k,p,r.permutation(s)) for _ in range(20)]),'ひもを反対のはしから %.0f%%'%au(k,p,s[::-1]),'ふつうに往復して巻く %.0f%%'%au(k,q,s[:len(q)]))
