from lib import *
G=Group('shop');W=30.;D=26.   # 480x320 ドットの部屋。原点は左奥の床
DK=lin(0x3a2a22)
# 部屋のから: 板の床、土間、板壁、梁
def cw(q,n): k=.5+.5*np.sin(np.floor((q[0] if 1 else 0)*1.25)*12.9)[:,None];return lin(0x4a3428)*(.75+.5*k)
M=Mo()
def floor(p):
    d=box(p,(20.6,.18,11.6+1.),(9.4,.26,11.6),.04);g=np.abs(((p[2]*.62)%1)-.5);j=np.abs(((p[0]*.16+np.floor(p[2]*.62)*.37)%1)-.5);return d+.05*np.exp(-((.5-g)/.022)**2)+.04*np.exp(-((.5-j)/.004)**2)+ns([p[0]*.35,p[1],p[2]*2.2],1.6)*.02
def fc(q,n): k=np.floor(q[2]*.62)*7.1+np.floor(q[0]*.16+np.floor(q[2]*.62)*.37)*3.3;return lin(0x7a4a2c)*(.8+.35*np.abs(np.sin(k*4.7)))[:,None]
M.a(floor,fc,.11,B=((10,-.5,.5),(30.5,1,25)),rough=.45,mat=6,jit=.12);M.a(lambda p:box(p,(11.1,.24,12.6),(.22,.3,11.8),.05),0x5a3826,.07,B=((10,-.5,0),(12,1,25)),mat=6)
G.save('s_floor',M,14000,ground=None,aok=.8)
M=Mo()
def wall(p): d=box(p,(15,4.2,-.2),(15.4,4.4,.3),.03);g=np.abs(((p[0]*.8)%1)-.5);return d+.06*np.exp(-((.5-g)/.03)**2)+ns([p[0]*2.4,p[1]*.3,p[2]],1.8)*.03
M.a(wall,lambda q,n:lin(0x5e4636)*(.75+.45*np.abs(np.sin(np.floor(q[0]*.8)*5.3)))[:,None],.11,B=((-1,-.4,-1),(31,9,.6)),rough=.85,mat=6,jit=.14)
for y,h in((.75,.5),(6.6,.26),(8.4,.3)): M.a(lambda p,y=y,h=h:box(p,(15,y,.12),(15.4,h,.16),.05),0x33241c,.09,B=((-1,-.4,-1),(31,9.2,1)),mat=6)
for x in(0.1,7.4,15.,22.4,29.9): M.a(lambda p,x=x:box(p,(x,4.2,.14),(.3,4.3,.24),.05),0x33241c,.08,B=((-1,-.4,-1),(31,9.2,1)),mat=6)
G.save('s_wall',M,16000,ground=None,aok=.8)
M=Mo()
def side(p): d=box(p,(0,4.2,12.5),(.3,4.4,12.8),.03);g=np.abs(((p[2]*.8)%1)-.5);return d+.06*np.exp(-((.5-g)/.03)**2)+ns([p[0],p[1]*.3,p[2]*2.4],1.8)*.03
M.a(side,lambda q,n:lin(0x5e4636)*(.75+.45*np.abs(np.sin(np.floor(q[2]*.8)*5.3)))[:,None],.12,B=((-1,-.4,-1),(1,9,26)),rough=.85,mat=6,jit=.14)
for z in(8.4,17.): M.a(lambda p,z=z:box(p,(0,4.2,z),(.42,4.3,.3),.05),0x33241c,.09,B=((-1,-.4,-1),(1,9.2,26)),mat=6)
G.save('s_side',M,9000,ground=None,aok=.8)
# だるまストーブ
B=((-2.4,-.2,-2),(2.4,10,2));IR=0x2a282e;M=Mo()
M.a(lambda p:sm(ell(p,(0,1.55,0),(1.12,1.2,1.05)),cyl(p,(0,2.6,0),.72,.3,1,.08),.2)+.02*np.cos(p[1]*9),IR,.045,B=B,rough=.4,mat=2,jit=.05);M.a(lambda p:cyl(p,(0,2.95,0),1.25,.08,1,.05),IR,.045,B=B,rough=.4,mat=2);M.a(lambda p:cyl(p,(0,.42,0),1.0,.08,1,.04),IR,.045,B=B,rough=.5)
for i in range(4): a=.785+i*1.571;M.a(lambda p,a=a:cap(p,(np.cos(a)*.7,.5,np.sin(a)*.7),(np.cos(a)*.95,.05,np.sin(a)*.95),.13,.1),IR,.04,B=B,rough=.5)
M.a(lambda p:I(box(p,(0,1.5,1.02),(.52,.46,.12),.06),-box(p,(0,1.5,1.1),(.38,.32,.3),.05)),0x3a363c,.032,B=B,rough=.35,mat=2);M.a(lambda p:box(p,(0,1.5,.98),(.4,.34,.05),.02),lambda q,n:lin(0xff7a1c)*(1-np.clip((q[1]-1.2)*1.6,0,1)[:,None])+lin(0xffd060)*np.clip((q[1]-1.2)*1.6,0,1)[:,None],.032,B=B,em=1.,occ=False,jit=.1);M.a(lambda p:allu([cap(p,(x,1.16,1.08),(x,1.84,1.08),.025) for x in(-.2,0,.2)]),0x1a181c,.02,B=B)
M.a(lambda p:sm(cap(p,(-.55,3.0,-.35),(-.55,9.5,-.35),.3),9.+0*p[0],.01)-.05*np.exp(-((((p[1]+.3)%2.2)-1.1)/.06)**2),0x322f35,.05,B=B,rough=.5,mat=2)
K=(.35,3.45,.1);M.a(lambda p:sm(ell(p,K,(.5,.4,.5)),cap(p,(K[0]+.4,K[1],K[2]),(K[0]+.85,K[1]+.35,K[2]),.1,.055),.08),0xb6bac2,.03,B=B,rough=.18,mat=2,jit=.02);M.a(lambda p:U(L(L(p[0]-K[0],p[1]-K[1]-.38)-.36,p[2]-K[2])-.035,L(p[0]-K[0],p[1]-K[1]-.42,p[2]-K[2])-.08),0x2a2424,.024,B=B);G.save('stove',M,13000)
# いろり: 鍋の中には、輪のある星
B=((-3.4,-.3,-3.4),(3.4,9.5,3.4));M=Mo()
M.a(lambda p:I(box(p,(0,.1,0),(2.95,.3,2.95),.05),-box(p,(0,.4,0),(2.45,.5,2.45),.05)),0x6a3e26,.055,B=B,rough=.5,mat=6,jit=.12);M.a(lambda p:box(p,(0,-.06,0),(2.5,.12,2.5),.03)+ns(p,1.5)*.07+ns(p,5)*.02,0xa29c94,.07,B=B,rough=.95)
for i in range(3): a=.5+i*2.09;M.a(lambda p,a=a:cap(p,(np.cos(a)*.25,.38,np.sin(a)*.25),(np.cos(a)*1.45,.16,np.sin(a)*1.45),.13)+ns(p,4)*.02,lambda q,n:np.where((L(q[0],q[2])<.62)[:,None],lin(0xff5a1c),lin(0x6a4528)),.035,B=B,mat=6)
M.a(lambda p:ell(p,(0,.22,0),(.6,.2,.6))+ns(p,4)*.08,0xff5a16,.04,B=B,em=.9,occ=False,jit=.25)
M.a(lambda p:I(ell(p,(0,1.5,0),(1.2,.86,1.2)),I(p[1]-1.72,-ell(p,(0,1.56,0),(1.06,.74,1.06)))),0x232226,.04,B=B,rough=.45,mat=2);M.a(lambda p:cyl(p,(0,1.5,0),1.03,.06,1,.03)+.02*np.sin(L(p[0],p[2])*14),0x7a4018,.04,B=B,rough=.25,mat=1)
M.a(lambda p:ell(p,(.02,1.66,0),(.34,.3,.34)),lambda q,n:lin(0xf6c86a)*(.85+.2*np.sin(q[1]*30))[:,None],.024,B=B,rough=.5,mat=1);M.a(lambda p:(lambda q:I(np.abs(L(q[0],q[2])-.6)-.12,np.abs(q[1])-.025))(rot(p,(.02,1.68,0),2,.42)),0xfbe6b0,.022,B=B,rough=.5)
M.a(lambda p:L(L(p[0],p[1]-1.7)-1.18,p[2])-.035+np.clip(1.7-p[1],0,1),0x2a282c,.028,B=B);M.a(lambda p:U(cap(p,(0,2.85,0),(0,5.4,0),.04),L(L(p[0]-.1,p[1]-2.98)-.13,p[2])-.035),0x2a282c,.028,B=B)
M.a(lambda p:cap(p,(0,5.3,0),(0,9.3,0),.24)-.04*np.exp(-((((p[1])%1.3)-.65)/.05)**2),0xb08a3e,.045,B=B,rough=.4,mat=6,jit=.05);M.a(lambda p:sm(ell(p,(-.05,4.7,.0),(.85,.27,.16)),ext(poly(p[0],p[1],[(.65,4.7),(1.2,5.05),(1.05,4.7),(1.2,4.4)]),np.abs(p[2])-.03,.02),.08)+.012*np.sin(p[0]*24)*np.cos(p[1]*24),0x7a4a28,.03,B=B,rough=.5,mat=6);G.save('irori',M,16000)
B=((-1,-.2,-1),(1,9,1));M=Mo();M.a(lambda p:cyl(p,(0,4.3,0),.5,4.3,1,.05)+.035*np.sin(np.arctan2(p[2],p[0])*11+ns(p,.6)*3)+ns([p[0]*2,p[1]*.4,p[2]*2],1.4)*.05,0x3e2a24,.06,B=B,mat=6,jit=.14);G.save('post',M,5000)
def po(q,n):
    c=np.tile(lin(0xe6d9b4),(len(q[0]),1));x,y=q[0],q[1];c[(L(x/1.4,(y-1.42))<.3)]=lin(0x4a5a86);c[(np.abs(x)<.1)&(np.abs(y-1.8)<.1)]=lin(0x4a5a86);c[(np.abs(np.abs(x)-.0)<.55)&(np.abs(((y*5)%1)-.5)<.2)&((y>2.25)|(y<.85)&(y>.35))&(ns([np.floor(x*9),np.floor(y*5),0*x],1.3)>-.35)]=lin(0x5a4a3a);return c
