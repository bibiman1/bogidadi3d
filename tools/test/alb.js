const L=require("./libq.js");(async()=>{const {p,close}=await L.start({viewport:{width:390,height:660},hasTouch:true,isMobile:true,deviceScaleFactor:1},"?debug");
await p.waitForFunction(()=>window.N&&!N.G.loading,{timeout:60000});await p.evaluate(()=>{N.G.stop=1;N.album(1)});await p.waitForTimeout(1500);const c=await p.context().newCDPSession(p);
const T=(t,y)=>c.send("Input.dispatchTouchEvent",{type:t,touchPoints:t==="touchEnd"?[]:[{x:200,y}]});await T("touchStart",500);for(let y=490;y>150;y-=20){await T("touchMove",y);await p.waitForTimeout(16)}await T("touchEnd");await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const a=document.getElementById("alb");return [a.hidden,a.scrollHeight,a.clientHeight,a.scrollTop,getComputedStyle(a).touchAction]}));await close()})();
