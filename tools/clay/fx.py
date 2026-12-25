from parts import *
G=Group('fx')
def puff(s): 
    M=Mo();r=np.random.RandomState(s);P=[((v:=r.normal(size=3))/np.linalg.norm(v)*.62,.38+.2*r.rand()) for _ in range(17)]
    def f(p):
        d=L(p[0],p[1],p[2])-.62
        for c,q in P: d=sm(d,L(p[0]-c[0],p[1]-c[1],p[2]-c[2])-q,.07)
        return d+ns(p,3.4)*.045
    M.a(f,0xffffff,.055,B=((-1.4,)*3,(1.4,)*3),rough=.95,mat=1,jit=.03);return M
for i in range(3): G.save('puff%d'%i,puff(i+2),700,ground=None)
M=Mo();M.a(lambda p:L(p[0],p[1],p[2])-.5+ns(p,3)*.03,0xffffff,.09,B=((-.7,)*3,(.7,)*3),rough=.5,mat=1);G.save('bead',M,110,ground=None)
M=Mo();M.a(lambda p:L(p[0],p[1],p[2])-.5+ns(p,3)*.03,0xffffff,.09,B=((-.7,)*3,(.7,)*3),rough=.5,em=.8,occ=False);G.save('beadg',M,110,ground=None)
def fire(s):
    M=Mo();r=np.random.RandomState(s);P=[((v:=r.normal(size=3))/np.linalg.norm(v)*.6,.42+.22*r.rand()) for _ in range(13)]
    def f(p):
        d=L(p[0],p[1],p[2])-.6
        for c,q in P: d=sm(d,L(p[0]-c[0],p[1]-c[1],p[2]-c[2])-q,.05)
        return d+ns(p,3.)*.06
    M.a(f,lambda q,n:lin(0xff4a0c)+(lin(0xffd84a)-lin(0xff4a0c))*np.clip((L(q[0],q[1],q[2])-.80)*-2.6+.5+.5*ns(q,2),0,1)[:,None],.055,B=((-1.4,)*3,(1.4,)*3),rough=.8,em=.55,occ=False);return M
for i in range(2): G.save('fire%d'%i,fire(i+20),800,ground=None)
M=Mo();M.a(lambda p:sm(cap(p,(0,.2,0),(.05,1.3,0),.34,.03),cap(p,(.02,.1,.05),(-.18,.75,.05),.26,.03),.08),lambda q,n:lin(0xffe060)*(1-np.clip(q[1]*.9,0,1))[:,None]+lin(0xff5a14)*np.clip(q[1]*.9,0,1)[:,None],.045,B=((-.6,-.3,-.5),(.6,1.5,.5)),em=1.,occ=False);G.save('flame',M,500)
M=Mo();M.a(lambda p:box(p,(0,0,0),(.42,.42,.42),.08)+ns(p,2.4)*.03,0xffffff,.07,B=((-.6,)*3,(.6,)*3),rough=.7);G.save('cube',M,260,ground=None)
# 月。右上がえぐれて、ふちが焼けている
r=np.random.RandomState(8);CR=[]
for i in range(150): v=r.normal(size=3);v/=np.linalg.norm(v);CR.append((v*3.0,.10+.55*r.rand()**3.2))
def crat(p,R=3.):
    d=L(p[0],p[1],p[2])-R
    for c,q in CR: e=L(p[0]-c[0],p[1]-c[1],p[2]-c[2]);d=d-.05*q*np.exp(-((e-q)/(.22*q))**2)+.30*q*np.clip(1-(e/q)**2,0,1)
    return np.minimum(d,L(p[0],p[1],p[2])-R+.22)+ns(p,1.7)*.03
BT=(1.85,1.75,.55);bite=lambda p:ell(p,BT,(1.35,1.45,1.9))+ns(p,1.5)*.22
mc=lambda q,n:lin(0xb8b4ae)*(.72+.34*np.clip(ns(q,.55)+.4,0,1))[:,None]
B=((-3.6,)*3,(3.6,)*3);M=Mo();M.a(lambda p:-sm(-crat(p),bite(p),.05),lambda q,n:np.where((bite(q)<.10)[:,None],lin(0xff6a1c)*(.4+1.0*np.clip(.7+ns(q,1.6),0,1))[:,None],mc(q,n)),.066,B=B,rough=.95,jit=.05);G.save('moon',M,30000,ground=None)
M=Mo();M.a(crat,mc,.066,B=B,rough=.95,jit=.05);G.save('moonf',M,26000,ground=None)
for k in range(3):
    M=Mo();s=np.random.RandomState(k+40);nn=[(v:=s.normal(size=3))/np.linalg.norm(v) for _ in range(9)];M.a(lambda p:allu([]) if 0 else np.max(np.stack([p[0]*n[0]+p[1]*n[1]+p[2]*n[2]+0*(p[0]+p[1]+p[2])-.5-.2*s_ for n,s_ in zip(nn,(.1,.5,.9,.3,.7,.2,.8,.4,.6))]),0)+ns(p,2)*.05,lambda q,n:np.where((n[:,0]>.45)[:,None],lin(0xff7a2a),lin(0xa8a49e)),.05,B=((-1.3,)*3,(1.3,)*3),jit=.1);G.save('shard%d'%k,M,420,ground=None)
# 月の地面(最後の引き)。まんなかに、白い窓
r=np.random.RandomState(3);C2=[(r.uniform(-20,20),r.uniform(-20,20),.5+3.2*r.rand()**2.6) for _ in range(150)];C2=[c for c in C2 if np.hypot(c[0],c[1])>c[2]*1.15+3.1]
def mg(x,z):
    h=0*x
    for a,b,q in C2: e=np.hypot(x-a,z-b)/q;h=h-.42*q*np.clip(1-e*e,0,1)+.17*q*np.exp(-((e-1.02)/.2)**2)
    h=np.maximum(h,-1.5+.25*np.minimum(0,h+1.5));e=np.hypot(x,z);h=h+.8*np.exp(-((e-3.1)/.5)**2)-2.6*np.clip((2.75-e)*4,0,1);return h
B=((-19,-3.4,-19),(19,1.8,19));M=Mo();M.a(lambda p:I((p[1]-mg(p[0],p[2])-ns([p[0],0*p[1],p[2]],.7)*.10)*.62,np.maximum(L(p[0],p[2])-18.6,-3.2-p[1])),lambda q,n:np.where((L(q[0],q[2])<2.7)[:,None],lin(0xffffff),lin(0x9a9894)*(.8+.3*ns(q,.3))[:,None]),.17,B=B,rough=.95,jit=.05);G.save('moong',M,40000,ground=None)
# いん石のしっぽ
M=Mo();B=((-9,-1.4,-1.4),(1.4,1.4,1.4));M.a(lambda p:L(p[0],p[1],p[2])-.75+ns(p,2)*.1,0xfff6d8,.06,B=B,em=1.,occ=False);M.a(lambda p:cap(p,(0,0,0),(-8.4,0,0),.72,.04)+ns([p[0]*.4,p[1],p[2]],2.2)*.22,lambda q,n:lin(0xffe8a8)*(1-np.clip(-q[0]/8,0,1))[:,None]+lin(0x6a9cff)*np.clip(-q[0]/8,0,1)[:,None],.07,B=B,em=.9,occ=False);G.save('comet',M,2400,ground=None);G.write()
