from lib import *
G=Group('hub')
# たたみ: 四畳半のまわし敷き
M=Mo();T=[(-1.35,2.16,3.15,1.2,0),(2.34,1.35,1.2,3.15-1.14,1),(-2.4,-1.3,1.15,2.0,1),(.0-.02,.05,1.05,.8,0),(1.35,-2.16,3.0,1.2,0)]
B=((-4.4,-.2,-4.4),(4.4,.6,4.4))
R=[(-4.,-1.0,1.5,4.,0),(1.6,4.,-1.6,4.,1),(-4.,-1.6,-4.,1.4,1),(-1.5,1.5,-1.5,1.4,0),(-1.5,4.,-4.,-1.7,0)]
R=[(-4,1.3,1.4,4,0),(1.4,4,-1.3,4,1),(-4,-1.4,-4,1.3,1),(-1.3,1.3,-1.3,1.3,0),(-1.3,4,-4,-1.4,0)]
for x0,x1,z0,z1,d in R:
    cx,cz,w,l=(x0+x1)/2,(z0+z1)/2,(x1-x0)/2-.02,(z1-z0)/2-.02
    M.a(lambda p,cx=cx,cz=cz,w=w,l=l,d=d:box(p,(cx,.16,cz),(w,.16,l),.05)-.010*np.sin((p[2] if d==0 else p[0])*34)+ns(p,1)*.01,lambda q,n,cx=cx,cz=cz,w=w,l=l,d=d:np.where(((np.abs(q[2]-cz)>l-.17) if d==0 else (np.abs(q[0]-cx)>w-.17))[:,None],lin(0x2f4a34),lin(0xb9b56a)*(1+.10*np.sin((q[2] if d==0 else q[0])*34))[:,None]),.05,B=B,rough=.9,jit=.07)
M.a(lambda p:box(p,(0,.12,0),(3.98,.12,3.98),.03),0x26382a,.09,B=B) # たたみの下
G.save('tatami',M,16000,ground=0.)
M=Mo();B=((-2,-.1,-1.6),(2,1.4,1.6));M.a(lambda p:cyl(p,(0,.86,0),1.5,.085,1,.05)+.012*np.exp(-((((p[0]*1.4)%1)-.5)/.03)**2),0x9a5a2c,.04,B=B,rough=.4,mat=6,jit=.14);M.a(lambda p:np.abs(L(p[0],p[2])-1.2)*0+cyl(p,(0,.7,0),1.24,.1,1,.03),0x7a4422,.04,B=B,mat=6)
for i in range(4): a=.785+i*1.571;M.a(lambda p,a=a:cap(p,(np.cos(a)*.95,.7,np.sin(a)*.95),(np.cos(a)*1.12,.06,np.sin(a)*1.12),.13,.09),0x7a4422,.035,B=B,mat=6)
G.save('chabudai',M,3600,ground=0.)
M=Mo();B=((-2,-.1,-.6),(2,5.2,.6));M.a(lambda p:I(box(p,(0,2.3,0),(1.5,2.36,.22),.05),-box(p,(0,2.1,0),(1.16,2.16,.5),.03)),0xf4f0ea,.05,B=B,rough=.6);G.save('doorf',M,2500,ground=0.)
M=Mo();B=((-.2,-.1,-.4),(2.6,4.6,.5))
def leaf(p):
    d=box(p,(1.14,2.1,0),(1.12,2.08,.08),.03)
    for y,h in((3.05,.78),(1.15,.78)): d=I(d,-I(box(p,(1.14,y,.1),(.72,h,.04),.02),-box(p,(1.14,y,.1),(.62,h-.1,.08),.03)));
    return d
