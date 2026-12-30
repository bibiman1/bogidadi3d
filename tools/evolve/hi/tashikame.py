# たしかめ。解いた時とは別の計算(升を三倍に細かくし、となりへ順に着く早さを、早い順でなく四方からの掃きで、変わらなくなるまで求める)で、
# ページに置いた kami.bin から組みなおし、時刻 1 の形を手本とくらべる(重なり = 両方が燃えた所 / どちらかが燃えた所。蛾は残った所で数える)
# くらべる相手: 火をつける所をかえる、紙を上下左右に返す、燃えにくさの升をでたらめにまぜる。 python3 tashikame.py 手本の所 now/g022/kami.bin
import numpy as np, sys, subprocess, os, tempfile
d,f=sys.argv[1:]; W,H=360,432; b=open(f,"rb").read(); a,c=np.frombuffer(b[:8],"<f4"); S=a*np.exp(c*np.frombuffer(b[8:],"u1").astype(float)).reshape(2,H,W)
C=r'''
#include <math.h>
void haku(double*T,double*X,double*Y,int W,int H){double m=1;while(m>1e-9){m=0;for(int q=0;q<4;q++)for(int j=0;j<H;j++)for(int i=0;i<W;i++){int x=q&1?W-1-i:i,y=q&2?H-1-j:j,k=y*W+x;
double a=fmin(x?T[k-1]:1e9,x<W-1?T[k+1]:1e9),b=fmin(y?T[k-W]:1e9,y<H-1?T[k+W]:1e9),z=X[k],w=Y[k],t;if(a>9e8&&b>9e8)continue;if(a+z<=b)t=a+z;else if(b+w<=a)t=b+w;else{double P=1/(z*z),Q=1/(w*w),A=P+Q,B=P*a+Q*b,C=P*a*a+Q*b*b-1;t=(B+sqrt(fmax(0,B*B-A*C)))/A;}if(t<T[k]){m=fmax(m,T[k]-t);T[k]=t;}}}}'''
t=tempfile.mkdtemp(); open(t+"/h.c","w").write(C); subprocess.check_call(["gcc","-O2","-shared","-fPIC",t+"/h.c","-lm","-o",t+"/h.so"])
import ctypes; L=ctypes.CDLL(t+"/h.so"); P=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_double))
def moyasu(S,hi,z):
    X,Y=[np.repeat(np.repeat(s,z,0),z,1)/z for s in S]; X=np.ascontiguousarray(X); Y=np.ascontiguousarray(Y); h,w=X.shape; T=np.full((h,w),1e9)
    if hi is None: T[0]=T[-1]=0; T[:,0]=T[:,-1]=0
    else: y,x=np.mgrid[:h,:w]; T[((x//z)-int(hi[0]*W/100))**2+((y//z)-int(hi[1]*W/100))**2<=5]=0
    L.haku(P(T),P(X),P(Y),w,h); return T[z//2::z,z//2::z]
HI=dict(kitsune=(6,80),tokage=(72,79),tori=(50,34),ga=None); M={k:np.fromfile(f"{d}/{k}.f32","f4").reshape(H,W)>.5 for k in HI}
def nite(T,k,t=1): A,B=T<=t,M[k]; A,B=(~A,~B) if k=="ga" else (A,B); return (A&B).sum()/max(1,(A|B).sum())
ran=np.random.default_rng(1); p=ran.permutation(W*H); Z=S.reshape(2,-1)[:,p].reshape(2,H,W)
for k,h in HI.items():
    print(k,"同じ升 %.3f"%nite(moyasu(S,h,1),k),"三倍の升 %.3f(いちばん合う時刻 %.2f)"%max((nite(U,k,t),t) for U in [moyasu(S,h,3)] for t in np.arange(.6,1.2,.02)),"| 紙を返す %.3f"%nite(moyasu(S[:,::-1,::-1],h,1),k),"まぜる %.3f"%nite(moyasu(Z,h,1),k),"| ほかの火元",*["%.2f"%nite(moyasu(S,o,1),k) for n,o in HI.items() if n!=k], "でたらめな所 20 の、いちばんよい %.2f"%(max(nite(moyasu(S,(ran.uniform(5,95),ran.uniform(5,115)),1),k) for _ in range(20))),flush=True)
