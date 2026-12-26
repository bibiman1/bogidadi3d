# ふたりに、しるしを作らせる。書く側は、並んだ物を見て、一本の線を引く。読む側は、線の墨だけを見て、物を並べなおす。
# 手本の字も、名前も、「物に似せろ」も渡さない。合ったかどうかだけを返す
# python3 kotoba.py 種 歩数 出す所 [読む側を入れかえる回数]
import os
os.environ.setdefault('OMP_WAIT_POLICY','passive')
import numpy as np,ctypes,subprocess,sys,time
H_=os.path.dirname(os.path.abspath(__file__));O='/tmp/kotoba/';os.makedirs(O,exist_ok=True)
so=O+'sen.so'
if not os.path.exists(so):subprocess.run(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC',H_+'/sen.c','-o',so,'-lm'],check=True)
L=ctypes.CDLL(so);fp=np.ctypeslib.ndpointer(np.float32,flags='C');ip=np.ctypeslib.ndpointer(np.int32,flags='C');I=ctypes.c_int;fl=ctypes.c_float
L.sumi.argtypes=[I]*4+[fl,fp,fp,ip,fp];L.sumi_g.argtypes=[I]*4+[fl,fp,fp,ip,fp,fp,fp]
C,K,W,H,S=8,12,36,26,.8   # 置き場所(4×2)、物の種類、紙の升、墨の太さ
FURUE=float(os.environ.get("FURUE","2"))   # 手のふるえの強さ
N,M=26,76                 # 線の舵の数、線をなぞる点の数
def bspl():# 舵 → なめらかな線
    A=np.zeros((M,N),np.float32)
    for i,u in enumerate(np.linspace(0,N-3-1e-5,M)):
        k=int(u);t=u-k;A[i,k:k+4]=[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]
    return A
A=bspl()
def scenes(r,n,mx=4):
    s=np.zeros((n,C),np.int64);k=r.choice(mx,n,p=np.array([1,2,3,4])[:mx]/sum([1,2,3,4][:mx]))+1;o=np.argsort(r.random((n,C)),1);v=r.integers(1,K+1,(n,C));np.put_along_axis(s,o,np.where(np.arange(C)[None]<k[:,None],v,0),1);return s
def kakusu(s):# 十に一つの並びは、作る間ぜったいに見せない
    h=np.zeros(len(s),np.uint64)
    for c in range(C):h=(h*np.uint64(1000003)+s[:,c].astype(np.uint64)+np.uint64(7))%np.uint64(2147483647)
    return h%np.uint64(10)==0
def get(r,n,hid=False):
    o=[];m=0
    while m<n:
        s=scenes(r,n*(12 if hid else 1)+64);s=s[kakusu(s)==hid];o.append(s);m+=len(s)
    return np.concatenate(o)[:n]
def hot(s):return np.eye(K+1,dtype=np.float32)[s][:,:,1:].reshape(len(s),-1)
class Net:
    def __init__(q,d,r,last=1.):
        q.w=[];q.d=d
        for i in range(len(d)-1):q.w+=[(r.standard_normal((d[i],d[i+1]))*np.sqrt(2/d[i])*(last if i==len(d)-2 else 1)).astype(np.float32),np.zeros(d[i+1],np.float32)]
        q.m=[np.zeros_like(x) for x in q.w];q.v=[np.zeros_like(x) for x in q.w];q.t=0
    def f(q,x):
        q.a=[x]
        for i in range(0,len(q.w),2):
            x=x@q.w[i]+q.w[i+1]
            if i<len(q.w)-2:x=np.where(x>0,x,.1*x)
            q.a.append(x)
        return x
    def b(q,g):
        G=[None]*len(q.w)
        for i in range(len(q.w)-2,-1,-2):
            if i<len(q.w)-2:g=g*np.where(q.a[i//2+1]>0,1,.1).astype(np.float32)
            G[i]=q.a[i//2].T@g;G[i+1]=g.sum(0);g=g@q.w[i].T
        return g,G
    def step(q,G,lr):
        q.t+=1;n=np.sqrt(sum((g*g).sum() for g in G));c=min(1,1/(n+1e-9))
        for i,g in enumerate(G):
            g=g*c;q.m[i]+=.1*(g-q.m[i]);q.v[i]+=.001*(g*g-q.v[i]);q.w[i]-=(lr*(q.m[i]/(1-.9**q.t))/(np.sqrt(q.v[i]/(1-.999**q.t))+1e-8)).astype(np.float32)
CEN=np.array([W/2,H/2],np.float32);HALF=np.array([W/2-2,H/2-2],np.float32)
def kaku(w,s):# 並び → 線の舵(紙の升)
    return np.tanh(w.f(hot(s))).reshape(-1,N,2)*HALF+CEN
def sumi(P):
    B=len(P);im=np.zeros((B,W*H),np.float32);J=np.zeros((B,W*H),np.int32);T=np.zeros((B,W*H),np.float32);P=np.ascontiguousarray(P,np.float32);L.sumi(B,M,W,H,S,P,im,J,T);return im,J,T
def nazoru(Q):return np.tensordot(Q,A,(1,1)).transpose(0,2,1)
def yomu(rd,im):return rd.f(im).reshape(-1,C,K+1)
def yure(r,B,a):# 手のふるえ、紙のずれ、かたむき
    th=r.normal(0,.05*a,B);sc=1+r.normal(0,.04*a,B);R=np.stack([np.stack([np.cos(th)*sc,-np.sin(th)*sc],1),np.stack([np.sin(th)*sc,np.cos(th)*sc],1)],1).astype(np.float32)
    return R,r.normal(0,.7*a,(B,1,2)).astype(np.float32),r.normal(0,.35*a,(B,N,2)).astype(np.float32)
def hakaru(wr,rd,s,r=None,a=0.):
    Q=kaku(wr,s)
    if a:R,sh,nz=yure(r,len(s),a);Q=(Q-CEN+nz)@R.transpose(0,2,1)+CEN+sh
    p=yomu(rd,sumi(nazoru(Q))[0]).argmax(2);on=s>0
    return (p==s).all(1).mean(),((p==s)&on).sum()/on.sum(),p
def new_reader(r):return Net([W*H,512,384,C*(K+1)],r,.3)
def save(f,wr,rd):np.savez(f,**{f'w{i}':x for i,x in enumerate(wr.w)},**{f'r{i}':x for i,x in enumerate(rd.w)})
def train(seed,it,out,resets=0,B=512,lam=.0012,kap=.004,log=1000,freeze=False,lr0=1.5e-3):
    r=np.random.default_rng(seed);wr=Net([C*K,320,320,N*2],r,.8);rd=new_reader(r);t0=time.time();rs=set(int(it*.7*(k+1)/(resets+1)) for k in range(resets))
    te=get(np.random.default_rng(99),2000,True)
    for i in range(it):
        if i in rs:rd=new_reader(r);print('読む側を、何も知らない子に入れかえる',i,flush=True)
        a=FURUE*min(1,i/(it*.3));s=get(r,B);z=wr.f(hot(s));y=np.tanh(z).reshape(B,N,2);Q=y*HALF+CEN;R,sh,nz=yure(r,B,a);Q2=(Q-CEN+nz)@R.transpose(0,2,1)+CEN+sh
        P=nazoru(Q2);im,J,T=sumi(P);o=yomu(rd,im);o=o-o.max(2,keepdims=True);p=np.exp(o);p/=p.sum(2,keepdims=True);e=p.copy();np.put_along_axis(e,s[:,:,None],np.take_along_axis(e,s[:,:,None],2)-1,2)
        g,G=rd.b((e/B).reshape(B,-1).astype(np.float32));lr=lr0*(1-i/it)**.7*min(1,i/300+.05);rd.step(G,lr)
        if not freeze:
            gp=np.zeros((B,M,2),np.float32);L.sumi_g(B,M,W,H,S,np.ascontiguousarray(P,np.float32),im,J,T,np.ascontiguousarray(g,np.float32),gp)
            gq=np.tensordot(gp,A,(1,0)).transpose(0,2,1)@R
            d=np.diff(Q,axis=1);k=min(1,i/(it*.3))/B;gq[:,1:]+=2*lam*k*d;gq[:,:-1]-=2*lam*k*d   # 墨をけちる
            c=np.diff(d,axis=1);gq[:,2:]+=2*kap*k*c;gq[:,1:-1]-=4*kap*k*c;gq[:,:-2]+=2*kap*k*c   # 急に曲がらない
            _,G=wr.b((gq*HALF*(1-y*y)).reshape(B,-1).astype(np.float32));wr.step(G,lr*.7)
        if i%log==log-1 or i==it-1:
            x,c,_=hakaru(wr,rd,te,np.random.default_rng(5),FURUE);print(i+1,'はじめて見る並び: 全部合った',round(float(x),3),'物ごと',round(float(c),3),'線の長さ',round(float(np.linalg.norm(np.diff(Q,axis=1),axis=2).sum(1).mean()),1),int(time.time()-t0),'秒',flush=True);save(out,wr,rd)
    return wr,rd
if __name__=='__main__':train(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]) if len(sys.argv)>4 else 0,log=int(sys.argv[5]) if len(sys.argv)>5 else 1000)
