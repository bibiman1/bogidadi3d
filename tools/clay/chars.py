from parts import *
G=Group('chars');B=((-2.2,-.1,-2.2),(2.2,5,2.2));BK=0x0a0808
def eye(M,x,y,z,r=.09,B=B): M.a(lambda p:ell(p,(x,y,z),(r,r*1.25,r*.6)),BK,.016,B=B,rough=.06,mat=7,occ=False,jit=0)
def pig(M,c=0xf2a6c4,o=(0,0,0),s=1.,pose=0):
    q=lambda p:[(p[i]-o[i])/s for i in range(3)];A=lambda f,c_,h=.036,**k:M.a(lambda p:f(q(p))*s,c_,h*s,B=B,**k)
    A(lambda p:sm(ell(p,(0,.95,0),(.62,.72,.56)),ell(p,(0,2.05,.08),(.82,.7,.68)),.12),c,rough=.6,mat=1,jit=.03);A(lambda p:ell(p,(0,.92,.36),(.38,.46,.26)),0xf7dfc2,rough=.7,mat=1)
    for t in(-1,1):
        A(lambda p,t=t:(lambda r:ell(r,(0,0,0),(.24,.34,.1)))(rot(p,(t*.56,2.62,.05),2,t*.45)),c,.03,rough=.6,mat=1);A(lambda p,t=t:(lambda r:ell(r,(0,0,.07),(.13,.22,.06)))(rot(p,(t*.56,2.6,.05),2,t*.45)),0x9a5048,.024)
        A(lambda p,t=t:cap(p,(t*.3,.45,.05),(t*.32,.08,.12),.2,.17),c,mat=1);A(lambda p,t=t:cyl(p,(t*.32,.06,.12),.19,.08,1,.03),0x5a2c38,.026);A(lambda p,t=t:sm(cap(p,(t*.5,1.35,.1),(t*.78,.95,.35),.17,.14),9.+0*p[0],.01),c,.03,mat=1);A(lambda p,t=t:ell(p,(t*.8,.9,.38),(.14,.13,.14)),0x8a4a4a,.026)
        A(lambda p,t=t:ell(p,(t*.52,1.9,.58),(.17,.13,.1)),0xf4836e,.026,mat=1);eye(M,o[0]+t*.33*s,o[1]+2.2*s,o[2]+.68*s,.09*s)
    A(lambda p:cyl([p[0]/1.35,p[1],p[2]],(0,1.92,.78),.2,.14,2,.05),0xf2b8a0,.028,mat=1)
    for t in(-1,1): A(lambda p,t=t:ell(p,(t*.1,1.93,.93),(.045,.075,.04)),0x7a2c3c,.016)
    A(lambda p:allu([cap(p,(0,.8,-.5),(.15,.95,-.85),.07,.06),cap(p,(.15,.95,-.85),(-.02,1.15,-.95),.06,.04)]),c,.026,mat=1)
