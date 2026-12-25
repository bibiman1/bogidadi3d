import json,sys
from sdf import *
OUT=[];META={}
import ctypes
_d=ctypes.CDLL('./dec.so').dec
def dec(V,N,C,X,T,n):
    T=np.ascontiguousarray(T,dtype=np.int32).copy();V=np.ascontiguousarray(V,F);c=np.ascontiguousarray(C,F);p=lambda a:a.ctypes.data_as(ctypes.c_void_p);m=_d(p(V),p(c),len(V),p(T),len(T),n);T=T[:m];u,i=np.unique(T,return_inverse=True);return V[u],N[u],C[u],X[u],i.reshape(-1,3)
TG=dict(ki=5000,car=48000,pine0=20000,pine1=17000,pinefar=2200,bare=9000,house=90000)
def save(name,M,**k):
    V,N,C,X,T=M.build(**k);V,N,C,X,T=dec(V,N,C,X,T,TG.get(name,20000));lo=V.min(0);hi=V.max(0);s=(hi-lo).max()
    q=np.round((V-lo)/s*65535).astype(np.uint16);n=np.round(N*127).astype(np.int8);c=np.round(np.sqrt(C)*255).astype(np.uint8);x=np.round(np.clip(X,0,1)*255).astype(np.uint8)
    B=np.zeros(len(V),dtype=[('p','<u2',4),('n','i1',4),('c','u1',4),('x','u1',4)]);B['p'][:,:3]=q;B['n'][:,:3]=n;B['c'][:,:3]=c;B['x']=x
    META[name]=dict(lo=lo.tolist(),s=float(s),nv=len(V),ni=T.size);OUT.append((name,B.tobytes(),T.astype(np.uint32).tobytes()));print(name,len(V),len(T),flush=True)
def lin(h): return (np.array([(h>>16)&255,(h>>8)&255,h&255])/255.)**2.2
SNOW=lin(0xf4f7fb)
# ---- きー: つぶれた饅頭。耳も手足もない。黒い点の目、つぶれた円柱の橙の鼻 ----
def ki(col=0xf7e6b4,nose=0xf0863a):
    M=Model();body=lambda p:sm(ell(p,(0,.64,0),(1.0,.66,.98)),I(ell(p,(0,.42,0),(.93,.44,.91)),.02-p[1]),.12)+ns(p,1.3)*.006
    M.add(body,(-1.1,-.06,-1.1),(1.1,1.4,1.1),.033,lin(col),.62,jit=.02,mat=1)
    M.add(lambda p:I(L(p[0]/1.62,p[1]-.62)-.085,np.abs(p[2]-1.0)-.13)*.8-.035,(-.3,.4,.7),(.3,.85,1.25),.018,lin(nose),.5,jit=.02,mat=1)
    for s in(-1,1): M.add(lambda p,s=s:ell(p,(s*.5,.65,.842),(.07,.075,.05)),(s*.5-.12,.55,.7),(s*.5+.12,.82,.95),.011,lin(0x050404),.08,jit=0,occ=False,mat=7)
    return M
