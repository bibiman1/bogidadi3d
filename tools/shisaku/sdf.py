# 立体を「距離の式」で彫って、面に起こす。色・かげ(くぼみの暗さ)は頂点に焼きこむ
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
F=np.float32
def L(*a):
    s=0
    for v in a: s=s+v*v
    return np.sqrt(s)
def box(p,c,b,r=.05):
    q=[np.abs(p[i]-c[i])-(b[i]-r) for i in range(3)];return L(*[np.maximum(v,0) for v in q])+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def ell(p,c,r):
    q=[(p[i]-c[i])/r[i] for i in range(3)];k0=L(*q);k1=L(*[q[i]/r[i] for i in range(3)])+1e-6;return k0*(k0-1)/k1
def cap(p,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1;ba=np.subtract(b,a);h=sum((p[i]-a[i])*ba[i] for i in range(3))/max(1e-9,float(np.dot(ba,ba)));h=np.clip(h,0,1)
    return L(*[p[i]-a[i]-ba[i]*h for i in range(3)])-(r0+(r1-r0)*h)
def cyl(p,c,r,h,ax=1,e=.03):
    o=[i for i in range(3) if i!=ax];d=L(p[o[0]]-c[o[0]],p[o[1]]-c[o[1]])-r+e;w=np.abs(p[ax]-c[ax])-h+e
    return np.minimum(np.maximum(d,w),0)+L(np.maximum(d,0),np.maximum(w,0))-e
def poly(x,y,V):
    V=np.array(V,F);n=len(V);d=(x-V[0][0])**2+(y-V[0][1])**2;s=np.ones_like(x)
    j=n-1
    for i in range(n):
        ex,ey=V[j]-V[i];wx=x-V[i][0];wy=y-V[i][1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);bx=wx-ex*t;by=wy-ey*t;d=np.minimum(d,bx*bx+by*by)
        c1=y>=V[i][1];c2=y<V[j][1];c3=ex*wy>ey*wx;m=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(m,-s,s);j=i
    return s*np.sqrt(d)
def ext(d2,w,r=.03):
    a=d2+r;b=w+r;return np.minimum(np.maximum(a,b),0)+L(np.maximum(a,0),np.maximum(b,0))-r
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
U=np.minimum;I=np.maximum
rs=np.random.RandomState(7);NT=gaussian_filter(rs.rand(48,48,48),1.1,mode='wrap');NT=((NT-NT.mean())/NT.std()*.5).astype(F)
def ns(p,f,o=0):
    g=np.broadcast_arrays(*p);return map_coordinates(NT,[(g[i]*f+o*7.3+i*3.1)%48 for i in range(3)],order=1,mode='wrap').astype(F)
def mesh(f,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h,dtype=F) for i in range(3)];P=np.meshgrid(*ax,indexing='ij',sparse=True);D=np.broadcast_to(f(P),[len(a) for a in ax]).astype(F)
    if D.min()>=0: print('  thin',lo,hi,h,D.min());return mesh(f,lo,hi,h*.6)
    v,fc,n,_=marching_cubes(D,0,spacing=(h,h,h));v=v+np.array(lo,F)
    # 法線は、式から取りなおす
    e=h*.6;q=[v[:,i].astype(F) for i in range(3)];g=[]
    for i in range(3):
        a=list(q);a[i]=q[i]+e;b=list(q);b[i]=q[i]-e;g.append(f(a)-f(b))
    N=np.stack(g,1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    t=v[fc];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);
    if (fn*N[fc[:,0]]).sum()<0: fc=fc[:,::-1]
    return v.astype(F),N.astype(F),fc
class Model:
    def __init__(s): s.parts=[];s.occ=[]
    def add(s,f,lo,hi,h,col,rough=.8,em=0.,occ=True,jit=.05,mat=0):
        s.parts.append((f,lo,hi,h,col,rough,em,jit,mat))
        if occ: s.occ.append((f,np.array(lo)-.02,np.array(hi)+.02))
    def scene(s,q):
        d=np.full(q[0].shape,9.,F)
        for f,lo,hi in s.occ:
            m=np.ones(q[0].shape,bool)
            for i in range(3): m&=(q[i]>lo[i])&(q[i]<hi[i])
            if m.any(): d[m]=np.minimum(d[m],f([q[i][m] for i in range(3)]))
        return d
    def build(s,ground=0.,aok=1.):
        V=[];N=[];C=[];X=[];T=[];o=0;R=np.random.RandomState(3);dirs=R.normal(size=(18,3));dirs/=np.linalg.norm(dirs,axis=1,keepdims=True)
        for f,lo,hi,h,col,rough,em,jit,mat in s.parts:
            v,n,fc=mesh(f,lo,hi,h);q=[v[:,i] for i in range(3)]
            c=col(q,n) if callable(col) else np.tile(np.array(col,F),(len(v),1));c=c*(1+jit*ns(q,3.)[:,None]+jit*.6*ns(q,11.,2)[:,None])
            a=np.zeros(len(v),F)
            for d in dirs:
                w=np.sign(n@d)[:,None]*d;hit=np.zeros(len(v),F)
                for t in (.05,.13,.3,.62):
                    p=[(v[:,i]+n[:,i]*.02+w[:,i]*t).astype(F) for i in range(3)];dd=s.scene(p)
                    if ground is not None: dd=np.minimum(dd,p[1]-ground)
                    hit=np.maximum(hit,np.clip(1-dd/(t*.55),0,1)*(1-t*.75))
                a+=hit
            ao=np.clip(1-a/len(dirs)*1.15*aok,.06,1)
            V.append(v);N.append(n);C.append(np.clip(c,0,1));X.append(np.stack([ao,np.full(len(v),rough),np.full(len(v),em),np.full(len(v),mat/8.)],1));T.append(fc+o);o+=len(v)
        return [np.concatenate(k) for k in (V,N,C,X,T)]
