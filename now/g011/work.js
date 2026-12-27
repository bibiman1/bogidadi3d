// 玉は一度うたれるだけ。どこへ行くかは tama.js の「はねかえる」だけで決まる。ここは、それを紙の上に見せる所。
(async()=>{const K=await(await fetch("kugi.json")).json(),c=document.getElementById("c"),g=c.getContext("2d"),bg=document.createElement("canvas");let w,h,s,cx,cy,dp;
const TAMA=.21,KUGI=.19,HAYA=18,MAE=.95,IRO={hoshi:"#f0bf3c",sakana:"#6fa9c4",ie:"#d98d6c",neko:"#b9a08a",hato:"#e08a8a",fune:"#7fb09a",kasa:"#a693c4",tori:"#8fb5d6"};
const X=x=>cx+x*s,Y=y=>cy+y*s;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
function size(){dp=Math.min(2.5,devicePixelRatio||1);w=innerWidth;h=innerHeight;c.width=bg.width=w*dp;c.height=bg.height=h*dp;s=Math.min(w/20.4,h/41);cx=w/2;cy=h/2-1.75*s;const b=bg.getContext("2d");b.setTransform(dp,0,0,dp,0,0);const G=b.createLinearGradient(0,0,w,h);G.addColorStop(0,"#f8f1e0");G.addColorStop(1,"#e9dcc1");b.fillStyle=G;b.fillRect(0,0,w,h);sd=7;for(let i=0;i<w*h/90;i++){b.fillStyle=rn()<.5?"rgba(120,90,50,.05)":"rgba(255,255,255,.2)";b.fillRect(rn()*w,rn()*h,1+rn()*2,1)}}
addEventListener("resize",size);size();
let n=0,t=0,S,sim;
// うつ順。[どの数か, 小数の何けためまで使うか]。けたを切った数は、本物と見わけがつかない向きなのに、絵にならない
const JUN=[[0,8],[0,0],[1,12],[1,0]];
function utsu(){const[a,b]=JUN[n%JUN.length],u=K.uchi[a];n++;sim=Tama.utsu(K,b?u.k.slice(0,u.k.indexOf(".")+1+b):u.k);S={u,P:[{x:K.P0[0],y:K.P0[1],i:-1}],T:[0],st:"mae",t:0,ok:1,pos:0,seg:[],nuri:[],pk:K.kugi.map(()=>0),saki:0}}
const tsugi=()=>{const q=sim.next();S.P.push(q);const k=S.P.length-2;if(q.i!==S.u.seq[k])S.ok=0};
utsu();
// 線 j(j 番めの点から次まで)は、どの絵のものか。どれでもなければ、つなぎ
const eno=j=>S.u.e.findIndex(e=>j-1>=e[1]&&j-1<e[2]);
function wa(e){const P=S.P.slice(e[1]+1,e[2]+2),L=[];P.forEach((p,i)=>{for(let j=i+2;j<P.length;j++)if(P[j].i===p.i){const q=P.slice(i,j);let A=0;q.forEach((a,k)=>{const b=q[(k+1)%q.length];A+=a.x*b.y-a.y*b.x});L.push(A<0?q.reverse():q)}});return L}
function step(d){t+=d;S.t+=d;for(let i=0;i<S.pk.length;i++)S.pk[i]*=Math.exp(-d*5);for(const q of S.nuri)q.a=Math.min(1,q.a+d*1.6);
 if(S.st==="mae"){if(S.t>MAE){S.st="iku";S.t=0;tsugi()}return}
 if(S.st==="iku"){let m=HAYA*d;while(m>0){const j=S.P.length-2,a=S.P[j],b=S.P[j+1],L=Math.hypot(b.x-a.x,b.y-a.y);if(S.pos+m<L){S.pos+=m;break}m-=L-S.pos;S.pos=0;S.seg.push({a,b,e:S.ok?eno(j):-1,al:1});if(b.i<0){S.st="ato";S.t=0;S.saki=1;break}S.pk[b.i]=1;
   if(S.ok){const k=S.u.e.findIndex(e=>e[2]===j);if(k>=0)S.nuri.push({L:wa(S.u.e[k]),c:IRO[S.u.e[k][0]],a:0,al:1,e:k});const f=S.u.e.findIndex(e=>e[1]===j);if(f>=0)S.ima=f}tsugi()}}
 const im=S.ima===undefined?-1:S.ima;for(const q of S.seg){if(q.e<0?q.al>0&&(S.ok&&im>=0):q.e<im-1)q.al=Math.max(0,q.al-d*(q.e<0?.55:.7))}for(const q of S.nuri)if(q.e<im-1)q.al=Math.max(0,q.al-d*.7);
 if(S.st==="ato"&&S.t>(S.ima===undefined?.25:2.6)){for(const q of S.seg)q.al=Math.min(q.al,Math.max(0,1-(S.t-(S.ima===undefined?.25:2.6))/(S.ima===undefined?.5:.8)));for(const q of S.nuri)q.al=Math.min(q.al,Math.max(0,1-(S.t-(S.ima===undefined?.25:2.6))/(S.ima===undefined?.5:.8)));if(S.t>(S.ima===undefined?.75:3.4))utsu()}}
function draw(){g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.setTransform(dp,0,0,dp,0,0);g.lineCap=g.lineJoin="round";
 for(const q of S.nuri){g.globalAlpha=q.a*q.al*.62;g.fillStyle=q.c;g.beginPath();for(const L of q.L){L.forEach((p,i)=>i?g.lineTo(X(p.x),Y(p.y)):g.moveTo(X(p.x),Y(p.y)));g.closePath()}g.fill()}
 const sen=(a,x,y,al,e)=>{g.globalAlpha=al*(e<0?.8:1);g.strokeStyle="#33261f";g.lineWidth=s*(e<0?.17:.24);g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(x),Y(y));g.stroke()};
 for(const q of S.seg)if(q.al>0)sen(q.a,q.b.x,q.b.y,q.al,q.e);
 let bx=K.P0[0],by=K.P0[1];if(S.st==="iku"){const j=S.P.length-2,a=S.P[j],b=S.P[j+1],L=Math.hypot(b.x-a.x,b.y-a.y)||1,f=S.pos/L;bx=a.x+(b.x-a.x)*f;by=a.y+(b.y-a.y)*f;sen(a,bx,by,1,S.ok?eno(j):-1)}
 g.globalAlpha=1;
 {const u=+S.u.k.slice(0,14),l=Math.hypot(u,1),ux=u/l,uy=-1/l,q=S.st==="mae"?S.t:MAE+(S.st==="iku"?S.t:9),z=q<.7?TAMA+.05+1.1*Math.sin(Math.min(1,q/.6)*1.5708):q<MAE?TAMA+1.15*(1-((q-.7)/(MAE-.7))**2):TAMA+Math.min(3,(q-MAE)*4),A=[X(K.P0[0]-ux*z),Y(K.P0[1]-uy*z)],B=[X(K.P0[0]-ux*(z+5)),Y(K.P0[1]-uy*(z+5))];if(z<TAMA+3){const li=(o,c,W)=>{g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(A[0]+o,A[1]+o);g.lineTo(B[0]+o,B[1]+o);g.stroke()};g.lineCap="butt";li(s*.22,"rgba(70,45,20,.25)",s*.34);li(0,"#8a5a34",s*.34);li(-s*.05,"#b98555",s*.1);g.lineCap="round"}}
 K.kugi.forEach((q,i)=>{const x=X(q[0]),y=Y(q[1]),v=S.pk[i],r=KUGI*s*(1+v*.6);if(v>.04){g.strokeStyle=`rgba(224,110,40,${v*.8})`;g.lineWidth=s*.1;g.beginPath();g.arc(x,y,s*(.3+1.1*(1-v)),0,7);g.stroke()}g.fillStyle="rgba(70,45,20,.26)";g.beginPath();g.ellipse(x+r*.9,y+r*1.05,r*1.35,r*1,.8,0,7);g.fill();g.fillStyle=S.pk[i]>.05?`rgb(${190+50*S.pk[i]},${160-10*S.pk[i]},${120-50*S.pk[i]})`:"#bea078";g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle="rgba(255,250,235,.75)";g.beginPath();g.arc(x-r*.3,y-r*.34,r*.38,0,7);g.fill()});
 if(S.st!=="ato"){const x=X(bx),y=Y(by),r=TAMA*s*1.12;g.fillStyle="rgba(70,35,10,.3)";g.beginPath();g.ellipse(x+r*.8,y+r*.95,r*1.15,r*.95,.8,0,7);g.fill();const G=g.createRadialGradient(x-r*.4,y-r*.45,r*.1,x,y,r*1.05);G.addColorStop(0,"#ffc07a");G.addColorStop(.5,"#f0802c");G.addColorStop(1,"#c65614");g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
// さわると、玉の向きが、目には見えないほど(一兆分の三)だけ、ずれる
addEventListener("pointerdown",()=>{if(S.st==="iku")sim.zure(3)});
window._t={step,draw,get S(){return S}};let l=performance.now();(function f(a){if(!window._stop){const d=Math.min(.05,(a-l)/1000);l=a;step(d>0?d:0);draw()}requestAnimationFrame(f)})(l)})();
