from parts import *
G=Group('suzuki')
rust=lambda c,k=.35,f=.8:(lambda q,n:np.where((ns(q,f)+.5*ns(q,f*3,2)>k)[:,None],lin(0x8a4226),lin(c)))
def tiles(M,w,z0,z1,y0,y1,c,B,h=.1):
    # 瓦屋根(手前へ流れる)
    sl=(y1-y0)/(z1-z0);nrm=1/np.sqrt(1+sl*sl)
    def f(p): t=y1-(p[2]-z0)*sl;u=(p[2]-z0);return I(I(np.abs(p[1]-t)*nrm-.14,np.abs(p[0])-w),I(p[2]-z1,z0-p[2]))-.075*np.abs(np.cos(p[0]*3.14159/.62))-.05*((u*1.1)%1)
    M.a(f,lambda q,n:lin(c)*(.72+.5*np.abs(np.sin(np.floor(q[0]/.62)*12.9+np.floor((q[2]-z0)*1.1)*7.7)))[:,None],h,B=B,rough=.55,jit=.08)
def win(M,x,y,w,h,z,B,lit=True,fr=0x4a2c20,cols=2):
    M.a(lambda p:I(box(p,(x,y,z),(w+.14,h+.14,.12),.03),-allu([box(p,(x-w+w/cols+i*2*w/cols,y,z),(w/cols-.05,h,.4),.01) for i in range(cols)])),fr,.05,B=((x-w-.5,y-h-.5,z-.6),(x+w+.5,y+h+.5,z+.6)),mat=6)
    M.a(lambda p:box(p,(x,y,z-.06),(w+.02,h+.02,.05),.01),0xffc070 if lit else 0x5a6a86,.06,B=((x-w-.5,y-h-.5,z-.6),(x+w+.5,y+h+.5,z+.6)),rough=.1,mat=3,em=.62 if lit else 0.,occ=False)
def dr(M,x,w,h,z,B,c=0x6a3422): M.a(lambda p:box(p,(x,h/2,z),(w,h/2,.1),.03)+.03*np.exp(-(rp(p[0]-x,.42)/.04)**2),c,.055,B=((x-w-.4,-.2,z-.5),(x+w+.4,h+.5,z+.5)),mat=6);M.a(lambda p:ell(p,(x+w*.7,h*.48,z+.16),(.09,.09,.07)),0xd8a848,.03,B=((x-w-.4,-.2,z-.5),(x+w+.4,h+.5,z+.5)),mat=2,rough=.2)
def pot(M,x,z,B,k=1): M.a(lambda p:I(L(p[0]-x,p[2]-z)-(.26+p[1]*.16),np.abs(p[1]-.3)-.3)*.9-.02,0xa85a38,.045,B=B);r=np.random.RandomState(k);T=[(x+r.normal()*.2,.95+r.rand()*.4,z+r.normal()*.2,.2+.1*r.rand()) for _ in range(6)];M.a(lambda p:allu([ell(p,(a,b,c),(q,q,q)) for a,b,c,q in T])+ns(p,5)*.12,0x4f7a32,.045,B=B,mat=5,jit=.2)
def house(W,c,roof,H=5.0,seed=0,two=False,dx=2.2,wx=-2.2,lit=True,D=6.4):
    M=Mo();B=((-W-.8,-.3,-D-1),(W+.8,13.4,1.6));b=H+(3.0 if two else 0)
    M.a(lambda p:box(p,(0,b/2,-D/2),(W-.12,b/2,D/2),.03)+.055*((p[1]*1.7)%1),lambda q,n:lin(c)*(.74+.5*np.abs(np.sin(np.floor(q[1]*1.7)*5.7+np.floor(q[0]*.4+np.floor(q[1]*1.7)*.37)*9.1)))[:,None],.1,B=B,rough=.85,mat=6,jit=.1)
    for x in(-W+.1,W-.1): M.a(lambda p,x=x:box(p,(x,b/2,.02),(.16,b/2,.16),.04),0x4a2c20,.07,B=B,mat=6)
    tiles(M,W+.5,-D/2,1.05,b-.1,b+2.6,roof,B);M.a(lambda p:I(I(np.abs(p[1]-(b+2.6+(p[2]+D/2)*.62))*.85-.14,np.abs(p[0])-W-.5),I(p[2]+D/2,-D-.6-p[2])),roof,.11,B=B);M.a(lambda p:cap(p,(-W-.5,b+2.65,-D/2),(W+.5,b+2.65,-D/2),.24),roof,.1,B=B);M.a(lambda p:I(I(np.abs(p[0])-W+.12,p[1]-b-2.5+np.abs(p[2]+D/2)*.68),b-.2-p[1]),c,.12,B=B,mat=6)
    if two: tiles(M,W+.35,-.1,1.25,H-.5,H+.35,roof,B);win(M,-W*.3,H+1.5,1.5,.55,.05,B,lit)
    dr(M,dx,.8,3.3,.06,B);win(M,wx,2.5,1.15,.62,.05,B,lit);pot(M,(dx+wx)/2,.6,B,seed+3);return M
