# matome.py 作業の所 出す代 始めの絵の名 だいだい 紺 回 → e.json と tsubu.bin
import sys,json,subprocess,numpy as np
D,o,h,a,b,k=sys.argv[1:]
subprocess.check_call("gcc -O2 michi.c -o /tmp/michi -lm",shell=True)
m=json.loads(subprocess.check_output(["/tmp/michi",D+"/michi.txt"]))
E=np.fromfile(f"{D}/{h}.bin",np.uint8).reshape(512,512)[2::4,2::4]
json.dump(dict(kai=int(k),S2=float(open(D+"/michi.txt").read().split()[0]),dai=int(a),kon=int(b),r=.0185,hana="".join(map(str,E.ravel())),michi=m),open(o+"/e.json","w"),separators=(",",":"))
np.fromfile(D+"/tsubu.f64").tofile(o+"/tsubu.bin")
