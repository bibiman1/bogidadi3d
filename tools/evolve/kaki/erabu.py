# 集めた粒から、どの絵でもむらなく並ぶ組をえらぶ。erabu.py 作業の所 だいだいの数 紺の数 絵の名... → tsubu.f64(始めの場所だけ)と、見るための sheet.png
import numpy as np,sys
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
D,n1,n2,*J=sys.argv[1:];K=len(J);rng=np.random.default_rng(1);out=[];S=[np.full((512,512,3),(240,232,214),np.uint8) for _ in J]
for c,n in((1,int(n1)),(2,int(n2))):
  P=np.fromfile(f"{D}/s{c}.bin").reshape(-1,K,2);M=[(np.fromfile(f"{D}/{j}.bin",np.uint8).reshape(512,512)==c) for j in J]
  _,u=np.unique(P[:,0],axis=0,return_index=True);P=P[np.sort(u)];m=len(P);print("色",c,"ちがう粒",m)
  I=((P+1)*256).astype(int).clip(0,511);L=[(I[:,k,1]//2)*256+I[:,k,0]//2 for k in range(K)];sel=np.zeros(m,bool);sel[rng.choice(m,n,replace=False)]=1
  # かさなって見えない粒をへらす:ごく近い所に、どの絵でもなかまがいる粒を、先にはぶく(始めの三枚で見る)
  F=[(I[:,k,1])*512+I[:,k,0] for k in range(K)]
  for sg,T in((6,50),(3.5,90),(2.2,120),(1.2,200)):
    MB=[gf(q.reshape(256,2,256,2).sum((1,3)).astype(np.float32),sg)*n/q.sum() for q in M]
    for t in range(T):
      s=np.zeros(m)
      for k in range(K):
        h=np.bincount(L[k][sel],minlength=65536).reshape(256,256).astype(np.float32);d=gf(h,sg,truncate=3)/(MB[k]+1e-9);s+=np.minimum(d,4).ravel()[L[k]]-1
        if sg<2:s+=.7*(np.bincount(F[k][sel],minlength=262144)[F[k]]-1)
      q=max(3,int(n*.06*(1-t/T)));a=np.nonzero(sel)[0];b=np.nonzero(~sel)[0];s=s+rng.normal(0,.05,m)
      sel[a[np.argsort(-s[a])[:q]]]=0;sel[b[np.argsort(s[b])[:q]]]=1
  for k in range(K):
    h=np.zeros((512,512));np.add.at(h,(I[sel,k,1],I[sel,k,0]),1);d=(gf(h,7)/(gf(M[k].astype(float),7)*n/M[k].sum()+1e-9))[M[k]];print(J[k],"むら",d.std().round(2),"いちばん薄い一割",np.quantile(d,.1).round(2))
    for x,y in I[sel,k]:S[k][max(0,y-1):y+3,max(0,x-1):x+3]=[(232,118,40),(38,58,96)][c-1]
  out.append(P[sel,0])
np.concatenate(out).tofile(f"{D}/tsubu.f64");Image.fromarray(np.vstack([np.hstack(S[:3]),np.hstack(S[3:])])).save(f"{D}/sheet.png")
