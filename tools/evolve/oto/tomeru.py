# 効いた物を止めてくらべる。python3 tomeru.py d.npz → 平らな板、まぜた板、音をずらした時の、手本との重なり(0..1)と絵 /tmp/s/t.png
import sys,numpy as np
f=sys.argv[1];sys.argv=['ita.py',str(len(np.load(f)['h'])),'7','1','/tmp/zz.npz','.03','.25'];import ita
from PIL import Image
h=np.load(f)['h'];N=len(h);h=h.ravel();T=[t>.5 for t in ita.T];om0=list(ita.OM)
def go(h,k):
    r=ita.one(h,k,False);a=ita.bl(np.abs(r[1])**2);return np.log(a/a.mean()+ita.EPS)<r[2]
iou=lambda a,b:(a&b).sum()/(a|b).sum()
rows=[];rng=np.random.default_rng(0)
def rec(name,h,sh=0):
    ita.OM[:]=[o*2**(sh/12) for o in om0];S=[go(h,k) for k in range(6)];ita.OM[:]=om0
    print(name,np.round([iou(S[k],T[k]) for k in range(6)],2));rows.append(np.hstack([s.reshape(N,N)[::-1] for s in S]))
rec('この板',h);rec('平らな板',np.full(N*N,h.mean()));rec('厚みを 1% でたらめにずらす',h*(1+.01*rng.normal(size=N*N)));q=h.reshape(N,N).copy();rec('左右をずらした板(12 ます)',np.roll(q,12,1).ravel())
for s in (.1,.25,.5,1): rec(f'音を {s} 半音あげる',h,s)
rec('厚みを 256 段にまるめる',np.round(h*255)/255)
Image.fromarray((np.vstack(rows)*255).astype('uint8')).resize((6*192,len(rows)*192)).save('/tmp/s/t.png')
