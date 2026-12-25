from parts import *
G=Group('banana');SN=0xf4f7fb;GR,GD=0x2f6a42,0x1d4a38
def palm(M,H,seed,B,s=1.,snow=True,nana=True,h=.06):
    r=np.random.RandomState(seed);tx,tz=r.normal()*.35,r.normal()*.3
    M.a(lambda p:sm(cap(p,(0,0,0),(tx*.5,H*.55,tz*.5),.26*s,.2*s),cap(p,(tx*.5,H*.55,tz*.5),(tx,H,tz),.2*s,.17*s),.05)+.03*np.sin(p[1]*13),0x7a5a3c,h,B=B,mat=6)
    n=9;LV=[(i*6.283/n+r.rand()*.35,1.9*s*(.85+.3*r.rand()),.55+.35*r.rand()) for i in range(n)]
    def leaf(q,Ln,dr,w,t,y0): x=np.clip(q[0]/Ln,0,1.);yy=y0+.75*s*x-dr*2.0*s*x*x;ww=w*np.sqrt(np.clip(x*(1.02-x)*4,0,1))*(1-.28*np.clip(np.sin(q[0]*11)-.1,0,1));return I(I(np.abs(q[1]-yy+np.abs(q[2])*.35)-t,np.abs(q[2])-ww),I(q[0]-Ln,-q[0]))*.55
    for k,c in enumerate((GR,GD)): M.a(lambda p,k=k:allu([leaf(rot(p,(tx,H,tz),1,a),l,d,.42*s,.05 if h<.1 else .16,0) for i,(a,l,d) in enumerate(LV) if i%2==k]),c,h*.8,B=B,rough=.6,jit=.1,mat=5)
    if snow: M.a(lambda p:allu([leaf(rot(p,(tx,H,tz),1,a),l*.96,d,.27*s,.045 if h<.1 else .13,.11*s if h<.1 else .2) for a,l,d in LV]+[ell(p,(tx,H+.12,tz),(.32*s,.18*s,.32*s))])+ns(p,3)*.03,SN,h*.85,B=B,rough=.9,mat=4,jit=.01)
    if nana: M.a(lambda p:allu([cap(p,(tx+np.cos(a)*.24*s,H-.45*s-j*.26*s,tz+np.sin(a)*.24*s),(tx+np.cos(a)*.42*s,H-.2*s-j*.26*s,tz+np.sin(a)*.42*s),.08*s,.05*s) for j in range(3) for a in np.arange(5)*1.257+j]),0xe8c83a,h*.6,B=B,rough=.4)
B=((-2.9,-.2,-2.9),(2.9,7.4,2.9))
for i,(H,k) in enumerate(((5.0,1),(4.2,5))): M=Mo();palm(M,H,k,B);G.save('palm%d'%i,M,12000)
M=Mo();palm(M,4.6,3,B,nana=False,h=.13);G.save('palmfar',M,2600);M=Mo();palm(M,1.5,7,((-1.6,-.1,-1.6),(1.6,2.8,1.6)),s=.52,snow=False,h=.04);G.save('palms',M,3500)
def tree(M,H,R,seed,h=.09,fruit=None,n=20,snow=True):
    r=np.random.RandomState(seed);b=R*1.35+.5;B=((-b,-.2,-b),(b,H*1.4,b));T=[]
    for i in range(n): a=i*2.4;t=i/(n-1);T.append((np.cos(a)*R*(1-t*.75),H*(.72+.38*t),np.sin(a)*R*(1-t*.75),R*(.42-.06*t)))
    M.a(lambda p:allu([cap(p,(0,0,0),(0,H*.8,0),.38,.26)]+[cap(p,(0,H*.45,0),(np.cos(a)*R*.7,H*.8,np.sin(a)*R*.7),.2,.1) for a in(.3,2.4,4.4)]+[cap(p,(0,.4,0),(np.cos(a)*.8,0,np.sin(a)*.8),.2,.08) for a in(1,3,5)])+ns([p[0]*2,p[1]*.5,p[2]*2],2)*.04,0x5a3428,h*.75,B=B,mat=6)
    M.a(lambda p:allu([ell(p,(x,y,z),(q,q*.75,q)) for x,y,z,q in T])+ns(p,2.4)*.18+ns(p,5.5,2)*.12,lambda q,nn:np.where((ns(q,2.2)>.05)[:,None],lin(GD),lin(GR)),h,B=B,rough=.8,mat=5,jit=.14)
    if snow: M.a(lambda p:allu([ell(p,(x*.95,y+q*.36,z*.95),(q*.82,q*.5,q*.82)) for x,y,z,q in T[4:]])+ns(p,1.6)*.12,SN,h,B=B,rough=.9,mat=4,jit=.01)
    if fruit: M.a(lambda p:allu([ell(p,(np.cos(i*2.4)*R*1.12,H*(.60+.13*(i%3)),np.sin(i*2.4)*R*1.12),(.2,.25,.2)) for i in range(18)]),fruit,h*.45,B=B,rough=.35,mat=1);M.a(lambda p:allu([cap(p,(np.cos(i*2.4)*R*1.1,H*(.60+.13*(i%3))+.2,np.sin(i*2.4)*R*1.1),(np.cos(i*2.4)*R*1.0,H*(.60+.13*(i%3))+.6,np.sin(i*2.4)*R*1.0),.03) for i in range(18)]),0x3a5a2a,h*.45,B=B)
