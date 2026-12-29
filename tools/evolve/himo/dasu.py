# python3 dasu.py 出た物.txt ../../../now/g020/himo.json [絵の順] → ページ用。書いた物だけから絵を組みなおし、手本とのちがいを数える(さがす時とは別の数え方)
import sys,json,numpy as np,e,maku
s,P=maku.yomu(sys.argv[1]);o=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(P));M=[]
for k in o:
    d=np.diff(P[k],axis=0);M.append([int(P[k][0][0]),int(P[k][0][1]),''.join({(1,0):'R',(-1,0):'L',(0,1):'D',(0,-1):'U'}[tuple(int(v) for v in q)] for q in d)])
json.dump(dict(iro=''.join(map(str,s)),maki=M),open(sys.argv[2],'w'),separators=(',',':'))
D=json.load(open(sys.argv[2]));rng=np.random.default_rng(0)
for k,(x,y,m) in zip(o,D['maki']):
    a=np.zeros((26,26),int);b=a.copy();z=rng.permutation(list(D['iro'])).astype(int);c=0
    for i in range(len(D['iro'])):
        assert a[y,x]==0;a[y,x]=int(D['iro'][i]);b[y,x]=z[i]
        if i<len(m):h=m[i];x+=(h=='R')-(h=='L');y+=(h=='D')-(h=='U')
    t=e.hiritsu(k)[0].argmax(2);n=(t>0)&(a>0);print(e.NA[k],'玉',len(m)+1,'絵の升',(t>0).sum(),'絵の中で色が手本と同じ %.0f%%'%(100*(a==t)[n].mean()),'(色の順をでたらめにすると %.0f%%)'%(100*(b==t)[n].mean()),'はみ出し',int(((t==0)&(a>0)).sum()),'欠け',int(((t>0)&(a==0)).sum()))
