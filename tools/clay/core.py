from lib import *
G=Group('core')
def ki(col,nose=0xf0863a):
    M=Mo();M.a(lambda p:sm(ell(p,(0,.64,0),(1.0,.66,.98)),I(ell(p,(0,.42,0),(.93,.44,.91)),.02-p[1]),.12)+ns(p,1.3)*.006,col,.034,rough=.62,jit=.02,mat=1)
    M.a(lambda p:I(L(p[0]/1.62,p[1]-.62)-.085,np.abs(p[2]-1.0)-.13)*.8-.035,nose,.018,rough=.5,jit=.02,mat=1)
    for s in(-1,1): M.a(lambda p,s=s:ell(p,(s*.5,.65,.842),(.07,.075,.05)),0x050404,.011,rough=.08,jit=0,occ=False,mat=7)
    return M
G.save('ki',ki(0xf7e6b4),5000,ground=0.,aok=.9);G.save('pi',ki(0xf4a6bf),4000,ground=0.,aok=.9)
def hat():
    M=Mo();M.a(lambda p:ell(p,(0,1.42,0),(.5,.17,.5)),0xf2efe6,.03,rough=.9);M.a(lambda p:I(cyl(p,(0,1.28,0),.42,.07),.0-.36+0*p[0]+.0),0x1c2440,.03,rough=.7)
    for s in(-1,1): M.a(lambda p,s=s:cap(p,(s*.05,1.28,-.4),(s*.2,1.12,-.95),.035),0x1c2440,.025,rough=.8)
    M.a(lambda p:cyl(p,(0,1.3,.42),.07,.03,2),0xd8a83a,.018,rough=.3,mat=2);return M
G.save('hat',hat(),2500,ground=None)
def bogicar():
    M=Mo();pr=[(-2.3,.45),(-2.2,1.1),(-1.7,1.6),(-1.2,1.72),(.6,1.5),(2.5,2.05),(1.6,.5)];B=((-3,-.1,-1.5),(3,2.5,1.5))
    M.a(lambda p:I(ext(poly(p[0],p[1],pr),np.abs(p[2])-.78+.12*np.clip(p[0]-.5,0,2),.1),-ell(p,(-.3,1.85,0),(.98,.62,.62)))+np.where((np.abs(p[0]+.2)<.9),.02*np.exp(-((((p[1]*5)%1)-.5)/.16)**2),0),0x7a4526,.04,B=B,rough=.55,jit=.16,mat=6)
    for x in(-1.7,1.05):
        for s in(-1,1): M.a(lambda p,x=x,s=s:cyl(p,(x,.45,s*.82),.45,.1,2,.05),0xf2eee2,.035,B=B,rough=.6);M.a(lambda p,x=x,s=s:cyl(p,(x,.45,s*.93),.17,.05,2,.02),0x8d8d92,.025,B=B,rough=.3,mat=2)
    for s in(-1,1): M.a(lambda p,s=s:cyl(p,(1.45,1.32,s*.62),.13,.06,2,.02),0x18110c,.025,B=B,rough=.4)
    return M
G.save('bogicar',bogicar(),9000)
def mark():
    M=Mo();M.a(lambda p:I(L(p[0],p[2])-(p[1]*.72+.0),np.abs(p[1]-.36)-.3)*.8-.06,0xfff8ea,.03,B=((-1,-.4,-1),(1,1.2,1)),rough=.5,em=.35,jit=.01);return M
G.save('mark',mark(),900,ground=None,aok=.5)
# ---- おみやげ(力) ----
B=((-1.4,-.1,-1.4),(1.4,2.2,1.4));it=lambda n,M,t=2600:G.save(n,M,t,ground=None,aok=.8)
M=Mo();M.a(lambda p:(lambda q:np.abs(q[0])*.80+np.abs(q[1])*.42+np.abs(q[2])*.95-.34)(rot(p,(0,.8,0),2,.62))*.75-.02,0x9adcf2,.03,B=B,rough=.06,jit=.05,mat=8);it('ic_kori',M,900)
M=Mo();W=0xc79a68
M.a(lambda p:sm(sm(ell(p,(-.05,.55,0),(.52,.42,.38)),ell(p,(-.45,1.02,0),(.27,.27,.25)),.18),cap(p,(-.68,1.0,0),(-.86,.95,0),.07,.02),.04)+.01*np.sin(p[0]*22+p[1]*9),W,.03,B=B,mat=6,jit=.1)
for i in range(6): M.a(lambda p,i=i:(lambda a:U(cap(p,(.28,.62,0),(.28+np.cos(a)*.62,.62+np.sin(a)*.62,(i%2-.5)*.08),.07,.12),ell(p,(.28+np.cos(a)*.74,.62+np.sin(a)*.74,(i%2-.5)*.08),(.15,.15,.08))))(-.25+i*.38),W,.028,B=B,mat=6,jit=.12)
for s in(-1,1): M.a(lambda p,s=s:cap(p,(-.05,.2,s*.14),(-.1,.03,s*.14),.05),W,.025,B=B,mat=6);M.a(lambda p,s=s:ell(p,(-.56,1.08,s*.2),(.045,.045,.04)),0x201510,.016,B=B,rough=.3,mat=7)
it('ic_poppo',M,5000)
M=Mo();M.a(lambda p:np.maximum(ell(p,(0,.16,0),(1.02,.1,.95)),-(.16-L(p[0]-.0,p[2]-1.0)))+.02*np.cos(np.arctan2(p[2],p[0])*12)*np.clip(L(p[0],p[2]),0,1),0x4c9a4a,.035,B=B,rough=.5)
for r,n,t,y,s in((.42,8,.95,.42,.9),(.27,7,1.2,.55,.95),(.12,5,1.42,.62,.85)):
    for i in range(n):
        a=i*6.283/n+r*5;M.a(lambda p,a=a,r=r,t=t,y=y,s=s:(lambda q:ell(rot(q,(0,0,0),2,-(1.57-t)),(0,.0,0),(.075,.34*s,.16)))(rot(p,(np.cos(a)*r*1.15,y,-np.sin(a)*r*1.15),1,a)),lambda q,n_:lin(0xf6b3c8)*(1-np.clip(q[1]-.35,0,.7)[:,None])+lin(0xee6f9c)*np.clip(q[1]-.35,0,.7)[:,None]*1.2,.03,B=B,rough=.55,jit=.03,mat=1)
