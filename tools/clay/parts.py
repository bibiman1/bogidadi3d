# くり返し使う部品: 屋台、人の影、木、部屋の壁、窓
from lib import *
WD=0x7a4c2e
def rp(x,s): return ((x+s/2)%s)-s/2
GH=0xb3a78f
def person(M,o=(0,0,0),pose='stand',s=1.,c=GH,a=0.,arms=None,h=.045,hat=False):
    # 顔のない、やわらかい人の影。高さ 5 くらい
    def q(p): r=rot(p,o,1,a);return [v/s for v in r]
    if pose=='stand': hip,he,feet,knee=(0,2.3,0),(0,4.55,0),[(-.36,.1,.12),(.36,.1,.12)],[(-.32,1.25,.05),(.32,1.25,.05)]
    else: hip,he,feet,knee=(0,1.55,-.1),(0,3.75,.02),[(-.42,.1,1.15),(.42,.1,1.15)],[(-.4,1.6,1.0),(.4,1.6,1.0)]
    A=arms or [((-.62,hip[1]+1.45,0),(-.85,hip[1]+.7,.15),(-.8,hip[1]+.1,.35)),((.62,hip[1]+1.45,0),(.85,hip[1]+.7,.15),(.8,hip[1]+.1,.35))]
    def f(p):
        p=q(p);d=sm(cap(p,hip,(hip[0],hip[1]+1.35,hip[2]),.52,.5),ell(p,(hip[0],hip[1]+1.3,hip[2]),(.78,.4,.42)),.25);d=sm(d,cap(p,(0,he[1]-.7,he[2]),(0,he[1]-.4,he[2]),.2),.15);d=sm(d,ell(p,he,(.42,.5,.44)),.12)
        for k,t in zip(knee,feet): d=sm(d,cap(p,(k[0]*.8,hip[1],hip[2]),k,.33,.25),.14);d=sm(d,cap(p,k,t,.24,.17),.08);d=sm(d,ell(p,(t[0],t[1]+.02,t[2]+.15),(.17,.13,.32)),.06)
        for S_,E_,H_ in A: d=sm(d,cap(p,S_,E_,.21,.17),.12);d=sm(d,cap(p,E_,H_,.17,.14),.06)
        if hat: d=U(d,U(cyl(p,(0,he[1]+.28,he[2]),.78,.05,1,.04),ell(p,(0,he[1]+.42,he[2]),(.44,.34,.44))))
        return d*s
    b=2.2*s;M.a(f,c,h*s,B=((o[0]-b,o[1]-.3,o[2]-b),(o[0]+b,o[1]+6.2*s,o[2]+b)),rough=.9,jit=.04,mat=1)
def bulbs(M,x0,x1,y,z,n,B,r=.11):
    for i in range(n): x=x0+(x1-x0)*i/max(1,n-1);M.a(lambda p,x=x:ell(p,(x,y,z),(r,r*1.25,r)),0xffcf7a,.028,B=B,em=.9,occ=False,jit=0);M.a(lambda p,x=x:cap(p,(x,y+r,z),(x,y+.55,z),.02),0x201a18,.022,B=B,occ=False)
def awning(M,w,y,z0,z1,drop,c1,c2,B,h=.05,n=7):
    # しま模様の屋根布。手前のふちは波形
    st=w*2/n;col=lambda q,nn:np.where(((np.floor((q[0]+w)/st)%2)<1)[:,None],lin(c1),lin(c2))
    def f(p):
        t=np.clip((p[2]-z0)/(z1-z0),0,1);yy=y+drop*(1-t)+.10*np.sin(t*3.14)*np.cos(p[0]*3.14/st);d=I(np.abs(p[1]-yy)*.8-.05,I(np.abs(p[0])-w,I(p[2]-z1,z0-p[2])));sc=I(np.abs(p[2]-z1)-.05,I(np.abs(p[0])-w,I(p[1]-y-.02,y-.55-.16*np.abs(np.cos((p[0]+w)*3.14159/st))-p[1])));return U(d,sc)
    M.a(f,col,h,B=B,rough=.95,jit=.05)
def cloth(M,w,y,z,d,c,B,h=.05):
    M.a(lambda p:box([p[0],p[1],p[2]-(.07*np.sin(p[0]*4.3)+.04*np.sin(p[0]*9.1))*np.clip(1-p[1]/y,0,1)*np.sign(p[2]-z)],(0,y/2,z),(w,y/2,d),.05),c,h,B=B,rough=.95,jit=.05)
