from parts import *
G=Group('kasumi')
# 朽ちたエクラノプラン。機首は +x、長さ 18
B=((-10,-1.6,-4),(10,5,4));RU=lambda c:(lambda q,n:np.where((ns(q,.8)+.6*ns(q,2.3,2)>.42)[:,None],lin(0x8a4c30),lin(c)))
def fus(p): t=np.clip((p[0]+8.6)/2.8,0,1);n_=np.clip((8.9-p[0])/2.6,0,1);r=.95*np.sqrt(np.clip(t*(2-t),0,1))*np.sqrt(np.clip(n_*(2-n_),0,1));return I(L(p[1]*1.02-(1-t)*.35,p[2])-r-.02,np.abs(p[0])-8.9)*.8+.015*np.exp(-(rp(p[0],1.5)/.04)**2)
M=Mo();M.a(fus,lambda q,n:np.where((q[0]>7.6)[:,None],lin(0xe0c49a),RU(0x7e8a72)(q,n)),.085,B=B,rough=.6,jit=.08)
M.a(lambda p:I(box(p,(-.4,-.85,0),(7.0,.3,.42),.08),9.*0-9),0x3e3a36,.09,B=B)
def wing(p): s=np.abs(p[2]);return I(I(p[0]-(1.8-.32*s),(-2.6+.30*s)-p[0]),s-3.4)
M.a(lambda p:I(wing(p)*.8,np.abs(p[1]+.12)-.17)-.03+.02*np.exp(-(rp(p[2],1.1)/.04)**2),RU(0x74806a),.08,B=B,rough=.6)
M.a(lambda p:ext(poly(p[0],p[1],[(-8.4,.4),(-9.3,4.1),(-7.9,4.1),(-6.2,.6)]),np.abs(p[2])-.13,.05),RU(0x84927c),.075,B=B);M.a(lambda p:I(I(p[0]+7.7-.0,(-9.4+.26*np.abs(p[2]))-p[0]),I(np.abs(p[2])-3.0,np.abs(p[1]-4.1)-.1))-.03,RU(0x84927c),.075,B=B)
for s in(-1,1):
    M.a(lambda p,s=s:box(p,(4.5,.95,s*1.4),(.45,.12,1.4),.05),RU(0x6a6e62),.07,B=B)
    for k in range(4): M.a(lambda p,s=s,k=k:I(cyl(p,(4.7,1.05,s*(.85+k*.56)),.3,.95,0,.08),-cyl(p,(5.7,1.05,s*(.85+k*.56)),.2,.25,0,.02)),lambda q,n:np.where((q[0]>5.5)[:,None],lin(0x2a2624),lin(0x8a5a44)),.05,B=B,rough=.4,mat=2,jit=.12)
