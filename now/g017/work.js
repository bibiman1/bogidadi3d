// 氷(koori.bin)に、日をあてるだけ。花の絵は、ここにも、氷の入れ物にもない。あるのは、とけていく氷の表の高さだけ
// 光は一本ずつ、氷の表でまがり(屈折 1.31)、机に落ちる。集まった所が明るい。氷は tools/evolve/koori/ で作る
"use strict";
const $ = (i) => document.getElementById(i), cv = $("c"), ng = (s) => { $("ng").textContent = s; $("ng").hidden = false; };
const NL = 1400, G = 288, S = 1024, B = 2.2; // 光のあみの目、机の光の絵の大きさ、机のはば(半分)
const HF = `uniform highp sampler2D hm;uniform float W;const float M=144.;
vec4 bs(float f){float g=1.-f;return vec4(g*g*g,3.*f*f*f-6.*f*f+4.,3.*g*g*g-6.*g*g+4.,f*f*f)/6.;}
vec4 bd(float f){float g=1.-f;return vec4(-g*g,3.*f*f-4.*f,-3.*g*g+4.*g,f*f)*.5;}
vec3 hg(vec2 p){vec2 t=(p+W)/(2.*W)*M-.5,b=floor(t),f=t-b;vec4 wx=bs(f.x),wy=bs(f.y),dx=bd(f.x),dy=bd(f.y);vec3 r=vec3(0.);
 for(int j=0;j<4;j++)for(int i=0;i<4;i++){float v=texelFetch(hm,ivec2(clamp(b+vec2(i-1,j-1),0.,M-1.)),0).r;r+=v*vec3(wx[i]*wy[j],dx[i]*wy[j],wx[i]*dy[j]);}return vec3(r.x,r.yz*M/(2.*W));}`;
// 光のあみ。x は右、y は手前、z は上
const V1 = `#version 300 es
precision highp float;${HF}uniform vec2 sun;uniform float D,n;out vec2 q;
void main(){int c=gl_VertexID/6,k=gl_VertexID%6;ivec2 g=ivec2(c%${G},c/${G})+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);vec2 p=(vec2(g)/${G}.*2.-1.)*1.02;q=p;vec3 h=hg(p);
 vec3 I=normalize(vec3(sun,-1.)),N=normalize(vec3(-h.yz,1.)),T=refract(I,N,1./n);vec2 a=p+T.xy*(h.x/-T.z);vec3 O=refract(T,vec3(0,0,1),n);a+=O.xy*(D/-O.z);gl_Position=vec4(a/${B.toFixed(1)},0,1);}`;
const F1 = `#version 300 es
precision highp float;in vec2 q;out vec4 o;void main(){vec2 a=dFdx(q),b=dFdy(q);float d=abs(a.x*b.y-a.y*b.x)*${(S * S / (4 * B * B)).toFixed(3)};o=vec4(min(d,60.)*(1.-smoothstep(.985,1.0,length(q))),0,0,1);}`;
// 氷をぬけた光のすじ。あみと同じまがり方の、本当の道
const V3 = `#version 300 es
precision highp float;${HF}uniform vec2 sun,res;uniform float D,n,sc,cy;out float z;out vec2 sp;
void main(){float i=float(gl_VertexID/2),k=float(gl_VertexID&1);vec2 p=sqrt((i+.5)/${NL}.)*.985*vec2(cos(i*2.39996),sin(i*2.39996));vec3 h=hg(p);
 vec3 I=normalize(vec3(sun,-1.)),N=normalize(vec3(-h.yz,1.)),T=refract(I,N,1./n);vec2 a=p+T.xy*(h.x/-T.z);vec3 O=refract(T,vec3(0,0,1),n);vec3 X=vec3(a,0.)+O*(k*D/-O.z);z=k;
 float cp=cos(.98),sn=sin(.98);vec3 fw=vec3(0,-cp,-sn),up=vec3(0,-sn,cp),C=vec3(0,0,-1.6)-fw*17.,d=X-C;sp=vec2(d.x,dot(d,up))*17./dot(d,fw);gl_Position=vec4((sp-vec2(0,cy))*sc*2./res,0,1);}`;
