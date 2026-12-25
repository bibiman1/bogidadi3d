from parts import *
rt=rot
def rot(p,c,ax,a): q=rt(p,c,ax,a);return [q[i]+c[i] for i in range(3)]
G=Group('play');WC=0xa87446
# 丸太(よこ向き)
B=((-3.6,-.1,-1.1),(3.6,1.9,1.1));M=Mo();M.a(lambda p:cyl(p,(0,.78,0),.8,3.2,0,.08)+.05*np.sin(np.arctan2(p[1]-.78,p[2])*9)*(np.abs(p[0])<3.1),0x7a5236,.055,B=B,mat=6);M.a(lambda p:U(cyl(p,(3.21,.78,0),.68,.03,0,.01),cyl(p,(-3.21,.78,0),.68,.03,0,.01)),0xd8ae78,.04,B=B);M.a(lambda p:ell(p,(0,1.55,0),(2.9,.22,.62))+ns(p,1.6)*.07,0xf0f5fb,.05,B=B,mat=4);G.save('log',M,4000)
# 木箱
B=((-1.6,-.1,-1.6),(1.6,1.8,1.6))
def bx(p): return U(box(p,(0,.78,0),(1.3,.74,1.3),.05),allu([box(p,(x,.78,z),(.16,.8,.16),.03) for x in(-1.26,1.26) for z in(-1.26,1.26)]))
M=Mo();M.a(lambda p:bx(p)+.04*np.exp(-((((p[1]*1.9)%1)-.5)/.07)**2),WC,.05,B=B,mat=6);G.save('wbox',M,3200)
# 浮き樽
B=((-1.7,-.6,-1.7),(1.7,1.3,1.7));M=Mo();M.a(lambda p:cyl(p,(0,.4,0),1.35,.75,1,.12)+.04*np.sin(np.arctan2(p[2],p[0])*14),0xc8502c,.05,B=B,mat=6);M.a(lambda p:U(L(L(p[0],p[2])-1.36,p[1]-.8)-.08,L(L(p[0],p[2])-1.36,p[1]-.1)-.08),0x2c2a30,.045,B=B,mat=2,rough=.4);M.a(lambda p:cyl(p,(0,1.14,0),1.2,.05,1,.03),0xe8d8b0,.045,B=B,mat=6);G.save('float',M,3200)
# 輪(くぐる)
B=((-.5,-3.4,-3.4),(.5,3.4,3.4));M=Mo();M.a(lambda p:L(L(p[1],p[2])-2.8,p[0])-.26,0xffc23a,.06,B=B,rough=.3,mat=2,em=.5);G.save('hoop',M,2600)
# ジャンプ台(-z へのぼる)、タイヤ
B=((-2.6,-.1,-2.6),(2.6,2,2.6));M=Mo();M.a(lambda p:ext(poly(p[2],p[1],[(2.4,.02),(-2.0,1.5),(-2.4,1.5),(-2.4,.02)]),np.abs(p[0])-2.2,.05),lambda q,n:np.where((((np.abs(q[0])+q[2])*.8)%2<1)[:,None],lin(0xf0b428),lin(0x2a2830)),.06,B=B);G.save('ramp',M,2600)
B=((-1.5,-.1,-1.5),(1.5,2.2,1.5));M=Mo()
for i,(x,z) in enumerate(((0,0),(.12,-.05),(-.08,.08))): M.a(lambda p,i=i,x=x,z=z:L(L(p[0]-x,p[2]-z)-.92,p[1]-.36-i*.62)-.36+.03*np.sin(np.arctan2(p[2]-z,p[0]-x)*22),0x26262c,.05,B=B,rough=.7)
G.save('tires',M,3600)
# 大根(よこ、+x が先)
B=((-2,-1,-1),(2.2,1,1));M=Mo();M.a(lambda p:sm(cap(p,(-.7,0,0),(.8,0,0),.62,.45),cap(p,(.8,0,0),(1.9,-.05,0),.42,.04),.2),lambda q,n:np.where((q[0]<-.7)[:,None],lin(0xa8cc78),lin(0xf4f2e8)),.045,B=B,rough=.45);M.a(lambda p:allu([cap(p,(-1.1,0,0),(-1.9,.5*np.cos(a),.5*np.sin(a)),.14,.08) for a in np.arange(5)*1.257]),0x3f7a34,.036,B=B);M.a(lambda p:allu([ell(p,(.35,.28,z),(.09,.12,.06)) for z in(.44,-.44)]),0x120c0c,.022,B=B);G.save('daikon',M,3000)
# 台車(お盆の上に、おたかぽっぽの木型)
B=((-1.7,-.1,-1.4),(1.7,2.9,1.4));M=Mo();M.a(lambda p:box(p,(0,.7,0),(1.4,.12,1.05),.05),WC,.05,B=B,mat=6);[M.a(lambda p,x=x,z=z:cyl(p,(x,.34,z),.34,.12,2,.04),0x2a2830,.04,B=B) for x in(-1,1) for z in(-.95,.95)];M.a(lambda p:sm(cyl(p,(0,1.35,0),.42,.6,1,.1),ell(p,(0,2.2,.05),(.5,.42,.5)),.15),0xe6cf9e,.045,B=B,mat=6);M.a(lambda p:allu([ell(rot(p,(s*.42,1.9,-.1),2,-s*.5),(s*.42,1.9,-.1),(.1,.7,.3)) for s in(-1,1)]),0xc8502c,.04,B=B,mat=6);M.a(lambda p:cap(p,(0,2.2,.5),(0,2.1,.85),.12,.04),0xe8a030,.03,B=B);G.save('cart',M,5200)
# 射的の的
B=((-1.1,-.1,-.6),(1.1,2.6,.6));M=Mo();M.a(lambda p:box(p,(0,.12,0),(.7,.12,.45),.04),WC,.04,B=B,mat=6);M.a(lambda p:cyl(p,(0,1.35,0),1.0,.1,2,.04),lambda q,n:np.where((L(q[0],q[1]-1.35)<.35)[:,None],lin(0xd03a2c),np.where((L(q[0],q[1]-1.35)<.7)[:,None],lin(0xf4eee0),lin(0x2f62b0))),.035,B=B);G.save('mato',M,2400)
# 踏み台(光る)、星
B=((-1.7,-.1,-1.7),(1.7,.6,1.7));M=Mo();M.a(lambda p:cyl(p,(0,.2,0),1.45,.2,1,.08),0xf0b428,.05,B=B,rough=.4);M.a(lambda p:cyl(p,(0,.42,0),1.15,.04,1,.02),0xfff0c0,.04,B=B,em=.6);G.save('fpad',M,1800)
an=lambda p:np.arctan2(p[1],p[0]);B=((-1.4,-1.4,-.6),(1.4,1.4,.6));M=Mo();M.a(lambda p:I(L(p[0],p[1])-(.85+.38*np.cos(an(p)*5-1.5708*5)),np.abs(p[2])-.28*np.clip(1.3-L(p[0],p[1]),.1,1)),0xffd24a,.045,B=B,em=.7,rough=.4);G.save('star',M,2200)
# 活字(さかさの字は、上の面に)
for i,t in enumerate('取扱注意天地無用'):
    g=text2d(t,1.7);B=((-1.5,-.1,-1.5),(1.5,1.5,1.5));M=Mo();M.a(lambda p:box(p,(0,.55,0),(1.25,.55,1.25),.06),0x77787f,.05,B=B,rough=.4,mat=2);M.a(lambda p,g=g:I(g(p[0],-p[2]),np.abs(p[1]-1.12)-.1),0x18161c,.03,B=B);G.save('ji%d'%i,M,3600)
G.write()
