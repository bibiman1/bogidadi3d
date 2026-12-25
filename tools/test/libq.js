const { chromium } = require("playwright");const http=require("http"),fs=require("fs"),path=require("path");
const ROOT="/home/claude/v2";
const TY={".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".json":"application/json",".mp3":"audio/mpeg",".webp":"image/webp",".mp4":"video/mp4",".woff2":"font/woff2"};
exports.start=async(opts={},q="?debug&lang=ja")=>{
 const s=http.createServer((r,w)=>{const p=path.join(ROOT,decodeURIComponent(r.url.split("?")[0]));fs.readFile(p,(e,d)=>e?w.writeHead(404).end():w.writeHead(200,{"Content-Type":TY[path.extname(p)]||"application/octet-stream"}).end(d))});
 await new Promise(k=>s.listen(0,"127.0.0.1",k));
 const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
 const c=await b.newContext({viewport:{width:960,height:640},...opts});const p=await c.newPage();
 p.errs=[];p.on("pageerror",e=>{p.errs.push(e.message);console.log("ERR",e.message)});p.on("console",m=>{if(m.type()!="log"||/^RM/.test(m.text()))if(!/GPU stall|Failed to load res/.test(m.text()))console.log(m.type(),m.text().slice(0,300))});
 await p.goto(`http://127.0.0.1:${s.address().port}/neru/index.html${q}`);await p.waitForTimeout(1500);
 return {p,close:async()=>{await b.close();s.close()}}};
