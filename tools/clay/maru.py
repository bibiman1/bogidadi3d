# まるのみ版: いままでに彫った形を間引いて、近く用と遠く用のひとつの荷物にする
import json,numpy as np,ctypes,sys
from multiprocessing import Pool
M='/home/claude/v2/m/'
D=ctypes.CDLL('./dec.so').dec
SRC={
'core':'ki pi ic_mango ic_slice ic_pizza ic_ame ic_hasu ic_poppo ic_kaizu ic_ribbon bogicar',
'chars':'kikikori goron penguin m_okami m_mid1 m_small1 matryo b_daruma b_denden b_hato b_inu b_tora b_kobosi tetsubin',
'fx':'moon moong comet bead','props':'kbox coin','toys':'pb_1 pb_2 pb_3 pb_4 pb_5 pb_6 pb_8 pb_9',
'neru':'kabocha hoto slab0 dough','play':'log wbox float tires daikon cart mato star hoop',
'banana':'palm0 palm1 tree0 tree1 mango bush0 bush1 redfl hut2 rig',
'bomber':'bomber cedar0 cedar1 oak0 oak1 kusa btower sal_hawk sal_wagtail sal_rooster chock oflag tunnel',
'haihei':'facade ginkgo0 ginkgobig arch shateki yakisoba wataame noticeboard bonsai1 tv telescope crate',
'hub':'chabudai doorl','kasumi':'ekrano hangar hut tower windsock drumrow pillar0 heron0 heron1 lotus scarecrow crew_hawk crew_rooster bench trailer drytree jetpart seat reed',
'keiji':'kjsign gondola kjdesk kseat flamp','kinsei':'sancho thermo anemop venera rock0 rock1 grassd radio2 pizza ktable',
'lake':'car pine0 pine1 bare house shard tire','nagato':'ship swan gamecen mise omiyage ryokan vendw vendr matsu booth gturret lboat kinoko bitt shell dials stool',
'noroi':'ponpon toribogi akabeko kokeshi ntansu miton fueler firedrum diner gas starsign arrow cactus0 cactus1 sage stone pylon mesa0 mesa1 stands xtree',
'padre':'pole pipes padre old0 weed','shop':'stove irori tansu radio zabuton table',
'suzuki':'h0 h1 h2 h3 h6 tram rose lamp shelter stopsign desk heater arm sofa chair cabinet safe books boxes cloud0 earth jupiter',
'takara':'foundry canteen takaraship boiler crucible rope bollard anchor pellet prow',
'trip':'momiji0 momiji1 matsutake raiho0 toysol station wusagi ondori bento cake wood0 u1 u3 u5',
'v_a':'nabe eater yakicook','v_b':'bogifire fd_imo fd_ika fd_wa stump'}
LM='ekrano venera hut2 house diner takaraship bomber kjsign facade h2 ship old0 ki pi moon earth jupiter'.split()
def one(a):
    g,n=a;m=json.load(open(M+g+'.json'))[n];b=open(M+g+'.bin','rb').read()
    v=np.frombuffer(b,dtype=[('p','<u2',4),('n','i1',4),('c','u1',4),('x','u1',4)],count=m['nv'],offset=m['v']);T=np.frombuffer(b,dtype=np.uint32 if m['nv']>65535 else np.uint16,count=m['ni'],offset=m['i']).astype(np.int32)
    V=np.ascontiguousarray(v['p'][:,:3]/65535.*m['s']+np.array(m['lo']),np.float32);C=np.ascontiguousarray((v['c'][:,:3]/255.)**2,np.float32);p=lambda q:q.ctypes.data_as(ctypes.c_void_p)
    # 面積でならした色
    t=T.reshape(-1,3);ar=np.linalg.norm(np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]),axis=1);col=(C[t].mean(1)*ar[:,None]).sum(0)/ar.sum()
    nt=len(T)//3;out=[]
    for k,want in (('',min(nt,5200 if n in LM else int(np.clip(nt*.16,700,2100)))),('_',220 if n in LM else 110)):
        Q=T.copy();r=D(p(V),p(C),len(V),p(Q),nt,want);Q=Q[:r*3];u,i=np.unique(Q,return_inverse=True);w=v[u].copy();P=V[u];lo=P.min(0);S=float((P.max(0)-lo).max());w['p'][:,:3]=np.round((P-lo)/S*65535)
        if k=='_':w['x'][:,0]=np.minimum(255,w['x'][:,0].astype(int)+30)
        out.append((n+k,dict(lo=[round(float(x),4) for x in lo],hi=[round(float(x),4) for x in P.max(0)],s=S,nv=len(u),ni=len(i),**({} if k else dict(c=[round(float(x),3) for x in col]))),w.tobytes(),i.astype(np.uint16).tobytes()))
    return out
if __name__=='__main__':
    J=[(g,n) for g in SRC for n in SRC[g].split()];meta={};o=0;tot=0
    with Pool(2) as P,open('/home/claude/v2/maru/w.bin','wb') as f:
        for r in P.imap(one,J,2):
            for n,m,a,b in r:
                b+=b'\0'*(-len(b)%4);m['v']=o;f.write(a);o+=len(a);m['i']=o;f.write(b);o+=len(b);meta[n]=m;tot+=m['ni']//3
    json.dump(meta,open('/home/claude/v2/maru/w.json','w'),separators=(',',':'));print(len(J),o,tot)
    for g in SRC:
        for n in SRC[g].split():
            m=meta[n];print(n,m['ni']//3,meta[n+'_']['ni']//3,end=' | ')
