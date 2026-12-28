# 体の線(どんな絵でもよい)を渡すと、「自分の鼻ごと、自分を描く鼻」を返す
import numpy as np
from scipy.interpolate import CubicSpline
ROOT=np.array([.60,.20])
def sp(P,n,closed=False):
    P=np.array(P,float); d=np.r_[0,np.cumsum(np.sqrt(np.hypot(*np.diff(P,axis=0).T)))]
    s=CubicSpline(d,P); q=s(np.linspace(0,d[-1],n)); return q[:,0]+1j*q[:,1]
# 体:鼻のつけ根(下)から、口、前足、腹、後足、尻、しっぽ、背、頭、つけ根へ。耳、目
KARADA=[ # (点, ペンをおろすか, 太さ)
 ([(.60,.20),(.545,.10),(.50,.03),(.44,.0),(.39,-.06),(.375,-.2),(.37,-.42),(.37,-.55),(.30,-.565),(.21,-.565),(.17,-.55),(.175,-.42),(.165,-.3),(.12,-.245),(0,-.255),(-.12,-.25),(-.20,-.26),(-.235,-.33),(-.235,-.45),(-.24,-.55),(-.30,-.565),(-.39,-.565),(-.43,-.55),(-.425,-.42),(-.44,-.28),(-.485,-.12),(-.49,.03),(-.44,.17),(-.33,.27),(-.18,.31),(0,.30),(.12,.29),(.20,.34),(.32,.40),(.45,.385),(.54,.32),(.585,.255),(.60,.20)],1),
 ([(.60,.20),(.50,.28),(.40,.31),(.33,.31)],0),
 ([(.33,.31),(.22,.33),(.11,.25),(.075,.10),(.12,-.03),(.21,-.07),(.29,-.0),(.33,.12),(.335,.22)],1),
 ([(.335,.22),(.38,.21),(.42,.20),(.440,.19)],0),
 ([(.440,.19),(.462,.214),(.484,.19),(.462,.166),(.440,.19)],1),
 ([(.440,.19),(.52,.19),(.57,.20),(.60,.20)],0),
]
def karada():
    o=[]
    for P,d in KARADA:
        z=sp(P,400); o.append((z,d))
    return o
