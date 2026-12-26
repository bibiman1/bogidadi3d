import json,random,math
from nd import render
p=json.load(open('e1.json'))[7];json.dump(p,open('p7.json','w'))
print(render('k4.png',540,675,150,**p))
def hands(seed,n=15):
    r=random.Random(seed);O=[]
    # 両手で持って、横からつぶす。親指、ひとさし指…
    for s in(-1,1):
        for i in range(3):O.append((1,s*(1.25+.28*i+r.uniform(-.06,.06)),.30+.34*(i==0)+r.uniform(-.2,.2),.24+r.uniform(-.03,.04),.055+r.uniform(0,.025),1.35,r.uniform(0,9),r.uniform(-.5,.5)))
    for i in range(n-6):O.append((1,r.uniform(-1.1,1.1),r.uniform(.55,1.35),r.uniform(.19,.27),r.uniform(.025,.055),r.uniform(1.1,1.5),r.uniform(0,9),r.uniform(0,3.1)))
    O.append((1,0,.62,.30,.05,1.2,3.3,.2))
    for i in range(5):O.append((2,r.uniform(-1.3,1.3),r.uniform(.0,1.1),r.uniform(.16,.4),.012,1,0,r.uniform(0,3.1)))
    O.append((3,.9,1.0,.2,.03,1,0,0));return O
if __name__=='__main__':
    q=dict(p,rough=1.0,warp=.13,sock=1,hole=1,dust=1,er=p['er']*.95);O=hands(4)
    json.dump([q,O],open('p5.json','w'));print(render('k5.png',540,675,150,ops=O,**q))
