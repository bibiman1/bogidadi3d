# 石の表の、毛糸の巻き目。道がふれる筋にそって糸を巻く。python3 maku.py ishi.json ito.webp
import json,sys,numpy as np; from PIL import Image
q=json.load(open(sys.argv[1])); n=np.array(q["n"]).reshape(-1,3); k=np.arange(len(n)); m=np.array([np.interp(np.linspace(0,len(n),960,endpoint=False),np.append(k,len(n)),np.append(n[:,c],n[0,c])) for c in range(3)]).T; m/=np.linalg.norm(m,axis=1)[:,None]
t=np.roll(m,-1,0)-np.roll(m,1,0); t/=np.linalg.norm(t,axis=1)[:,None]; b=np.cross(m,t); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(m,axis=0),axis=1))])
W,H=1024,512; la=(np.arange(H)+.5)/H*np.pi; lo=(np.arange(W)+.5)/W*2*np.pi; X=np.stack([np.sin(la)[:,None]*np.cos(lo),np.sin(la)[:,None]*np.sin(lo),np.cos(la)[:,None]*np.ones(W)],-1).reshape(-1,3); I=np.concatenate([(x@m.T).argmax(1) for x in np.array_split(X,64)])
d=np.arcsin(np.clip((X*b[I]).sum(1),-1,1)); a=s[I]+(X*t[I]).sum(1); w=.125; f=(d/w+.5)%1-.5; j=np.floor(d/w+.5); g=np.sqrt(np.maximum(0,1-(f*2)**2)); tw=.5+.5*np.sin((a/.11+f*1.6+j*.37)*2*np.pi); v=(.28+.72*g)*(.8+.2*tw)*(1-.05*(j%2)); Image.fromarray((v.reshape(H,W)*255).astype("uint8")).save(sys.argv[2],quality=72)
