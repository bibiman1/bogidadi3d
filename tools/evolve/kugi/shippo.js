// 数のおしりのけたは、絵に使われない。そこを変えて、最後の絵のあと、早く紙の外へ出る数をえらぶ。node shippo.js(kugi.json を書きかえる)
const fs=require("fs"),T=require("./tama.js"),f=__dirname+"/kugi.json",K=JSON.parse(fs.readFileSync(f));
for(const u of K.uchi){const d=u.k.indexOf(".")+1,N=u.seq.length,go=k=>{const g=T.utsu(K,k);let n=0;for(;n<N+40;n++){const h=g.next();if(h.i<0)break;if(n<N&&h.i!==u.seq[n])return 99}return n<N?99:n-N};let c=1;while(go(u.k.slice(0,d+c))===99)c++;let b=go(u.k),bk=u.k;const o=b;for(let i=0;i<600&&b>0;i++){const k=u.k.slice(0,d+c-3)+String((i*7919+13)%1000000).padStart(6,"0"),v=go(k);if(v<b)b=v,bk=k}u.k=bk;console.log("あとの当たり",o,"→",b,"けた",bk.length-d)}
fs.writeFileSync(f,JSON.stringify(K));