G.save('h0',house(5.0,0xb87442,0x9a7058,two=True,dx=-3.1,wx=.8),17000);G.save('h4',house(5.0,0xa8683c,0x94705a,seed=1),15000);G.save('h5',house(5.0,0x7a4a30,0x6a5a58,seed=2,lit=False),15000);G.save('h7',house(5.1,0x8a6470,0x5e5474,seed=4,dx=2.0),15000)
# 鈴木印刷
W=4.95;M=Mo();B=((-W-.8,-.3,-7.4),(W+.8,13.6,1.6));M.a(lambda p:box(p,(0,3.0,-3.1),(W-.1,3.0,3.1),.04),0xe4d8c8,.12,B=B,rough=.8);M.a(lambda p:box(p,(0,8.8,-3.1),(W,3.4,3.0),.03)+.075*np.cos(p[0]*9),rust(0x9a8a90,.1,.45),.1,B=B,rough=.6,mat=2);M.a(lambda p:box(p,(0,6.2,.15),(W,1.0,.28),.04),0xf0e6d4,.08,B=B,rough=.7,jit=.05);t=text2d('鈴木印刷',.92);M.a(lambda p:ext(t(p[0],p[1]-6.2),np.abs(p[2]-.45)-.05,.015),0x1c1a20,.026,B=((-3,5.4,.2),(3,7.1,.8)),rough=.5,jit=0)
for x in(-1.95,1.95): win(M,x,2.3,1.75,1.7,.06,B,True,cols=1)
tiles(M,W+.2,-.2,1.2,4.75,5.25,0x8a4a34,B);G.save('h1',M,18000)
# 鈴木商店
W=8.2;M=Mo();B=((-W-.8,-.3,-7.6),(W+.8,14.4,1.6));M.a(lambda p:box(p,(0,6.4,-3.4),(W,6.4,3.3),.03)+.075*np.cos(p[0]*7.4),lambda q,n:np.where((q[1]>6.4)[:,None],lin(0x9a3c24),rust(0x9a8a94,.45)(q,n)),.11,B=B,rough=.6,mat=2,jit=.08)
M.a(lambda p:box(p,(0,9.35,.12),(7.7,2.75,.2),.05),lambda q,n:np.where(((np.abs(q[0])>7.1)|(np.abs(q[1]-9.35)>2.35))[:,None]&(ns(q,2.2)>.0)[:,None],lin(0xb86a3a),lin(0xefe6cc)),.08,B=B,rough=.6,jit=.05)
for s,y,z in(('宇宙船殻用単結晶 製造・販売・卸',11.15,.98),('東京・群馬・水星・北京',7.5,.86)): t=text2d(s,z);M.a(lambda p,t=t,y=y:ext(t(p[0],p[1]-y),np.abs(p[2]-.34)-.04,.012),0x18161c,.032,B=((-7.7,y-.8,.1),(7.7,y+.8,.7)),rough=.5,jit=0)
for s,x in(('鈴木',-4.4),('商店',4.4)): t=text2d(s,1.85);M.a(lambda p,t=t,x=x:ext(t(p[0]-x,p[1]-9.35),np.abs(p[2]-.35)-.05,.015),0x18161c,.04,B=((x-3,8,.1),(x+3,10.8,.7)),rough=.5,jit=0)
M.a(lambda p:U(ext(I(L(p[0],p[1]-9.75+1.6)-1.95,L(p[0],p[1]-9.75-1.6)-1.95),np.abs(p[2]-.35)-.05,.015),allu([cyl(p,(x,8.55,.34),.13,.06,2,.02) for x in(-1.1,-.55,0,.55,1.1)])),0x18161c,.04,B=((-1.8,8,.1),(1.8,10.8,.7)),rough=.5,jit=0)
M.a(lambda p:box(p,(-4.3,2.6,.1),(2.9,2.6,.12),.03)+.05*np.cos(p[1]*10),rust(0xd8c8b0,.6),.07,B=B,rough=.5,mat=2);M.a(lambda p:I(box(p,(-4.3,2.75,.14),(3.15,2.85,.16),.03),-box(p,(-4.3,2.5,.2),(2.9,2.75,.5),.02)),0x5a3a3a,.07,B=B)
M.a(lambda p:box(p,(.45,2.25,.1),(1.35,2.25,.12),.03)+.04*np.exp(-(rp(p[0]-.45,1.35)/.04)**2),0x7a3026,.06,B=B);M.a(lambda p:ell(p,(.75,2.3,.28),(.1,.1,.08)),0xe0b050,.035,B=B,mat=2,rough=.2);win(M,5.9,4.5,1.25,.85,.05,B,True);G.save('h2',M,34000)
# 白い壁の家
M=Mo();W=3.2;B=((-W-.8,-.3,-7.4),(W+.8,12.4,1.6));M.a(lambda p:box(p,(0,3.1,-3.1),(W,3.1,3.1),.05)+ns(p,.8)*.06,lambda q,n:np.where((ns(q,.8,3)-q[1]*.2>.35)[:,None],lin(0x8a6a60),lin(0xd8d0d4)),.1,B=B,rough=.9);tiles(M,W+.4,-3.1,1.05,6.0,9.0,0x544c70,B);M.a(lambda p:I(I(np.abs(p[0])-W,p[1]-8.9+np.abs(p[2]+3.1)*.72),6.0-p[1]),0xd8d0d4,.12,B=B);dr(M,0,.95,3.7,.05,B,0x4a2a22);win(M,0,2.6,.62,.8,.14,B,True,cols=1);G.save('h3',M,12000)
# のこぎり屋根の工場。炉の火
M=Mo();W=6.0;B=((-W-.8,-.3,-7.8),(W+.8,12.6,2.4))
def saw(p): u=(p[0]+W)%4.0;return I(I(p[1]-6.0-u*1.12,np.abs(p[0])-W),I(np.abs(p[2]+3.4)-3.3,-p[1]))*.68
M.a(lambda p:I(saw(p)+.07*np.cos(p[0]*7.8)*np.where(p[1]<6,1,0),-box(p,(.4,2.8,0),(3.1,2.8,3.2),.04)),rust(0x8c8494,.3,.6),.1,B=B,rough=.6,mat=2);M.a(lambda p:I(np.abs(p[1]-6.12-((p[0]+W)%4.0)*1.12)*.66-.12,I(np.abs(p[0])-W-.1,np.abs(p[2]+3.4)-3.7))+.04*np.sin(p[2]*9),rust(0xb09a90,.2,.7),.1,B=B,rough=.6,mat=2);M.a(lambda p:I(box(p,(.4,2.9,.05),(3.4,3.1,.2),.04),-box(p,(.4,2.75,.05),(3.05,3.0,.6),.03)),0x5a2c20,.08,B=B)
M.a(lambda p:box(p,(.4,2.7,-3.0),(3.05,2.8,.1),.02),0x3a1c16,.12,B=B);M.a(lambda p:I(box(p,(-.9,1.5,-1.3),(.95,1.5,.8),.1),-box(p,(-.9,1.35,-.5),(.62,.75,.5),.08)),0x7a4634,.07,B=B);M.a(lambda p:U(box(p,(-.9,1.35,-.75),(.66,.8,.08),.03),sm(ell(p,(-.9,3.2,-1.1),(.62,.5,.4)),cap(p,(-.7,3.4,-1.1),(-.5,4.4,-1.1),.3,.06),.2)),lambda q,n:lin(0xff4a10)*(1-np.clip(q[1]*.32-.3,0,.8)[:,None])+lin(0xffc840)*np.clip(q[1]*.32-.3,0,.8)[:,None],.06,B=B,em=1.,occ=False,jit=.2);M.a(lambda p:U(box(p,(2.2,.95,-1.0),(1.0,.95,.7),.06),cyl(p,(2.0,2.3,-1.2),.4,.4,1,.05)),0x8a6a58,.07,B=B);M.a(lambda p:cap(p,(4.6,6,-5),(4.6,12.2,-5),.5),rust(0x8a7a7a,.2),.1,B=B,mat=2);G.save('h6',M,26000)
# 停留場: うしろの町並み、都電、ばら、街灯
def row(seed):
    M=Mo();B=((-14.4,-.3,-5.4),(14.4,8.4,1.2));r=np.random.RandomState(seed);x=-14
    while x<13.5:
        w=min(2.2+r.rand()*1.6,(14-x)/2);cx=x+w;H=4.0+r.rand()*1.2;c=(0xa0623a,0x7a7084,0xb87a4a,0x6a5a68)[r.randint(4)];k=r.randint(2);M.a(lambda p,cx=cx,w=w,H=H,k=k:box(p,(cx,H/2,-2.4),(w-.05,H/2,2.3),.03)+(.07*np.cos(p[0]*8) if k else .05*((p[1]*1.8)%1)),c,.13,B=((cx-w-.4,-.3,-5.4),(cx+w+.4,8.4,1.2)),rough=.7,mat=6 if not k else 2,jit=.14);win(M,cx,2.4,.62,.55,.05,B,r.rand()<.7)
        M.a(lambda p,cx=cx,w=w,H=H:I(I(np.abs(p[1]-H-1.1+np.abs(p[2]+2.4)*.5)*.88-.12,np.abs(p[0]-cx)-w-.12),np.abs(p[2]+2.4)-2.9)-.05*np.abs(np.cos(p[0]*5)),(0x5e5470,0x6a5a5a,0x7a4a3a)[r.randint(3)],.12,B=((cx-w-.5,H-.8,-5.6),(cx+w+.5,8.4,1.2)),jit=.1);x+=2*w
    return M