save('ki',ki(),ground=0.,aok=.9)
# ---- 車: 角ばった古いハッチバック。前は +x ----
def car():
    M=Model();W=.86
    prof=[(-2.05,.36),(-2.12,.78),(-1.98,1.08),(-1.62,1.62),(-1.42,1.7),(.12,1.72),(.3,1.66),(.98,1.09),(1.98,.95),(2.12,.82),(2.12,.36)]
    def wid(y): return W-np.clip(y-1.02,0,1)*.27
    def shell(p):
        z=np.abs(p[2]);d=ext(poly(p[0],p[1],prof)*.97,z-wid(p[1]),.09);return d
    def arch(p): return U(L(p[0]-1.32,p[1]-.36)-.43,L(p[0]+1.28,p[1]-.36)-.43)
    def body(p): 
        d=I(shell(p),-I(arch(p),.5-np.abs(p[2])))
        for x in(-.62,.42): d=I(d,-I(I(np.abs(p[0]-x)-.012,np.abs(p[2])*-1+.72),I(p[1]-1.07,.5-p[1])))   # とびらの線
        d=I(d,-I(I(np.abs(p[2])-.66,np.abs(np.abs(p[2])-.6)-.012),I(1.05-p[0],p[0]-1.9))) # ボンネットのすじ
        return d+ns(p,1.6)*.006
    cream=lin(0xf3e4ae);M.add(body,(-2.3,.2,-1),(2.3,1.85,1),.026,cream,.38,jit=.03,mat=2)
    sh2=lambda p:shell(p)-.014
    def glass(q2,cond): return lambda p:I(sh2(p),I(poly(p[0],p[1],q2),cond(p)))
    side=lambda p:.3-np.abs(p[2]);G=lin(0x35586a)
    for q in([(-.56,1.12),(-.56,1.58),(.12,1.6),(.36,1.52),(.74,1.12)],[(-1.52,1.14),(-1.3,1.56),(-.68,1.58),(-.68,1.12)]): M.add(glass(q,side),(-1.7,1.05,-1),(.95,1.7,1),.014,G,.08,occ=False,jit=.02,mat=3)
    front=lambda p:np.abs(p[2])-(.62-.18*np.clip((p[1]-1.1)/.5,0,1))
    M.add(glass([(.36,1.66),(.28,1.5),(.8,1.1),(1.05,1.12)],front),(.2,1.05,-.8),(1.1,1.72,.8),.028,G,.08,occ=False,jit=.02,mat=3)
    M.add(glass([(-2.1,1.16),(-1.8,1.14),(-1.5,1.58),(-1.7,1.6)],front),(-2.1,1.08,-.8),(-1.45,1.66,.8),.028,G,.08,occ=False,jit=.02,mat=3)
    D=lin(0x24242b)
    for x0,x1 in((1.98,2.24),(-2.24,-1.98)): M.add(lambda p,a=(x0+x1)/2:box(p,(a,.5,0),(.13,.13,.9),.06)+ns(p,2)*.006,(x0-.08,.3,-1),(x1+.08,.72,1),.03,D,.6)
    M.add(lambda p:I(sh2(p)-.012,np.abs(p[1]-.72)-.035),(-2.2,.62,-1),(2.2,.82,1),.028,D,.6,occ=False)  # わきのモール
    M.add(lambda p:box(p,(2.1,.8,0),(.05,.1,.5),.02)-.004*np.sin(p[1]*90),(1.95,.65,-.6),(2.2,.95,.6),.022,D,.5)
    for s in(-1,1):
        M.add(lambda p,s=s:box(p,(2.1,.8,s*.62),(.06,.095,.115),.03),(1.95,.65,s*.62-.2),(2.22,.95,s*.62+.2),.02,lin(0xfff0c4),.15,em=.55,jit=0)
        M.add(lambda p,s=s:box(p,(2.06,.8,s*.79),(.07,.09,.05),.02),(1.9,.65,s*.79-.1),(2.2,.95,s*.79+.1),.016,lin(0xf08a1c),.2,em=.12,jit=0)
        M.add(lambda p,s=s:box(p,(-2.06,.88,s*.7),(.06,.13,.13),.03),(-2.25,.68,s*.7-.2),(-1.9,1.1,s*.7+.2),.02,lin(0xc8281c),.2,em=.35,jit=0)
        M.add(lambda p,s=s:sm(box(p,(.72,1.2,s*.98),(.06,.075,.1),.035),cap(p,(.72,1.12,s*.8),(.72,1.16,s*.95),.03),.04),(.6,1.05,s*.95-.2),(.85,1.32,s*.95+.2),.02,D,.5)
        for x in(1.32,-1.28):
            c=(x,.36,s*.74);M.add(lambda p,c=c:I(cyl(p,c,.36,.13,2,.05),-cyl(p,(c[0],c[1],c[2]+s*.14),.22,.05,2,.02)),(x-.45,-.05,c[2]-.2),(x+.45,.8,c[2]+.2),.028,lin(0x1a1a1e),.85)
            def hub(p,c=c): a=np.arctan2(p[1]-c[1],p[0]-c[0]);return cyl(p,(c[0],c[1],c[2]+s*.075),.215,.035,2,.02)+.012*np.cos(a*8)*np.clip(L(p[0]-c[0],p[1]-c[1])*8-.5,0,1)
            M.add(hub,(x-.3,.05,c[2]-.2),(x+.3,.68,c[2]+.2),.018,lin(0x9a98a4),.3,jit=.03,mat=2)
    M.add(lambda p:I(sm(ell(p,(-.62,1.74,0),(1.0,.2,.66)),ell(p,(-.95,1.8,.1),(.55,.2,.45)),.15)+ns(p,1.6)*.035,1.66-p[1]),(-1.75,1.6,-.8),(.5,2.1,.8),.034,SNOW,.9,jit=.01,mat=4)
    M.add(lambda p:ell(p,(1.5,.99,-.1),(.42,.07,.5))+ns(p,2)*.03,(1,.9,-.7),(2,1.15,.6),.034,SNOW,.9,jit=.01,mat=4)
    return M
