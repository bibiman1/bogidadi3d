# ほしい絵 → はしのゆすり方。時間を短くくぎり、くぎりのつなぎ目のずれを、だんだん無くしていく
# はじめに: gcc -O3 -march=native -ffp-contract=off -shared -fPIC kugiri.c -o /tmp/kugiri.so -lm
# python3 toku.py 絵(e.py の名) 種 出力.npz 始め(.npz か -) 秒      例: PRE=50 TL=600 python3 toku.py uo 1 out.npz kotae/hakuchou.npz 4.2
# 途中は 出力.npz.tochu.npz に残る。MOTO=それ で続きから。SAKI=1 W=3e4 KONO=.05 で「いまの形をほぼそのまま目標にして、つなぎ目だけ閉じる」
# 閉じたら narabe.py で流しなおし、dasu.py でページへ。onaji.js でページの計算と桁まで合うかを見る
import os
for k in('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS'):os.environ.setdefault(k,'1')
import numpy as np,sys,time,ctypes as C
from scipy.interpolate import BSpline
from scipy.linalg import cho_factor,cho_solve
from e import E,smooth,resample
N=80;L=8.2;DT=5e-4;EV=lambda k,d:float(os.environ.get(k,d))
class P(C.Structure):_fields_=[(k,C.c_double) for k in('l','ks','kb','cb','mug','eps','cv')]
par=P(L/(N-1),6e5,EV('KB',60),EV('CB',60),EV('MUG',2),.03,.1)
lib=C.CDLL('/tmp/kugiri.so');D=C.POINTER(C.c_double);I=C.POINTER(C.c_int);p_=lambda a:a.ctypes.data_as(D)
def mato(n):
    if n[-1]=='-':return mato(n[:-1])*[-1,1]
    R,_=resample(smooth(E[n]),2000);R=R-R[0];R,l=resample(R,N);return R*L/l
def hajime(seed,k=.35):
    r=np.random.default_rng(1000+seed);n=N+40;th=np.convolve(np.cumsum(r.normal(0,1,n)),np.hanning(31)/np.hanning(31).sum(),'same')[20:-20]*k
    d=np.c_[np.cos(th),np.sin(th)]*L/(N-1);X=np.vstack([[0,0],np.cumsum(d,0)[:-1]]);return np.r_[X[:,0],X[:,1],np.zeros(2*N)]
FR=np.r_[1:N,N+1:2*N,2*N+1:3*N,3*N+1:4*N];n=len(FR)
def doko(c,Ta,T):
    # ページの work.js の doko と、足し引きの順まで同じ(最後の桁まで合わせるため)
    k=5;m=len(c)-k;q=np.minimum(1-1e-12,np.arange(T+1)/Ta);j=np.minimum(m-1,np.floor(q*m)).astype(int);Tn=lambda i:np.maximum(0,np.minimum(1,(i-k)/m));o=[]
    for a in(0,1):
        d=[c[j+i,a] for i in range(k+1)]
        for r in range(1,k+1):
            for i in range(k,r-1,-1):
                A=Tn(j+i);B=Tn(j+i+1+k-r);f=(q-A)/np.where(B>A,B-A,1);d[i]=d[i-1]*(1-f)+d[i]*f
        v=d[k].copy();v[Ta:]=c[-1,a];o.append(v)
    return np.ascontiguousarray(np.stack(o,1))