def stall(M,w,c1,c2,cc,H=4.6,n=7,back=None):
    B=((-w-1,-.2,-2.2),(w+1,H+2,2.2))
    for x in(-w,w):
        for z in(-1.2,1.35): M.a(lambda p,x=x,z=z:cap(p,(x,0,z),(x,H+.2,z),.1),WD,.04,B=B,mat=6)
    awning(M,w+.25,H,-1.5,1.7,.95,c1,c2,B,n=n);cloth(M,w-.15,1.75,.9,.45,cc,B);M.a(lambda p:box(p,(0,1.82,.9),(w,.08,.6),.04),0xa06a3c,.045,B=B,mat=6)
    if back: M.a(lambda p:box(p,(0,2.4,-1.2),(w-.1,2.3,.06),.03),back,.06,B=B,mat=6)
    bulbs(M,-w*.7,w*.7,H-.75,1.0,4,B);return B
def blob_tree(M,H,R,cols,seed,n=26,trunk=0x4a2e22,h=.09,big=False):
    r=np.random.RandomState(seed);L_=[]
    for i in range(n):
        a=i*2.4;t=i/(n-1);y=H*(.45+.5*t);rr=R*(1-t)**.6*(.55+.5*r.rand());L_.append((np.cos(a)*rr,y,np.sin(a)*rr,R*(.27+.17*r.rand())*(1.1-.35*t)))
    b=R*1.7+.4;B=((-b,-.2,-b),(b,H*1.25,b));nl=len(cols)
    M.a(lambda p:allu([sm(cap(p,(0,0,0),(H*.03,H*.5,0),.09*R+.12,.05*R+.08),9.+0*p[0],.01)]+[cap(p,(H*.02,H*(.28+.05*i),0),(L_[i*2][0]*.8,L_[i*2][1],L_[i*2][2]*.8),.05*R+.03,.05) for i in range(min(6,n//2))]+[cap(p,(0,.35,0),(np.cos(i*1.26)*.55*R*.5,0,np.sin(i*1.26)*.55*R*.5),.12,.05) for i in range(5)])+ns([p[0],p[1]*.4,p[2]],3)*.03,trunk,h*.7,B=B,mat=6)
    for k in range(nl):
        P=[l for i,l in enumerate(L_) if i%nl==k]
        def f(p,P=P):
            d=9.
            for x,y,z,q in P: d=sm(np.asarray(d,F)+0*(p[0]+p[1]+p[2]),L(p[0]-x,(p[1]-y)*1.15,p[2]-z)-q,.1)
            return d+ns(p,1.9)*.20+ns(p,4.6,3)*.15
        M.a(f,cols[k],h,B=B,rough=.9,jit=.12,mat=5)
def wallpanel(M,w,h,c,style='plank',depth=.3,B=None,hh=.11,trim=0x3a2a20,wain=None):
    # 奥の壁。幅 w*2、原点は床のまんなか
    B=B or ((-w-.6,-.5,-1),(w+.6,h+.8,.7))
    def f(p):
        d=box(p,(0,h/2,-depth),(w,h/2+.1,depth),.03)
        if style in('plank','wains'): d=d+np.where(p[1]<(h if style=='plank' else wain),.05*np.exp(-(rp(p[0],1.1)/.05)**2),0)
        if style=='siding': d=d+.09*((p[1]*1.5)%1)
        if style=='corr': d=d+.09*np.cos(p[0]*7)
        if style=='metal': d=d+.03*np.exp(-(rp(p[0],3.2)/.05)**2)+.03*np.exp(-(rp(p[1],2.6)/.05)**2)-.05*np.exp(-(rp(p[0],.8)**2+rp(p[1]+1.3,2.6)**2)/.004)
        return d+ns([p[0],p[1]*.5,p[2]],1.2)*.03
    M.a(f,c,hh,B=B,rough=.85,mat=6 if style!='metal' else 2,jit=.1)
def sidewall(M,d,h,c,style='plank',hh=.12):
    B=((-.6,-.5,-1),(.6,h+.8,d+1))
    def f(p):
        e=box(p,(0,h/2,d/2),(.25,h/2+.1,d/2),.03)
        if style=='plank': e=e+.05*np.exp(-(rp(p[2],1.1)/.05)**2)
        if style=='corr': e=e+.09*np.cos(p[2]*7)
        return e+ns([p[0],p[1]*.5,p[2]],1.2)*.03
    M.a(f,c,hh,B=B,rough=.85,mat=6,jit=.1)
def crate(M,w,h,c,B,hh=.05,o=(0,0,0)):
    def f(p):
        p=sh(p,o);d=box(p,(0,h,0),(w,h,w),.04);return d+.05*np.exp(-(rp(p[1],h*.66)/.03)**2)
    M.a(f,c,hh,B=B,mat=6,jit=.14)
def tv(M,B,on=None,h=.035):
    M.a(lambda p:box(p,(0,2.0,0),(1.3,.95,.75),.12),0x7a4a2c,h*1.2,B=B,rough=.4,mat=6);M.a(lambda p:box(p,(-.25,2.02,.72),(.88,.74,.1),.12),0x2a2422,h,B=B,rough=.5)
    M.a(lambda p:ell(p,(-.25,2.02,.70),(.8,.66,.2)),on or 0x6fb2c8,h*.8,B=B,rough=.1,mat=3,em=.55 if on is None else .8,occ=False,jit=.2)
    for y in(2.5,2.1): M.a(lambda p,y=y:cyl(p,(.95,y,.76),.13,.06,2,.02),0xc9b48a,.025,B=B,rough=.4)
    for x in(-.9,.9): M.a(lambda p,x=x:cap(p,(x*.9,1.1,0),(x*1.1,.05,.2),.08,.06),0x4a2c1c,h,B=B)
    for s in(-1,1): M.a(lambda p,s=s:cap(p,(0,2.95,-.2),(s*.8,3.9,-.2),.025),0xb0b0b8,.025,B=B,mat=2,rough=.2)
def crew(M,c=0xb8301f,beak=0x2a2422,mask=False,comb=False,salute=False,B=((-1.6,-.1,-1.4),(1.6,4,1.6))):
    # 帽子の鳥の乗組員: 木の円柱の体、赤い頭
    W=0xe6c792;M.a(lambda p:sm(cap(p,(0,.55,0),(0,1.55,0),.58,.46),9.+0*p[0],.01),W,.04,B=B,mat=6,jit=.05)
    for s in(-1,1):
        A=[(s*.45,1.5,.1),(s*.95,1.1,.25),(s*.5,.85,.62)] if not(salute and s>0) else [(s*.45,1.5,.1),(s*1.15,1.7,.2),(s*.5,2.45,.45)]
        M.a(lambda p,A=A:sm(cap(p,A[0],A[1],.15,.13),cap(p,A[1],A[2],.13,.11),.05),W,.032,B=B,mat=6);M.a(lambda p,s=s:ell(p,(s*.25,.06,.18),(.2,.09,.34)),0xc98a4a,.03,B=B)
    M.a(lambda p:ell(p,(0,2.2,.02),(.5,.52,.5)),lambda q,n:np.where(((q[2]<-.12)|(q[1]<1.9))[:,None],lin(0x2f6a3a),lin(c)),.03,B=B,jit=.05);M.a(lambda p:sm(cap(p,(0,2.2,.45),(0,2.12,.72),.14,.08),cap(p,(0,2.12,.72),(0,1.95,.8),.08,.03),.04),beak,.022,B=B,rough=.3)
    for s in(-1,1): M.a(lambda p,s=s:ell(p,(s*.24,2.34,.42),(.1,.1,.06)),0xf6f0e0,.02,B=B,rough=.3);M.a(lambda p,s=s:ell(p,(s*.25,2.34,.475),(.05,.055,.035)),0x080606,.014,B=B,rough=.1,mat=7)
    M.a(lambda p:U(ell(p,(0,2.72,-.02),(.62,.2,.6)),cyl(p,(0,2.58,0),.5,.09,1,.03)),0x1c2338,.03,B=B,rough=.6);M.a(lambda p:ell(p,(0,2.52,.48),(.36,.04,.2)),0x101018,.022,B=B,rough=.2);M.a(lambda p:ell(p,(0,2.68,.56),(.1,.09,.04)),0xe0b03a,.018,B=B,rough=.2,mat=2)
def drum(M,c,B,o=(0,0,0),lay=False,s=1.):
    f=(lambda p:rot(p,o,2,1.571)) if lay=='x' else (lambda p:rot(p,o,0,1.571)) if lay else (lambda p:sh(p,o))
    M.a(lambda p:(lambda q:cyl(q,(0,.78*s if not lay else 0,0),.55*s,.78*s,1,.05)-.035*np.exp(-(rp(q[1]+.26*s,.52*s)/.05)**2))(f(p)),lambda q,n:np.where((ns(q,1.6)>.35)[:,None],lin(0x5a3024),lin(c)),.045,B=B,rough=.5,mat=2,jit=.12)
def tuft(M,n,h,cols,seed,B,r=.35):
    q=np.random.RandomState(seed)
    for k,c in enumerate(cols):
        S=[(q.normal()*r*.4,q.normal()*r*.4,q.normal()*r,q.normal()*r,h*(.6+.5*q.rand())) for _ in range(n)]
        M.a(lambda p,S=S:allu([cap(p,(a,-.05,b),(a+c_,y,b+d),.05,.012) for a,b,c_,d,y in S]),c,.032,B=B,rough=.9,jit=.1)
