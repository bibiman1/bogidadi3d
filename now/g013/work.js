// 皿の中の粒は、ひとつ残らず、皿。いま見ている皿も、もっと大きな皿の中の、ひとつぶ。
// 粒の動きは g012 と同じ、水の流れだけの計算。絵をひとつずつすすめ(花 魚 家 ねこ 船 かさ)、道を逆にたどって花にもどるので、十たび外へ出ると、始めと同じ皿になる。
(async()=>{const K=await(await fetch("e.json")).json(),Z=new Float64Array(await(await fetch("tsubu.bin")).arrayBuffer()),c=document.getElementById("c"),g=c.getContext("2d"),mk=()=>{const q=document.createElement("canvas");return[q,q.getContext("2d")]},[ku,kg]=mk(),[ima,ig]=mk();
const P=new Float64Array(K.michi.map(v=>v/1048576)),N=P.length/2-1,M=K.dai+K.kon,G=K.r,FU=1.06,BAI=2*FU/G,IRO=["#e87628","#263a60"],FUCHI=["#f08a3e","#35507f"],NOKORI=.36;
// それぞれの段で、まぜる秒と、外へ引く秒。だんだん速くなり、始めの皿にもどる所で、ゆるむ
const MAZE=[6.4,5.8,5.4,5,4.8,4.6,4.4,4.4,4.6,5.6],HIKU=[8.8,7.8,7.2,6.8,6.5,6.3,6.3,6.4,7,8.8],TOMARU=[1.2,.8,.6,.5,.4,.4,.35,.35,.4,.6],MA=[.9,.7,.6,.5,.4,.4,.35,.35,.5,1];
const X=Z.slice(),E=Z.slice(),OBOE=[Z.slice()];let w,h,dp,R,dan=0,t=0,st="tomaru",iku=0,saki=1,tama=9,kuru=0,MIP={};
// 段 d のまぜは、絵 d 番から d+1 番へ(五から先は、もどり)
const e0=d=>d<=5?d:10-d,muki=d=>d<5?1:-1;
function size(){dp=Math.min(2.5,devicePixelRatio||1);w=innerWidth;h=innerHeight;for(const q of[c,ku,ima]){q.width=Math.round(w*dp);q.height=Math.round(h*dp)}R=Math.min(w,h)/2.2*dp;MIP={};tama=9}
const ten=(b,q,cx,cy,Q)=>{const r=Math.max(1,Math.round(Q*G));for(let e=0;e<2;e++){b.fillStyle=IRO[e];b.beginPath();for(let k=e?K.dai:0,m=e?M:K.dai;k<m;k++)b.rect(Math.round(cx+q[2*k]*Q-r/2),Math.round(cy+q[2*k+1]*Q-r/2),r,r);b.fill()}};
const sara=(b,x,y,r,e)=>{const f=b.createLinearGradient(x-r,y-r,x+r,y+r);f.addColorStop(0,FUCHI[e]);f.addColorStop(1,IRO[e]);b.fillStyle=f;b.beginPath();b.arc(x,y,r*FU,0,7);b.fill();const q=b.createLinearGradient(x,y-r,x,y+r);q.addColorStop(0,"#e9dfc9");q.addColorStop(.12,"#f6efe0");q.addColorStop(1,"#fbf6ea");b.fillStyle=q;b.beginPath();b.arc(x,y,r*.985,0,7);b.fill()};
// 絵 p のそろった皿を、大きさごとにとっておく(粒として、たくさん置くため)
function mip(p,e){const k=p+"_"+e;if(MIP[k])return MIP[k];const L=[];let s=Math.ceil(R*2*1.2);{const[q,b]=mk();q.width=q.height=s;b.fillStyle="rgba(70,45,15,.10)";for(let i=1;i<6;i++){b.beginPath();b.arc(s/2+R*.012*i,s/2+R*.016*i,R*FU*(1+.004*i),0,7);b.fill()}sara(b,s/2,s/2,R,e);ten(b,OBOE[p],s/2,s/2,R);L.push(q)}while(s>12){s=Math.ceil(s/2);const[q,b]=mk();q.width=q.height=s;b.imageSmoothingQuality="high";b.drawImage(L[L.length-1],0,0,s,s);L.push(q)}return MIP[k]=L}
const oku=(b,x,y,r,p,e)=>{const L=mip(p,e),s=r*2*1.2;let i=0;while(i<L.length-1&&L[i+1].width>=s)i++;b.drawImage(L[i],x-s/2,y-s/2,s,s)};
addEventListener("resize",size);size();
// 止まる → まぜる → 間 → 外へ引く。引いた先の大きな皿も、おなじ絵。そこから、また、まぜる
function step(d){t+=d;tama+=d;
 if(st==="tomaru"){if(t<TOMARU[dan])return;st="maze";t=0;iku=0}
 if(st==="ma"){if(t<MA[dan])return;st="hiku";t=0}
 if(st==="hiku"){if(t<HIKU[dan])return;st="tomaru";t=0;dan++;if(dan>9){dan=0;kuru++;X.set(Z);E.set(Z)}return}
 const D=MAZE[dan],m=Math.min(N,Math.floor(Math.min(1,t/D)*N));let n=0;while(iku<m&&n<14){E.set(X);const i=muki(dan)>0?iku:N-1-iku;Nagare.susumu(X,M,P,i,muki(dan),K.S2);iku++;n++}if(n===14&&iku<m)t=iku/N*D;
 if(iku>=N){const p=e0(dan+1);if(muki(dan)>0){if(!OBOE[p])OBOE[p]=X.slice()}else X.set(OBOE[p]);E.set(X);st="ma";t=0}}
const yuru=x=>x*x*x*(10-15*x+6*x*x);
// 引き方:まわりも皿だと見える所で、ひと息。もう一度、皿の群れが大きな絵だと見える所で、ひと息。それから外の皿へ
const H=[.3,.4,.74,.88],Z1=.57,Z2=.08,zk=q=>q<H[0]?1-(1-Z1)*yuru(q/H[0]):q<H[1]?Z1:q<H[2]?Z1+(Z2-Z1)*yuru((q-H[1])/(H[2]-H[1])):q<H[3]?Z2:Z2*(1-yuru((q-H[3])/(1-H[3]))),tomari=()=>{if(st!=="hiku")return st!=="maze"&&t>.25;const q=t/HIKU[dan];return q>H[0]&&q<H[1]||q>H[2]&&q<H[3]};
function draw(){if(tama>1/32){const W=ima.width,V=ima.height,cx=W/2,cy=V/2,maze=st==="maze",T=maze?t/MAZE[dan]:0,u=maze?Math.min(1,Math.max(0,T*N-iku)):1,u1=1-u,rin=n=>K.oya[n%10]>=K.dai?1:0;
  ig.fillStyle="#f7f0e1";ig.fillRect(0,0,W,V);
  const mise=(x,y,Q,e,q)=>{ig.fillStyle="rgba(70,45,15,.10)";for(let i=1;i<6;i++){ig.beginPath();ig.arc(x+Q*.012*i,y+Q*.016*i,Q*FU*(1+.004*i),0,7);ig.fill()}sara(ig,x,y,Q,e);if(q)ten(ig,q,x,y,Q)};
  if(st!=="hiku"){mise(cx,cy,R,rin(dan),maze?X.map((v,i)=>v*u+E[i]*u1):X)
   if(maze){const s0=Math.max(0,Math.min(N,iku-u1)),s=muki(dan)>0?s0:N-s0,j=Math.min(N-1,s|0),q=s-j,x=cx+(P[2*j]*(1-q)+P[2*j+2]*q)*R,y=cy+(P[2*j+1]*(1-q)+P[2*j+3]*q)*R,r=R*.075;ig.globalAlpha=Math.max(0,Math.min(1,T*20,(1-T)*20));ig.fillStyle="rgba(80,50,15,.22)";ig.beginPath();ig.arc(x+r*.6,y+r*.7,r*1.05,0,7);ig.fill();const F=ig.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.05);F.addColorStop(0,"#d9a869");F.addColorStop(.6,"#a8713a");F.addColorStop(1,"#77481e");ig.fillStyle=F;ig.beginPath();ig.arc(x,y,r,0,7);ig.fill();ig.globalAlpha=1}}
  else{ // 外の皿の大きさ Q は、同じ割合でちぢむ。いまの皿 jp は、まんなかから、外の皿での自分の場所へ
   const z=zk(t/HIKU[dan]),Q=R*Math.pow(BAI,z),QM=R*BAI,jp=K.oya[dan],p=e0(dan+1),f=1-R*(QM-Q)/(Q*(QM-R)),kx=X[2*jp]*f,ky=X[2*jp+1]*f,px=Q*G,rs=px/2/FU;
   if(Q<R*14){ig.globalAlpha=Math.min(1,(R*14-Q)/(R*6));mise(cx-kx*Q,cy-ky*Q,Q,rin(dan+1));ig.globalAlpha=1}
   if(px<2.9*dp)ten(ig,X,cx-kx*Q,cy-ky*Q,Q);
   else{const iro=Math.min(1,Math.max(0,(9*dp-px)/(8*dp))),kage=Math.min(1,(1-z)*9);for(let k=0;k<=M;k++){const i=k===M?jp:k;if(k===jp)continue;const x=cx+(X[2*i]-kx)*Q,y=cy+(X[2*i+1]-ky)*Q;if(x<-px||y<-px||x>W+px||y>V+px)continue;const e=i>=K.dai?1:0,al=i===jp?1:kage;ig.globalAlpha=al;if(iro<1)oku(ig,x,y,rs,p,e);if(iro>0){ig.globalAlpha=iro*al;ig.fillStyle=IRO[e];ig.beginPath();ig.arc(x,y,px/2,0,7);ig.fill()}ig.globalAlpha=1}}}
  kg.globalAlpha=Math.max(tomari()?.3:0,1-Math.exp(-tama/(st==="hiku"?.29:NOKORI)));kg.drawImage(ima,0,0);tama=0}
 g.drawImage(ku,0,0)}
window._t={step,draw,get S(){return{dan,st,t,iku,kuru}}};let l=performance.now();(function f(a){if(!window._stop){const d=Math.min(.1,(a-l)/1000);l=a;step(d>0?d:0);draw()}requestAnimationFrame(f)})(l)})();
