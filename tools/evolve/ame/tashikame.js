// たしかめ。1) 画面と同じ雨のならびを、別の計算(numpy の小きざみの差分、tashikame.py)へ渡す。2) 小石のあと、雨をえらびなおした時と、なおさなかった時をくらべる
const{Ike,Ame}=require("./nami.js"),E=require("./e.js"),fs=require("fs"),W=128,H=256,N=W*H;let sd=7;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;
const A=new Ame(new Ike(W,H),{kazu:1100,max:.8,lo:1.8,hi:7,amari:1.15}),z=new Ike(W,H),e=E.nuru(W,H,[{P:E.tori(.05),x:64,y:128,r:46,k:.16}]),m=e.reduce((a,b)=>a+b)/N,a=e.map(v=>(v-m)*1.05),b=new Float32Array(N);z.fft(a,b,false);for(let i=0;i<N;i++){const q=z.om[i]/z.c,f=(1-.75*Math.exp(-q*q*110))*Math.exp(-q*q*.22);a[i]*=f;b[i]*=f}
const hoshi=(()=>{const r=a.slice(),i=b.slice();z.fft(r,i,true);return r})(),nite=(p,q)=>{let s=0,t=0,u=0;for(let i=0;i<N;i++){s+=p[i]*q[i];t+=p[i]**2;u+=q[i]**2}return s/Math.sqrt(t*u)};
const T=9,tobasu=(L,t1)=>{const k=new Ike(W,H);let t=0;for(const d of L.slice().sort((a,b)=>a.t-b.t)){if(d.t>t1)break;k.susumu(d.t-t);t=d.t;k.otosu(d.x,d.y,d.a,d.f||1)}k.susumu(t1-t);return k};
const mae=[];for(let i=0;i<120;i++)mae.push({x:rnd()*W,y:rnd()*H,a:.3*rnd(),t:rnd()*T});
const kei=(L,saki)=>{const s=tobasu(L,T),r=A.erabu([a.map((v,i)=>v-s.re[i]),b.map((v,i)=>v-s.im[i])],T-saki,rnd);return L.concat(r.D.map(p=>({x:p.x,y:p.y,a:p.a,t:T-p.l*z.dt,p:1})))};
const L1=kei(mae,2);console.log("えらんだ雨 似かた",nite(tobasu(L1,T).mieru(),hoshi).toFixed(3),"粒",L1.length);
console.log("ただの雨だけ",nite(tobasu(mae,T).mieru(),hoshi).toFixed(3));
for(const ko of[1,12])for(const s of[1,2,3,4,5,6,7]){const S=Array.from({length:ko},(_,i)=>({x:rnd()*W,y:rnd()*H,a:4,f:3,t:s-i*.06})),L=L1.concat(S),n=nite(tobasu(L,T).mieru(),hoshi),saki=s+.8;let q=null;if(T-saki>=2.2){q=nite(tobasu(kei(L.filter(d=>!d.p||d.t<saki),saki),T).mieru(),hoshi)}console.log("小石",ko,"つ",s,"秒め。鳥まで",T-s,"秒。そのまま",n.toFixed(3),"えらびなおす",q===null?"(間に合わない)":q.toFixed(3))}
fs.writeFileSync("/tmp/ame.json",JSON.stringify({W,H,T,L:L1,hoshi:Array.from(hoshi),mie:Array.from(tobasu(L1,T).mieru()),c:z.c,k0:z.k0,gam:z.gam,s:z.s}));
