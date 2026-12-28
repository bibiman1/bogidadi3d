// 雨のふる池。鳥は、どこにも描いていない。波は nami.js の足し算の波だけ、落ちるのは雨と、ときどき小石。
// ときどき、いまの水面を見て「このまま行くと、つぎの息の時にどうなるか」を先に計算し、それが鳥になるように、これから落ちる雨の所と時をえらぶ。
// 小石や、さわった指で水が乱れたら、そこから先の雨をえらびなおす。だから、雨は毎回ちがう。
(()=>{const c=document.getElementById("c"),gl=c.getContext("webgl2",{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)return;const tate=innerHeight>=innerWidth,W=tate?128:256,H=tate?256:128,N=W*H,{Ike}=Nami,k=new Ike(W,H),rnd=Math.random,MAX=.8,KAZU=1100,LO=1.8,HI=7,NAGASA=4;
const w=new Worker("erabu.js");let yoi=0,OKURE=2.4,now=0,T=0,ame=[],no=0,matsu=0,osa=0,dan=0,ishi=[],naosu=0,kiroku=[];
w.postMessage({W,H,o:{kazu:KAZU,max:MAX,lo:LO,hi:HI,amari:1.15,maru:8}});
// 鳥の道:下から上へ、三たびで飛びこす。一羽、二羽、五羽
let vw,vh,muki=1;const GUN=[[[0,0,1]],[[-.46,.42,.58],[.46,-.38,.58]],[[0,-.72,.44],[-.5,-.12,.44],[.5,-.12,.44],[-.98,.5,.44],[.98,.5,.44]]];
function hoshii(d){const L=tate?vh:vw,B=tate?vw:vh,r=Math.min(46,B*.40),g=GUN[Math.floor(d/3)%3],q=d%3,s=(q-1)*Math.max(0,L/2-r-8),yo=(q-1)*B*.07*muki,kt=.16*muki;
 const o=[];for(let i=0;i<g.length;i++){const[a,b,z]=g[i],f=(q*.36+i*.27+.05)%1,u=yo+a*r*Math.cos(kt)-b*r*Math.sin(kt),v=-s+a*r*Math.sin(kt)+b*r*Math.cos(kt);o.push(tate?{P:E.tori(f),x:W/2+u,y:H/2+v,r:r*z,k:kt}:{P:E.tori(f),x:W/2-v,y:H/2+u,r:r*z,k:kt+Math.PI/2})}
 const e=E.nuru(W,H,o),a=new Float32Array(N),b=new Float32Array(N);let m=0;for(const x of e)m+=x;m/=N;for(let i=0;i<N;i++)a[i]=(e[i]-m)*1.05;k.fft(a,b,false);
 // 大きすぎるうねりと、細かすぎる所は、うすくする
 for(let i=0;i<N;i++){const q=k.om[i]/k.c,f=(1-.75*Math.exp(-q*q*110))*Math.exp(-q*q*.22);a[i]*=f;b[i]*=f}return[a,b]}
let e=null,iki=[],TH=0;
// ただの雨。だれも、えらんでいない。計画は、これも勘定に入れる
const tada=t=>{while(TH<t){TH-=Math.log(1-rnd())/45;ame.push({x:rnd()*W,y:rnd()*H,a:.12+.4*rnd()*rnd()*2,t:TH})}ame.sort((a,b)=>a.t-b.t)};tada(4);
// 計画。もう落ちると決まった雨も入れて、T の水面を先に計算し、足りない分をたのむ
function keikaku(){if(!yoi||matsu)return;const u=iki.length?iki[iki.length-1]:-9,saki=Math.max(u+.25,now+OKURE*1.15);ame=ame.filter(d=>d.t<saki||!d.p);if(!e)e=hoshii(dan);T=saki+LO+(kiroku.length?NAGASA:3.6);tada(T+3);
 const[a,b]=sakini(T);for(let i=0;i<N;i++){a[i]=e[0][i]-a[i];b[i]=e[1][i]-b[i]}matsu=1;naosu=0;w.postMessage({R:[a,b],left:T-saki,no:++no})}
function sakini(T){const s=k.saki(T-now),re=k.re,im=k.im,vr=k.vr,vi=k.vi;k.re=new Float32Array(N);k.im=new Float32Array(N);k.vr=new Float32Array(N);k.vi=new Float32Array(N);let t=now;for(const d of ame){if(d.t>T)break;k.susumu(d.t-t);t=d.t;k.otosu(d.x,d.y,d.a)}k.susumu(T-t);for(let i=0;i<N;i++){s[0][i]+=k.re[i];s[1][i]+=k.im[i]}k.re=re;k.im=im;k.vr=vr;k.vi=vi;return s}
let no2=0,ue=0;w.onmessage=({data:d})=>{if(d.yoi){yoi=1;OKURE=Math.max(1,Math.min(9,d.ms/1000*5.5));return}matsu=0;OKURE=Math.max(.8,Math.min(9,Math.max(d.ms/1000,OKURE*.4+d.ms/1000*.6)+.15));if(naosu)return;let oso=0;for(const p of d.D)if(T-p.l*k.dt<now)oso++;
 // 返事がおそくて、もう落とせない雨が多ければ、すてて、たのみなおす
 if(oso>d.D.length*.06){naosu=1;return}for(const p of d.D){const t=T-p.l*k.dt;if(t<now)continue;ame.push({x:p.x,y:p.y,a:p.a,t,p:1})}ame.sort((a,b)=>a.t-b.t);iki.push(T);e=null;kiroku.push({T,dan,nokori:d.nokori,oso,ms:d.ms,kazu:d.D.length});dan++;if(dan%9===0)muki*=-1;
 // 四羽めからは、ときどき、小石が落ちる。いつ、どこかは、計画のほうは知らない
 if(dan>ue){ue=dan;if(dan===4||dan>5&&rnd()<.25)ishi.push(T-NAGASA-.6+rnd()*1.5)}};
// ---- 進める ----
const yu=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};let ikioi=1;
function step(d){if(window._stop&&(matsu||!yoi))return;d=Math.min(d,.1);
 // 鳥になる時は、時間がほとんど止まる
 while(iki.length>1&&now>iki[0]+1)iki.shift();let r=1;for(const t of iki){const z=now-t;r=Math.min(r,.075+.925*yu((Math.abs(z)-.01)/(z<0?.8:.55)))}ikioi=r;const m=now+d*r;tada(m+1);
 while(ame.length&&ame[0].t<=m){const q=ame.shift();k.susumu(q.t-now);now=q.t;k.otosu(q.x,q.y,q.a)}k.susumu(m-now);now=m;
 while(ishi.length&&ishi[0]<=now){ishi.shift();tama(W/2+(rnd()-.5)*vw*.6,H/2+(rnd()-.5)*vh*.6,4,3)}
 if(!matsu&&(naosu||iki.length<2||iki[iki.length-2]<now-.3))keikaku()}
// 水が乱れた。まだ来ていない鳥は、いったん忘れて、雨をえらびなおす
function tama(x,y,a,f){k.otosu(x,y,a,f);naosu=1;const n=iki.length;iki=iki.filter(t=>t<now+.1);dan-=n-iki.length;if(n>iki.length)e=null}
// さわると、水がゆれる
let sawa=0;const pos=q=>{const s=Math.max(innerWidth/W,innerHeight/H);return[W/2+(q.clientX-innerWidth/2)/s,H/2+(q.clientY-innerHeight/2)/s]};addEventListener("pointerdown",q=>{sawa=1;const[x,y]=pos(q);tama(x,y,1.5,1.7)});addEventListener("pointermove",q=>{if(!sawa||performance.now()-osa<70)return;osa=performance.now();const[x,y]=pos(q);tama(x,y,.8,1.5)});addEventListener("pointerup",()=>sawa=0);addEventListener("pointercancel",()=>sawa=0);
// ---- 描く ----
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,"#version 300 es\nprecision highp float;precision highp sampler2D;\n"+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},pg=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p};
const P1=pg("void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}",`uniform sampler2D u;uniform vec2 S,V;uniform float K;out vec4 o;
float h(ivec2 p){ivec2 s=ivec2(S);p=((p%s)+s)%s;return texelFetch(u,p,0).r;}
vec4 b(float t){float a=1.-t;return vec4(a*a*a,3.*t*t*t-6.*t*t+4.,3.*a*a*a-6.*a*a+4.,t*t*t)/6.;}
vec4 db(float t){float a=1.-t;return vec4(-a*a,3.*t*t-4.*t,-3.*a*a+4.*a,t*t)/2.;}
void main(){vec2 q=vec2(gl_FragCoord.x-V.x/2.,V.y/2.-gl_FragCoord.y)/K+S/2.-.0,f=fract(q);ivec2 i=ivec2(floor(q));vec4 X=b(f.x),Y=b(f.y),dX=db(f.x),dY=db(f.y);float z=0.,zx=0.,zy=0.;
for(int m=0;m<4;m++)for(int n=0;n<4;n++){float a=h(i+ivec2(n-1,m-1));z+=a*X[n]*Y[m];zx+=a*dX[n]*Y[m];zy+=a*X[n]*dY[m];}
vec2 uv=(gl_FragCoord.xy-V/2.)/max(V.x,V.y);
// 夕方の、くらい水。ふくらんだ所は空の光をうけて明るく、くぼんだ所は水の色が深い
float m=z*1.0+(-zx*.55+zy*-.75)*.55;float l=smoothstep(-.62,1.02,m<0.?m*.45:m);vec3 fu=mix(vec3(.030,.095,.125),vec3(.055,.17,.20),.5+uv.y),c=mix(fu,vec3(.20,.42,.44),smoothstep(0.,.5,l));c=mix(c,vec3(.98,.90,.72),smoothstep(.45,.95,l));
c*=1.-.35*dot(uv,uv)*2.;o=vec4(pow(c,vec3(.92)),1);}`);
const P2=pg(`layout(location=0)in vec4 a;layout(location=1)in vec2 b;uniform vec2 S,V;uniform float K;out vec2 q;out float g;void main(){vec2 d=a.zw-a.xy,n=normalize(vec2(-d.y,d.x)+1e-6);vec2 c=float(gl_VertexID%2)*2.-1.<0.?vec2(-1):vec2(1);float s=float(gl_VertexID/2);vec2 p=mix(a.xy,a.zw,s)+n*c.x*b.x;q=vec2(c.x,s);g=b.y;gl_Position=vec4((p-S/2.)*K/V*2.*vec2(1,-1),0,1);}`,"in vec2 q;in float g;out vec4 o;void main(){float a=(1.-q.x*q.x)*g*mix(1.,.15,q.y);o=vec4(vec3(.93,.95,.90)*a,a);}");
const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R32F,W,H);for(const a of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.NEAREST);const va=gl.createVertexArray(),bf=gl.createBuffer(),v0=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);gl.vertexAttribDivisor(0,1);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);gl.vertexAttribDivisor(1,1);let K=1;
function size(){const d=Math.min(2,devicePixelRatio||1);c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);K=Math.max(c.width/W,c.height/H);vw=c.width/K;vh=c.height/K;gl.viewport(0,0,c.width,c.height)}addEventListener("resize",size);size();
const FALL=.42;function draw(){const u=(p,n)=>gl.getUniformLocation(p,n),z=k.mieru();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RED,gl.FLOAT,z);gl.disable(gl.BLEND);gl.useProgram(P1);gl.uniform2f(u(P1,"S"),W,H);gl.uniform2f(u(P1,"V"),c.width,c.height);gl.uniform1f(u(P1,"K"),K);gl.bindVertexArray(v0);gl.drawArrays(gl.TRIANGLES,0,3);
 // 落ちてくる雨つぶ。水につく所と時は、計算どおり
 const o=[];for(const d of ame){const s=(d.t-now)/FALL;if(s>1)break;const h=s*26,l=5+3*d.a,x=d.x+h*.30,y=d.y-h;o.push(x,y,x+l*.30,y-l,.16+.24*d.a,.75*(1-s)**.6)}
 if(o.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P2);gl.uniform2f(u(P2,"S"),W,H);gl.uniform2f(u(P2,"V"),c.width,c.height);gl.uniform1f(u(P2,"K"),K);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.length/6)}}
window._t={step,draw,tama,k,get machi(){return matsu||!yoi?++no2:0},get S(){return{now,T,dan,iki,matsu,ikioi,OKURE,ame:ame.length,kiroku,tate}},get e(){return e}};
let l=performance.now();(function f(a){if(!window._stop){const d=Math.min(.1,(a-l)/1000);l=a;step(Math.max(0,d));draw()}requestAnimationFrame(f)})(l)})();
