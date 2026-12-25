import re
from lib import *
src=open('lake_src.py').read();a=src.index('SNOW=lin');b=src.index("save('car',car())");c=src.index('# ---- 松');exec(src[src.index('SNOW=lin'):src.index("save('ki'")]);exec(src[src.index('def car():'):b]);G=Group('lake');G.save('car',car(),44000)
save=lambda n,M,**k:G.save(n,M,dict(pine0=17000,pine1=14000,pinefar=1800,bare=9000,house=84000)[n],**k)
exec(src[c:src.index("with open('models.bin'")])
B=((-3,-.2,-1),(3,4,1));M=Mo();RED=0xc3271e
M.a(lambda p:box(p,(0,2.0,0),(2.1,.86,.07),.04),lambda q,n:np.where(((np.maximum(np.abs(q[0])/1+0,np.abs(q[1]-2.0)+1.24)>1.96)&(np.maximum(np.abs(q[0]),np.abs(q[1]-2.0)+1.24)<2.03)&(n[:,2]>.5))[:,None],lin(RED),lin(0xf4f1ea)),.032,B=B,rough=.6);t=text2d('冬期通行止',.62);M.a(lambda p:ext(t(p[0],p[1]-2.0),np.abs(p[2]-.07)-.035,.01),RED,.018,B=((-2.1,1.4,0),(2.1,2.7,.2)),rough=.5,jit=.02)
for s in(-1,1): M.a(lambda p,s=s:cap(p,(s*1.35,0,-.1),(s*1.35,2.7,-.1),.075),0x9aa3ad,.035,B=B,rough=.4,mat=2)
M.a(lambda p:ell(p,(0,2.92,0),(2.05,.14,.2))+ns(p,1.6)*.04,SNOW,.035,B=B,mat=4,rough=.9,jit=.01);M.a(lambda p:U(ell(p,(-1.35,.02,0),(.7,.26,.5)),ell(p,(1.35,.02,0),(.6,.22,.5)))+ns(p,1.7)*.05,SNOW,.045,B=B,mat=4,rough=.9,jit=.01);G.save('closed',M,11000)
M=Mo();ice=lambda x,y,z,a,w,h:(lambda p:(lambda q:np.maximum(np.maximum(np.abs(q[0])*.86+np.abs(q[2])*.5,np.abs(q[2]))-w*np.clip(1.25-np.abs(q[1])/h,0,.62),np.abs(q[1])-h)*.75-.012)(rot(rot(p,(x,y,z),2,a),(0,0,0),0,a*.6)))
for x,y,z,a,w,h in((0,.72,0,.18,.42,.78),(.5,.36,.1,-.5,.26,.44),(-.5,.32,.12,.55,.24,.4),(.12,.26,.48,.2,.2,.32)): M.a(ice(x,y,z,a,w,h),0x6fd0f0,.028,B=((-1.6,-.2,-1),(1.6,2,1.2)),rough=.05,mat=8,jit=.05,em=.12)
G.save('shard',M,2400,ground=None)
M=Mo();M.a(lambda p:L(np.maximum(np.abs(L(p[0],p[2])-.72)-.12,0),np.maximum(np.abs(p[1]-.36)-.18,0))-.16+.02*np.cos(np.arctan2(p[2],p[0])*36)*np.clip(L(p[0],p[2])-.8,0,.2)*4,0x24242a,.035,B=((-1.4,-.2,-1.4),(1.4,1,1.4)),rough=.7);G.save('tire',M,4500);G.write()
