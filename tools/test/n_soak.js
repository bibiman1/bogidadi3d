// めちゃくちゃに遊ぶ。勝手な移動、固まり、動けない場所をさがす
const L=require("./libq.js");(async()=>{const only=(process.argv[2]||"").split(",").filter(Boolean),SEC=+(process.argv[3]||90);const {p,close}=await L.start({viewport:{width:390,height:760}},"?debug");await p.waitForFunction(()=>window.N,{timeout:60000});
const ids=only.length?only:await p.evaluate(()=>Object.keys(N.SC));
for(const id of ids){const r=await p.evaluate(async([id,SEC])=>{const {G,P,st}=N;G.stop=1;N.draw=()=>{};const FX="ic_kori ic_poppo ic_hasu ic_mango ic_nouhin ic_kaizu ic_fuda ic_ame ic_slice ic_ribbon ic_kaitou ic_ehagaki".split(" ");const out={id,go:{},stuck:[],lock:0,err:0,back:0};st.flags={jump:1,order:1,tag:1,pellet:1,flame:1,pizza:1,s_stall:1,s_stage:1};st.fx=FX.slice(0,11);await N.load(id);let t=0,lk=0,still=0,lx=P.x,ly=P.y,dir=[0,0],pd=0,hist=[];const K=["u","d","l","r"];let cur=G.id;
 while(t<SEC){for(let i=0;i<6;i++){N.update(1/30);await 0;t+=1/30;}
  if(G.loading||(G.lock&&!N.viewOn()&&!G.shot)){await new Promise(r=>setTimeout(r,G.loading?5:30));}
  if(G.id!==cur){const k=cur+">"+G.id;out.go[k]=(out.go[k]||0)+1;cur=G.id;still=0;lk=0;if(Object.keys(out.go).length>14)break;}
  if((pd-=.2)<0){pd=.4+Math.random()*1.6;const a=Math.random()*6.28;window._d=[Math.cos(a),Math.sin(a)];if(Math.random()<.3)N.setFx(Math.random()<.2?null:FX[Math.random()*11|0]);}
  window._stick=window._d;if(Math.random()<.16)N.act();if(Math.random()<.04&&N.near){N.near.fn&&N.act();}
  if(G.lock||N.viewOn()||G.stage||N.trans||G.loading){lk+=.2;still=0;lx=P.x;ly=P.y;if(N.viewOn()&&Math.random()<.3)N.act();if(G.stage&&Math.random()<.3)N.act();if(lk>70){out.lock++;out.lockAt=G.id+" lock"+G.lock+" stage"+!!G.stage+" view"+N.viewOn()+" tr"+!!N.trans+" x"+(P.x-G.o[0]|0)+","+(P.y-G.o[1]|0);break;}}else{lk=0;const d=Math.hypot(P.x-lx,P.y-ly);if(d<6){still+=.2;if(still>9){out.stuck.push([G.id,P.x-G.o[0]|0,P.y-G.o[1]|0,P.fx,P.auto?"auto":""].join(":"));await N.load(G.id);still=0;}}else{still=0;lx=P.x;ly=P.y;}}
 }return out;},[id,SEC]).catch(e=>({id,ex:e.message.slice(0,300)}));console.log(JSON.stringify(r));}
await close()})();
