// 入れ子の皿:どの粒が、つぎの大きな皿の中の「いまの皿」になるかを決めて、e.json に足す。node oya.js now/g012 now/g013
// 絵がそろった時に、絵のまんなか近くにあり、まわりが混んでいる粒をえらぶ
const fs=require("fs"),path=require("path"),[a,b]=process.argv.slice(2).map(p=>path.resolve(p)),Na=require(a+"/nagare.js"),K=JSON.parse(fs.readFileSync(a+"/e.json")),q=fs.readFileSync(a+"/tsubu.bin"),X=new Float64Array(q.buffer.slice(q.byteOffset,q.byteOffset+q.length)),P=new Float64Array(K.michi.map(v=>v/1048576)),N=P.length/2-1,M=K.dai+K.kon,S=[X.slice()];
for(let k=1;k<K.kai;k++){for(let i=0;i<N;i++)Na.susumu(X,M,P,i,1,K.S2);S.push(X.slice())}
K.oya=[1,2,3,4,5,4,3,2,1,0].map((p,n)=>{const Y=S[p];let best=-1e9,bi=0;for(let i=0;i<M;i++){if(i>=K.dai)continue;const x=Y[2*i],y=Y[2*i+1],r=Math.hypot(x,y);if(r>.4)continue;let c=0;for(let j=0;j<M;j++){const d=Math.hypot(Y[2*j]-x,Y[2*j+1]-y);if(d<.06)c++}const s=Math.min(c,60)/60-r;if(s>best){best=s;bi=i}}return bi});
delete K.hana;fs.writeFileSync(b+"/e.json",JSON.stringify(K));console.log(K.oya);
