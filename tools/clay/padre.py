from parts import *
G=Group('padre')
B=((-2.6,-.2,-1.2),(2.8,14.6,1.2));M=Mo();M.a(lambda p:cap(p,(0,0,0),(0,14,0),.42,.3)+ns([p[0]*2,p[1]*.3,p[2]*2],1.6)*.04,0x6a4a3c,.075,B=B,mat=6);M.a(lambda p:allu([box(p,(0,12.4,0),(2.1,.16,.2),.04),box(p,(0,11.2,0),(1.4,.13,.17),.04)]),0x5a3e32,.06,B=B,mat=6);M.a(lambda p:allu([cyl(p,(x,12.75,0),.13,.2,1,.05) for x in(-1.8,-.9,.9,1.8)]),0xe8e0d0,.045,B=B,rough=.2,mat=2);M.a(lambda p:cyl(p,(1.0,9.4,0),.55,1.0,1,.1)+.04*np.cos(np.arctan2(p[2],p[0]-1)*12),0x8a8a92,.055,B=B,mat=2,rough=.4);M.a(lambda p:U(cap(p,(.2,7.2,.2),(1.4,7.6,.6),.07),I(cyl(p,(1.7,7.5,.7),.62,.16,1,.06),-9.+0*p[0])),0x4a4a50,.045,B=B,mat=2);M.a(lambda p:ell(p,(1.7,7.28,.7),(.4,.2,.4)),0xffd890,.045,B=B,em=1.,occ=False);G.save('pole',M,6000)
B=((-6.4,-.2,-3.4),(6.4,5.4,3.4));M=Mo();dkn=lambda p,y,z:I(np.abs(L(p[1]-y,p[2]-z)-1.05)-.16,np.abs(p[0])-4.6)-.04
for k,(y,z) in enumerate(((1.25,-1.32),(1.25,1.32),(3.45,0))): M.a(lambda p,y=y,z=z:U(dkn(p,y,z),I(np.abs(L(p[1]-y,p[2]-z)-1.18)-.12,np.abs(p[0]-4.3)-.35)-.03)+ns(p,1.2)*.03,0xa89c94,.085,B=B,rough=.9,jit=.1);M.a(lambda p,y=y,z=z:cyl(p,(0,y,z),.92,2.8,0,.02),0x140e14,.13,B=B)
G.save('pipes',M,11000)
# ぱーでれ: 影のような人と、紙芝居の自転車(+x へ進む)
def pad(op):
    M=Mo();B=((-4.6,-.1,-1.6),(4.6,9.4,1.6));IR=0x1c1a1e
    for x in(-2.2,2.2): M.a(lambda p,x=x:L(L(p[0]-x,p[1]-1.45)-1.38,p[2])-.075,IR,.04,B=B,rough=.5);M.a(lambda p,x=x:allu([I(np.abs((p[0]-x)*np.cos(a)+(p[1]-1.45)*np.sin(a))-.012,I(L(p[0]-x,p[1]-1.45)-1.38,np.abs(p[2])-.012)) for a in np.arange(8)*.3927])-.012,0x6a6468,.034,B=B,occ=False,mat=2)
    M.a(lambda p:allu([cap(p,a,b,.075) for a,b in(((-2.2,1.45,0),(-.4,1.4,0)),((-.4,1.4,0),(1.5,3.0,0)),((-.4,1.4,0),(-.8,3.3,0)),((-.75,3.05,0),(1.45,3.2,0)),((1.35,3.6,0),(2.2,1.45,0)),((1.35,3.55,0),(1.25,4.0,0)),((1.25,4.0,-.5),(1.25,4.0,.5)),((-2.2,1.45,0),(-.75,3.0,0)))]+[ell(p,(-.85,3.45,0),(.5,.12,.22)),L(L(p[0]+.4,p[1]-1.4)-.32,p[2]-.12)-.05]),IR,.042,B=B,rough=.35,mat=2)
    SH=0x2a2428;M.a(lambda p:allu([sm(cap(p,(-.8,3.9,0),(-.35,5.6,0),.3,.32),cap(p,(-.35,5.6,0),(.35,6.5,0),.3,.14),.2)]+[sm(cap(p,(-.3,5.7,s*.35),(.55,4.7,s*.45),.13,.1),cap(p,(.55,4.7,s*.45),(1.25,4.1,s*.42),.1,.08),.06) for s in(-1,1)]+[sm(cap(p,(-.8,3.7,s*.18),(-.1,2.7,s*.24),.2,.15),cap(p,(-.1,2.7,s*.24),(-.45+s*.2,1.25+s*.3,s*.24),.14,.1),.08) for s in(-1,1)]),SH,.05,B=B,rough=.9,mat=1);M.a(lambda p:L(p[0]-.75,p[1]-7.1,p[2])-.62,SH,.05,B=B,rough=.6,mat=1)
    M.a(lambda p:I(box(p,(-2.4,3.75,0),(1.15,.6,.7),.05),-box(p,(-2.4,3.6,.6),(.8,.3,.4),.03) if op else -9.+0*p[0]),0x8a5a32,.055,B=B,mat=6,jit=.1);M.a(lambda p:U(box(p,(-2.4,5.15,0),(1.05,.8,.34),.05),box(p,(-2.4,6.05,0),(1.2,.1,.5),.04)),0x7a4a28,.055,B=B,mat=6);M.a(lambda p:box(p,(-2.4,5.15,.36),(.8,.56,.03),.01),lambda q,n:np.where((ns(q,3.4)>.1)[:,None],lin(0xf0dca0),lin(0x3a4a7a)),.04,B=B,em=.35 if op else .1)
    if op: M.a(lambda p:box(p,(-2.4,3.4,1.0),(.8,.08,.5),.03),0xa87a42,.045,B=B,mat=6);M.a(lambda p:box(p,(-2.4,3.62,.24),(.78,.26,.04),.01),0xffe8a8,.05,B=B,em=1.,occ=False)
    else: M.a(lambda p:box(p,(-2.4,3.6,.72),(.8,.28,.05),.03),0xa87a42,.04,B=B,mat=6);M.a(lambda p:ell(p,(-2.4,3.6,.84),(.12,.1,.08)),0xe0b050,.028,B=B,mat=2,rough=.2)
    M.a(lambda p:cyl(p,(-3.3,4.75,.55),.3,.4,1,.08),0xf0a030,.034,B=B,rough=.05,mat=8);return M
