# 生き物の動きの絵。u は 0..1(半回転ぶん)。はしでは、まるくなっている。前向きは右
import numpy as np,cv2
S=4
def cap(I,a,b,r0,r1,v=255):
    a=np.array(a,float);b=np.array(b,float);n=14
    for i in range(n+1):
        t=i/n;p=a+(b-a)*t;cv2.circle(I,(int(p[0]*16),int(p[1]*16)),int((r0+(r1-r0)*t)*16),v,-1,cv2.LINE_AA,4)
class C:
    def __init__(s,P,k=1.):s.P=P*S;s.I=np.zeros((s.P,s.P),np.uint8);s.k=k
    def m(s,p):return (np.array(p,float)*[1,-1]*s.k*.5+.5)*s.P
    def cap(s,a,b,r0,r1,v=255):cap(s.I,s.m(a),s.m(b),r0*s.k*s.P/2,r1*s.k*s.P/2,v)
    def poly(s,q,v=255):cv2.fillPoly(s.I,[np.round(np.array([s.m(p) for p in q])*16).astype(np.int32)],v,cv2.LINE_AA,4)
    def out(s):return cv2.resize(s.I,(s.P//S,s.P//S),interpolation=cv2.INTER_AREA).astype(np.float32)/255
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def ik(h,f,l1,l2,s):
    h=np.array(h,float);f=np.array(f,float);d=f-h;L=min(np.hypot(*d),(l1+l2)*.999);e=d/np.hypot(*d);a=(l1*l1-l2*l2+L*L)/2/L;b=np.sqrt(max(l1*l1-a*a,0));return h+e*a+s*b*np.array([-e[1],e[0]]),h+e*L
def maru(q):return .30
def neko(u,P,cyc=5,w=.09):
    o=sm(min(u,1-u)/w)   # 0 まるい → 1 走る
    c=C(P,1.0)
    if o<=0:c.cap((0,0),(0,0),.34,.34);return c.out()
    ph=2*np.pi*cyc*(u-w)/(1-2*w);g=o;L=lambda a,b:np.array(a)*(1-g)+np.array(b)*g
    by=.05*np.sin(2*ph)*g;st=.05*np.sin(ph*2+1)*g
    sh=L((.05,.0),(.30+st*.5,.08+by));hp=L((-.05,.0),(-.32-st*.5,.07-by*.6));md=L((0,.02),(-.01,.10+by*.3+.03*np.sin(ph*2)));hd=L((.04,.02),(.52,.30+by*.8))
    r=.34*(1-g)+.135*g
    c.cap(sh,md,r,.15*g+.34*(1-g));c.cap(md,hp,.15*g+.34*(1-g),r);
    if g>.15:
        k=g;c.cap(sh,hd,.12*k,.10*k);c.cap(hd,hd,.165*k,.165*k);c.cap(hd+np.array((.1,-.045))*k,hd+np.array((.14,-.05))*k,.075*k,.06*k)
        for x in(-.085,.075):c.poly([hd+np.array((x-.075,.09))*k,hd+np.array((x-.01,.30))*k,hd+np.array((x+.075,.09))*k])
        # しっぽ
        p=hp+np.array((-.09,.05))*k
        for i in range(7):
            q=p+np.array((np.cos(2.75-.16*i+.35*np.sin(ph-i*.6)),np.sin(2.75-.16*i+.35*np.sin(ph-i*.6))))*.075*k;c.cap(p,q,.045*k,.04*k);p=q
        for h,o_,bd,f in((sh,0,-1,1),(sh,np.pi,-1,1),(hp,2.2,1,0),(hp,2.2+np.pi,1,0)):
            a=ph+o_;gy=-.50;x=.21*np.cos(a);y=max(0,.17*np.sin(a))
            ft=np.array((h[0]+x+(.03 if f else -.03),h[1]+(gy-h[1])*k+y*k));ro=h+np.array((0,-.04))*k
            kn,ft=ik(ro,ft,.27*k,.31*k,1 if not f else -1);c.cap(ro,kn,.085*k,.055*k);c.cap(kn,ft,.052*k,.04*k);c.cap(ft,ft+np.array((.05,0))*k,.045*k,.04*k)
        c.cap(hd+np.array((.065,.03))*k,hd+np.array((.065,.03))*k,.026*k,.026*k,0)
    return c.out()
def sakana(u,P,cyc=5,w=.09):
    g=sm(min(u,1-u)/w);c=C(P,1.0)
    if g<=0:c.cap((0,0),(0,0),.34,.34);return c.out()
    ph=2*np.pi*cyc*(u-w)/(1-2*w);X=np.linspace(-1,1,40);y0=lambda x:g*(.17*(.35-.65*x)*np.sin(ph+x*2.6))
    for x in X:
        xx=x*(.62*g);r=.34*(1-g)+g*.215*np.sqrt(max(0,1-abs((x-.2)/1.2)**2.2))*(1 if x>-.75 else 1);r=max(r,.055*g);c.cap((xx,y0(x)),(xx,y0(x)),r,r)
    if g>.1:
        b=np.array((-.58*g,y0(-1)));t=.45*np.cos(ph-2.9)*g
        R=lambda p:b+g*np.array((p[0]*np.cos(t)-p[1]*np.sin(t),p[0]*np.sin(t)+p[1]*np.cos(t)))
        c.poly([R(p) for p in((.1,.03),(-.16,.27),(-.33,.33),(-.24,.1),(-.2,0),(-.24,-.1),(-.33,-.33),(-.16,-.27),(.1,-.03))])
        c.poly([(.25*g,.15*g+y0(.4)),(.0,.40*g+y0(0)),(-.22*g,.36*g+y0(-.3)),(-.2*g,.12*g+y0(-.3))]);c.poly([(.12*g,-.13*g+y0(.2)),(-.06*g,-.37*g+y0(0)),(-.2*g,-.31*g+y0(-.2)),(-.1*g,-.1*g+y0(-.2))])
        c.cap((.40*g,.07*g+y0(.6)),(.40*g,.07*g+y0(.6)),.042*g,.042*g,0)
    return c.out()
def tori(u,P,cyc=6,w=.09):
    g=sm(min(u,1-u)/w);c=C(P,1.0)
    if g<=0:c.cap((0,0),(0,0),.34,.34);return c.out()
    ph=2*np.pi*cyc*(u-w)/(1-2*w);by=-.07*np.sin(ph)*g;z=1-g
    c.cap((.22*g,.03*g+by),(-.2*g,-.02*g+by),.34*z+.15*g,.34*z+.12*g);hd=np.array((.42*g,.13*g+by));c.cap((.22*g,.05*g+by),hd,.13*g+.3*z,.105*g+.3*z)
    if g>.1:
        c.poly([hd+g*np.array(p) for p in((.08,.05),(.25,-.0),(.08,-.05))]);c.poly([(-.2*g,.07*g+by),(-.62*g,.12*g+by),(-.66*g,-.02*g+by),(-.58*g,-.12*g+by),(-.2*g,-.1*g+by)])
        for d,k in((0,1.),(.45,.85)):
            a=np.sin(ph-d);b=np.sin(ph-d-.9);r=np.array((.08*g,.06*g+by));e=r+g*k*np.array((-.03,.36*a+.03));t=e+g*k*np.array((-.16-.08*abs(b),.36*b))
            c.poly([r+g*np.array((.14,0)),e+g*np.array((.12,.0)),t+g*np.array((.02,0)),t-g*np.array((.08,0)),e-g*np.array((.22,0)),r-g*np.array((.2,0))])
        c.cap(hd+g*np.array((.03,.03)),hd+g*np.array((.03,.03)),.026*g,.026*g,0)
    return c.out()
if __name__=='__main__':
    R=[]
    for f in(neko,sakana,tori):
        q=[f(u,150) for u in(0,.03,.06,.1,.15,.18,.21,.24,.27,.3)];R.append(np.hstack(q))
    cv2.imwrite('u.png',255-np.vstack(R)*255)
