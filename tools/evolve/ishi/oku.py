# 石の束を、見る側へ渡す形で置く。python3 oku.py 置く所 石の数
import json,sys,gzip,numpy as np
NM=[f's{i}' for i in range(int(sys.argv[2]))]
b=b'';L=[]
for nm in NM:
    J=json.load(open(f'/tmp/ishi/{nm}.json'));P=np.round(np.array(J['P'])*20000).astype('<i2');T=np.array(J['T'],'<u2');K=np.array(J['ink'])[::1];K=np.c_[np.round(K[:,:3]*20000),K[:,3]].astype('<i2');c=np.array(J['c']);e={};big=J['big'];mid=np.array([.55,.5 if J['nm']!='ki' else .36])*big;mid[0]-=(.05*big if J['nm']=='ki' else 0)
    for q,a in(('p',P),('t',T),('k',K)):e[q]=len(b);b+=a.tobytes();b+=b'\0'*(-len(b)%4)
    # o は、置きはじめの場所だけ(真ん中に書けるように)。道は渡さない
    L.append(dict(e,n=len(P),f=len(T),m=len(K),z=J['nm'],o=[round(float(v),3) for v in c[0]-mid]))
# 石どうしがぶつからないように、置く時をずらす(試しに転がした記録 .ato.json を使う。渡すのは、待つ秒だけ)
A=[np.array(json.load(open(f'/tmp/ishi/{nm}.ato.json')))[:,:2] for nm in NM];rs=np.random.RandomState(0)
def machi(lay,mx,near=2.3):
    H=15;Z=[];n=len(A)
    for a,l in zip(A,L):t=(a-a[0]+np.array(l['o'])+lay[l['z']])[::2];Z.append(np.r_[np.repeat(t[:1],H,0),t,np.repeat(t[-1:],H*3,0)])
    # 二つの石の、時のずれごとの重なり
    M=max(map(len,Z));S=np.arange(-mx*H,mx*H+1,5);C=np.zeros((n,n,len(S)))
    for i in range(n):
        for j in range(n):
            if i!=j:
                D=np.clip(near-np.hypot(*(Z[i][:,None]-Z[j][None]).transpose(2,0,1)),0,None)
                for k,s in enumerate(S):C[i,j,k]=np.trace(D,offset=-s)/H # j は i より s おくれて出る… Z[i][t+s] と Z[j][t]
    best=(1e9,None);U=mx*3
    for r in range(12):
        w=rs.randint(0,U+1,n);f=lambda w:sum(C[i,j,w[j]-w[i]+U] for i in range(n) for j in range(i))+.02*w.max();J=f(w)
        for k in range(20000):
            v=w.copy();v[rs.randint(n)]=rs.randint(0,U+1);T=.15*(1-k/20000)**2+1e-4;q=f(v)
            if q<J or rs.rand()<np.exp((J-q)/T):w,J=v,q
            if J<best[0]:best=(J,w.copy())
    w=best[1]-best[1].min();print('かさなり',round(best[0],3),'待つ',(w/3).round(1));return [round(float(t)/3,2) for t in w]
tl=dict(bo=(-2.25,5.0),gi=(2.25,5.0),da=(-2.25,.55),di=(2.25,.55),ki=(0,-4.2));yl=dict(bo=(-9.2,0),gi=(-4.8,0),da=(-.4,0),di=(4.0,0),ki=(9.2,-.2))
tate=dict(p=tl,w=machi(tl,30));yoko=dict(p=yl,w=machi(yl,30))
open(sys.argv[1]+'/ishi.bin','wb').write(gzip.compress(b,9,mtime=0));json.dump(dict(ishi=L,tate=tate,yoko=yoko),open(sys.argv[1]+'/ishi.json','w'));print(len(b))
