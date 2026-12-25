from parts import *
G=Group('noroi');CH=0xb8bec8;RB=0x1e1e22
def wheel(M,x,y,z,r,w,B,hub=CH,ax=0,h=.05,tread=True):
    o=[i for i in(0,1,2) if i!=ax];M.a(lambda p:I(cyl(p,(x,y,z),r,w,ax,.1),-cyl(p,(x,y,z),r*.45,w*1.4,ax,.02))-(.04*np.cos(np.arctan2(p[1]-y,p[o[1] if o[0]==1 else o[0]]-(z if ax==0 else x))*18)*np.clip((L(p[1]-y,p[o[1] if o[0]==1 else o[0]]-(z if ax==0 else x))-r*.8)*8,0,1) if tread else 0),RB,h,B=B,rough=.85);M.a(lambda p:cyl(p,(x,y,z),r*.46,w*.8,ax,.05),hub,h*.7,B=B,rough=.2,mat=2)
def engine(M,o,s,B,h=.045):
    X,Y,Z=o;q=lambda p:[(p[0]-X)/s,(p[1]-Y)/s,(p[2]-Z)/s];A=lambda f,c=CH,**k:M.a(lambda p:f(q(p))*s,c,h,B=B,**{**dict(rough=.18,mat=2,jit=.04),**k})
    A(lambda p:allu([box(p,(0,.45,0),(.62,.45,.8),.1)]+[(lambda r:box(r,(0,0,0),(.34,.4,.72),.08)+.025*np.cos(r[2]*22))(rot(p,(t*.62,.8,0),2,-t*.7)) for t in(-1,1)]));A(lambda p:box(p,(0,1.35,0),(.42,.34,.62),.08)+.02*np.cos(p[2]*26));A(lambda p:I(box(p,(0,1.95,.1),(.72,.34,.6),.12),-box(p,(0,1.95,.75),(.58,.22,.3),.04)));A(lambda p:allu([box(p,(x,1.95,.62),(.04,.22,.05),.02) for x in(-.3,0,.3)]),0x3a3a44)
def pipes(M,o,s,B,n=4,h=.04):
    X,Y,Z=o
    for t in(-1,1):
        for i in range(n): M.a(lambda p,t=t,i=i:(lambda a:I(a,-(a+.05*s*1.4)*0-9.))(cap(p,(X+t*.75*s,Y+.35*s,Z+(i-n/2+.5)*.42*s),(X+t*1.75*s,Y+1.55*s,Z+(i-n/2+.5)*.42*s-.25*s),.14*s)),lambda q,n_,Y=Y:lin(0xc08a72)*(1-np.clip((q[1]-Y-.4*s)/(1.1*s),0,1)[:,None])+lin(0xa8d8f0)*np.clip((q[1]-Y-.4*s)/(1.1*s),0,1)[:,None],h,B=B,rough=.15,mat=2)
def ponpon():
    M=Mo();B=((-3.8,-.1,-3.4),(3.8,6.6,3.4));M.a(lambda p:ell(p,(0,1.75,0),(2.45,1.25,2.75)),lambda q,n:np.where((np.abs(q[1]-1.55)<.13)[:,None],lin(0xa82430),lin(0xf2e8d0)),.075,B=B,rough=.3,mat=2,jit=.04)
    for x in(-2.75,2.75):
        for z,r in((-1.6,1.12),(1.55,1.0)): wheel(M,x,r,z,r,.55,B,h=.065)
    engine(M,(0,2.6,-.3),1.3,B,.055);pipes(M,(0,2.4,-.5),1.15,B)
    M.a(lambda p:ell(p,(0,1.3,2.7),(.62,.62,.3)),0xfff0c0,.045,B=B,rough=.1,em=.3);[M.a(lambda p,t=t:cyl(p,(t*1.35,1.45,2.35),.36,.2,2,.06),0xe8ecf0,.04,B=B,rough=.12,mat=2) for t in(-1,1)];return M
