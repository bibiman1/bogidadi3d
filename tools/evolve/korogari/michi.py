# 転がり道をさがす。三つの石が、三分の一周期ずつおくれておなじ道を行くとき、ぶつからずに編める道。
# 石の芯の半径は 1。道は x=奇数ばんの波, y=cφ+偶数ばんの波(半周期で左右がひっくり返る)。
# 一周期転がって、石が元の向きにもどる大きさ s だけを残す。床にふれた跡どうしは、かならずどこかで交わる。そこで石が迷わない道をえらぶ。
# python3 michi.py 種 秒 はなれの下限 [始めの束.json] → michi-種.json。半分の人は決まりを変えて何度もためす
import numpy as np, json, sys, time; DM=2.15
from numba import njit
N=720; ph=np.arange(N)/N*2*np.pi
def curve(p,ph=ph):
    # p = [x の奇数ばん(1,3,5)の sin, cos … , y の偶数ばん(2,4,6)の sin, cos …, c]
    p=np.asarray(p); x=y=dx=dy=0
    for k in range(3):
        m=2*k+1; a,b=p[2*k],p[2*k+1]; x=x+a*np.sin(m*ph)+b*np.cos(m*ph); dx=dx+m*(a*np.cos(m*ph)-b*np.sin(m*ph))
        m=2*k+2; a,b=p[6+2*k],p[7+2*k]; y=y+a*np.sin(m*ph)+b*np.cos(m*ph); dy=dy+m*(a*np.cos(m*ph)-b*np.sin(m*ph))
    return x,y+p[12]*ph,dx,dy+p[12]
@njit(cache=True,fastmath=True)
def rolls(dx,dy,s,m):
    M=len(dx); R=np.eye(3); out=np.empty((M,3)); h=2*np.pi/M
    for i in range(m):
        out[i]=-R[2]; j=(i+1)%M; mx=(dx[i]+dx[j])/2*h*s; my=(dy[i]+dy[j])/2*h*s; th=np.sqrt(mx*mx+my*my); k=-my/th; l=mx/th; a=np.sin(th); b=np.cos(th)
        for c in range(3):
            p,q,r=R[0,c],R[1,c],R[2,c]; R[0,c]=(b+k*k*(1-b))*p+k*l*(1-b)*q+l*a*r; R[1,c]=k*l*(1-b)*p+(b+l*l*(1-b))*q-k*a*r; R[2,c]=-l*a*p+k*a*q+b*r
    return R,out
@njit(cache=True)
def mayoi(n,h,L):
    # 跡が交わる所で、石が迷わないゆとり。交わった相手の筋より、いまの向きのほうが、まっすぐ下に近いこと(角。小さいほうが悪い)
    M=len(n); w=1.0; t=np.empty((M,3)); hp=np.pi/2
    for i in range(M):
        v=n[(i+1)%M]-n[i-1]; t[i]=v/np.sqrt((v*v).sum())
    for i in range(M):
        ni=n[i]; ti=t[i]; e0=ni[1]*ti[2]-ni[2]*ti[1]; e1=ni[2]*ti[0]-ni[0]*ti[2]; e2=ni[0]*ti[1]-ni[1]*ti[0]
        for j in range(M):
            d=abs(i-j); d=min(d,M-d)
            if d*L/M<.8: continue
            g=ni[0]*n[j,0]+ni[1]*n[j,1]+ni[2]*n[j,2]
            if g<.989: continue
            a=np.arctan2(t[j,0]*e0+t[j,1]*e1+t[j,2]*e2,t[j,0]*ti[0]+t[j,1]*ti[1]+t[j,2]*ti[2])+h[i]
            a=(a+hp)%np.pi-hp; q=abs(a)-abs(h[i])
            if q<w: w=q
    return w
def mindist(x,y,dx,dy,s,n3=3):
    ds=np.hypot(dx,dy); w=ds*ds/np.maximum(dy,1e-3)          # 重い抵抗: 速さ ∝ くだりの割合
    t=np.concatenate([[0],np.cumsum((w+np.roll(w,-1))/2)]); T=t[-1]; t/=T; P=2*np.pi*(dy.mean())
    X=np.append(x,x[0]); Y=np.append(y,y[0]+P); q=np.arange(180)/180
    xa=np.interp(q,t,X); ya=np.interp(q,t,Y); u=q+1/3; xb=np.interp(u%1,t,X); yb=np.interp(u%1,t,Y)+(u>=1)*P-P/3
    return np.hypot(xa-xb,ya-yb).min()*s
