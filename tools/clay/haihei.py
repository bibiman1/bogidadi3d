from parts import *
G=Group('haihei')
# 本館: 下見板の二階建て、鎧張りの屋根、長い縁側。手前の面が z=0
B=((-18.5,-.3,-8),(18.5,14.5,2.2));M=Mo();CR=0xecd9b0
def wins(p,z,h=.2): # 窓は、同じ形のくり返し
    x=rp(p[0]-.0,2.35);d=9.
    for y in(3.0,7.7): d=U(d,I(box([x,p[1],p[2]],(0,y,z),(.62,1.05,h),.03),np.abs(p[0])-16.2))
    return d
def body(p): d=box(p,(0,5.1,-3.7),(16.6,5.1,3.6),.04)+.05*((p[1]*2.1)%1);door=box(p,(-.1,1.9,-.1),(1.9,1.9,.6),.03);return I(I(d,-wins(p,-.1,.2)),-door)
M.a(body,CR,.12,B=B,rough=.9,jit=.05)
M.a(lambda p:I(wins(p,-.02,.06)-.13,-(wins(p,-.0,2.)+.02)),0xf6efe0,.075,B=B,rough=.8)
M.a(lambda p:I(np.minimum(np.abs(rp(p[0],2.35))-.035,np.minimum(np.abs(p[1]-3.0),np.abs(p[1]-7.7))-.035),I(wins(p,-.1,.5),np.abs(p[2]+.12)-.05)),0xf6efe0,.06,B=B,occ=False)
M.a(lambda p:I(box(p,(0,5.3,-.42),(16.3,3.6,.08),.02),wins(p,-.3,.5)-.05),lambda q,n:np.where((np.sin(np.floor(q[0]/2.35+.5)*7.3+np.floor(q[1]/5)*3.)>-.1)[:,None],lin(0xffbe6a),lin(0xb08a94)),.075,B=B,rough=.15,em=.42,occ=False,mat=3,jit=.1)
RF=0x7d7c86
def roof(p): a=.72;return I(I((p[1]-10.0-(1.0-np.abs(p[2]+3.7)*.0)-(4.2-np.abs(p[2]+3.7))*.72)*.8,(p[1]-10.6-(17.5-np.abs(p[0]))*1.1)*.67),10.0-p[1])+.06*np.exp(-(rp(p[0],.8)/.08)**2)
M.a(roof,RF,.12,B=B,rough=.6,mat=2,jit=.07);M.a(lambda p:box(p,(-13,13.3,-3.7),(.5,1.3,.5),.05)+.03*np.exp(-(rp(p[1],.35)/.04)**2),0x9a4a36,.07,B=((-14,10,-5),(-12,15,-3)))
M.a(lambda p:I(np.abs(p[1]-5.35-(-p[2])*.35+.35)*.9-.08,I(np.abs(p[0])-17.4,np.abs(p[2]-.75)-.95))-.02*np.exp(-(rp(p[0],.8)/.08)**2),RF,.085,B=B,rough=.6,mat=2);M.a(lambda p:box(p,(0,.25,.8),(17.4,.25,1.0),.04)+.03*np.exp(-(rp(p[0],.7)/.04)**2),0x8a5a38,.085,B=B,mat=6);M.a(lambda p:I(cap([rp(p[0],4.35),p[1],p[2]],(0,.4,1.6),(0,5.2,1.6),.13),np.abs(p[0])-17.45),0x8a5a38,.06,B=B,mat=6)
M.a(lambda p:U(box(p,(0,.12,2.0),(2.2,.12,.35),.03),box(p,(-.1,1.95,-.35),(1.85,1.9,.06),.02)+.03*np.exp(-(rp(p[0],.45)/.05)**2)),0x5a3a2a,.07,B=B,mat=6);M.a(lambda p:I(box(p,(-.1,1.95,.02),(2.15,2.15,.14),.03),-box(p,(-.1,1.8,0),(1.85,2.0,.4),.03)),0xf6efe0,.06,B=B)
G.save('facade',M,46000,ground=0.)
Y1,Y2,Y3=0xf0b52c,0xe58a22,0xcf5a24
M=Mo();blob_tree(M,6.4,1.75,(Y1,Y2),1,28,h=.08);G.save('ginkgo0',M,13000);M=Mo();blob_tree(M,7.4,1.6,(Y1,Y1,Y3),4,28,h=.085);G.save('ginkgo1',M,13000);M=Mo();blob_tree(M,6.6,1.8,(Y1,Y2),7,9,h=.2);G.save('ginkgofar',M,1300)
M=Mo();blob_tree(M,9.6,3.0,(Y1,Y1,Y3),9,34,h=.12);B=((-4,-.3,-4),(4,1.4,4));M.a(lambda p:L(np.maximum(np.abs(L(p[0],p[2])-2.7)-.12,0),np.maximum(np.abs(p[1]-.25)-.2,0))-.1+.05*np.exp(-(rp(np.arctan2(p[2],p[0])*2.7,.62)/.05)**2),0xa39c98,.07,B=B,jit=.12);M.a(lambda p:ell(p,(0,.1,0),(2.7,.42,2.7))+ns(p,3)*.08,lambda q,n:np.where((ns(q,2.6)>0)[:,None],lin(Y1),lin(Y2)),.08,B=B,jit=.15);G.save('ginkgobig',M,24000)
# 花の門
B=((-4.2,-.3,-1.4),(4.2,7.2,1.4));M=Mo()
for s in(-1,1): M.a(lambda p,s=s:box(p,(s*2.1,2.7,0),(.28,2.7,.3),.05),WD,.05,B=B,mat=6);M.a(lambda p,s=s:cap(p,(s*2.0,4.0,0),(s*1.2,4.8,0),.12),WD,.04,B=B,mat=6)
M.a(lambda p:box(p,(0,5.35,0),(3.3,.62,.32),.06),0xa4683c,.05,B=B,mat=6);M.a(lambda p:box(p,(0,5.35,.34),(1.5,.42,.06),.03),0xe6bd86,.035,B=B,mat=6);t=text2d('Hi Hey Win',.34);M.a(lambda p:ext(t(p[0],p[1]-5.35),np.abs(p[2]-.40)-.035,.01),0x6a3a20,.018,B=((-1.5,5,.2),(1.5,5.8,.6)),jit=0)
r=np.random.RandomState(3);LV=[(s*(2.1+r.normal()*.32),y+r.normal()*.12,r.normal()*.22,.24+.1*r.rand()) for s in(-1,1) for y in np.linspace(.4,5.9,15)]+[(x,6.05+r.normal()*.14,r.normal()*.2,.24+.08*r.rand()) for x in np.linspace(-3.2,3.2,14)]+[(s*(2.3+r.normal()*.5),.3+r.rand()*.8,.2+r.normal()*.3,.34) for s in(-1,1) for _ in range(9)]
for k,c in enumerate((0x3c6a3a,0x5a8a48)): M.a(lambda p,k=k:allu([ell(p,(x,y,z),(q,q*.8,q)) for i,(x,y,z,q) in enumerate(LV) if i%2==k])+ns(p,5)*.09,c,.055,B=B,jit=.12,mat=5)
FL=[(s*x,y,z,q) for s in(-1,1) for x,y,z,q in((2.4,.75,.75,.42),(1.7,1.0,.6,.3),(3.0,1.15,.55,.3),(2.5,5.8,.45,.36),(2.0,4.2,.45,.24),(2.6,2.7,.4,.24))]
for k,c in enumerate((0xb8352c,0xf6e6da)): M.a(lambda p,k=k:allu([L(p[0]-x,p[1]-y,p[2]-z)-q+.05*np.sin(np.arctan2(p[1]-y,p[0]-x)*5+L(p[0]-x,p[1]-y)*16) for i,(x,y,z,q) in enumerate(FL) if (i+(i>5))%2==k]),c,.04,B=B,rough=.7,jit=.05,mat=1)
G.save('arch',M,26000)
# 屋台
M=Mo();B=stall(M,3.7,0x7f9a55,0xf2e2b0,0x6c8a48,back=0x6a4a30);r=np.random.RandomState(1)
for y in(2.5,3.25,4.0):
    M.a(lambda p,y=y:box(p,(0,y,-.85),(3.4,.04,.3),.02),0x9a6a40,.04,B=B,mat=6)
    for i in range(10): c=[0xd9b33c,0xe3a2a0,0x7a9a50,0xf0e2c0,0xb8483a,0x5a78a8][r.randint(6)];w=.13+.05*r.rand();M.a(lambda p,y=y,i=i,w=w:box(p,(-3.0+i*.66,y+.24,-.8),(w,.2,.13),.04),c,.034,B=B,jit=.05)