const F3 = `#version 300 es
precision highp float;in float z;in vec2 sp;uniform float pw;out vec4 o;void main(){float cp=cos(.98),sn=sin(.98);vec3 fw=vec3(0,-cp,-sn),up=vec3(0,-sn,cp),C=vec3(0,0,-1.6)-fw*17.,d=fw*17.+vec3(1,0,0)*sp.x+up*sp.y;vec2 q=(C-d*(C.z/d.z)).xy,q2=(C-d*((C.z+.1)/d.z)).xy;if(length(q)<1.2||length(q2)<1.2)discard;o=vec4(vec3(1.,.74,.34)*pw*mix(1.5,.35,smoothstep(.1,.95,z)),1);}`;
const V2 = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const F2 = `#version 300 es
precision highp float;uniform highp sampler2D hm;uniform sampler2D hl,ca;uniform vec2 res;uniform float W,D,n,sc,cy,hi,day,frost,tm,su;uniform vec4 dr[4];out vec4 o;
const float RI=1.1;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float H(vec2 p){float r=length(p),s=clamp((r-.97)/(RI-.97),0.,1.),h=texture(hl,(p*min(1.,1.04/max(r,.01))+W)/(2.*W)).r;return max(h-min(h,.32)*(1.-sqrt(max(0.,1.-s*s))),0.);}
vec3 desk(vec2 p){float g=ns(p*vec2(1.3,9.))*.5+ns(p*vec2(3.,31.))*.3+ns(p*70.)*.2;vec3 a=mix(vec3(.27,.30,.36),vec3(.37,.40,.46),g);vec2 u=p/${(2 * B).toFixed(1)}+.5;
 float l=0.;if(all(lessThan(abs(u-.5),vec2(.498)))){l=textureLod(ca,u,.6).r*.62+textureLod(ca,u,1.8).r*.28+textureLod(ca,u,4.).r*.10;}
 float v=exp(-dot(p,p)*.075),ao=1.-.35*exp(-dot(p,p)*.35);for(int i=0;i<4;i++){float d=length((p-dr[i].xy));if(dr[i].z<0.){float t=-dr[i].z;a*=1.-.35*exp(-t*.5)*(1.-smoothstep(.09,.13,d));l+=.0;a+=.18*exp(-t*6.)*(1.-smoothstep(0.,.025,abs(d-t*.7)));}}
 return a*(v*ao*mix(vec3(.10,.15,.27),vec3(.085,.115,.18),day)+vec3(1.12,.74,.27)*(l*su+.10*(1.-su)*(1.-smoothstep(.3,2.1,length(p))))*1.05*day);}
vec3 air(vec3 d){float t=d.z*.5+.5;vec3 c=mix(vec3(.012,.018,.035),vec3(.05,.07,.12),t);c+=vec3(.55,.68,.95)*mix(.22,.6,day)*smoothstep(.86,.93,dot(d,normalize(vec3(-.62,.35,.72))));c+=vec3(1.,.86,.6)*day*1.5*smoothstep(.93,.98,d.z);return c;}
vec3 bg(vec3 a,vec3 d){if(d.z<-.02){float t=-(a.z+D)/d.z;return t>0.?desk(a.xy+d.xy*t):vec3(0.);}return air(d);}
// 輪は z=0 から -.1。氷はその上
vec2 cyl(vec3 a,vec3 d,float r){float A=dot(d.xy,d.xy),b=dot(a.xy,d.xy),c=dot(a.xy,a.xy)-r*r,q=b*b-A*c;if(q<0.)return vec2(1e9,-1e9);q=sqrt(q);return vec2(-b-q,-b+q)/A;}
float slab(vec3 a,vec3 d,float r0,float r1,float z0,float z1){vec2 c=cyl(a,d,r1);float ta=(z1-a.z)/d.z,tb=(z0-a.z)/d.z,t0=max(c.x,ta),t1=min(c.y,tb);return t1-t0;}
vec3 ice(vec3 a,vec3 d,vec3 back,out float cov){cov=0.;vec2 c=cyl(a,d,RI);float t0=max(c.x,(hi-a.z)/d.z),t1=min(c.y,(0.-a.z)/d.z);if(t1<=t0)return back;
 float t=t0,dt=(t1-t0)/56.,f0=1.;bool ok=false;for(int i=0;i<57;i++){vec3 p=a+d*t;if(p.z<H(p.xy)){ok=true;break;}t+=dt;}if(!ok)return back;
 bool side=t==t0&&c.x>=(hi-a.z)/d.z;vec3 N;if(!side){float x=t-dt,y=t;for(int i=0;i<7;i++){float m=(x+y)*.5;vec3 p=a+d*m;if(p.z<H(p.xy))y=m;else x=m;}t=y;}
 vec3 p=a+d*t;if(side)N=normalize(vec3(p.xy,0.));else{float e=.012;N=normalize(vec3(H(p.xy-vec2(e,0))-H(p.xy+vec2(e,0)),H(p.xy-vec2(0,e))-H(p.xy+vec2(0,e)),2.*e));}
 if(side){float w=(ns(vec2(atan(p.y,p.x)*5.,p.z*3.))-.5)*.16;N=normalize(N+vec3(-p.y,p.x,0.)*w);}
 float F=.02+.98*pow(1.-max(0.,-dot(d,N)),5.);vec3 r=reflect(d,N),q=refract(d,N,1./n);vec2 e=cyl(p,q,RI);float s=q.z<0.?min(e.y,-p.z/q.z):e.y;vec3 b=p+q*max(s,0.);bool low=q.z<0.&&-p.z/q.z<e.y;vec3 m=low?vec3(0,0,1):-normalize(vec3(b.xy,0.));vec3 u=refract(q,m,n);vec3 th;
 if(low)th=length(b.xy)>1.0?vec3(.05,.055,.07):bg(b,u);else th=dot(u,u)<.5?mix(air(reflect(q,m)),vec3(.16,.22,.32)*(.35+.65*day),.6):bg(b,u);
 float L=clamp(s,0.,3.);th=th*exp(-L*vec3(.30,.11,.05))+(1.-exp(-L*.22))*mix(vec3(.10,.17,.30),vec3(.46,.60,.70),day)*.62;
 // 中の小さなあわ
 float bb=0.;for(int i=0;i<5;i++){vec3 g=p+q*L*(float(i)+.5)/5.;bb+=smoothstep(.80,.93,ns(g.xy*17.+g.z*vec2(23.,-19.)))*exp(-dot(g.xy,g.xy)*2.);}th+=bb*.035*(.3+.7*day);
 // 白いひび。氷の中の、ななめの面
 for(int i=0;i<4;i++){float fi=float(i);vec3 g=normalize(vec3(sin(fi*2.4+.6),cos(fi*2.4+.6),.55*sin(fi*5.)));float k=(dot(g,vec3(0,0,.45+.3*fi))+.22*sin(fi*7.)-dot(p,g))/dot(q,g);if(k>0.&&k<s){vec3 w=p+q*k;vec3 e1=normalize(cross(g,vec3(.3,.1,1.)));vec2 a2=vec2(dot(w,e1),dot(w,cross(g,e1)));float x=ns(a2*5.+fi*9.)*.6+ns(a2*13.)*.4;float m2=smoothstep(.42,.75,x)*smoothstep(.62,.2,length(w.xy-vec2(sin(fi*3.),cos(fi*4.))*.45));th+=vec3(.72,.85,.95)*m2*.26*(.25+.75*day);}}
 vec3 cc=mix(th,air(r),F);vec3 hv=normalize(normalize(vec3(-.5,.45,.8))-d);cc+=vec3(1.,.95,.85)*pow(max(dot(N,hv),0.),90.)*mix(.25,1.4,day);cc+=vec3(.60,.80,.95)*pow(1.-max(0.,-dot(d,N)),3.)*.16*(.3+.7*day);
 float fr=frost*(.72+.28*ns(p.xy*24.+p.z*31.));cc=mix(cc,vec3(.50,.60,.76)*(.22+.35*day)*(.75+.6*max(0.,N.z)),fr);
 cov=smoothstep(0.,.05,H(p.xy)+(side?.05:0.));return mix(back,cc,max(cov,.0));}
void main(){vec2 s=(gl_FragCoord.xy-.5*res)/sc;s.y+=cy;
 const float PT=.98;float cp=cos(PT),sp=sin(PT);vec3 fw=vec3(0,-cp,-sp),up=vec3(0,-sp,cp),C=vec3(0,0,-1.6)-fw*17.;vec3 d=normalize(fw*17.+vec3(1,0,0)*s.x+up*s.y);
 vec3 c=desk((C+d*(-(C.z+D)/d.z)).xy);
 // 光のすじ
 vec3 a=C;float bm=0.;{vec2 k=cyl(a,d,1.);float zt=6.,x=max(k.x,(zt-a.z)/d.z),y=min(k.y,(-.05-a.z)/d.z);float lo=0.;if(y>x)bm+=(y-x)*(y-x)*.0085;x=max(k.x,(-.1-a.z)/d.z);y=min(k.y,(-D-a.z)/d.z);if(y>x){vec3 m=a+d*(x+y)*.5;lo=(y-x)*(y-x)*.012*exp((m.z)*.45);bm+=lo;}}
 // しずく
 // 輪(内がわの面も)
 {float ta=(0.-C.z)/d.z,tb=(-.1-C.z)/d.z;vec2 pa=(C+d*ta).xy,pb=(C+d*tb).xy;vec2 o1=cyl(C,d,1.2),i1=cyl(C,d,1.);float ra=length(pa),rb=length(pb);float px=1.5/sc;bool hitO=o1.x>ta&&o1.x<tb,hitI=i1.y>ta&&i1.y<tb;
  if(hitI){vec3 p=C+d*i1.y;c=vec3(.20,.17,.13)*(.35+1.1*day*(.5+.5*-p.y));}
  if(hitO){vec3 p=C+d*o1.x;c=vec3(.13,.12,.12)*(.5+.5*day)*(1.+.8*smoothstep(-.4,-.9,p.x));}
  float an=smoothstep(1.-px,1.+px,ra)*(1.-smoothstep(1.2-px,1.2+px,ra));vec3 tp=vec3(.24,.215,.19)*(.38+.62*day)*(.85+.3*ns(pa*30.))*(1.+.6*smoothstep(.2,1.,dot(normalize(pa),vec2(-.7,-.7))));c=mix(c,tp,an);
  for(int i=0;i<4;i++){float w=float(i)*1.5708+.7854+(mod(float(i),2.)<.5?-.42:.42);vec3 q0=vec3(cos(w)*1.15,sin(w)*1.15,0.)-C,q1=q0+vec3(-cos(w)*.25,-sin(w)*.25,9.);vec2 a0=vec2(q0.x,dot(q0,up))*17./dot(q0,fw),a1=vec2(q1.x,dot(q1,up))*17./dot(q1,fw),e=a1-a0;float k=clamp(dot(s-a0,e)/dot(e,e),0.,1.),r=length(s-a0-e*k);if(q0.y+C.y<0.)c=mix(c,vec3(.42,.38,.33)*(.3+.6*day),1.-smoothstep(.008,.008+px,r));}
  float cov;c=ice(C,d,c,cov);
  
  for(int i=0;i<4;i++){float w=float(i)*1.5708+.7854+(mod(float(i),2.)<.5?-.42:.42);vec3 q0=vec3(cos(w)*1.15,sin(w)*1.15,0.)-C,q1=q0+vec3(-cos(w)*.25,-sin(w)*.25,9.);vec2 a0=vec2(q0.x,dot(q0,up))*17./dot(q0,fw),a1=vec2(q1.x,dot(q1,up))*17./dot(q1,fw),e=a1-a0;float k=clamp(dot(s-a0,e)/dot(e,e),0.,1.),r=length(s-a0-e*k);if(q0.y+C.y>=0.)c=mix(c,vec3(.42,.38,.33)*(.3+.6*day),1.-smoothstep(.008,.008+px,r));}}
 for(int i=0;i<4;i++)if(dr[i].z>0.){vec3 q=vec3(dr[i].xy,-D+dr[i].z)-C;float z=dot(q,fw),w=dr[i].w<0.?1.+dr[i].w:1.;vec2 e=(s-vec2(q.x,dot(q,up))*17./z)/max(w,.05);float st=1.+max(dr[i].w,0.)*.12;e.y/=st;e.x*=1.+smoothstep(0.,.07,e.y)*.9;float r=length(e);float k=1.-smoothstep(.040,.050,r);vec3 g=mix(vec3(.16,.24,.34),vec3(.80,.92,1.),smoothstep(.01,-.045,e.y)+.0)*(.35+.65*day);g+=vec3(1.)*(1.-smoothstep(.006,.016,length(e-vec2(-.014,.014))));c=mix(c,g,k*.95);}
 c+=vec3(1.,.84,.55)*bm*day;c=c/(1.+c*.38);c=pow(max(c,0.),vec3(1./2.2));c+=(hs(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1.);}`;
