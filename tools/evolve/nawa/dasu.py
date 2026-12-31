# 解けたものを、ページの yusuri.json にする。python3 dasu.py 出.json 秒 休み 1.npz:絵 2.npz:絵 …(次の始めは、前の終わり)。床の下描きは、ひもの終わりの形と、そえる線(SOE)
import sys,json,os,numpy as np
from toku import *
out,sec,ma=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);A_=[a.split(':') for a in sys.argv[4:]];Z=[np.load(a[0]) for a in A_];ten=lambda x,y,r=.012:[[x-r,y],[x+r,y],[x,y+r],[x-r,y]]
SOE={'katatsumuri':(9,[[[2.17,.17],[2.13,.32],[2.03,.46]],ten(2.02,.47,.03),[[2.29,.14],[2.38,.28],[2.52,.38]],ten(2.53,.38,.03),ten(2.13,-.08,.02)]),
'hakuchou':(6,[ten(2.31,1.85,.02),[[2.50,1.86],[2.86,1.70],[2.47,1.62]],[[.98,.46],[1.08,.30],[1.28,.24],[1.5,.32],[1.62,.5]],[[.95,.36],[1.10,.17],[1.3,.12]]]+[[[x+t*.05,y+.05*np.sin(t*.05*9)] for t in range(int(l/.05))] for x,y,l in((.35,-.42,1.1),(1.7,-.42,.9),(.95,-.68,1.2))]),
'uo':(4,[ten(1.80,.24,.03),[[2.12,.02],[2.0,.0],[1.9,.05]],[[1.42,.42],[1.54,.2],[1.44,-.08]]]+[[[x+r*np.cos(t*np.pi/8),y+r*np.sin(t*np.pi/8)] for t in range(17)] for x,y,r in((2.42,.42,.06),(2.55,.72,.09),(2.44,1.08,.12))]+[[[x,y+.09],[x-.09,y],[x,y-.09]] for x,y in((1.18,.32),(1.18,.02),(.92,.17))])}
rest=EV('REST',1.7);s0=Z[0]['s0']
for a,b in zip(Z,Z[1:]):assert (a['s'][:2*N]==b['s0'][:2*N]).all()
P_=np.vstack([np.c_[z['Y'][:,0],z['Y'][:,1]] for z in Z]+[z['h'][::50] for z in Z]+[np.array(q) for a in A_ if len(a)>1 for q in SOE[a[1]][1]]);lo,hi=P_.min(0),P_.max(0);print(lo,hi)
def e_(z,a):
    if len(a)<2:return None
    k,L=SOE[a[1]];f=lambda p:[[round(float(q),4) for q in v] for v in p];return dict(sen=f(np.c_[z['s'][k:N],z['s'][N+k:2*N]]),soe=[f(l) for l in L])
json.dump(dict(N=N,DT=DT,l=par.l,ks=par.ks,kb=par.kb,cb=par.cb,mug=par.mug,eps=par.eps,cv=par.cv,x=s0[:N].tolist(),y=s0[N:2*N].tolist(),yasumi=ma,naka=((lo+hi)/2).tolist(),haba=[float(hi[0]-lo[0]+1.0),float(hi[1]-lo[1]+1.2)],dan=[dict(T=int(round(sec/DT)),Ta=int(round((sec-rest)/DT)),c=z['c'].tolist(),e=e_(z,a)) for z,a in zip(Z,A_)]),open(out,'w'),separators=(',',':'))
