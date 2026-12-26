# べつの読み手に、この字が読めるか。見本(物がひとつだけの字、九十六ぜんぶ)と、問い(物がふたつの字、十二)を絵にする
# python3 shiken.py 国.npz 見本.png 問い.png 答え.json
import sys,json,cv2,numpy as np,kotoba as k
from miru import load,e,tana
wr,_=load(sys.argv[1]);f=lambda s,t:[cv2.putText(cv2.copyMakeBorder(e(p,5,3),22,0,0,0,cv2.BORDER_CONSTANT,value=255),t(i),(4,16),0,.5,0,1,cv2.LINE_AA) for i,p in enumerate(k.kaku(wr,np.array(s)))]
s=[[a if i==c else 0 for i in range(8)] for a in range(1,13) for c in range(8)];cv2.imwrite(sys.argv[2],tana(f(s,lambda i:f'thing {i//8+1}  place {i%8+1}'),8))
r=np.random.default_rng(7);q=[]
while len(q)<12:
    x=k.get(r,1,True)[0]
    if (x>0).sum()==2:q.append(x.tolist())
cv2.imwrite(sys.argv[3],tana(f(q,lambda i:f'Q{i+1}'),4));json.dump([[[int(v),c+1] for c,v in enumerate(x) if v] for x in q],open(sys.argv[4],'w'))