M=Mo();M.a(lambda p:box([p[0],p[1],p[2]-.03*np.sin(p[1]*2+p[0])],(0,1.42,.05),(.86,1.28,.03),.02),po,.03,B=((-1.4,-.2,-.5),(1.4,3,.5)),rough=.95,jit=.05);G.save('poster',M,4500,ground=None)
B=((-2.2,-.2,-1.4),(2.2,3.6,1.4));M=Mo();RW=0x5a2c28;M.a(lambda p:box(p,(0,1.5,0),(1.55,1.2,.8),.05),RW,.05,B=B,rough=.35,mat=6,jit=.12);M.a(lambda p:box(p,(0,2.76,.02),(1.72,.1,.95),.05),0x6e3630,.045,B=B,rough=.3,mat=6)
for s in(-1,1): M.a(lambda p,s=s:box(p,(s*1.35,.18,.1),(.2,.2,.68),.05),RW,.045,B=B,mat=6)
for x,y,w in((-.75,2.28,.66),(.75,2.28,.66),(0,1.5,1.42),(0,.78,1.42)):
    M.a(lambda p,x=x,y=y,w=w:box(p,(x,y,.82),(w,.29,.06),.04),0x74392f,.035,B=B,rough=.3,mat=6)
    for hx in((x,) if w<1 else(-.75,.75)): M.a(lambda p,hx=hx,y=y:U(L(L(p[0]-hx,p[1]-y)-.12,p[2]-.92)-.028+np.clip(p[1]-y-.02,0,1),cyl(p,(hx,y+.03,.88),.17,.012,2,.008)),0x24201f,.02,B=B,rough=.3,mat=2)
