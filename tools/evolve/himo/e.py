# 絵の手本。26×26 の升目に、橙(1)、白(2)、黒(3)、なし(0)。大きくかいて、升ごとの割合にする。python3 e.py で /tmp/look/tehon.png(左: 手本、右: 色の数をそろえた時の、いちばん近い絵)
# hiritsu(k) → (26,26,4) の割合。omosa → 目など、まちがえると困る升の重さ
import numpy as np
from PIL import Image,ImageDraw
N=26;Z=20;CO=[(96,150,150),(240,122,36),(250,244,228),(38,34,44)]
COUNT=(140,140,104) # どの絵も、橙、白、黒の玉の数はこれだけ
class P:
    def __init__(s): s.i=Image.new('L',(N*Z,N*Z),0);s.d=ImageDraw.Draw(s.i);s.w=np.ones((N,N))
    def e(s,x,y,a,b,c): s.d.ellipse([(x-a)*Z,(y-b)*Z,(x+a)*Z-1,(y+b)*Z-1],fill=c)
    def r(s,x,y,X,Y,c): s.d.rectangle([x*Z,y*Z,X*Z-1,Y*Z-1],fill=c)
    def p(s,q,c): s.d.polygon([(x*Z,y*Z) for x,y in q],fill=c)
    def me(s,x,y,X,Y,c,w=14): s.r(x,y,X,Y,c);s.w[y:Y,x:X]=w
def sakana():
    p=P();p.p([(16,13),(26,3.5),(24,13),(26,22.5)],3);p.p([(16,13),(23,8.5),(22,13),(23,17.5)],1)
    p.p([(6,8),(10,1),(17,3),(17,9)],3);p.p([(8,18),(11,24.5),(16,23),(14,17)],3)
    p.e(10.5,13,10.4,7.8,1);A=np.array(p.i);yy,xx=np.mgrid[0:N*Z,0:N*Z]/Z;b=((xx-10.5)/10.4)**2+((yy-13)/7.8)**2<1
    A[b&(yy>11.6+.03*(xx-10)**2)]=2;p.i=Image.fromarray(A);p.d=ImageDraw.Draw(p.i);p.e(5.5,11,2.6,2.6,2);p.p([(10.5,12.5),(16.5,11.5),(15,16.5)],1)
    p.me(3,9,8,13,2,2);p.me(5,10,7,12,3);return p
def neko():
    p=P();p.p([(20,24),(25,22),(25.5,13),(23,12),(22.5,19),(18,21)],3)
    p.e(12.5,19.5,8,6.5,2);p.p([(4,1),(4,9),(11,5)],1);p.p([(21,1),(21,9),(14,5)],3);p.e(12.5,8.5,9.3,6.7,2)
    A=np.array(p.i);yy,xx=np.mgrid[0:N*Z,0:N*Z]/Z;f=((xx-12.5)/9.3)**2+((yy-8.5)/6.7)**2<1
    A[f&(xx+ .5*yy<13.5)]=1;A[f&(xx-.5*yy>11.5)]=3;b=(((xx-12.5)/8)**2+((yy-19.5)/6.5)**2<1)&~f&(yy>13)
    A[b&(((xx-5)/5.5)**2+((yy-19)/5)**2<1)]=1;A[b&(((xx-19)/5)**2+((yy-18)/4)**2<1)]=1;p.i=Image.fromarray(A);p.d=ImageDraw.Draw(p.i)
    p.me(7,7,9,10,3);p.me(15,6,19,11,2,5);p.me(16,7,18,10,3);return p
def tori():
    p=P();p.p([(14,18),(19,16),(22,26),(17,26)],3);p.e(15,14,7,9,3);p.e(16,7.5,6,6,3)
    p.p([(12,3),(5,2.5),(1,6),(0,12),(3,11.5),(5,9),(12,10.5)],1);p.r(0,9,2,13,3);p.e(12.4,13,6,7,2);p.e(14.5,6.8,3.6,3.6,2);p.me(14,6,16,8,3)
    p.e(18.8,16,2.6,5,1);p.r(8,23,24,25,1);p.r(11,21.5,15,23.2,1);return p
