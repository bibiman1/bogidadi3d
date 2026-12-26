// AI の返事のかわりに、手で書いた返事(ふつう、書きまちがい、おわらない計算)で、世代の交代を確かめる
const L=require("./libq.js");
const A=`<name>まばたき</name>
<say>まん中ばかり、三度押した</say>
<next>見られることを疑う</next>
<code>let s,k=0;
function init(){ s=shader("float h(vec2 a){return fract(sin(dot(a,vec2(12.9,78.2)))*43758.5);}\\n//MAIN\\nfloat d=length(p-M);col=mix(vec3(.08,.05,.12),vec3(.95,.6,.35),exp(-d*1.4))+h(p+T)*.02+A.x*.1;",.5); mem.c=(mem.c||0)+1; }
function frame(){ s.draw({A:[k,0,0,0]}); if(input.taps.length){k=1;note(330,.4);log("光を押した");} k*=.95; kii(W/2,H/2,60+k*20,{squash:k,blink:!input.down}); }</code>`;
const BAD=A.replace("function frame(){","function frame(){ nazo(); "),LOOP=A.replace("function frame(){","function frame(){ if(frameN>40)for(;;); ");
(async()=>{const {p,close}=await L.start({viewport:{width:390,height:700},hasTouch:true,isMobile:true,deviceScaleFactor:1},"?x");
await p.addInitScript(([A,BAD,LOOP])=>{window.Q=[A,BAD,A.replace("まばたき","なおした"),LOOP];window.asked=[];const sample=async(q,o)=>{asked.push(q);const x=Q.shift();for(let i=0;i<x.length;i+=60){if(o.signal.aborted)throw{code:"aborted"};o.onText({text:x.slice(0,i+60)});await new Promise(r=>setTimeout(r,60))}return{text:x,truncated:false}};window.claude={use:async(n)=>n==="sample"?sample:null}},[A,BAD,LOOP]);
await p.goto(p.url().replace(/neru.*/,"inf/index.html"));await p.waitForTimeout(3500);const S=async(n)=>{console.log(n,await p.evaluate(()=>JSON.stringify({cur,n:gens.length,name:gens[cur].name,say:$("say").textContent,on:$("say").className,busy,cv:document.querySelectorAll("canvas").length})));await p.screenshot({path:`rm/i_${n}.png`})};
await S("0");for(let i=0;i<3;i++){await p.touchscreen.tap(195,320);await p.waitForTimeout(200)}await p.fill("#word","塊魂");await p.evaluate(()=>{auto=0});await p.click("#go");await p.evaluate(()=>{auto=0});await p.waitForTimeout(700);await S("1書く");await p.waitForTimeout(5500);await S("2第一");console.log(await p.evaluate(()=>gens[1].log));
await p.touchscreen.tap(100,200);await p.evaluate(()=>{auto=0});await p.click("#go");await p.evaluate(()=>{auto=0});await p.waitForTimeout(9000);await S("3直す");console.log(await p.evaluate(()=>asked.length+" "+asked[2][2].content.slice(0,90)));
await p.evaluate(()=>{auto=0});await p.click("#go");await p.evaluate(()=>{auto=0});await p.waitForTimeout(4500);await S("4入った");await p.waitForTimeout(9000);await S("5止まった");
await p.click("#gen");await p.waitForTimeout(300);await S("6中身");await p.click("#prev");await p.waitForTimeout(1500);await p.click("#close");await S("7前");await p.reload();await p.waitForTimeout(3500);await S("8開きなおし");console.log(p.errs);await close()})();
