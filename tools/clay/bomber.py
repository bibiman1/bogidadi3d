from parts import *
G=Group('bomber');SV=0xa2a9b3
def bom(dm):
    M=Mo();B=((-7.4,-.1,-8),(7.4,5.4,8));PT=[(6.7,0),(-2.4,7.4),(-4.9,7.3),(-4.1,2.2),(-4.1,-2.2),(-4.9,-7.3),(-2.4,-7.4)];HO=[(-1.3,-3.6,.75),(-.6,-.9,.7),(2.7,1.5,.8),(3.7,-1.3,.5),(1.0,3.9,.7),(-3.0,4.8,.95),(-3.6,-6.9,.9),(-4.2,6.9,1.0)]
    seam=lambda q:np.minimum(np.abs(rp(q[0]+.4,2.6)),np.abs(rp(q[2],2.4)))
    def wing(p):
        d=poly(p[0],p[2],PT);th=.10+.46*np.clip(-d/2.4,0,1)**.7;f=I(d*.95,(np.abs(p[1]-2.75-.04*np.abs(p[2])*.6)-th)*.85)-.05+.022*np.exp(-(seam(p)/.045)**2)
        if dm: f=I(f,-allu([L(p[0]-x,(p[1]-2.8)*.45,p[2]-z)-r*(.55+.25*ns(p,2.2)) for x,z,r in HO]))
        return f
    def col(q,n):
        c=lin(SV)*(.86+.2*np.abs(np.sin(np.floor((q[0]+1.7)/2.6)*3.1+np.floor((q[2]+1.2)/2.4)*5.3)))[:,None];c*=np.where(seam(q)<.05,.62,1.)[:,None]
        if dm: w=np.clip(1.6-np.min(np.stack([L(q[0]-x,q[2]-z)/r for x,z,r in HO]),0)*1.05+ns(q,1.6)*.4,0,1)[:,None];c=c*(1-w)+lin(0x2a2422)*w
        return c
    M.a(wing,col,.062,B=B,rough=.26,mat=2,jit=.03);M.a(lambda p:sm(cap([p[0],(p[1]-3.0)*1.05,p[2]],(-3.4,0,0),(5.6,-.1,0),.62,.5),cap(p,(-3.2,3.0,0),(-7.0,3.05,0),.55,.05),.2),col,.062,B=B,rough=.24,mat=2,jit=.03)
    for i,z in enumerate((-3.7,-1.75,1.75,3.7)): cut=dm and i==2;M.a(lambda p,z=z,cut=cut:sm(cap(p,(-1.4,3.05,z),(-3.2,3.05,z),.26,.42),cap(p,(-3.2,3.05,z),(-3.7 if cut else -5.4,3.05,z),.42,.3),.1),0x2c2624 if cut else SV,.05,B=B,rough=.24,mat=2)
    for x,z in((4.4,0),): M.a(lambda p:U(cap(p,(4.2,2.5,0),(4.5,.7,0),.1),cap(p,(4.9,2.4,0),(4.5,1.2,0),.06)),0x8a9098,.045,B=B,mat=2);M.a(lambda p:cyl(p,(4.5,.5,0),.5,.17,2,.12),0x1c1c20,.045,B=B,rough=.8);M.a(lambda p:cyl(p,(4.5,.5,0),.22,.2,2,.04),0xc0c4ca,.035,B=B,mat=2)
    for z in(-2.8,2.8):
        M.a(lambda p,z=z:U(cap(p,(-1,2.5,z),(-1,.6,z),.13),cap(p,(-1.65,.62,z),(-.35,.62,z),.09)),0x8a9098,.045,B=B,mat=2)
        for x in(-1.65,-.35): M.a(lambda p,x=x,z=z:cyl(p,(x,.6,z),.6,.26,2,.14),0x1c1c20,.05,B=B,rough=.8);M.a(lambda p,x=x,z=z:cyl(p,(x,.6,z),.26,.29,2,.04),0xc0c4ca,.035,B=B,mat=2)
    M.a(lambda p:L(L((p[0]-3.6)*.62,p[2]*1.25)-1.02,p[1]-3.28)*.7-.09,0x8a6a4a,.045,B=B,mat=2,rough=.3);return M
