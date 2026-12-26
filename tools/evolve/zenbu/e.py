# 板ときーの絵を、向きごとに焼く。ななめ上から見た平行投影。床の奥行きは sin(見おろす角) 倍に縮む
import numpy as np
from PIL import Image
P=np.radians(54);C=128;SS=2;w=int(C*1.3);h=int(C*1.3)
f=np.array([0,np.cos(P),-np.sin(P)]);up=np.array([0,np.sin(P),np.cos(P)])  # x 右、y 奥、z 上
L=np.array([-.45,.35,.95]);L/=np.linalg.norm(L)
rng=np.random.default_rng(3);PH=rng.random((14,3))*6;FR=rng.normal(0,1,(14,3))*np.linspace(5,16,14)[:,None]
def deko(p):return sum(np.sin(p@FR[i]+PH[i][0]) for i in range(14))/14
def rbox(p,b,r):
    q=np.abs(p)-np.array(b)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def ell(p,r):
    r=np.array(r);a=np.linalg.norm(p/r,axis=-1);b=np.linalg.norm(p/(r*r),axis=-1);return a*(a-1)/(b+1e-9)
def cyl(p,c,ax,r,l):
    q=p-c;t=q@ax;d=np.stack([np.linalg.norm(q-t[...,None]*ax,axis=-1)-r,np.abs(t)-l],-1);return np.linalg.norm(np.maximum(d+.012,0),axis=-1)+np.minimum((d+.012).max(-1),0)-.012
def rot(p,a):c,s=np.cos(a),np.sin(a);return np.stack([p[...,0]*c+p[...,1]*s,-p[...,0]*s+p[...,1]*c,p[...,2]],-1)
def ita(a,iro):
    def d(p):
        q=rot(p,a);A=rbox(q-[0,0,.2],[.57,.055,.17],.05)+deko(p)*.006;B=np.linalg.norm(q[...,:2],axis=-1)-.085;B=np.maximum(B,np.abs(q[...,2]-.22)-.22);B=np.linalg.norm(np.maximum(np.stack([np.linalg.norm(q[...,:2],axis=-1)-.06,np.abs(q[...,2]-.21)-.19],-1),0),axis=-1)-.03;return np.stack([A,B],-1)
    return d,[iro,(.93,.80,.55)]
def kii(a):
    F=np.array([1,0,0]) # q では、前が +x
    def d(p):
        q=rot(p,a);k=q-[0,0,.165];A=ell(k,[.235,.285,.165])*.9+deko(p)*.004
        e=[np.linalg.norm(k-[.185,s*.125,.075],axis=-1)-.024 for s in(-1,1)];n=np.array([.92,0,.38]);n=n/np.linalg.norm(n);N=cyl(k,np.array([.205,0,.045]),n,.062,.05);return np.stack([A,np.minimum(*e),N],-1)
    return d,[(.97,.93,.83),(.05,.04,.04),(.96,.55,.16)]
def yaku(o):
    D,cs=o;W,H=w*SS,h*SS;X,Y=np.meshgrid((np.arange(W)+.5-W/2)/(C*SS),(H*.62-np.arange(H)-.5)/(C*SS))
    # 画面の y は、床の y*sinP + z*cosP
    p=np.stack([X,Y*up[1],Y*up[2]],-1)-f*2.;t=np.zeros(X.shape);hit=np.zeros(X.shape,bool)
    for _ in range(70):
        q=p+f*t[...,None];s=D(q).min(-1);hit=s<.002;t=np.where(hit|(t>4),t,t+s*.8)
    q=p+f*t[...,None];hit&=q[...,2]>-.02;e=.004;g=np.stack([D(q+e*v).min(-1)-D(q-e*v).min(-1) for v in np.eye(3)],-1);n=g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
    col=np.array(cs)[D(q).argmin(-1)]
    def kage(q0):
        m=np.ones(q0.shape[:2]);u=np.full(q0.shape[:2],.03)
        for _ in range(26):s=D(q0+L*u[...,None]).min(-1);m=np.minimum(m,np.clip(s*9/u+.02,0,1));u+=np.clip(s,.015,.1)
        return m
    ao=np.clip(.45+D(q+n*.09).min(-1)/.09*.55,0,1);df=np.clip(n@L,0,1)*kage(q+n*.01);H_=np.clip(n@((L-f)/np.linalg.norm(L-f)),0,1)**30*.12
    c=col*(ao*(.42+.12*n[...,2])*np.array([.92,.96,1.05])[:,None,None].transpose(1,2,0)+df[...,None]*.72*np.array([1.06,1,.9]) if False else (ao*(.42+.12*n[...,2]))[...,None]*np.array([.92,.96,1.05])+df[...,None]*.72*np.array([1.06,1,.9]))+H_[...,None]
    # 床に落ちる影
    fl=np.stack([X,Y/up[1],np.zeros_like(X)],-1);sh=(1-kage(fl+[0,0,.002]))*.42;sh=np.maximum(sh,np.clip(1-D(fl).min(-1)/.07,0,1)*.38)
    a=np.where(hit,1,sh);c=np.where(hit[...,None],np.clip(c,0,1),np.array([.18,.09,.04]));o=np.concatenate([c*a[...,None],a[...,None]],-1).reshape(h,SS,w,SS,4).mean((1,3));o[...,:3]/=np.maximum(o[...,3:],1e-4);return (np.clip(o,0,1)*255).astype(np.uint8)
import sys;out=sys.argv[1];n=24
R=np.zeros((h*5,w*12,4),np.uint8)
for i in range(n):
    a=np.pi*i/n;R[h*(i//12):h*(i//12+1),w*(i%12):w*(i%12+1)]=yaku(ita(a,(.74,.30,.20)));r=2+i//12;R[h*r:h*(r+1),w*(i%12):w*(i%12+1)]=yaku(ita(a,(.22,.42,.60)))
for i in range(12):R[h*4:,w*i:w*(i+1)]=yaku(kii(2*np.pi*i/12))
Image.fromarray(R).save(out,quality=88);print(R.shape,'一こま',w,h)
b=Image.new('RGBA',(R.shape[1],R.shape[0]),(222,196,150,255));b.alpha_composite(Image.fromarray(R));b.convert('RGB').resize((R.shape[1]//2*1,R.shape[0]//2)).save('/tmp/look/e.jpg')
