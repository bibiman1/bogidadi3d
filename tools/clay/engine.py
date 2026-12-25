from parts import *
# ---- 首振りエンジン。クランクの角度から、はずみ車・ピストン・シリンダーを動かす ----
G=Group('engine');BR=0xc8963a;IR=0x3a3a42;RD=0x8a2a22
B=((-5,-.1,-2.2),(5,4.4,2.2));M=Mo();M.a(lambda p:box(p,(0,.25,0),(4.4,.25,1.7),.06),0x6a4428,.07,B=B,mat=6);M.a(lambda p:box(p,(.2,.6,0),(3.9,.12,1.2),.04),IR,.055,B=B,rough=.4,mat=2)
for z in(-.75,.75): M.a(lambda p,z=z:U(cap(p,(-2.9,.7,z),(-2,3,z),.17,.15),cap(p,(-1.1,.7,z),(-2,3,z),.17,.15)),RD,.05,B=B,rough=.4);M.a(lambda p,z=z:cyl(p,(-2,3,z),.34,.2,2,.04),BR,.04,B=B,rough=.25,mat=2)
M.a(lambda p:box(p,(2.6,1.9,-.55),(.7,1.3,.16),.05),RD,.055,B=B,rough=.4);M.a(lambda p:cyl(p,(2.6,3,-.35),.3,.12,2,.03),BR,.04,B=B,rough=.25,mat=2);M.a(lambda p:U(cap(p,(2.9,2.5,-.8),(4.2,2.5,-.8),.14),cap(p,(4.2,2.5,-.8),(4.2,.6,-1.2),.14)),0xb0683a,.04,B=B,rough=.25,mat=2);G.save('engbase',M,9000)
B=((-2.6,-2.6,-.8),(2.6,2.6,1.7));M=Mo();M.a(lambda p:L(L(p[0],p[1])-2.05,p[2]*.9)-.26,IR,.06,B=B,rough=.4,mat=2);M.a(lambda p:allu([cap(p,(0,0,0),(1.95*np.cos(a),1.95*np.sin(a),0),.17,.12) for a in np.arange(5)*1.2566]),RD,.05,B=B,rough=.4);M.a(lambda p:U(cyl(p,(0,0,.4),.3,.9,2,.04),cyl(p,(0,0,1.0),.85,.09,2,.04)),BR,.04,B=B,rough=.25,mat=2);M.a(lambda p:cyl(p,(.62,0,1.25),.14,.26,2,.03),0xe8e4da,.03,B=B,rough=.2,mat=2);G.save('engwheel',M,8000)
# シリンダー: 首を振る軸が原点。-x へピストンが出る
B=((-1.9,-.9,-.9),(1.5,1.1,.9));M=Mo();M.a(lambda p:cyl(p,(-.2,0,0),.52,1.25,0,.06),BR,.045,B=B,rough=.22,mat=2);M.a(lambda p:allu([cyl(p,(x,0,0),.64,.1,0,.03) for x in(-1.4,1.0)]+[cyl(p,(0,0,-.5),.26,.25,2,.03)]),IR,.04,B=B,rough=.4,mat=2);M.a(lambda p:allu([ell(p,(-1.52,.45*np.sin(a),.45*np.cos(a)),(.07,.08,.08)) for a in np.arange(6)*1.047]),0xe8e4da,.024,B=B,rough=.2,mat=2);G.save('engcyl',M,5000)
B=((-.4,-.4,-.4),(3.3,.4,.4));M=Mo();M.a(lambda p:U(cap(p,(0,0,0),(3.0,0,0),.12),cyl(p,(0,0,0),.27,.17,2,.04)),0xe4e0d8,.03,B=B,rough=.2,mat=2);G.save('engrod',M,1800)
# 圧力計
B=((-1.2,-.1,-.5),(1.2,3.6,.6));M=Mo();M.a(lambda p:cyl(p,(0,2.5,0),.95,.22,2,.06),BR,.045,B=B,rough=.25,mat=2);M.a(lambda p:cyl(p,(0,2.5,.2),.8,.06,2,.02),lambda q,n:np.where(((q[0]>.2)&(q[1]<2.5))[:,None],lin(0xc83a2c),lin(0xf2ecd8)),.035,B=B);M.a(lambda p:cap(p,(0,0,0),(0,1.6,0),.13),0xb0683a,.036,B=B,rough=.25,mat=2);G.save('gauge',M,2600)
B=((-.2,-.3,-.2),(.2,.9,.2));M=Mo();M.a(lambda p:cap(p,(0,-.12,0),(0,.62,0),.06,.02),0x1c1614,.018,B=B);G.save('gneedle',M,400);G.write()