for x in(-1.4,1.2): M.a(lambda p,x=x:(lambda q:U(cap(q,(-.8,0,0),(.9,.02,0),.045),sm(cap(q,(-.8,0,0),(-1.3,-.12,0),.08,.13),cap(q,(-.7,0,0),(-.3,0,0),.08),.05)))(rot(p,(x,2.05,1.0),1,.25)),0x3a2a26,.028,B=B,rough=.3,mat=2)
G.save('shateki',M,20000)
M=Mo();B=stall(M,2.75,0x33456f,0xe9dcc0,0x2c3b62,n=6);M.a(lambda p:box(p,(-.3,2.05,.8),(1.6,.16,.42),.04),0x26262a,.04,B=B,rough=.4,mat=2);M.a(lambda p:I(ell(p,(-.3,2.2,.8),(1.45,.24,.34)),2.12-p[1])+.05*np.sin(p[0]*17+np.sin(p[2]*13)*2)+ns(p,6)*.04,lambda q,n:np.where((ns(q,5,2)>.35)[:,None],lin(0x7a9a3a),lin(0xb0702c)),.035,B=B,rough=.4,jit=.2);G.save('yakisoba',M,13000)
M=Mo();B=stall(M,2.7,0xb8382c,0xf2dcc0,0xb07a50,n=7);M.a(lambda p:U(cyl(p,(1.3,2.25,.8),.62,.35,1,.08),I(L(p[0]-1.3,p[1]-2.8,p[2]-.8)-.66,-(L(p[0]-1.3,p[1]-2.95,p[2]-.8)-.56))),0xb6bac4,.04,B=B,rough=.2,mat=2)
for i,c in enumerate((0xf6bcd0,0xfdf2f4,0xbfd8f0)): M.a(lambda p,i=i:ell(p,(-1.7+i*.8,2.95,.8),(.36,.44,.36))+ns(p,3)*.07,c,.045,B=B,mat=4);M.a(lambda p,i=i:cap(p,(-1.7+i*.8,1.9,.8),(-1.7+i*.8,2.6,.8),.035),0xd8b070,.03,B=B)
G.save('wataame',M,15000)
M=Mo();B=stall(M,2.8,0xf0dcb4,0xfaf2e0,0xf4ead6,n=9);M.a(lambda p:box([p[0],p[1]-.05*np.abs(np.sin((p[0]+.6)*2.6)),p[2]],(-.6,1.98,1.0),(.62,.06,.4),.03),0xf7f0de,.03,B=B);M.a(lambda p:box(p,(1.6,2.2,.9),(.36,.3,.28),.05),0xb0342a,.035,B=B,rough=.4);M.a(lambda p:sm(cap(p,(.6,1.95,.95),(.6,2.3,.95),.16,.07),ell(p,(.6,2.42,.95),(.08,.08,.08)),.04),0xd6a63a,.026,B=B,rough=.2,mat=2);G.save('uketsuke',M,14000)
def board(M,B):
    for x in(-1.4,1.4): M.a(lambda p,x=x:box(p,(x,1.5,0),(.12,1.6,.12),.03),0x5a3826,.045,B=B,mat=6)
    M.a(lambda p:I(np.abs(p[1]-4.35+np.abs(p[2])*.5)*.85-.1,I(np.abs(p[0])-2.0,np.abs(p[2])-.62)),0x4a4a56,.05,B=B);M.a(lambda p:box(p,(0,2.9,0),(1.75,1.15,.12),.04),0xa8703c,.05,B=B,mat=6)
    for x,y,w,h,c in((-1.05,3.0,.45,.62,0xf6eeda),(0,2.95,.42,.9,0xe9e2cc),(1.05,3.35,.42,.42,0xf6eeda),(1.05,2.4,.36,.34,0xf6eeda)): M.a(lambda p,x=x,y=y,w=w,h=h:box(p,(x,y,.16),(w,h,.03),.01),lambda q,n,c=c,x=x,w=w:np.where(((np.abs(rp(q[1],.2))<.035)&(np.abs(q[0]-x)<w*.7))[:,None],lin(0x3f4f80),lin(c)),.028,B=B,rough=.95,jit=.02)