class M:
    def __init__(s,G,s0,sec,rest=EV('REST',1.7),dk=.05,box=1.2,seed=1,amp=.8,seg=.25,B=None):
        s.T=int(round(sec/DT));Ta=s.Ta=int(round((sec-rest)/DT));s.nk=int((sec-rest)/dk)+5;k=5
        t=np.r_[[0]*k,np.linspace(0,1,s.nk-k+1),[1]*k];x=np.linspace(0,1,Ta+1);x[-1]=1-1e-12
        if B is not None:
            s.B=B.B;s.Ta=B.Ta;s.p0=B.p0;s.s0=s0;h=1
            r=np.random.default_rng(seed);z=np.convolve(r.normal(0,1,s.nk*2),np.hanning(9)/2,'same').reshape(2,s.nk).T;s.c=s.p0+amp*z*np.minimum(1,np.hanning(s.nk)*2)[:,None];s.c[:3]=s.p0;s.c[-3:]=s.c[-3];s.M=1;s.tt=[0,s.T];s.st=B.big if hasattr(B,'big') else [np.empty((s.T+1,4*N))];B.big=s.st;s.X=s.roll(s.c);return
        s.B=np.vstack([BSpline.design_matrix(x,t,k).toarray(),np.zeros((s.T-Ta,s.nk))]);s.B[Ta+1:,-1]=1
        s.off=np.minimum((s.B>0).argmax(1),s.nk-6).astype(np.int32);s.Bs=np.ascontiguousarray(np.take_along_axis(s.B,s.off[:,None]+np.arange(6),1))
        s.G=G;s.s0=s0.copy();s.p0=np.r_[s0[0],s0[N]];s.box=box;s.M=int(round(sec/seg));s.tt=np.linspace(0,s.T,s.M+1).astype(int)
        r=np.random.default_rng(seed);z=np.convolve(r.normal(0,1,s.nk*2),np.hanning(9)/2,'same').reshape(2,s.nk).T
        s.c=s.p0+amp*z*np.minimum(1,np.hanning(s.nk)*2)[:,None];s.c[:3]=s.p0;s.c[-3:]=s.c[-3];s.t=np.r_[s.p0,0.]
        s.nf=s.nk-5;s.E=np.zeros((s.nk,s.nf));s.E[range(3,s.nk-2),range(s.nf)]=1;s.E[-2:,-1]=1;s.D1=np.diff(np.eye(s.nk),3,axis=0);s.D=s.D1@s.E
        s.reg=EV('REG',1e-6);s.jump=np.arange(0,s.T,80);s.BE=s.B@s.E;s.W=np.r_[np.ones(2*(N-1)),np.ones(2*(N-1))*.01]
        s.wv=EV('WV',0);s.w=.1;s.mu=1e-3;s.t0=time.time();s.st=[np.empty((b-a+1,4*N)) for a,b in zip(s.tt[:-1],s.tt[1:])]
        s.X=s.roll(s.c);s.lm=np.zeros((s.M,n))
    def roll(s,c):
        h=doko(c,s.Ta,s.T);X=[];z=s.s0
        for k in range(s.M):lib.sf(C.byref(par),int(s.tt[k]),int(s.tt[k+1]),p_(h),p_(z),p_(s.st[k]));z=s.st[k][-1].copy();X.append(z)
        return np.array(X)
    def Y(s,t):co,si=np.cos(t[2]),np.sin(t[2]);return s.G@np.array([[co,-si],[si,co]]).T+t[:2]
    def cost(s,c,X,t):
        h=doko(c,s.Ta,s.T);d=np.empty((s.M,n))
        for k in range(s.M):
            z=np.ascontiguousarray(X[k-1] if k else s.s0);lib.sf(C.byref(par),int(s.tt[k]),int(s.tt[k+1]),p_(h),p_(z),p_(s.st[k]));d[k]=s.st[k][-1][FR]-X[k][FR]
        if not np.isfinite(d).all():return 1e12,d
        e=np.c_[X[-1][:N],X[-1][N:2*N]]-s.Y(t);e[0]=h[-1]-s.Y(t)[0];s.e=np.sqrt((e**2).sum(1));q=h[s.jump]-s.p0;r=np.sqrt((q**2).sum(1)+1e-9)
        s.df=np.sqrt((d[:,:2*(N-1)]**2).mean())
        vv=X[-1][FR][2*(N-1):];s.vr=np.sqrt((vv**2).mean()*2);return (e**2).sum()+s.wv*(vv**2).sum()+s.w*((d+s.lm)**2*s.W).sum()+s.reg*((s.D1@c)**2).sum()+(np.maximum(r-s.box,0)**2).sum()+.3*((t[:2]-s.p0)**2).sum()+5*t[2]**2,d
    def jac(s):
        s.A=[];s.Bc=[]
        for k in range(s.M):
            A=np.empty((n,n));Bc=np.empty((n,2*s.nf));gs=np.empty((4*N,8));gc=np.empty((2*s.nk,8))
            for b in range(0,n,8):
                g=np.zeros((8,4*N));m=min(8,n-b);g[range(m),FR[b:b+m]]=1
                lib.sb(C.byref(par),int(s.tt[k]),int(s.tt[k+1]),p_(s.st[k]),p_(g),p_(gs),p_(gc),p_(s.Bs),s.off.ctypes.data_as(I),6,s.nk);A[b:b+m]=gs[FR,:m].T;z=gc[:,:m].T;Bc[b:b+m]=np.c_[z[:,:s.nk]@s.E,z[:,s.nk:]@s.E]
            s.A.append(A);s.Bc.append(Bc)
    def step(s):
        J0,d=s.cost(s.c,s.X,s.t);s.jac();W=s.w*s.W;d=d+s.lm;nc=2*s.nf+3
        h=(s.B@s.c)[s.jump]-s.p0;r=np.sqrt((h**2).sum(1)+1e-9);ov=np.maximum(r-s.box,0);u=h/r[:,None];on=ov>0;Bj=s.BE[s.jump];R=np.c_[Bj[on]*u[on,:1],Bj[on]*u[on,1:]]
        Hc=np.zeros((nc,nc));gc=np.zeros(nc);f=s.nf;DD=s.reg*s.D.T@s.D;Hc[:f,:f]=DD;Hc[f:2*f,f:2*f]=DD;Hc[:2*f,:2*f]+=R.T@R;gc[:2*f]=np.r_[s.reg*s.D.T@(s.D1@s.c[:,0]),s.reg*s.D.T@(s.D1@s.c[:,1])]+R.T@ov[on]
        Hc[-3:,-3:]+=np.diag([.3,.3,5]);gc[-3:]+=np.r_[.3*(s.t[:2]-s.p0),5*s.t[2]]
        # 絵とのずれ
        co,si=np.cos(s.t[2]),np.sin(s.t[2]);dY=s.G@np.array([[-si,-co],[co,-si]]).T;e=np.c_[s.X[-1][:N],s.X[-1][N:2*N]]-s.Y(s.t);e=e[1:].T.ravel();Jt=np.zeros((2*(N-1),3));Jt[:N-1,0]=-1;Jt[N-1:,1]=-1;Jt[:,2]=-dY[1:].T.ravel()
        Hc[-3:,-3:]+=Jt.T@Jt;gc[-3:]+=Jt.T@e
        Hd=[];U=[];V=[];g=[]
        for k in range(s.M):
            H=np.diag(W);G=-W*d[k];v=np.zeros((n,nc));v[:,:2*f]=-W[:,None]*s.Bc[k];Hc[:2*f,:2*f]+=s.Bc[k].T@(W[:,None]*s.Bc[k]);gc[:2*f]+=s.Bc[k].T@(W*d[k])
            if k<s.M-1:
                WA=W[:,None]*s.A[k+1];H=H+s.A[k+1].T@WA;G=G+WA.T@d[k+1];v[:,:2*f]+=WA.T@s.Bc[k+1];U.append(-WA.T)
            else:
                q=2*(N-1);H[range(q),range(q)]+=1;G[:q]+=e;H[range(q,n),range(q,n)]+=s.wv;G[q:]+=s.wv*s.X[-1][FR][q:];v[:q,-3:]+=Jt
            Hd.append(H);V.append(v);g.append(G)
        ds=np.r_[np.ones(2*(N-1)),np.ones(2*(N-1))*.01]
        for tr in range(8):
            Lc=[];Vv=[];gg=[];S=Hc+s.mu*np.eye(nc);b=gc.copy();H=Hd[0]+np.diag(s.mu*ds);v=V[0];G=g[0]
            try:
                for k in range(s.M):
                    cf=cho_factor(H,lower=True,check_finite=False);iv=cho_solve(cf,np.c_[v,G],check_finite=False);S=S-v.T@iv[:,:-1];b=b-v.T@iv[:,-1];Lc.append(cf);Vv.append(v);gg.append(G)
                    if k<s.M-1:Z=cho_solve(cf,U[k],check_finite=False);H=Hd[k+1]+np.diag(s.mu*ds)-U[k].T@Z;v_=V[k+1]-U[k].T@iv[:,:-1];G=g[k+1]-U[k].T@iv[:,-1];v=v_
                dc=-np.linalg.solve(S,b);dX=[None]*s.M
                for k in range(s.M-1,-1,-1):
                    r=gg[k]+Vv[k]@dc
                    if k<s.M-1:r=r+U[k]@dX[k+1]
                    dX[k]=-cho_solve(Lc[k],r,check_finite=False)
            except np.linalg.LinAlgError:s.mu*=5;continue
            for al in(1,.4,.15,.05):
                c=s.c+al*s.E@np.c_[dc[:f],dc[f:2*f]];X=s.X.copy();X[:,FR]+=al*np.array(dX);t=s.t+al*dc[-3:];J1,d1=s.cost(c,X,t)
                if J1<J0*(1-1e-7):
                    s.c,s.X,s.t=c,X,t;s.d=d1;s.J=J1
                    s.mu=max(s.mu*(.3 if al==1 else 1 if al==.4 else 3),1e-9)
                    return J0-J1
            s.mu*=5
        _,s.d=s.cost(s.c,s.X,s.t);s.J=J0;return 0
    def hozon(s):
        if hasattr(s,'out'):np.savez(s.out,X=s.X,c=s.c,t=s.t,G=s.G,s0=s.s0,h=s.B@s.c,rms=9)
    def rolled(s):
        X=s.roll(s.c)[-1];e=np.c_[X[:N],X[N:2*N]]-s.Y(s.t);return X,np.sqrt((e**2).sum(1).mean()) if np.isfinite(X).all() else 99