for i in range(3): M.a(lambda p,i=i:allu([(lambda q:cyl(q,(0,0,0),.24,1.0,0,.05))(rot(p,(-4.2+i*2.5,1.25,s*.32),2,-.26)) for s in(-1,1)]),RU(0x9a7a62),.055,B=B,rough=.4)
M.a(lambda p:ell(p,(6.7,.62,0),(.9,.42,.6)),0x35505e,.06,B=B,rough=.1,mat=3)
r=np.random.RandomState(5);GS_=[(r.uniform(-6,3),.8+.1*r.rand(),r.normal()*.3,.25+.2*r.rand()) for _ in range(16)]+[(r.uniform(-2,1),.05,r.uniform(-3,3),.2+.2*r.rand()) for _ in range(10)]
M.a(lambda p:allu([ell(p,(a,b,c_),(q,q*.6,q)) for a,b,c_,q in GS_])+ns(p,4)*.13,0x7a7a3a,.06,B=B,mat=5,jit=.2);G.save('ekrano',M,24000,ground=None)
# 格納庫(外)
B=((-14.5,-.3,-10),(14.5,12.6,1.5));M=Mo();rf=lambda x:10.6-np.abs(x)*.30
def hb(p): return I(I(np.abs(p[0])-13.2,np.abs(p[2]+4.6)-4.5),I(p[1]-rf(p[0]),-p[1]))*.95+.04*np.cos(p[0]*6)
M.a(lambda p:I(hb(p),-I(np.abs(p[0]-1.6)-1.3,I(np.abs(p[2])-1.,p[1]-5.2))),lambda q,n:np.where((ns(q,.7)>.35)[:,None],lin(0x75615a),lin(0x8f8088)),.11,B=B,rough=.8,jit=.08);M.a(lambda p:I(np.abs(p[1]-rf(p[0])-.18)-.16,I(np.abs(p[0])-14.0,np.abs(p[2]+4.6)-5.3))+.05*np.exp(-(rp(p[2],.9)/.07)**2),lambda q,n:np.where((ns(q,.6,3)>.3)[:,None],lin(0x8a5a44),lin(0x7a7a84)),.11,B=B,rough=.6,mat=2)
for x in(-10.4,-7.3,-4.0,-1.2,6.3,9.4): M.a(lambda p,x=x:box(p,(x,2.6,.12),(1.38,2.6,.1),.03)+.03*np.cos(p[0]*8),lambda q,n:np.where((ns(q,1.1,1)-(q[1]-1.4)*.25>.3)[:,None],lin(0x7a4a34),lin(0x4c5058)),.075,B=B,rough=.5,mat=2)
M.a(lambda p:(lambda q:box(q,(0,0,0),(1.4,2.6,.1),.03)+.03*np.cos(q[0]*8))(rot(p,(2.9,2.55,.45),2,.13)),0x4c5058,.075,B=B,rough=.5,mat=2)
for x in(-4.2,-.2,3.9): M.a(lambda p,x=x:I(box(p,(x,7.1,.1),(1.25,.62,.1),.03),-I(np.abs(rp(p[0]-x,1.2))-.46,I(np.abs(p[1]-7.1)-.45,-p[2]))),0x5a5058,.06,B=B);M.a(lambda p,x=x:box(p,(x,7.1,.03),(1.15,.5,.05),.01),0x9ab0c4,.06,B=B,rough=.1,mat=3)
for x in(-10.8,-5.6,0,5,10.2): M.a(lambda p,x=x:box(p,(x,5.75,.12),(.85,.35,.06),.02),0xd8cdb8,.05,B=B)
M.a(lambda p:allu([ell(p,(a,b,c_),(q,q*.7,q)) for a,b,c_,q in((-6,9.6,-3,1.2),(-5,9.9,-2.4,.8),(6.4,9.4,-3.2,1.1),(10.8,8.1,-4,.7))])+ns(p,2.2)*.35,0x6a4a34,.1,B=B,mat=5,jit=.2);G.save('hangar',M,30000)
B=((-4.4,-.3,-4.4),(4.4,7,1.6));M=Mo();M.a(lambda p:I(box(p,(0,2.1,-1.8),(3.1,2.1,1.7),.05),-U(box(p,(-1.5,1.6,0),(.8,1.6,.3),.02),box(p,(1.4,2.2,0),(1.0,.7,.3),.02)))+ns(p,1.5)*.05+.03*np.exp(-(rp(p[1],.45)/.04)**2),0x8f8576,.07,B=B,jit=.1);M.a(lambda p:I(np.abs(p[1]-4.25-(-p[2]+.6)*.32)*.95-.12,I(np.abs(p[0])-3.7,np.abs(p[2]+1.7)-2.5))-.04*np.exp(-(rp(p[0],.55)/.05)**2)*0+.05*np.sin(p[0]*11)*np.sin(p[2]*2),0x76645a,.07,B=B,mat=6,jit=.18)
M.a(lambda p:box(p,(-1.5,1.55,-.12),(.75,1.52,.05),.02)+.03*np.exp(-(rp(p[0],.4)/.04)**2),0x5a2c20,.05,B=B,mat=6);M.a(lambda p:I(box(p,(1.4,2.2,.02),(1.12,.82,.1),.03),-U(box(p,(.92,2.2,0),(.4,.58,.4),.01),box(p,(1.88,2.2,0),(.4,.58,.4),.01))),0x4a2a1e,.045,B=B,mat=6);M.a(lambda p:box(p,(1.4,2.2,-.12),(.95,.62,.04),.01),0xffc98a,.05,B=B,em=.45,occ=False);G.save('hut',M,12000)
B=((-2.8,-.2,-2.8),(2.8,11.5,2.8));M=Mo()
M.a(lambda p:allu([cap(p,(x*1.7,0,z*1.7),(x*1.45,8.6,z*1.45),.17) for x in(-1,1) for z in(-1,1)]+[cap(p,(-1.7,1,1.7),(1.5,4.2,1.55),.1),cap(p,(1.6,4.2,1.6),(-1.5,7,1.5),.1),cap(p,(1.7,1,1.7),(1.5,4.2,-1.55),.1),cap(p,(-1.7,1,-1.7),(-1.5,4.2,1.55),.1)]),0x7a4a38,.055,B=B,mat=6);M.a(lambda p:U(box(p,(0,6.6,0),(1.9,.12,1.9),.03),I(I(box(p,(0,7.4,0),(1.8,.62,1.8),.03),-box(p,(0,7.4,0),(1.65,.8,1.65),.03)),-I(np.abs(rp(p[1],.42))-.04,9.*0-9))),0x6a4032,.06,B=B,mat=6);M.a(lambda p:I(np.abs(p[1]-9.4-p[2]*.18)-.13,I(np.abs(p[0])-2.4,np.abs(p[2])-2.4))+.04*np.sin(p[0]*8),0x857668,.07,B=B,mat=6,jit=.16);M.a(lambda p:allu([cap(p,(x,0,2.0),(x,6.7,1.95),.07) for x in(-.35,.35)]+[I(cap([p[0],rp(p[1],.55),p[2]],(-.35,0,2),(.35,0,2),.05),p[1]-6.6)]),0x6a4032,.045,B=B,mat=6);G.save('tower',M,11000)
B=((-.6,-.2,-1),(4.8,9.2,1));M=Mo();M.a(lambda p:cap(p,(0,0,0),(0,8.8,0),.1),0x6a6470,.045,B=B,mat=2);M.a(lambda p:(lambda q:np.abs(L(q[1],q[2])-(.62-q[0]*.085))-.05+np.maximum(0,np.maximum(-q[0]+.1,q[0]-4.1)))([p[0],p[1]-8.2+p[0]*p[0]*.035,p[2]-.12*np.sin(p[0]*2)]),lambda q,n:np.where((np.floor(q[0]/.85)%2<1)[:,None],lin(0xe2512c),lin(0xf4e6d6)),.05,B=B,rough=.95);G.save('windsock',M,3500)
B=((-4.8,-.2,-1.6),(4.8,3.4,1.6));M=Mo();
for i in range(5): drum(M,0xb0452a,B,(-3.0+i*1.3,.56,0),lay=True)
for i in range(3): drum(M,0xb0452a,B,(-1.6+i*1.3,1.55,0),lay=True)
G.save('drums',M,9000);M=Mo();B=((-3.6,-.2,-1),(3.6,2,1));[drum(M,0xa83c26,B,(-2.4+i*1.35,0,0)) for i in range(4)];G.save('drumrow',M,5000)
def pillar(s): M=Mo();B=((-1.6,-.2,-1.4),(1.6,4.4,1.4));M.a(lambda p:box(p,(0,1.7,0),(.75,1.7,.62),.12)+ns(p,1.1)*.14,0x8a7c7c,.07,B=B,jit=.12);r=np.random.RandomState(s);T=[(r.normal()*.8,abs(r.normal())*1.3,.45+r.rand()*.35,.2+.2*r.rand()) for _ in range(16)];M.a(lambda p:allu([ell(p,(a,b,c_),(q,q*.7,q*.6)) for a,b,c_,q in T])+ns(p,4.5)*.12,0x6a703a,.06,B=B,mat=5,jit=.2);return M
G.save('pillar0',pillar(1),5000);G.save('pillar1',pillar(4),5000)
# さぎ
def heron(b=0,fly=False):
    M=Mo();B=((-2.6,-.1,-2),(2.6,4,2));W=0xf8f4ee
    if fly:
        M.a(lambda p:sm(ell(p,(0,1.6,0),(.8,.24,.24)),sm(cap(p,(.7,1.65,0),(1.15,1.8,0),.1,.08),ell(p,(1.25,1.85,0),(.2,.12,.12)),.06),.12),W,.036,B=B);M.a(lambda p:cap(p,(1.35,1.84,0),(1.85,1.76,0),.05,.012),0xf0a24a,.02,B=B);M.a(lambda p:cap(p,(-.7,1.55,0),(-1.7,1.5,0),.05,.03),0x5a4438,.024,B=B)
        for s in(-1,1): M.a(lambda p,s=s:ell([p[0]+np.abs(p[2])*.35,p[1]-np.abs(p[2])*(.55 if b else -.22),p[2]],(.05,1.65,s*.95),(.48,.06,.95)),W,.036,B=B)
        return M
    n=[(.35,1.9,0),(.7,2.5,0),(.42,3.0,0),(.6,3.35,0)] if b==0 else [(.4,1.8,0),(.75,2.1,0),(.62,2.5,0),(.8,2.7,0)]
    M.a(lambda p:sm(ell(rot(p,(0,1.65,0),2,.45),(0,0,0),(.72,.34,.3)),cap(p,(-.5,1.45,0),(-.85,1.15,0),.16,.05),.12),W,.036,B=B)
    M.a(lambda p:allu([cap(p,n[i],n[i+1],.12-.02*i,.1-.02*i) for i in range(3)]+[ell(p,(n[3][0]+.08,n[3][1]+.02,0),(.2,.13,.12))]),W,.028,B=B);M.a(lambda p:cap(p,(n[3][0]+.22,n[3][1],0),(n[3][0]+.75,n[3][1]-.08,0),.055,.012),0xf0a24a,.02,B=B);[M.a(lambda p,s=s:ell(p,(n[3][0]+.16,n[3][1]+.05,s*.1),(.03,.03,.02)),0x080606,.012,B=B,mat=7) for s in(-1,1)]
    M.a(lambda p:U(cap(p,(-.05,1.4,.1),(.05,0,.12),.04),cap(p,(.05,1.4,-.1),(-.08,0,-.12),.04)),0x5a4438,.024,B=B);return M