// 一日: 朝がくる、とける、丸い光だけ、夜、また凍る
const ASA = 2.4, TOKE = 16.8, MARU = 1.8, KURE = 1.6, KOORU = 3.6, ALL = ASA + TOKE + MARU + KURE + KOORU, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
(async () => {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return ng("この きかいでは、うつせません");
  let J, Q; try { J = await (await fetch("koori.json")).json(); const r = await fetch("koori.bin"); if (!r.ok) throw 0; const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), n = b.length / 2, M = J.M; Q = new Uint16Array(n); for (let i = 0; i < n; i++) { const x = i % M, y = (i / M | 0) % M; let v = b[i] | b[n + i] << 8; if (x) v += Q[i - 1]; if (y) v += Q[i - M]; if (x && y) v -= Q[i - M - 1]; Q[i] = v; } } catch (e) { return ng("氷が とどきません。ひらきなおしてください"); }
  const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h; }, pr = (v, f) => { const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, v)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); const L = {}; return { P, u: (n) => L[n] ||= gl.getUniformLocation(P, n) }; }, A = pr(V1, F1), E = pr(V2, F2), R = pr(V3, F3);
  const M = J.M, K = J.K, h = new Float32Array(M * M), tx = (u, mn, mg) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mn], [gl.TEXTURE_MAG_FILTER, mg], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  tx(0, gl.NEAREST, gl.NEAREST); tx(1, gl.LINEAR, gl.LINEAR); const ca = tx(2, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 11, gl.R16F, S, S); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ca, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return ng("この きかいでは、うつせません"); gl.blendFunc(gl.ONE, gl.ONE);
  let t = 0, hi = 0, q = 1, slow = 16, last = 0, drag = 0, x0 = 0, y0 = 0, sx = 0, sy = 0, nd = 0; const dr = new Float32Array(16).map((_, i) => i % 4 === 3 ? 0 : -99);
  // 氷の表。u は、とけた分(0 はじめ、1 おわり)。k はこおる時の厚みのちぢみ
  const omote = (u, k) => { const f = Math.min(K - 1.0001, Math.max(0, u) * (K - 1)), i = f | 0, w = f - i, a = (J.hi[i] - J.lo[i]) / 65535 * (1 - w) * k, b = (J.hi[i + 1] - J.lo[i + 1]) / 65535 * w * k, c = (J.lo[i] * (1 - w) + J.lo[i + 1] * w) * k, p = i * M * M, r = p + M * M; hi = 0; for (let j = 0; j < h.length; j++) { const v = Q[p + j] * a + Q[r + j] * b + c; h[j] = v; if (v > hi) hi = v; } };
  const toki = () => { let s = t; if (s < ASA) { const c = 1 - ss(.7, ASA, s); return { u: 0, k: 1, day: ss(0, .8, s), fr: c, su: (1 - c) ** 2 }; } s -= ASA; if (s < TOKE) return { u: s / TOKE, k: 1, day: 1, fr: 0, su: 1 }; s -= TOKE; if (s < MARU) return { u: 1, k: Math.max(0, 1 - s * 3), day: 1, fr: 0, su: 1 }; s -= MARU; if (s < KURE) return { u: 1, k: 0, day: 1 - ss(0, KURE, s), fr: 0, su: 1 }; s -= KURE; return { u: 0, k: ss(0, KOORU * .92, s), day: 0, fr: 1, su: 0 }; };
  const draw = () => { const o = toki(); omote(o.u, o.k); for (const [n, a, b] of [[0, gl.R32F, 0], [1, gl.R16F, 0]]) { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, a, M, M, 0, gl.RED, gl.FLOAT, h); }
    gl.useProgram(A.P); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE2); gl.uniform1i(A.u("hm"), 0); gl.uniform1f(A.u("W"), J.W); gl.uniform1f(A.u("D"), J.D); gl.uniform1f(A.u("n"), J.n); gl.uniform2f(A.u("sun"), sx, sy); if (o.day > .003) { gl.enable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, G * G * 6); gl.disable(gl.BLEND); } gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const z = Math.min(2, devicePixelRatio || 1) * q, w = Math.max(1, Math.round(innerWidth * z)), H = Math.max(1, Math.round(innerHeight * z)); if (cv.width !== w || cv.height !== H) { cv.width = w; cv.height = H; } gl.viewport(0, 0, w, H); gl.useProgram(E.P); const u = E.u; gl.uniform1i(u("hm"), 0); gl.uniform1i(u("hl"), 1); gl.uniform1i(u("ca"), 2); gl.uniform2f(u("res"), w, H); for (const [n, v] of [["W", J.W], ["D", J.D], ["n", J.n], ["sc", Math.min(w / 3.3, H / 6.5)], ["cy", .40], ["hi", hi], ["day", o.day], ["frost", o.fr], ["tm", t], ["su", o.su]]) gl.uniform1f(u(n), v); gl.uniform4fv(u("dr"), dr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (o.day * o.su > .003) { gl.useProgram(R.P); const v = R.u; gl.uniform1i(v("hm"), 0); for (const [n, x] of [["W", J.W], ["D", J.D], ["n", J.n], ["sc", Math.min(w / 3.3, H / 6.5)], ["cy", .40], ["pw", (.011 + .036 * (1 - ss(ASA + .3, ASA + 3.2, t))) * o.day * o.su * Math.max(.4, Math.min(2.6, Math.min(w, H * .56) / 210))]]) gl.uniform1f(v(n), x); gl.uniform2f(v("res"), w, H); gl.uniform2f(v("sun"), sx, sy); gl.enable(gl.BLEND); gl.drawArrays(gl.LINES, 0, NL * 2); gl.disable(gl.BLEND); } };
  const step = (dt) => { t = (t + dt) % ALL; if (!drag) { const k = Math.exp(-dt * 2.2); sx *= k; sy *= k; } const me = t > ASA + .5 && t < ASA + TOKE; nd -= dt; for (let i = 0; i < 4; i++) { const p = i * 4; if (dr[p + 3] < 0) dr[p + 3] = Math.min(0, dr[p + 3] + dt * 1.6); else if (dr[p + 2] > 0) { dr[p + 3] += dt * 9; dr[p + 2] -= dr[p + 3] * dt; if (dr[p + 2] <= 0) dr[p + 2] = -.001; } else { dr[p + 2] -= dt; if (me && nd < 0 && dr[p + 2] < -3) { nd = .55 + Math.random() * .6; const a = Math.random() * 2 - 1; dr[p] = Math.sin(a) * 1.2; dr[p + 1] = Math.cos(a) * 1.2; dr[p + 2] = J.D - .13; dr[p + 3] = -1; } } } };
  window._t = { step, draw, get: () => ({ t, hi }), set: (v) => { t = v; }, sun: (x, y) => { sx = x; sy = y; drag = 1; } };
  cv.addEventListener("pointerdown", (e) => { drag = 1; x0 = e.clientX; y0 = e.clientY; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", (e) => { if (!drag) return; const s = 1 / Math.min(innerWidth, innerHeight), c = (v) => Math.max(-.1, Math.min(.1, v)); sx = c(sx + (e.clientX - x0) * s * .25); sy = c(sy + (e.clientY - y0) * s * .25); x0 = e.clientX; y0 = e.clientY; }); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { drag = 0; });
  const loop = (n) => { requestAnimationFrame(loop); const ms = n - last; last = n; if (window._stop || document.hidden) return; slow = slow * .9 + Math.min(200, ms) * .1; if (slow > 34 && q > .35) { q *= .8; slow = 16; } step(Math.min(.1, ms / 1000)); draw(); }; requestAnimationFrame((n) => { last = n; loop(n); });
})().catch((e) => ng("うつせませんでした: " + e.message));