M.a(leaf,0xeeeae4,.045,B=B,rough=.55);M.a(lambda p:U(ell(p,(2.05,2.1,.2),(.13,.13,.12)),cap(p,(2.05,2.1,0),(2.05,2.1,.15),.05)),0xc8962e,.025,B=B,rough=.2,mat=2);G.save('doorl',M,3000,ground=0.)
M=Mo();M.a(lambda p:box(p,(0,2.1,-.1),(1.2,2.12,.02),.01),0xfff0d0,.06,B=((-2,-.1,-.6),(2,5,.6)),em=1.,jit=0,occ=False);G.save('doorg',M,400,ground=None)
# 台座: ひびの入った白い石
M=Mo();M.a(lambda p:sm(cyl(p,(0,1.35,0),1.28+.05*np.sin(np.arctan2(p[2],p[0])*13)*0+.10*(1-p[1]/2.7),1.33,1,.12),9.+0*p[0],.01)+.03*np.exp(-(ns(p,.55,4)/.05)**2)+ns(p,2.4)*.025+.03*np.cos(np.arctan2(p[2],p[0])*16)*np.clip(1-np.abs(p[1]-1.2)*.9,0,1),0xe9e6e2,.06,B=((-2,-.1,-2),(2,3.2,2)),rough=.8,jit=.05);G.save('pedestal',M,6000,ground=0.)
# ---- 12の世界の、手のひらの模型 ----
B=((-1.9,-.4,-1.9),(1.9,3,1.9));sv=lambda n,M,t=7000:G.save('frag_'+n,M,t,ground=None,aok=.9)
slab=lambda M,c,h=.13,w=1.25,mat=0:M.a(lambda p:box(p,(0,h,0),(w,h,w),.05)+ns(p,2)*.02,c,.045,B=B,mat=mat)
def tree(M,x,z,s,c=0x2c5a3c,sn=True):
    y=.24
    for i in range(3): M.a(lambda p,i=i:I(L(p[0]-x,p[2]-z)-(y+s*(.55+i*.33)-p[1])*.55,-(p[1]-y-s*(.12+i*.28)))*.8-.015,c if i<2 or not sn else 0xf4f7fb,.028,B=B)
M=Mo();slab(M,0xdfe9f2);M.a(lambda p:(p[1]-.22-1.55*np.exp(-L(p[0]-.1,p[2]+.35)*1.75)+.05*np.cos(np.arctan2(p[2]+.35,p[0]-.1)*11)*np.clip(L(p[0]-.1,p[2]+.35),0,.5))*.55,lambda q,n:np.where((q[1]+.12*np.cos(np.arctan2(q[2]+.35,q[0]-.1)*11)>.98)[:,None],lin(0xf7faff),lin(0x3d5a94)),.035,B=((-1.15,.1,-1.15),(1.15,2.2,1.15)));M.a(lambda p:cyl([p[0]/1.5,p[1],p[2]],(.05,.29,.75),.5,.03,1,.02),0x7cc6dc,.03,B=B,rough=.08,mat=8)
for x,z in((-.95,.3),(-1,.75),(1.0,.35),(.98,.8)): tree(M,x,z,.42)
sv('lake',M)
M=Mo();slab(M,0x7f9560);M.a(lambda p:box(p,(0,.62,-.25),(1.1,.38,.36),.02),lambda q,n:np.where(((np.abs(((q[0]*4.4)%1)-.5)<.24)&(np.abs(((q[1]-.24)*2.7)%1-.5)<.27)&(np.abs(n[:,2])>.5))[:,None],lin(0x6a4a38),lin(0xecd9a4)),.024,B=B,jit=.03);M.a(lambda p:I(poly(p[2]+.25,p[1],[(-.5,.98),(0,1.32),(.5,.98)]),np.abs(p[0])-1.2)-.02,0x858c9c,.03,B=B);M.a(lambda p:box(p,(0,.72,.2),(.24,.5,.2),.02),0xe6cf98,.028,B=B);M.a(lambda p:I(poly(p[0],p[1],[(-.34,1.2),(0,1.5),(.34,1.2)]),np.abs(p[2]-.2)-.26)-.015,0x858c9c,.026,B=B)
for x,z in((-.9,.75),(.85,.8),(.35,.95)): M.a(lambda p,x=x,z=z:U(ell(p,(x,.72,z),(.24,.3,.24))+ns(p,5)*.05,cap(p,(x,.2,z),(x,.6,z),.045)),0xe5a227,.03,B=B)
sv('haihei',M,8000)
def ekr(M,c,s,B,h=.03):
    X,Y,Z=c;q=lambda p:[(p[0]-X)/s,(p[1]-Y)/s,(p[2]-Z)/s]
    M.a(lambda p:(lambda q:sm(ell(q,(0,0,0),(1.5,.21,.2)),ell(q,(1.0,.1,0),(.35,.14,.14)),.1))(q(p))*s,0xa08c68,h,B=B,jit=.14);M.a(lambda p:(lambda q:box([q[0]+np.abs(q[2])*.15,q[1],q[2]],(.0,-.02,0),(.36,.045,.95),.03))(q(p))*s,0x8a7a58,h,B=B)
    M.a(lambda p:(lambda q:U(ext(poly(q[0],q[1],[(-1.45,.05),(-1.62,.85),(-1.2,.85),(-.85,.1)]),np.abs(q[2])-.04,.02),box([q[0]+np.abs(q[2])*.3,q[1],q[2]],(-1.35,.82,0),(.2,.03,.62),.02)))(q(p))*s,0x8a7a58,h,B=B)
    for z in(-1,1):
        for k in range(3): M.a(lambda p,z=z,k=k:(lambda q:cap(q,(.55+k*.02,.26+k*.0,z*(.24+k*.17)),(.92,.28,z*(.24+k*.17)),.085))(q(p))*s,0x4c4a44,h,B=B)
