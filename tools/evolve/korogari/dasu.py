# 育った道のいちばんよい物から、ページに置く石(角、三角、巻いた毛糸の筋、置き方)を作る。python3 dasu.py ishi-1.json 番 出力先
import sys, json; from kezuru import *; from scipy.spatial import ConvexHull

C=json.load(open(sys.argv[1])); C.sort(key=lambda c:-c.get("t",0)); c=C[int(sys.argv[2])]; out=sys.argv[3]; Ro=float(sys.argv[4]) if len(sys.argv)>4 else 1.1
x,y,dx,dy=curve(c["p"]); V,F=kezuru(dx,dy,c["s"],Ro); I=int(np.argmax(dy/np.hypot(dx,dy)))
H=ConvexHull(V); T=H.simplices.copy(); a,b,d=V[T[:,0]],V[T[:,1]],V[T[:,2]]; f=np.einsum("ij,ij->i",np.cross(b-a,d-a),(a+b+d))<0; T[f]=T[f][:,[0,2,1]]
n=-F[:,2]; json.dump(dict(V=V.round(5).ravel().tolist(),T=T.ravel().tolist(),n=n[::3].round(4).ravel().tolist(),R=F[I].round(8).ravel().tolist(),X0=round(x[I]*c["s"],6),Y0=round(y[I]*c["s"],6),P=round(2*np.pi*c["p"][12]*c["s"],6),k=0),open(out,"w"),separators=(",",":")); print(len(V),len(T),c["hon"])