G.save('heron0',heron(0),2800);G.save('heron1',heron(1),2800);G.save('heronf0',heron(0,True),2200);G.save('heronf1',heron(1,True),2200)
# 蓮: 枯れた茎と、咲いた花
def dry(seed):
    r=np.random.RandomState(seed);M=Mo();B=((-1.6,-.3,-1.6),(1.6,3.4,1.6));S=[(r.normal()*.55,r.normal()*.55,r.normal()*.28,r.normal()*.28,1.0+1.5*r.rand(),r.rand()) for _ in range(5)]
    M.a(lambda p:allu([cap(p,(a,-.2,b),(a+c_,h,b+d),.045,.03) for a,b,c_,d,h,_ in S]),0x6a4632,.03,B=B);M.a(lambda p:allu([(lambda q:sm(I(L(q[0],q[2])-(.10+.26*np.clip((q[1]+.24)/.34,0,1)),np.abs(q[1])-.2)*.8-.02,9.+0*q[0],.01))(rot(p,(a+c_,h,b+d),2,(u-.5)*2.2)) if u>.35 else ell(p,(a+c_,h,b+d),(.5,.05,.45))+.06*np.sin(p[0]*7) for a,b,c_,d,h,u in S]),0x8a5c3a,.035,B=B,jit=.15,mat=6);return M