G.save('bomber',bom(0),20000);G.save('bomberd',bom(1),22000)
M=Mo();M.a(lambda p:np.abs(ell(p,(0,0,0),(1.62,.95,.82)))-.03,0xd4ecf4,.045,B=((-1.8,.0,-1),(1.8,1.1,1)),mat=3,rough=.03,jit=0,occ=False);M.a(lambda p:I(np.abs(ell(p,(0,0,0),(1.64,.97,.84)))-.03,np.minimum(np.abs(rp(p[0]-.4,.85))-.045,np.abs(p[2])-.04)),0x8a6a4a,.034,B=((-1.8,.0,-1),(1.8,1.1,1)),mat=2,occ=False);G.save('canopy',M,3000,ground=None)
M=Mo();B=((-.6,-1.5,-1.5),(.5,1.5,1.5));M.a(lambda p:cap(p,(.1,0,0),(-.45,0,0),.2,.06),0x5a5e66,.035,B=B,mat=2);M.a(lambda p:allu([(lambda r:box(r,(0,.05,0),(.03,.62,.15),.03))(rot(rot(p,(0,0,0),0,i*1.0472),(0,.7,0),1,.5)) for i in range(6)]),0x2a2c30,.034,B=B,mat=2,rough=.4);G.save('prop',M,1500,ground=None)
M=Mo();B=((-1.3,-.5,-.6),(1.3,.6,.6));M.a(lambda p:sm(cap(p,(-.35,0,0),(.55,0,0),.36,.3),cap(p,(-.35,0,0),(-1.0,0,0),.3,.16),.06),0x3c4a3c,.03,B=B,rough=.4,mat=2);M.a(lambda p:allu([box(rot(p,(-1.0,0,0),0,i*.785),(0,0,0),(.18,.4,.03),.01) for i in range(4)]),0x2c382e,.028,B=B);G.save('bomb',M,1300,ground=None)
for n,k in(('hawk',dict(mask=True,beak=0x2a2422)),('wagtail',dict(beak=0x7a4a2a)),('rooster',dict(beak=0x7a4a2a,comb=True))):
    M=Mo();crew(M,salute=True,**k)
    if k.get('mask'): M.a(lambda p:I(np.abs(ell(p,(0,2.2,.02),(.53,.55,.53)))-.03,I(np.abs(p[1]-2.35)-.13,.05-p[2])*.8),0x141216,.024,B=((-.7,1.9,0),(.7,2.7,.8)))
    G.save('sal_'+n,M,5000)
