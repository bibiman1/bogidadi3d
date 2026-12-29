# 折りをページ用に。python3 dasu.py 出す所.json 名:折り.txt:表の色:裏の色 ...  紙にかからない折り目は、すてる。遠くまで出ている側でなく、短い側を動かす(そのとき、後の折り目と針を鏡うつしにする)
import sys,json,os; sys.path.insert(0,os.path.dirname(__file__)); from miru import yomu; from e import W
def kiru(P,l):
    a=[];b=[];n=len(P)
    for i in range(n):
        A,B=P[i],P[(i+1)%n];u=l[0]*A[0]+l[1]*A[1]-l[2];q=l[0]*B[0]+l[1]*B[1]-l[2];(a if u>=0 else b).append(A)
        if (u>=0)!=(q>=0): t=u/(u-q);C=(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t);a.append(C);b.append(C)
    f=lambda P:abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[i][1]*P[(i+1)%len(P)][0] for i in range(len(P))))/2>1e-6
    return [a] if f(a) else [],[b] if f(b) else []
o=[]
for s in sys.argv[2:]:
    na,f,c,d=s.split(':');L,p=yomu(f);w,h=W[na];F=[[(-w,-h),(w,-h),(w,h),(-w,h)]];k=[]
    L=L.tolist();p=p.tolist()
    def ut(q,l): e=2*(l[0]*q[0]+l[1]*q[1]-l[2]); return [q[0]-e*l[0],q[1]-e*l[1]]
    for i in range(len(L)):
        l=L[i];D=[l[0]*q[0]+l[1]*q[1]-l[2] for P in F for q in P]
        if min(D)<-1e-9 and -min(D)>max(D):
            m=l
            for j in range(i+1,len(L)):
                c1,s1,d1=L[j];e=2*(c1*m[0]+s1*m[1]);L[j]=[c1-e*m[0],s1-e*m[1],d1-e*m[2]]
            p=ut(p,m);l=[-v for v in m]
        a=[];b=[]
        for P in F: x,y=kiru(P,l);a+=x;b+=y
        if not b: continue
        k.append([round(v,9) for v in l]);F=a+[[(q[0]-2*(l[0]*q[0]+l[1]*q[1]-l[2])*l[0],q[1]-2*(l[0]*q[0]+l[1]*q[1]-l[2])*l[1]) for q in P] for P in b]
    print(na,'折り',len(k),'面',len(F));o.append(dict(w=w,h=h,k=k,p=[round(v,9) for v in p],iro=[c,d]))
json.dump(o,open(sys.argv[1],'w'),separators=(',',':'))
