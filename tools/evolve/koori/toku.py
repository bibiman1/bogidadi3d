# 明るさの絵 → 日の光をその絵にまげる、氷の表の高さ。最適な運び方(光を、一番短く動かして配る)を解く
# 出る物は φ。光は x から ∇φ(x) へ行く。高さは h=(φ-|x|²/2)/(まげる力×机までの遠さ)
# 先に lt.c を /tmp/k/lt.so に作る。N=512 python3 toku.py 121 /tmp/k/b.npy(二つの芯で五分ほど)。始めの試しは N=256 で六枚、三秒
import numpy as np,ctypes,sys,os
from scipy.fft import dctn,idctn
from scipy.ndimage import gaussian_filter,map_coordinates
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import e as E
lib=ctypes.CDLL('/tmp/k/lt.so');P=ctypes.POINTER(ctypes.c_double)
n=int(os.environ.get('N',256));L=E.L;H=2*L/n;X,Y=E.grid(n);Yr=-Y # 行が下へ行くほど +
src=1-E.ss(.99,1.01,np.hypot(X,Y));src/=src.sum();src=src*.9995+.0005/n**2
w=2*np.pi*0;k=np.arange(n);la=(2-2*np.cos(np.pi*k/n));LA=la[:,None]+la[None];LA[0,0]=1
def ct(f):
    o=np.empty_like(f);lib.ct(f.ctypes.data_as(P),o.ctypes.data_as(P),n,ctypes.c_double(H));return o
def push(mu,phi): # 点 x の重さを x-∇phi へ配る(ますの四すみで、二とおりの一次の配り)
    gy,gx=np.gradient(phi,1.);s=1/H**2
    j,i=np.mgrid[:n,:n];tx=np.clip(i-gx*s,0,n-1.001);ty=np.clip(j-gy*s,0,n-1.001)
    a=tx.astype(int);b=ty.astype(int);fx=tx-a;fy=ty-b;q=b*n+a
    r=np.zeros(n*n)
    for d,wt in((0,(1-fx)*(1-fy)),(1,fx*(1-fy)),(n,(1-fx)*fy),(n+1,fx*fy)):r+=np.bincount((q+d).ravel(),(wt*mu).ravel(),n*n)
    return r.reshape(n,n)
def pois(r):
    f=dctn(r,norm='ortho')/LA;f[0,0]=0;return idctn(f,norm='ortho')
def ot(mu,nu,it=60,s0=None):
    # max ∫φμ+∫ψν、φ=ψ^c(行ったり来たり法)
    psi=np.zeros((n,n));phi=np.zeros((n,n));sg=(s0 or 6.)/1
    J=-1e9
    for t in range(it):
        for sd in(0,1):
            a,b=(mu,nu) if sd else (nu,mu)
            if sd: # phi を主に
                psi=ct(phi);r=mu-push(nu,psi);d=pois(r)
                phi=phi+sg*d*H*H/ M; 
                psi=ct(phi);phi=ct(psi)
            else:
                phi=ct(psi);r=nu-push(mu,phi);d=pois(r)
                psi=psi+sg*d*H*H/M
                phi=ct(psi);psi=ct(phi)
        j=(phi*mu).sum()+(psi*nu).sum()
        if j<J-1e-9:sg*=.7
        J=max(J,j)
    return phi,np.abs(nu-push(mu,phi)).sum()
M=1./n**2*4 # 明るい所の濃さのめやす
def one(u):
    nu=E.hikari(u,n);nu=gaussian_filter(nu,.6);nu/=nu.sum();nu=nu*.999+.001/n**2;nu/=nu.sum()
    phi,er=ot(src,nu,int(os.environ.get('IT',60)));return phi,er
if __name__=='__main__':
    K=int(sys.argv[1]);U=np.linspace(0,1,K)
    with Pool(2) as p:R=p.map(one,U,1)
    print('ずれ',' '.join('%.2f'%r[1] for r in R));np.save(sys.argv[2],np.array([r[0] for r in R],np.float32))
    from PIL import Image
    F=[np.uint8(255*np.clip(gaussian_filter(push(src,r[0]),.5)*n*n/14,0,1)**.6) for r in R]
    while len(F)%6:F.append(F[-1]*0)
    Image.fromarray(np.vstack([np.hstack(F[i:i+6]) for i in range(0,len(F),6)])).save('/tmp/k/ot.png')