B=((-2.4,-.2,-1),(2.4,5,1));M=Mo();board(M,B);G.save('noticeboard',M,9000)
M=Mo();M.a(lambda p:box([p[0],p[1]-.05*np.abs(np.sin(p[0]*3.4)),p[2]],(0,.06,0),(.62,.05,.36),.02),0xf7f0de,.03,B=((-1,-.2,-1),(1,.5,1)));G.save('guestbook',M,900,ground=None)
# 車椅子と松葉杖
def chair(M,back=False):
    B=((-1.8,-.1,-1.8),(1.8,3.8,2.2));IR=0x3a3a44;LE=0x8a4a2c
    for s in(-1,1):
        M.a(lambda p,s=s:L(L(p[1]-.95,p[2]+.1)-.9,p[0]-s*.86)-.055,IR,.03,B=B,rough=.3,mat=2);M.a(lambda p,s=s:allu([I(np.abs((p[2]+.1)*np.cos(a)+(p[1]-.95)*np.sin(a))-.014,I(L(p[1]-.95,p[2]+.1)-.9,np.abs(p[0]-s*.86)-.014)) for a in np.arange(6)*.524]),0x9a9aa4,.028,B=B,mat=2,occ=False);M.a(lambda p,s=s:L(L(p[1]-.28,p[2]-1.15)-.2,p[0]-s*.7)-.05,IR,.026,B=B)
        M.a(lambda p,s=s:allu([cap(p,a,b,.045) for a,b in(((s*.7,1.2,-.7),(s*.7,3.0,-.85)),((s*.7,3.0,-.85),(s*.7,3.05,-1.25)),((s*.7,1.2,-.7),(s*.7,1.2,.75)),((s*.7,1.2,.75),(s*.7,.35,1.25)),((s*.7,1.85,-.75),(s*.7,1.85,.45)),((s*.7,1.85,.45),(s*.7,1.2,.6)))]),0x8c8c96,.03,B=B,rough=.25,mat=2);M.a(lambda p,s=s:box(p,(s*.4,.25,1.45),(.24,.03,.22),.02),IR,.03,B=B)
    M.a(lambda p:U(box(p,(0,1.22,0),(.66,.07,.7),.05),box([p[0],p[1],p[2]+.06*np.cos(p[0]*2)],(0,2.2,-.72),(.66,.62,.05),.04)),LE,.04,B=B,rough=.6)
