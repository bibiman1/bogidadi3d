# 動く絵(ugoki.py の、u=0..1 の形)を二つ渡すと、回すとそれが動いて見える、動かない玉を返す。g016 は: python3 dasu.py 160 45 1.5 6.5 4.5 /tmp/w/b.png → oku.py 160 now/gNNN 6.5 4.5
# u と u+1 は左右の裏がえしになる(向こう側から見た影だから)。はしでは左右おなじ形(まる)にしておく
# 二つのインクを、べつべつに解く。だいだいのインクは、たてに回すと猫、ねかせて回すと無地。青いインクは、その逆
import sys
from toku import *
BW=float(sys.argv[3]);N=int(sys.argv[1]);it=int(sys.argv[2]);b,d=float(sys.argv[4]),float(sys.argv[5]);K=int(N*1.25);h=.12
V=np.array([view(ax,np.pi*(i+.5)/K) for ax in(0,1) for i in range(K)],np.float32)
P=N;y,x=np.mgrid[0:P,0:P];r=np.hypot(x-P/2+.5,y-P/2+.5)/(P/2)
R=np.linalg.norm(np.stack(np.mgrid[0:N,0:N,0:N])-N/2+.5,axis=0)/(N/2);sup=(R<.975).astype(np.float32)
out=[]
for me,f in enumerate((neko,sakana)):
    A=np.array([f((i+.5)/K,P) for i in range(K)]);M=np.zeros((2*K,P,P),np.float32);M[me*K:me*K+K]=A
    g=np.array([cv2.GaussianBlur(m,(0,0),P/40) for m in M]);ok=np.clip((.99-r)/.04,0,1);wt=np.repeat(ok[None],2*K,0)*.3;wt+=.7*ok*np.clip(g*3,0,1)
    # まるくなっている間は、もう片方の無地と、ぶつかる。そこは無地のほうをゆるめる
    u=(np.arange(K)+.5)/K;e=np.minimum(u,1-u);q=np.clip(e/.09,.12,1);wt[(1-me)*K:(1-me)*K+K]=ok*(BW*q[:,None,None]);wt=wt.astype(np.float32)
    At=b+d*M;v=np.full((N,)*3,b/N,np.float32)*sup;C_=sup/np.maximum(adj(fwd(sup,V,P)*wt,V,N),1);y0=v.copy();t0=1;tm=time.time()
    for i in range(it):
        p=fwd(y0,V,P);E=p-At;E=np.where((M<.05)&(E<0)|(M>.95)&(E>0),h*E,E);nv=np.clip(y0-adj(E*wt,V,N)*C_,0,1.2);t1=(1+np.sqrt(1+4*t0*t0))/2;y0=np.maximum(nv+(t0-1)/t1*(nv-v),0).astype(np.float32);v=nv.astype(np.float32);t0=t1
        if i%10==9:I=M>.5;O=(M<.1)&(wt>.2);print(me,i+1,p[I].mean().round(2),p[I].std().round(2),p[O].mean().round(2),p[O].std().round(2),int(time.time()-tm),flush=True)
    out.append(v);np.save(OKU+'d%d_%d.npy'%(me,N),v)
def me_(p):e=np.clip(p-b+.4,0,None)*.5*4.5/d;return e*e/(e+.45)
R=[]
for ax in(0,1):
    u=np.array([.04,.09,.13,.2,.3,.4,.5,.62]);W=np.array([view(ax,np.pi*q) for q in u],np.float32);e=[me_(np.hstack(fwd(v,W,N))) for v in out];R.append(np.exp(-e[0][...,None]*np.array([2.1,.92,.16])-e[1][...,None]*np.array([.34,.95,2.0])))
cv2.imwrite(sys.argv[6],(cv2.resize(np.vstack(R),None,fx=1.5*96/N,fy=1.5*96/N)*255).astype(np.uint8))
