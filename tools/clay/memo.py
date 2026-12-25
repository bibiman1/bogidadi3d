from parts import *
# 紙のもの。うすくのばした粘土に、字をおしこむ
G=Group('memo');SB='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc';SK='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc';NV=0x2c3a78;BK=0x2a2420;RD=0xc23424
def slab_(M,w,h,c,B,hh=.05,stain=0xc9a878,tear=.05,ax=0.):
    M.a(lambda p:ext(np.maximum(np.abs(p[0])-w,np.abs(p[1])-h)+tear*ns([p[0]*1.,p[1]*1.,0*p[2]],1.6),np.abs(p[2]-.05*np.sin(p[0]*.7+1)*np.cos(p[1]*.6))-.06,.04),lambda q,n:lin(c)*(1-.0*q[0])[:,None]*(1-np.clip(ns(q,.7)-.2,0,1)*.0)[:,None]*1.0*(1-.18*np.clip(ns(q,.9),0,1))[:,None]+0*lin(stain),hh,B=B,rough=.92,mat=0,jit=.03)
def ink(M,items,c=BK,h=.016,z=.09,font=SB,vert=False):
    F_=[]
    for t,s,x,y in items:
        g=text2d(t,s,font);w=len(t)*s*.62+.2;F_.append((g,x,y,w,s))
    X0=min(x-w for g,x,y,w,s in F_)-.1;X1=max(x+w for g,x,y,w,s in F_)+.1;Y0=min(y-s for g,x,y,w,s in F_)-.05;Y1=max(y+s for g,x,y,w,s in F_)+.05
    zz=lambda p:.05*np.sin(p[0]*.7+1)*np.cos(p[1]*.6)
    M.a(lambda p:ext(allu([g(p[0]-x,p[1]-y)-.004 for g,x,y,w,s in F_]),np.abs(p[2]-z-zz(p))-.035,.01),c,h,B=((X0,Y0,z-.12),(X1,Y1,z+.14)),rough=.5,jit=0)
def left(items):  # 左ぞろえ: (字, 大きさ, 左, y)
    from PIL import ImageFont
    o=[]
    for t,s,x,y,*f in items:
        ft=ImageFont.truetype(SB,96);b=ft.getbbox(t);k=s/(b[3]-b[1]);o.append((t,s,x+(b[2]-b[0])*k/2,y))
    return o
def line(M,L_,c,B,w=.022): M.a(lambda p:allu([box(p,((x0+x1)/2,(y0+y1)/2,.10+.0),((abs(x1-x0))/2+w,(abs(y1-y0))/2+w,.05),.01) for x0,y0,x1,y1 in L_]),c,.03,B=B,jit=0,rough=.6)
def pins(M,P,B,c=RD): M.a(lambda p:allu([ell(p,(x,y,.2),(.16,.16,.14)) for x,y in P]),c,.03,B=B,rough=.15,mat=2)
def fan(M,x,y,s,B,c=NV):
    f=lambda p:(p[0]-x)/s;g=lambda p:(p[1]-y)/s
    def d(p):
        a=np.arctan2(f(p),g(p)+.0);r=L(f(p),g(p));k=np.round(a/.30)*.30;return I(I(np.abs(r-.68)-.34,np.abs(a)-1.35),.0+(np.abs((a-k)*r)-.085))*s
    M.a(lambda p:ext(d(p),np.abs(p[2]-.10)-.05,.01),c,.024,B=((x-s*1.1,y-.2*s,-.0),(x+s*1.1,y+s*1.1,.3)),jit=0,rough=.5);M.a(lambda p:ext(L(p[0]-x,p[1]-y+.02)-.14*s,np.abs(p[2]-.11)-.05,.01),c,.024,B=((x-s*.3,y-.3*s,-.0),(x+s*.3,y+s*.3,.3)))
B=((-6,-6,-.4),(6,6,.6))
def festa(M,x=0,y=0,pin=True):
    T=[('第七回',.34,x,y+4.35),('国立アンバリッド・ホテル',.36,x,y+3.75),('文化祭',1.35,x,y+2.55)];ink(M,T,NV,h=.02);fan(M,x,y+.15,1.35,B)
    ink(M,[('秋晴れの一日、どなたさまも',.36,x,y-.75),('お越しください',.36,x,y-1.35),('模擬店・作品展・演芸会',.38,x,y-2.1),('十月十日（日）午前十時より',.36,x,y-2.8),('主催　ホテル入居者自治会',.30,x,y-3.5)],NV)
