# 池の底をけずる。python3 ike.py 出力.npz 分 [つづきから.npz]
import numpy as np,ctypes,time,sys,json; from numpy.ctypeslib import ndpointer as nd; from scipy.ndimage import gaussian_filter as gf; from concurrent.futures import ThreadPoolExecutor as TP
import te
C=ctypes.CDLL("/tmp/nami.so"); F=nd(np.float32,flags="C"); i=ctypes.c_int; f=ctypes.c_float
C.mae.argtypes=[i,i,i,F,F,F,f,F,F,F]; C.ushiro.argtypes=[i,i,i,F,F,F,f,F,F,i,i,i,i,i,F,F]
W,H,T,DT,EV,G,GX,GY=128,224,1200,.6,4,88,20,14; D2=DT*DT; UKI=[(26,168),(64,168),(102,168),(26,202),(64,202),(102,202)]; RU=5; HMIN=.2; K=6
yy,xx=np.mgrid[:H,:W].astype(np.float32); kx=np.abs(xx-63.5)-(63.5-3-22); ky=np.abs(yy-111.5)-(111.5-3-22)
KISHI=np.hypot(np.maximum(kx,0),np.maximum(ky,0))+np.minimum(np.maximum(kx,ky),0)-22  # 岸までの遠さ(中は負)
MIZU=KISHI<0; SG=(.0012+.03*np.clip(1+KISHI/5,0,1)**2).astype(np.float32)
NAMI=1.8; t=(np.arange(T)-9)*DT; ST=(-t/NAMI*np.exp(-t*t/2/NAMI**2+.5)).astype(np.float32); ST[24:]=0
SRC=[]
for x,y in UKI: m=np.clip(RU+.5-np.hypot(xx-x,yy-y),0,1).astype(np.float32); SRC.append(m/m.sum())
def fukasa(th): return HMIN+(1-HMIN)/(1+np.exp(-gf(th,1.3,mode="nearest")*3))
def men(h): 
    h=h.astype(np.float32); a=np.zeros_like(h); b=np.zeros_like(h); a[:,:-1]=(h[:,1:]+h[:,:-1])/2*(MIZU[:,1:]&MIZU[:,:-1]); b[:-1]=(h[1:]+h[:-1])/2*(MIZU[1:]&MIZU[:-1]); return a,b
U=[np.zeros((T+1,H*W),np.float32) for _ in range(K)]; ex=TP(2)
def nagasu(h):
    a,b=men(h); list(ex.map(lambda k:C.mae(W,H,T,a,b,SG,D2,SRC[k],ST,U[k]),range(K))); return a,b
def kiku(k): return U[k].reshape(T+1,H,W)[EV::EV,GY:GY+G,GX:GX+G].reshape(T//EV,G*G)
def son(h,X,Y,A=3.,grad=True): # 損としくじりのかたむき
    a,b=nagasu(h); w=[kiku(k) for k in range(K)]; y=[q@X.T for q in w]; E=np.stack([(q*q).sum(0) for q in y])+1e-20; z=A*np.log(E); z-=z.max(0); p=np.exp(z); p/=p.sum(0); n=X.shape[0]; L=-np.log(p[Y,np.arange(n)]+1e-9).mean(); ok=(E.argmax(0)==Y)
    if not grad: return L,ok,E
    d=p.copy(); d[Y,np.arange(n)]-=1; d=d*np.where(Y==3,1.6,1.)*A/E/n; GA=[np.zeros_like(a) for _ in range(K)]; GB=[np.zeros_like(a) for _ in range(K)]
    def g(k): C.ushiro(W,H,T,a,b,SG,D2,U[k],np.ascontiguousarray((2*y[k]*d[k])@X,np.float32),EV,GX,GY,G,G,GA[k],GB[k])
    list(ex.map(g,range(K))); ga=sum(GA)*(MIZU&np.roll(MIZU,-1,1)); gb=sum(GB)*(MIZU&np.roll(MIZU,-1,0)); gh=ga/2+gb/2; gh[:,1:]+=ga[:,:-1]/2; gh[1:]+=gb[:-1]/2; return L,ok,gh
def taba(n,r):
    Y=r.integers(0,K,n); return np.stack([te.e(te.fure(te.kaku(k,r),r),r).ravel() for k in Y]),Y
def soto(p,r,m=3): # 知らない手の絵。場所と大きさを m とおり
    J=json.load(open(p)); X=[];Y=[]
    for k,n in enumerate(te.NA):
        for S in J[n]:
            for _ in range(m): X.append(te.e(S,r).ravel()); Y.append(k)
    return np.stack(X),np.array(Y)
if __name__=="__main__":
    out,mi=sys.argv[1],float(sys.argv[2]); r=np.random.default_rng(int(time.time())); t0=time.time(); th=np.load(sys.argv[3])["th"]*.6 if len(sys.argv)>3 else r.normal(0,1.2,(H,W)); m=np.zeros_like(th); v=np.zeros_like(th); it=0
    XT,YT=taba(300,np.random.default_rng(5)); XS,YS=soto("hoka1.json",np.random.default_rng(6))
    def shi(): L,o,_=son(fukasa(th),np.r_[XT,XS],np.r_[YT,YS],grad=False); return round(float(L),3),round(o[:300].mean(),3),round(o[300:].mean(),3),[round(o[300:][YS==k].mean(),2) for k in range(K)]
    with TP(1) as mk:
        nx=mk.submit(taba,384,r)
        while time.time()-t0<mi*60:
            X,Y=nx.result(); nx=mk.submit(taba,384,r); h=fukasa(th); L,ok,gh=son(h,X,Y); s=(h-HMIN)/(1-HMIN); gt=gf(gh*(1-HMIN)*s*(1-s)*3,1.3,mode="nearest"); it+=1; m=.9*m+.1*gt; v=.99*v+.01*gt*gt; fr=(time.time()-t0)/mi/60; th-=.06*min(1,1.6*(1-fr)+.04)*(m/(1-.9**it))/(np.sqrt(v/(1-.99**it))+1e-9)
            if it%25==1: print(it,int(time.time()-t0),"まなび",round(float(L),3),round(ok.mean(),3),"しらない(損,自分の手,ほかの手)",*shi(),flush=True); np.savez(out,th=th,h=h)
    print("おわり",it,*shi()); np.savez(out,th=th,h=fukasa(th))
