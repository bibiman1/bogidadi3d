// 公開する計算で打って、ねらった順に当たるかを数える。けたを切りつめると、どこから外れるかも。node tamesu.js [kugi.json]
const T=require("./tama.js"),K=JSON.parse(require("fs").readFileSync(process.argv[2]||__dirname+"/kugi.json"));
const go=(k,n)=>{const g=T.utsu(K,k),L=[];for(let i=0;i<n;i++){const h=g.next();L.push(h.i);if(h.i<0)break}return L};
K.uchi.forEach((u,j)=>{const t=Date.now(),L=go(u.k,u.seq.length+60);let a=0;while(a<u.seq.length&&L[a]===u.seq[a])a++;console.log("打ち",j,"数のけた",u.k.length-2-(u.k[0]==="-"),"ねらい",u.seq.length,"合った",a,"そのあと",L.length-u.seq.length,Date.now()-t+"ミリ秒");
 const dg=u.k.indexOf(".")+1;console.log("  けたを切ると:",[3,6,10,15,30,60,100,140].map(c=>{const M=go(u.k.slice(0,dg+c),u.seq.length);let b=0;while(M[b]===u.seq[b]&&b<u.seq.length)b++;return c+"けた→"+b}).join("、"))});
console.log(K.uchi.map(u=>u.k.slice(0,14)).join(" / "));
