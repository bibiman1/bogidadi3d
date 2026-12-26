# 作った三つの国と、物の絵を、ページに置く。python3 oku.py 置く所 国1.npz 国2.npz 国3.npz
# 物の絵は、先に node ../tagen/toru.js /tmp/tagen で撮っておく
import sys,json,cv2,numpy as np
from miru import load
out=sys.argv[1];MONO='ki kabocha daikon vendr tetsubin ic_mango cactus0 pylon penguin cake car jupiter'.split()
b=[];kuni=[]
for f in sys.argv[2:]:
    q={}
    for nm,n in zip(('kaku','yomu'),load(f)):
        q[nm]=[]
        for i in range(0,len(n.w),2):
            w=n.w[i];s=np.abs(w).max(1,keepdims=True)/127+1e-12;b+=[np.round(w/s).astype(np.int8).tobytes()];q[nm].append(dict(a=w.shape[0],b=w.shape[1],s=[float('%.5g'%x) for x in s[:,0]],c=[float('%.5g'%x) for x in n.w[i+1]]))
    kuni.append(q)
open(out+'/kuni.bin','wb').write(b''.join(b));json.dump(kuni,open(out+'/kuni.json','w'),separators=(',',':'))
Z=200;S=np.zeros((Z*3,Z*4,4),np.uint8)
for k,m in enumerate(MONO):
    a=cv2.imread(f'/tmp/tagen/src/{m}_a.png').astype(np.float32);g=cv2.imread(f'/tmp/tagen/src/{m}_b.png').astype(np.float32);d=(g-a)[:,:,1];al=np.clip((1-d/d[2,2]-.12)/.8,0,1);n,lab,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(cv2.dilate(lab.astype(np.uint8),np.ones((3,3))),[i for i in range(1,n) if st[i,4]>60])
    ys,xs=np.where(al>.5);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;r=max(np.ptp(xs)*.92,np.ptp(ys))/2*1.1;M=np.float32([[Z/2/r,0,Z/2-cx*Z/2/r],[0,Z/2/r,Z/2-cy*Z/2/r]])
    c=cv2.warpAffine(a*al[...,None],M,(Z,Z),flags=cv2.INTER_CUBIC);A=np.clip(cv2.warpAffine(al,M,(Z,Z),flags=cv2.INTER_LINEAR),0,1);c=c/np.maximum(A,.05)[...,None]
    c=255*(np.clip(c/255,0,1)**.85);S[k//4*Z:k//4*Z+Z,k%4*Z:k%4*Z+Z]=np.dstack([np.clip(c,0,255),A*255])
cv2.imwrite(out+'/mono.webp',S,[cv2.IMWRITE_WEBP_QUALITY,88])