M=Mo();pig(M);M.a(lambda p:box(p,(0,1.25,-.72),(.42,.48,.28),.16),0x5a5a66,.034,B=B,rough=.6);M.a(lambda p:U(cap(p,(.25,1.6,-.8),(.75,3.6,-1.0),.035,.025),ell(p,(.75,3.62,-1.0),(.09,.09,.09))),0x3a3a44,.024,B=B,mat=2);G.save('kikori',M,8000)
M=Mo();pig(M,0xe8b0c8,(.75,0,-.2),1.12);BB=((-2.6,-.1,-2.2),(2.4,5,2.4));M.a(lambda p:allu([cap(p,(-.95,2.0,.35),(-.95+np.cos(a)*.75,.03,.35+np.sin(a)*.75),.07) for a in(.4,2.5,4.6)]+[cyl(p,(-.95,2.1,.35),.2,.16,1,.03)]),0x26262e,.034,B=BB,rough=.5)
M.a(lambda p:U(box(p,(-.95,2.75,.3),(.42,.45,.75),.08),cyl(p,(-.95,2.75,1.2),.34,.2,2,.05)),0x30303a,.036,B=BB,rough=.45,mat=2);M.a(lambda p:ell(p,(-.95,2.75,1.38),(.24,.24,.07)),0x3a5a7a,.026,B=BB,rough=.05,mat=3);M.a(lambda p:box(p,(-.5,2.85,.1),(.04,.12,.22),.02),0xff2a1c,.024,B=BB,em=.8,occ=False);M.a(lambda p:box(p,(-1.1,3.5,.1),(.12,.36,.2),.04),0x30303a,.032,B=BB);G.save('kikikori',M,11000)
M=Mo();c=0xf09a86;M.a(lambda p:sm(ell(p,(0,1.35,0),(1.05,1.02,.92)),9.+0*p[0],.01),lambda q,n:np.where(((np.abs(rp(q[0]+q[1]*.6,.5))<.06)&(q[1]>1.95)&(q[0]>.1))[:,None],lin(0x6a3030),lin(c)),.034,B=B,rough=.6,mat=1,jit=.03)
for t in(-1,1): M.a(lambda p,t=t:cap(p,(t*.45,.5,0),(t*.48,.1,.1),.22,.18),(c,0x7a4050)[t>0],.032,B=B,mat=1);eye(M,t*.3,1.65,.86,.1);M.a(lambda p,t=t:(lambda r:ell(r,(0,0,0),(.2,.26,.09)))(rot(p,(t*.6,2.2,.1),2,t*.5)),c,.03,B=B,mat=1)
M.a(lambda p:cyl([p[0]/1.3,p[1],p[2]],(0,1.38,.9),.18,.12,2,.05),0xf6bca4,.026,B=B,mat=1);M.a(lambda p:cyl(p,(.1,2.62,0),.3,.08,2,.03),0xf0c23c,.026,B=B,rough=.2,mat=2)
M.a(lambda p:allu([cap(p,(.95,1.45,.1),(1.4,1.75,.25),.13,.1),(lambda q:np.abs(L(q[0],q[2])-(.14+.34*np.clip((q[1]+.3)/.6,0,1)))*.8-.03+np.maximum(0,np.abs(q[1])-.3))(rot(p,(1.6,2.05,.3),2,-.35))]),0xc8ccd4,.03,B=B,rough=.2,mat=2);M.a(lambda p:U(cap(p,(-.95,1.35,.1),(-1.5,1.3,.3),.14,.11),box(p,(-1.75,1.3,.34),(.24,.14,.12),.04)),0xd8dae0,.03,B=B,rough=.25,mat=2);M.a(lambda p:box(p,(-1.98,1.3,.34),(.1,.1,.09),.03),0xc83028,.024,B=B);G.save('goron',M,8000)
# ちりん: ガラスの風鈴
M=Mo();M.a(lambda p:np.abs(ell(p,(0,2.3,0),(.62,.68,.62)))-.03+np.maximum(0,1.78-p[1]),0xd8eef4,.034,B=B,rough=.03,mat=8,jit=.02);M.a(lambda p:I(np.abs(ell(p,(0,2.3,0),(.66,.72,.66)))-.02,I(np.abs(p[1]-2.3)-.3,.32-np.abs(rp(np.arctan2(p[2],p[0]),1.57)))),0xe2b040,.028,B=B,rough=.2,mat=2);M.a(lambda p:U(cap(p,(0,3.0,0),(0,3.9,0),.05),ell(p,(0,3.02,0),(.26,.12,.26))),0xb23a50,.026,B=B);M.a(lambda p:cap(p,(0,2.4,0),(0,1.2,0),.03),0x6a5a5a,.022,B=B);M.a(lambda p:box([p[0]-.08*np.sin(p[1]*4),p[1],p[2]],(0,.72,0),(.2,.5,.02),.015),0xf6f0e2,.026,B=B,rough=.95)
for t in(-1,1): eye(M,t*.2,2.32,.64,.055)
G.save('chirin',M,4500,ground=None)
def peng():
    M=Mo();NV=0x20284a;M.a(lambda p:sm(ell(p,(0,1.25,0),(.72,1.15,.62)),ell(p,(0,2.5,.04),(.42,.4,.42)),.2),lambda q,n:np.where(((q[2]>.18)&(q[1]<2.15)&(np.abs(q[0])<.55))[:,None],np.where((q[1]>1.75)[:,None],lin(0xf6b02c),lin(0xf8f4ea)),np.where(((np.abs(q[0])>.27)&(q[1]>2.2)&(q[1]<2.7)&(q[2]<.25)&(q[2]>-.2))[:,None],lin(0xf08a1c),lin(NV))),.034,B=B,rough=.4,jit=.03)
    for t in(-1,1): M.a(lambda p,t=t:ell(rot(p,(t*.78,1.35,0),2,t*.22),(0,0,0),(.1,.72,.3)),NV,.032,B=B,rough=.4);M.a(lambda p,t=t:ell(p,(t*.3,.08,.3),(.22,.08,.32)),0x3a3440,.028,B=B);eye(M,t*.2,2.6,.4,.05)
    M.a(lambda p:cap(p,(0,2.48,.42),(0,2.4,.8),.08,.02),0xe08a2c,.02,B=B);return M