save('car',car())
# ---- 松: 雪をかぶった段々の枝 ----
def pine(seed,H=6.2,snow=1.,h=.05):
    r=np.random.RandomState(seed);M=Model();n=10;tiers=[]
    for i in range(n):
        k=i/(n-1);tiers.append((1.0+k*(H-1.9),(1-k)**.9*1.78+.26,int(11-5*k),r.rand()*6.28,.75-.3*k,r.rand()*.1))
    def tier(p,t,up,rk):
        y0,R,nl,ph,dr,j=t;a=np.arctan2(p[2],p[0]);rr=L(p[0],p[2]);lob=.72*np.abs(np.cos((a*nl+ph)/2))**.8+.28*np.abs(np.cos((a*nl*3+ph)/2));w=np.sin(a*3+ph*2)*.12
        Rr=R*rk*(.44+.56*lob+w*.5);u=rr/(Rr+1e-3);s=y0+.42-dr*rr*.62-.22*u*u*(1+.5*lob)+.10*lob*u;th=.115*(1-.6*u)+.02
        d=I(np.abs(p[1]-s-up)-th,(rr-Rr))*.62;return d
    fr=lambda p:ns([p[0],p[1]*.6,p[2]],3.6)*.055+ns([p[0]*1.,p[1]*.35,p[2]],9.)*.035
    def green(p):
        d=tier(p,tiers[0],0,1)
        for t in tiers[1:]: d=sm(d,tier(p,t,0,1),.06)
        return sm(d,cap(p,(0,H-1.1,0),(0,H,0),.16,.03),.1)+fr(p)
    def white(p):
        d=tier(p,tiers[0],.10,.86)
        for t in tiers[1:]: d=U(d,tier(p,t,.10,.86))
        return sm(d,cap(p,(0,H-.5,0),(0,H+.05,0),.12,.05),.08)-.012+ns(p,1.7)*.055*snow+.03*(1-snow)
    def gc(q,n):
        k=np.clip(.5+.5*ns(q,2.)[:],0,1)[:,None];rim=np.clip(L(q[0],q[2])/1.6,0,1)[:,None];return lin(0x123f34)*(1-k)+lin(0x2a6a4c)*k+rim*.02
    R=2.15;M.add(green,(-R,.3,-R),(R,H+.2,R),h,gc,.85,mat=5);M.add(white,(-R,.5,-R),(R,H+.4,R),h,SNOW,.92,jit=.01,mat=4)
    M.add(lambda p:cap(p,(0,-.1,0),(0,2.,0),.24,.16)+.03*np.sin(np.arctan2(p[2],p[0])*7+p[1]*3)+ns(p,4)*.02,(-.4,-.1,-.4),(.4,1.8,.4),.05,lin(0x5b3a28),.9,mat=6);return M