M=Mo();tree(M,4.0,2.5,1);G.save('tree0',M,13000);M=Mo();tree(M,4.6,2.2,6,fruit=0xf0c840);G.save('tree1',M,15000);M=Mo();tree(M,4.2,2.4,9,h=.17);G.save('treefar',M,1800);M=Mo();tree(M,4.6,2.7,4,fruit=0xf08a1c,n=26);G.save('mango',M,22000)
def bush(seed): M=Mo();r=np.random.RandomState(seed);B=((-1.9,-.2,-1.9),(1.9,2.6,1.9));LV=[(i*.7+r.rand()*.4,.9+.7*r.rand(),.4+.6*r.rand()) for i in range(13)];lf=lambda q,l,t,w,y0:I(I(np.abs(q[1]-y0-t*1.6*q[0]+q[0]*q[0]*.55+np.abs(q[2])*.3)-.045,np.abs(q[2])-w*np.sqrt(np.clip(q[0]/l*(1.02-q[0]/l)*4,0,1))*(1-.35*np.clip(np.sin(q[0]*14),0,1))),I(q[0]-l,-q[0]))*.5;M.a(lambda p:allu([lf(rot(p,(0,.1,0),1,a),l,t,.32,0) for a,l,t in LV]),lambda q,n:np.where((ns(q,1.8)>0)[:,None],lin(GR),lin(GD)),.045,B=B,rough=.6,mat=5,jit=.1);M.a(lambda p:allu([lf(rot(p,(0,.1,0),1,a),l*.94,t,.2,.09) for a,l,t in LV]),SN,.045,B=B,rough=.9,mat=4,jit=.01);return M
G.save('bush0',bush(1),6500);G.save('bush1',bush(5),6500)
M=Mo();B=((-.6,-.1,-.6),(.6,2.4,.6));M.a(lambda p:cap(p,(0,0,0),(.1,1.3,0),.05),0x4a7a3a,.03,B=B);M.a(lambda p:allu([ell(rot(p,(.1,1.3+i*.2,0),2,(-1)**i*.6),(.12*(-1)**i,.12,0),(.13,.2,.08)) for i in range(5)]),0xd8301f,.026,B=B,rough=.4);G.save('redfl',M,1200)
# 石段
B=((-5.2,-.6,-.9),(5.2,1.9,1.6));M=Mo()
def st(p): c=np.floor(p[1]/.42);x=rp(p[0]+c*.45,.95);return I(box(p,(0,.55,0),(4.6,.75,.55),.06),9.*0-9)+.07*np.exp(-(np.abs(rp(p[1],.42))-.21)**2/.0016)+.07*np.exp(-(np.abs(x)-.475)**2/.0016)+ns(p,1.5)*.08
M.a(st,lambda q,n:lin(0x8a6a58)*(.75+.5*np.abs(np.sin(np.floor(q[1]/.42)*3.1+np.floor((q[0]+np.floor(q[1]/.42)*.45)/.95+.5)*5.3)))[:,None],.065,B=B,rough=.9,jit=.1);M.a(lambda p:box(p,(0,1.32,-.05),(4.7,.13,.6),.1)+ns(p,1.2)*.12,SN,.065,B=B,rough=.9,mat=4,jit=.01);M.a(lambda p:allu([box(p,(0,.18+i*.36,.62+(2-i)*.33),(1.5,.17,.24),.05) for i in range(3)])+ns(p,2)*.03,0x7a5038,.055,B=B,mat=6)
for s in(-1,1): M.a(lambda p,s=s:U(cap(p,(s*1.7,0,1.45),(s*1.7,1.75,1.45),.1),cap(p,(s*1.7,1.6,1.45),(s*1.7,2.6,-.1),.07)),0x5a3a28,.045,B=((-5.2,-.6,-.9),(5.2,2.9,1.8)),mat=6)
G.save('steps',M,14000,ground=None)
# 小屋
B=((-5.4,-.3,-4.6),(5.4,8.6,4.6));M=Mo();lg=lambda t:.10*np.cos(t*10)
M.a(lambda p:I(I(I(np.abs(p[0])-3.6,np.abs(p[2])-3.0),I(p[1]-3.0-(3.9-np.abs(p[0]))*.95,-p[1]))-.05*np.cos(p[1]*11),-U(box(p,(-.2,1.4,3),(.85,1.45,.5),.03),box(p,(2.2,1.9,3),(.65,.55,.5),.03))),0x9a6236,.09,B=B,mat=6,jit=.14);M.a(lambda p:box(p,(2.2,1.9,2.75),(.7,.6,.04),.01),0xffc46a,.06,B=B,em=.7,occ=False);M.a(lambda p:box(p,(-.2,1.35,2.85),(.8,1.4,.06),.02)+.03*np.exp(-(rp(p[0],.4)/.04)**2),0x5a3420,.06,B=B,mat=6);M.a(lambda p:U(cap(p,(1.55,1.9,3.05),(2.85,1.9,3.05),.05),cap(p,(2.2,1.35,3.05),(2.2,2.45,3.05),.05)),0x4a2c1c,.04,B=B)
M.a(lambda p:I(I(np.abs(p[1]-3.2-(4.0-np.abs(p[0]))*.95)*.72-.12,np.abs(p[2])-3.7),np.abs(p[0])-4.5)+ns([p[0]*.5,p[1],p[2]*3],2)*.05,0x6a4a30,.085,B=B,mat=6);M.a(lambda p:I(I(np.abs(p[1]-3.62-(4.05-np.abs(p[0]))*.95)*.72-.26,np.abs(p[2])-3.65),np.abs(p[0])-4.45)+ns(p,1.1)*.14,SN,.09,B=B,rough=.9,mat=4,jit=.01);M.a(lambda p:allu([cap(p,(x,3.4+(4.0-np.abs(x))*.95-.75,3.75),(x,3.4+(4.0-np.abs(x))*.95-.75-.35-.3*np.abs(np.sin(x*5)),3.75),.07,.012) for x in np.linspace(-4.1,4.1,19)]),0xcfe8f4,.04,B=B,rough=.05,mat=8);G.save('hut2',M,18000)
# 撮影の道具
M=Mo();B=((-3,-.1,-1),(3,3.6,1));M.a(lambda p:allu([cap(p,(-2.2,0,0),(-2.2,2.2,0),.05),cap(p,(2.0,0,0),(2.0,1.6,0),.05),L(L(p[0]-2.0,p[1]-2.35)-.75,p[2])-.07]+[cap(p,(0,1.2,0),(np.cos(a)*.6,0,np.sin(a)*.6),.05) for a in(.5,2.6,4.7)]),0x26262c,.036,B=B,mat=2);M.a(lambda p:L(L(p[0]-2.0,p[1]-2.35)-.75,p[2]-.06)-.045,0xfff6e2,.034,B=B,em=.9,occ=False);M.a(lambda p:box(p,(0,1.55,0),(.7,.3,.3),.05),0x3f5a48,.036,B=B);M.a(lambda p:box(p,(-2.2,2.5,0),(.38,.5,.04),.02),0xf2ecdc,.034,B=B);G.save('rig',M,4000)
# 教会: 金の衝立(イコノスタス)、丸太、燭台
B=((-15.5,-.4,-1.4),(15.5,11.4,1.8));M=Mo();M.a(lambda p:I(np.abs(p[2]+.55)-.45,I(np.abs(p[0])-15.2,I(p[1]-11,-p[1])))-.18*np.abs(np.cos(p[1]*2.4)),lambda q,n:lin(0x8a5a28)*(.8+.35*np.abs(np.sin(np.floor(q[1]*.764+.5)*4.1)))[:,None],.12,B=B,rough=.6,mat=6,jit=.1);GO=0xd9a032
def arch(p,x,y,w,h): return U(box(p,(x,y+h*.4,0),(w,h*.6,.9),.02),I(L(p[0]-x,p[1]-y-h)-w,np.abs(p[2])-.9))
OP=[(x,4.8 if abs(x)>1 else 4.8) for x in(0,)]
def scr(p):
    d=box(p,(0,4.7,.2),(8.7,4.7,.22),.04);d=U(d,box(p,(0,5.05,.42),(8.8,.22,.2),.05));d=U(d,box(p,(0,8.0,.42),(8.8,.18,.2),.05))
    for x in(-8.5,-6.1,-2.0,2.0,6.1,8.5): d=U(d,cyl(p,(x,2.5,.5),.2,2.5,1,.05)-.03*np.sin(p[1]*7+np.arctan2(p[2]-.5,p[0]-x)*2))
    d=U(d,I(I(L(rp(p[0],1.72),(p[1]-8.2)*1.0)-.72,8.2-p[1]),I(np.abs(p[2]-.3)-.14,np.abs(p[0])-8.6)));return d-.02*np.sin(p[0]*17)*np.sin(p[1]*17)