it('ic_hasu',M,6000)
def mg(q,n): k=np.clip((q[1]-.55)*1.5+q[0]*.7+.2*ns(q,1.5),0,1)[:,None];g=np.clip(-(q[0])*1.3-.1-(q[1]-.6),0,1)[:,None];c=lin(0xf2a01e)*(1-k)+lin(0xe0301e)*k;return c*(1-g*.7)+lin(0x7f9a2c)*g*.7
M=Mo();M.a(lambda p:sm(ell(p,(.08,.75,0),(.6,.62,.5)),ell(p,(-.28,.48,0),(.52,.42,.42)),.2),mg,.035,B=B,rough=.35,jit=.03,mat=1);M.a(lambda p:cap(p,(.25,1.3,0),(.36,1.55,0),.05),0x5a3a20,.025,B=B,mat=6);M.a(lambda p:ell(rot(p,(.68,1.32,.02),2,-.7),(0,0,0),(.42,.17,.04)),0x3f8a35,.028,B=B,rough=.5);it('ic_mango',M,3500)
def paper(w,h,colf,th=.03,wav=.05,tilt=0.):
    M=Mo();M.a(lambda p:box([p[0],p[1],p[2]-wav*np.sin(p[0]*2.4+p[1]*1.3)],(0,h+.05,0),(w,h,th),.02)*.9,colf,.024,B=B,rough=.95,jit=.02);return M
def nou(q,n):
    c=np.tile(lin(0xe9e0c8),(len(q[0]),1));x,y=q[0],q[1];l=(np.abs(((y*6.5)%1)-.5)<.13)&(np.abs(x)<.48)&(y>.62)&(y<1.45)&(ns([x,np.floor(y*6.5),0*x],3)>-.45);c[l]=lin(0x7d7668);r=L(x-.35,y-.36);c[(np.abs(r-.17)<.035)|(r<.07)]=lin(0xc8342a);return c
it('ic_nouhin',paper(.62,.8,nou),5000)
M=Mo();M.a(lambda p:(lambda q:U(box(q,(0,0,0),(.62,.62,.045),.03)-.0,U(cap(q,(-.68,.62,.05),(.68,.62,.05),.13),cap(q,(-.68,-.62,.05),(.68,-.62,.05),.13))))(rot(p,(0,.8,0),2,.12)),0xe8dcb0,.032,B=B,rough=.95,jit=.06,disp=.015);M.a(lambda p:(lambda q:U(box(q,(0,0,.03),(.66,.045,.06),.03),U(L(L(q[0]-.12,q[1]-.08)-.1,q[2]-.1)-.03,L(L(q[0]+.12,q[1]-.08)-.1,q[2]-.1)-.03)))(rot(p,(0,.8,0),2,.12)),0xb07a3c,.02,B=B);it('ic_kaizu',M,4500)
M=Mo();M.a(lambda p:(lambda q:I(U(ell(q,(0,0,0),(.92,.62,.12)),9.),-ell(q,(0,0,.13),(.74,.46,.07))))(rot(p,(0,.8,0),2,-.5)),0xb9c2ca,.03,B=B,rough=.25,mat=2,jit=.03);M.a(lambda p:sm(ell(p,(0,.72,.08),(.2,.22,.07)),cap(p,(-.02,.85,.08),(.06,1.12,.08),.12,.02),.08),lambda q,n:lin(0xf2b32a)*(1-np.clip((q[1]-.6)*2.4,0,1)[:,None])+lin(0xe0361c)*np.clip((q[1]-.6)*2.4,0,1)[:,None],.02,B=B,rough=.4,em=.2);it('ic_fuda',M,3000)
M=Mo();M.a(lambda p:sm(ell(p,(-.15,1.1,0),(.48,.44,.44)),ell(p,(-.32,.86,.08),(.26,.24,.24)),.18)+.012*np.sin(p[1]*13+p[0]*6),0xe9981c,.032,B=B,rough=.1,mat=8,jit=.04)
for s in(-1,1): M.a(lambda p,s=s:cap(p,(-.0+s*.08,1.0,s*.05),(.62+s*.1,.12,s*.08),.055),0xc58d55,.026,B=B,mat=6)
it('ic_ame',M,2500)
def pz(q,n):
    c=np.tile(lin(0xc73a1f),(len(q[0]),1));c[(ns(q,2.2)>.12)]=lin(0xf3cf74);c[n[:,1]<.3]=lin(0xc98540);c[(q[1]>1.22)]=lin(0xb8702c);g=(ns(q,6.,3)>.72)&(q[1]<1.2);c[g]=lin(0x3f7a30);return c