G.save('row0',row(1),22000);G.save('row1',row(5),22000)
def rcar(p): return box(p,(0,3.1,0),(9.0,2.2,2.0),.3)
M=Mo();B=((-9.8,-.1,-2.6),(9.8,8.2,2.6));M.a(lambda p:U(I(rcar(p),-allu([box(p,(x,3.7,2.0),(w,.78,.25),.08) for x,w in((-4.0,1.1),(-1.3,1.1),(1.4,1.1),(4.1,1.1))])),box(p,(0,5.45,0),(8.6,.22,1.75),.12)),lambda q,n:np.where(((np.abs(q[1]-1.75)<.22)|(np.abs(q[1]-4.95)<.07))[:,None],lin(0xc02a30),lin(0xf2e4cc)),.09,B=B,rough=.3,mat=2,jit=.02)
M.a(lambda p:box(p,(0,3.7,1.86),(5.4,.8,.05),.01),0xffd08a,.09,B=B,em=.75,occ=False,rough=.1,mat=3);M.a(lambda p:allu([box(p,(s*9.0,3.7,0),(.06,.85,1.4),.02) for s in(-1,1)]),0xffd08a,.07,B=B,em=.7,occ=False)
for x in(-7.0,7.0): M.a(lambda p,x=x:I(box(p,(x,2.9,2.02),(1.1,1.85,.08),.03),-allu([box(p,(x+s*.53,3.5,2.1),(.36,.8,.3),.03) for s in(-1,1)])),0x8a5a48,.05,B=B);M.a(lambda p,x=x:box(p,(x,3.5,1.96),(.95,.85,.05),.01),0xffd08a,.06,B=B,em=.7,occ=False)
M.a(lambda p:allu([cap(p,(x,.45,z),(x,.45,z*1.02),.45) for x in(-6,-4.4,4.4,6) for z in(-1.5,1.5)]+[box(p,(0,.8,0),(8.2,.25,1.5),.05)]),0x2a262c,.09,B=B,rough=.5);M.a(lambda p:allu([cap(p,(-1.2,5.7,z),(.2,6.6,z),.06) for z in(-.8,.8)]+[cap(p,(.2,6.6,z),(-1.0,7.6,z),.06) for z in(-.8,.8)]+[cap(p,(-1.0,7.65,-1.4),(-1.0,7.65,1.4),.07)]),0x3a3036,.05,B=B,mat=2);G.save('tram',M,22000)
r=np.random.RandomState(3);M=Mo();B=((-4.6,-.2,-1),(4.6,2.2,1.2));M.a(lambda p:box(p,(0,.75,0),(4.1,.65,.45),.3)+ns(p,2.4)*.16+ns(p,6)*.08,0x35633a,.07,B=B,mat=5,jit=.18);RS=[(r.uniform(-4,4),.5+r.rand()*1.0,.3+r.rand()*.35,.17+.08*r.rand()) for _ in range(34)];M.a(lambda p:allu([L(p[0]-a,p[1]-b,p[2]-c)-q+.03*np.sin(np.arctan2(p[1]-b,p[0]-a)*5+L(p[0]-a,p[1]-b)*24) for a,b,c,q in RS]),0xd8283c,.045,B=B,rough=.6,mat=1,jit=.1);G.save('rose',M,7000)
M=Mo();B=((-.9,-.1,-.9),(.9,6.6,.9));M.a(lambda p:allu([cap(p,(0,0,0),(0,4.8,0),.12,.09),cyl(p,(0,.25,0),.32,.25,1,.06),ell(p,(0,6.2,0),(.5,.16,.5))]),0x2a2a34,.045,B=B,mat=2,rough=.4);M.a(lambda p:ell(p,(0,5.5,0),(.38,.52,.38)),0xffc060,.04,B=B,em=1.,occ=False);G.save('lamp',M,1800)
M=Mo();B=((-2.8,-.1,-1.4),(2.8,4.2,1.6));M.a(lambda p:allu([cap(p,(x,0,z),(x,3.6,z),.1) for x in(-2.2,2.2) for z in(-.8,.8)]+[box(p,(0,1.0,0),(1.9,.08,.5),.03),box(p,(0,1.7,-.5),(1.9,.5,.05),.02)]+[box(p,(x,.5,0),(.08,.5,.4),.02) for x in(-1.6,1.6)]),0x7a4a30,.05,B=B,mat=6);M.a(lambda p:I(np.abs(p[1]-3.7+p[2]*.15)-.1,I(np.abs(p[0])-2.6,np.abs(p[2])-1.3)),0x5a4a5a,.055,B=B);G.save('shelter',M,5000)
M=Mo();B=((-1.4,-.1,-.4),(1.4,3.6,.4));M.a(lambda p:cap(p,(0,0,0),(0,3,0),.08),0x4a4a54,.04,B=B,mat=2);M.a(lambda p:box(p,(0,2.7,.1),(1.2,.62,.06),.03),0xf2ecdc,.045,B=B,rough=.5);t=text2d('鈴木商店前',.32);M.a(lambda p:ext(t(p[0],p[1]-2.7),np.abs(p[2]-.17)-.03,.008),0x2a3a6a,.017,B=((-1.2,2.3,0),(1.2,3.1,.4)),jit=0);G.save('stopsign',M,3500)
# 単結晶の船殻(長さ 12)
B=((-6.6,-1.6,-1.6),(6.6,1.6,1.6));M=Mo();TB=lambda p:L(p[1],p[2])-(1.28-np.clip((np.abs(p[0])-4.2)/1.8,0,1)**1.6*.62)
M.a(lambda p:I(np.abs(TB(p))-.035,np.abs(p[0])-6.0),0xc8ecfa,.075,B=B,rough=.02,mat=8,jit=.01);M.a(lambda p:allu([L(TB(p),np.abs(p[0])-x)-.06 for x in(4.2,6.0)]),0xeefaff,.05,B=B,rough=.05,mat=2,em=.15);G.save('tube',M,9000,ground=None)
M=Mo();B=((-6.6,-.3,-1.6),(6.6,6.4,1.6));M.a(lambda p:L(L(p[0],p[1])-5.6,p[2])-.4+np.maximum(0,-p[1]),0xa07a60,.09,B=B,jit=.1);G.save('ring',M,3500)
# 店の中
B=((-5.4,-.2,-2.4),(5.4,4.6,2.6));M=Mo();DK=0x9a5a32;M.a(lambda p:allu([box(p,(0,2.5,0),(4.95,.16,1.9),.05)]+[box(p,(s*3.7,1.2,0),(1.05,1.2,1.7),.05) for s in(-1,1)]+[box(p,(0,1.5,-1.2),(3,.8,.1),.03)])+.02*np.exp(-(rp(p[0],1.4)/.03)**2),DK,.07,B=B,rough=.45,mat=6,jit=.12);M.a(lambda p:allu([box(p,(s*3.7,y,1.72),(.85,.45,.05),.03) for s in(-1,1) for y in(.75,1.8)]),0x7a4424,.05,B=B,mat=6)
M.a(lambda p:U(sm(box(p,(-3.5,2.95,.2),(.6,.24,.5),.16),cyl(p,(-3.5,3.15,.2),.3,.16,1,.05),.1),sm(cap(p,(-4.2,3.52,.2),(-2.8,3.52,.2),.13),U(ell(p,(-4.2,3.42,.2),(.25,.2,.25)),ell(p,(-2.8,3.42,.2),(.25,.2,.25))),.08)),0x1e1c22,.04,B=B,rough=.2,mat=2);M.a(lambda p:cyl(p,(-3.5,3.05,.68),.26,.05,2,.02),0xf0ead8,.03,B=B)
M.a(lambda p:I(box(p,(2.7,2.78,.6),(1.35,.12,.55),.03),-box(p,(2.7,2.9,.6),(1.22,.14,.42),.02)),0x3a2218,.04,B=B);M.a(lambda p:I(L(L(rp(p[0],.2),(p[1]-2.82)*1.5)-.0,0*p[2])-.085+0*p[2],I(np.abs(p[0]-2.7)-1.15,np.minimum(np.abs(p[2]-.35)-.08,np.minimum(np.abs(p[2]-.62)-.08,np.abs(p[2]-.86)-.08)))),0xc89a5a,.03,B=B,mat=6);M.a(lambda p:box(p,(3.9,2.72,-.8),(.6,.05,.8),.02),0xf2ead4,.04,B=B);G.save('desk',M,15000)
M=Mo();B=((-1.8,-.2,-1.8),(1.8,6,1.8));M.a(lambda p:U(cyl(p,(0,.55,0),1.25,.4,1,.12),cyl(p,(0,1.15,0),.9,.25,1,.06)),0xe8dcc4,.05,B=B,rough=.35,mat=2);M.a(lambda p:allu([cap(p,(np.cos(a)*.85,1.3,np.sin(a)*.85),(np.cos(a)*.85,3.5,np.sin(a)*.85),.05) for a in np.arange(10)*.628]+[cyl(p,(0,3.55,0),.95,.12,1,.05),cyl(p,(0,3.95,0),.7,.3,1,.1)]),0x3a3438,.04,B=B,mat=2,rough=.35);M.a(lambda p:cyl(p,(0,2.4,0),.5,.95,1,.06),lambda q,n:lin(0xff7a20)*(1-np.clip((q[1]-1.6)/1.6,0,1)[:,None])+lin(0xffd060)*np.clip((q[1]-1.6)/1.6,0,1)[:,None],.05,B=B,em=.95,occ=False);M.a(lambda p:sm(ell(p,(0,4.75,0),(.6,.5,.6)),cap(p,(.45,4.85,0),(.9,5.2,0),.1,.06),.06),0xb0764a,.04,B=B,rough=.2,mat=2);M.a(lambda p:L(L(p[0],p[1]-5.15)-.42,p[2])-.04,0x2a2428,.03,B=B);G.save('heater',M,8000)
def sofa(w): M=Mo();B=((-w-.8,-.2,-1.8),(w+.8,3.8,1.8));LE=0x7a4a34;M.a(lambda p:allu([box(p,(0,.85,.1),(w,.45,1.2),.2),box(p,(0,1.95,-1.05),(w+.3,1.3,.38),.28)]+[box(p,(s*(w+.15),1.15,0),(.34,.72,1.3),.26) for s in(-1,1)])+.03*np.exp(-(rp(p[0],1.5)/.05)**2),LE,.07,B=B,rough=.5,jit=.08);M.a(lambda p:allu([cap(p,(s*w*.8,0,z),(s*w*.8,.5,z),.13) for s in(-1,1) for z in(-.8,.9)]),0x2a1a14,.05,B=B);return M
G.save('arm',sofa(1.15),4500);G.save('sofa',sofa(2.6),6000)
M=Mo();B=((-1.9,-.2,-4.2),(1.9,4.4,4.2));M.a(lambda p:allu([box(p,(0,2.4,0),(1.65,.12,3.8),.04),box(p,(0,1.2,-2.7),(1.45,1.2,1.0),.04)]+[cap(p,(s*1.4,0,3.4),(s*1.4,2.4,3.4),.1) for s in(-1,1)]),0x8a8488,.07,B=B,rough=.4,mat=2);M.a(lambda p:U(box(p,(0,2.85,-.6),(1.0,.36,.85),.12),cap(p,(-1.1,3.3,-1.1),(1.1,3.3,-1.1),.15)),0x26262e,.045,B=B,rough=.4,mat=2);M.a(lambda p:allu([cyl(p,(-.7+i*.28,3.22,-.35+j*.26),.1,.05,1,.02) for i in range(6) for j in range(3)]),0xe8e0cc,.035,B=B);M.a(lambda p:box(rot(p,(0,3.7,-1.1),0,-.3),(0,0,0),(.62,.6,.02),.01),0xf4eedc,.035,B=B);M.a(lambda p:allu([box(p,(.1,2.56,1.6),(.6,.03,.7),.01),box(p,(-.4,2.56,-3),(.55,.05,.45),.02)]),0xf2ead4,.045,B=B);G.save('desk2',M,8000)
M=Mo();B=((-1.4,-.2,-1.4),(1.4,3.6,1.4));M.a(lambda p:allu([box(p,(0,1.5,0),(.8,.16,.75),.12),box([p[0],p[1],p[2]+.08*np.cos(p[0]*1.5)],(0,2.6,-.75),(.72,.62,.1),.1)]),0x3c3a44,.045,B=B,rough=.6);M.a(lambda p:allu([cap(p,(0,.4,0),(0,1.4,0),.09)]+[cap(p,(0,.4,0),(np.cos(a)*.85,.15,np.sin(a)*.85),.07) for a in np.arange(5)*1.257]+[cap(p,(0,1.5,-.6),(0,2.3,-.85),.07)]),0x7a7a84,.035,B=B,mat=2);G.save('chair',M,3000)
M=Mo();B=((-3.2,-.2,-1.6),(3.2,8,1.6))
for x in(-1.45,1.45):
    M.a(lambda p,x=x:box(p,(x,3.6,0),(1.38,3.6,1.1),.05),0x8a8a94,.08,B=B,rough=.4,mat=2)
    for y in(1.0,2.75,4.5,6.2): M.a(lambda p,x=x,y=y:box(p,(x,y,1.1),(1.2,.76,.06),.04),0x9a9aa4,.06,B=B,rough=.35,mat=2);M.a(lambda p,x=x,y=y:U(box(p,(x,y+.05,1.24),(.32,.07,.07),.03),box(p,(x,y+.42,1.18),(.3,.16,.03),.01)),0xd8d0c0,.045,B=B)