G.save('dry0',dry(1),2600);G.save('dry1',dry(6),2600)
M=Mo();B=((-1.6,-.2,-1.6),(1.6,1.6,1.6));M.a(lambda p:np.maximum(ell(p,(0,.05,0),(1.25,.07,1.15)),-(.14-np.abs(p[0]))*np.where(p[2]>0,1,-9)),0x4f8f52,.045,B=B,rough=.35)
for r_,n,t,s in((.36,8,.8,1.),(.22,7,1.12,.9),(.08,5,1.4,.8)):
    for i in range(n): a=i*6.283/n+r_*5;M.a(lambda p,a=a,r_=r_,t=t,s=s:(lambda q:ell(rot(q,(0,0,0),2,-(1.57-t)),(0,.05,0),(.07,.33*s,.15)))(rot(p,(np.cos(a)*r_,.42,-np.sin(a)*r_),1,a)),lambda q,n_:lin(0xf9c3d4)*(1-np.clip(q[1]-.3,0,.6)[:,None])+lin(0xee6a98)*np.clip(q[1]-.3,0,.6)[:,None]*1.4,.036,B=B,rough=.5,mat=1,jit=.03)
G.save('lotus',M,4500,ground=None)
M=Mo();tuft(M,16,1.5,(0xb0a45a,0x7f8046),3,((-1.4,-.2,-1.4),(1.4,2.6,1.4)));G.save('reed',M,2600)
M=Mo();B=((-2.4,-.1,-1.4),(2.4,5.2,1.4));M.a(lambda p:U(cap(p,(0,0,0),(0,3.4,0),.09),cap(p,(-1.9,2.7,0),(1.9,2.7,0),.08)),WD,.04,B=B,mat=6);M.a(lambda p:sm(cap(p,(0,1.4,0),(0,2.5,0),.62,.42),cap(p,(-1.5,2.65,0),(1.5,2.65,0),.24,.24),.15)+ns(p,2.4)*.06,0x34508a,.05,B=B,rough=.95);M.a(lambda p:ell(p,(0,3.45,0),(.48,.5,.46)),0xb98d5c,.036,B=B,mat=6);M.a(lambda p:U(I(ell(p,(0,3.72,0),(1.25,.22,1.2)),9.*0-9),ell(p,(0,4.0,0),(.52,.42,.5))),0xdcb050,.04,B=B,jit=.12,mat=6);[M.a(lambda p,s=s:ell(p,(s*.18,3.5,.42),(.06,.07,.04)),0x100a08,.016,B=B,mat=7) for s in(-1,1)];G.save('scarecrow',M,5000)
# 格納庫の中
for n,k in(('crew_hawk',dict(c=0xb03020)),('crew_wagtail',dict(c=0xc23a28,beak=0x4a4038)),('crew_rooster',dict(c=0xd0402c,beak=0xd8a040))): M=Mo();crew(M,**k);G.save(n,M,6000)
M=Mo();B=((-3.4,-.2,-1.6),(3.4,2.9,1.6));M.a(lambda p:U(box(p,(0,1.55,0),(3.0,.12,1.0),.03),allu([box(p,(x*2.7,.75,z*.8),(.13,.75,.13),.02) for x in(-1,1) for z in(-1,1)]+[box(p,(0,.55,.8),(2.7,.08,.06),.02)]))+.02*np.exp(-(rp(p[2],.5)/.03)**2),0xa06a3a,.05,B=B,mat=6,jit=.14)
for x,a in((-1.9,.6),(-1.1,.9)): M.a(lambda p,x=x,a=a:(lambda q:allu([box(q,(0,0,0),(.32,.03,.05),.02),L(L(q[0]-.38,q[2])-.1,q[1])-.04,L(L(q[0]+.36,q[2])-.09,q[1])-.035]))(rot(p,(x,1.72,.1),1,a)),0x9a9aa4,.024,B=B,mat=2,rough=.25)
M.a(lambda p:(lambda q:U(cap(q,(-.4,0,0),(.3,0,0),.05),box(q,(.38,0,0),(.09,.08,.2),.03)))(rot(p,(1.2,1.74,.2),1,.8)),0x7a5a48,.026,B=B);M.a(lambda p:allu([cyl(p,(2.2,1.98,-.3),.24,.18,1,.03),cyl(p,(2.2,1.78,-.3),.32,.04,1,.02),cyl(p,(2.2,2.18,-.3),.32,.04,1,.02)]),0xc9a26a,.03,B=B,mat=6);G.save('bench',M,6000)
B=((-5.4,-.2,-2.6),(5.4,5.2,2.6));M=Mo();M.a(lambda p:(L(np.maximum(np.abs(p[0])-3.0,0)*.92,(p[1]-2.55)*1.0,p[2]*1.1)-1.75)*.9+.02*np.exp(-(rp(p[0]+.4,2.0)/.04)**2),lambda q,n:np.where((q[1]<2.0)[:,None],lin(0xb9a27a),lin(0xf0e2c0)),.075,B=B,rough=.3,mat=2,jit=.03)
for i in range(7): M.a(lambda p,i=i:box(p,(-3.3+i*.92,2.95,1.55),(.3,.42,.12),.05),0x3f86b8,.045,B=B,rough=.08,mat=3);M.a(lambda p,i=i:I(box(p,(-3.3+i*.92,2.95,1.56),(.37,.5,.12),.05),-box(p,(-3.3+i*.92,2.95,1.6),(.28,.4,.4),.04)),0x8a5a3a,.04,B=B)
M.a(lambda p:box(p,(3.5,1.95,1.45),(.5,1.15,.14),.05),0x8a4a28,.045,B=B,mat=6);[M.a(lambda p,x=x:cyl(p,(x,.42,.9),.42,.2,2,.05),0x2a2628,.05,B=B) for x in(-1.6,1.6)];G.save('trailer',M,12000)
M=Mo();blob_tree(M,7.0,1.9,(0xb9762a,0x9a5a22),12,30,h=.085,trunk=0x6a4a32);G.save('drytree',M,11000)
M=Mo();B=((-6.4,-.2,-3),(6.4,5.4,3));M.a(lambda p:(L(p[1]-1.3,p[2])-.75*np.sqrt(np.clip(1-(np.abs(p[0])/6.1)**2.2,0,1))-.01)*.8,0xd8cbb0,.08,B=B,rough=.4,mat=2);M.a(lambda p:ext(poly(p[0],p[1],[(-1.4,1.8),(-.2,5.0),(1.2,5.0),(.8,1.8)]),np.abs(p[2])-.12,.05),0xc9b896,.07,B=B);M.a(lambda p:I(I(np.abs(p[2])-2.6,np.abs(p[1]-1.3)-.09),np.abs(p[0]-.3)-.9+.2*np.abs(p[2]))-.03,0xc9b896,.07,B=B);M.a(lambda p:allu([cap(p,(x,0,z),(x*.8,.9,0),.1) for x in(-2.6,2.6) for z in(-.9,.9)]),WD,.05,B=B);G.save('jetpart',M,7000)
def hw(q,n): c=np.tile(lin(0x868b92),(len(q[0]),1));c[(ns(q,.8)>.4)]=lin(0x8a6a58);return c
M=Mo();wallpanel(M,14.2,11.5,hw,'corr');B=((-14.6,-.5,-1),(14.6,12.3,1));M.a(lambda p:allu([box(p,(0,8.3,.35),(14.2,.12,.12),.03),box(p,(0,7.3,.35),(14.2,.12,.12),.03),I((np.abs(rp(p[0],1.6)*.62+rp(p[1]-7.8,99))-.07)*.8,I(np.abs(p[1]-7.8)-.5,np.abs(p[2]-.35)-.08)),I((np.abs(rp(p[0],1.6)*.62-rp(p[1]-7.8,99))-.07)*.8,I(np.abs(p[1]-7.8)-.5,np.abs(p[2]-.35)-.08))]),0x4a4c54,.08,B=B,mat=2)
for x in(-11,-5.5,0,5.5,11): M.a(lambda p,x=x:box(p,(x,9.9,.1),(.85,.8,.08),.02),0xf6cdb4,.07,B=B,em=.8,occ=False);M.a(lambda p,x=x:I(box(p,(x,9.9,.14),(1.0,.95,.12),.03),-box(p,(x,9.9,.2),(.8,.76,.4),.02)),0x5a5c64,.06,B=B)
G.save('hgwall',M,17000,ground=None);M=Mo();sidewall(M,20,11.5,hw,'corr');G.save('hgside',M,8000,ground=None)
M=Mo();B=((-1.4,-1,-.2),(1.4,1,.3));M.a(lambda p:I(box(p,(0,0,.05),(1.0,.68,.08),.03),-box(p,(0,0,.14),(.85,.53,.06),.01)),0x3a2a20,.03,B=B);M.a(lambda p:box(p,(0,0,.06),(.86,.54,.02),.01),lambda q,n:np.where((np.abs(q[1]+.05+q[0]*.06)<.1-.05*np.abs(q[0]))[:,None],lin(0x4a4438),lin(0xd9cba4)),.022,B=B,jit=.03);G.save('photo',M,1600,ground=None)
# 操縦席
def seat(M,B,o=0.):
    LE=0x5a3222;M.a(lambda p:box(p,(o,3.2,0),(2.0,2.4,.42),.32)+.05*np.exp(-(rp(p[1]+.05*np.cos(p[0]*1.5),1.5)/.06)**2),LE,.075,B=B,rough=.45,jit=.1);M.a(lambda p:box(p,(o,1.1,1.0-1.6),(1.9,.35,1.3),.2),LE,.075,B=B,rough=.45);M.a(lambda p:U(box(p,(o,.35,-.4),(1.4,.4,.9),.1),allu([box(p,(o+s*2.15,2.4,-.5),(.22,.24,1.0),.12) for s in(-1,1)])),0x2e3440,.075,B=B,rough=.4,mat=2)
