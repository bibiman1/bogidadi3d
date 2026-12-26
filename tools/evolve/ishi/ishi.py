# 絵(一筆ずつの線)を渡すと、「平らな机に置くだけで、ひとりでに転がって、それを書いて、止まる石」の形を返す
# python3 ishi.py 下がる量 一つにためす数 → /tmp/ishi/s番号.json(どの筆をどの石に持たせるかは kumi.json。[絵, 筆, 大きさ])
import numpy as np,ctypes,subprocess,os,sys,json,time
from scipy.interpolate import CubicSpline
from scipy.spatial import ConvexHull,HalfspaceIntersection
H=os.path.dirname(os.path.abspath(__file__));O='/tmp/ishi/';os.makedirs(O,exist_ok=True)
subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC',H+'/sagasu.c','-o',O+f's{os.getpid()}.so','-lm'],check=True)
L=ctypes.CDLL(O+f's{os.getpid()}.so');os.remove(O+f's{os.getpid()}.so');F=np.ctypeslib.ndpointer(np.float64,flags='C');L.haba.restype=ctypes.c_double;L.haba.argtypes=[ctypes.c_int,F,F,ctypes.c_double,ctypes.c_double,ctypes.c_void_p]
sys.path.insert(0,H);import moji
R=1.4
def sen(p,k=40):
    p=np.array(p,float)
    if len(p)==2:return p[0]+(p[1]-p[0])*np.linspace(0,1,k)[:,None]
    t=np.r_[0,np.cumsum(np.sqrt(np.hypot(*np.diff(p,axis=0).T)))];cl=np.allclose(p[0],p[-1]);return CubicSpline(t,p,bc_type='periodic' if cl else 'natural')(np.linspace(0,t[-1],k*2))
def sagasu(st,big=3.4,drop=.05,it=2000000,seed=0,w0=.22):
    s=[sen(p,12 if len(p)==2 else 30) for p in st];n=np.array([len(p) for p in s],np.int32);p=np.ascontiguousarray(np.concatenate(s));x=ctypes.create_string_buffer(L.xsize())
    L.sagasu.restype=ctypes.c_double;D=ctypes.c_double;J=L.sagasu(len(s),n.ctypes.data_as(ctypes.c_void_p),p.ctypes.data_as(ctypes.c_void_p),D(big),D(drop),D(R),D(w0),ctypes.c_long(it),seed,x);return x,J
def michi(x,ds):
    c=np.zeros((4096,2));d=np.zeros(4096);k=np.zeros(4096,np.int32);v=lambda a:a.ctypes.data_as(ctypes.c_void_p);m=L.michi_out(x,ctypes.c_double(ds),v(c),v(d),v(k));return c[:m].copy(),d[:m].copy(),k[:m].copy()
def katachi(x):
    """見つけた道から、石の角(かど)の点を作る"""
    c,d,ink=michi(x,.012);M=len(c);o=np.zeros((M,14));L.haba(M,c,d,R,.3,o.ctypes.data_as(ctypes.c_void_p));w=np.minimum(o[:,9],o[:,10])
    # 石 = 「道のどの時も、面が芯から d の高さで机に接する」平らな面をぜんぶ当てて、けずり残った所
    n=o[:,:3];X=o[:,6:9];g=np.arange(1500)+.5;ph=np.arccos(1-2*g/1500);th=np.pi*(1+5**.5)*g;u=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1);u=u[((u*R)@n.T-d).max(1)<R*.12]
    P=HalfspaceIntersection(np.c_[np.r_[n,u],-np.r_[d,np.full(len(u),R)]],np.zeros(3)).intersections;P=P[np.isfinite(P).all(1)&(np.linalg.norm(P,axis=1)<R*1.1)];_,q=np.unique(P.round(4),axis=0,return_index=True);P=P[q]
    h=ConvexHull(P);P=P[h.vertices];h=ConvexHull(P);T=h.simplices.copy();N=h.equations[:,:3];f=(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])*N).sum(1)<0;T[f]=T[f][:,::-1]
    return dict(c=c,d=d,ink=ink,w=w,P=P,T=T,X=X,n=n)
def tsukuru(a):
    """石ひとつ。物理に形だけを渡して、最後まで書けるまで、種を変えてさがしなおす"""
    no,nm,g,big,drop,it=a;col=moji.IRO.get(nm,[0]*9);f=O+f's{no}.json';lg=[]
    ctypes.c_int.in_dll(L,'FW').value=int(nm=='ki')
    for seed in range(5):
        x,J=sagasu([moji.E[nm][i] for i in g],big,drop,int(it),seed);k=katachi(x);w=k['w']
        json.dump(dict(nm=nm,g=g,big=big,P=k['P'].round(5).tolist(),T=k['T'].tolist(),ink=[[*map(lambda v:round(float(v),5),p),(-1 if i<0 else col[g[i]])] for p,i in zip(k['X'],k['ink'])],c=k['c'].round(4).tolist(),d=k['d'].round(5).tolist(),w=w.round(4).tolist()),open(f,'w'))
        r=subprocess.run(['node',H+'/tamesu.js',f's{no}'],capture_output=True,text=True).stdout.strip();lg.append(f'{nm}{g} 種{seed} 幅の最小 {w.min():.3f} 角 {len(k["P"])} | {r}')
        if float(r.split('書けた割合 ')[1].split()[0])>.995:break
    return '\n'.join(lg)
if __name__=='__main__':
    # 今の代は python3 ishi.py .05 4e5(ふたつの頭で十分ほど)
    from multiprocessing import Pool
    drop,it=map(float,sys.argv[1:3]);KU=json.load(open(H+'/kumi.json'))
    with Pool(2) as p:
        for r in p.imap(tsukuru,[(n,nm,g,big,drop,it) for n,(nm,g,big) in enumerate(KU)]):print(r,flush=True)
