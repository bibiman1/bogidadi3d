# 解いた紙を見る。python3 miru.py 出.f32 絵.png 名前... (上: 紙の燃えにくさ、下: 火元ごとの τ の前後のこま)
import numpy as np, sys
from PIL import Image
W=int(round((__import__('os').path.getsize(sys.argv[1])/8/1.2)**.5)); H=W*6//5; p,o,*n=sys.argv[1:]; s=np.hstack(np.fromfile(p,"f4").reshape(2,H,W)); l=np.log(s); R=[np.hstack([(255*(1-(l-l.min())/(l.max()-l.min())))]+[np.full((H,W),255.)]*4)]
for k in n:
    k,t=k.split(":"); t=float(t); T=np.fromfile(f"{p}.{k}.T","f4").reshape(H,W)/t; R.append(np.hstack([np.where(T<q,25,235)-0*T for q in (.35,.65,.88,1,1.12,1.5)])); print(k,"さいご",T.max())
Image.fromarray(np.vstack(R).astype("u1")).save(o)