M.a(scr,GO,.075,B=B,rough=.28,mat=2,jit=.08)
M.a(lambda p:arch(p,0,1.9,1.55,1.9)-0*p[2]+np.maximum(0,np.abs(p[2]-.5)-.1)*3,0xf0c452,.06,B=B,rough=.18,mat=2);M.a(lambda p:I(np.abs(arch(p,0,1.9,1.55,1.9))-.12,np.abs(p[2]-.62)-.12),0x7a1c1c,.05,B=B);M.a(lambda p:U(box(p,(0,2.3,.68),(.05,2.0,.06),.02),allu([box(p,(0,5.9,.62),(.07,.5,.06),.02),box(p,(0,6.05,.62),(.25,.06,.06),.02)])),0x8a5a1c,.04,B=B)
def icon(M,x,y,w,h,k):
    M.a(lambda p:box(p,(x,y,.46),(w,h,.06),.02),0xe8b84a,.05,B=B,rough=.2,mat=2);M.a(lambda p:I(np.abs(np.maximum(np.abs(p[0]-x)-w,np.abs(p[1]-y)-h))-.06,np.abs(p[2]-.5)-.1),0x8a4a20,.045,B=B)
    rb=(0x7a1c28,0x2a3a6a,0x3a5a3a,0x6a3a20)[k%4];M.a(lambda p:I(sm(ell(p,(x,y-h*.62,.5),(w*.72,h*.72,.12)),ell(p,(x,y+h*.28,.52),(w*.36,h*.24,.12)),.05),np.abs(p[1]-y)-h*.95),rb,.04,B=B,rough=.7);M.a(lambda p:I(L(p[0]-x,p[1]-y-h*.3)-w*.5,np.abs(p[2]-.5)-.05),0xfff0b0,.036,B=B,rough=.15,mat=2);M.a(lambda p:ell(p,(x,y+h*.28,.58),(w*.2,h*.16,.09)),0xb07a50,.034,B=B)
