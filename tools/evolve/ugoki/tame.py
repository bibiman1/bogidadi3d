# 解いた計算とは別の道(箱ごと回して、たてに足す)で、解く時に使っていない角度の影を作り、ねらった形との重なりを測る
import numpy as np
from scipy.ndimage import affine_transform
from ugoki import neko,sakana
from toku import view
N=160;v=[np.load(f'/tmp/w/d{i}_160.npy') for i in(0,1)];c=(N-1)/2
def kage(v,W):
    # out[k,j,i]: i=右 j=下 k=奥。入力は z,y,x
    r,u,d=W[:3],W[3:6],W[6:];M=np.stack([d[::-1],-u[::-1],r[::-1]],1);return affine_transform(v,M,offset=np.full(3,c)-M@np.full(3,c),order=1).sum(0)
def iou(p,m):
    y,x=np.mgrid[0:N,0:N];ok=np.hypot(x-c,y-c)<N/2*.95;a=(p>7.9)&ok;b=(m>.5)&ok;return (a&b).sum()/(a|b).sum()
rng=np.random.default_rng(1)
for ax,f in((0,neko),(1,sakana)):
    U=rng.uniform(.1,.9,24);s=[iou(kage(v[ax],view(ax,np.pi*u)),f(u,N)) for u in U];wrong=[iou(kage(v[ax],view(ax,np.pi*u)),f((u+.5/5*.82/1)%1 if u<.8 else u-.082,N)) for u in U]
    print(ax,'重なり 平均',np.mean(s).round(3),'最小',np.min(s).round(3),' 半歩ちがう形とくらべると',np.mean(wrong).round(3))
    bl=[(kage(v[1-ax],view(ax,np.pi*u))[8:-8,8:-8]>7.9).mean() for u in U];print('  もう片方のインクが、こく写る割合',np.mean(bl).round(3))
    for e in(1,2,4,8,16,40):
        q=[]
        for u in U[:10]:
            W=view(ax,np.pi*u);r,up,d=W[:3],W[3:6],W[6:];E=np.radians(e);q.append(iou(kage(v[ax],np.r_[r,up*np.cos(E)+d*np.sin(E),d*np.cos(E)-up*np.sin(E)]),f(u,N)))
        print('  見おろす',e,'度',np.mean(q).round(3))
# 影は、そのとき一歩のどこか。五歩ずつの動きの中で、ずらした形八つとくらべ、いちばん似ている物が、正しい所か
def ncc(a,b):a=a-a.mean();b=b-b.mean();return (a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum())
for ax,f in((0,neko),(1,sakana)):
    hit=0;n=0
    for u in rng.uniform(.2,.8,30):
        p=kage(v[ax],view(ax,np.pi*u));cy=.82/5;S=[ncc(p,f(u+(j-4)/8*cy,N)) for j in range(8)];hit+=abs(int(np.argmax(S))-4)==0;n+=1
    print(ax,'一歩の八つの形から、正しい一つがいちばん似ていた',hit,'/',n)