B=((-3.6,-.3,-3),(3.6,9,2.2));M=Mo();seat(M,B);G.save('seat',M,7000)
M=Mo();seat(M,B);SU=0xd98a3a;M.a(lambda p:sm(ell(p,(0,4.6,-.75),(1.75,1.5,.95)),sm(cap(p,(1.4,4.9,-.8),(2.5,3.9,-1.4),.5,.42),cap(p,(2.5,3.9,-1.4),(2.9,3.6,-2.6),.42,.3),.2),.3)+.05*np.sin(p[1]*9+p[0]*2),SU,.075,B=((-3.6,-.3,-3.4),(3.8,9,2.2)),rough=.9);M.a(lambda p:ell(p,(2.95,3.6,-2.85),(.38,.32,.42)),0x9a9aa2,.045,B=((-3.6,-.3,-3.6),(3.8,9,2.2)))
M.a(lambda p:L(p[0],p[1]-7.0,p[2]+.5)-1.28,0xf2f0ea,.06,B=B,rough=.12,mat=2,jit=.01);M.a(lambda p:L(L(p[0],p[2]+.5)-1.0,p[1]-5.95)-.24,0xb8bcc4,.05,B=B,rough=.3,mat=2)
for s in(-1,1): M.a(lambda p,s=s:allu([sm(cap(p,(s*.7,6.0,.3),(s*1.2,5.0,.62),.17),cap(p,(s*1.2,5.0,.62),(s*1.0,3.2,.62),.17),.1),cap(p,(s*1.0,3.2,.62),(s*1.7,1.4,.5),.17)])+.03*np.sin(p[1]*28),0x5a5e68,.045,B=B)
G.save('seatm',M,16000)
B=((-10.6,-.4,-1.6),(10.6,11.6,2.6));M=Mo();DK=0x3a4350;M.a(lambda p:U(I(box(p,(0,3.2,0),(10.2,3.2,.7),.08),9.*0-9),I(box(p,(0,8.6,-.2),(10.2,2.4,.4),.06),-allu([box(p,(x,8.7,0),(2.05,1.35,1.4),.15) for x in(-7.0,-2.35,2.35,7.0)]))),DK,.1,B=B,rough=.5,mat=2,jit=.05)
for x in(-7.0,-2.35,2.35,7.0): M.a(lambda p,x=x:box(p,(x,8.7,-.5),(2.2,1.5,.05),.01),lambda q,n:np.where((q[1]<8.2)[:,None],lin(0x8aa0c4),lin(0xffb8a4)*(1-np.clip((q[1]-8.2)/2.4,0,.5)[:,None])),.12,B=B,em=.75,occ=False,jit=.05)
r=np.random.RandomState(2)
for y in(5.9,4.6):
    for i in range(15):
        x=-8.6+i*1.23
        if abs(x)<1.3: continue
        M.a(lambda p,x=x,y=y:I(cyl(p,(x,y,.72),.46,.12,2,.03),-cyl(p,(x,y,.86),.36,.08,2,.01)),0x8f98a4,.045,B=B,rough=.3,mat=2);M.a(lambda p,x=x,y=y:cyl(p,(x,y,.72),.37,.06,2,.01),0x121820,.05,B=B);a=r.rand()*6;M.a(lambda p,x=x,y=y,a=a:cap(p,(x,y,.8),(x+np.cos(a)*.26,y+np.sin(a)*.26,.8),.04),(0xffb04a,0xd8f0ff)[i%3==0],.024,B=B,em=.7,occ=False)
M.a(lambda p:I(L(p[0],p[1]-5.6,(p[2]-.6)*1.4)-.95,-9.+0*p[0]),0x161c26,.06,B=B,rough=.1,mat=3);M.a(lambda p:L(L(p[0],p[1]-5.6)-1.0,p[2]-.75)-.13,0x9aa2ae,.045,B=B,mat=2,rough=.25);M.a(lambda p:box(p,(0,2.6,1.2),(1.1,1.7,1.0),.12),DK,.08,B=B)
for i in range(4): M.a(lambda p,i=i:U(cap(p,(-.55+i*.36,4.2,1.7),(-.55+i*.36,4.9,1.95),.05),box(p,(-.55+i*.36,5.0,2.0),(.13,.13,.11),.04)),(0xc8322a,0xe8e2d4)[i%2],.034,B=B)
G.save('console',M,34000,ground=None);M=Mo();sidewall(M,12,10.5,0x343c48,'none');G.save('ckside',M,2000,ground=None);G.write()