M=Mo();slab(M,0x3f93b8,mat=8);ekr(M,(0,.62,0),.8,((-1.6,.1,-1.2),(1.6,1.9,1.2)),.022);sv('kasumi',M,8000)
M=Mo();M.a(lambda p:ell(p,(0,.1,0),(1.25,.34,1.1))+ns(p,1.6)*.09,0xf4f7fb,.045,B=B,mat=4);M.a(lambda p:sm(cap(p,(.35,.2,0),(.45,.9,0),.11,.09),cap(p,(.45,.9,0),(.32,1.5,0),.09,.08),.05)+.012*np.sin(p[1]*30),0x9a6a3a,.03,B=B,mat=6)
for i in range(6):
    a=i*1.047+.3;M.a(lambda p,a=a:(lambda q:ell([q[0],q[1]+.55*q[0]*q[0]*.7-.25*q[0],q[2]],(.5,0,0),(.6,.05,.17))*.6+.01*np.sin(q[0]*26))(rot(p,(.32,1.55,0),1,a)),0x3f8e3c,.026,B=B,rough=.5)
for i in range(4): M.a(lambda p,i=i:cap(p,(.12-i*.07,1.35,.18),(.02-i*.09,1.02,.22),.06),0xf2cf3a,.022,B=B,rough=.4)
M.a(lambda p:ell(p,(-.62,.66,.25),(.25,.36,.23)),lambda q,n:np.where(((q[2]>.32)&(q[1]<.86))[:,None],lin(0xfaf6ea),lin(0x23262e)),.024,B=B,rough=.5,jit=.02);M.a(lambda p:cap(p,(-.62,.86,.44),(-.62,.83,.58),.05,.015),0xf0962a,.018,B=B);sv('banana',M)
M=Mo();slab(M,0x8c8d99);M.a(lambda p:(L(p[0],p[2])*0+(np.abs(p[0])+np.abs(p[2]))*.75+np.abs(p[1]-1.5)*.52-.62)*.72-.015,0x9fdcf6,.035,B=B,rough=.05,mat=8,jit=.04);sv('suzuki',M,2500)
def wave(M): M.a(lambda p:I(L(p[0],p[2])-1.28-.06*np.sin(np.arctan2(p[2],p[0])*9),np.abs(p[1]-.16-.05*np.sin(p[0]*7+p[2]*4))-.15)*.8,lambda q,n:np.where((ns(q,2.6)>.45)[:,None],lin(0xd6f0f6),lin(0x2f7fb6)),.04,B=B,rough=.15,mat=2)
def boat(M,B,s=1.,o=(0,0,0)):
    q=lambda p:[(p[i]-o[i])/s for i in range(3)]
    def hull(p):
        q_=q(p);x,y,z=q_;t=np.clip(np.abs(x)/1.15,0,1);w=.42*(1-t**2.4)+.015;bt=.28+.5*t**3;tp=.62+.55*t**3;d=I(I(np.abs(z)-w*np.clip((y-bt)/.3+.35,.1,1),bt-y),y-tp);inn=I(I(np.abs(z)-w+.07,.45-y+.4*t**3),np.abs(x)-1.0);return I(I(d,np.abs(x)-1.2),-inn)*.7*s+.012*np.sin(y*40)
    M.a(hull,0x8a4a26,.026,B=B,mat=6,jit=.16);M.a(lambda p:(lambda q:cap(q,(-.05,.4,0),(-.05,1.95,0),.045))(q(p))*s,0x5a3420,.024,B=B,mat=6);M.a(lambda p:(lambda q:box([q[0]-.22*np.cos((q[1]-1.25)*2.2)*np.clip(1-np.abs(q[2])*.8,0,1),q[1],q[2]],(-.02,1.3,0),(.025,.42,.46),.02))(q(p))*s*.8,lambda q,n:np.where((ns(q,1.7)>.35)[:,None],lin(0xd9b878),lin(0xf0dcae)),.022,B=B,rough=.95)
    M.a(lambda p:(lambda q:sm(cap(q,(1.1,1.1,0),(1.28,1.5,0),.07),cap(q,(1.28,1.5,0),(1.46,1.44,0),.09,.04),.06))(q(p))*s,0x7a3f22,.022,B=B,mat=6);M.a(lambda p:(lambda q:ext(poly(q[0],q[1],[(-.05,1.95),(-.5,1.88),(-.38,1.8),(-.5,1.7),(-.05,1.75)]),np.abs(q[2]-.04*np.sin(q[0]*9))-.012,.008))(q(p))*s,0x3a3f78,.018,B=B)
