const L=require("./libq.js");(async()=>{const {p,close,errs}=await L.start({viewport:{width:390,height:660},hasTouch:true,isMobile:true,deviceScaleFactor:1},"?debug");
await p.waitForFunction(()=>window.N&&!N.G.loading,{timeout:60000});const c=await p.context().newCDPSession(p);const sc=()=>p.evaluate(()=>[visualViewport.scale,document.documentElement.className]);
await p.evaluate(async()=>{await N.load("noroi");document.querySelector("meta[name=viewport]").content="width=device-width,initial-scale=1,maximum-scale=5"});await p.waitForTimeout(3000);
const pinch=(s,x=200,y=300)=>c.send("Input.synthesizePinchGesture",{x,y,scaleFactor:s,relativeSpeed:600,gestureSourceType:"touch"}).catch(e=>console.log(e.message));
await pinch(2);console.log("つまんで広げる",await sc());await pinch(2,330,560);console.log("ボタンの上",await sc());
await p.touchscreen.tap(200,300);await p.touchscreen.tap(200,300);await p.waitForTimeout(800);console.log("二度たたく",await sc());
const b=await p.evaluate(()=>["bA","bP","bM"].map(i=>{const r=document.getElementById(i)?.getBoundingClientRect();return r&&[i,r.x|0,r.y|0,r.width|0]}));console.log(JSON.stringify(b));
await c.send("Emulation.setPageScaleFactor",{pageScaleFactor:1.6});await p.waitForTimeout(1500);console.log("拡大ずみ",await sc());await p.screenshot({path:"rm/zoom.png"});await pinch(0.3);await p.waitForTimeout(1500);console.log("つまんで戻す",await sc());
// 二本指(歩き+見回し)と、しらべるの連打
await p.evaluate(()=>N.album(1));await p.waitForTimeout(500);await c.send("Input.synthesizeScrollGesture",{x:200,y:400,yDistance:-300,gestureSourceType:"touch"});console.log("アルバムの送り",await p.evaluate(()=>document.getElementById("alb").scrollTop));
await close()})();
