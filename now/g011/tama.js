// 玉の決まり。まっすぐ進み、釘にあたると、鏡のようにはねかえる。それだけ。
// 数は、けたの多い整数(BigInt)で持つ。k は、打ち出す向き(横÷たて)の小数。
(function(G){
function sq(n){if(n<2n)return n;let x=1n<<BigInt((n.toString(16).length*4+1)>>1);for(;;){const y=(x+n/x)>>1n;if(y>=x)return x;x=y}}
function utsu(K,k,o={}){const dps=k.replace(/^-?0\./,"").length,B=BigInt(Math.ceil(dps*3.3219)+16),S=1n<<B,fx=v=>BigInt(Math.round(v*10000))*S/10000n,r=fx(K.R),C=K.kugi.map(q=>[fx(q[0]),fx(q[1])]),F=60n,sh=B>F?B-F:0n,num=v=>Number(v>>sh)/2**Number(B-sh);
 const ten=10n**BigInt(dps),neg=k[0]==="-",kk=BigInt(k.replace("-","").slice(2))*S/ten;let p=[fx(K.P0[0]),fx(K.P0[1])],d=[neg?-kk:kk,-S];const norm=()=>{const l=sq(d[0]*d[0]+d[1]*d[1]);d=[d[0]*S/l,d[1]*S/l]};norm();let last=-1;const max=o.max||400,W=o.W||10.6,H=o.H||19.4;
 const pts=[[K.P0[0],K.P0[1]]],hits=[-1];
 const next=()=>{let bi=-1,bt=null;const px=num(p[0]),py=num(p[1]),dx=num(d[0]),dy=num(d[1]);
  for(let i=0;i<C.length;i++){if(i===last)continue;const ax=K.kugi[i][0]-px,ay=K.kugi[i][1]-py,al=ax*dx+ay*dy;if(al<=0||(bt!==null&&al-K.R>num(bt)+1e-6))continue;if(Math.abs(ax*dy-ay*dx)>K.R+1e-6)continue;
   const X=C[i][0]-p[0],Y=C[i][1]-p[1],a=(X*d[0]+Y*d[1])/S,z=(X*d[1]-Y*d[0])/S,q=r*r-z*z;if(q<=0n)continue;const t=a-sq(q);if(t>0n&&(bt===null||t<bt)){bt=t;bi=i}}
  if(bi<0){let t=99;if(dx>0)t=Math.min(t,(W-px)/dx);if(dx<0)t=Math.min(t,(-W-px)/dx);if(dy>0)t=Math.min(t,(H-py)/dy);if(dy<0)t=Math.min(t,(-H-py)/dy);return{i:-1,x:px+dx*t,y:py+dy*t}}
  p=[p[0]+d[0]*bt/S,p[1]+d[1]*bt/S];const n=[(p[0]-C[bi][0])*S/r,(p[1]-C[bi][1])*S/r],w=2n*(d[0]*n[0]+d[1]*n[1])/S;d=[d[0]-w*n[0]/S,d[1]-w*n[1]/S];norm();last=bi;return{i:bi,x:num(p[0]),y:num(p[1])}};
 return{next,zure(e){d[0]+=BigInt(e)*(S/10n**12n);norm()}}}
G.Tama={utsu};if(typeof module!=="undefined")module.exports=G.Tama;
})(typeof window==="undefined"?globalThis:window);