def kaku(X):
    d=np.diff(X,axis=0);return np.unwrap(np.arctan2(d[:,1],d[:,0]))
def katachi(th):return np.vstack([[0,0],np.cumsum(np.c_[np.cos(th),np.sin(th)]*L/(N-1),0)])
def solve(m,tl,say):
    # いまの終わりの形から、ほしい絵へ、角度で少しずつ近づける。そのつど、つなぎ目を閉じる。
    # 行きづまったら、道をはずれて、ただ近づくほうへ少し動き、そこから道を引きなおす
    G1=m.G;w0=EV('W',300);m.w=w0;m.mu=1e-2;k=0;best=(99,None);say_t=0;D=99
    def moto():
        X=m.X[-1];X=np.c_[X[:N],X[N:2*N]];a0=kaku(X);a1=kaku(G1);return X,a0,a1+2*np.pi*np.round((a0-a1).mean()/2/np.pi)
    al=0
    if EV('SAKI',0):
        X,a0,a1=moto();al=1;m.mu=1.
        if EV('KONO',0)<1 and 'KONO' in os.environ:G1=katachi(a0+(a1-a0)*EV('KONO',0));m.t=np.r_[X[0],0.] # いまの形と絵のあいだを、目標にする
    while al<1 and time.time()-m.t0<tl:
        X,a0,a1=moto();m.t=np.r_[X[0],0.];al=0;da=EV('DA',.05);dist=np.sqrt(((a1-a0)**2).mean());print(say,'道 %.3f %.0fs'%(dist,time.time()-m.t0),flush=True)
        if dist>D*.995 and D<90:
            bad+=1
            if bad>2:break
        else:bad=0
        D=min(D,dist)
        while time.time()-m.t0<tl:
            old=(m.c.copy(),m.X.copy(),m.t.copy());al2=min(1,al+da);m.G=katachi(a0+(a1-a0)*al2);ok=0;last=al2==1
            for it in range(7):
                d=m.step();k+=1;rms=np.sqrt((m.e**2).mean())
                if rms<(.05 if last else .07) and m.df<2e-3:ok=1;break
                if d<1e-3*m.J:break
            if ok:
                al=al2;da*=1.5 if it<3 else 1 if it<5 else .8
                if al>=1:break
            else:
                m.c,m.X,m.t=old;da*=.4;m.mu=max(min(m.mu,1),1e-3)
                if da<4e-3:break
        print(say,k,'α %.3f J%.4f mu %.0e 手 %.2f %.0fs'%(al,m.J,m.mu,np.hypot(*(m.B@m.c-m.p0).T).max(),time.time()-m.t0),flush=True)
        if al>=.94:
            if w0<EV('WS',1e4):w0*=6;m.w=w0;m.mu=1.;D=99;al=.5;m.G=G1;continue
            break
        if time.time()-m.t0>EV('MI',150) and dist*(1-al)>EV('MK',.5):print(say,'見こみなし');break
        m.G=G1;m.w=w0*30;m.mu=1
        for q in range(12):m.step();k+=1
        m.w=w0;m.hozon()
    m.al=al;m.hozon();al=1 if al>.9 else al
    if al<1:return best
    m.G=G1
    for q in range(int(EV('SI',160))):
        d=m.step();X,rr=m.rolled();rms=np.sqrt((m.e**2).mean())
        if m.wv>=EV('WE',0) and rr<best[0]:best=(rr,X,m.c.copy(),m.t.copy())
        if q%10==9:m.hozon()
        if q%10==0:print(say,'しあげ',q,'J%.3f w %.0e mu %.0e wv %.3f 速さ %.2f rms %.3f 通し %.4f ずれ %.0e %.0fs'%(m.J,m.w,m.mu,m.wv,m.vr,rms,rr,m.df,time.time()-m.t0),flush=True)
        if m.wv<EV('WE',0) and d<.1*m.J and rms<.07:m.wv*=1.5
        if m.wv>=EV('WE',0) and d<.05*m.J and m.w*(m.d**2*m.W).sum()<.3*m.J+.2 or d<EV('NAR',2e-3)*m.J:m.w=min(m.w*3,1e13)
        if abs(rr-rms)<.002 and d<1e-3*m.J:break
    print(say,'おわり 通し %.4f ずれ %.1e'%(best[0],m.df),flush=True);return best