def toku(D,s,th,tau,N=60,kagami=False,kbody=1.,Q=8192,it=60,hana=1.0,kado=0):
    """D:子の置き場所(親の体の原点から) s:子の大きさ th:傾き tau:描きはじめの所 kagami:左右を返す"""
    B=karada(); r=complex(*ROOT); fr=np.array([0]+[x for m in range(1,N+1) for x in (m,-m)])
    order=np.arange(len(fr)); c=np.zeros(len(fr),complex); c[0]=1
    rot=s*np.exp(1j*th); 
    for _ in range(it):
        f=fr[order]; cc=c[order]
        # 鼻の道:つけ根→先→つけ根。時間は長さに比例
        L=np.abs(cc)+1e-6; Lt=L.sum()*hana
        segs=[('h',Lt,None),('h2',Lt*.6,None)]+[('b',np.abs(np.diff(z)).sum()*(1 if d else .7),z) for z,d in B]
        tot=sum(x[1] for x in segs); t=(np.arange(Q)+.5)/Q; H=np.zeros((Q,len(f)),complex); body=np.zeros(Q,complex); a=0
        ck=np.r_[0,np.cumsum(L)]/L.sum(); pen=np.zeros(Q)
        T=np.tril(np.ones((len(f)+1,len(f))),-1)
        i=0; marks=None
        for kind,l,z in segs:
            b=a+l/tot; m=(t>=a)&(t<b); u=(t[m]-a)/(b-a)
            if kind=='b':
                q=np.r_[0,np.cumsum(np.abs(np.diff(z)))]; q/=q[-1]; body[m]=np.interp(u,q,z.real)+1j*np.interp(u,q,z.imag); pen[m]=B[i][1]; i+=1
            else:
                uu=u if kind=='h' else 1-u
                if kind=='h': marks=(a+ck*(b-a)); pen[m]=1
                # 節の角をまるめた、なめらかな鼻(節の場所の足し算のまま)。棒の真ん中から真ん中へ
                n=len(f); mc=(ck[1:]+ck[:-1])/2; k=np.searchsorted(mc,uu,side='right')
                G=np.zeros((len(uu),n)); z0=k==0; z1=k==n; zm=~z0&~z1; TM=(T[1:]+T[:-1])/2
                w=(uu/mc[0])[:,None]; G[z0]=(T[0]*(1-w)+TM[0]*w)[z0]
                w=((uu-mc[-1])/(1-mc[-1]))[:,None]; G[z1]=(TM[-1]*(1-w)+T[n]*w)[z1]
                q=k[zm]; w=((uu[zm]-mc[q-1])/(mc[q]-mc[q-1]))[:,None]; G[zm]=TM[q-1]*(1-w)**2+T[q]*2*w*(1-w)+TM[q]*w*w
                H[m]=G; body[m]=r
            a=b
        tt=2*np.pi*(t)            # 描く側の時計。描きはじめは tau
        E=np.exp(-1j*np.outer(f,tt+2*np.pi*tau))/Q    # 係数を出す(時計は tau だけずれる)
        # c = E·rot·(body + H c [+D])  (鏡なら共役)
        if not kagami:
            A=rot*(E@H); bb=rot*(E@body)
            z0=(f==0); A[z0]=0; bb[z0]=D-r+0   # とまっている棒:描く所の中心へ
            A[z0]=rot*(E[z0]@H); bb[z0]=rot*(E[z0]@body)+D-r
            cc=np.linalg.solve(np.eye(len(f))-A,bb)
        else:
            A=rot*(E@np.conj(H)); bb=rot*(E@np.conj(body)); z0=(f==0); bb[z0]+=D-r
            # c = A conj(c)+b
            I=np.eye(len(f)); M=np.block([[I-A.real,-A.imag],[-A.imag,I+A.real]]); x=np.linalg.solve(M,np.r_[bb.real,bb.imag]); cc=x[:len(f)]+1j*x[len(f):]
        c=np.zeros_like(c); c[order]=cc
        o2=np.r_[0,1+np.argsort(-np.abs(c[1:]),kind='stable')]
        if _>it//2: o2=order    # あとは並びを変えない
        dif=np.abs(cc).sum(); order=o2
    f=fr[order]; cc=c[order]
    z=(np.exp(1j*np.outer(tt+2*np.pi*tau,f))@cc)+r; V=np.r_[0,np.cumsum(cc)]+r
    want=body+H@cc
    want=D+rot*(np.conj(want) if kagami else want)
    return dict(f=f,c=cc,z=z,V=V,want=want,pen=pen,err=np.abs(z-want).max(),rms=np.sqrt((abs(z-want)**2).mean()),marks=marks,t=t,body=body)
def e(ax,R,B,kw):
    for z,d in B:
        if d: ax.plot(z.real,z.imag,'k',lw=2)
    V=R['V']; ax.plot(V.real,V.imag,'b-o',ms=2,lw=3); z=np.where(R['pen']>0,R['z'],np.nan); ax.plot(z.real,z.imag,'r',lw=1.5); ax.set_aspect('equal'); ax.axis('off')
if __name__=='__main__':
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig,ax=plt.subplots(3,6,figsize=(21,13)); B=karada()
    j=0
    for kg,D,s,th in ((0,1.6+.3j,.75,0),(1,1.0+1.15j,.75,np.pi),(1,1.5+.6j,.7,np.pi)):
        for tau in np.arange(6)/6:
            R=toku(D,s,th,tau,kagami=bool(kg)); a=ax.flat[j]; j+=1; e(a,R,B,None); a.set_title('err %.4f L %.2f'%(R['err'],abs(R['c']).sum())); 
            print(j,R['err'],R['rms'],np.abs(R['c'])[:8].round(3),R['f'][:8])
    plt.tight_layout(); plt.savefig('zo.png',dpi=55)
