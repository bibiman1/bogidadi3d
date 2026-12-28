# 固い玉の、見る向きごとの影(濃さの足し算)と、その逆
import numpy as np,ctypes,time,cv2,sys,os,subprocess
from ugoki import *
H=os.path.dirname(os.path.abspath(__file__));OKU='/tmp/w/';os.makedirs(OKU,exist_ok=True)
if not os.path.exists(OKU+'p.so'):subprocess.run(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC',H+'/p.c','-o',OKU+'p.so','-lm'],check=True)
L=ctypes.CDLL(OKU+'p.so');F=np.ctypeslib.ndpointer(np.float32,flags='C')
for f in(L.fwd,L.adj):f.argtypes=[ctypes.c_int]*3+[F,F,F]
def fwd(v,V,P):o=np.zeros((len(V),P,P),np.float32);L.fwd(len(v),len(V),P,v,V,o);return o
def adj(i,V,N):o=np.zeros((N,N,N),np.float32);L.adj(N,len(V),i.shape[1],np.ascontiguousarray(i,np.float32),V,o);return o
def view(ax,a):
    # 座標は (x,y,z)、ボリュームは [z,y,x]
    c,s=np.cos(a),np.sin(a)
    if ax==0:r=(c,0,-s);u=(0,1,0)
    elif ax==1:u=(1,0,0);r=(0,-c,-s)
    else:u=(0,0,1);r=(c,s,0)
    d=np.cross(r,u)  ;return np.r_[r,u,-d]