G.save('ponpon',ponpon(),17000)
def tori():
    M=Mo();B=((-2,-.1,-2.6),(2,4.4,3.4));RD=0xc83a1c;M.a(lambda p:cyl(p,(0,1.45,-.9),1.2,.8,1,.1),RD,.05,B=B,rough=.25,mat=2);M.a(lambda p:L(L(p[0],p[2]+.9)-1.2,p[1]-2.25)-.17,0x18161a,.045,B=B,rough=.35);M.a(lambda p:cyl(p,(0,2.12,-.9),1.15,.08,1,.02),0x8a5a34,.05,B=B,mat=6)
    M.a(lambda p:sm(cap(p,(0,1.5,0),(0,1.55,1.9),.55,.42),cap(p,(0,1.55,1.9),(0,2.5,2.4),.34,.22),.2),lambda q,n:np.where((q[2]>1.2)[:,None],lin(0xb02030),lin(0xe07a24)),.045,B=B,rough=.3,mat=2);M.a(lambda p:ell(p,(0,2.85,2.5),(.42,.42,.46)),0x5a6a3a,.035,B=B,rough=.3);M.a(lambda p:ell(p,(0,2.8,3.02),(.2,.09,.3)),0xf08aa0,.026,B=B);[M.a(lambda p,t=t:ell(p,(t*.33,2.98,2.7),(.09,.11,.08)),0xd02020,.02,B=B,mat=7,rough=.05) for t in(-1,1)]
    for i in range(3): a=i*2.09+.4;x,z=np.cos(a)*.6,-.9+np.sin(a)*.6;M.a(lambda p,x=x,z=z:sm(ell(p,(x,2.45,z),(.36,.32,.42)),ell(p,(x,2.88,z+.12),(.25,.25,.25)),.08),0xf0b030,.034,B=B,rough=.5,mat=1);M.a(lambda p,x=x,z=z:ell(p,(x,2.86,z+.4),(.12,.05,.14)),0xe0601c,.02,B=B)
    for t in(-1,1): wheel(M,t*1.35,.7,-.9,.7,.16,B,0x5a3a20,h=.045,tread=False);M.a(lambda p,t=t:cyl(p,(t*1.35,.7,-.9),.62,.18,0,.03),0x8a5a30,.045,B=B,mat=6)
    M.a(lambda p:U(cyl(p,(0,.4,1.9),.4,.14,0,.04),cap(p,(0,.4,1.9),(0,1.3,1.7),.08)),0x8a5a30,.035,B=B,mat=6);return M
G.save('toribogi',tori(),11000)
def beko():
    M=Mo();B=((-2.6,-.1,-2.6),(2.6,4.2,3));gd=lambda q,n:np.where((np.abs(np.sin(q[0]*3.2+np.sin(q[2]*2.6)*2)+np.sin(q[1]*4))<.22)[:,None],lin(0xf0b43a),lin(0xb01c18));M.a(lambda p:sm(ell(p,(0,1.6,-.4),(.95,.95,1.7)),ell(p,(0,1.7,1.7),(.66,.62,.75)),.2),gd,.045,B=B,rough=.22,mat=2,jit=.02);M.a(lambda p:ell(p,(0,1.45,2.35),(.45,.32,.24)),0x8a1410,.034,B=B,rough=.3);[(M.a(lambda p,t=t:cap(p,(t*.35,2.15,1.6),(t*.62,2.65,1.5),.12,.05),0x2a2020,.028,B=B),M.a(lambda p,t=t:ell(p,(t*.38,1.9,2.22),(.12,.12,.08)),0xf6f0e0,.024,B=B),M.a(lambda p,t=t:ell(p,(t*.38,1.9,2.29),(.06,.07,.04)),0x080606,.016,B=B,mat=7)) for t in(-1,1)]
    for t in(-1,1): wheel(M,t*1.5,.95,-1.3,.95,.5,B);wheel(M,t*1.2,.62,1.3,.62,.3,B)
    engine(M,(0,2.35,-.5),.8,B,.045);return M
