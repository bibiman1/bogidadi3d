# 別の計算でたしかめる: 紙を本当に多角形で切って重ね、針の真下にある面を一枚ずつ数え、もとの紙の場所へもどす
# python3 tashikame.py ori.json 手本.txt ...   針の場所をでたらめに変えた時とも、くらべる
import sys,json,numpy as np
J=json.load(open(sys.argv[1])); r=np.random.default_rng(1)
def oru(j):
    F=[(np.array([[-j['w'],-j['h']],[j['w'],-j['h']],[j['w'],j['h']],[-j['w'],j['h']]],float),np.eye(2),np.zeros(2))] # 今の形、もと→今 の回転とずれ
    for c,s,d in j['k']:
        n=np.array([c,s]);a=[];b=[]
        for P,R,t in F:
            q=P@n-d;x=[];y=[]
            for i in range(len(P)):
                k=(i+1)%len(P);(x if q[i]>=0 else y).append(P[i])
                if (q[i]>=0)!=(q[k]>=0): m=P[i]+(P[k]-P[i])*q[i]/(q[i]-q[k]);x.append(m);y.append(m)
            if len(x)>2:a.append((np.array(x),R,t))
            if len(y)>2:Y=np.array(y);M=np.eye(2)-2*np.outer(n,n);b.append((Y-2*np.outer(Y@n-d,n),M@R,M@t+2*d*n))
        F=a+b[::-1]
    return F
def naka(P,p):
    e=np.roll(P,-1,0)-P;v=p-P;z=e[:,0]*v[:,1]-e[:,1]*v[:,0];return (z>=0).all() or (z<=0).all()
def ana(j,F,p): return np.array([R.T@(p-t) for P,R,t in F if naka(P,p)])
def zure(A,T): return float(np.mean([np.hypot(*(T[:,:2]-a).T).min() for a in A])),float(np.mean([np.hypot(*(A-t).T).min()<.06 for t in T[:,:2]]))
for j,f in zip(J,sys.argv[2:]):
    T=np.array(open(f).read().split()[3:],float).reshape(-1,3);F=oru(j);A=ana(j,F,np.array(j['p']))
    print(f.split('/')[-1],'重なり',len(A),'穴から線まで %.3f、線のうち穴が近くにある所 %.0f%%'%(zure(A,T)[0],100*zure(A,T)[1]))
    lo=np.min([P.min(0) for P,_,_ in F],0);hi=np.max([P.max(0) for P,_,_ in F],0);o=[]
    while len(o)<40:
        B=ana(j,F,r.uniform(lo,hi))
        if len(B): o.append((len(B),)+zure(B,T))
    print('   でたらめな所にさすと 重なり %.0f、%.3f、%.0f%%'%tuple(np.mean(o,0)*[1,1,100]))
