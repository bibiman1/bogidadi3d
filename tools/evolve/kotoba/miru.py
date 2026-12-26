# 書いた線を並べて見る。python3 miru.py 出した物.npz 絵
import sys,cv2,numpy as np,kotoba as k
def load(f):
    d=np.load(f);r=np.random.default_rng(0);o=[]
    for c in 'wr':
        w=[d[f'{c}{i}'] for i in range(sum(x[0]==c for x in d.files))];n=k.Net([w[0].shape[0]]+[x.shape[1] for x in w[::2]],r);n.w=w;o.append(n)
    return o
def e(P,z=9,t=3):
    im=np.full((k.H*z,k.W*z),235,np.uint8);cv2.polylines(im,[np.round(k.A@P*z*16).astype(np.int32)],False,30,t,cv2.LINE_AA,4);cv2.circle(im,tuple(int(v) for v in (k.A@P)[0]*z),5,120,-1);return im
def tana(L,c):return np.concatenate([np.concatenate([cv2.copyMakeBorder(x,3,3,3,3,cv2.BORDER_CONSTANT,value=0) for x in L[i:i+c]],1) for i in range(0,len(L),c)])
if __name__=='__main__':
    wr,rd=load(sys.argv[1]);s=[]
    for a in range(1,7):s.append([a,0,0,0,0,0,0,0])   # 物だけ変える
    for a in range(1,7):s.append([0,0,0,0,0,a,0,0])
    for c in range(6):s.append([1 if i==c else 0 for i in range(8)])   # 場所だけ変える
    for a in range(1,7):s.append([1,0,0,a,0,0,0,0])   # 足す
    for a in range(1,7):s.append([1,0,0,3,0,a,0,2])
    cv2.imwrite(sys.argv[2],tana([e(p,6,3) for p in k.kaku(wr,np.array(s))],6))
