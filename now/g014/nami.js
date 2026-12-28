// 池の波と、雨のえらび方。画面とも、試しとも、同じこれを使う。
// 波は、向きごとの細かさ k の成分がそれぞれ cos(ωt)·e^{-γt} でゆれるだけ(足し算の波)。だから「このまま行くと、時刻 T の水面はどうなるか」が一回で分かる。
// 雨のえらび方:T の水面と、ほしい水面の差を見て、いちばん差をへらす「所と時」に粒を落とす。大きさは 0 からの足し算だけ(粒は水をひっぱり上げない)。
(function(R){const LG=n=>Math.round(Math.log2(n));
function fft1(re,im,o,s,n,inv,co,si,rv){for(let i=0;i<n;i++){const j=rv[i];if(j>i){const a=o+i*s,b=o+j*s;let t=re[a];re[a]=re[b];re[b]=t;t=im[a];im[a]=im[b];im[b]=t}}
 for(let m=2;m<=n;m*=2){const h=m>>1,q=n/m;for(let k=0;k<h;k++){const c=co[k*q],d=inv?si[k*q]:-si[k*q];for(let i=k;i<n;i+=m){const a=o+i*s,b=a+h*s,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}}
class Ike{constructor(W,H,o={}){Object.assign(this,{W,H,N:W*H,c:12,k0:1.1,gam:.13,s:1.5,dt:1/14},o);const N=this.N;this.tb={};for(const n of[W,H]){const co=new Float64Array(n/2),si=new Float64Array(n/2),rv=new Int32Array(n),L=LG(n);for(let i=0;i<n/2;i++){co[i]=Math.cos(2*Math.PI*i/n);si[i]=Math.sin(2*Math.PI*i/n)}for(let i=0;i<n;i++){let r=0;for(let b=0;b<L;b++)if(i>>b&1)r|=1<<(L-1-b);rv[i]=r}this.tb[n]={co,si,rv}}
  this.om=new Float32Array(N);this.g=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const kx=2*Math.PI*(x>W/2?x-W:x)/W,ky=2*Math.PI*(y>H/2?y-H:y)/H,k=Math.hypot(kx,ky),i=y*W+x;this.om[i]=this.c*k/Math.sqrt(1+(k/this.k0)**2);this.g[i]=k?-Math.exp(-k*k*this.s*this.s/2)*2*Math.PI*this.s*this.s:0}
  this.re=new Float32Array(N);this.im=new Float32Array(N);this.vr=new Float32Array(N);this.vi=new Float32Array(N)}
 fft(re,im,inv){const{W,H,N,tb}=this;for(let y=0;y<H;y++)fft1(re,im,y*W,1,W,inv,tb[W].co,tb[W].si,tb[W].rv);
  // たての向きは、横一列をまとめて動かす(写すより、ずっと速い)
  const{co,si,rv}=tb[H];for(let i=0;i<H;i++){const j=rv[i];if(j>i)for(let x=0,a=i*W,b=j*W;x<W;x++,a++,b++){let t=re[a];re[a]=re[b];re[b]=t;t=im[a];im[a]=im[b];im[b]=t}}
  for(let m=2;m<=H;m*=2){const h=m>>1,q=H/m;for(let k=0;k<h;k++){const c=co[k*q],d=inv?si[k*q]:-si[k*q];for(let i=k;i<H;i+=m){for(let x=0,a=i*W,b=(i+h)*W;x<W;x++,a++,b++){const u=re[b]*c-im[b]*d,v=re[b]*d+im[b]*c;re[b]=re[a]-u;im[b]=im[a]-v;re[a]+=u;im[a]+=v}}}}
  if(inv)for(let i=0;i<N;i++){re[i]/=N;im[i]/=N}}
 // 時を d 進める。どの長さでも、ずれない
 susumu(d){const{N,om,re,im,vr,vi}=this,e=Math.exp(-this.gam*d);for(let i=0;i<N;i++){const c=Math.cos(om[i]*d)*e,s=Math.sin(om[i]*d)*e,a=re[i],b=im[i],p=vr[i],q=vi[i];re[i]=a*c+p*s;im[i]=b*c+q*s;vr[i]=p*c-a*s;vi[i]=q*c-b*s}}
 // 粒を落とす。s は粒の太さのちがい(ふつうは 1)
 otosu(x,y,a,f=1){const{W,H,re,im,g,om}=this,cx=new Float64Array(W*2);for(let i=0;i<W;i++){const p=-2*Math.PI*(i>W/2?i-W:i)*x/W;cx[2*i]=Math.cos(p);cx[2*i+1]=Math.sin(p)}for(let j=0;j<H;j++){const kj=j>H/2?j-H:j,p=-2*Math.PI*kj*y/H,c=Math.cos(p),s=Math.sin(p);for(let i=0,n=j*W;i<W;i++,n++){let G=g[n]*a;if(f!==1){const kx=2*Math.PI*(i>W/2?i-W:i)/W,ky=2*Math.PI*kj/H;G=(kx||ky)?-a*f*f*2*Math.PI*this.s**2*Math.exp(-(kx*kx+ky*ky)*(this.s*f)**2/2):0}re[n]+=G*(cx[2*i]*c-cx[2*i+1]*s);im[n]+=G*(cx[2*i]*s+cx[2*i+1]*c)}}}
 // いまの水面(と、二つめの物 b があれば、それも一度に)
 mieru(){const r=this.re.slice(),i=this.im.slice();this.fft(r,i,true);return r}
 saki(d){const{N,om}=this,r=new Float32Array(N),q=new Float32Array(N),e=Math.exp(-this.gam*d);for(let i=0;i<N;i++){const c=Math.cos(om[i]*d)*e,s=Math.sin(om[i]*d)*e;r[i]=this.re[i]*c+this.vr[i]*s;q[i]=this.im[i]*c+this.vi[i]*s}return[r,q]}
}
// ---- 雨をえらぶ ----
class Ame{constructor(ike,o={}){this.k=ike;this.C=[];Object.assign(this,{lo:1.2,hi:7,max:1.0,kazu:700,maru:10,masu:16,amari:1.6,omo:null},o);const{N,om,g,dt,W,H}=ike,w=this.w=this.omo||new Float32Array(N).fill(1),L=Math.ceil(2*this.hi/dt)+2;this.J=[];
  // 二つの粒のかさなりは、ずれと、時の差・和だけの表になる
  for(let a=0;a<L;a+=2){const r=new Float32Array(N),i=new Float32Array(N);for(let n=0;n<N;n++){const G=g[n]*g[n]*w[n];r[n]=G*Math.cos(om[n]*a*dt);i[n]=G*Math.cos(om[n]*(a+1)*dt)}
   // r と i は偶の形なので、二枚をまとめて逆にもどせる
   ike.fft(r,i,true);this.J.push(r,i)}}
 // cos(ω·l·dt)·形 を、時ごとにとっておく
 co(l){let c=this.C[l];if(!c){const{N,om,g,dt,gam}=this.k,e=Math.exp(-gam*dt*l);c=this.C[l]=new Float32Array(N);for(let n=0;n<N;n++)c[n]=g[n]*Math.cos(om[n]*dt*l)*e}return c}
 kasanari(a,b){const{W,H,dt,gam}=this.k,x=(a.x-b.x+W)%W,y=(a.y-b.y+H)%H,n=y*W+x;return .5*Math.exp(-gam*dt*(a.l+b.l))*(this.J[Math.abs(a.l-b.l)][n]+this.J[a.l+b.l][n])}
 // R: T の時の「ほしい水面 − このままの水面」(k の形)。left: T までの秒。返すのは粒 {x,y,a,l}(T の l·dt 秒前に落ちる)
 erabu(R,left,rnd=Math.random){const k=this.k,{N,W,H,om,g,dt,gam}=k,w=this.w,lo=Math.ceil(this.lo/dt),hi=Math.min(Math.floor(this.hi/dt),Math.floor(left/dt)),D=[],B=[],rr=R[0].slice(),ri=R[1].slice(),pw=q=>{let s=0;for(let i=0;i<N;i++)s+=w[i]*(q[0][i]**2+q[1][i]**2);return s/N},P0=pw(R);
  if(hi<lo)return{D,nokori:1};const maru=this.maru,per=Math.ceil(this.kazu/maru),taba=new Uint16Array(N/this.masu**2),quota=this.kazu/taba.length*this.amari,use=new Uint8Array(N*1),lv=[];
  for(let m=0;m<maru;m++){const n0=D.length;
   // この回に見る時をえらぶ。二つずつ、一度に見る
   const ls=[];const q=16;for(let i=0;i<q;i++)ls.push(lo+Math.floor((i+rnd())/q*(hi-lo+1)));const kouho=[];
   for(let i=0;i<q;i+=2){const l1=ls[i],l2=ls[i+1],a=new Float32Array(N),b=new Float32Array(N),C1=this.co(l1),C2=this.co(l2);for(let n=0;n<N;n++){const c=C1[n]*w[n],d=C2[n]*w[n];a[n]=rr[n]*c-ri[n]*d;b[n]=ri[n]*c+rr[n]*d}k.fft(a,b,true);
    for(const[l,z]of[[l1,a],[l2,b]]){const n2=.5*Math.exp(-2*gam*dt*l)*(this.J[0][0]+this.J[2*l][0]),Q=this.masu,X=W/Q;for(let v=0;v<H/Q;v++)for(let u=0;u<X;u++){if(taba[v*X+u]>=quota)continue;let m=0,p=-1;for(let y=v*Q;y<v*Q+Q;y++)for(let x=u*Q;x<u*Q+Q;x++){const n=y*W+x;if(z[n]>m&&!use[n]){m=z[n];p=n}}if(p>=0)kouho.push([m*m/n2*(.35+.65*rnd()),p,l,v*X+u])}}}
   kouho.sort((p,q)=>q[0]-p[0]);const tk={};for(const c of kouho){if(D.length-n0>=per)break;if((tk[c[2]]||0)>=per/q*1.1)continue;const x=c[1]%W,y=c[1]/W|0;if(use[c[1]]||taba[c[3]]>=quota)continue;use[c[1]]=1;taba[c[3]]++;tk[c[2]]=(tk[c[2]]||0)+1;D.push({x,y,l:c[2],a:0,b:0})}
   this.awase(D,n0,R,m===maru-1?60:14);[rr.set(R[0]),ri.set(R[1])];this.hiku(D,rr,ri)}
  return{D:D.filter(d=>d.a>.02*this.max),nokori:pw([rr,ri])/P0}}
 // 大きさを、いっしょに合わせなおす(0 以上、max まで)
 awase(D,n0,R,mawari){const{N,W,H,om,g,dt,gam}=this.k,w=this.w,k=this.k,n=D.length;
  // 相関:時ごとにまとめて
  const by={};for(let i=n0;i<n;i++)(by[D[i].l]||(by[D[i].l]=[])).push(D[i]);const ls=Object.keys(by).map(Number);for(let i=0;i<ls.length;i+=2){const l1=ls[i],l2=ls[i+1]??l1,a=new Float32Array(N),b=new Float32Array(N),C1=this.co(l1),C2=this.co(l2);for(let m=0;m<N;m++){const c=C1[m]*w[m],d=C2[m]*w[m];a[m]=R[0][m]*c-R[1][m]*d;b[m]=R[1][m]*c+R[0][m]*d}k.fft(a,b,true);for(const d of by[l1])d.b=a[d.y*W+d.x];if(l2!==l1)for(const d of by[l2])d.b=b[d.y*W+d.x]}
  const M=this._M&&this._M.length>=this.kazu*1.3*this.kazu*1.3?this._M:(this._M=new Float32Array(Math.ceil(this.kazu*1.3)**2)),S=Math.floor(Math.sqrt(M.length));for(let i=n0;i<n;i++)for(let j=0;j<=i;j++)M[i*S+j]=M[j*S+i]=this.kasanari(D[i],D[j]);
  const A=Float64Array.from(D,d=>d.a);for(let t=0;t<mawari;t++)for(let i=0;i<n;i++){let s=D[i].b;const o=i*S;for(let j=0;j<n;j++)s-=M[o+j]*A[j];A[i]=Math.max(0,Math.min(this.max,A[i]+s/M[o+i]))}D.forEach((d,i)=>d.a=A[i])}
 // 粒のぶんを引いた、のこり
 hiku(D,rr,ri){const{N,W,om,g,dt,gam}=this.k,by={};for(const d of D)if(d.a)(by[d.l]||(by[d.l]=[])).push(d);for(const L in by){const a=new Float32Array(N),b=new Float32Array(N),C=this.co(+L);for(const d of by[L])a[d.y*W+d.x]+=d.a;this.k.fft(a,b,false);for(let n=0;n<N;n++){const c=C[n];rr[n]-=a[n]*c;ri[n]-=b[n]*c}}}
}
R.Nami={Ike,Ame}})(typeof self!=="undefined"?self:globalThis);
if(typeof module!=="undefined")module.exports=globalThis.Nami;