save('pine0',pine(1));save('pine1',pine(5,5.0,.7));save('pinefar',pine(9,5.6,1,.16))
# ---- 枯れ木 ----
def bare():
    r=np.random.RandomState(4);M=Model();S=[]
    def grow(a,d,l,w,k):
        b=a+d*l;S.append((a,b,w,w*.7));
        if k==0: return
        for i in range(3 if k>1 else 2):
            q=d+r.normal(size=3)*.62;q[1]=abs(q[1])*.7+.3;q/=np.linalg.norm(q);grow(b if i<2 else a+(b-a)*.6,q,l*r.uniform(.62,.8),w*.62,k-1)
    grow(np.array([0,-.1,0]),np.array([.03,1,.02]),1.35,.2,3)
    def f(p):
        d=9.
        for a,b,w,v in S: d=U(d,cap(p,a,b,w,v)) if w<.1 else sm(np.broadcast_to(np.asarray(d,F),np.broadcast(*p).shape),cap(p,a,b,w,v),.08)
        return d+ns([p[0],p[1]*.5,p[2]],5)*.018
    def g(p):
        d=9.
        for a,b,w,v in S[1:]:
            if abs(b[1]-a[1])<np.linalg.norm(b-a)*.86: d=U(d,cap(p,a+[0,w*.75,0],b+[0,w*.75,0],w*.8,v*.75))
        return d+ns(p,2)*.02
    A=np.array([s[1] for s in S]);lo=A.min(0)-.3;hi=A.max(0)+.3;lo[1]=-.1;M.add(f,lo,hi,.038,lin(0x4a2a30),.9,mat=6);M.add(g,lo,hi,.038,SNOW,.92,jit=.01,mat=4);return M
