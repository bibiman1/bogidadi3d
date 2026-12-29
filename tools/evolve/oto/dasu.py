# 板(ita.py の npz)を、ページの入れ物にする。python3 dasu.py d.npz 96 7 .03 出す所 → ita.bin(厚み 16 bit) ita.json(音の高さ、音の大きさ)
import numpy as np,sys,json
d=np.load(sys.argv[1]);N=int(sys.argv[2]);W0=float(sys.argv[3]);eta=float(sys.argv[4]);o=sys.argv[5]
h=d['h'];(np.round(h*65535)).astype('<u2').tofile(o+'/ita.bin');b=(2*np.pi/W0)**2*.65
sys.argv=['ita.py',str(N),str(W0),'1','/tmp/zz.npz',str(eta),'.25'];import ita
c=[float(ita.one(h.ravel(),k,False)[2]) for k in range(6)] # 音の大きさ
json.dump(dict(N=N,eta=eta,pin=ita.pin,om=[float(b*2**(s/12)) for s in (0,2,4,5,7,9)],c=c),open(o+'/ita.json','w'))
