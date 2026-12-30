# 計算の上でよい道でなく、ほんとうに転がして、三つがぶつからない道を育てる。python3 sodateru.py 種 秒 Rout
import subprocess; from michi import *; import michi; from kezuru import *
seed=int(sys.argv[1]); sec=float(sys.argv[2]); Ro=float(sys.argv[3]); r=np.random.default_rng(seed); T0=time.time(); michi.DM=2.0
def taba(C,fn,Rout=None):
    out=[]
    for k,c in enumerate(C):
        x,y,dx,dy=curve(c["p"]); I=int(np.argmax(dy/np.hypot(dx,dy))); V,F=kezuru(dx,dy,c["s"],Rout or Ro); out.append(dict(k=k,V=V.round(6).tolist(),R=F[I].ravel().tolist(),X0=x[I]*c["s"],Y0=y[I]*c["s"],P=2*np.pi*c["p"][12]*c["s"]))
    json.dump(out,open(fn,"w"))
def tamesu(C):
    fn=f"/tmp/sd{seed}.json"; taba(C,fn); o=subprocess.run(["node","junkan.js",fn],capture_output=True,text=True).stdout
    for l in o.splitlines():
        q=json.loads(l); c=C[q["k"]]; c["hon"]=q; c["t"]=min(q["D"],2.45)-.6*max(0,abs(q["nagare"])-.15)-.003*max(0,q["T"]-110)
    return [c for c in C if "t" in c]
if __name__=="__main__":
    import glob
    try: pool=json.load(open(sys.argv[4])); [c.pop("t",0) for c in pool]; pool=tamesu(pool)
    except IndexError:
        C=[c for f in sorted(glob.glob("michi-1*.json")) for c in json.load(open(f))]; C=[c for c in C if c["ten"]>.35]; r.shuffle(C); pool=tamesu(C[:300])
    g=0
    while time.time()-T0<sec:
        pool.sort(key=lambda c:-c["t"]); pool=pool[:40]; g+=1; N1=[]
        if g%4==1: print(int(time.time()-T0),g,[round(c["t"],3) for c in pool[:3]],pool[0]["hon"],flush=True); json.dump(pool,open(f"ishi-{seed}.json","w"))
        while len(N1)<30:
            i=int(len(pool)*r.random()**1.5); j,k=r.integers(len(pool),size=2); p=np.array(pool[i]["p"])+(np.array(pool[j]["p"])-np.array(pool[k]["p"]))*r.uniform(0,.7)*(r.random()<.7)+r.normal(size=13)*r.choice([.002,.01,.03]); p/=p[0]; c=hyoka(p)
            if c and c["q"]>.3 and c["slope"]>.1: c=hyoka(p,ph) 
            else: continue
            if c: N1.append(c)
        pool+=tamesu(N1)