G.save('akabeko',beko(),13000)
def koke():
    M=Mo();B=((-1.6,-.1,-2.4),(1.6,4.6,2.4));wheel(M,0,.8,-1.35,.8,.16,B,0xe8e8ec);wheel(M,0,.8,1.4,.8,.15,B,0xe8e8ec);BD=0x7a1c24;M.a(lambda p:allu([sm(cap(p,(0,1.55,.6),(0,1.6,-.5),.36,.28),cap(p,(0,1.5,-.5),(0,1.8,-1.5),.26,.14),.1),cap(p,(-.14,.8,1.4),(-.18,2.1,.9),.07),cap(p,(.14,.8,1.4),(.18,2.1,.9),.07),cap(p,(-.75,2.15,.85),(.75,2.15,.85),.07)]),BD,.036,B=B,rough=.25,mat=2);M.a(lambda p:box(p,(0,1.05,0),(.3,.42,.45),.08)+.02*np.cos(p[1]*30),CH,.036,B=B,rough=.2,mat=2);M.a(lambda p:cyl(p,(0,1.95,1.3),.34,.12,2,.04),0xf4ecd8,.03,B=B);t=text2d('1',.36);M.a(lambda p:ext(t(p[0],p[1]-1.95),np.abs(p[2]-1.44)-.03,.008),0x1a1416,.018,B=((-.4,1.6,1.2),(.4,2.3,1.6)),jit=0)
    M.a(lambda p:sm(cap(p,(0,1.9,-.5),(0,2.6,.05),.42,.4),allu([cap(p,(t*.4,2.6,.1),(t*.66,2.2,.75),.14,.11) for t in(-1,1)]),.1),lambda q,n:np.where((np.abs(np.sin(q[1]*9))<.25)[:,None],lin(0xd8a040),lin(0x8a2028)),.036,B=B,rough=.6);M.a(lambda p:ell(p,(0,3.45,.2),(.68,.72,.66)),lambda q,n:np.where(((q[2]>.42)&(q[1]<3.72)&(np.abs(q[0])<.5))[:,None],lin(0xf6deb8),lin(0x14100f)),.036,B=B,rough=.25,mat=2);[M.a(lambda p,t=t:ell(p,(t*.22,3.4,.83),(.1,.03,.04)),0x100c0a,.014,B=B,mat=7) for t in(-1,1)];return M
G.save('kokeshi',koke(),11000)
def tans():
    M=Mo();B=((-3.9,-.1,-1.9),(3.9,6.4,1.9));WD2=0x7a4020;M.a(lambda p:box(p,(0,2.3,0),(3.4,1.6,1.4),.08),WD2,.07,B=B,rough=.35,mat=6,jit=.14)
    for j in range(3):
        M.a(lambda p,j=j:box(p,(0,1.25+j*1.02,1.42),(3.2,.44,.06),.04),0x8a4a26,.055,B=B,rough=.3,mat=6);[M.a(lambda p,j=j,x=x:(np.abs(p[0]-x)*.8+np.abs(p[1]-1.25-j*1.02)-.3)*.7+np.maximum(0,np.abs(p[2]-1.52)-.05),0x16120f,.036,B=B) for x in(-1.8,0,1.8)]
    for x in(-2.6,2.6):
        for z in(-1.1,1.1): wheel(M,x,.45,z,.45,.16,B,0x5a3418,ax=2,h=.045,tread=False)
    engine(M,(-1.8,3.9,0),1.0,B,.05);return M
