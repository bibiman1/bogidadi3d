# 燃える紙の手本(影絵)。紙は 100×120。1 = その時までに燃えている所、0 = 残っている所。python3 e.py 出す所
import numpy as np, sys, os
from PIL import Image, ImageDraw
W = int(os.environ.get('HABA', 240)); H, S = W*6//5, 4
K = W * S / 100
def sp(P, n=14):
    P = np.array(P, float); m = len(P); o = []
    for i in range(m):
        a, b, c, d = P[i-1], P[i], P[(i+1) % m], P[(i+2) % m]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
class E:
    def __init__(s): s.i = Image.new("L", (W*S, H*S), 0); s.d = ImageDraw.Draw(s.i)
    def p(s, P, v=255, kado=False): s.d.polygon([(x*K, y*K) for x, y in (P if kado else sp(P))], fill=v)
    def f(s, P, v=255):  # (x,y,太さ) をなめらかにつなぐ
        P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]])
        for i in range(1, len(Q)-2):
            a, b, c, d = Q[i-1:i+3]
            for t in np.linspace(0, 1, 60):
                x, y, w = .5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); w = max(w, .3)/2
                s.d.ellipse([(x-w)*K, (y-w)*K, (x+w)*K, (y+w)*K], fill=v)
    def o(s, x, y, a, b=None, v=255): b = b or a; s.d.ellipse([(x-a)*K, (y-b)*K, (x+a)*K, (y+b)*K], fill=v)
    def dasu(s): return np.asarray(s.i.resize((W, H), Image.LANCZOS), float)/255
def kitsune():
    e = E()
    e.f([(30,62,17),(42,62,18),(56,60,19),(64,57,18)])                    # 胴
    e.f([(63,56,17),(70,48,13),(76,41,12)])                               # 首
    e.p([(69,34),(76,31),(83,35),(89,41),(96,45),(95,48),(87,49),(79,50),(71,47),(67,41)])  # 顔
    e.p([(67,41),(64,17),(78,33)], kado=True); e.p([(75,35),(82,14),(87,39)], kado=True)   # 耳
    e.f([(65,62,11),(68,74,6),(67,85,4.6),(66,96,4),(69,97.5,3.6)])       # 前足
    e.f([(60,64,10),(56,76,6),(53,86,4.6),(49,95,4),(52,97,3.6)])
    e.f([(29,62,15),(27,74,8),(31,83,5),(27,95,4),(30,97,3.6)])           # 後ろ足
    e.f([(33,64,14),(38,75,8),(43,84,5),(41,95,4),(44,97,3.6)])
    e.f([(27,59,8),(18,56,12),(10,46,15),(9,33,12),(14,22,3)])            # 尾
    e.f([(0,36,2),(6,39,2),(9,36,2),(13,40,2),(20,37,2)],0)               # 尾の先の白
    e.o(82,40.5,2.6,v=0)
    return e.dasu()
def tori():
    e = E()
    e.f([(50,36,5),(50,46,12),(50,58,14),(50,68,9),(50,74,6)])            # 胴
    e.f([(50,40,8),(49,32,8),(52,25,11)]); e.p([(54,20),(67,26),(54,30)], kado=True)
    for a,b in [((49,22),(43,10)),((51,21),(50,8)),((53,21),(57,10))]: e.f([(*a,2.6),((a[0]+b[0])/2-1,(a[1]+b[1])/2,1.8),(*b,3.4)])
    for m in (1,-1):
        X = lambda x: 50+m*x
        e.p([(X(3),42),(X(14),36),(X(27),27),(X(39),14),(X(46),8),(X(47),20),(X(45),32),(X(41),44),(X(34),53),(X(24),60),(X(12),62),(X(3),60)])
        for a,b in [((25,34),(47,34)),((21,41),(43,48)),((16,47),(33,60))]: e.f([(X(a[0]),a[1],.6),(X((a[0]+b[0])/2),(a[1]+b[1])/2+.5,1.8),(X(b[0]),b[1]+1,3.2)],0)
        e.f([(X(1),68,8),(X(6),80,7),(X(14),92,6.5),(X(17),96,4)])
    e.f([(50,70,8),(50,88,7),(50,100,6.5),(50,106,3)])
    e.o(53,24.5,2.3,v=0)
    return e.dasu()
