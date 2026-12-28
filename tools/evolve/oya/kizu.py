from zo import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
B=karada()
def gen(D,s,tau,N,**k):
    R=toku(D,s,np.pi,tau,N=N,kagami=True,Q=4096,it=30,**k); f=R['f']
    A=np.diff(np.exp(1j*2*np.pi*np.outer(R['marks']+tau,f)),axis=0)
    rd=lambda c:-np.conj(A@c)/s   # 線を、節の時刻の所で読む
    R['rd']=rd; R['off']=R['c']-rd(R['c']); M=A@np.conj(A)/s/s; R['rho']=abs(np.linalg.eigvals(M)).max()**.5; return R
if __name__=='__main__':
    fig,ax=plt.subplots(6,8,figsize=(26,20)); r=complex(*ROOT); i=0
    for D,s,tau in ((1.05+1.0j,.72,.32),(1.5+.55j,.72,.32)):
        for tau in (.30,.32,.34,.5):
            R=gen(D,s,tau,50); print(D,tau,R['rho'],abs(R['off']).sum(),R['f'][:8],abs(R['c'][:8]).round(3))
        tau=.32; R=gen(D,s,tau,50)
        t=np.linspace(0,1,2500); E=np.exp(1j*2*np.pi*np.outer(t+tau,R['f'])); pen=np.interp(t,R['t'],R['pen'])>.5
        for k,b in ((1,.6),(2,.7),(3,1.2)):
            c=R['c'].copy(); c[k:]*=np.exp(1j*b)
            for g in range(8):
                z=E@c+r; a=ax[i,g]; q=(D-z)/s; q=np.conj((z-D)/-s); q=np.where(pen,q,np.nan); V=np.r_[0,np.cumsum(c)]+r
                a.plot(V.real,V.imag,'b',lw=1); a.plot(z.real,np.where(pen,z.imag,np.nan),'r'); a.set_aspect('equal'); a.axis('off')
                c=R['rd'](c)+R['off']
            i+=1
    plt.tight_layout(); plt.savefig('kizu.png',dpi=45)