G.save('ntansu',tans(),12000)
M=Mo();B=((-1.4,-.1,-1.3),(1.4,5.2,1.4));PK=0xf4a4a4;M.a(lambda p:cap(p,(0,.75,0),(0,2.2,0),.78,.74),PK,.045,B=B,rough=.5,mat=1);M.a(lambda p:ell(p,(0,3.55,0),(1.05,1.05,.95)),PK,.042,B=B,rough=.5,mat=1,jit=.02)
for t in(-1,1): M.a(lambda p,t=t:(lambda r:ell(r,(0,0,0),(.24,.42,.1)))(rot(p,(t*.68,4.5,0),2,t*.35)),PK,.034,B=B,mat=1);M.a(lambda p,t=t:L(L(p[0]-t*.42,p[1]-3.68)-.34,p[2]-.92)-.035,0x18141a,.022,B=B,rough=.2);M.a(lambda p,t=t:ell(p,(t*.4,3.7,.88),(.08,.1,.05)),0x080606,.018,B=B,mat=7);M.a(lambda p,t=t:ell(p,(t*.14,3.3,1.16),(.055,.09,.04)),0x9a4048,.018,B=B)
M.a(lambda p:U(cap(p,(-.1,3.7,.97),(.1,3.7,.97),.03),9.+0*p[0]),0x18141a,.02,B=B);M.a(lambda p:cyl([p[0]/1.3,p[1],p[2]],(0,3.32,1.0),.27,.14,2,.05),0xf08a8a,.034,B=B,mat=1);M.a(lambda p:allu([ell(p,(np.sin(a)*.8,2.52-.12*np.cos(a),np.cos(a)*.8),(.14,.14,.14)) for a in np.arange(-6,7)*.32]),0xfaf6ee,.034,B=B,rough=.1,mat=2);G.save('miton',M,6000)
M=Mo();B=((-1.3,-.1,-1.2),(1.3,3.9,1.3));M.a(lambda p:sm(ell(p,(0,1.35,0),(.85,1.1,.78)),ell(p,(0,2.75,.05),(.62,.62,.58)),.2),0xf6f2ea,.038,B=B,rough=.6,mat=1,jit=.02);M.a(lambda p:I(cyl(p,(0,1.15,.82),.6,.42,1,.06),-cyl(p,(0,1.5,.82),.48,.3,1,.04))+.03*np.sin(p[1]*22)*np.sin(np.arctan2(p[2]-.82,p[0])*10),0xb07a42,.036,B=B,mat=6);M.a(lambda p:allu([ell(p,(np.cos(i*2.4)*.3,1.6+.08*(i%3),.82+np.sin(i*2.4)*.3),(.16,.13,.16)) for i in range(9)])+ns(p,6)*.05,0xd87a24,.032,B=B)
for t in(-1,1): M.a(lambda p,t=t:ell(p,(t*.8,1.5,.35),(.16,.5,.3)),0xf0ebe0,.032,B=B,mat=1);M.a(lambda p,t=t:ell(p,(t*.3,.07,.3),(.22,.07,.34)),0xf0a030,.026,B=B);M.a(lambda p,t=t:ell(p,(t*.24,2.85,.58),(.07,.08,.05)),0x080606,.016,B=B,mat=7)
M.a(lambda p:cap(p,(0,2.68,.6),(0,2.62,.85),.1,.03),0xf0a030,.02,B=B);G.save('fueler',M,5500)
M=Mo();B=((-1.9,-.1,-1.9),(1.9,4.4,1.9));drum(M,0x7a4434,B,(0,.25,0),s=1.75);M.a(lambda p:allu([box(rot(p,(np.cos(a)*1.2,.2,np.sin(a)*1.2),1,-a),(0,0,0),(.42,.2,.26),.05) for a in(.4,1.9,3.4,5.0)]),0xa84a34,.045,B=B);M.a(lambda p:allu([cap(p,(np.cos(i*2.4)*.45,2.7,np.sin(i*2.4)*.45),(np.cos(i*2.4)*.3,3.5+.3*(i%3),np.sin(i*2.4)*.3),.28,.05) for i in range(8)]),lambda q,n:lin(0xff4a10)*(1-np.clip((q[1]-2.8)*1.1,0,1)[:,None])+lin(0xffd050)*np.clip((q[1]-2.8)*1.1,0,1)[:,None],.045,B=B,em=1.,occ=False);G.save('firedrum',M,6000)
# 建物
B=((-13,-.3,-8),(13,10.6,2));M=Mo();ST=0xc8c4bc;M.a(lambda p:I(box(p,(0,3.6,-3.4),(12.0,3.6,3.4),.2),-allu([box(p,(x,2.6,0),(.95,1.45,.5),.08) for x in(-10.6,-8.4,-6.2,-4.0,5.2,7.4,9.6)]))+.02*np.exp(-(rp(p[1],.7)/.04)**2),ST,.11,B=B,rough=.3,mat=2,jit=.05);M.a(lambda p:allu([box(p,(x,2.6,-.35),(1.0,1.5,.05),.02) for x in(-10.6,-8.4,-6.2,-4.0,5.2,7.4,9.6)]),0xf0b46a,.11,B=B,rough=.08,mat=3,em=.28,occ=False);M.a(lambda p:box(p,(0,8.2,-2.8),(12.1,1.5,3.0),.12),0xd8d4cc,.12,B=B,rough=.4,mat=2);M.a(lambda p:box(p,(0,6.3,.12),(12.1,.42,.26),.08),0xc0303a,.09,B=B,rough=.3,mat=2);t=text2d('DRIVE-IN',1.7);M.a(lambda p:ext(t(p[0],p[1]-8.2),np.abs(p[2]-.26)-.08,.02),0xc0303a,.045,B=((-6,7,0),(6,9.6,.7)),rough=.3,em=.25,jit=0)
M.a(lambda p:I(box(p,(-1.2,2.4,.15),(1.6,2.4,.12),.04),-allu([box(p,(-1.2+s*.75,2.6,.2),(.58,1.7,.5),.04) for s in(-1,1)])),0x9a9aa2,.06,B=B,mat=2,rough=.3);M.a(lambda p:box(p,(-1.2,2.4,.05),(1.5,2.3,.05),.02),0xf0b46a,.08,B=B,em=.3,occ=False,rough=.1,mat=3);G.save('diner',M,20000)
B=((-6.8,-.2,-5),(6.8,9.4,3));M=Mo();M.a(lambda p:box(p,(0,7.4,-1),(6.0,1.0,3.2),.12),lambda q,n:np.where((q[1]<6.75)[:,None],lin(0xc0303a),lin(0xf0ece0)),.09,B=B,rough=.35,mat=2);M.a(lambda p:allu([cap(p,(x,0,z),(x,6.5,z),.15) for x in(-5.2,5.2) for z in(-3.4,1.4)]),0xa8a4a0,.06,B=B,mat=2,rough=.4);M.a(lambda p:box(p,(0,.2,-.4),(4.0,.25,1.2),.18),0xc4beb2,.07,B=B)
for x in(-1.9,1.9): M.a(lambda p,x=x:U(box(p,(x,1.9,-.4),(.62,1.55,.45),.1),box(p,(x,3.6,-.4),(.42,.2,.36),.08)),0xc83a3a,.055,B=B,rough=.3,mat=2);M.a(lambda p,x=x:box(p,(x,2.6,.08),(.42,.42,.04),.02),0xf6f0e0,.04,B=B);M.a(lambda p,x=x:L(p[0]-x,p[1]-4.2,p[2]+.4)-.5,0xfff4dc,.05,B=B,em=.55,rough=.1);M.a(lambda p,x=x:sm(cap(p,(x+.62,2.8,-.2),(x+1.0,1.2,0),.07),cap(p,(x+1.0,1.2,0),(x+.72,2.0,.2),.07),.05),0x1c1a1e,.035,B=B)
G.save('gas',M,11000)
B=((-3.2,-.2,-.8),(3.4,13,.8));M=Mo();M.a(lambda p:box(p,(-.4,5.4,0),(.32,5.4,.32),.06),0xc0303a,.08,B=B,rough=.35,mat=2);M.a(lambda p:ext(L(p[0]+.4,p[1]-11.6)-(.75+.42*np.cos(np.arctan2(p[0]+.4,p[1]-11.6)*5)),np.abs(p[2])-.16,.05)*.8,0xfff2c0,.06,B=B,em=.7);M.a(lambda p:ext(poly(p[0],p[1],[(-2.6,8.0),(2.6,9.9),(2.2,8.7),(-2.2,7.0)]),np.abs(p[2])-.22,.05),0xf0c840,.07,B=B,rough=.3,em=.15);G.save('starsign',M,5000)
B=((-4.2,-.2,-.8),(4.6,8.4,.8));M=Mo();M.a(lambda p:cap(p,(-.4,0,0),(-.4,5,0),.2),0x9a9aa0,.06,B=B,mat=2);M.a(lambda p:ext(poly(p[0],p[1],[(-3.6,7.3),(1.4,7.3),(1.4,8.0),(3.9,6.2),(1.4,4.4),(1.4,5.1),(-3.6,5.1)]),np.abs(p[2])-.2,.06),0x3aa098,.07,B=B,rough=.3,mat=2);M.a(lambda p:allu([ell(p,(x,y,.24),(.14,.14,.08)) for x in np.linspace(-3.2,1.2,9) for y in(5.4,7.0)]+[ell(p,(1.7+i*.6,(4.95+i*.42) if k else (7.45-i*.42),.24),(.14,.14,.08)) for i in range(4) for k in(0,1)]),0xffe8a0,.036,B=B,em=.9,occ=False);t=text2d('EAT',1.1);M.a(lambda p:ext(t(p[0]+1.0,p[1]-6.2),np.abs(p[2]-.22)-.06,.015),0xfff4dc,.036,B=((-2.6,5.4,0),(.8,7,.5)),jit=0);G.save('arrow',M,7000)
def cactus(s): M=Mo();B=((-1.8,-.1,-1.2),(1.8,5,1.2));r=np.random.RandomState(s);h=2.6+r.rand()*1.4;f=lambda d,p,x,z:d+.045*np.cos(np.arctan2(p[2]-z,p[0]-x)*10);M.a(lambda p:sm(f(cap(p,(0,0,0),(0,h,0),.42,.38),p,0,0),allu([sm(cap(p,(0,h*k,0),(t*.95,h*k+.12,0),.24),cap(p,(t*.95,h*k+.12,0),(t*1.0,h*k+1.0,0),.24,.21),.1) for t,k in((-1,.42),(1,.55))]),.1)+ns(p,7)*.02,0x4a8a50,.05,B=B,rough=.6,mat=5,jit=.1);M.a(lambda p:allu([ell(p,(x,y,0),(.13,.12,.13)) for x,y in((0,h+.42),(-1,h*.42+1.35),(1,h*.55+1.35))]),0xf07a9a,.03,B=B);return M
G.save('cactus0',cactus(1),3500);G.save('cactus1',cactus(3),3500)
M=Mo();tuft(M,20,.9,(0x9aa07a,0x7a8a62),5,((-1.4,-.2,-1.4),(1.4,1.8,1.4)),r=.5);G.save('sage',M,2600);M=Mo();B=((-1.6,-.2,-1.4),(1.6,1.5,1.4));M.a(lambda p:sm(ell(p,(0,.3,0),(1.0,.55,.8)),ell(p,(.8,.2,.3),(.5,.36,.45)),.1)+ns(p,1.6)*.14,0xb89a80,.06,B=B,mat=0,jit=.1);G.save('stone',M,1400)
B=((-14.2,-.1,-.4),(14.2,2.2,.4));M=Mo();M.a(lambda p:allu([cap(p,(-14,1.4,0),(14,1.4,0),.11),cap(p,(-14,.75,0),(14,.75,0),.1),I(box([rp(p[0],2.0),p[1],p[2]],(0,.9,0),(.14,.95,.14),.04),np.abs(p[0])-14)])+ns([p[0]*.4,p[1],p[2]],2)*.03,0x9a6a44,.055,B=B,mat=6);G.save('fence',M,5000)
M=Mo();B=((-.7,-.1,-.7),(.7,1.5,.7));M.a(lambda p:U(I(L(p[0],p[2])-.38+p[1]*.26,p[1]-1.3)*.9-.02,box(p,(0,.06,0),(.52,.07,.52),.03)),lambda q,n:np.where(((np.abs(q[1]-.62)<.17))[:,None],lin(0xf6f2ea),lin(0xf0641c)),.034,B=B,rough=.4);G.save('pylon',M,900)
def mesa(s): M=Mo();r=np.random.RandomState(s);B=((-9,-.5,-7),(9,8,7));a=r.rand()*6;M.a(lambda p:I(L(p[0]*.8,p[2])-(5.2+.5*np.sin(np.arctan2(p[2],p[0])*3+a)+.35*np.sin(np.arctan2(p[2],p[0])*11)*np.where(p[1]>2.2,1,.4)+np.maximum(0,2.6-p[1])*1.1),p[1]-6.4+ns(p,.25)*.5)*.6+.06*np.sin(p[1]*5+ns(p,.3)*2),lambda q,n:lin(0xb0583a)*(.8+.35*(np.sin(q[1]*3.4+ns(q,.3)*1.5)*.5+.5))[:,None],.2,B=B,rough=.9,jit=.1);return M
G.save('mesa0',mesa(1),6000,ground=None);G.save('mesa1',mesa(5),6000,ground=None)
# 直線コース: 観客席、信号
B=((-9.4,-.2,-4.6),(9.4,7,4));M=Mo();M.a(lambda p:allu([box(p,(0,.55+i*.85,2.6-i*1.25),(9,.11,.62),.04) for i in range(6)]+[box(p,(0,.3+i*.85,3.1-i*1.25),(9,.28,.05),.02) for i in range(6)]+[I(cap([rp(p[0],3.6),p[1],p[2]],(0,0,2.8),(0,5.6,-3.9),.12),np.abs(p[0])-9)]+[cap(p,(-9,6.1,-4.1),(9,6.1,-4.1),.08)]),0xb09a80,.085,B=B,mat=6,jit=.14);G.save('stands',M,8000)
def fan(s): M=Mo();person(M,arms=[((-.62,3.75,0),(-1.0,4.4,.1),(-.8,5.3,.15)),((.62,3.75,0),(1.0,4.4,.1),(.85,5.3,.15))] if s else None,c=0xc4dcea,h=.075);return M
G.save('fan0',fan(0),1500);G.save('fan1',fan(1),1500)
B=((-1.6,-.1,-.9),(1.6,14.4,.9));M=Mo();M.a(lambda p:U(cap(p,(0,0,0),(0,13.4,0),.2),box(p,(0,.2,0),(.9,.2,.6),.06)),0x5a5a62,.07,B=B,mat=2)
for i in range(7):
    for s in(-1,1): M.a(lambda p,i=i,s=s:I(cyl(p,(s*.72,12.8-i*1.5,.1),.62,.34,2,.08),-cyl(p,(s*.72,12.8-i*1.5,.5),.5,.24,2,.03)),0x2a2a30,.06,B=B,rough=.4);M.a(lambda p,i=i,s=s:ell(p,(s*.72,12.8-i*1.5,.28),(.46,.46,.16)),(0x4a5a5a,0x7a4210,0x7a4210,0x7a4210,0x1a4a20,0x5a1418,0x5a1418)[i],.05,B=B,rough=.08,mat=2)
G.save('xtree',M,8000);G.write()