save('bare',bare())
# ---- ほうとうの店: 入母屋の茅ぶき、雪、明かりのもれる戸 ----
def house():
    M=Model();X,Z=3.5,2.5;E=2.05
    def roof(p,g=0.):
        ax,az=np.abs(p[0]),np.abs(p[2]);sag=.10*np.clip(az/3.3,0,1)**2
        a=(p[1]-(E+.15+(3.25-az)*1.02-.28*np.sin(np.clip(az/3.25,0,1)*3.14)))*.68
        hip=(p[1]-(E+.15+(4.35-ax)*1.05-.2*np.sin(np.clip((ax-2)/2.35,0,1)*3.14)))*.68
        gab=I(ax-2.1,3.55-p[1]);end=U(hip,I(ax-2.15,3.5-p[1]))
        return I(I(a,end),I(E-.12-.0*ax-p[1],I(ax-4.4,az-3.3)))-g
    th=lambda p:roof(p)+ns([p[0]*1.,p[1]*3,p[2]],2.)*.03+ns([p[0]*4,p[1]*.6,p[2]*4],3)*.018
    M.add(th,(-4.7,1.7,-3.6),(4.7,5.7,3.6),.075,lin(0x4d4335),.95,jit=.16,mat=6)
    sn=lambda p:I(roof(p,.22)+ns(p,.75)*.09+ns(p,2.4)*.03,I(np.abs(p[0])-4.2+ns(p,.9,3)*.16,I(np.abs(p[2])-3.08+ns(p,.9,5)*.16,I(E+.22-p[1],np.where(p[1]>3.35,np.abs(p[0])-2.0,-9.)))))
    M.add(sn,(-4.6,1.9,-3.5),(4.6,6.,3.5),.075,SNOW,.92,jit=.01,mat=4)
    B=lin(0x2e2722)
    M.add(lambda p:cap(p,(-2.35,5.32,0),(2.35,5.32,0),.17)+ns(p,3)*.02,(-2.7,5,-.4),(2.7,5.7,.4),.05,lin(0x3a322a),.9,mat=6)
    M.add(lambda p:cap(p,(-2.1,5.52,0),(2.05,5.52,0),.25)*.9+ns(p,1.5)*.05,(-2.6,5.2,-.5),(2.6,6,.5),.05,SNOW,.92,jit=.01,mat=4)
    for s in(-1,1):
        M.add(lambda p,s=s:I(np.abs(p[0]-s*2.14)-.08,I((p[1]-3.5)*-1,(p[1]-5.0+np.abs(p[2])*1.02)*.7))-.01,(s*2.14-.15,3.4,-1.7),(s*2.14+.15,5.2,1.7),.045,lin(0x1d1815),.9,mat=6)
        for t in(-1,1): M.add(lambda p,s=s,t=t:cap(p,(s*2.26,3.55,t*1.62),(s*2.26,5.24,t*.0),.09),(s*2.26-.2,3.4,-1.8),(s*2.26+.2,5.45,1.8),.04,lin(0x5a4a38),.9,mat=6)
        for k in range(-3,4): M.add(lambda p,s=s,k=k:I(box(p,(s*2.2,4.2,k*.2),(.03,.75,.03),.01),(p[1]-5.0+np.abs(p[2])*1.05)*.7),(s*2.2-.08,3.4,k*.2-.08),(s*2.2+.08,5.1,k*.2+.08),.025,lin(0x4a3c2e),.9)
    # 石の土台
    def stone(p):
        d=box(p,(0,.12,0),(X+.55,.2,Z+.55),.08);gx=np.abs(((p[0]+.0)%.9)-.45);gz=np.abs((p[2]%.9)-.45);return d+.03*np.exp(-((.45-gx)/.03)**2)+.03*np.exp(-((.45-gz)/.03)**2)+ns(p,2)*.03
    M.add(stone,(-4.3,-.1,-3.3),(4.3,.45,3.3),.055,lin(0x7d7683),.85,jit=.12,mat=6)
    # 板壁(戸口と窓をあける)
    holes=[(.95,1.05,.62,.8,2),(-1.6,1.25,.95,.5,2)]
    def wall(p):
        d=box(p,(0,1.25,0),(X,1.05,Z),.03);d=I(d,-box(p,(0,1.25,0),(X-.14,1.2,Z-.14),.02));t=np.where(np.abs(p[0])/X>np.abs(p[2])/Z,p[2],p[0]);g=np.abs((t%.32)-.16);d=d+.022*np.exp(-((.16-g)/.016)**2)+ns([p[0]*3,p[1]*.4,p[2]*3],2.4)*.012
        for x,y,a,b,_ in holes: d=I(d,-box(p,(x,y,Z),(a,b,.5),.02))
        return d
    M.add(wall,(-3.7,.15,-2.7),(3.7,2.4,2.7),.045,lin(0x3c342f),.88,jit=.18,mat=6)
    posts=[(x,z) for x in(-X,-.05,2.0,X) for z in(Z,-Z)]+[(-2.75,Z),(X,0),(-X,0)]
    for x,z in posts: M.add(lambda p,x=x,z=z:box(p,(x,1.25,z),(.1,1.1,.1),.025)+ns([p[0]*3,p[1]*.4,p[2]*3],2.4)*.012,(x-.2,.1,z-.2),(x+.2,2.45,z+.2),.04,B,.85,mat=6)
    for s in(-1,1): M.add(lambda p,s=s:box(p,(0,2.12,s*(Z+.02)),(X+.15,.1,.11),.02),(-3.8,1.95,s*Z-.2),(3.8,2.3,s*Z+.2),.045,B,.85,mat=6)
    # 中の明かりと障子
    M.add(lambda p:box(p,(0,1.2,Z-.34),(X-.3,.95,.05),.01),(-3.4,.2,Z-.42),(3.4,2.25,Z-.26),.05,lin(0xff9440),.9,em=.8,occ=False,jit=.25)
    for i in range(5): M.add(lambda p,i=i:box(p,(-2.5+i*.45,1.25,Z-.04),(.03,.5,.03),.01),(-2.6+i*.45,.7,Z-.12),(-2.4+i*.45,1.8,Z+.04),.022,B,.8)
    M.add(lambda p:box(p,(-1.6,1.25,Z-.04),(.95,.025,.028),.01),(-2.6,1.18,Z-.12),(-.6,1.32,Z+.04),.022,B,.8)
    M.add(lambda p:box(p,(1.32,1.05,Z-.1),(.29,.78,.02),.01),(.98,.2,Z-.16),(1.66,1.9,Z-.04),.025,lin(0xfff0cc),.9,em=.62,occ=False,jit=.04)
    for i in range(3): M.add(lambda p,i=i:box(p,(1.04+i*.28,1.05,Z-.07),(.018,.78,.018),.006),(.98+i*.28,.2,Z-.12),(1.1+i*.28,1.9,Z-.02),.018,B,.8)
    for i in range(5): M.add(lambda p,i=i:box(p,(1.32,.36+i*.35,Z-.07),(.29,.016,.018),.006),(1,.28+i*.35,Z-.12),(1.65,.44+i*.35,Z-.02),.018,B,.8)
    # のれん
    for i in range(4): M.add(lambda p,i=i:box([p[0],p[1],p[2]-.03*np.sin(p[0]*9+p[1]*3)],(.5+i*.31,1.62,Z+.14),(.147,.27,.015),.012),(.3+i*.31,1.3,Z),(.7+i*.31,1.95,Z+.3),.022,lin(0x27406e),.95,jit=.05)
    M.add(lambda p:cap(p,(.25,1.9,Z+.14),(1.68,1.9,Z+.14),.03),(.1,1.8,Z),(1.8,2.,Z+.3),.022,lin(0x8a6a40),.7)
    # 提灯
    M.add(lambda p:ell(p,(2.55,1.5,Z+.42),(.26,.34,.26))+.012*np.cos(p[1]*48),(2.2,1.1,Z+.1),(2.9,1.95,Z+.75),.024,lin(0xff6a35),.7,em=.85,occ=False,jit=.02)
    for y in(1.17,1.83): M.add(lambda p,y=y:cyl(p,(2.55,y,Z+.42),.14,.035,1,.01),(2.35,y-.08,Z+.2),(2.75,y+.08,Z+.62),.02,lin(0x191512),.6)
    M.add(lambda p:cap(p,(2.55,1.85,Z+.42),(2.55,2.2,Z+.42),.012),(2.5,1.8,Z+.36),(2.6,2.2,Z+.48),.012,B,.8,occ=False)
    # 干した唐辛子
    r=np.random.RandomState(2)
    for j in range(4):
        def ch(p,j=j,q=[(r.normal()*.05,1.85-i*.075,r.normal()*.04,r.normal()*.5) for i in range(9)]):
            d=9.
            for x,y,z,t in q: d=U(d,cap(p,(X+.17+z,y,-1.3+j*.36+x),(X+.2+z,y-.13,-1.3+j*.36+x+t*.12),.036,.014))
            return d
        M.add(ch,(X,.95,-1.65+j*.36),(X+.45,1.95,-.95+j*.36),.022,lin(0xc9281a),.35,jit=.1)
    # 薪
    for i in range(13):
        a,b=i%5,i//5;c=(-X-.32-.0*b,.42+b*.24+(a%2)*.02,-1.1+a*.27+(b%2)*.12);M.add(lambda p,c=c:cyl(p,c,.125,.28,0,.03)+ns(p,5)*.015,(c[0]-.35,c[1]-.18,c[2]-.18),(c[0]+.35,c[1]+.18,c[2]+.18),.035,lambda q,n:np.where(np.abs(n[:,:1])>.7,lin(0xc49a62),lin(0x4c3626)),.9,mat=6)
    return M
save('house',house())
with open('models.bin','wb') as f:
    o=0
    for n,a,b in OUT: META[n]['v']=o;f.write(a);o+=len(a);META[n]['i']=o;f.write(b);o+=len(b)
json.dump(META,open('models.json','w'))