Z=np.diag([-1.,1,1])
def toji(dx,dy,s): # 0 なら一周期で元の向き
    R,_=rolls(dx,dy,s,N//2); G=Z@R@Z@R; return np.array([G[2,1]-G[1,2],G[0,2]-G[2,0],G[1,0]-G[0,1]]),np.trace(G),R
def omega_x(dx,dy,s):
    R,_=rolls(dx,dy,s,N//2); return R[2,1]-R[1,2]
def omega_x(dx,dy,s):
    R,_=rolls(dx,dy,s,len(dx)//2); return R[2,1]-R[1,2]
P1=np.arange(240)/240*2*np.pi
def ten(c): return c["q"]-3*max(0,DM-c["D"])-3*max(0,.16-c["slope"])-.03*max(0,c["L"]-30)
def hyoka(p,ph=P1):
    x,y,dx,dy=curve(p,ph); M=len(ph); ds=np.hypot(dx,dy); L=ds.mean()*2*np.pi; sl=(dy/ds).min()
    if sl<.1: return None
    d1=mindist(x,y,dx,dy,1); lo=(DM-.25)/max(d1,1e-6); hi=33/L
    if lo>hi: return None
    S=np.linspace(lo,hi,max(3,int((hi-lo)*L/1.0)+2)); f=[omega_x(dx,dy,s) for s in S]; best=None; h=np.arctan2(dx,dy)
    for i in range(len(S)-1):
        if f[i]*f[i+1]<0:
            a,b,fa=S[i],S[i+1],f[i]
            for _ in range(30):
                m=(a+b)/2; g=omega_x(dx,dy,m)
                if g*fa>0: a=m
                else: b=m
            R,n=rolls(dx,dy,a,M); tr=np.trace(R)
            if tr<2.99: continue
            c=dict(p=[float(v) for v in p],s=float(a),L=float(L*a),D=float(d1*a),slope=float(sl),q=float(mayoi(n,h,L*a))); c["ten"]=ten(c)
            if best is None or c["ten"]>best["ten"]: best=c
    return best
if __name__=="__main__":
    seed=int(sys.argv[1]); sec=float(sys.argv[2]); DM=float(sys.argv[3]); r=np.random.default_rng(seed); T0=time.time(); out=[]
    tane=json.load(open(sys.argv[4])) if len(sys.argv)>4 else []
    while time.time()-T0<sec:
        pool=[]; t0=np.array(tane[int(len(tane)*r.random()**2)]["p"]) if tane else None; hiro=r.choice([.03,.06,.12])
        while len(pool)<24 and time.time()-T0<sec:
            p=r.normal(size=13)*np.array([0,.3,.12,.12,.05,.05,.35,.35,.12,.12,.05,.05,0]); p[0]=1; p[12]=r.uniform(.5,2.2)
            if tane: p=t0+(p-t0)*0+r.normal(size=13)*hiro*np.array([0,1,1,.6,.6,.3,.3,1,1,.6,.6,.3,.3])
            c=hyoka(p)
            if c and c["ten"]>-1.6: pool.append(c)
        sg=.05; last=-9; st=0
        for g in range(400):
            ok=0
            for _ in range(24):
                i,j,k=r.integers(len(pool),size=3); a=np.array(pool[i]["p"]); p=a+(np.array(pool[j]["p"])-np.array(pool[k]["p"]))*r.uniform(0,.9)+r.normal(size=13)*sg*r.choice([.02,.1,.4]); p/=p[0]; c=hyoka(p)
                if c and c["ten"]>pool[i]["ten"]: pool[i]=c; ok+=1
            b=max(c["ten"] for c in pool)
            if b>last+.002: last=b; st=0
            else: st+=1
            if st>40 or time.time()-T0>sec: break
        c=max(pool,key=lambda c:c["ten"]); d=hyoka(np.array(c["p"]),ph)
        print(int(time.time()-T0),g,{k:np.round(v,3).tolist() for k,v in c.items()},d and round(d["ten"],3),flush=True); out+=[d for d in (hyoka(np.array(c["p"]),ph) for c in pool) if d]; out.sort(key=lambda c:-c["ten"]); json.dump(out[:400],open(f"michi-{seed}.json","w"))
