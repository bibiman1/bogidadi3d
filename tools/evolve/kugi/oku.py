# 釘の置き場所を決め、玉の打ち出す向きを、要るけたまで求める。python3 oku.py 種 → kugi.json
import math,random,sys,json,mpmath as mp
from e import E
R=float(sys.argv[3]) if len(sys.argv)>3 else .4;W,H=10,18 # 釘と玉の半径を足したもの、紙の半分
seed=int(sys.argv[1]) if len(sys.argv)>1 else 1;rnd=random.Random(seed)
UCHI=[["hoshi","sakana","ie","neko"],["hato","fune","kasa","tori"]] # ひと打ちごとの絵。上と下をかわるがわる
P0=(0.,19.2)
def dseg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])
pics=[]
for u in UCHI:
    for k,n in enumerate(u):
        pts=[];ix=[]
        for q in E[n]:
            if q not in pts:
                # ほとんど同じ角は、同じ釘
                m=[i for i,z in enumerate(pts)if math.dist(z,q)<.5]
                if m:ix.append(m[0]);continue
                pts.append(q)
            ix.append(pts.index(q))
        pics.append(dict(n=n,pts=pts,ix=ix,cy=-8.6 if k%2==0 else 8.2))
free=[(1.6,16.4),(-1.8,-.3)] # はじめの二本(どの打ち方でも同じ)
def init(p):p["o"]=[rnd.uniform(-.4,.4),rnd.uniform(-.4,.4)];p["j"]=[[0,0]for _ in p["pts"]]
for p in pics:init(p)
def pos(p):return[(x+p["o"][0]+j[0],y+p["cy"]+p["o"][1]+j[1])for(x,y),j in zip(p["pts"],p["j"])]
MARU=2*R+.13;SAG=2.1*R
def pen(a,b):# a の釘が b の線をふさぐ数
    c=0;A,B=pos(a),pos(b)
    if abs(a["cy"]-b["cy"])>1 and max(q[1]for q in(A if a["cy"]<0 else B))+.6<min(q[1]for q in(B if a["cy"]<0 else A)):return 0
    for i,q in enumerate(A):
        for k,l in zip(b["ix"],b["ix"][1:]):
            if a is b and i in(k,l):continue
            d=dseg(q,B[k],B[l])
            if d<MARU:c+=1+(MARU-d)
        if a is not b:
            for z in B:
                d=math.dist(q,z)
                if d<2*R+.35:c+=.7
    return c
def mag(p):# 曲がり方が足りない角(まっすぐすぎると、釘にあたらず素通りか、つきぬける)
    q=pos(p);L=[q[i]for i in p["ix"]]
    if p["ix"][0]==p["ix"][-1]:L.append(L[1])
    return sum(2+3*(SAG-d)for a,b,c in zip(L,L[1:],L[2:])if a!=c and (d:=dseg(b,a,c))<SAG)
def out(p):return mag(p)+sum(3 for x,y in pos(p)if abs(x)>W-.7 or abs(y)>H-.8)+sum(.15*math.hypot(*j)for j in p["j"])
N=len(pics);M=[[pen(a,b)for b in pics]for a in pics];O=[out(p)for p in pics];cur=sum(map(sum,M))+sum(O);K=90000
for k in range(K):
    T=1.2*.02**(k/K);i=rnd.randrange(N);p=pics[i];so,sj=p["o"][:],[j[:]for j in p["j"]]
    if rnd.random()<.15:p["o"]=[p["o"][0]+rnd.gauss(0,.4),p["o"][1]+rnd.gauss(0,.4)]
    else:
        j=rnd.choice(p["j"]);j[0]+=rnd.gauss(0,.3);j[1]+=rnd.gauss(0,.3)
        if math.hypot(*j)>.75:p["j"]=sj;continue
    r=[pen(p,b)for b in pics];c=[pen(a,p)for a in pics];o=out(p);new=cur-O[i]+o-sum(M[i])-sum(M[a][i]for a in range(N)if a!=i)+sum(r)+sum(c[a]for a in range(N)if a!=i)
    if new<cur or rnd.random()<math.exp((cur-new)/T):
        cur=new;O[i]=o;M[i]=r
        for a in range(N):
            if a!=i:M[a][i]=c[a]
    else:p["o"],p["j"]=so,sj
print("ぶつかり",round(sum(map(sum,M)),2),"ずれ",round(sum(O),2),"まがり",round(sum(map(mag,pics)),2),flush=True)
kugi=[];
for p in pics:p["g"]=list(range(len(kugi),len(kugi)+len(p["pts"])));kugi+=pos(p)
lines=[(pos(p)[a],pos(p)[b])for p in pics for a,b in zip(p["ix"],p["ix"][1:])]
def aki(q,L,d):return all(dseg(q,a,b)>MARU+.05 for a,b in L)and all(math.dist(q,z)>d for z in kugi)
def toru(a,b,ex=()):return all(i in ex or dseg(kugi[i],a,b)>MARU for i in range(len(kugi)))
# はじめの二本
best=None
for _ in range(40000):
    c0=(rnd.uniform(-7,7),rnd.uniform(6,15.5));c1=(rnd.uniform(-8,8),rnd.uniform(-3,8))
    if abs(c0[0])>.8*(P0[1]-c0[1]) or math.dist(c0,c1)<5 or not aki(c0,lines,1)or not aki(c1,lines+[(P0,c0)],1)or not toru(P0,c0)or not toru(c0,c1):continue
    best=(c0,c1);break
