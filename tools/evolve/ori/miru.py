# 折り方から穴を出して、手本とならべる。python3 miru.py 手本.txt 出す所.png 折り.txt ...
import sys, numpy as np
from PIL import Image, ImageDraw
def yomu(f):
    L=[list(map(float,l.split())) for l in open(f)]; return np.array(L[1:]),np.array(L[0][1:])
def ana(L,p,PW,PH):
    S=np.array([p])
    for c,s,d in L[::-1]:
        q=S@[c,s]-d; S=S[q>=0]; q=S@[c,s]-d; S=np.r_[S,S-2*q[:,None]*np.array([[c,s]])]
    return S[(abs(S[:,0])<PW)&(abs(S[:,1])<PH)]
if __name__=='__main__':
    t=open(sys.argv[1]).read().split(); PW,PH=float(t[1]),float(t[2]); T=np.array(t[3:],float).reshape(-1,3); z=170
    w,h=int(2*PW*z),int(2*PH*z); n=len(sys.argv)-3; I=Image.new('RGB',(w*n+4*n,h),'#444')
    for i,f in enumerate(sys.argv[3:]):
        L,p=yomu(f); J=Image.new('RGB',(w,h),'#0c1230'); d=ImageDraw.Draw(J)
        for x,y in ana(L,p,PW,PH): X,Y=(x+PW)*z,(PH-y)*z; d.ellipse((X-3.5,Y-3.5,X+3.5,Y+3.5),fill='#ffd98a')
        I.paste(J,(i*(w+4),0))
    I.save(sys.argv[2])
