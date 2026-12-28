# 別の計算でのたしかめ。nami.js は一足とびの式。ここでは、同じ波の式を、千二百分の一秒ずつの小きざみ(速度ベルレ)で進める
import json,numpy as np
d=json.load(open("/tmp/ame.json"));W,H,T=d["W"],d["H"],d["T"];kx=2*np.pi*np.fft.fftfreq(W)[None];ky=2*np.pi*np.fft.fftfreq(H)[:,None];k2=kx**2+ky**2
g=d["gam"];w2=d["c"]**2*k2/(1+k2/d["k0"]**2);yy,xx=np.mgrid[:H,:W].astype(float);h=1/1200;L=sorted(d["L"],key=lambda p:p["t"])
# 粒は、k の式でなく、画面の上のくぼみ(丸い山の逆)として、じかに置く
u=np.zeros((H,W));v=np.zeros((H,W));j=0;F=np.fft.fft2;I=lambda z:np.fft.ifft2(z).real
A=lambda uh,vh:-(w2+g*g)*uh-2*g*vh
uh=F(u);vh=F(v)
for n in range(int(round(T/h))):
    t=n*h
    while j<len(L) and L[j]["t"]<=t+h/2:
        p=L[j];j+=1;dx=(xx-p["x"]+W/2)%W-W/2;dy=(yy-p["y"]+H/2)%H-H/2;z=-p["a"]*np.exp(-(dx**2+dy**2)/2/d["s"]**2);z-=z.mean();f=F(z);uh+=f;vh-=g*f
    vh+=h/2*A(uh,vh);uh+=h*vh;vh=(vh-h/2*(w2+g*g)*uh)/(1+h*g)
u=I(uh);c=lambda a,b:float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()))
q=lambda k:np.array(d[k]).reshape(H,W);print("小きざみの計算と、画面の計算",round(c(u,q("mie")),4),"小きざみの計算と、ほしい絵",round(c(u,q("hoshi")),4))
