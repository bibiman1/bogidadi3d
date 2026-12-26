// 物の量と大きさのつりあい: いちばん近い「のみこめる物」へ向かうだけの遊び方で、何分かかるか
const {makeWorld,ZONES,wrap}=require("/home/claude/v2/maru/world.js");const J=require("/home/claude/v2/maru/w.json");for(const k in J)J[k].col=J[k].c;
const O=makeWorld(J);console.log("物",O.length,"場所べつ",ZONES.map((z,i)=>O.filter(o=>o.zn===i).length).join(" "));
const C=+process.argv[2]||.5,V=+process.argv[3]||8;let r=.3,x=300,z=300,t=0,n=0,lm=[];while(t<4000){let b=null,s=1e9;for(const o of O)if(o.live&&o.d<=1.6*r){const l=Math.max(0,Math.hypot(wrap(o.x-x),wrap(o.z-z))-r);const v=l/ (o.lm?1e3:Math.max(.02,(o.d/r)**1.5));if(v<s){s=v;b=o}}if(!b)break;const l=Math.max(0,Math.hypot(wrap(o_x(b)-x),wrap(b.z-z))-r);t+=l/(V*r)+.06;x=b.x;z=b.z;b.live=0;n++;r=Math.cbrt(r**3+(b.lm?.8:.12+.2*Math.min(1,r/14))*(b.d/2)**3);if(b.lm){lm.push(`${b.ja} ${t|0}s r${r.toFixed(1)} n${n}`);if(lm.length===12)break}}
function o_x(o){return o.x}console.log(lm.join("\n"),"\nend",t|0,"r",r.toFixed(1),"n",n,"残り",O.filter(o=>o.live).length);
