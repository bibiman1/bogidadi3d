# 別の計算で確かめる。氷の表だけから、光を三百万本、ななめ一本ずつの屈折(近道の式でなく、向きの計算)で机に落とす。python3 tashikame.py now/g017
import numpy as np,json,sys,gzip,os
from scipy.interpolate import RectBivariateSpline
from scipy.ndimage import gaussian_filter
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import e as E
d=sys.argv[1];J=json.load(open(d+'/koori.json'));K,M,W,D,n=[J[k] for k in('K','M','W','D','n')]
b=np.frombuffer(gzip.decompress(open(d+'/koori.bin','rb').read()),np.uint8);N=K*M*M;x=(b[:N].astype(np.int64)|b[N:].astype(np.int64)<<8).reshape(K,M,M);q=np.cumsum(np.cumsum(x,1),2)&65535
lo,hi=np.array(J['lo']),np.array(J['hi']);h=lo[:,None,None]+q*((hi-lo)/65535)[:,None,None]
c=(np.arange(M)+.5)/M*2*W-W;m=np.hypot(*np.meshgrid(c,c))<1;print('入れ物の中の氷で、表が上がった所',int((np.diff(h,axis=0)[:,m]>0).sum()),'/',int(m.sum()*(K-1)))
R=np.random.RandomState(1);S=3000000;r=np.sqrt(R.rand(S));a=R.rand(S)*2*np.pi;px,py=r*np.cos(a),r*np.sin(a)
def nageru(H,g=256):
    s=RectBivariateSpline(c,c,H);z=s(py,px,grid=False);gx=s(py,px,dy=1,grid=False);gy=s(py,px,dx=1,grid=False)
    N=np.stack([-gx,-gy,np.ones(S)]);N/=np.linalg.norm(N,axis=0);ci=N[2];k=1/n;ct=np.sqrt(1-k*k*(1-ci*ci));T=np.array([[0],[0],[-1]])*k+(k*ci-ct)*N
    x=px+T[0]*z/-T[2];y=py+T[1]*z/-T[2];o=T[:2]*n;oz=np.sqrt(1-(o**2).sum(0));x=x+o[0]/oz*D;y=y+o[1]/oz*D
    I,_,_=np.histogram2d(y,x,g,[[-E.L,E.L]]*2);return I/S
F=[]
for u in(0,.2,.32,.5,.6,.72,.85,.92,1):
    I=nageru(h[int(round(u*(K-1)))]);t=E.hikari(round(u*(K-1))/(K-1),256);A,B=[gaussian_filter(v,1.2) for v in(I,t)];w=nageru(h[-1]);C=gaussian_filter(w,1.2)
    print('u=%.2f 似かた %.2f(氷がないと %.2f)'%(u,np.corrcoef(A.ravel(),B.ravel())[0,1],np.corrcoef(C.ravel(),B.ravel())[0,1]));F.append(np.uint8(255*np.clip(A*65536/14,0,1)**.6))
Image.fromarray(np.hstack(F)).save('/tmp/k/tashi.png')