M=Mo();B=((-1.3,-.1,-.6),(1.3,.8,.6));[M.a(lambda p,s=s:ext(poly(p[0]*s,p[1],[(.45,.0),(1.2,0),(1.2,.7)]),np.abs(p[2])-.4,.04),0xe0a820,.032,B=B,mat=6) for s in(-1,1)];M.a(lambda p:cap(p,(-1.1,.1,.42),(1.1,.1,.42),.05),0xa87a42,.03,B=B);G.save('chock',M,1000)
M=Mo();B=((-.4,-.1,-.3),(2.4,5.4,.4));M.a(lambda p:cap(p,(0,0,0),(0,5.0,0),.07),0x8a6238,.04,B=B,mat=6);M.a(lambda p:box([p[0],p[1],p[2]-.1*np.sin(p[0]*3)],(1.0,4.4,0),(1.0,.55,.03),.03),0xf08020,.04,B=B);G.save('oflag',M,900)
M=Mo();B=((-3.6,-.1,-3.4),(3.6,14.6,3.4));C=0xb4aea4;M.a(lambda p:I(allu([box(p,(0,4,0),(2.4,4,2.2),.08),box(p,(0,8.4,0),(2.9,.35,2.7),.06),box(p,(0,11.2,0),(3.0,.4,2.8),.06)]),-allu([box(p,(x,y,2.2),(.5,.62,.3),.03) for x in(-1.1,1.1) for y in(3,6)]+[box(p,(0,1.1,2.2),(.6,1.15,.3),.03)])),lambda q,n:lin(C)*(1-.3*np.clip(ns([q[0]*2,q[1]*.4,q[2]*2],1.2),0,1))[:,None],.085,B=B,jit=.06);M.a(lambda p:box(p,(0,9.8,0),(2.6,1.1,2.4),.05),0x8ab4c0,.085,B=B,rough=.05,mat=3);M.a(lambda p:allu([box(p,(x,9.8,z),(.12,1.1,.12),.02) for x in(-2.65,-.9,.9,2.65) for z in(-2.45,2.45)]),C,.06,B=B);M.a(lambda p:cap(p,(-1.5,11.4,0),(-1.5,14.4,0),.07),0x5a5a60,.05,B=B,mat=2);M.a(lambda p:allu([box(p,(x,y,2.0),(.5,.62,.03),.01) for x in(-1.1,1.1) for y in(3,6)]+[box(p,(0,1.1,1.98),(.6,1.15,.03),.01)]),0x2a3038,.07,B=B);G.save('btower',M,9000)
B=((-10,-.4,-15),(10,9.6,5));M=Mo();arch=lambda p,r:L(p[0],np.maximum(p[1]-1.2,0))-r
M.a(lambda p:I(ell(p,(0,-1,-6.5),(9,9.4,9))+ns(p,.6)*.35+ns(p,2.4)*.09,-I(arch(p,3.3),-6-p[2])),lambda q,n:np.where((ns(q,.8)>.3)[:,None],lin(0x5a8a3a),lin(0x7a9a48)),.16,B=B,mat=5,jit=.14);M.a(lambda p:I(np.abs(arch(p,3.75))-.5,np.abs(p[2]-1.9)-1.4)-.05+.05*np.exp(-(rp(np.arctan2(p[1]-1.2,p[0]),.3)/.035)**2),0xa89e90,.09,B=B,jit=.12);M.a(lambda p:I(arch(p,3.3),np.abs(p[2]+3.5)-.2),0x0c0c10,.16,B=B,jit=0);G.save('tunnel',M,12000)
def cedar(s,H,far=False):
    M=Mo();r=np.random.RandomState(s);B=((-H*.34-.4,-.2,-H*.34-.4),(H*.34+.4,H+.5,H*.34+.4));n=6;h=.11 if not far else .26
    M.a(lambda p:cap(p,(0,0,0),(0,H*.5,0),.3,.2),0x4a3426,h,B=B,mat=6)
    def f(p):
        a=np.arctan2(p[2],p[0]);R=L(p[0],p[2]);d=9.
        for i in range(n): y0=H*(.16+.13*i);R0=H*(.31-.045*i);d=np.minimum(d,I((R-R0*np.clip(1-(p[1]-y0)/(H*.27),0,1)-.16*np.sin(a*7+i*2)*(R/R0))*.62,y0+R*.12-p[1]))
        return d+ns(p,2.2)*.12
    M.a(f,lambda q,n:lin(0x2f5a34)*(.75+.5*np.clip(q[1]/H,0,1))[:,None],h,B=B,mat=5,jit=.16);return M
G.save('cedar0',cedar(1,9),3600);G.save('cedar1',cedar(2,7.4),3000);G.save('cedarfar',cedar(1,9,True),420)
for i in(0,1): M=Mo();blob_tree(M,6.4+i,2.7+i*.4,(0x4a7a34,0x5e8e3e,0x3a642e),i+3,n=14,h=.13);G.save('oak%d'%i,M,3600)
M=Mo();blob_tree(M,6.8,2.8,(0x4a7a34,0x5e8e3e),4,n=8,h=.3);G.save('oakfar',M,420)
M=Mo();tuft(M,26,1.2,(0x4f8a34,0x6a8a3a,0x8a6a34),6,((-1.6,-.2,-1.6),(1.6,2.4,1.6)),r=.6);G.save('kusa',M,3200)
B=((-10.2,-.1,-.4),(10.2,3.2,.4));M=Mo();M.a(lambda p:allu([cap(p,(-10,y,0),(10,y,0),.05) for y in(.3,2.5,2.85)]+[I(cap([rp(p[0],5),p[1],p[2]],(0,0,0),(0,3,0),.11),np.abs(p[0])-10)]),0x8a8a86,.05,B=B,mat=2,rough=.5);M.a(lambda p:I(np.minimum(np.abs(rp(p[0]+p[1],.62)),np.abs(rp(p[0]-p[1],.62)))*.7-.022,I(np.abs(p[2])-.02,I(np.abs(p[0])-10,np.abs(p[1]-1.4)-1.1)))-.012,0x76807a,.04,B=B,occ=False,mat=2);G.save('netf',M,13000);G.write()