def yuki():
    p=P();p.e(13,18.2,9.2,7.4,2);p.e(13,9.8,7.4,5.8,2);p.r(7.6,0,18.4,5,3);p.r(7.6,2.6,18.4,4.4,1);p.r(4,4.4,22,6.9,3)
    p.r(4,13,22,16.6,1);p.r(16,15,21,23.4,1);p.me(9,8,11,10,3);p.me(15,8,17,10,3);p.p([(11.8,9.8),(16,11.5),(11.8,13)],1);p.me(10,18,12,20,3);p.me(10,22,12,24,3)
    return p
def kitsune():
    p=P();p.p([(2,0),(1,12),(11,7)],3);p.p([(24,0),(25,12),(15,7)],3);p.p([(4.2,4.5),(4,10),(8,7)],1);p.p([(21.8,4.5),(22,10),(18,7)],1)
    p.p([(5,6),(21,6),(25.5,14),(13,25.5),(.5,14)],1);p.p([(.5,13),(8.5,11.5),(13,17),(17.5,11.5),(25.5,13),(25.5,14),(13,25.5)],2);p.r(12,8,14,17,1)
    p.me(6,11,9,14,3);p.me(17,11,20,14,3);p.me(11,21,15,24,3,8);return p
def roketto():
    p=P();p.p([(13,0),(20.2,6),(21,18),(5,18),(5.8,6)],2);p.p([(13,0),(17.6,5.4),(8.4,5.4)],3);p.p([(6.5,10),(1.5,16),(1.5,21.5),(6,18)],1);p.p([(19.5,10),(24.5,16),(24.5,21.5),(20,18)],1)
    p.e(13,10.5,3.9,3.9,3);p.e(13,10.5,2.2,2.2,1);p.r(8,17.2,18,18.8,3);p.p([(8,18.8),(18,18.8),(19,23),(16.5,22.5),(13,26),(9.5,22.5),(7,23)],1);return p
E_=[sakana,neko,tori,yuki,kitsune,roketto];NA=[f.__name__ for f in E_]
def hiritsu(k):
    p=E_[k]();a=np.array(p.i).reshape(N,Z,N,Z);return np.stack([(a==c).mean((1,3)) for c in range(4)],2),p.w
def nedan(k): # (26,26,4) その升をその色にした時の、まずさ
    f,w=hiritsu(k);m=f.max(2,keepdims=True);c=(m-f)*w[...,None];c[...,0]*=1.3
    # 絵から遠いよその升ほど、高い
    from scipy.ndimage import distance_transform_edt as dt
    c[...,1:]*=np.maximum(1,dt(f[...,0]>.5))[...,None];return c
def soroeru(c,n=COUNT): # 色の数をきめて、いちばん安いぬり方
    from scipy.optimize import linear_sum_assignment as ls
    q=c.reshape(-1,4);col=[1]*n[0]+[2]*n[1]+[3]*n[2]+[0]*(N*N-sum(n));i,j=ls(q[:,col]);r=np.zeros(N*N,int);r[i]=np.array(col)[j];return r.reshape(N,N),q[i,np.array(col)[j]].sum()
def nuru(a,z=9): return np.array(CO,np.uint8)[a].repeat(z,0).repeat(z,1)
if __name__=='__main__':
    R=[]
    for k in range(len(E_)):
        f,w=hiritsu(k);a=f.argmax(2);b,s=soroeru(nedan(k));print(NA[k],[int((a==c).sum()) for c in range(1,4)],'そろえた時のまずさ',round(s,1));R.append(np.vstack([nuru(a),nuru(b)]))
    import os;os.makedirs('/tmp/look',exist_ok=True);Image.fromarray(np.hstack(R)).save('/tmp/look/tehon.png')
