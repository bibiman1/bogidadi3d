# かえるの絵(音の高さごとに一枚)。正面から見た姿。高い音ほど、高く跳ぶ。x は右、y は上、板は 0..1
import numpy as np
from PIL import Image, ImageDraw
S=768
# 顔のまんなかの高さ, 腹の長さ, うしろ足(ひざ, かかと, つまさき。顔からの横と、板の上の高さ), まえ足(ひじ, 手)
P=[
 dict(y=.31,b=.10,hind=[(.225,.21),(.16,.10),(.27,.07)],fore=[(.10,.13),(.075,.065)]),
 dict(y=.38,b=.12,hind=[(.24,.27),(.17,.14),(.26,.07)],fore=[(.13,.19),(.095,.115)]),
 dict(y=.48,b=.16,hind=[(.23,.29),(.15,.17),(.22,.07)],fore=[(.20,.32),(.27,.24)]),
 dict(y=.59,b=.18,hind=[(.20,.35),(.13,.22),(.18,.10)],fore=[(.23,.47),(.33,.45)]),
 dict(y=.69,b=.18,hind=[(.19,.44),(.12,.31),(.17,.19)],fore=[(.24,.61),(.33,.68)]),
 dict(y=.78,b=.18,hind=[(.20,.53),(.12,.40),(.17,.28)],fore=[(.25,.75),(.33,.86)]),
]
def frog(k,n):
    im=Image.new('L',(S,S),0);d=ImageDraw.Draw(im);p=P[k];y=p['y']
    def cap(pts,ws,f=255):
        for a,b,u,v in zip(pts,pts[1:],ws,ws[1:]):
            for t in np.linspace(0,1,40):
                X=a[0]+(b[0]-a[0])*t;Y=a[1]+(b[1]-a[1])*t;w=u+(v-u)*t;d.ellipse([(X-w)*S,(1-Y-w)*S,(X+w)*S,(1-Y+w)*S],fill=f)
    el=lambda x,y,a,b,f:d.ellipse([(x-a)*S,(1-y-b)*S,(x+a)*S,(1-y+b)*S],fill=f)
    el(.5,y,.165,.092,255);cap([(.5,y-.02),(.5,y-p['b'])],[.12,.085])      # 顔と腹
    for s in (-1,1):
        q=lambda L:[(.5+s*a,b) for a,b in L]
        el(.5+s*.095,y+.085,.064,.064,255)                                 # とびでた目
        cap([(.5+s*.05,y-p['b'])]+q(p['hind']),[.05,.042,.026,.026]);cap([(.5+s*.08,y-.08)]+q(p['fore']),[.034,.026,.03])
        x,z=q(p['hind'])[2];cap([(x-s*.045,z+.004),(x+s*.045,z-.008)],[.024,.028])   # 足のひら
        el(.5+s*.095,y+.092,.031,.031,0)
    m=[(.5+t*.105,y-.030+.028*t*t) for t in np.linspace(-1,1,9)];cap(m,[.016]*9,0)  # 口
    return np.asarray(im.resize((n,n),Image.BOX),float)/255
if __name__=='__main__':
    Image.fromarray((np.hstack([frog(k,256) for k in range(6)])*255).astype('uint8')).save('/tmp/s/e.png')
