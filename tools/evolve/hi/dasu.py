# 解いた紙を、ページ用に書き出す(所ごとの燃えにくさを、対数の 256 段にする)。python3 dasu.py 出.f32 now/g022/kami.bin
import numpy as np, sys
s=np.fromfile(sys.argv[1],"f4"); l=np.log(s); a=l.min(); c=(l.max()-a)/255
open(sys.argv[2],"wb").write(np.array([np.exp(a),c],"<f4").tobytes()+np.round((l-a)/c).astype("u1").tobytes())