G.save('tansu',M,9000)
B=((-1.2,-.2,-.6),(1.4,2.2,.6));M=Mo();M.a(lambda p:box(p,(0,.42,0),(.8,.42,.26),.07),0x4a4458,.03,B=B,rough=.35,mat=2,jit=.03);M.a(lambda p:box(p,(0,.58,.26),(.58,.1,.02),.01),0xff3a3a,.02,B=B,em=.75,occ=False);M.a(lambda p:allu([cyl(p,(x,.24,.26),.07,.04,2,.01) for x in(-.55,.55)]+[cyl(p,(x*.13,.22,.26),.035,.03,2,.01) for x in(-1,0,1)]),0xd9b04a,.016,B=B,rough=.3,mat=2);M.a(lambda p:cap(p,(.1,.84,-.1),(.95,1.55,-.1),.022),0xb0b0b8,.018,B=B,rough=.2,mat=2);G.save('radio',M,3000)
for n,c in(('zabuton',0x2f4aa2),('zabuton_r',0xc92a24)):
    M=Mo();s=1. if n=='zabuton' else .82;M.a(lambda p,s=s:(ell([p[0],p[1],p[2]],(0,.2,0),(1.5*s,.3,1.5*s))*.0+box([p[0]*(1+.06*p[2]**2),p[1]-.0,p[2]*(1+.06*p[0]**2)],(0,.19,0),(1.0*s,.17,1.0*s),.16)+.07*np.exp(-((p[0]**2+p[2]**2)/.02)))*.8+ns(p,1.4)*.02,c,.035,B=((-1.6,-.2,-1.6),(1.6,.8,1.6)),rough=.95,jit=.05)
    M.a(lambda p,s=s:allu([cap(p,(a*.98*s,.17,b*.98*s),(a*1.2*s,.1,b*1.2*s),.05) for a in(-1,1) for b in(-1,1)]),0xe6c06a,.026,B=((-1.6,-.2,-1.6),(1.6,.8,1.6)),rough=.9);G.save(n,M,3500)
