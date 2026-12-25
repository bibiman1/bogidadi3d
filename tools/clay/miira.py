from parts import *
# ミイラさま。与圧服のままひからびた、飛行士
G=Group('miira');B=((-2.2,-2.6,-2.2),(2.2,2.6,2.4))

# 顔。骨に、かわいた皮がはりついている。口の形をかえた三つの頭を、差しかえて話させる
g_=lambda d,s:np.exp(-(d/s)**2)
def crease(p):
    x,y,z=p;ax=np.abs(x);w=0*(x+y+z);n=ns([x,y,z],.9)
    f=g_(y-1.02,.34)*np.clip(z,0,1);w=w+f*.052*np.abs(np.sin((y+.09*np.cos(x*2.6)+.05*n)*21.))**.6      # ひたい
    a=np.arctan2(y-.20,ax-.62);r=L(ax-.62,y-.20);w=w+.040*np.exp(-((r-.42)/.2)**2)*np.abs(np.sin(a*9+n))**.7*np.clip(z+.2,0,1)   # 目じり
    w=w+.050*g_(ax-.62,.30)*g_(y+.72,.42)*np.abs(np.sin((x*1.0+.16*n)*17+y*2.2))**.7*np.clip(z+.3,0,1)    # ほおの縦じわ
    w=w+.042*g_(x,.42)*g_(y+.50,.12)*np.abs(np.sin(x*24+n))**.7*np.clip(z,0,1)+.042*g_(x,.42)*g_(y+.96,.12)*np.abs(np.sin(x*24+n))**.7*np.clip(z,0,1)   # 口のまわり
    return w+.020*np.abs(ns(p,3.2))+.012*np.abs(ns(p,7.,2))
def face(p,o):
    x,y,z=p;m=[np.abs(x),y,z];S=lambda f:f(m)
    d=sm(ell(p,(0,.66,-.15),(1.10,1.20,1.30)),ell(p,(0,-.22,.26),(.86,1.10,.84)),.30)
    d=sm(d,ell(p,(0,-1.04-.13*o,.42),(.60,.40,.62)),.34);d=sm(d,ell(p,(0,-1.24-.17*o,.90),(.24,.17,.18)),.16)
    d=sm(d,cap(m,(.88,-.04,.40),(.64,-.86-.08*o,.10),.15,.14),.30)
    d=sm(d,cap(m,(.10,.50,1.10),(.82,.50,.80),.12,.11),.20);d=sm(d,cap(m,(.44,-.12,1.02),(.92,-.02,.56),.12,.13),.16)
    d=-sm(-d,ell(m,(.74,-.56,.80),(.17,.34,.26)),.26)
    d=-sm(-d,ell(m,(.46,.17,1.20),(.31,.225,.34)),.13);d=sm(d,ell(m,(.46,.15,.93),(.245,.185,.17)),.05);d=np.maximum(d,-(cap(m,(.25,.10,1.12),(.68,.12,1.02),.022)))
    d=sm(d,cap(p,(0,.42,1.12),(.02,-.10,1.36),.085,.105),.12);d=sm(d,ell(m,(.10,-.15,1.26),(.085,.075,.12)),.06);d=-sm(-d,ell(m,(.065,-.21,1.33),(.035,.05,.07)),.03)
    d=-sm(-d,cap(m,(.17,-.18,1.24),(.44,-.72,1.02),.035,.028),.07)
    yl=-.70;d=sm(d,cap(p,(-.26,yl+.055,1.08),(.26,yl+.055,1.08),.055),.07);d=sm(d,cap(p,(-.23,yl-.06-.15*o,1.06),(.23,yl-.06-.15*o,1.06),.055),.07)
    d=-sm(-d,ell(p,(0,yl-.02-.07*o,1.10),(.34,.030+.085*o,.30)),.03)
    d=sm(d,ell(m,(1.08,.05,-.10),(.09,.30,.20)),.07);d=sm(d,cap(m,(.34,-1.05,.30),(.30,-2.0,.20),.15,.17),.22)
    return d+crease(p)
def skin(q,n):
    w=np.clip(crease(q)*13,0,1)[:,None];b=lin(0x7d6a56)*(1+.30*np.clip(ns(q,.9),-1,1))[:,None]+0;c=lin(0xa08c70);b=b*.6+c*.4*np.clip(n[:,1]*.5+.6,0,1)[:,None];b=b*w+lin(0x2c1c14)*(1-w)*.0+b*(1-w)*.55
    e=np.clip(1-L((np.abs(q[0])-.46)/.36,(q[1]-.17)/.27)**2,0,1)[:,None]*(q[2]>.5)[:,None];b=b*(1-.62*e);k=np.clip(1-L(q[0]/.42,(q[1]+.72)/.2)**2,0,1)[:,None]*(q[2]>.6)[:,None];return b*(1-.45*k)
