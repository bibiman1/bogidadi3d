# 手: 六つの物の、らくがきを、毎回ちがう形で描く(おぼえさせる用)。箱は 0..1、下が +
import numpy as np
NA=["ki","sakana","kasa","ie","hoshi","tsuki"]
def arc(cx,cy,rx,ry,a,b,n=26): t=np.linspace(a,b,n); return np.c_[cx+rx*np.cos(t),cy+ry*np.sin(t)]
def kaku(k,r):
    u=r.uniform; P=np.pi; S=[]
    L=lambda *p:S.append(np.array(p,float))
    if k==0:
        ry=u(.2,.34); p=u(2,3.2); t=np.linspace(0,2*P,40); f=lambda v:np.sign(v)*np.abs(v)**(2/p)
        o=np.c_[.5+.45*f(np.cos(t)),.5+ry*f(np.sin(t))]; b=u(0,.45); o[:,1]=np.where(o[:,1]>.5,.5+(o[:,1]-.5)*(1-b),o[:,1]); S.append(o)
        e=u(.07,.26); y=.5-u(-.02,.13); d=u(.004,.03)
        for s in(-1,1): S.append(arc(.5+s*e,y,d,d*u(.8,1.5),0,2*P,7))
        w=u(.05,.12); z=y+u(.05,.15); L([.5-w,z+u(-.02,.02)],[.5+w,z+u(-.02,.02)])
    elif k==1:
        ry=u(.15,.31); rx=u(.27,.35); s=r.choice([-1,1]); c=.5-s*(.45-rx); q=u(.6,1.)
        t=np.linspace(0,2*P,34); o=np.c_[c+s*-rx*np.cos(t),.5+ry*np.sign(np.sin(t))*np.abs(np.sin(t))**q]; S.append(o)
        x=c+s*rx*u(.86,1); T=.5+s*.45; h=u(.12,.24); m=T-s*u(0,.12); L([x,.5],[T,.5-h],[m,.5],[T,.5+h],[x,.5])
        d=u(.004,.035); S.append(arc(c-s*rx*u(.45,.7),.5-ry*u(0,.35),d,d,0,2*P,7))
        if u()<.4: S.append(arc(c-s*rx*.2,.5,.05,ry*.6,-P/2,P/2,9))
        if u()<.35: L([c-.08,.5-ry],[c+u(-.05,.05),.5-ry-u(.05,.12)],[c+.1,.5-ry*.95])
    elif k==2:
        w=u(.36,.47); h=u(.25,.45); y=u(.42,.55); S.append(arc(.5,y,w,h,P,2*P,24) if u()<.85 else np.array([[.5-w,y],[.5,y-h],[.5+w,y]]))
        n=r.integers(2,6); d=u(0,.07)
        S.append(np.concatenate([arc(.5-w+w*(2*i+1)/n,y,w/n,d,P,2*P,7) for i in range(n)]))
        g=u(.03,.09)*r.choice([-1,1]); b=u(.82,.92); t0=y-h if u()<.4 else y-d; S.append(np.concatenate([[[.5,t0],[.5,b]],arc(.5+g,b,abs(g),abs(g)*u(.8,1.3),P if g>0 else 0,0 if g>0 else P,9)]))
        if u()<.45:
            for s in(-1,1): S.append(np.c_[.5+s*w*u(.3,.5)*np.sin(np.linspace(0,P/2,8)),y-h*np.cos(np.linspace(0,P/2,8))])
    elif k==3:
        w=u(.28,.42); e=u(0,.09); y=u(.33,.5); t=u(.05,.16); b=u(.85,.95); f=u(0,.26) if u()<.35 else 0
        L([.5-w-e,y],[.5-f,t],[.5+f,t],[.5+w+e,y]); L([.5-w-e,y],[.5+w+e,y]) if u()<.75 else 0; L([.5-w,y],[.5-w,b],[.5+w,b],[.5+w,y])
        if u()<.85: x=.5+u(-.7,.45)*w; q=w*u(.35,.55); z=b-u(.17,.3); L([x,b],[x,z],[x+q,z],[x+q,b])
        if u()<.6: x=.5+u(-.7,.3)*w; q=u(.1,.17); z=y+u(.05,.12); L([x,z],[x+q,z],[x+q,z+q],[x,z+q],[x,z])
        if u()<.3: x=.5+w*.5; L([x,y-.12],[x,t],[x+.09,t],[x+.09,y-.03])
    elif k==4:
        a=np.arange(10)*P/5-P/2; q=u(.36,.6); R=np.where(np.arange(10)%2==0,.47,.47*q)*u(.9,1.1,10)
        v=np.c_[.5+R*np.cos(a),.53+R*np.sin(a)]; S.append(np.r_[v,v[:1]] if u()<.6 else v[[0,4,8,2,6,0]])
    else:
        s=r.choice([-1,1]); A=u(1.0,2.2); R=.45/np.sin(min(A,P/2)); o=arc(0,0,R,R,P-A,P+A,24); q=o[-1]; j=u(.25,.75)*(q[0]+R)*1.0
        d=-R+j; hh=abs(q[1]); X=q[0]; b=X-d; t=np.linspace(-1,1,20); i=np.c_[X-b*(1-t**2)**u(.5,1),-hh*t*-1]; S+= [o,i[::-1] if abs(i[0,1]-o[-1,1])<1e-6 else i]
        for z in S: z[:,0]*=s
        m=np.concatenate(S); c=(m.max(0)+m.min(0))/2; S[:]=[z-c+.5 for z in S]
    return S
def fure(S,r): # 手のゆれ
    a=np.concatenate(S); c=(a.max(0)+a.min(0))/2; t=r.normal(0,.09); M=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])@np.array([[r.uniform(.85,1.12),r.normal(0,.07)],[0,r.uniform(.85,1.12)]]); f=r.uniform(2,9,(3,2)); p=r.uniform(0,6.3,(3,2)); g=r.uniform(0,.010)
    o=[]
    for s in S:
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]; n=max(2,int(d[-1]/.03)); q=np.linspace(0,d[-1],n); z=np.c_[np.interp(q,d,s[:,0]),np.interp(q,d,s[:,1])]; w=sum(np.c_[np.sin(f[i,0]*z[:,1]*4+p[i,0]),np.sin(f[i,1]*z[:,0]*4+p[i,1])] for i in range(3))
        o.append((z-c)@M.T+.5+g*w)
    return o
def tsubu(S,ox,oy,sz,G,step=2.2,sig=1.6): # 線 → 小石 → 水をおす重さの地図(ぜんぶ足すと 1)
    im=np.zeros((G,G),np.float32); n=0
    for s in S:
        z=np.asarray(s,float)*sz+[ox,oy]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(z,axis=0).T))]; m=max(1,int(round(d[-1]/step))); q=np.linspace(0,d[-1],m+1)
        for x,y in zip(np.interp(q,d,z[:,0]),np.interp(q,d,z[:,1])):
            i,j=int(round(x)),int(round(y)); 
            if 5<=i<G-5 and 5<=j<G-5:
                a=np.arange(-5,6); im[j-5:j+6,i-5:i+6]+=np.outer(np.exp(-(j+a-y)**2/2/sig**2),np.exp(-(i+a-x)**2/2/sig**2)); n+=1
    return im/max(im.sum(),1e-9)
def e(S,r,G=88,yure=1):
    sz=r.uniform(57,70); return tsubu(S,(G-sz)/2+yure*r.uniform(-5,5),(G-sz)/2+yure*r.uniform(-5,5),sz,G)