if __name__=='__main__':
    nm,sd,out=sys.argv[1],int(sys.argv[2]),sys.argv[3];s0=np.load(sys.argv[4])['s'] if sys.argv[4]!='-' else hajime(0)
    m=M(mato(nm),s0,float(sys.argv[5]),box=EV('BOX',1.2),seed=sd,amp=EV('AMP',.8))
    if '-g' in sys.argv:
        m.cost(m.c,m.X,m.t);t=time.time();m.jac();print('jac',time.time()-t);k=5;h=m.B@m.c
        def f(c,z):o=np.empty((m.tt[k+1]-m.tt[k]+1,4*N));h=np.ascontiguousarray(m.B@c);lib.sf(C.byref(par),int(m.tt[k]),int(m.tt[k+1]),p_(h),p_(z),p_(o));return o[-1][FR]
        for i in(20,23):dc=m.E[:,i][:,None]*[1,0]*1e-6;z=m.X[k-1].copy();print(((f(m.c+dc,z)-f(m.c-dc,z))/2e-6)[:4],m.Bc[k][:4,i])
        dz=np.zeros(4*N);dz[FR[7]]=1e-6;print(((f(m.c,z+dz)-f(m.c,z-dz))/2e-6)[4:9],m.A[k][4:9,7]);t=time.time();print(m.step(),time.time()-t);sys.exit()
    if EV('PRE',0):
        # でたらめに何度もゆすり、終わりが絵にいちばん近いものから始める
        r=np.random.default_rng(sd);bb=[];a1=kaku(m.G);t=time.time()
        while time.time()-t<EV('PRE',0):
            q=int(r.integers(1<<30));am=r.uniform(.4,1.3);z=M(m.G,s0,float(sys.argv[5]),box=m.box,seed=q,amp=am,B=m) 
            X=z.X[-1];
            if not np.isfinite(X).all():continue
            a=kaku(np.c_[X[:N],X[N:2*N]]);dd=a1-a;dd-=2*np.pi*np.round(dd.mean()/2/np.pi);Y=katachi(a1);e=np.c_[X[:N],X[N:2*N]]-X[[0,N]]-Y;bb.append(((dd**2).mean()**.5+.7*(e**2).sum(1).mean()**.5+1.5*max(0,np.hypot(*(z.B[::60]@z.c-z.p0).T).max()-m.box),q,am))
        bb.sort();print(nm,sd,len(bb),['%.2f'%x[0] for x in bb[:5]],'まん中 %.2f'%bb[len(bb)//2][0],flush=True);m=M(m.G,s0,float(sys.argv[5]),box=m.box,seed=bb[0][1],amp=bb[0][2])
    if os.path.exists(os.environ.get('MOTO','')):
        z=np.load(os.environ['MOTO']);m.c=z['c'];m.t=z['t'];m.X=z['X'] if 'X' in z and len(z['X'])==m.M else m.roll(m.c)
    m.out=out+'.tochu.npz';b=solve(m,EV('TL',300),nm+str(sd))
    if b[1] is not None:np.savez(out,s=b[1],c=b[2],t=b[3],h=doko(b[2],m.Ta,m.T),s0=s0,Y=m.Y(b[3]),rms=b[0])
