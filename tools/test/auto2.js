const fs=require("fs");const L=require("./libv.js");
const PL=[["lake","car"],["lake","shard","ic_kori"],["lake","419:536"],["lake_shop","pot"],["lake_shop","poster"],["lake_shop","radio"],["lake_shop","chair"],["lake_shop","112:300"],
["haihei","uketsuke"],["haihei","yakisoba"],["haihei","visitors"],["haihei","board_gate"],["haihei","shateki"],["haihei","304:178"],["haihei_hall","256:176"],["haihei_hall","exhibit2"],["haihei_hall","board_hall"],["haihei_hall","tv"],["haihei_hall","476:256"],["haihei_roof","telescope"],["haihei_roof","224:118"],["haihei_roof","48:226"],["haihei","uketsuke","ic_poppo"],
["kasumi","528:296"],["kasumi","288:520"],["kasumi_hangar","crew1"],["kasumi_hangar","photo"],["kasumi","528:296"],["kasumi_cockpit","100:184"],["kasumi_flight",""],["kasumi","hasu","ic_hasu"],
["banana","mango","ic_mango"],["banana","church"],["banana_church","240:136"],
["suzuki","616:236"],["suzuki_shop","tetsubin"],["suzuki","272:236"],["suzuki","tubehot"],["suzuki_rise",""],["orbit","262:0"],["suzuki_shop","tetsubin","ic_nouhin"],["suzuki_shop","tv"],
["takarabune","178:212"],["takarabune","846:190"],["takara_core","256:352"],["takarabune","178:212"],["takarabune","420:318"],["takara_deck","540:160","ic_kaizu"],
["noroi","toribogi"],["noroi","miton"],["noroi","ponpon"],["noroi_race","","ic_fuda"],
["padre","padre","ic_ame"],["kinsei",""],["kinsei_naka","table"],["kinsei",""],["kinsei_naka","table"],["kinsei","420:262"],["kinsei_naka","table","ic_slice"],
["bomber","531:540"],["bomber","600:540"],["bomber","774:566"],["bomber","WEST","ic_ribbon"],["keiji","384:292","ic_kaitou"],
["nagato","swan"],["nagato_swan",""],["nagato_kansen","crew"],["nagato_kansen","496:316"],["nagato_hotou","GUNS"],["nagato_seiha",""],["nagato_kansen","crew"],["nagato","656:366","ic_ehagaki"],["nagato","1185:366"],["nagato_hanabi",""],["yume","door"],["saigo","WALK"],["owari",""]];
(async()=>{const T=process.argv[2]==="t";const {p,close}=await L.start(T?{viewport:{width:390,height:760},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:960,height:600}},"?debug");
const from=+process.argv[3]||0,to=+process.argv[4]||99,shots=process.argv[5]!=="n";await p.waitForFunction(()=>window.N);
if(process.argv[6])await p.evaluate(s=>Object.assign(N.st,JSON.parse(s)),process.argv[6]);
await p.evaluate(()=>{N.G.stop=1;window.big=async(sc,sel)=>{const G=N.G,P=N.P;await N.load(sc);for(let i=0;i<20;i++)N.update(1/30);let e;const near=(x,y)=>G.ents.filter(e=>e.fn&&!e.hide).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 const pl=G.places;if(!sel||sel==="GUNS"||sel==="WALK"||sel==="WEST")e=null;else if(sel==="mango")e=near(pl[0].x+268,pl[0].y+118);else if(sel==="church")e=near(pl[1].x+392,pl[1].y+72);else if(sel==="tubehot")e=near(pl[2].x+448,pl[2].y+280);else if(sel.includes(":")){const [x,y]=sel.split(":").map(Number);e=near(G.o[0]+x,G.o[1]+y)}else e=N.find(sel);
 if(sel&&!e&&!/^[A-Z]/.test(sel))return "NOENT";if(!e)return "stage";
 if(!G.stage){const S=8,seen=new Set(),q=[[P.x,P.y]];let best=1e9,b=null;const k=(x,y)=>Math.round(x/S)+","+Math.round(y/S);while(q.length&&seen.size<60000){const [x,y]=q.shift();const d=Math.hypot(x-e.x,y-e.y);if(d<best){best=d;b=[x,y]}if(best<(e.reach||40)*.8)break;for(const [a,c] of [[S,0],[-S,0],[0,S],[0,-S]]){const X=x+a,Y=y+c,K=k(X,Y);if(!seen.has(K)&&Math.abs(X)<1500&&Math.abs(Y)<1500&&!N.blocked(X,Y)){seen.add(K);q.push([X,Y])}}}
 window._r=[Math.round(best),e.reach||40];P.x=b[0];P.y=b[1];P.vx=P.vy=0;for(let i=0;i<3;i++)N.update(1/30);window._n=N.near===e;}
 if(e.fn)e.fn(e);return "r="+_r+" near="+_n}});
for(let i=from;i<Math.min(to,PL.length);i++){const [sc,sel,exp]=PL[i];const errs=p.errs.length;const r=await p.evaluate(([a,b])=>big(a,b),[sc,sel]).catch(e=>e.message.slice(0,200));let log=[],vs=0,t=0,id=sc,fin=0;
 while(t<90){const s=await p.evaluate(async([sel])=>{const G=N.G,P=N.P;let v=0;for(let i=0;i<30;i++){if(N.viewOn()){N.view();v++}
  if(document.querySelector("#mini.quiz")&&i===0){const st=document.querySelector("#mini .st");if(st){st.children[1].click();continue}const a=document.querySelector(".sh i").getAttribute("style"),pos=x=>x.match(/-([\d.]+)px -([\d.]+)px\//).slice(1).map(Number);[...document.querySelectorAll(".op button")].forEach(b=>{const c=b.firstChild.getAttribute("style");if(Math.abs(pos(a)[0]/5-pos(c)[0]/2)<1&&Math.abs(pos(a)[1]/5-pos(c)[1]/2)<1)b.click()})}
  if(document.querySelector("#mini.pizza")&&i%9===0&&G.stage)G.stage.act();const K=N.key;K.a=G.id==="noroi_race"?1:0;K.u=sel==="WALK"&&!G.lock?1:0;K.l=0;
  if(sel==="WEST"){window._w=(window._w||0)+1;if(_w===20)(0,eval)("bomOffer()");if(_w>40&&N.G.bomOff&&!G.lock)P.x=G.o[0]+120}if(sel==="GUNS"&&G.busy!==G.gen&&!G.lock&&G.id==="nagato_hotou"){window._g=(window._g||0);if(_g<3){const q=[[175,246],[340,246],[256,190]][_g++];const d=e=>Math.hypot(e.x-G.o[0]-q[0],e.y-G.o[1]-q[1]);const e=G.ents.filter(e=>e.fn&&e.mark).sort((a,b)=>d(a)-d(b))[0];e.fn(e)}}
  const am=G.id==="padre"&&N.find("ame");if(am&&!am.hide&&!G.lock){K.l=0;am.fn(am);window._am=1}
  N.update(1/30);await new Promise(r=>setTimeout(r,0));}return {id:G.id,lock:G.lock,busy:G.busy===G.gen,v,fx:[...N.st.fx],l:!!G.loading,tr:!!N.trans,st:!!G.stage}},[sel]);t++;vs+=s.v;if(sel==="WALK"&&s.v>10)await p.waitForTimeout(1000);if(s.id!==id){log.push(s.id+"@"+t);id=s.id}
  if(shots&&t%3===2&&!s.l){const d=await p.evaluate(()=>{N.draw();return document.getElementById("c").toDataURL("image/jpeg",.8)});fs.writeFileSync(`at/${String(i).padStart(2,"0")}_${sc}_${String(t).padStart(2,"0")}.jpg`,Buffer.from(d.split(",")[1],"base64"));}
  const ok=exp?s.fx.includes(exp):true;if(ok&&!s.lock&&!s.busy&&!s.l&&!s.tr&&!(s.id===sc&&s.st)&&!(sel===""&&s.id===sc)&&!(sel==="GUNS"&&s.id===sc)&&!(sel==="WALK"&&s.id==="saigo")){if(++fin>1)break}else fin=0;}
 console.log(i,sc,sel,r,"t="+t,"views="+vs,log.join(" "),t>=90?"*** TIMEOUT":"",p.errs.slice(errs).some(x=>x!=="0")?"ERR":"");}
console.log(await p.evaluate(()=>JSON.stringify(N.st)));await close()})();