M=Mo();slab_(M,3.9,5.0,0xeee6cf,B);festa(M);pins(M,[(-3.5,4.6),(3.5,4.6),(-3.5,-4.6),(3.5,-4.6)],B);G.save('pap_fes',M,46000,ground=None)
M=Mo();slab_(M,2.0,2.7,0xf0e9d6,B);ink(M,[('今週の献立',.42,0,2.1)],BK);ink(M,[('月　すいとん',.36,0,1.25),('火　さんま',.36,-.1,.6),('水　けんちん汁',.36,.05,-.05),('木　ほうとう',.36,0,-.7),('金　カレー',.36,-.1,-1.35)],0x3a3a42);pins(M,[(0,2.62)],B);G.save('pap_kon',M,20000,ground=None)
M=Mo();slab_(M,1.9,1.9,0xf0e9d6,B);ink(M,[('消灯',.62,0,1.25)],RD);ink(M,[('午後九時',.40,0,.3),('面会',.36,0,-.4),('午後二時〜四時',.30,0,-1.05)],BK);pins(M,[(0,1.8)],B);G.save('pap_sho',M,12000,ground=None)
M=Mo();slab_(M,1.6,1.3,0xf0e9d6,B);ink(M,[('尋ね人',.46,0,.75),('古タイヤ',.36,0,0),('見つけたら',.32,0,-.6)],BK);pins(M,[(0,1.2)],B);G.save('pap_tz',M,9000,ground=None)
# スタンプの札
M=Mo();slab_(M,6.0,3.5,0xefe7d0,((-7,-4,-.4),(7,4,.6)));BB=((-7,-4,-.4),(7,4,.6));line(M,[(-5.6,3.1,5.6,3.1),(-5.6,-3.1,5.6,-3.1),(-5.6,-3.1,-5.6,3.1),(5.6,-3.1,5.6,3.1)],NV,BB,.03);ink(M,left([('国立アンバリッド・ホテル',.42,-5.2,2.45),('スタンプラリー',.78,-5.2,1.45),('第七回　文化祭',.42,1.7,2.45),('三つそろったら',.27,2.4,1.72),('受付で景品と交換',.27,2.4,1.28)]),NV,h=.02);ink(M,[('屋台',.36,-3.7,-2.6),('展示',.36,0,-2.6),('舞台',.36,3.7,-2.6)],NV)
M.a(lambda p:allu([I(np.abs(L(p[0]-x,p[1]+.75)-1.32)-.03,np.abs(rp(np.arctan2(p[1]+.75,p[0]-x),.262))-.07)+0*p[2] for x in(-3.7,0,3.7)])*1.+np.maximum(0,np.abs(p[2]-.09)-.05),0x8a90a8,.026,B=BB,jit=0);G.save('card',M,44000,ground=None)
for n,t in(('st_ya','屋台'),('st_te','展示'),('st_bu','舞台')):
    M=Mo();BS=((-1.7,-1.7,-.2),(1.7,1.7,.5));M.a(lambda p:ext(np.minimum(np.abs(L(p[0],p[1])-1.36)-.10,np.abs(L(p[0],p[1])-1.10)-.035)+.03*ns([p[0]*2,p[1]*2,0*p[2]],2),np.abs(p[2]-.10)-.05,.01),RD,.022,B=BS,jit=.12);ink(M,[(t,.72,0,.12)],RD,h=.018);ink(M,[('済',.30,0,-.62)],RD);G.save(n,M,9000,ground=None)