rn=np.random.RandomState(5);HR=[]
for i in range(150):
    a=rn.uniform(-1.9,1.9);e=rn.uniform(.45,1.30)
    P_=[]
    for k in range(4): aa=a+k*.16*np.sign(a)+.03*rn.randn();ee=e+k*.10*(1 if abs(a)<1.0 else -1.6)+.02*rn.randn();P_.append((np.sin(aa)*np.cos(ee)*1.15,.66+np.sin(ee)*1.25,-.15+np.cos(aa)*np.cos(ee)*1.36-.10*k))
    HR.append(P_)
def hair(p):
    d=9.+0*(p[0]+p[1]+p[2])
    for P_ in HR:
        for k in range(3): d=np.minimum(d,cap(p,P_[k],P_[k+1],.030-.006*k,.024-.006*k))
    return d
for nm,o in(('mi_h0',.0),('mi_h1',.45),('mi_h2',1.)):
    M=Mo();M.a(lambda p,o=o:face(p,o),skin,.027,B=B,rough=.93,jit=.06)
    M.a(lambda p,o=o:allu([box(rot(p,(0,-.665,.74),1,i*.155),(0,0,.30),(.030,.062,.03),.018) for i in range(-3,4)]+[box(rot(p,(0,-.80-.13*o,.72),1,i*.16),(0,0,.29),(.028,.055,.028),.016) for i in range(-3,4)]),0x9a865e,.017,B=B,rough=.6,jit=.2)
    M.a(hair,lambda q,n:lin(0xb0aaa0)*(.7+.5*np.clip(ns(q,2)+.4,0,1))[:,None],.024,B=B,rough=.9);M.a(lambda p:allu([cap(p,(s*(.20+.09*i),.53+.02*(i%3),1.17-.05*i),(s*(.26+.09*i),.60-.02*i,1.18-.06*i),.022,.008) for s in(-1,1) for i in range(7)]),0xa8a298,.018,B=B,rough=.9);G.save(nm,M,27000,ground=None)
