import numpy as np,cv2,subprocess,time
B=dict(rx=1.18,ry=.80,rz=1.05,flat=.12,ex=.42,ey=.78,er=.072,nr=.17,nl=.11,ny=.55,sss=0,la=.5,ls=.5,cy=1.75,cz=6.2,fov=.55,rough=0,gl=.5,r=.90,g=.80,b=.60,gr=.72,gg=.60,gb=.42,sock=0,hole=0,dust=0,li=2.2,sk=.75,warp=0,cx=0,ty=.62)
K=list(B)
def render(out,w=540,h=675,spp=48,ops=(),**k):
    p={**B,**k};open('/tmp/p.txt','w').write(' '.join(str(p[x]) for x in K)+f'\n{len(ops)}\n'+'\n'.join(' '.join(map(str,o)) for o in ops));t=time.time()
    r=subprocess.run(['./nendo','/tmp/p.txt','/tmp/o.f',str(w),str(h),str(spp)]);assert r.returncode==0,r.returncode
    a=np.fromfile('/tmp/o.f','<f4').reshape(h,w,3);a=np.nan_to_num(a)*.92;a=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);a=np.clip(a,0,1)**(1/2.2);a=(a*255).astype(np.uint8)
    if spp<400:a=cv2.fastNlMeansDenoisingColored(a,None,3 if spp>=96 else 5,8,5,15)
    cv2.imwrite(out,a[:,:,::-1]);return time.time()-t