G.save('penguin',peng(),4200)
# マトリョーシカ
def mat(M,H,c,face,scarf,apron=None,flower=None,o=(0,0,0)):
    s=H/3.
    def prof(p): y=p[1]/s;return sm(ell([p[0]/s,y,p[2]/s],(0,.95,0),(.92,1.0,.86)),ell([p[0]/s,y,p[2]/s],(0,2.3,0),(.62,.66,.6)),.22)*s
    def col(q,n):
        x,y,z=q[0]/s,q[1]/s,q[2]/s;k=np.tile(lin(c),(len(x),1));k[y>1.72]=lin(scarf);f=(L(x/.44,(y-2.28)/.48)<1)&(z>.15);k[f]=lin(face);h=f&(y>2.5-.25*np.abs(x));k[h]=lin(0xd8a040)
        if apron: a=(L(x/.5,(y-.95)/.72)<1)&(z>.3);k[a]=lin(apron)
        if flower: r=L(x,(y-.95));t=np.arctan2(y-.95,x);k[(r<.36+.07*np.cos(t*6))&(z>.3)]=lin(flower);k[(r<.13)&(z>.3)]=lin(0xf6cc3a)
        return k
    M.a(lambda p:I(prof(p),.02-p[1]),col,.034*max(.7,s),B=B,rough=.28,mat=2,jit=.02)
    for t in(-1,1): eye(M,t*.19*s,2.3*s,.60*s,.05*s);M.a(lambda p,t=t:ell(p,(t*.3*s,2.1*s,.54*s),(.1*s,.08*s,.05*s)),0xf08a7a,.02,B=B,mat=1)
    M.a(lambda p:ell(p,(0,2.05*s,.62*s),(.07*s,.035*s,.04*s)),0xc8302c,.016,B=B)
for n,a in(('m_okami',(3.6,0x7a9068,0xf4d8b8,0xd8842c,0xf6f2e8,0xd87a2c)),('m_mid1',(2.7,0x2f62b0,0xf4d8b8,0x2f62b0,0xf6f0e4,0xc83040)),('m_mid2',(2.8,0xc84a2c,0xf4d8b8,0xe8b83a,0xf2e6c8,0xc83040)),('m_small1',(1.9,0xc8842c,0xf4d8b8,0xc8842c,0xf6f0e4,0xc83040)),('m_small2',(1.8,0xd2bc90,0xf0dcc0,0xb89a6a)),('matryo',(3.1,0xe0243c,0xf6d8b4,0xe0243c,None,0xf6c83a)),('matryo_s',(2.1,0xe0243c,0xf6d8b4,0xe0243c,None,0xf6c83a))): M=Mo();mat(M,*a);G.save(n,M,4000)
M=Mo();DK=0xb07038;M.a(lambda p:sm(sm(ell(p,(0,.95,-.1),(.55,.5,.8)),ell(p,(0,1.75,.45),(.4,.42,.42)),.2),cap(p,(0,1.15,-.8),(0,1.55,-1.15),.26,.08),.15),DK,.034,B=B,mat=6,jit=.1);M.a(lambda p:ell(p,(0,1.7,.92),(.22,.08,.26)),0xd8a050,.024,B=B,mat=6)
for t in(-1,1): M.a(lambda p,t=t:ell(p,(t*.52,1.0,-.2),(.12,.32,.55)),0x9a5e2c,.03,B=B,mat=6);M.a(lambda p,t=t:U(cap(p,(t*.22,.6,0),(t*.24,.08,.05),.07),ell(p,(t*.24,.05,.15),(.17,.05,.24))),0x8a5228,.026,B=B);eye(M,t*.2,1.88,.78,.06)
G.save('bogi',M,4500)
# だいにちの、ものの子ら
M=Mo();M.a(lambda p:I(sm(ell(p,(0,.8,0),(1.0,.85,.9)),ell(p,(0,1.55,.05),(.62,.62,.6)),.25),.02-p[1])+.03*np.sin(p[1]*7+p[0]*3),lambda q,n:np.where(((L(q[0]/.4,(q[1]-1.55)/.36)<1)&(q[2]>.2))[:,None],lin(0xf2dcc0),lin(0xb02c20)),.034,B=B,rough=.4,jit=.04);[(eye(M,t*.17,1.6,.63,.06),M.a(lambda p,t=t:cap(p,(t*.08,1.78,.6),(t*.28,1.74,.55),.035),0x201410,.018,B=B)) for t in(-1,1)];G.save('b_daruma',M,4000)
M=Mo();M.a(lambda p:cap(p,(0,.05,0),(0,1.9,0),.11),0xa06a34,.032,B=B,mat=6);M.a(lambda p:cyl(p,(0,2.75,0),1.0,.3,2,.08),lambda q,n:np.where((L(q[0],q[1]-2.75)<.76)[:,None],lin(0xf2deac),lin(0xb8382a)),.036,B=B,rough=.5)
for t in(-1,1): M.a(lambda p,t=t:U(cap(p,(t*1.0,2.8,0),(t*1.25,2.45,0),.025),ell(p,(t*1.28,2.35,0),(.13,.16,.13))),0x201814,.024,B=B);eye(M,t*.28,2.85,.32,.08)
G.save('b_denden',M,3500)
M=Mo();M.a(lambda p:sm(ell(p,(0,.85,-.15),(.8,.75,1.0)),ell(p,(0,1.6,.6),(.48,.46,.46)),.15),lambda q,n:np.where(((np.abs(np.maximum(np.abs(q[1]-.9),np.abs(q[2]+.15))-.3)<.07)&(np.abs(q[0])>.4))[:,None],lin(0x3a6aa0),lin(0xf0ead8)),.034,B=B,rough=.5,jit=.03);M.a(lambda p:cap(p,(0,1.55,1.0),(0,1.5,1.3),.1,.03),0xe08a4a,.022,B=B);[eye(M,t*.24,1.75,.98,.055) for t in(-1,1)];G.save('b_hato',M,3500)
def pup(M,c,mark,st=False):
    cf=(lambda q,n:np.where((((np.abs(rp(q[1]+q[0]*.3+ns(q,1.5)*.25,.42))<.07)|(ns(q,3)>.62))&(q[2]<.5))[:,None],lin(0x2a1a12),lin(c))) if st else (lambda q,n:np.where(((q[2]<-.15)&(q[1]>.6)|(q[1]>2.15)&(np.abs(q[0])>.18))[:,None],lin(mark),lin(c)))
    M.a(lambda p:sm(sm(ell(p,(0,.75,-.2),(.58,.72,.6)),cap(p,(0,1.0,0),(0,1.6,.1),.36,.3),.2),ell(p,(0,1.9,.15),(.55,.48,.5)),.12),cf,.032,B=B,rough=.6,jit=.04)
    M.a(lambda p:ell(p,(0,1.75,.6),(.26,.2,.22)),0xf8f2e6,.026,B=B);M.a(lambda p:ell(p,(0,1.84,.82),(.08,.06,.05)),BK,.016,B=B,mat=7);M.a(lambda p:ell(p,(0,1.05,.28),(.32,.4,.2)),0xf8f2e6,.028,B=B)
    for t in(-1,1): M.a(lambda p,t=t:cap(p,(t*.27,.9,.3),(t*.27,.1,.45),.16,.14),c,.028,B=B);M.a(lambda p,t=t:ell(p,(t*.35,2.4,.05),(.15,.24 if not st else .15,.09)),c if st else mark,.026,B=B);eye(M,t*.24,1.98,.6,.065)
    M.a(lambda p:allu([cap(p,(0,.4,-.7),(.1,.9,-1.05),.12,.11),cap(p,(.1,.9,-1.05),(0,1.35,-.95),.11,.07)]),cf,.028,B=B)
