import json,sys,subprocess,glob
from kezuru import *
C=[c for f in sorted(glob.glob("michi-*.json")) for c in json.load(open(f))]; C.sort(key=lambda c:-c["ten"]); print(len(C)); a,b=map(int,sys.argv[1:3]); out=[]
Rout=float(sys.argv[3]) if len(sys.argv)>3 else 1.12
for k in range(a,min(b,len(C))):
    c=C[k]; x,y,dx,dy=curve(c["p"]); I=int(np.argmax(dy/np.hypot(dx,dy))); V,F=kezuru(dx,dy,c["s"],Rout); out.append(dict(k=k,V=V.round(6).tolist(),R=F[I].ravel().tolist(),X0=x[I]*c["s"],Y0=y[I]*c["s"],x=(x*c["s"]).tolist(),y=(y*c["s"]).tolist(),P=2*np.pi*c["p"][12]*c["s"]))
json.dump(out,open(f"/tmp/taba{a}.json","w")); r=subprocess.run(["node","tamesu.js",f"/tmp/taba{a}.json"],capture_output=True,text=True); print(r.stderr[:500])
for l in r.stdout.splitlines():
    q=json.loads(l)
    if q["per"]>0: print(l,round(C[q["k"]]["L"],1),round(C[q["k"]]["D"],2))
