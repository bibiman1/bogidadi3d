import sys,json,random,cv2,numpy as np
from nd import render
R=dict(rx=(1.05,1.45),ry=(.62,.98),rz=(.9,1.2),flat=(.05,.5),ex=(.26,.52),ey=(.62,.95),er=(.05,.095),nr=(.12,.25),nl=(.06,.2),ny=(.42,.68),sss=(.0,.12),la=(-.3,1.3),ls=(.1,1.2),cy=(1.0,2.6),fov=(.46,.62),li=(.45,1.7),sk=(.12,.5),r=(.80,.93),g=(.70,.84),b=(.46,.68),gr=(.25,.80),gg=(.2,.66),gb=(.15,.5),cx=(-1.2,1.2))
def new():return{k:random.uniform(*v) for k,v in R.items()}
def cross(a,b,s):return{k:min(v[1],max(v[0],random.choice((a,b))[k]+random.gauss(0,s)*(v[1]-v[0]))) for k,v in R.items()}
g=int(sys.argv[1]);random.seed(g*7+1);N=24
if g==0:P=[new() for _ in range(N)]
else:
    o=json.load(open(f'e{g-1}.json'));s=[o[int(i)] for i in sys.argv[2].split(',')];P=s[:]
    while len(P)<N:P.append(cross(random.choice(s),random.choice(s),.10/g))
json.dump(P,open(f'e{g}.json','w'));S=np.zeros((4*225,6*180,3),np.uint8)
for i,p in enumerate(P):
    render('/tmp/t.png',180,225,14,**p);m=cv2.imread('/tmp/t.png');cv2.putText(m,str(i),(6,22),0,.6,(0,0,255),2);S[i//6*225:i//6*225+225,i%6*180:i%6*180+180]=m
cv2.imwrite(f'e{g}.jpg',S)