# 鈴木商店の紙
def eye(M,x,y,s,c=BK): M.a(lambda p:ext(np.minimum(np.maximum(L((p[0]-x)/s,((p[1]-y)/s+.55))-1.0,L((p[0]-x)/s,((p[1]-y)/s-.55))-1.0)*s*.7+0.,9.)*1.,np.abs(p[2]-.1)-.05,.01),c,.024,B=((x-s,y-s,0),(x+s,y+s,.3)),jit=0);M.a(lambda p:allu([cap(p,(x+np.sin(a)*s*.95,y-.1*s-np.cos(a)*s*.42,.1),(x+np.sin(a)*s*1.12,y-.1*s-np.cos(a)*s*.78,.1),.035) for a in(-1.0,-.6,-.2,.2,.6,1.0)]),c,.024,B=((x-s*1.4,y-s*1.4,0),(x+s*1.4,y+s,.3)),jit=0)
def hanko(M,x,y,B): M.a(lambda p:ext(np.abs(L(p[0]-x,p[1]-y)-.72)-.05,np.abs(p[2]-.11)-.05,.01),RD,.024,B=((x-1,y-1,0),(x+1,y+1,.3)),jit=0);ink(M,[('鈴木',.42,x,y)],RD)
BD=((-5.4,-7,-.4),(5.4,7,.6))
M=Mo();slab_(M,4.6,5.9,0xeadbb4,BD,tear=.16);ink(M,left([('出荷伝票',.56,-3.9,5.1)]),BK,h=.018);ink(M,left([('No.○○○壱',.34,1.6,5.15)]),BK);eye(M,-3.1,4.0,.62);ink(M,left([('鈴木商店',.52,-2.1,4.0)]),BK,h=.018);ink(M,left([('宇宙船船殻用単結晶　製造・販売・卸',.29,-3.9,3.15),('東京・群馬・水星・北京',.29,-3.9,2.65)]),BK);R=[('品名','宇宙船船殻用単結晶'),('数量','壱本'),('寸法','船体一隻分'),('荷姿','はだか（荷札をつけること）'),('便','上り'),('届け先','')]
for i,(a,b) in enumerate(R): ink(M,left([(a,.36,-3.9,1.8-i*1.12)]+([(b,.34,-1.6,1.8-i*1.12)] if b else [])),BK)
line(M,[(-4.1,2.35,4.1,2.35)]+[(-4.1,1.28-i*1.12,4.1,1.28-i*1.12) for i in range(6)],0x6a5a4a,BD);hanko(M,3.4,-4.7,BD);G.save('denpyo',M,46000,ground=None)
M=Mo();M.a(lambda p:I(ext(np.maximum(np.maximum(np.abs(p[0])-3.6,np.abs(p[1])-5.2),(np.abs(p[0])+p[1]*.9-6.9)*.74),np.abs(p[2])-.08,.05),-(L(p[0],p[1]-4.4)-.34)),0xeee4c8,.05,B=BD,rough=.9,jit=.04);M.a(lambda p:L(L(p[0],p[1]-4.4)-.42,p[2])-.13,0xb06a34,.04,B=BD,rough=.3,mat=2);M.a(lambda p:sm(cap(p,(0,4.4,.2),(.4,6.8,.3),.09),cap(p,(0,4.4,-.2),(-.3,6.8,.1),.09),.05),0x9a7a4a,.04,B=BD);eye(M,0,3.15,.8);ink(M,[('荷　札',.95,0,1.85)],BK,h=.02);ink(M,left([('品名',.36,-3.1,.55),('宇宙船船殻用単結晶',.33,-1.7,.55),('発',.36,-3.1,-.45),('荒川区　鈴木商店',.36,-1.7,-.45),('着',.36,-3.1,-1.55)]),BK);line(M,[(-1.8,-1.85,3.0,-1.85)],0x4a3a30,BD);ink(M,[('取扱注意　天地無用',.42,0,-3.5)],RD);line(M,[(-2.9,-2.95,2.9,-2.95),(-2.9,-4.05,2.9,-4.05),(-2.9,-4.05,-2.9,-2.95),(2.9,-4.05,2.9,-2.95)],RD,BD,.035);G.save('nifuda',M,34000,ground=None)
M=Mo();slab_(M,4.7,5.6,0xece2c6,BD,tear=.1);ink(M,[('納　品　書',1.0,0,4.4)],BK,h=.02);line(M,[(-4.2,3.55,4.2,3.55),(-4.2,2.0,4.2,2.0),(-4.2,-.95,4.2,-.95)],0x4a3a30,BD);ink(M,left([('品名',.36,-4.0,2.75),('宇宙船船殻用単結晶　壱本',.34,-2.5,2.75),('右のとおり納品いたしました',.36,-4.0,1.2),('宛先',.36,-4.0,-.3),('鈴木商店',.50,-2.3,-3.4),('東京・群馬・水星・北京',.30,-4.0,-4.4)]),BK);M.a(lambda p:ext(I(np.abs(p[0]-.6)-2.9,np.abs(p[1]+.3)-.26)+.16*ns([p[0]*3,p[1]*2,0*p[2]],2),np.abs(p[2]-.09)-.03,.02),0x9a8a76,.034,B=BD,jit=.2);eye(M,-3.3,-3.4,.62);hanko(M,3.3,-3.8,BD);G.save('nouhin',M,38000,ground=None)
# うしろの板、れんが
M=Mo();BW=((-15,-15,-1),(15,15,.6));M.a(lambda p:box(p,(0,0,-.35),(14.6,14.6,.3),.05)+.07*np.exp(-((np.abs(rp(p[1],2.7))-1.35)/.07)**2)+.03*ns([p[0]*.3,p[1]*2.4,p[2]],1.4),lambda q,n:lin(0x6a4028)*(.7+.5*np.abs(np.sin(np.floor(q[1]/2.7+.5)*4.7)))[:,None],.14,B=BW,mat=6,jit=.12,rough=.92);G.save('itakabe',M,9000,ground=None)
M=Mo();o_=lambda p:np.where((np.floor(p[1]/1.0)%2)>.5,1.1,0.);M.a(lambda p:box([rp(p[0]+o_(p),2.2),rp(p[1]+.5,1.0),p[2]],(0,0,-.3),(1.0,.42,.3),.09)+np.maximum(0,L(0,0))+np.maximum(0,np.maximum(np.abs(p[0]),np.abs(p[1]))-14.5),lambda q,n:lin(0x9a5a44)*(.65+.5*np.abs(np.sin(np.floor((q[0]+np.where((np.floor(q[1])%2)>.5,1.1,0.))/2.2+.5)*5.1+np.floor(q[1])*3.3)))[:,None],.12,B=BW,jit=.14);M.a(lambda p:box(p,(0,0,-.45),(14.4,14.4,.25),.05),0xb8a898,.2,B=BW);G.save('renga',M,26000,ground=None);G.write()
