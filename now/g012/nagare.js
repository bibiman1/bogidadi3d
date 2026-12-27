// 皿の水。棒が動くと、まわりの水がおしのけられて回りこむ。粒は、水といっしょに動くだけで、行き先を知らない。
// 決まりはこれだけ。絵のことは、ここには書いていない。muki=-1 なら、棒が来た道をもどる
const Nagare={
 susumu(X,n,P,i,muki,S2){const j=2*i,ax=P[j],ay=P[j+1],bx=P[j+2],by=P[j+3],px=(ax+bx)/2,py=(ay+by)/2,vx=(bx-ax)*muki,vy=(by-ay)*muki,pq=px*px+py*py,b=1-pq*pq*pq,wp=b*b;
  for(let k=0;k<n;k++){const x0=X[2*k],y0=X[2*k+1];let U=0,W=0,mae=9;
   for(let t=0;t<40;t++){const x=x0+U/2,y=y0+W/2,q=x*x+y*y,q2=q*q,a=1-q2*q,w=a*a,dx=x-px,dy=y-py,g=1/(1+(dx*dx+dy*dy)/S2),G=g*g,c=vx*dy-vy*dx,dw=-12*a*q2,dG=-4*G*g/S2,
     u=(dw*y*c*G+w*(vx*G+c*dG*dy))/wp,v=-(dw*x*c*G+w*(-vy*G+c*dG*dx))/wp,e=Math.abs(u-U)+Math.abs(v-W);U=u;W=v;if(e===0||(e<1e-15&&e>=mae))break;mae=e}
   X[2*k]=x0+U;X[2*k+1]=y0+W}}};
if(typeof module!=="undefined")module.exports=Nagare;