for i,x in enumerate((-4.05,4.05)): icon(M,x,2.9,1.35,1.55,i)
for i in range(10): icon(M,-7.75+i*1.72 if i<5 else -7.75+(i)*1.72+0,6.55,.62,.98,i+1)
for x in(-7.3,7.3): M.a(lambda p,x=x:I(np.abs(p[2]-.5-.08*np.sin(p[0]*11))-.05,I(np.abs(p[0]-x)-.95,np.abs(p[1]-2.5)-2.3)),0x8a1c1c,.055,B=B,rough=.9)
G.save('iconost',M,46000,ground=None)
M=Mo();sidewall(M,15,11,lambda q,n:lin(0x7a4e24)*(.8+.35*np.abs(np.sin(np.floor(q[1]*.764+.5)*4.1)))[:,None],'none');G.save('chside',M,5000,ground=None)
M=Mo();B=((-1.6,-.1,-1.6),(1.6,5,1.6));M.a(lambda p:allu([cyl(p,(0,.1,0),.7,.1,1,.04),cap(p,(0,.1,0),(0,3.0,0),.12),ell(p,(0,1.6,0),(.25,.25,.25)),L(L(p[0],p[2])-1.0,p[1]-3.1)-.07]+[cap(p,(0,2.7,0),(np.cos(a)*1.0,3.1,np.sin(a)*1.0),.06) for a in np.arange(6)*1.047]),0xd9a032,.04,B=B,rough=.2,mat=2);M.a(lambda p:allu([cap(p,(np.cos(a)*r_,3.1,np.sin(a)*r_),(np.cos(a)*r_,3.75,np.sin(a)*r_),.09) for a,r_ in [(i*1.047,1.0) for i in range(6)]+[(0,0)]]),0xf6ecd0,.036,B=B);M.a(lambda p:allu([ell(p,(np.cos(a)*r_,3.98,np.sin(a)*r_),(.08,.18,.08)) for a,r_ in [(i*1.047,1.0) for i in range(6)]+[(0,0)]]),0xffc040,.028,B=B,em=1.,occ=False);G.save('candle',M,4500);G.write()
