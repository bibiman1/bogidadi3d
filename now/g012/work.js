// 上の皿(横長なら左)と下の皿は、ほとんどおなじ花。下の粒だけ、置き場所を tools/evolve/kaki でえらんである。かきまぜ方は、どちらもおなじ計算で、まったく同じ
(async()=>{const K=await(await fetch("e.json")).json(),B=await(await fetch("tsubu.bin")).arrayBuffer(),c=document.getElementById("c"),g=c.getContext("2d"),bg=document.createElement("canvas"),ku=document.createElement("canvas"),kg=ku.getContext("2d"),ima=document.createElement("canvas"),ig=ima.getContext("2d");
const P=new Float64Array(K.michi.map(v=>v/1048576)),N=P.length/2-1,M=K.dai+K.kon,NA=[Math.round(K.dai*.62),Math.round(K.kon*.62)],MA=NA[0]+NA[1],A=new Float64Array(MA*2),Z=new Float64Array(B),IRO=["#e87628","#263a60"],MACHI=1.25,HAJIME=1.6,KAI=K.kai,ZURE=.03,NOKORI=.32,OBOE=[];
let tama=9,w,h,dp,R,O,i=0,kai=0,muki=1,t=0,st="mae",amari=0,D=[A,Z.slice()],E=[A.slice(),Z.slice()]; // E は一歩前の場所(見せる時に、あいだをうめる)
// くらべる皿:下の皿とおなじ粒を、それぞれ、皿の幅の百分の一ほど、でたらめにずらした物(花からは、はみ出さない)。下の粒は、たがいに重なっている所が多いので、見える多さがそろうように、上は六割の数にする
{let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,H=K.hana;for(let k=0;k<MA;k++){const c=k<NA[0]?"1":"2";let x,y,n=0;do{const m=c==="1"?rn()*K.dai|0:K.dai+(rn()*K.kon|0);x=Z[2*m]+(rn()-.5)*ZURE;y=Z[2*m+1]+(rn()-.5)*ZURE}while(H[((y+1)*64|0)*128+((x+1)*64|0)]!==c&&n++<40);A[2*k]=x;A[2*k+1]=y}E[0].set(A)}
function size(){dp=Math.min(2.5,devicePixelRatio||1);w=innerWidth;h=innerHeight;tama=9;c.width=bg.width=ku.width=ima.width=Math.round(w*dp);c.height=bg.height=ku.height=ima.height=Math.round(h*dp);const y=w>h;R=y?Math.min(w/4.5,h/2.35):Math.min(w/2.25,h/4.5);const d=y?Math.min(w/4,R*1.16):Math.min(h/4,R*1.09);O=y?[[w/2-d,h/2],[w/2+d,h/2]]:[[w/2,h/2-d],[w/2,h/2+d]];
 const b=bg.getContext("2d");b.setTransform(dp,0,0,dp,0,0);const G=b.createLinearGradient(0,0,w,h);G.addColorStop(0,"#dcc8a6");G.addColorStop(1,"#c9b189");b.fillStyle=G;b.fillRect(0,0,w,h);
 for(const[x,y]of O){b.save();b.shadowColor="rgba(70,45,15,.4)";b.shadowBlur=R*.12*dp;b.shadowOffsetY=R*.05*dp;b.fillStyle="#fffaf0";b.beginPath();b.arc(x,y,R*1.055,0,7);b.fill();b.restore();const q=b.createLinearGradient(x,y-R,x,y+R);q.addColorStop(0,"#e9dfc9");q.addColorStop(.12,"#f6efe0");q.addColorStop(1,"#fbf6ea");b.fillStyle=q;b.beginPath();b.arc(x,y,R,0,7);b.fill()}}
addEventListener("resize",size);size();
// もどる時は、止まるたびに、行きに同じ所で止まった時の場所へ合わせなおす。小数のけたが足りず、続けてもどすと、ずれが育つから(一回ぶんのずれは、目に見えない)
function awase(){D.forEach((q,j)=>q.set(OBOE[kai][j]))}
function step(d){t+=d;tama+=d;
 if(st==="mae"){if(t<(kai===0?HAJIME:kai===KAI-1&&muki>0?MACHI+.5:MACHI))return;if(muki>0&&kai===KAI-1)muki=-1;else if(muki<0&&kai===0){muki=1;D[1].set(Z);E[1].set(Z)}if(muki>0)OBOE[kai]=D.map(q=>q.slice());st="maze";amari=0;i=muki>0?0:N-1}
 // 一秒に 60 歩。もどりは、少しはやい
 amari+=d*(muki>0?60:75);let n=0;while(amari>=1&&n<8){amari--;n++;D.forEach((q,e)=>{E[e].set(q);Nagare.susumu(q,q.length/2,P,i,muki,K.S2)});i+=muki;if(i<0||i>=N){kai+=muki;if(muki<0)awase();st="mae";t=0;amari=0;E.forEach((e,j)=>e.set(D[j]));break}}if(n===8)amari=0}
function draw(){const u=st==="maze"?amari:1,u1=1-u; // 目の残り:はやく動く粒は、すじになってとける(ちかちかさせないため。NOKORI 秒でなじむ)
 // 薄く重ねすぎると、色の段の端数がしみに残るので、一秒に 30 回だけ重ね、止まったら濃くする
 if(tama>1/32){ig.drawImage(bg,0,0);const r=Math.max(1,Math.round(R*dp*K.r)),r2=r/2;
 D.forEach((q,j)=>{const[ox,oy]=O[j],X=ox*dp-r2,Y=oy*dp-r2,Q=R*dp,z=E[j];for(let e=0;e<2;e++){ig.fillStyle=IRO[e];ig.beginPath();const k1=j?K.dai:NA[0];for(let k=e?k1:0,m=e?q.length/2:k1;k<m;k++)ig.rect(Math.round(X+(q[2*k]*u+z[2*k]*u1)*Q),Math.round(Y+(q[2*k+1]*u+z[2*k+1]*u1)*Q),r,r);ig.fill()}});
 kg.globalAlpha=Math.max(st==="mae"&&t>.4?.3:0,1-Math.exp(-tama/NOKORI));kg.drawImage(ima,0,0);tama=0}g.setTransform(1,0,0,1,0,0);g.drawImage(ku,0,0);
 // 棒。まぜおわると、上へぬく
 g.setTransform(dp,0,0,dp,0,0);const ma=kai===0&&muki>0?HAJIME:kai===KAI-1&&muki>0?MACHI+.5:MACHI,f=st==="maze"?0:Math.max(0,Math.min(1,t/.3)-Math.max(0,1-(ma-t)/.3)),al=1-f,hj=st==="maze"&&i>=0&&i<=N?muki>0?i-u1:i+1+u1:0,j0=Math.max(0,Math.min(N-1,hj|0)),jf=Math.max(0,hj-j0),px=P[2*j0]+(P[2*j0+2]-P[2*j0])*jf,py=P[2*j0+1]+(P[2*j0+3]-P[2*j0+1])*jf;
 if(al>0)for(const[ox,oy]of O){const x=ox+px*R,y=oy+py*R-f*R*.35,s=R*.075;g.globalAlpha=al;g.fillStyle="rgba(80,50,15,.22)";g.beginPath();g.ellipse(x+s*.7,y+s*.8+f*R*.35,s*1.15,s,0,0,7);g.fill();const G=g.createRadialGradient(x-s*.35,y-s*.4,s*.1,x,y,s*1.05);G.addColorStop(0,"#d9a869");G.addColorStop(.6,"#a8713a");G.addColorStop(1,"#77481e");g.fillStyle=G;g.beginPath();g.arc(x,y,s,0,7);g.fill()}g.globalAlpha=1}
window._t={step,draw,get S(){return{kai,muki,st,i,t}},D,Z};let l=performance.now();(function f(a){if(!window._stop){const d=Math.min(.1,(a-l)/1000);l=a;step(d>0?d:0);draw()}requestAnimationFrame(f)})(l)})();
