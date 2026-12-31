# 解けたものを、ページと同じ計算で流しなおし、終わりの形を取りなおす。python3 narabe.py 入.npz 出.npz 秒
import sys;from toku import *
z=dict(np.load(sys.argv[1]));m=M(z['Y']*0,z['s0'],float(sys.argv[3]));m.c=z['c'];s=m.roll(m.c)[-1];e=np.c_[s[:N],s[N:2*N]]-z['Y'];z['s']=s;z['h']=doko(m.c,m.Ta,m.T);z['rms']=np.sqrt((e**2).sum(1).mean());print('ずれ',z['rms']);np.savez(sys.argv[2],**z)
