# ひとつの立体に、たくさんの正体を持たせる。絵の束を渡すと、向きごとにそれが見える立体(濃さの粒の箱)を返す
# 先に node toru.js で物を撮る。必要な物は numpy、cv2、gcc
import numpy as np,ctypes,sys,time,cv2,json,os,gzip,subprocess
H=os.path.dirname(os.path.abspath(__file__));O='/tmp/tagen/';os.makedirs(O,exist_ok=True)
if not os.path.exists(O+'proj.so'):subprocess.run(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC',H+'/proj.c','-o',O+'proj.so','-lm'],check=True)
L=ctypes.CDLL(O+'proj.so');F=np.ctypeslib.ndpointer(np.float32,flags='C')
for f in(L.fwd,L.adj):f.argtypes=[ctypes.c_int]*3+[F,F,F]
def fwd(v,V,P):N=len(v);o=np.zeros((len(V),P,P,3),np.float32);L.fwd(N,len(V),P,v,V,o);return o
def adj(i,V,N):o=np.zeros((N,N,N,3),np.float32);L.adj(N,len(V),i.shape[1],np.ascontiguousarray(i),V,o);return o
def basis(az,el):
    d=np.array([-np.sin(az)*np.cos(el),-np.sin(el),-np.cos(az)*np.cos(el)]);r=np.array([np.cos(az),0,-np.sin(az)]);u=np.cross(r,d);u=u if u[1]>0 else -u;return np.concatenate([r,u,d])
def dirs(K,m=1.13):# 半球(裏がえしは鏡になる)に、なるべく離して。真上と真下は避ける
    rs=np.random.RandomState(3);az=rs.rand(K)*np.pi*2;s=(rs.rand(K)*2-1)*np.sin(m)
    X=np.stack([np.cos(az)*np.sqrt(1-s*s),s,np.sin(az)*np.sqrt(1-s*s)],1)
    for t in range(3000):
        G=np.zeros_like(X)
        for q in(1,-1):
            D=X[:,None]-q*X[None];r=np.linalg.norm(D,axis=2)+1e-9;r[r<1e-6]=1e9;G+=(D/r[...,None]**4).sum(1)
        g=G/np.linalg.norm(G,axis=1,keepdims=True);X+=.02*(1-t/3000)*g;X/=np.linalg.norm(X,axis=1,keepdims=True);X[:,1]=np.clip(X[:,1],-np.sin(m),np.sin(m));h=np.sqrt(1-X[:,1]**2)/np.hypot(X[:,0],X[:,2]);X[:,0]*=h;X[:,2]*=h
    c=X@X.T;np.fill_diagonal(c,0);print('いちばん近い二つの角度',np.degrees(np.arccos(np.abs(c).max())).round(1))
    return np.stack([np.arctan2(X[:,0],X[:,2]),np.arcsin(X[:,1])],1)
def show(A,lg):return np.clip(np.exp(lg-A),0,1)**(1/2.2)
def sheet(I,c=8):
    P=I.shape[1];r=-(-len(I)//c);S=np.ones((r*P,c*P,3))
    for k,a in enumerate(I):S[k//c*P:k//c*P+P,k%c*P:k%c*P+P]=a
    return (S*255).astype(np.uint8)
def targets(d,ix,N,lo=.05,mid=None,amp=1.):
    """物の色を対数の濃さに。まわりの色は、どの向きでも全体の濃さが同じになるように、物の反対の色にする"""
    F=np.array([cv2.resize(d['F'][i],(N,N),interpolation=cv2.INTER_AREA) for i in ix]);A=np.array([cv2.resize(d['A'][i],(N,N),interpolation=cv2.INTER_AREA) for i in ix])[...,None]
    c=np.where(A>.02,F/np.maximum(A,.02),.6);D=-np.log(np.clip(c,0,1)**2.2*(1-lo)+lo)*amp
    y,x=np.mgrid[0:N,0:N];r=np.hypot(x-N/2+.5,y-N/2+.5)/(N/2);w=np.sqrt(np.clip(1-r*r,0,1))[None,...,None]*0+(r<.97)[None,...,None]
    s=(D*A*w).sum((1,2));a=((1-A)*w).sum((1,2));t=w.sum();
    if mid is None:mid=np.median(s+a*.95,axis=0)/t
    b=(mid*t-s)/a;b=np.clip(b,.12,2.3);print('まわりの濃さ',b.min(0).round(2),b.max(0).round(2),'なか',np.round(mid,2))
    return (D*A+b[:,None,None]*(1-A)).astype(np.float32),A.astype(np.float32),b
def solve2(D,A,V,N,lg,it,bw=.35,v0=None,cap=9.):
    P=D.shape[1];y,x=np.mgrid[0:P,0:P];r=np.hypot(x-P/2+.5,y-P/2+.5)/(P/2);w=np.clip((.97-r)/.06,0,1)[None,...,None]*(bw+(1-bw)*A);w=w.astype(np.float32);At=lg+D
    R=np.linalg.norm(np.stack(np.mgrid[0:N,0:N,0:N])-N/2+.5,axis=0)/(N/2);sup=(R<.985)[...,None].astype(np.float32);sh=(np.where(R<.985,1/np.sqrt(np.maximum(1-R*R,.03)),0)[...,None]*np.ones(3)).astype(np.float32);v=(sh*(At*w).sum((0,1,2))/(fwd(sh,V,P)*w).sum((0,1,2))).astype(np.float32)
    v=v if v0 is None else v0.astype(np.float32).copy();one=np.broadcast_to(w,D.shape).astype(np.float32).copy();C=sup/np.maximum(adj(fwd(sup*np.ones(3,np.float32),V,P)*one,V,N),1);y0=v.copy();t0=1;tm=time.time()
    for i in range(it):
        E=fwd(y0,V,P)-At;g=adj((E*w).astype(np.float32),V,N);nv=np.clip(y0-g*C,0,cap);t1=(1+np.sqrt(1+4*t0*t0))/2;y0=np.maximum(nv+(t0-1)/t1*(nv-v),0).astype(np.float32);v=nv.astype(np.float32);t0=t1
        if i%20==19:print(i+1,'ずれ',np.sqrt((E*E*w).sum()/(w.sum()*3)).round(3),int(time.time()-tm),'秒',flush=True)
    return v
def assign(D,V,must=(0,),n=14,it=40000,seed=1,lg=0):
    """どの向きにどの物を置くと、たがいに邪魔をしないか。粗い絵の、立体に入りきらない残りを、置きかえながら減らす。D: 候補の濃さ M,P,P,3(左右の裏がえしも候補)"""
    K=len(V);M=len(D);t=np.array([cv2.resize(x,(n,n),interpolation=cv2.INTER_AREA) for x in D]);t=np.stack([t,t[:,:,::-1]]).reshape(2*M,n*n,3)
    y,x=np.mgrid[0:n,0:n];w=(np.hypot(x-n/2+.5,y-n/2+.5)<n/2*.97).ravel();t=t*w[None,:,None];t-=t.sum(1,keepdims=True)/w.sum()*w[None,:,None]
    N=n+2;q=np.linalg.norm(np.stack(np.mgrid[0:N,0:N,0:N])-N/2+.5,axis=0)<n/2;ids=np.argwhere(q);R=[]
    for s in range(0,len(ids),3):
        v=np.zeros((N,N,N,3),np.float32)
        for c,i in enumerate(ids[s:s+3]):v[tuple(i)+(c,)]=1
        # n×n で撮る
        R.append(fwd(v,V,n).reshape(-1,3)*np.tile(w,K)[:,None])
    A=np.concatenate(R,1)[:,:len(ids)];U,S,_=np.linalg.svd(A,full_matrices=False);U=U[:,S>S[0]*.02].astype(np.float32).reshape(K,n*n,-1);print('自由度',U.shape[2],'/',K*w.sum())
    rs=np.random.RandomState(seed);cur=list(must)+[i for i in rs.permutation(M) if i not in must][:K-len(must)];rs.shuffle(cur);cur=np.array(cur)
    E=(t**2).sum((1,2));c=lambda i,k:t[i].T@U[k]
    Z=sum(c(cur[k],k) for k in range(K));f=E[cur].sum()-(Z**2).sum();f0=f;best=(f,cur.copy());rel=lambda f,cu:f/E[cu].sum()
    J=f/E[cur].sum();J0=J;best=(J,cur.copy())
    for s in range(it):
        T=.004*(1-s/it)**2;k=rs.randint(K);u=rs.rand();nx=cur.copy()
        if u<.15:nx[k]=(cur[k]+M)%(2*M);ch=[k]
        elif u<.5 and M>K:
            o=rs.randint(2*M)
            if o%M in cur%M or cur[k]%M in must:continue
            nx[k]=o;ch=[k]
        else:
            j=rs.randint(K)
            if j==k:continue
            nx[k],nx[j]=cur[j],cur[k];ch=[k,j]
        Z2=Z+sum(c(nx[q],q)-c(cur[q],q) for q in ch);J2=1-(Z2**2).sum()/E[nx].sum()
        if J2<J or rs.rand()<np.exp((J-J2)/max(T,1e-9)):cur,Z,J=nx,Z2,J2
        if J<best[0]:best=(J,cur.copy())
    print('入りきらない割合',round(float(J0),3),'→',round(float(best[0]),3));return best[1]

def nuki():
    """撮った二枚(うしろが黒と緑)から、物だけを抜く"""
    L=json.load(open(O+'list.json'));N=240;Fs=[];As=[];nm=[]
    for m in L:
        a=cv2.imread(f'{O}src/{m}_a.png').astype(np.float32);b=cv2.imread(f'{O}src/{m}_b.png').astype(np.float32);d=(b-a)[:,:,1];al=np.clip(1-d/d[2,2],0,1);al=np.clip((al-.12)/.8,0,1)
        n,lab,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));
        ys,xs=np.where(al>.5);cy,cx=(ys.min()+ys.max())/2,(xs.min()+xs.max())/2;r=np.hypot(ys-cy,xs-cx).max()*1.1
        M=np.float32([[N/2/r,0,N/2-cx*N/2/r],[0,N/2/r,N/2-cy*N/2/r]]);s=max(.01,r*2/N*.45)
        w=lambda q:cv2.warpAffine(cv2.GaussianBlur(q,(0,0),s),M,(N,N),flags=cv2.INTER_LINEAR)
        A=w(al);F=w(a/255*al[...,None]);Fs.append(F);As.append(A);nm.append(m)
    np.savez(O+'targets.npz',names=nm,F=np.array(Fs,np.float32),A=np.array(As,np.float32))

def michi(a):
    """向きをめぐる順。なるべく遠まわりしない"""
    X=np.array([basis(*q)[6:] for q in a]);n=len(a);o=list(range(n));D=np.arccos(np.clip(X@X.T,-1,1));f=lambda o:sum(D[o[i],o[(i+1)%n]] for i in range(n));b=f(o);rs=np.random.RandomState(0)
    for _ in range(40):
        c=list(rs.permutation(n)) if _ else o[:];g=1
        while g:
            g=0
            for i in range(n-1):
                for j in range(i+1,n):
                    p=c[:i]+c[i:j+1][::-1]+c[j+1:]
                    if f(p)<f(c)-1e-6:c=p;g=1
        if f(c)<b:b=f(c);o=c
    return o
def oku(v,dirs,o,names,lg,cap,out):
    """見る側へ渡す形で置く"""
    p=michi(dirs);z=[names[o[i]] for i in p].index('ki') if 'ki' in names[list(o)] else 0;p=p[z:]+p[:z];q=np.clip(np.round(v[...,::-1]/cap*255),0,255).astype(np.uint8)
    open(out+'/tama.bin','wb').write(gzip.compress(q.tobytes(),9,mtime=0));json.dump(dict(N=len(v),cap=cap,lg=lg,dirs=[[round(float(x),5) for x in dirs[i]] for i in p]),open(out+'/tama.json','w'));return q,p
if __name__=='__main__':
    # python3 tagen.py [物の数] [立体の細かさ] [まわす回数] [置く所]
    K,N,it=[int(x) for x in sys.argv[1:4]];out=sys.argv[4] if len(sys.argv)>4 else O;lg,cap=16.,1.25;nuki();d=np.load(O+'targets.npz');nm=d['names'];use=[i for i in range(len(nm)) if nm[i] not in {'crew_rooster','sal_wagtail','m_mid1','kbox','lamp','stove'}];m=len(use)
    P=N*3//2;D,A,b=targets(d,use,P,amp=1.15);a=dirs(K);V=np.array([basis(*q) for q in a],np.float32);o=assign(D,V);f=o>=m;D=D[o%m];A=A[o%m];D[f]=D[f][:,:,::-1];A[f]=A[f][:,:,::-1]
    sm=lambda x:np.array([cv2.resize(q,(N,N),interpolation=cv2.INTER_AREA).reshape(N,N,-1) for q in x])
    # 画素の間もきれいにするため、しあげは立体の 1.5 倍細かい光で合わせる
    v=solve2(sm(D),sm(A),V,N,lg,it,cap=cap);v=solve2(D,A,V,N,lg,it//2,v0=v,cap=cap);q,p=oku(v,a,[use[i%m] for i in o],nm,lg,cap,out);I=show(fwd(np.ascontiguousarray(q[...,::-1]*np.float32(cap/255)),V,N),lg);cv2.imwrite(O+'narabi.jpg',sheet(I[p],6 if K<40 else 8));np.savez(O+'kotae.npz',v=v,dirs=a,names=nm[[use[i%m] for i in o]],jun=p)
