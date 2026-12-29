# 植え方を、ページに渡す。python3 dasu.py now/g021/kusa.bin  (種類 8192×8 の小数、つづけて 540×384 の種類の番号)
import numpy as np, sys
S = np.load("/tmp/kaze/shurui.npy").astype("<f4"); J = np.fromfile("/tmp/kaze/ueru.u16", "<u2"); open(sys.argv[1], "wb").write(S.tobytes() + J.tobytes()); print("使った種類", len(set(J.tolist())), "本", len(J))
