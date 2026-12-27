# かきまぜると出る絵。二色(1=だいだい、2=紺)、0=水。512×512、皿は半径 1 が 256 点
from PIL import Image,ImageDraw
import math,sys
import numpy as np
Z=4;W=512*Z
def c(p):return [((x+1)*W/2,(y+1)*W/2) for x,y in p]
class E:
  def __init__(s):s.i=Image.new("L",(W,W));s.d=ImageDraw.Draw(s.i)
  def p(s,k,P):s.d.polygon(c(P),fill=k)
  def o(s,k,x,y,a,b=None,r=0):
    b=b or a;s.p(k,[(x+a*math.cos(t/40*math.pi)*math.cos(r)-b*math.sin(t/40*math.pi)*math.sin(r),y+a*math.cos(t/40*math.pi)*math.sin(r)+b*math.sin(t/40*math.pi)*math.cos(r)) for t in range(80)])
  def r(s,k,a,b,x,y):s.p(k,[(a,b),(x,b),(x,y),(a,y)])
def hana():
  e=E()
  e.r(2,-.045,.1,.045,.66);e.o(2,.2,.46,.2,.085,-.5);e.o(2,-.2,.5,.2,.085,.5)
  for i in range(6):a=i*math.pi/3;e.o(1,.27*math.sin(a),-.2-.27*math.cos(a),.175)
  e.o(0,0,-.2,.17);e.o(2,0,-.2,.135);return e
def sakana():
  e=E();e.p(1,[(.3,0),(.68,-.34),(.6,0),(.68,.34)]);e.o(1,-.1,0,.52,.32)
  e.p(2,[(-.2,-.29),(.12,-.52),(.22,-.23),(.0,-.29)]);
  for x in(-.02,.2):e.p(2,[(x-.05,-.33+abs(x)*.25),(x+.05,-.33+abs(x)*.3),(x+.05,.33-abs(x)*.3),(x-.05,.33-abs(x)*.25)])
  e.o(0,-.36,-.08,.095);e.o(2,-.36,-.08,.06);return e
def ie():
  e=E();e.r(2,.2,-.6,.33,-.2);e.p(1,[(0,-.62),(.62,-.08),(-.62,-.08)]);e.r(2,-.46,-.04,.46,.52);e.r(1,-.1,.16,.12,.52);e.r(0,-.35,.08,-.18,.27);e.r(0,.22,.08,.37,.27);return e
def fune():
  e=E();e.p(2,[(-.66,.22),(.66,.22),(.42,.52),(-.44,.52)]);e.r(2,-.04,-.66,.03,.22);e.p(1,[(.07,-.62),(.07,.15),(.58,.15)]);e.p(1,[(-.08,-.5),(-.08,.15),(-.5,.15)]);return e
def kasa():
  e=E();e.r(2,-.035,-.68,.035,.5);e.o(2,.1,.5,.135);e.o(0,.1,.5,.065);e.r(0,-.034,.3,.3,.5);e.r(2,-.035,.3,.035,.5)
  H=[(.66*math.cos(t),.02-.6*math.sin(t)) for t in [i*math.pi/60 for i in range(61)]];e.p(1,H)
  e.p(2,[(0,-.58),(.24,.02),(-.24,.02)])
  for x in(-.45,0,.45):e.o(0,x,.03,.215,.09)
  e.r(2,-.035,-.1,.035,.1);return e
def neko():
  e=E();q=.86
  P=lambda k,p:e.p(k,[(x*q,y*q-.0) for x,y in p]);O=lambda k,x,y,a,b:e.o(k,x*q,y*q,a*q,b*q)
  for s in(-1,1):P(1,[(s*.52,-.6),(s*.1,-.36),(s*.52,.0)]);P(2,[(s*.45,-.46),(s*.27,-.34),(s*.45,-.2)])
  O(1,0,.06,.56,.47)
  for s in(-1,1):
    O(0,s*.23,-.03,.125,.15);O(2,s*.23,-.02,.08,.11)
    for k in(0,1):P(2,[(s*.34,.17+k*.1),(s*.8,.1+k*.17),(s*.8,.14+k*.17),(s*.34,.215+k*.1)])
  O(2,-.09,.26,.115,.1);O(2,.09,.26,.115,.1);O(1,-.09,.235,.085,.085);O(1,.09,.235,.085,.085);P(2,[(-.09,.14),(.09,.14),(0,.24)])
  return e
def kinoko():
  e=E();e.p(1,[(.66*math.cos(t),.06-.62*math.sin(t)) for t in [i*math.pi/60 for i in range(61)]]);e.o(0,0,-.28,.13);e.o(0,-.36,-.12,.09);e.o(0,.36,-.12,.09);e.p(2,[(-.17,.1),(.17,.1),(.23,.56),(-.23,.56)]);return e
L=dict(hana=hana,sakana=sakana,ie=ie,fune=fune,kasa=kasa,neko=neko,kinoko=kinoko)
def raster(n):
  a=np.array(L[n]().i)[Z//2::Z,Z//2::Z].astype(np.uint8);y,x=np.mgrid[:512,:512];return a
if __name__=="__main__":
  import sys
  o=sys.argv[1];J=sys.argv[2:] or list(L);S=[]
  for n in J:
    a=raster(n);y,x=np.nonzero(a);print(n,(a==1).mean()*4,(a==2).mean()*4,np.hypot(x/256-1,y/256-1).max());a.tofile(f"{o}/{n}.bin");S.append(np.array([[240,232,214],[232,118,40],[38,58,96]],np.uint8)[a])
  Image.fromarray(np.hstack(S)).resize((len(J)*256,256)).save(f"{o}/e.png")
