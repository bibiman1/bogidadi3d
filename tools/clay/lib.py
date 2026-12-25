import json,sys,ctypes,os
from sdf import *
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt as edt
def lin(h): return (np.array([(h>>16)&255,(h>>8)&255,h&255])/255.)**2.2
_d=ctypes.CDLL('./dec.so').dec
def dec(V,N,C,X,T,n):
    T=np.ascontiguousarray(T,dtype=np.int32).copy();V=np.ascontiguousarray(V,F);c=np.ascontiguousarray(C,F);p=lambda a:a.ctypes.data_as(ctypes.c_void_p);m=_d(p(V),p(c),len(V),p(T),len(T),n);T=T[:m];u,i=np.unique(T,return_inverse=True);return V[u],N[u],C[u],X[u],i.reshape(-1,3)
class Mo(Model):
    # 大きさは自分で見つける。色は 0xRRGGBB か、位置から色を返す関数
    def a(s,f,col,h=.04,B=((-3,-.3,-3),(3,6,3)),rough=.8,em=0.,occ=True,jit=.05,mat=0,disp=0.):
        lo=np.array(B[0],float);hi=np.array(B[1],float)
        for _ in range(2):
            n=44;ax=[np.linspace(lo[i],hi[i],n,dtype=F) for i in range(3)];st=max((hi[i]-lo[i])/(n-1) for i in range(3));D=np.broadcast_to(f(np.meshgrid(*ax,indexing='ij',sparse=True)),(n,)*3);w=np.argwhere(D<st*1.1)
            if len(w)==0: raise Exception('empty part')
            l0,h0=lo.copy(),hi.copy()
            for i in range(3): lo[i]=max(l0[i],ax[i][w[:,i].min()]-st);hi[i]=min(h0[i],ax[i][w[:,i].max()]+st)
        lo-=h*2;hi+=h*2
        g=(lambda p:f(p)+ns(p,2.2)*disp) if disp else f
        s.add(g,tuple(lo),tuple(hi),h,lin(col) if isinstance(col,int) else col,rough,em,occ,jit,mat);return s
class Group:
    def __init__(s,name): s.n=name;s.o=[];s.m={}
    def save(s,name,M,tris,**k):
        V,N,C,X,T=dec(*M.build(**k),tris);lo=V.min(0);hi=V.max(0);S=float((hi-lo).max())
        B=np.zeros(len(V),dtype=[('p','<u2',4),('n','i1',4),('c','u1',4),('x','u1',4)]);B['p'][:,:3]=np.round((V-lo)/S*65535);B['n'][:,:3]=np.round(N*127);B['c'][:,:3]=np.round(np.sqrt(np.clip(C,0,1))*255);B['x']=np.round(np.clip(X,0,1)*255)
        s.m[name]=dict(lo=[round(float(v),5) for v in lo],hi=[round(float(v),4) for v in hi],s=S,nv=len(V),ni=T.size);s.o.append((name,B.tobytes(),T.astype(np.uint32 if len(V)>65535 else np.uint16)));print(s.n,name,len(V),len(T),flush=True)
    def write(s,out='/home/claude/v2/m/'):
        os.makedirs(out,exist_ok=True);o=0
        with open(out+s.n+'.bin','wb') as f:
            for n,a,b in s.o:
                b=b.tobytes();b+=b'\0'*(-len(b)%4);s.m[n]['v']=o;f.write(a);o+=len(a);s.m[n]['i']=o;f.write(b);o+=len(b)
        json.dump(s.m,open(out+s.n+'.json','w'),separators=(',',':'));print(s.n,o)
def text2d(t,size=.5,font='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',idx=0):
    # 文字を、うきぼりにするための距離に
    f=ImageFont.truetype(font,96,index=idx);b=f.getbbox(t);w,h=b[2]-b[0]+40,b[3]-b[1]+40;I_=Image.new('L',(w,h));ImageDraw.Draw(I_).text((20-b[0],20-b[1]),t,font=f,fill=255);a=np.array(I_)>127;d=(edt(~a)-edt(a)).astype(F);k=size/(h-40.)
    def g(x,y):
        X=np.clip(x/k+w/2,0,w-1);Y=np.clip(h/2-y/k,0,h-1);X,Y=np.broadcast_arrays(X,Y);return map_coordinates(d,[Y,X],order=1)*k+np.maximum(0,np.maximum(np.abs(x)-w*k/2,np.abs(y)-h*k/2))
    return g
def rot(p,c,ax,a):
    i,j=[(1,2),(2,0),(0,1)][ax];q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];s,k=np.sin(a),np.cos(a);u=q[i]*k+q[j]*s;v=-q[i]*s+q[j]*k;q[i]=u;q[j]=v;return q
def sh(p,c): return [p[i]-c[i] for i in range(3)]
def rep(d,*a): return d
def allu(L_):
    d=L_[0]
    for x in L_[1:]: d=np.minimum(d,x)
    return d