M=Mo();pup(M,0xf6eee0,0xb83428);G.save('b_inu',M,5000);M=Mo();pup(M,0xd07a2c,0,True);G.save('b_tora',M,5500)
M=Mo();M.a(lambda p:I(ell(p,(0,.55,0),(.95,.85,.85)),.02-p[1]),0xb02c20,.034,B=B,rough=.4);M.a(lambda p:L(p[0],p[1]-1.5,p[2])-.68,0xf2e4cc,.032,B=B,rough=.4,mat=1);[eye(M,t*.24,1.55,.63,.06) for t in(-1,1)];G.save('b_kobosi',M,3000)
def kettle(M,B,o=(0,0,0),s=1.):
    q=lambda p:[(p[i]-o[i])/s for i in range(3)];IR=0x2a2a34;A=lambda f,h=.034,c=IR:M.a(lambda p:f(q(p))*s,c,h*s,B=B,rough=.42,mat=2,jit=.06)
    A(lambda p:sm(ell(p,(0,.8,0),(1.0,.72,1.0)),cyl(p,(0,.16,0),.6,.12,1,.05),.12)+.022*np.sin(p[1]*22)*np.sin(np.arctan2(p[2],p[0])*22)*np.where(p[1]<1.1,1,0));A(lambda p:U(ell(p,(0,1.42,0),(.52,.13,.52)),ell(p,(0,1.62,0),(.13,.12,.13))));A(lambda p:sm(cap(p,(.8,.95,0),(1.25,1.2,0),.2,.12),cap(p,(1.25,1.2,0),(1.42,1.5,0),.12,.08),.08));A(lambda p:L(L(p[0],(p[1]-1.35)*.95)-.85,p[2])-.065+np.maximum(0,1.3-p[1]),.03)
M=Mo();kettle(M,B);G.save('tetsubin',M,5000);G.write()
