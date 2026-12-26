# 池の底と、ほかの手の絵を、ページに置く。python3 oku.py 池.npz 出す所 絵1.json 絵2.json
import numpy as np,json,sys; h=np.load(sys.argv[1])["h"]; np.clip(np.round((h-.2)/.8*255),0,255).astype("u1").tofile(sys.argv[2]+"/soko.bin")
json.dump([[[[round(float(x),3),round(float(y),3)] for x,y in s] for s in S] for p in sys.argv[3:] for V in json.load(open(p)).values() for S in V],open(sys.argv[2]+"/e.json","w"),separators=(",",":"))