# 卓: 湯気の立つほうとうが二つ
B=((-2.8,-.2,-2),(2.8,3,2));M=Mo();M.a(lambda p:cyl([p[0]/1.35,p[1],p[2]],(0,1.25,0),1.5,.1,1,.05)+.014*np.exp(-((((p[2]*1.1)%1)-.5)/.04)**2),0x8a4f2a,.045,B=B,rough=.35,mat=6,jit=.14)
for a in(-1,1):
    for b in(-1,1): M.a(lambda p,a=a,b=b:cap(p,(a*1.2,1.2,b*.85),(a*1.4,.08,b*.98),.16,.11),0x6a3a20,.04,B=B,mat=6)
for s,g in((-1,0),(1,1)):
    c=(s*.88,1.34,.0);M.a(lambda p,c=c:I(ell(p,(c[0],c[1]+.42,c[2]),(.72,.5,.72)),I(p[1]-c[1]-.5,-ell(p,(c[0],c[1]+.46,c[2]),(.62,.4,.62)))),0x1e1c20,.032,B=B,rough=.2,mat=2);M.a(lambda p,c=c:cyl(p,(c[0],c[1]+.36,c[2]),.6,.04,1,.02),0xe0912e,.03,B=B,rough=.12,mat=1,jit=.08)
    r=np.random.RandomState(3+g);pts=[(r.uniform(-.38,.38),r.uniform(-.38,.38),r.uniform(0,3.1)) for _ in range(7)]
    M.a(lambda p,c=c,pts=pts:allu([(lambda q:box([q[0],q[1]-.05*np.sin(q[0]*7),q[2]],(0,0,0),(.3,.03,.07),.025))(rot(p,(c[0]+x,c[1]+.42,c[2]+z),1,t)) for x,z,t in pts]),0xf7e2ae,.022,B=B,rough=.5,mat=1)
    for i in range(3): M.a(lambda p,c=c,i=i:ell(p,(c[0]+np.cos(i*2.1+g)*.25,c[1]+.46,c[2]+np.sin(i*2.1+g)*.25),(.14,.07,.12)),(0xf08a24,0x4c8a3a,0xf08a24)[(i+g)%3],.02,B=B,rough=.4)
    M.a(lambda p,s=s:allu([cap(p,(s*.88+k*.07-.4,1.4,.95),(s*.88+k*.07+.45,1.4,1.02),.026) for k in(0,1)]),0xa8432c,.018,B=B)
G.save('table',M,13000)
M=Mo();NV=0x27406e
for i in range(5): M.a(lambda p,i=i:box([p[0],p[1],p[2]-.06*np.sin(p[0]*5+p[1]*2)],(-2.4+i*1.2,-.75,0),(.57,.75,.035),.03),NV,.045,B=((-3.4,-1.8,-.4),(3.4,.4,.4)),rough=.95)
M.a(lambda p:cap(p,(-3.2,.05,0),(3.2,.05,0),.08),0x8a6a40,.035,B=((-3.4,-1.8,-.4),(3.4,.4,.4)),mat=6);G.save('noren',M,3500,ground=None);G.write()
