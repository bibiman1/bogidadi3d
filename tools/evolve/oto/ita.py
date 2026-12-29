# python3 ita.py 120 7 700 出す.npz .03 .25 (目の数、波の長さ(ます)、回す数、出す所、おとろえ、いちばんうすい所)。絵は e.py。そのあと dasu.py → tashikame.js、tomeru.py、oto.js。九分ほど。粗く試すなら 64 8 200
# 音ごとの砂の絵を渡すと、その音を鳴らした時だけその絵に砂が集まる、一枚の板(厚みの地図)を返す。
# うすい板のゆれの式(Kirchhoff、まわりは自由)。板は二つのピンで上下にゆすられる。
import numpy as np,sys,time,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.ndimage import gaussian_filter as gf
import e
N=int(sys.argv[1]);W0=float(sys.argv[2]);IT=int(sys.argv[3]);out=sys.argv[4];ETA=float(sys.argv[5]);LO=float(sys.argv[6]) if len(sys.argv)>6 else .35
ini=sys.argv[7] if len(sys.argv)>7 else None;SM=1.2;NU=.3
SEMI=[0,2,4,5,7,9];OM=[2**(s/12) for s in SEMI]
n=N*N;ix=np.arange(n).reshape(N,N) # [y,x] y=0 が下
def op(st,ys,xs):
    r=[];c=[];v=[];Y,X=np.meshgrid(ys,xs,indexing='ij');rows=ix[Y,X].ravel()
    for dy,dx,a in st: r.append(rows);c.append(ix[Y+dy,X+dx].ravel());v.append(np.full(rows.size,a))
    return sp.csr_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),(n,n))
I=np.arange(1,N-1);A=np.arange(N);F=np.arange(N-1)
Bx=op([(0,-1,1),(0,0,-2),(0,1,1)],A,I);By=op([(-1,0,1),(0,0,-2),(1,0,1)],I,A);Bt=op([(0,0,1),(1,1,1),(0,1,-1),(1,0,-1)],F,F)
def Kf(D): # エネルギー D/2[(1-ν)(xx²+yy²)+ν(xx+yy)²+2(1-ν)xy²]
    d=sp.diags(D);S=Bx+By
    return (1-NU)*(Bx.T@d@Bx+By.T@d@By)+NU*(S.T@d@S)+2*(1-NU)*(Bt.T@d@Bt)
def dK(l,w):
    S=Bx+By;return (1-NU)*((Bx@l)*(Bx@w)+(By@l)*(By@w))+NU*(S@l)*(S@w)+2*(1-NU)*(Bt@l)*(Bt@w)
lam=float(W0);k=2*np.pi/lam;base=k*k*.65**1  # 厚み .65 の所で波の長さが lam ます(いちばん低い音)
PX=round(N*.07);pin=[int(ix[3,PX]),int(ix[3,N-1-PX])];f=np.zeros(n,complex);f[pin]=1 # 板の下の両はしを、二本の棒で同じにゆする
T=[np.maximum(gf(e.frog(k,N)[::-1],.4),0).ravel() for k in range(6)]
Q=[t/t.sum() for t in T];EPS=.003;TAU=.35
from scipy.ndimage import distance_transform_edt as dt
WI=[];WO=[]
for t in T:
    q=t.reshape(N,N);th_=dt(q>.5);from scipy.ndimage import maximum_filter as mf
    loc=mf(th_,size=max(3,N//12));wi=q*(1+1.5*(loc<N*.045));do=dt(q<=.5);from scipy.ndimage import binary_fill_holes as fh;wo=(1-q)*(1+1.5*np.exp(-(do/(N*.04))**2)+4*(fh(q>.5)&(q<.5)))
    WI.append((wi/wi.sum()).ravel());WO.append((wo/wo.sum()).ravel())
GR=.011*N # 砂つぶの大きさ。つぶは、のっている所のゆれの平均を受ける
bl=lambda a:gf(a.reshape(N,N),GR,mode='reflect').ravel()
def one(h,k,grad=True):
    w2=(base*OM[k])**2;D=h**3*(1+1j*ETA)
    A_=(Kf(D)-w2*sp.diags(h)).tocsc();lu=sl.splu(A_,permc_spec='MMD_AT_PLUS_A',options=dict(SymmetricMode=True),diag_pivot_thresh=.01);w=lu.solve(f)
    a=bl(np.abs(w)**2);m=a.mean();u=a/m;l=np.log(u+EPS);t=T[k];wi=WI[k];wo=WO[k]
    lo,hi=-5.,3.
    for _ in range(24): # しきい(砂が跳ねはじめる強さ)は、音の大きさで合わせられるので、いちばんよい所をえらぶ
        c=(lo+hi)/2;sg=1/(1+np.exp(-(l-c)/TAU));d=(wo*(1-sg)).sum()-(wi*sg).sum()
        if d>0:hi=c
        else:lo=c
    z=(l-c)/TAU;L=(wi*np.logaddexp(0,z)).sum()+(wo*np.logaddexp(0,-z)).sum();sg=1/(1+np.exp(-z))
    if not grad:return L,w,c
    gu=(wi*sg-wo*(1-sg))/TAU/(u+EPS);ga=bl(gu/m-(gu*u).sum()/(m*n))
    la=lu.solve(ga*np.conj(w));gh=-2*np.real(dK(la,w)*3*h**2*(1+1j*ETA)-w2*la*w)
    return L,gh,l-c
if __name__=='__main__':
    rng=np.random.default_rng(1);th=gf(rng.normal(size=(N,N)),2)*2 if not ini else np.load(ini)['th'];th=(th+th[:,::-1])/2
    m=np.zeros((N,N));v=np.zeros((N,N));t0=time.time()
    from concurrent.futures import ThreadPoolExecutor;ex=ThreadPoolExecutor(2)
    for it in range(IT):
        s=1/(1+np.exp(-gf(th,SM)));h=(LO+(1-LO)*s).ravel()
        R=list(ex.map(lambda k:one(h,k),range(6)));Ls=np.array([r[0] for r in R]);wt=np.exp((Ls-Ls.mean())*6);wt/=wt.sum()
        g=sum(a*r[1] for a,r in zip(wt,R)).reshape(N,N)*(1-LO)*s*(1-s);g=gf(g,SM);g=(g+g[:,::-1])/2 # 左右おなじ板
        m=.9*m+.1*g;v=.99*v+.01*g*g;lr=.12*min(1,(IT-it)/(IT*.4)+.05);th=th-lr*(m/(1-.9**(it+1)))/(np.sqrt(v/(1-.99**(it+1)))+1e-9)
        if it%10==0 or it==IT-1:
            ins=[float((r[2][T[k]>.5]<0).mean()) for k,r in enumerate(R)];print(it,round(time.time()-t0),'L',Ls.round(3),'中で止まる',np.round(ins,2),'外で止まる',np.round([float((r[2][T[k]<.1]<0).mean()) for k,r in enumerate(R)],2),flush=True)
            np.savez(out,h=h.reshape(N,N),th=th,P=np.array([r[2] for r in R]).reshape(6,N,N),L=Ls)