print("はじめ",best);s0=len(kugi);kugi+=list(best);lines+=[(P0,best[0]),best]
for _ in range(6000):# 絵に使わない釘
    q=(rnd.uniform(-W+.7,W-.7),rnd.uniform(-H+.8,H-.8))
    if aki(q,lines,1.7):kugi.append(q)
print("釘",len(kugi),flush=True)
def tsunagu(a,b,pa,ato):# 釘 a から b へ、ほかの釘にふさがれない道
    from collections import deque
    Q=deque([(a,)]);see={a}
    while Q:
        t=Q.popleft()
        if len(t)>4:continue
        L=list(range(len(kugi)));rnd.shuffle(L)
        for n in[b]+L:
            if n==t[-1]or(n!=b and n in see)or math.dist(kugi[n],kugi[t[-1]])<2:continue
            if not toru(kugi[t[-1]],kugi[n],(t[-1],n)):continue
            pv=t[-2]if len(t)>1 else pa
            if n==pv or dseg(kugi[t[-1]],kugi[pv],kugi[n])<SAG:continue
            if n==b:
                if ato==t[-1]or dseg(kugi[b],kugi[t[-1]],kugi[ato])<SAG:continue
                return list(t[1:])
            see.add(n);Q.append(t+(n,))
    return None
res=[];pi=0
for u in UCHI:
    seq=[s0,s0+1];owari=[]
    for n in u:
        p=pics[pi];pi+=1;ix=p["ix"];cl=ix[0]==ix[-1];C=[]
        cand=[ix]+[ix[::-1]]
        if cl:cand=[ix[k:-1]+ix[:k+1]for k in range(len(ix)-1)];cand+=[c[::-1]for c in cand]
        for c in cand:
            m=tsunagu(seq[-1],p["g"][c[0]],seq[-2],p["g"][c[1]])
            if m is not None:
                L=seq[-1:]+m+[p["g"][c[0]]];C.append((len(m)*9+sum(math.dist(kugi[a],kugi[b])for a,b in zip(L,L[1:])),m,c))
        _,m,c=min(C,key=lambda t:t[0]);seq+=m;st=len(seq);seq+=[p["g"][i]for i in c];owari.append((n,st,len(seq)-1))
    res.append((seq,owari));print(u,"当たる数",len(seq),owari)
# 折れ線の長さをいちばん短くする所が、はねかえりの決まりに合う所
FP=52
def toku(seq,dps):
    mp.mp.dps=dps;S=1<<int(dps*3.33);from math import isqrt
    C=[(int(round(kugi[i][0]*10000))*S//10000,int(round(kugi[i][1]*10000))*S//10000)for i in seq];r=int(R*10000)*S//10000
    un=lambda x,y:(lambda l:(x*S//l,y*S//l))(isqrt(x*x+y*y))
    p0=(0,192000*S//10000);e=C[-1];P=[p0]+C[:]+[(int(e[0]+(9*S)),int(e[1]+7*S))];n=len(C)
    for it in range(1500):
        mx=0
        for rng in(range(1,n+1),range(n,0,-1)):
            for i in rng:
                a,b,q=P[i-1],P[i+1],P[i];u=un(a[0]-q[0],a[1]-q[1]);v=un(b[0]-q[0],b[1]-q[1]);w=un(u[0]+v[0],u[1]+v[1]);c=C[i-1];z=(c[0]+r*w[0]//S,c[1]+r*w[1]//S);mx=max(mx,abs(z[0]-q[0]),abs(z[1]-q[1]));P[i]=z
        if mx<1<<24:break
    return P,S,it
json.dump(dict(R=R,P0=P0,kugi=[[round(x,4),round(y,4)]for x,y in kugi],seq=[r[0]for r in res],e=[r[1]for r in res]),open("/tmp/kugi0.json","w"))
import time
out=dict(R=R,P0=P0,kugi=[[round(x,4),round(y,4)]for x,y in kugi],uchi=[])
for seq,ow in res:
    t=time.time();dps=int(len(seq)*3.2)+30;P,S,it=toku(seq,dps);dx,dy=P[1][0]-P[0][0],P[1][1]-P[0][1]
    print("けた",dps,"くり返し",it,round(time.time()-t,1),"秒",flush=True)
    # 向きは、横のずれ÷たて、ひとつの数
    k=dx*10**dps//-dy;out["uchi"].append(dict(k=("-"if k<0 else"")+"0."+str(abs(k)).rjust(dps,"0"),seq=seq,e=ow,it=it))
json.dump(out,open(sys.argv[2],"w"),ensure_ascii=False)