M=Mo();chair(M);G.save('wheelchair',M,8000)
M=Mo();B=((-1,-.1,-.8),(1,4.4,.8))
for s in(-1,1): M.a(lambda p,s=s:allu([cap(p,(s*.16-.13,1.1,s*.1),(s*.16-.17,3.4,s*.1),.055),cap(p,(s*.16+.13,1.1,s*.1),(s*.16+.17,3.4,s*.1),.055),cap(p,(s*.16-.13,1.1,s*.1),(s*.16,.05,s*.1),.06),cap(p,(s*.16+.13,1.1,s*.1),(s*.16,.05,s*.1),.06),cap(p,(s*.16-.15,2.3,s*.1),(s*.16+.15,2.3,s*.1),.06),cap(p,(s*.16-.26,3.45,s*.1),(s*.16+.26,3.45,s*.1),.11)]),0xb98a50,.035,B=B,mat=6)
G.save('crutches',M,3000)
# 人の影たち
def P(n,f,t=5000,**k): M=Mo();f(M);G.save(n,M,t,**k)
P('d_yakisoba',lambda M:person(M));P('d_shateki',lambda M:(person(M,pose='sit',hat=True),M.a(lambda p:U(cyl(p,(0,1.05,-.1),.6,.1,1,.03),allu([cap(p,(0,1,-.1),(np.cos(a)*.5,.05,np.sin(a)*.5-.1),.07) for a in(.5,2.6,4.7)])),WD,.04,B=((-1,-.1,-1.2),(1,1.4,1)),mat=6)))
def vis(M): person(M,(-.6,0,0));person(M,(1.0,0,.1),s=.62,arms=[((-.6,3.7,0),(-.95,3.2,0),(-1.6,3.1,0)),((.6,3.7,0),(.9,3.2,.3),(1.0,4.0,.5))]);M.a(lambda p:ell(p,(1.65,3.05,.35),(.34,.42,.34))+ns(p,3)*.06,0xf2a8bc,.04,B=((.8,2,-.5),(2.6,4,1.2)),mat=4);M.a(lambda p:cap(p,(1.65,2.2,.35),(1.65,2.8,.35),.03),0xd8b070,.025,B=((.8,2,-.5),(2.6,4,1.2)))
P('d_visitors',vis,8000);CH=lambda M,c=0x6a4a2c:M.a(lambda p:allu([box(p,(0,1.2,-.1),(.7,.08,.62),.03),box(p,(0,2.4,-.75),(.62,.5,.06),.03)]+[cap(p,(sx*.6,1.2,sz),(sx*.64,.03,sz*1.05),.07) for sx in(-1,1) for sz in(-.65,.45)]+[cap(p,(sx*.6,1.2,-.7),(sx*.6,2.9,-.82),.06) for sx in(-1,1)]),c,.045,B=((-1.2,-.1,-1.3),(1.2,3.2,.9)),mat=6)
P('d_uketsuke',lambda M:(person(M,pose='sit'),CH(M,0x7a7a40)),6500);hd=lambda y,z,w:[((-.62,3.0,0),(-1.0,2.3,.4),(-w,y,z)),((.62,3.0,0),(1.0,2.3,.4),(w,y,z))];BB=((-2.2,.4,-.6),(2.2,4,2.2))
def acc(M): person(M,pose='sit',arms=hd(2.35,.95,.72));CH(M);M.a(lambda p:I(np.abs(p[0])-.62-.02*np.cos(p[0]*0+p[1]*0),box(p,(0,2.35,.95),(.7,.52,.3),.05))+.05*np.cos(p[0]*32),0xc23a2a,.035,B=BB,rough=.4);[M.a(lambda p,s=s:box(p,(s*.7,2.35,.95),(.12,.56,.34),.05),0x5a1f18,.035,B=BB,rough=.3) for s in(-1,1)]
def gtr(M,c,s=1.): person(M,pose='sit',arms=[((-.62,3.0,0),(-1.0,2.3,.3),(-.35,2.1,1.0)),((.62,3.0,0),(1.15,2.6,.5),(1.35,2.75,.9))]);CH(M);f=lambda p:rot(p,(0,2.15,.85),2,.28);M.a(lambda p:(lambda q:I(sm(L(q[0]+.35*s,q[1])-.5*s,L(q[0]-.32*s,q[1])-.38*s,.15),np.abs(q[2])-.15))(f(p))*.9-.02,c,.035,B=BB,rough=.3,mat=6);M.a(lambda p:(lambda q:U(box(q,(1.15*s,0,.05),(.75*s,.08,.05),.02),box(q,(1.95*s,0,.05),(.16,.13,.05),.03)))(f(p)),0x4a2c1c,.03,B=BB,mat=6);M.a(lambda p:(lambda q:cyl(q,(-.02,0,.15),.15*s,.02,2,.005))(f(p)),0x1a1210,.025,B=BB)
def drum(M): person(M,pose='sit',arms=hd(2.75,1.0,.55));chair(M);M.a(lambda p:cyl(p,(0,2.0,1.15),.66,.34,1,.05),0x8c3a24,.04,B=BB,rough=.4);M.a(lambda p:cyl(p,(0,2.36,1.15),.62,.03,1,.01),0xf4e8cc,.035,B=BB)
P('d_band1',acc,8000);P('d_band2',lambda M:gtr(M,0x9aae46,.8),8000);P('d_band3',drum,14000);P('d_band4',lambda M:gtr(M,0xd89a44),8000);P('d_band5',lambda M:(person(M,pose='sit',arms=[((-.62,3.0,0),(-.9,2.6,.6),(-.35,3.3,.95)),((.62,3.0,0),(.95,2.3,.5),(1.1,3.0,1.0))]),CH(M)),6500)
# 舞台と幕
B=((-8.4,-.3,-3.2),(8.4,9,1.6));M=Mo();M.a(lambda p:box(p,(0,.55,-.4),(7.7,.55,1.9),.05)+.03*np.exp(-(rp(p[0],.8)/.04)**2),0x9a6238,.09,B=B,rough=.5,mat=6,jit=.12);M.a(lambda p:I(box(p,(0,3.9,1.0),(8.0,4.2,.3),.05),-box(p,(0,3.6,1),(6.9,3.2,1),.05)),0x5a3826,.09,B=B,mat=6,jit=.1)
M.a(lambda p:(np.abs(p[2]+2.0-.16*np.sin(p[0]*4.4))-.1+I(np.abs(p[0])-6.9,0)*0)*.7+np.maximum(0,np.maximum(np.abs(p[0])-6.9,np.abs(p[1]-3.8)-3.2)),lambda q,n:np.where((np.sin(q[0]*4.4+.8)>0)[:,None],lin(0xf0e0b8),lin(0xd9a878)),.075,B=B,rough=.95,jit=.05)
RD=0xb8301f
for s in(-1,1): M.a(lambda p,s=s:(np.abs(p[2]-.35-.2*np.sin(p[0]*7))-.12)*.6+np.maximum(0,np.maximum(np.abs(p[0]-s*(6.1+.5*np.clip((p[1]-2.2)/5,0,1)*-1-.0))-(.75+.75*np.clip((p[1]-1.8)/5,0,1)),np.abs(p[1]-3.9)-3.1)),RD,.07,B=B,rough=.8,jit=.08)
M.a(lambda p:(np.abs(p[2]-.6-.14*np.sin(p[0]*6))-.12)*.6+np.maximum(0,np.maximum(np.abs(p[0])-6.9,I(p[1]-7.0,(6.3-.75*np.abs(np.sin(p[0]*3.14159/2.76)))-p[1]))),RD,.07,B=B,rough=.8,jit=.08);G.save('stage',M,32000)
def bonsai(M,x,z,y,c,k,B):
    M.a(lambda p:box(p,(x,y+.16,z),(.42,.17,.3),.08),0x4e5a56,.04,B=B,rough=.3);r=np.random.RandomState(k);M.a(lambda p:sm(cap(p,(x,y+.3,z),(x+.18,y+.75,z),.09,.07),cap(p,(x+.18,y+.75,z),(x-.12,y+1.15,z),.07,.04),.04),0x4a3226,.03,B=B,mat=6);T=[(x-.3,y+.95,z,.3),(x+.36,y+1.0,z,.32),(x-.08,y+1.38,z,.36),(x+.02,y+1.12,z+.2,.28)];M.a(lambda p:allu([ell(p,(a,b,c_),(q,q*.62,q)) for a,b,c_,q in T])+ns(p,6)*.1,c,.04,B=B,jit=.16,mat=5)
