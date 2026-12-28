// 象が、鼻で、自分をかく。鼻は 121 本の棒のつながりで、どの棒も、決まった速さで回っているだけ。
// 棒の長さと向きが、そのまま、かかれる絵になる。だから鼻の形は、自分の鼻までふくめた自分の姿から、ひとつに決まる(tools/evolve/oya/)。
// かかれた象の体と鼻は、かかれた線から読みとる。元の形は、どこからも写していない。りんごで鼻が曲がれば、子の姿もゆがむ。
(async()=>{const J=await(await fetch("hana.json")).json(),cv=document.getElementById("c"),g=cv.getContext("2d"),tate=innerHeight>=innerWidth,H=J[tate?"tate":"yoko"],{s,tau,f,marks,pen}=H,N=f.length,TP=Math.PI*2,M=2400,[RX,RY]=H.root;
const A0=pen[0],KA=[pen[1],pen[2]],MI=[pen[3],pen[4]],ME=[pen[5],pen[6]],rnd=Math.random,yu=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const futo=p=>.022+.128*Math.pow(1-Math.min(1,p),1.7);
// 鼻の先。u は時計(一まわりで 1)
function saki(c,u){let x=RX,y=RY;for(let j=0;j<N;j++){const a=TP*f[j]*u,C=Math.cos(a),S=Math.sin(a),[p,q]=c[j];x+=p*C-q*S;y+=p*S+q*C}return[x,y]}
function fushi(c,u){let x=RX,y=RY;const o=[[x,y]];for(let j=0;j<N;j++){const a=TP*f[j]*u,C=Math.cos(a),S=Math.sin(a),[p,q]=c[j];x+=p*C-q*S;y+=p*S+q*C;o.push([x,y])}return o}
// 線を、節の時刻の所で読む。返すのは、子の棒と、子の鼻のつけ根
function yomu(at){const v=marks.map(m=>at((m+tau)%1)),c=[];for(let j=0;j<N;j++)c.push([-(v[j+1][0]-v[j][0])/s,(v[j+1][1]-v[j][1])/s]);return[c,v[0]]}
// 角がまるくなる分の、読みなおし。どの象にも同じだけ足す
const[c0,z0]=yomu(u=>saki(H.c,u)),OFF=H.c.map((q,j)=>[q[0]-c0[j][0],q[1]-c0[j][1]]),E0=[H.D[0]-s*RX-z0[0],H.D[1]+s*RY-z0[1]];
const kopi=c=>c.map(q=>q.slice()),toP=(z,r)=>[RX-(z[0]-r[0])/s,RY+(z[1]-r[1])/s];
// 象ひとつ:c 鼻の棒、P 体の線(自分の目もりで、かかれた線そのまま)、T 置き場所[x,y,大きさ,向き]
let zou=[],ko=null,u=0,fase=0,ft=0,dai=0,tsugi=1,ringo=null,cam=null,nx=0;
{const P=new Float32Array(M*2);for(let i=0;i<M;i++){const q=toP(saki(H.c,i/M),[z0[0]+E0[0],z0[1]+E0[1]]);P[2*i]=q[0];P[2*i+1]=q[1]}zou.push({c:kopi(H.c),P,T:[0,0,1,1],u:0,iro:1,hop:9})}
const W=(T,x,y)=>[T[0]+T[3]*T[2]*x,T[1]+T[2]*y];
let vw,vh,px;function size(){const d=Math.min(2,devicePixelRatio||1);px=d;cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);vw=cv.width;vh=cv.height;mato=null}addEventListener("resize",size);let mato=null;size();
// いまの象と、これからかかれる子が、入るように見る
function nerau(){const z=zou[zou.length-1],T=z.T;let a=9,b=9,p=-9,q=-9;const inn=(x,y)=>{const w=W(T,x,y);a=Math.min(a,w[0]);p=Math.max(p,w[0]);b=Math.min(b,w[1]);q=Math.max(q,w[1])};for(let i=0;i<M;i+=12){const t=(i/M-tau+1)%1;if(t>KA[0]&&t<KA[1])inn(z.P[2*i],z.P[2*i+1])}for(let i=0;i<300;i++){const w=saki(z.c,i/300);inn(...w)}a=Math.max(a,-2.6);p=Math.min(p,2.6);b=Math.max(b,-2);q=Math.min(q,3);const k=Math.min(vw/(p-a)/1.12,vh/(q-b)/1.12);mato=[(a+p)/2,(b+q)/2,Math.log(k/vw)];if(!cam)cam=mato.slice()}
function hiku(){let a=1e9,b=1e9,p=-1e9,q=-1e9;for(const z of zou.slice(-(tsugi>8?8:7))){for(let i=0;i<M;i+=12){const t=(i/M-tau+1)%1;if(t>KA[0]&&t<KA[1]){const w=W(z.T,z.P[2*i],z.P[2*i+1]);a=Math.min(a,w[0]);p=Math.max(p,w[0]);b=Math.min(b,w[1]);q=Math.max(q,w[1])}}}q+=1.2;const k=Math.min(vw/(p-a)/1.1,vh/(q-b)/1.1);mato=[(a+p)/2,(b+q)/2,Math.log(k/vw)]}
function hajime(){u=0;ko={L:new Float32Array(M*2),n:0};nx=0;nerau()}hajime();
// りんご:いまの象の、k 番めの節に落ちる
function otosu(k){const z=zou[zou.length-1],V=fushi(z.c,z.u),w=W(z.T,...V[k]);ringo={t:0,k,x:w[0],y:w[1]+.06,b:-(.45+.25*rnd()),done:0,z}}
function mageru(z,k,b){const C=Math.cos(b),S=Math.sin(b);for(let j=k;j<N;j++){const a=z.c[j];z.c[j]=[a[0]*C-a[1]*S,a[0]*S+a[1]*C]}}
const NAGA=()=>dai===0?9:7.4;
function step(d){d=Math.min(d,.1);const z=zou[zou.length-1];ft+=d;if(!mato)nerau();
 for(const q of zou){q.hop+=d;if(q!==z)q.tatamu=yu((q.hop-q.h0-.45)/.9)}
 if(ringo){const r=ringo,o=r.t;r.t+=d;const a=Math.max(0,Math.min(1,(o-.9)/.22)),b=Math.max(0,Math.min(1,(r.t-.9)/.22));if(b>a&&r.z===z){mageru(z,r.k,r.b*(b-a));if(b===1)nerau()}if(r.t>2.9)ringo=null}
 if(fase===0){if(dai>=tsugi&&!ringo&&!z.kizu&&ft>.35){z.kizu=1;tsugi=dai+7+Math.floor(rnd()*2);otosu(1+Math.floor(rnd()*3))}if(mT>3&&mt<.8)return ugoku(d);if(ft>(dai?.55:.9)&&!ringo||ringo&&ringo.t>1.5&&ft>.55){fase=1;ft=0}}
 else if(fase===1){const T=NAGA();// はじめと終わりだけ、ゆっくり
  const x=Math.min(1,ft/T),e=.07,v=1/(1-e);u=x<e?v*x*x/2/e:x>1-e?1-v*(1-x)*(1-x)/2/e:v*(x-e/2);z.u=u;const m=Math.min(M,Math.floor(u*M+1e-6));for(;ko.n<m;ko.n++){const w=saki(z.c,ko.n/M);ko.L[2*ko.n]=w[0];ko.L[2*ko.n+1]=w[1]}
  if(x>=1){z.u=0;umare(z)}}
 else if(fase===2&&ft>.9){if(dai===tsugi-1){fase=3;ft=0;hiku()}else{fase=0;ft=0;hajime()}}
 // 七代ごとに、うしろへ引いて、家系をぜんぶ見る
 else if(fase===3&&mt>=1&&ft>mT+2){fase=0;ft=0;hajime()}
 ugoku(d)}
// 見る所を動かす。大きさは、同じ割合でかわっていく
let mae=null,mk=null,mt=0,mT=1;function ugoku(d){if(mk!==mato){mk=mato;mae=cam.slice();mt=0;mT=Math.max(1.8,Math.abs(mato[2]-cam[2])*3.8)}mt=Math.min(1,mt+d/mT);const x=yu(mt),L=mae[2]+(mato[2]-mae[2])*x,a=Math.exp(-mae[2]),b=Math.exp(-mato[2]),w=Math.abs(b/a-1)>.05?(Math.exp(-L)-a)/(b-a):x;cam=[mae[0]+(mato[0]-mae[0])*w,mae[1]+(mato[1]-mae[1])*w,L]}
// かかれた線が、象になる
function umare(z){const at=q=>{const i=q*M,a=Math.floor(i)%M,b=(a+1)%M,w=i-Math.floor(i);return[ko.L[2*a]*(1-w)+ko.L[2*b]*w,ko.L[2*a+1]*(1-w)+ko.L[2*b+1]*w]};let[c,r]=yomu(at);c=c.map((q,j)=>[q[0]+OFF[j][0],q[1]+OFF[j][1]]);r=[r[0]+E0[0],r[1]+E0[1]];
 const P=new Float32Array(M*2);for(let i=0;i<M;i++){const q=toP([ko.L[2*i],ko.L[2*i+1]],r);P[2*i]=q[0];P[2*i+1]=q[1]}
 // 置き場所:親の目もりの中で、左右がかえり、小さい
 const t=z.T,w=W(t,...r),S=t[2]*s,m=-t[3],T=[w[0]-m*S*RX,w[1]-S*RY,S,m];z.h0=z.hop;zou.push({c,P,T,u:0,iro:0,hop:0});ko=null;fase=2;ft=0;dai++;
 // 新しい象を、ものさしの真ん中にする
 for(const q of zou){if(q.T===T)continue;q.T=[(q.T[0]-T[0])/S,(q.T[1]-T[1])/S,q.T[2]/S,q.T[3]]}if(ringo){ringo.x=(ringo.x-T[0])/S;ringo.y=(ringo.y-T[1])/S;ringo.k2=1/S}cam=[(cam[0]-T[0])/S,(cam[1]-T[1])/S,cam[2]+Math.log(S)];T[0]=T[1]=0;T[2]=1;if(zou.length>14)zou.shift();nerau()}
// さわると、りんごが落ちる
addEventListener("pointerdown",()=>{if(!ringo&&fase<2&&zou[zou.length-1].iro>=1)otosu(1+Math.floor(rnd()*3))});
// ---- かく ----
const SUMI="#2c2a35",IRO="#8fa6b5",MIMI="#a9b9c3";let KK=1;const X=x=>vw/2+(x-cam[0])*KK,Y=y=>vh/2-(y-cam[1])*KK;
function sen(pt,a,b,st,z){const o=[];for(let i=Math.ceil(a*M);i<=b*M;i+=st)o.push(pt((i+Math.round(tau*M))%M));return o}
const michi=(o)=>{g.beginPath();o.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
function hana(o,sz,iro){// o:[x,y,p] つけ根から先へ
 const w=sz*KK,fu=.024*w;g.lineCap="round";g.lineJoin="round";for(const[ad,co]of iro>0?[[fu,SUMI],[-fu,IRO]]:[[fu,SUMI]]){g.strokeStyle=co;for(let i=1;i<o.length;i++){let h=futo((o[i][2]+o[i-1][2])/2)*w+ad;if(ad<0){h=h*iro;if(h<.4||o[i][2]>.8)continue}g.lineWidth=Math.max(.7,h);g.beginPath();g.moveTo(o[i-1][0],o[i-1][1]);g.lineTo(o[i][0],o[i][1]);g.stroke()}}}
const FP=marks.map(m=>m/A0),FM=FP.slice(1).map((p,i)=>(p+FP[i])/2);
// 節の角をまるめた鼻の、p の所(0 つけ根、1 先)
function maru(V,p){let k=0;while(k<N&&FM[k]<=p)k++;const m=i=>[(V[i][0]+V[i+1][0])/2,(V[i][1]+V[i+1][1])/2],l=(a,b,w)=>[a[0]*(1-w)+b[0]*w,a[1]*(1-w)+b[1]*w];if(!k)return l(V[0],m(0),p/FM[0]);if(k===N)return l(m(N-1),V[N],(p-FM[N-1])/(1-FM[N-1]||1));const w=(p-FM[k-1])/(FM[k]-FM[k-1]);return l(l(m(k-1),V[k],w),l(V[k],m(k),w),w)}
function zouwo(z){const T=z.T,sz=T[2],kasa=sz*KK;if(kasa<2)return;const hp=z.hop<.8?Math.sin(Math.min(1,z.hop/.55)*Math.PI)*.07:0;const pt=i=>{const w=W(T,z.P[2*i],z.P[2*i+1]+hp);return[X(w[0]),Y(w[1])]};const st=kasa<120*px?8:4,lw=.026*kasa;z.iro=yu((z.hop-.05)/.5);
 const b=sen(pt,...KA,st);if(b.every(p=>p[1]>vh+lw*4||p[1]<-lw*4))return;g.lineJoin=g.lineCap="round";if(z.iro){const q=W(T,RX,RY+hp);michi([...b,[X(q[0]),Y(q[1])]]);g.closePath();g.globalAlpha=z.iro;g.fillStyle=IRO;g.fill();g.strokeStyle=SUMI;g.lineWidth=Math.max(.7,lw);g.stroke();g.globalAlpha=1}michi(b);g.strokeStyle=SUMI;g.lineWidth=Math.max(.7,lw);g.stroke();
 const V=fushi(z.c,z.u),h=yu(z.hop/.6),o=[];// 線の鼻から、棒の鼻へ
 for(let i=0,e=A0*M,g1=e*(1-.6*(z.tatamu||0));i<=g1;i+=i>e*.6?2:5){const p=i/e,v=maru(V,p),n=W(T,v[0],v[1]+hp);let a=X(n[0]),b=Y(n[1]);if(h<1){const l=pt((i+Math.round(tau*M))%M);a=l[0]+(a-l[0])*h;b=l[1]+(b-l[1])*h}o.push([a,b,p])}
 const mimi=sen(pt,...MI,st);michi(mimi);if(z.iro){g.globalAlpha=z.iro;g.fillStyle=MIMI;g.fill();g.globalAlpha=1}g.stroke();michi(sen(pt,...ME,3));g.fillStyle=SUMI;g.fill();g.stroke();return()=>{hana(o,sz,z.iro);if(z.iro){g.globalAlpha=z.iro;g.strokeStyle=IRO;g.lineWidth=futo(0)*kasa*.55;const q=[X(W(T,RX,RY+hp)[0]),Y(W(T,RX,RY+hp)[1])],n=W(T,RX-.07,RY-.01+hp);g.beginPath();g.moveTo(...q);g.lineTo(X(n[0]),Y(n[1]));g.stroke();g.globalAlpha=1;michi(sen(pt,...ME,3));g.fillStyle=g.strokeStyle=SUMI;g.lineWidth=Math.max(.7,lw);g.fill();g.stroke()}}}
function draw(){KK=Math.exp(cam[2])*vw;g.fillStyle="#efe4cd";g.fillRect(0,0,vw,vh);
 const hs=[];for(const z of zou){for(;hs.length;)hs.pop()();const h=zouwo(z);if(h)hs.push(h)}
 // いまの象の鼻は、かいている線の上に
 if(ko&&ko.n){const T=zou[zou.length-1].T,kasa=T[2]*s*KK;g.strokeStyle=SUMI;g.lineJoin=g.lineCap="round";const P=i=>{const w=W(T,ko.L[2*i],ko.L[2*i+1]);return[X(w[0]),Y(w[1])]};let ima=0;for(let i=0;i<ko.n;i++){const t=(i/M-tau+1)%1,on=t<=A0?1:t>=KA[0]&&t<=KA[1]||t>=MI[0]&&t<=MI[1]||t>=ME[0]&&t<=ME[1]?2:0;if(on===2){if(ima!==2){g.beginPath();g.moveTo(...P(i));ima=2}else g.lineTo(...P(i))}if(on!==2&&ima===2||i===ko.n-1&&ima===2){g.lineWidth=Math.max(.7,.026*kasa);g.stroke();ima=0}if(on===1&&i){g.lineWidth=Math.max(.7,(futo(t/A0)+.024)*kasa);g.beginPath();g.moveTo(...P(i-1));g.lineTo(...P(i));g.stroke()}}}
 if(hs.length)hs[hs.length-1]();
 if(ringo){const r=ringo,q=r.k2||1,t=r.t;let x=r.x,y=r.y;if(t<.9)y+=q*(1-t/.9)*(1+t/.9)*3;else{const e=t-.9;x-=q*.5*e*zou[zou.length-1].T[3];y+=q*(1.3*e-4*e*e)}const R=.085*q*KK,a=X(x),b=Y(y+.05*q);g.fillStyle="#c8402f";g.strokeStyle=SUMI;g.lineWidth=R*.28;g.beginPath();g.arc(a,b,R,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(a,b-R*.8);g.lineTo(a+R*.3,b-R*1.6);g.stroke()}}
window._t={step,draw,otosu,nashi(){tsugi=1e9},get S(){return{dai,fase,ft,u,cam,mato,n:zou.length,kizu:zou[zou.length-1].c.reduce((a,q,j)=>a+Math.hypot(q[0]-H.c[j][0],q[1]-H.c[j][1]),0)}}};
let l=performance.now();(function fr(a){if(!window._stop){step(Math.max(0,Math.min(.1,(a-l)/1000)));draw()}l=a;requestAnimationFrame(fr)})(l)})();