M=Mo();wave(M);boat(M,B);sv('takarabune',M,8000)
M=Mo();slab(M,0xa8683a,mat=6)
def bug(p): x,y,z=p[0],p[1]-.3,p[2];return U(sm(ell([x,y,z],(0,.42,0),(1.08,.36,.5)),ell([x,y,z],(-.08,.72,0),(.62,.4,.4)),.12),9.)
def bugc(q,n):
    c=np.tile(lin(0xf0dcae),(len(q[0]),1));c[(np.abs(np.abs(q[2])-.13)<.055)&(q[1]>.75)]=lin(0xc03a22);w=(q[1]>.98)&(q[1]<1.25)&((np.abs(q[2])>.24)|(np.abs(q[0]+.08)>.42))&(np.abs(((q[0]+.08)))>.05);c[w]=lin(0x2a3238);return c
M.a(bug,bugc,.026,B=B,rough=.3,mat=2,jit=.02)
for x in(-.68,.68):
    for s in(-1,1): M.a(lambda p,x=x,s=s:cyl(p,(x,.52,s*.46),.27,.1,2,.04),lambda q,n,x=x:np.where((L(q[0]-x,q[1]-.52)<.13)[:,None],lin(0xb8b8bd),lin(0x1d1d20)),.026,B=B)