G.save('padre',pad(False),15000);G.save('padre_open',pad(True),16000)
# 板塀と、もやの向こうの家
B=((-20.4,-.4,-.8),(20.4,7,.8));M=Mo();M.a(lambda p:I(box(p,(0,2.7,0),(20,2.9+.0,.12),.03),p[1]-5.2-.45*np.sin(np.floor(p[0]/.95+.5)*7.7))+.07*np.exp(-((np.abs(rp(p[0],.95))-.475)/.05)**2),lambda q,n:lin(0x8a6250)*(.7+.55*np.abs(np.sin(np.floor(q[0]/.95+.5)*5.9)))[:,None],.11,B=B,rough=.9,mat=6,jit=.14);M.a(lambda p:allu([cap(p,(-20,y,-.25),(20,y,-.25),.14) for y in(1.2,4.0)]),0x5a3e34,.1,B=B,mat=6);G.save('fence2',M,13000)
def old(s):
    M=Mo();B=((-6.4,-.3,-5.4),(6.4,14,3));M.a(lambda p:box(p,(0,4.8,-1.8),(5.0,4.8,3.0),.05)+.055*((p[1]*1.5)%1),lambda q,n:lin(0x8a6a5e)*(.75+.45*np.abs(np.sin(np.floor(q[1]*1.5)*5.7)))[:,None],.13,B=B,mat=6);M.a(lambda p:I(I(np.abs(p[1]-13.2+np.abs(p[0])*.72)*.8-.2,np.abs(p[2]+1.8)-3.8),np.abs(p[0])-6)-.06*np.abs(np.cos(p[2]*4.4)),0x5e4c5c,.13,B=B,jit=.12);M.a(lambda p:I(I(p[1]-12.9+np.abs(p[0])*.72,np.abs(p[2]+1.8)-3.0),9.4-p[1]),0x8a6a5e,.14,B=B,mat=6)
    M.a(lambda p:allu([box(p,(0,5.6,1.7),(4.6,.12,.7),.03),box(p,(0,7.2,2.35),(4.6,.1,.08),.03),I(box([rp(p[0],.62),p[1],p[2]],(0,6.4,2.35),(.08,.8,.05),.02),np.abs(p[0])-4.6)]),0x6a4a3c,.075,B=B,mat=6);M.a(lambda p:box(p,(.4,7.8,1.24),(2.6,1.3,.05),.02),0xf4b060 if s else 0x6a5a6a,.09,B=B,em=.6 if s else 0,occ=False);M.a(lambda p:I(np.minimum(np.abs(rp(p[0]-.4,1.3))-.07,np.abs(p[1]-7.8)-.07),I(box(p,(.4,7.8,1.3),(2.7,1.4,.06),.02),-9+0*p[0])),0x5a3e34,.07,B=B)
    if s: M.a(lambda p:allu([box([p[0],p[1],p[2]-.06*np.sin(p[0]*4)],(x,6.4,2.5),(.5,.75,.04),.03) for x in(-2.6,-1.3)]),0xa83a2c,.055,B=B)
    return M
G.save('old0',old(1),16000);G.save('old1',old(0),16000)
M=Mo();tuft(M,18,.95,(0xa08a5a,0x7a6a48),7,((-1.4,-.2,-1.4),(1.4,1.9,1.4)),r=.42);G.save('weed',M,2400);G.write()