def tokage():
    e = E()
    e.f([(63,17,10),(58,27,9),(53,36,14),(47,50,18),(45,62,16),(51,74,12),(62,83,10),(72,92,8.5),(75,103,7),(67,112,5.5),(55,112,4),(47,106,2.5)])
    e.p([(55,22),(57,11),(65,5),(73,8),(74,17),(69,25),(62,29)])
    def ashi(P, y):
        e.f(P); x0,y0,_=P[-1]
        for a in y: e.f([(x0,y0,3.4),(x0+7*np.cos(np.radians(a)),y0+7*np.sin(np.radians(a)),2.2)]); e.o(x0+7.4*np.cos(np.radians(a)),y0+7.4*np.sin(np.radians(a)),2)
    ashi([(57,40,8),(70,42,6),(80,34,5),(85,27,4)],(-130,-85,-40,5))
    ashi([(48,41,9),(37,36,7),(28,40,6),(23,47,5)],(80,125,170,215))
    ashi([(51,68,8),(66,65,6),(76,70,5),(84,76,4)],(-40,5,50,95))
    ashi([(43,66,8),(30,70,6),(23,78,5),(18,86,4)],(65,110,155,200))
    e.o(60.5,13,2.2,v=0); e.o(70,14.5,2.2,v=0)
    for x,y in [(55,35),(50,44),(47,53),(46,62),(50,71),(58,79)]: e.o(x,y,2,v=0)
    return e.dasu()
def ga():  # 残る紙が蛾(まわりから燃やす)。返すのは 1 = 燃えた所
    e = E()
    for m in (1,-1):
        X = lambda x: 50+m*x
        e.p([(X(1),44),(X(12),34),(X(28),24),(X(43),20),(X(46),25),(X(42),38),(X(36),50),(X(27),59),(X(12),60),(X(1),57)])
        e.p([(X(1),55),(X(14),57),(X(28),60),(X(34),70),(X(31),82),(X(23),92),(X(14),86),(X(6),74),(X(1),66)])
        e.f([(X(2),36,1.6),(X(7),24,1.8),(X(16),15,3),(X(22),13,2)])
        e.f([(X(12),59,1),(X(24),60,1.6),(X(34),60,3)],0)
    e.f([(50,37,8),(50,46,9),(50,58,8),(50,72,6),(50,82,2)])
    return 1-np.roll(e.dasu(), H*9//100, 0)
# 置き方: (倍, 横にずらす, 縦にずらす, 左右を返すか, 上下を返すか)。火元の遠くどうしが重なるように置く
OKI = dict(kitsune=(.72,-1,47,0,0), tori=(.74,13,0,0,0), tokage=(.72,30,34,1,0), ga=(1,0,0,0,0))
if 'OKI' in os.environ: OKI.update(eval(os.environ['OKI']))
def oku(a, z, dx, dy, fx, fy):
    im = Image.fromarray((a*255).astype("u1")); im = im.transpose(0) if fx else im; im = im.transpose(1) if fy else im
    im = im.resize((W*S, H*S), Image.BICUBIC).resize((int(W*z), int(H*z)), Image.LANCZOS); b = Image.new("L", (W, H), 0); b.paste(im, (int(dx*W/100), int(dy*W/100))); return np.asarray(b, float)/255
# 大事な所(顔など): 名前 → (x, y, 半径, 重さ) 紙の座標で
DAIJI = dict(kitsune=[(49,68,14,3),(58,66,7,3)], tori=[(52,18,10,1.5)], tokage=[(47,63,7,3),(56,42,7,2)], ga=[(38,34,14,2),(62,34,14,2)])
def omosa(n, a):
    from scipy.ndimage import distance_transform_edt as D
    y, x = np.mgrid[:H,:W]*100/W; w = np.ones((H,W)); w += 1.0*((a<.5)&(D(a<.5)*100/W<7))  # 形のすぐ外の、よけいな線をきらう
    for X,Y,r,z in DAIJI[n]: w *= 1+(z-1)*np.exp(-((x-X)**2+(y-Y)**2)/r**2)
    return w*(1.6 if n=='tokage' else 1)
E4 = dict(kitsune=(kitsune,(33,63)), tori=(tori,(50,47)), tokage=(tokage,(47,56)), ga=(ga,None))
if __name__ == "__main__":
    o = sys.argv[1]; L = []
    for n,(f,_) in E4.items(): a = oku(f(), *OKI[n]) if n != 'ga' else f(); L.append(a); a.astype("f4").tofile(f"{o}/{n}.f32"); omosa(n,a).astype("f4").tofile(f"{o}/{n}.w")
    L.insert(0, sum(L[:3])/3); Image.fromarray((255-np.hstack(L)*220).astype("u1")).save(f"{o}/tehon.png")