for i in range(3): M.a(lambda p,i=i:cap(p,(.75+.05*i,1.05,-.12+i*.12),(.75+.05*i,1.32,-.12+i*.12),.05),0x9aa0a8,.02,B=B,rough=.2,mat=2)
sv('noroi',M,7000)
M=Mo();M.a(lambda p:cyl(p,(0,.13,0),1.22,.13,1,.05),0xb87a42,.04,B=B,mat=6,jit=.14)
for x in(-.62,.62): M.a(lambda p,x=x:L(L(p[0]-x,p[1]-.72)-.42,p[2])-.04,0x17171a,.022,B=B);M.a(lambda p,x=x:allu([I(np.abs((p[0]-x)*np.cos(a)+(p[1]-.72)*np.sin(a))-.008,I(L(p[0]-x,p[1]-.72)-.42,np.abs(p[2])-.01)) for a in np.arange(5)*.628])-.006,0x9a9aa0,.018,B=B,occ=False)
M.a(lambda p:allu([cap(p,a,b,.032) for a,b in(((-.62,.72,0),(-.2,.68,0)),((-.2,.68,0),(.42,1.1,0)),((-.2,.68,0),(-.28,1.16,0)),((-.28,1.1,0),(.42,1.12,0)),((.42,1.18,0),(.62,.72,0)),((.42,1.1,0),(.36,1.38,0)),((.36,1.38,-.2),(.36,1.38,.2)),((-.62,.72,0),(-.28,1.12,0)))]),0x17171a,.022,B=B,rough=.3,mat=2);M.a(lambda p:ell(p,(-.28,1.2,0),(.2,.05,.1)),0x3a2418,.022,B=B)
M.a(lambda p:box(p,(-.72,1.55,0),(.36,.3,.22),.03),lambda q,n:np.where(((np.abs(q[0]+.72)<.24)&(np.abs(q[1]-1.55)<.19)&(n[:,2]>.5))[:,None],np.where((L(q[0]+.62,q[1]-1.58)<.08)[:,None],lin(0xf6c83a),lin(0x2f4a86)),lin(0xb06a34)),.022,B=B,mat=6);M.a(lambda p:box(p,(-.72,1.9,0),(.4,.045,.26),.02),0x8a4a24,.024,B=B,mat=6);sv('padre',M,8000)
M=Mo();M.a(lambda p:box(p,(0,.15,0),(1.25,.15,1.25),.04)+ns(p,2.4)*.05,lambda q,n:np.where((q[0]+q[2]*.5+ns(q,1.2)*.3>.25)[:,None],lin(0xd9782a),lin(0x54484f)),.042,B=B,rough=.9,jit=.12);M.a(lambda p:box(p,(-.5,.55,-.1),(.5,.3,.42),.03),lambda q,n:np.where(((n[:,2]>.5)&(np.abs(np.abs(q[0]+.5)-.28)<.1)&(np.abs(q[1]-.6)<.09)|(n[:,2]>.5)&(np.abs(q[0]+.5)<.08)&(q[1]<.62))[:,None],lin(0x2a2a34),lin(0xefece6)),.024,B=B);M.a(lambda p:ell(p,(-.5,1.0,-.1),(.36,.36,.36)),0xf6f4ee,.028,B=B,rough=.4);M.a(lambda p:U(cap(p,(.62,.3,-.3),(.62,1.5,-.3),.03),L(p[0]-.62,p[1]-1.52,p[2]+.3)-.06),0xe8e4dc,.022,B=B);sv('kinsei',M,6000)
M=Mo();slab(M,0x667a48)
def wing(p):
    x,y,z=p[0],p[1]-.95,p[2];s=np.abs(x);d=I(I((-z-.85+s*.72),(z-.10-s*.32)),s-1.35);return I(d*.75,np.abs(y)-.13*np.clip(1-s/1.6,0,1)-.015*0)*.8-.03
