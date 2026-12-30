# 道 → 石。芯に接する平たい面で、道がふれる向きを全部そぎおとす。残った凸の形の角(かど)を返す
import numpy as np
from scipy.spatial import HalfspaceIntersection, cKDTree
from michi import *
def fib(n):
    i=np.arange(n)+.5; z=1-2*i/n; a=np.pi*(1+5**.5)*i; r=np.sqrt(1-z*z); return np.c_[r*np.cos(a),r*np.sin(a),z]
def frames(dx,dy,s):
    R=np.eye(3); F=[]; h=2*np.pi/N
    for i in range(N):
        F.append(R.copy()); j=(i+1)%N; mx=(dx[i]+dx[j])/2*h*s; my=(dy[i]+dy[j])/2*h*s; th=np.hypot(mx,my); k,l=-my/th,mx/th; a,b=np.sin(th),np.cos(th)
        R=np.array([[b+k*k*(1-b),k*l*(1-b),l*a],[k*l*(1-b),b+l*l*(1-b),-k*a],[-l*a,k*a,b]])@R
    return np.array(F)
def kezuru(dx,dy,s,Rout=1.12,step=1,nf=900):
    F=frames(dx,dy,s); n=-F[:,2]; A=n[::step]; B=fib(nf)*1.0
    H=np.r_[np.c_[A,-np.ones(len(A))],np.c_[B,-Rout*np.ones(nf)]]
    V=HalfspaceIntersection(H,np.zeros(3)).intersections; V=V[np.linalg.norm(V,axis=1)<Rout*1.05]
    k=np.unique(np.round(V/.002).astype(int),axis=0,return_index=True)[1]; return V[k],F