G.save('cabinet',M,8000)
M=Mo();B=((-2.4,-.2,-1.8),(2.4,5.6,2));M.a(lambda p:box(p,(0,2.7,0),(2.0,2.6,1.4),.12),0x2c2a30,.08,B=B,rough=.35,mat=2);M.a(lambda p:I(np.abs(np.maximum(np.abs(p[0]),np.abs(p[1]-2.4)-.3)-1.6)-.05,np.abs(p[2]-1.42)-.08),0x5a5258,.05,B=B,mat=2);M.a(lambda p:allu([cyl(p,(-.3,2.6,1.55),.42,.14,2,.04)]+[cap(p,(1.0,2.6,1.6),(1.0+np.cos(a)*.5,2.6+np.sin(a)*.5,1.6),.06) for a in(.3,2.4,4.5)]),0xb8a888,.04,B=B,mat=2,rough=.2);G.save('safe',M,4500)
M=Mo();B=((-3.4,-.2,-1.4),(3.4,8.2,1.4));M.a(lambda p:I(box(p,(0,3.8,0),(3.0,3.8,.95),.04),-allu([box(p,(0,y,.3),(2.75,.98,1),.02) for y in(1.4,3.7,6.0)])),0x9a5a30,.08,B=B,mat=6);r=np.random.RandomState(6)
for y in(.45,2.75,5.05):
    x=-2.6
    while x<2.5:
        w=.13+.12*r.rand();h=.55+.25*r.rand();c=(0xf0e8d4,0x7a2c24,0x2f4a6a,0xc8a050,0x4a5a3a,0xf0e8d4)[r.randint(6)]
        if r.rand()<.88: M.a(lambda p,x=x,w=w,h=h,y=y:box(p,(x+w,y+h,.2),(w*.92,h,.55),.03),c,.055,B=((x-.3,y-.2,-.6),(x+w*2+.3,y+1.9,1.1)),jit=.05)
        x+=w*2+.02
