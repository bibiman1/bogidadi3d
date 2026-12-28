# 光でかく、たんぽぽの一生。u(0..1)を渡すと、[-L,L]^2 の明るさの絵(合計 1)を返す。最後は、ただの丸い光
import numpy as np
L=1.6
def ss(a,b,x):
    x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def grid(n):
    c=(np.arange(n)+.5)/n*2*L-L;return np.meshgrid(c,-c) # 上が +y
class E:
    def __init__(s,n):
        s.n=n;s.X,s.Y=grid(n);s.a=np.zeros((n,n))
    def seg(s,p,q,w0,w1,v):
        n=s.n;m=max(w0,w1)*3+.02;k=n/(2*L)
        i0,i1=[int(np.clip(f,0,n)) for f in ((min(p[0],q[0])-m+L)*k,(max(p[0],q[0])+m+L)*k+1)]
        j0,j1=[int(np.clip(f,0,n)) for f in ((L-max(p[1],q[1])-m)*k,(L-min(p[1],q[1])+m)*k+1)]
        if i1<=i0 or j1<=j0:return
        X=s.X[j0:j1,i0:i1];Y=s.Y[j0:j1,i0:i1];d=np.array(q)-p;l=d@d+1e-9
        t=np.clip(((X-p[0])*d[0]+(Y-p[1])*d[1])/l,0,1);w=w0+(w1-w0)*t
        r=np.hypot(X-p[0]-t*d[0],Y-p[1]-t*d[1])
        s.a[j0:j1,i0:i1]=np.maximum(s.a[j0:j1,i0:i1],v*np.exp(-(r/w)**2*1.2))
    def path(s,P,w,v):
        for i in range(len(P)-1):s.seg(P[i],P[i+1],w[i],w[i+1],v)
def stem(g,k):  # 茎。g はのび(0..1)
    t=np.linspace(0,1,14)*g;y=-1.22+1.72*t;x=.16*np.sin(t*2.6)-.02+.05*k*t*t
    return np.stack([x,y],1)
def leaf(e,ang,ln,v,sg):  # のこぎりの葉。まん中のすじは暗くぬく
    if ln<.03:return
    m=40;t=np.linspace(0,1,m);a=ang+sg*t*.7;st=ln/(m-1)
    x=np.cumsum(np.cos(a))*st-.02;y=-1.22+np.cumsum(np.sin(a))*st;P=np.stack([x,y],1)
    f=(t*4.6)%1;wd=ln*.17*np.sin(np.pi*np.clip(t*.86+.1,0,1))**.8*(.38+.62*(1-f))*np.minimum(1,(1-t)*9)
    for i in range(1,m-1):
        for q in(1,-1):
            b=a[i]+q*1.95;d=np.array([np.cos(b),np.sin(b)]);w=max(.009,st*.75);e.seg(P[i]+d*min(.018,wd[i]*.5),P[i]+d*wd[i],w,w,v)
RN=np.random.RandomState(5);NS=34
sa=np.arange(NS)*2.39996;sr=np.sqrt((np.arange(NS)+.5)/NS)
go=.735+.20*np.argsort(np.argsort(-np.cos(sa-.5)*sr+RN.rand(NS)*.5))/NS
def tane(e,p,a,l,v,w=1): # 綿毛のついた種ひとつ。p は種、a は毛の向き
    d=np.array([np.cos(a),np.sin(a)]);q=p+d*l;e.seg(p,p+d*l*.18,.017*w,.012*w,v);e.seg(p,q,.007,.006,v*.6)
    for k in np.linspace(-1.15,1.15,7):e.seg(q,q+.42*l*np.array([np.cos(a+k),np.sin(a+k)]),.0085,.006,v*.75)
def zu(u,n):
    e=E(n);g=ss(.05,.36,u);k=ss(.3,.7,u);v=1.
    fade=1-ss(.90,.985,u)
    P=stem(max(g,.012),k);top=P[-1]
    if fade>0:
        e.path(P,np.full(len(P),.021),v*fade)
        for ang,ln,sg,t0 in((2.55,.92,-1,.06),(.55,.92,1,.09),(1.98,.70,-1,.14),(1.12,.66,1,.17)):
            leaf(e,ang-sg*.25*(1-ss(t0,t0+.2,u)),ln*ss(t0,t0+.22,u),.62*fade,-sg*.6)
    # はじめは、種がひとつ
    s0=1-ss(.04,.13,u)
    if s0>0:tane(e,np.array([-.02,-1.2+.0*u]),np.pi/2+.1,.5*(.35+.65*s0),1.*s0+.0,1.5)
    # つぼみ、花
    op=ss(.36,.47,u)*(1-ss(.545,.60,u));bd=ss(.22,.34,u)*(1-ss(.62,.68,u))
    if bd>0:
        for q in np.linspace(-1,1,5):e.seg(top,top+bd*np.array([q*.05,.17]),.03*bd,.012,.8)
    if op>0:
        for ring,(R,m) in enumerate(((.50,26),(.37,20),(.22,13))):
            for i in range(m):
                a=(i+.5*ring)/m*2*np.pi;r=R*(.35+.65*op);d=np.array([np.cos(a),np.sin(a)])
                sp=np.array([d[0]*op,d[1]*(.25+.75*op)+.55*(1-op)]);e.seg(top+sp*.07,top+sp*r,.011,.019,(1.0-.22*ring)*min(1,op*1.6))
    # 綿毛
    fl=ss(.615,.70,u)
    if fl>0:
        for i in range(NS):
            t=max(0,(u-go[i])/.2);a=sa[i];r=sr[i]
            if t<=0:
                p=top+.05*np.array([np.cos(a),np.sin(a)]);
                tane(e,p,a,(.14+.32*r)*fl,.8*fl)
            else:
                p=top+.05*np.array([np.cos(a),np.sin(a)])+np.array([(1.3+.35*np.sin(i*2.3))*t+1.0*t*t,(.35+.75*np.sin(sa[i]*3))*t+.10*np.sin(9*t+i)])
                b=(a+np.pi)%(2*np.pi)-np.pi;b=b+(1.15-b)*ss(0,.35,t)
                f=min(1,max(0,1.5-np.hypot(*p))/.25)*fade
                if f>0:tane(e,p,b,(.14+.32*r)*(1-.25*ss(0,.4,t)),.95*f)
    return e.a
def hikari(u,n):
    a=zu(u,n);X,Y=grid(n);r=np.hypot(X,Y)
    base=.055*(1-ss(1.25,1.58,r));disc=1-ss(.985,1.015,r)
    a=a*3+base;a/=a.sum();d=disc/disc.sum();m=ss(.93,1.,u);return a*(1-m)+d*m
if __name__=='__main__':
    from PIL import Image
    U=np.linspace(0,1,18);F=[]
    for u in U:
        a=hikari(u,256);F.append(np.uint8(255*np.clip(a*256*256/14,0,1)**.6))
    Image.fromarray(np.vstack([np.hstack(F[i:i+6]) for i in(0,6,12)])).save('/tmp/k/e.png')