M.a(wing,0xd4d8dd,.028,B=B,rough=.3,mat=2,jit=.03);M.a(lambda p:ell(p,(0,1.08,-.3),(.12,.12,.34)),0x2f4856,.024,B=B,rough=.08,mat=3)
for x in(-.75,-.42,.42,.75): M.a(lambda p,x=x:cap(p,(x,1.0,.1),(x,1.0,.55),.055,.035),0x9aa0a6,.02,B=B,rough=.3,mat=2)
M.a(lambda p:cap(p,(0,.2,0),(0,.9,0),.035),0x8a8a8a,.024,B=B)
for i in range(7): M.a(lambda p,i=i:ell(p,(np.cos(i*2.4)*1.02,.32,np.sin(i*2.4)*1.02),(.18,.14,.18))+ns(p,6)*.04,0x3f5f30,.03,B=B)
sv('bomber',M,7000)
M=Mo();M.a(lambda p:cap(p,(0,.1,0),(0,2.6,0),.07),0xa2a4ac,.03,B=B,rough=.25,mat=2);M.a(lambda p:box(p,(0,1.0,.12),(.82,.4,.22),.04),lambda q,n:np.where(((np.abs(q[0])<.6)&(np.abs(q[1]-1.0)<.24)&(n[:,2]>.5))[:,None],lin(0xfffaf0),lin(0xd9b352)),.026,B=B,rough=.4);M.a(lambda p:ell(p,(0,1.6,.1),(.2,.2,.2)),0xe0281e,.024,B=B,rough=.2,mat=1);M.a(lambda p:cyl(p,(0,.08,0),.5,.08,1,.03),0x8a8c96,.03,B=B,rough=.3,mat=2);sv('keiji',M,3500)
def ship(M,B,s=1.,o=(0,0,0),h=.022):
    q=lambda p:[(p[i]-o[i])/s for i in range(3)]
    def hull(p): x,y,z=q(p);t=np.clip((x-.2)/1.1,0,1);w=.24*(1-t**2.2)*(1-.35*np.clip((-x-.7)/.6,0,1)**2)+.01;return I(I(np.abs(z)-w*np.clip((y+.05)/.3+.55,.3,1),-y),I(y-.24-.10*t**2,np.abs(x)-1.28))*.8*s
    M.a(hull,lambda q_,n:np.where(((q_[1]-o[1])/s<.08)[:,None],lin(0x8a2e24),lin(0x59606c)),h,B=B)
    M.a(lambda p:(lambda q:allu([box(q,(.12,.42+i*.17,0),(.16-.025*i,.09,.13-.018*i),.02) for i in range(5)]+[cap(q,(.12,1.2,0),(.12,1.55,0),.02),box(q,(.12,1.24,0),(.03,.02,.2),.01)]))(q(p))*s,0x4d5460,h*.9,B=B);M.a(lambda p:(lambda q:cap(q,(-.25,.3,0),(-.32,.78,0),.09,.075))(q(p))*s,0x3e444e,h,B=B)
    for x,y,d in((.62,.3,1),(.42,.4,1),(-.62,.3,-1),(-.84,.3,-1)): M.a(lambda p,x=x,y=y,d=d:(lambda q:allu([box(q,(x,y,0),(.1,.055,.1),.03)]+[cap(q,(x+d*.08,y+.02,z),(x+d*.34,y+.06,z),.018) for z in(-.05,.05)]))(q(p))*s,0x656d7a,h*.8,B=B)
M=Mo();slab(M,0x3f86b4,mat=8);M.a(lambda p:(p[1]-.24-1.15*np.exp(-L((p[0]-.55),p[2]+.75)*2.1))*.6,0xb8492e,.035,B=((-1.15,.2,-1.15),(1.2,1.8,.1)));ship(M,((-1.5,.1,-.5),(1.5,2.4,.8)),.95,(-.05,.24,.25));sv('nagato',M,8000)
M=Mo();M.a(lambda p:I(box(p,(0,.5,0),(.54,.56,.03),.015),-box(p,(0,.5,.05),(.495,.495,.06),.005)),0x6a4128,.016,B=((-.7,-.2,-.2),(.7,1.2,.2)),mat=6,jit=.1);G.save('frame',M,1800,ground=None,aok=.6);G.write()
