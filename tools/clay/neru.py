from parts import *
rt=rot
def rot(p,c,ax,a): q=rt(p,c,ax,a);return [q[i]+c[i] for i in range(3)]
G=Group('neru')
# かぼちゃ(中心が原点。ころがる)
B=((-1.3,-1.1,-1.3),(1.3,1.5,1.3));an=lambda p:np.arctan2(p[2],p[0]);rb=lambda p:np.abs(np.cos(an(p)*4.5))
M=Mo();M.a(lambda p:ell(p,(0,0,0),(1.05,.8,1.05))-.09*rb(p)*np.clip(L(p[0],p[2]),0,1),lambda q,n:np.where((np.abs(np.cos(an(q)*4.5))<.22)[:,None],lin(0xd8a038),lin(0x2f5a30)),.045,B=B,rough=.4,jit=.08);M.a(lambda p:U(cap(p,(0,.62,0),(.12,1.15,.05),.2,.13),ell(p,(0,.68,0),(.36,.1,.36))),0xa8884a,.036,B=B,mat=6);M.a(lambda p:allu([ell(p,(x,.12,.98),(.1,.13,.07)) for x in(-.27,.27)]),0x120c0c,.022,B=B,rough=.3);G.save('kabocha',M,4200)
# 氷の穴のふち
B=((-2.7,-.6,-2.7),(2.7,.6,2.7));M=Mo();M.a(lambda p:L(L(p[0],p[2])-1.75-ns(p,1.1)*.3,p[1]*1.5)-.3+ns(p,1.8)*.08,0xe8f4fb,.06,B=B,rough=.5,mat=4);M.a(lambda p:I(L(p[0],p[2])-1.8,np.abs(p[1]+.12)-.07),0x0a3a52,.06,B=B,rough=.05,mat=2);G.save('icehole',M,5000)
# 戸口をふさぐ雪だるまの壁
B=((-3.6,-.3,-1.8),(3.6,5.2,1.8));M=Mo();M.a(lambda p:sm(sm(ell(p,(-1.7,1.2,0),(1.6,1.5,1.2)),ell(p,(1.6,1.3,0),(1.7,1.6,1.2)),.5),sm(ell(p,(0,1.7,.1),(1.8,1.7,1.3)),ell(p,(0,3.6,.1),(1.15,1.05,1.0)),.25),.4)+ns(p,1.1)*.1,0xf2f6fb,.08,B=B,mat=4);M.a(lambda p:allu([ell(p,(x,3.85,1.05),(.12,.15,.1)) for x in(-.38,.38)]+[ell(p,(0,y,1.42),(.13,.13,.1)) for y in(1.6,2.3)]),0x1a1618,.03,B=B);M.a(lambda p:cap(p,(0,3.5,1.05),(.06,3.42,1.75),.16,.04),0xe07a28,.03,B=B);G.save('snowwall',M,8000)
M=Mo();r_=np.random.RandomState(3);bl=[((r_.rand()-.5)*6,.15+r_.rand()*.2,(r_.rand()-.5)*2.6,.35+.4*r_.rand()) for _ in range(9)];M.a(lambda p:allu([ell(p,(x,y,z),(s,s*.7,s)) for x,y,z,s in bl])+ns(p,1.6)*.06,0xf2f6fb,.07,B=B,mat=4);G.save('snowbits',M,3000)
# 外のほうとう鍋と、かまど
B=((-2.6,-.1,-2.6),(2.6,4.6,2.6));M=Mo();r_=np.random.RandomState(5);st=[(1.75*np.cos(a),.42+.5*(k%2),1.75*np.sin(a),.42+.16*r_.rand()) for k,a in enumerate(np.arange(16)*.3927) if not .9<a<2.2];M.a(lambda p:allu([ell(p,(x,y,z),(s,s*.8,s)) for x,y,z,s in st])+ns(p,1.5)*.06,0x8a8a92,.07,B=B)
M.a(lambda p:I(I(ell(p,(0,2.0,0),(1.9,1.35,1.9)),-ell(p,(0,2.15,0),(1.68,1.2,1.68))),p[1]-2.55),0x26242a,.055,B=B,rough=.45,mat=2);M.a(lambda p:L(L(p[0],p[2])-1.78,p[1]-2.55)-.12,0x1c1a20,.045,B=B,rough=.4,mat=2);M.a(lambda p:I(L(p[0],p[2])-1.7,np.abs(p[1]-2.15)-.06)+ns(p,2.4)*.03,0xc89a5a,.05,B=B,rough=.2);M.a(lambda p:allu([cap(p,(np.cos(a)*1.1,.18,np.sin(a)*1.1),(-np.cos(a)*1.1,.3,-np.sin(a)*1.1),.18) for a in(.4,1.5,2.6)]),0x6a4228,.045,B=B,mat=6);G.save('hoto',M,9000)
# 生地
B=((-1.6,-.1,-1.6),(1.6,1.6,1.6));M=Mo();M.a(lambda p:I(ell(p,(0,.62,0),(1.2,.72,1.2))+ns(p,1.2)*.07,-p[1]),0xf4e6c4,.05,B=B,jit=.03);G.save('dough',M,2600)
B=((-2.8,-.1,-2.8),(2.8,.7,2.8));M=Mo();M.a(lambda p:box(p,(0,.2,0),(2.5,.2,2.5),.08)+.03*np.exp(-((((p[0]*.6)%1)-.5)/.05)**2),0xb98a52,.06,B=B,mat=6);G.save('board',M,2600)
# 熱い地面の、すずしい飛び石
for k in(0,1):
    B=((-1.9,-.3,-1.7),(1.9,.5,1.7));M=Mo();M.a(lambda p,k=k:I(np.abs(p[1]-.02)-.2,L(p[0],p[2]*1.15)-1.4-ns(p,.9,k)*.35)+ns(p,1.8)*.03,0x4c5668,.06,B=B,rough=.7);G.save('slab%d'%k,M,2400)
G.write()