def btable(cs):
    M=Mo();B=((-4.3,-.2,-1.4),(4.3,4.2,1.4));cloth(M,3.95,1.5,0,.7,0xf4ecdc,B);[bonsai(M,-2.95+i*1.97,0,1.5,c,i+2,B) for i,c in enumerate(cs)];return M
DG,OR,YE,PK=0x2f5a3a,0xc4532a,0xe8b02c,0xe48aa0;G.save('bonsai1',btable((DG,OR,YE,PK)),13000);G.save('bonsai2',btable((PK,YE,OR,DG)),13000)
M=Mo();B=((-3,-.2,-2),(3,4,2));cloth(M,2.6,1.5,0,1.1,0xf4ecdc,B)
for i,(x,z) in enumerate(((-1.5,-.35),(-1.0,-.4),(-1.7,.35),(-1.2,.35),(-.7,.3))): M.a(lambda p,x=x,z=z:sm(cap(p,(x,1.55,z),(x,1.85,z),.14,.11),ell(p,(x,2.02,z),(.13,.13,.13)),.04),(0xb0603a,0xc98a50)[i%2],.028,B=B,mat=6)
M.a(lambda p:box(rot(p,(1.2,1.62,0),1,.6),(0,0,0),(.62,.12,.5),.03),0xb98552,.04,B=B,mat=6);M.a(lambda p:sm(ell(p,(1.2,2.0,0),(.36,.27,.22)),ell(p,(1.45,2.32,0),(.17,.17,.15)),.1),0xc99a62,.03,B=B,mat=6,jit=.12);M.a(lambda p:cap(p,(.95,2.05,0),(.6,2.2,0),.13,.05),0xc99a62,.03,B=B,mat=6);G.save('exhibit2',M,8000)
M=Mo();tv(M,((-1.8,-.2,-1.2),(1.8,4.2,1.2)));G.save('tv',M,6000)
# 部屋のかべ
def wc(q,n): c=np.tile(lin(0xeadcb8),(len(q[0]),1));c[q[1]<2.3]=lin(0x9a6440);return c
M=Mo();wallpanel(M,16.2,9.2,wc,'wains',wain=2.3);
for y,h in((2.35,.13),(8.9,.25),(.2,.25)): M.a(lambda p,y=y,h=h:box(p,(0,y,.08),(16.2,h,.12),.04),0x6a4028,.08,B=((-16.8,-.5,-1),(16.8,10,.7)),mat=6)
for x in(-13,-9,9,13): M.a(lambda p,x=x:I(box(p,(x,5.2,.06),(1.05,1.7,.12),.04),-box(p,(x,5.2,.1),(.86,1.5,.3),.02)),0x7a4a30,.055,B=((x-1.4,3,-.4),(x+1.4,7.4,.5)),mat=6);M.a(lambda p,x=x:box(p,(x,5.2,.03),(.88,1.52,.03),.01),lambda q,n,x=x:np.where(((np.abs(q[0]-x)<.05)|(np.abs(q[1]-5.2)<.05))[:,None],lin(0x7a4a30),lin(0xffc58a)),.05,B=((x-1.4,3,-.4),(x+1.4,7.4,.5)),em=.55,occ=False)
G.save('hallwall',M,17000,ground=None);M=Mo();sidewall(M,26,9.2,lambda q,n:np.where((q[1]<2.3)[:,None],lin(0x9a6440),lin(0xeadcb8)));G.save('hallside',M,6000,ground=None)
# 屋上: 物干し、望遠鏡、木箱、手すり
M=Mo();B=((-4.3,-.2,-.7),(4.3,5.6,.7))
for x in(-3.9,3.9): M.a(lambda p,x=x:cap(p,(x,0,0),(x,5.1,0),.14),0x5a3826,.05,B=B,mat=6)
M.a(lambda p:cap(p,(-4,4.95,0),(4,4.95,0),.07),0xb08a50,.04,B=B)
for i,(c,l) in enumerate(((0xf6f1e6,1.1),(0xd5e2f0,1.35),(0xf6f1e6,1.1),(0xecd9bc,1.4),(0xf6f1e6,1.1))): x=-2.7+i*1.36;M.a(lambda p,x=x,l=l:box([p[0],p[1],p[2]-.09*np.sin(p[0]*4+p[1]*1.6)],(x,4.9-l,0),(.56,l,.035),.03),c,.045,B=B,rough=.95,jit=.02)
G.save('monohoshi',M,7000);M=Mo();B=((-1.8,-.1,-1.8),(1.8,4.6,1.8));M.a(lambda p:allu([cap(p,(0,1.9,0),(np.cos(a)*.95,.03,np.sin(a)*.95),.08) for a in(.5,2.6,4.7)]),0x8a5a34,.04,B=B,mat=6);f=lambda p:rot(p,(0,2.4,0),2,.62);M.a(lambda p:(lambda q:allu([cyl(q,(.1,0,0),.3,1.0,0,.04),cyl(q,(-.95,0,0),.2,.35,0,.03)]))(f(p)),0xd9a860,.036,B=B,rough=.3,mat=2);M.a(lambda p:(lambda q:allu([L(np.abs(q[0]-1.05)-.05,L(q[1],q[2])-.3)-.05,L(np.abs(q[0]+.6)-.04,L(q[1],q[2])-.27)-.05]))(f(p)),0x6a3a20,.03,B=B,rough=.3,mat=2);G.save('telescope',M,5000)
M=Mo();crate(M,.95,.7,0xa06a3c,((-1.3,-.1,-1.3),(1.3,1.8,1.3)));G.save('crate',M,2500);M=Mo();B=((-13,-.3,-.5),(13,3.4,.5));M.a(lambda p:allu([cap(p,(-12.6,2.6,0),(12.6,2.6,0),.12),cap(p,(-12.6,.5,0),(12.6,.5,0),.09),I(cap([rp(p[0],.62),p[1],p[2]],(0,.4,0),(0,2.6,0),.05),np.abs(p[0])-12.6),I(cap([rp(p[0],4.2),p[1],p[2]],(0,0,0),(0,2.95,0),.14),np.abs(p[0])-12.8)]),0x7a4c2e,.06,B=B,mat=6);G.save('rail',M,9000)
M=Mo();M.a(lambda p:I(poly(p[0],p[1],[(-.3,0),(.3,0),(0,-.62)]),np.abs(p[2]-.03*np.sin(p[1]*6))-.02)-.008,0xffffff,.03,B=((-.5,-.8,-.3),(.5,.2,.3)),rough=.95,jit=.02);G.save('flag',M,120,ground=None,aok=.3);G.write()
