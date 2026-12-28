# φ の束 → とけるだけの氷。表は、下がる一方。わずかでも上がる所があれば、そのぶん氷を厚くして、上がらなくする
# python3 oku.py /tmp/k/b.npy now/g017   机までの遠さ D、屈折 1.31(氷)
import numpy as np,sys,json,gzip,os
from scipy.ndimage import gaussian_filter,map_coordinates
A=np.load(sys.argv[1]);out=sys.argv[2];K,n=A.shape[:2];L=1.6;H=2*L/n;D=4.2;ri=1.31;M=144;W=1.1
c=(np.arange(M)+.5)/M*2*W-W;GX,GY=np.meshgrid(c,c) # 行が下へ行くほど、手前(絵の下)
I=np.stack([(GY+L)/H-.5,(GX+L)/H-.5]);R=[]
for a in A:R.append(map_coordinates(gaussian_filter(a.astype(float),n/512*1.6),I,order=3,mode='nearest'))
R=np.array(R);m=np.hypot(GX,GY)<1.02;h=np.zeros_like(R);T=.012;h[-1]=T
for i in range(K-2,-1,-1):
    Ti=T
    for _ in range(30):
        r=-R[i]/((ri-1)*(D+Ti/ri));r-=r[m].mean();s=(h[i+1]-r)[m].max()+.0015;Ti=s
    h[i]=r+s;T=Ti
print('厚み',h[0][m].mean(),'いちばん高い所',h[0][m].max(),'上がった所',(np.diff(h,axis=0)[:,m]>0).sum())
h=np.where(m,h,np.minimum(h,h[:,m].max(1)[:,None,None]));lo=h.min((1,2));hi=np.maximum(h.max((1,2)),lo+1e-6);q=np.round((h-lo[:,None,None])/(hi-lo)[:,None,None]*65535).astype(np.uint16)
os.makedirs(out,exist_ok=True)
# 時間と横の差にしてから縮める
z=q.astype(np.int32);y=z.copy();y[:,:,1:]-=z[:,:,:-1];x=y.copy();x[:,1:]-=y[:,:-1];x=(x&65535).astype(np.uint16)
b=np.concatenate([(x&255).astype(np.uint8).ravel(),(x>>8).astype(np.uint8).ravel()]).tobytes();b=gzip.compress(b,9);open(out+'/koori.bin','wb').write(b);print(len(b))
json.dump(dict(K=K,M=M,W=W,D=D,n=ri,lo=[round(float(v),6) for v in lo],hi=[round(float(v),6) for v in hi]),open(out+'/koori.json','w'));np.save('/tmp/k/h.npy',h)