M=Mo()
def pzs(p):
    y=p[1]-.8;d=I(I(np.abs(p[0])-(y+.72)*.56,y-.5),np.abs(p[2])-.055)*.85;return sm(d,cap(p,(-.66,1.3,0),(.66,1.3,0),.12),.04)-.01+ns(p,3)*.02
M.a(pzs,lambda q,n:np.where((np.abs(n[:,2:3])>.5)&(q[1]<1.2)[:,None],np.where((ns(q,2.6)>.1)[:,None],lin(0xf5d27c),lin(0xc7361c)),lin(0xc07a34)),.026,B=B,rough=.5,jit=.08)
for x,y in((-.18,1.0),(.2,.95),(.0,.6)): M.a(lambda p,x=x,y=y:cyl(p,(x,y,.07),.12,.03,2,.02),0xa8281a,.02,B=B,rough=.4)
it('ic_slice',M,3000);M=Mo();M.a(lambda p:cyl(p,(0,.8,0),.86,.05,2,.03)+ns(p,2.5)*.02,lambda q,n:np.where((ns(q,1.8)>.12)[:,None],lin(0xf5d27c),lin(0xc7361c)),.03,B=B,rough=.5,jit=.08);M.a(lambda p:L(L(p[0],p[1]-.8)-.9,p[2])-.12+ns(p,3)*.03,0xc07a34,.032,B=B,jit=.14);it('ic_pizza',M,4000)
M=Mo()
def rib(p):
    d=9.;P=[(-.62,1.42),(.1,1.46),(.42,1.2),(.1,.92),(-.35,.72),(-.42,.42),(-.05,.22),(.6,.2)]
    for a,b in zip(P,P[1:]): d=sm(np.asarray(d,F)+0*p[0]+0*p[1]+0*p[2],cap([p[0],p[1],p[2]*.0],(a[0],a[1],0),(b[0],b[1],0),.05),.05)
    return I(d,np.abs(p[2])-.17)*.9
M.a(rib,lambda q,n:np.where(((q[0]<-.3)&(q[1]>1.2)|(q[0]>.25)&(q[1]<.4))[:,None],lin(0xf2ece0),lin(0x8a2440)),.026,B=B,rough=.85,jit=.04);it('ic_ribbon',M,2600)
def bd(q,n): c=np.tile(lin(0xfbf6e8),(len(q[0]),1));c[(np.abs(q[0])>.72)|(np.abs(q[1]-.8)>.5)|(q[2]<0)]=lin(0x8a5a38);return c
M=Mo();M.a(lambda p:I(box(p,(0,.8,0),(.84,.62,.07),.03),-box(p,(0,.8,.08),(.73,.51,.04),.01)),bd,.028,B=B,rough=.8,jit=.03);it('ic_kaitou',M,2600)
def eh(q,n):
    x,y=q[0]/.68,(q[1]-.8)/.42;c=lin(0x9a8fc4)*(np.clip(y,0,1)[:,None])+lin(0xf6a98c)*(1-np.clip(y,0,1)[:,None]);w=y<-.1;c[w]=(lin(0xc98a94)*(1-np.clip(-y,0,1)[:,None])+lin(0x6a6a9c)*np.clip(-y,0,1)[:,None])[w];m=(np.abs(y+.02)<np.maximum(0,.42-np.abs(x-.55)*.9));c[m]=lin(0xc0533a);s=(np.abs(y+.05)<.08+.3*np.exp(-((x+.15)/.05)**2)+.16*np.exp(-((x+.35)/.1)**2))&(np.abs(x+.2)<.65);c[s]=lin(0x2a2432);e=(np.abs(x)>1)|(np.abs(y)>1)|(q[2]<0);c[e]=lin(0xfbf5e6);return c
it('ic_ehagaki',paper(.78,.54,eh,.03,.03),6000);G.write()
