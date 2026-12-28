# 解いた二つの濃さ(dasu.py の d0_N.npy, d1_N.npy)を、見る側へ渡す形で置く。python3 oku.py N 置く所 地の濃さ 物の濃さ
import numpy as np,gzip,json,sys
N=int(sys.argv[1]);v=np.stack([np.load('/tmp/w/d%d_%d.npy'%(i,N)) for i in(0,1)],-1);cap=float(np.quantile(v[v>0],.9995));q=np.clip(np.round(v/cap*255),0,255).astype(np.uint8)
b=gzip.compress(q.tobytes(),9,mtime=0);open(sys.argv[2]+'/tama.bin','wb').write(b);json.dump(dict(N=N,cap=cap,lo=float(sys.argv[3])-.4,gn=2.25/float(sys.argv[4])),open(sys.argv[2]+'/tama.json','w'));print(cap,len(b))
