# 一筆の絵。角ごとに釘が一本いる。x は右、y は下。画面の広さは 20×36(まん中が 0,0)
import math
def P(s):return[tuple(map(float,q.split(",")))for q in s.split()]
def ell(cx,cy,a,b,s,e,n):return[(cx+a*math.cos(math.radians(s+(e-s)*i/(n-1))),cy+b*math.sin(math.radians(s+(e-s)*i/(n-1))))for i in range(n)]
def star(R,n=5):return[(R*math.sin(4*math.pi*i/5),-R*math.cos(4*math.pi*i/5))for i in range(6)]
def heart(k,n):return[(k*16*math.sin(t)**3,-k*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))-1)for t in[2*math.pi*i/n for i in range(n+1)]]
E={
"hoshi":star(8.4),
"sakana":P("8,-4.2 1.2,3.1 -3,3.9 -6.4,2.4 -8.3,-0.4 -6.4,-2.9 -3,-4.2 1.2,-3.3 8,4.6 7.1,0.1 8,-4.2"),
"ie":P("-6,7 -6,-2 0,-8 6,-2 6,7 -6,7 6,-2 -6,-2 6,7"),
"neko":P("0,6.8 -4.6,5.4 -7.3,1.2 -6.2,-7.6 -2.9,-4.6 2.9,-4.6 6.2,-7.6 7.3,1.2 4.6,5.4 0,6.8 -1.4,2.4 1.4,2.3 0,6.8"),
"hato":P("0,7.6 -4.6,3.6 -7.7,-0.6 -7.8,-4.2 -5,-6.6 -1.8,-6 0,-3.4 1.8,-6 5,-6.6 7.8,-4.2 7.7,-0.6 4.6,3.6 0,7.6"),
"kasa":P("0,-8 -4.4,-6.7 -7.4,-3.6 -8.4,0.6 -4.2,-1 0,0.6 4.2,-1 8.4,0.6 7.4,-3.6 4.4,-6.7 0,-8 -1.1,7 -2.6,8.4 -4,7"),
"fune":P("-8,3 8,3 5,7.5 -5,7.5 -8,3 0.6,1.9 0.9,-8 -5.6,0.2 0.6,0.6"),
"tori":P("8.4,-6 3.4,-1.6 1,-7.8 -2,-1.8 -5.2,-3.2 -9,-0.6 -6.4,0.4 -4.4,3.2 -0.4,4.2 3.4,2 8.4,-6"),
}
if __name__=="__main__":
    from PIL import Image,ImageDraw
    im=Image.new("RGB",(360*5,720),(243,234,214));d=ImageDraw.Draw(im)
    for k,(n,p)in enumerate(E.items()):
        X=180+360*(k%5);Y=180+360*(k//5);d.line([(X+x*18,Y+y*18)for x,y in p],fill=(60,45,40),width=4)
        for x,y in p:d.ellipse([X+x*18-4,Y+y*18-4,X+x*18+4,Y+y*18+4],fill=(230,120,50))
    im.save("/tmp/e.png")