# ヘルメット
B=((-3.2,-3.2,-3.2),(3.2,3.2,3.2));M=Mo();sph=lambda p,r:L(p[0],p[1]-.05,p[2]+.05)-r;vis=lambda p:ell(p,(0,-.05,2.2),(1.62,1.50,1.75))
M.a(lambda p:I(np.abs(sph(p,2.28))-.10,I(-vis(p),-1.95-p[1]))+.014*np.exp(-(rp(np.arctan2(p[2],p[0]),1.5708)/.02)**2),lambda q,n:lin(0xe6e2d6)*(1-.22*np.clip(ns(q,1.2),0,1))[:,None],.052,B=B,rough=.28,mat=2,jit=.03)
rim=lambda p:L(np.abs(sph(p,2.34)),vis(p))-.13
M.a(rim,0x8a909c,.045,B=B,rough=.22,mat=2);M.a(lambda p:allu([L(p[0]-np.sin(a)*1.50,p[1]+.05-np.cos(a)*1.38,p[2]-np.sqrt(max(.01,2.42**2-(np.sin(a)*1.5)**2-(np.cos(a)*1.38)**2))+.05)-.055 for a in np.arange(16)*.3927]),0x5a5f6a,.026,B=B,mat=2,rough=.2)
M.a(lambda p:allu([U(cyl(p,(s*2.34,-.1,0),.62,.20,0,.09),cyl(p,(s*2.52,-.1,0),.36,.12,0,.05)) for s in(-1,1)]),0xcfcabd,.045,B=B,rough=.3,mat=2);M.a(lambda p:allu([cap(p,(s*2.5,-.45,.1),(s*2.25,-1.7,.7),.10) for s in(-1,1)])+.02*np.sin(p[1]*30),0x3c4048,.034,B=B)
M.a(lambda p:I(np.abs(sph(p,2.40))-.05,I(np.abs(p[0])-.26,I(.6-p[1],-vis(p)+.14))),0xb0382a,.034,B=B,rough=.35,mat=2)
M.a(lambda p:L(L(p[0],p[2]+.05)-1.78,p[1]+1.95)-.24,0x9aa0aa,.05,B=B,rough=.25,mat=2);M.a(lambda p:allu([box(rot(p,(0,-1.95,-.05),1,a),(0,0,2.02),(.16,.15,.10),.04) for a in np.arange(12)*.5236]),0x6a6f7a,.034,B=B,mat=2,rough=.3);G.save('mi_helm',M,24000,ground=None)
M=Mo();M.a(lambda p:I(np.abs(sph(p,2.20))-.03,vis(p)-.1),0xd4ecf4,.045,B=B,mat=3,rough=.03,jit=0,occ=False);G.save('tubev',M,7000,ground=None)
# からだ(与圧服)
B=((-5.4,-7.6,-2.8),(5.4,-1.2,3.6));fold=lambda p,f=5.:.055*np.sin(p[1]*f+1.4*np.sin(p[0]*1.3)+ns(p,.5)*2.4)+.03*ns(p,2.4)
M=Mo();SU=0xd9d3c4;OR=0xd06a28
M.a(lambda p:sm(ell(p,(0,-5.3,-.1),(2.75,2.5,1.75)),allu([sm(cap(p,(s*2.1,-3.75,-.1),(s*3.6,-5.4,.3),1.0,.78),cap(p,(s*3.6,-5.4,.3),(s*3.1,-7.4,1.5),.78,.6),.2) for s in(-1,1)]),.4)+fold(p),lambda q,n:lin(SU)*(1-.25*np.clip(ns(q,.9),0,1))[:,None],.066,B=B,rough=.9,mat=1,jit=.05)
M.a(lambda p:sm(L(L(p[0],p[2]+.05)-1.86,p[1]+2.62)-.42,L(L(p[0],p[2]-.05)-2.12,p[1]+3.12)-.40,.08)+.045*np.sin(np.arctan2(p[2],p[0])*17),OR,.055,B=B,rough=.8,mat=1)
M.a(lambda p:allu([cap(p,(s*1.15,-3.5,1.25),(s*.95,-5.0,1.95),.21),cap(p,(s*.95,-5.0,1.95),(s*1.05,-7.2,1.75),.21)] if 0 else [cap(p,(s*1.15,-3.4,1.35),(s*.98,-5.0,1.92),.2) for s in(-1,1)]+[cap(p,(s*.98,-5.0,1.92),(s*1.05,-7.3,1.7),.2) for s in(-1,1)]+[cap(p,(-1.0,-5.4,1.95),(1.0,-5.4,1.95),.17)]),0x6a4630,.05,B=B,rough=.6);M.a(lambda p:U(cyl(p,(0,-5.4,2.12),.50,.12,2,.05),allu([box(p,(s*1.0,-4.4,1.98),(.26,.14,.09),.03) for s in(-1,1)])),0xb0a48a,.036,B=B,rough=.25,mat=2);M.a(lambda p:allu([cyl(p,(-1.95,-4.6,1.45),.34,.16,2,.05),cyl(p,(1.95,-4.6,1.45),.34,.16,2,.05)]),0x3a5a8a,.036,B=B,rough=.2,mat=2)
M.a(lambda p:allu([sm(cap(p,(1.95,-4.6,1.6),(2.6,-5.0,2.5),.17),cap(p,(2.6,-5.0,2.5),(3.6,-7.4,2.6),.17),.12),sm(cap(p,(-1.95,-4.6,1.6),(-2.5,-5.4,2.5),.17),cap(p,(-2.5,-5.4,2.5),(-2.6,-7.4,2.7),.17),.12)])+.035*np.sin((p[1]-p[2]*.4)*16),0x4a4e58,.04,B=B,rough=.6)
M.a(lambda p:I(np.abs(allu([ell(p,(s*2.75,-4.55,.80),(.62,.56,.42)) for s in(1,)]))-.05,-(p[2]-1.0)),0xb0382a,.04,B=B,mat=1);G.save('mi_suit',M,24000,ground=None)
# うしろの壁
B=((-13,-9,-1),(13,13,2));M=Mo();M.a(lambda p:U(box(p,(0,2,0),(12.8,10.6,.2),.05),allu([box(p,(x,2,.25),(.24,10.6,.30),.06) for x in(-10,-5.6,5.6,10)]+[box(p,(0,y,.22),(12.8,.18,.22),.05) for y in(-3.4,4.6,9)])),lambda q,n:lin(0x4a5a5e)*(1-.3*np.clip(ns(q,.6),0,1))[:,None],.13,B=B,rough=.55,mat=2);M.a(lambda p:allu([L(rp(p[0],1.4),rp(p[1],1.4),p[2]-.22)-.10]),0x2f3a40,.07,B=((-12.6,-8,.0),(12.6,12.4,.5)),mat=2) if 0 else None
for x,y,r in((-7.8,.7,1.0),(-7.8,-1.6,.72),(7.8,1.2,1.1),(7.6,-1.4,.8),(-8.2,6.6,.8),(7.9,6.7,.8)): M.a(lambda p,x=x,y=y,r=r:cyl(p,(x,y,.42),r,.24,2,.08),0x23282e,.06,B=B,rough=.3,mat=2);M.a(lambda p,x=x,y=y,r=r:cyl(p,(x,y,.62),r*.82,.06,2,.02),0xe8dcb8,.05,B=B,em=.32);M.a(lambda p,x=x,y=y,r=r:allu([cap(p,(x,y,.72),(x+np.cos(r*9)*r*.6,y+np.sin(r*9)*r*.6,.72),.045)]+[cap(p,(x+np.cos(a)*r*.6,y+np.sin(a)*r*.6,.70),(x+np.cos(a)*r*.74,y+np.sin(a)*r*.74,.70),.026) for a in np.arange(9)*.6-.8]),0x1a1a1e,.026,B=((x-1.3,y-1.3,.5),(x+1.3,y+1.3,1)))
M.a(lambda p:allu([sm(cap(p,(-3.9,-9,.6),(-3.9,8,.6),.3),cap(p,(-3.9,8,.6),(3.6,10.6,.6),.3),.3),cap(p,(3.9,-9,.6),(3.9,10.6,.6),.22),cap(p,(4.6,-9,.55),(4.6,10.6,.55),.15)]),0x8a7a58,.09,B=B,rough=.4,mat=2);G.save('mi_back',M,17000,ground=None);G.write()