G.save('books',M,12000)
M=Mo();B=((-2.6,-.2,-2.4),(4.2,5.2,2.6))
for x,y,w,h in((0,0,1.5,1.25),(.1,2.5,1.3,1.2),(2.6,.0,1.25,1.0)): M.a(lambda p,x=x,y=y,w=w,h=h:box(p,(x,y+h,0),(w,h,w),.06)-.03*I(-9.+0*p[0],0*p[0])+ns(p,1.4)*.03,0xb98a58,.07,B=B);M.a(lambda p,x=x,y=y,w=w,h=h:U(box(p,(x,y+h*2,0),(.16,.03,w+.02),.01),box(p,(x,y+h*1.6,w),(.16,h*.42,.03),.01)),0xe0c890,.045,B=B)
G.save('boxes',M,4000)
M=Mo();B=((-1.8,-.2,-2.2),(1.8,2.6,2.2));M.a(lambda p:allu([box(p,(0,1.6,0),(1.35,.12,1.8),.05)]+[cap(p,(s*1.1,0,z),(s*1.1,1.6,z),.12) for s in(-1,1) for z in(-1.5,1.5)]),0x9a5230,.055,B=B,rough=.35,mat=6);M.a(lambda p:I(cyl(p,(.2,1.85,-.5),.42,.14,1,.05),-cyl(p,(.2,2.0,-.5),.3,.14,1,.03)),0x9ab0c0,.035,B=B,rough=.08,mat=8);G.save('ltable',M,2600)
def ww(q,n): c=rust(0x9a8e90,.25,.6)(q,n);return c
M=Mo();wallpanel(M,16.2,9.6,ww,'corr');B=((-16.8,-.5,-1),(16.8,10.4,1));[M.a(lambda p,x=x:box(p,(x,4.8,.15),(.3,4.8,.25),.05),0x5a3424,.08,B=B,mat=6) for x in(-9.6,4.0,15.8)];M.a(lambda p:box(p,(0,9.3,.2),(16.2,.3,.3),.05),0x5a3424,.08,B=B,mat=6);M.a(lambda p:cyl(p,(-.0,8.6,.5),.14,3.0,0,.05),0xfff4d8,.06,B=B,em=1.,occ=False);M.a(lambda p:cyl(p,(4.1,7.6,.5),1.0,.15,2,.05),lambda q,n:np.where((L(q[0]-4.1,q[1]-7.6)>.84)[:,None],lin(0x8a5a38),lin(0xf6f0e0)),.05,B=B);M.a(lambda p:U(cap(p,(4.1,7.6,.68),(4.1,8.2,.68),.05),cap(p,(4.1,7.6,.68),(4.5,7.35,.68),.05)),0x181418,.03,B=B);M.a(lambda p:box(p,(7.8,6.5,.2),(1.05,1.35,.05),.02),lambda q,n:np.where(((np.abs(rp(q[1],.36))<.06)&(q[1]<7.1)&(np.abs(rp(q[0],.3))<.09))[:,None],lin(0x4a4a5a),lin(0xf4ecd8)),.04,B=B);win(M,12.2,7.2,1.9,1.0,.12,B,True);G.save('swall',M,17000,ground=None);M=Mo();sidewall(M,23,9.6,ww,'corr');G.save('sside',M,8000,ground=None)
# 上る空: 雲、地球、木星
def cloud(s): M=Mo();r=np.random.RandomState(s);B=((-6,-2.6,-3),(6,3,3));T=[(x,r.normal()*.25+(1-abs(x)/4.6)*.5,r.normal()*.5,.75+.75*(1-abs(x)/4.8)*(.7+.5*r.rand())) for x in np.linspace(-3.9,3.9,11)];M.a(lambda p:I(allu([L(p[0]-a,p[1]-b,(p[2]-c)*.9)-q for a,b,c,q in T]),-p[1]-.75+ns(p,.6)*.3)+ns(p,1.3)*.14+ns(p,3)*.06,0xf8f4f6,.12,B=B,rough=.95,mat=4,jit=.01);return M
G.save('cloud0',cloud(1),6000,ground=None);G.save('cloud1',cloud(4),6000,ground=None)
def ea(q,n): c=np.tile(lin(0x1f5fa8),(len(q[0]),1));a=ns(q,1.5)+.6*ns(q,3.6,3);c[a>.32]=lin(0x4f7a3a);c[a>.6]=lin(0xb89a62);c[np.abs(q[1])>2.62]=lin(0xf4f8fc);w=ns([q[0]*1.,q[1]*2.4,q[2]],1.7,7)+.6*ns([q[0],q[1]*2,q[2]],4.5,2);c[w>.42]=lin(0xffffff);return c
M=Mo();M.a(lambda p:L(p[0],p[1],p[2])-2.9-.03*ns(p,3.6,3),ea,.075,B=((-3.2,-3.2,-3.2),(3.2,3.2,3.2)),rough=.35,mat=1,jit=.02);G.save('earth',M,24000,ground=None)
def ju(q,n): y=q[1]+.10*ns([q[0]*.6,q[1]*2,q[2]*.6],2)*2;b=np.sin(y*5.2)+.5*np.sin(y*11+1);k=np.clip(b*.5+.5,0,1)[:,None];c=lin(0xf2dcb0)*k+lin(0xc07a44)*(1-k);r=L((q[0]-.7)/.55,(q[1]+.95)/.3);c[(r<1)&(q[2]>0)]=lin(0xc04a24);return c
M=Mo();M.a(lambda p:L(p[0],p[1],p[2])-2.4,ju,.07,B=((-2.7,-2.7,-2.7),(2.7,2.7,2.7)),rough=.6,mat=1,jit=.02);G.save('jupiter',M,14000,ground=None);G.write()
