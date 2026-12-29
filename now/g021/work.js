// 草原に、風がふく。それだけ
// ここにあるのは(kusa.bin)、草の種類(二つのゆれの、ゆるみ・速さ・大きさ・ずれ)と、どこにどの種類を植えたか。馬の絵は、どこにもない
// 風は、まっすぐな一打ち。草は、打たれてから、自分のかたさでゆれるだけ。右へたおれると白く、左へたおれると暗い。風が二つなら、ゆれは足し算
"use strict";
const $ = (i) => document.getElementById(i), cv = $("c"), gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" }), V = 93, P = 384, H = 540, N = 8192, MX = 8;
let T = 0, kaze = [], W = 1, C = 1, s = 1, sora = 0, ready = 0, last = 0, te = null, tsugi = 0, ban = 1;
const ng = () => { $("ng").hidden = false; };
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;\n" + x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u }; };
// 一: 草ごとの、いまのたおれ方(よこ、おく)
const YURE = `uniform sampler2D S;uniform usampler2D J;uniform vec4 A[${MX}],B[${MX}];uniform int n;uniform float C;out vec4 o;
vec2 to(float v){v=clamp(v*.25+.5,0.,1.)*255.;return vec2(floor(v)/255.,fract(v));}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);uint j=texelFetch(J,ivec2(c.x%${P},c.y),0).r;ivec2 q=ivec2(int(j%128u)*2,int(j/128u));vec4 a=texelFetch(S,q,0),b=texelFetch(S,q+ivec2(1,0),0);vec2 x=vec2(float(c.x)-C*.5,c.y),u=vec2(0);
for(int i=0;i<n;i++){vec2 d=A[i].xy;float l=dot(x,d)+abs(d.x)*(.2*(x.y-270.)+9.*sin(x.y*.027+1.)+5.*sin(x.y*.011*5.)),k=dot(x,vec2(-d.y,d.x)),t=A[i].z-(l-B[i].x)/${V}.;if(t<=0.||l<B[i].x-14.)continue;float m=A[i].w*smoothstep(B[i].x-14.,B[i].x+14.,l)*smoothstep(B[i].z,B[i].z*.6,abs(k-B[i].y));
u+=d*m*(a.z*exp(-a.x*t)*cos(a.y*t+a.w)+b.z*exp(-b.x*t)*cos(b.y*t+b.w));}
o=vec4(to(u.x),to(u.y));}`;
// 二: 草を一本ずつ、奥から立てる
const KUSA = `uniform sampler2D U;uniform vec4 z;uniform float C;out vec3 c;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){int i=gl_InstanceID,w=int(C),x=i%w,y=i/w;vec4 r=texelFetch(U,ivec2(x,y),0);vec2 u=vec2(r.x+r.y/255.,r.z+r.w/255.)*4.-2.;float f=float(i),q=float(y)/${H}.,k=float(gl_VertexID/2)*.5,e=gl_VertexID%2==0?-1.:1.;
float len=mix(3.6,6.,q)*(.75+.5*h(f)),wd=(gl_VertexID==4?.4:.72);vec2 p=vec2(float(x)-C*.5+h(f+.3)-.5,float(y)+h(f+.7)-.5);
float yama=(3.5*sin(p.x*.021+1.)+2.*sin(p.x*.05))*exp(-float(y)/60.);
p.y+=yama+4.;p+=vec2(u.x*2.6*k*k+(h(f+.1)-.5)*1.2*k,-len*k*(1.-.10*min(4.,dot(u,u)))+u.y*1.4*k*k);p.x+=e*wd;
float L=clamp(u.x+u.y*.8,-1.15,1.15);vec3 m=mix(vec3(.47,.39,.235),vec3(.50,.42,.31),1.-q)*(.9+.2*h(f+.5))*(1.+.09*sin(p.x*.019+float(y)*.013)*sin(float(y)*.031-p.x*.008+2.));c=(m+L*mix(.78,1.,q)*vec3(.80,.79,.74))*mix(.72,1.,k);c=mix(c,vec3(.80,.62,.50),.3*exp(-float(y)/45.));
gl_Position=vec4(p.x*z.x,1.-(p.y*z.y+z.z)*2.,0.,1.);}`;
const SORA = `out vec2 v;void main(){v=vec2(gl_VertexID%2,gl_VertexID/2)*2.;gl_Position=vec4(v*2.-1.,0.,1.);}`;
const SORAF = `in vec2 v;uniform float a;out vec4 o;void main(){float y=(1.-v.y)/a;vec3 c=mix(vec3(.42,.43,.55),vec3(.96,.74,.55),smoothstep(0.,1.05,y));c+=vec3(.12,.08,.02)*exp(-pow((v.x-.3)*2.6,2.)-pow((y-1.)*1.6,2.));o=vec4(y>1.6?vec3(.3,.25,.17):c,1.);}`;
let pY, pK, pS, tS, tJ, tU, fb;
function tex(i, w, h, a, b, c, d) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, a, w, h, 0, b, c, d); return t; }
function size() { const D = Math.min(2.5, devicePixelRatio || 1); W = innerWidth; const h = innerHeight; cv.width = W * D; cv.height = h * D; sora = .085; s = h * (1 - sora) / H; C = Math.min(1600, Math.ceil(W / s) + 8); if (!pY) return; if (tU) gl.deleteTexture(tU); tU = tex(2, C, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null); fb = fb || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tU, 0); }
// 風: 向き、つよさ、はじまる所(向きにそった升)、まん中と幅(向きに横の升)
function fuku(dx, dy, m, at, mid, wid) { const l = Math.hypot(dx, dy); dx /= l; dy /= l; if (at === undefined) at = Math.min(...[[-C / 2, 0], [C / 2, 0], [-C / 2, H], [C / 2, H]].map((q) => q[0] * dx + q[1] * dy)) - 12 - 68 * Math.abs(dx); kaze.push({ dx, dy, m, at, mid: mid || 0, wid: wid || 9999, t: T }); if (kaze.length > MX) kaze.shift(); }
const retsu = [[100, 46], [186, 58], [318, 84], [452, 112]], yoko = (i, d, m) => fuku(d, 0, m, undefined, d * retsu[i][0], retsu[i][1]);
// だれもさわらない時の、天気
function tenki() { const k = ban++ % 7, w = C / V;
  if (k === 0) { fuku(.12, 1, .75); return 6.5; }
  if (k === 1) { yoko(3, 1, 1); return w + 2.4; }
  if (k === 2) { fuku(1, 0, 1); return w + 3.2; }
  if (k === 3) { fuku(-1, 0, 1); return w + 3.4; }
  if (k === 4) { yoko(ban >> 3 & 1 ? 1 : 2, 1, 1); yoko(3, -1, 1); return w + 2.6; }
  if (k === 5) { fuku(1, 0, 1); fuku(-1, 0, 1); return w + 5; }
  return 1.5; }
function step(d) { if (!ready) return; T += d; if (T >= tsugi) tsugi = T + tenki(); kaze = kaze.filter((q) => T - q.t < (Math.abs(q.dx) * C + H * Math.abs(q.dy)) / V + 9.5); }
function draw() { if (!ready) return; gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, C, H); gl.useProgram(pY.p); const A = new Float32Array(MX * 4), B = new Float32Array(MX * 4); kaze.forEach((q, i) => { A.set([q.dx, q.dy, T - q.t, q.m], i * 4); B.set([q.at, q.mid, q.wid, 0], i * 4); }); gl.uniform4fv(pY.u.A, A); gl.uniform4fv(pY.u.B, B); gl.uniform1i(pY.u.n, kaze.length); gl.uniform1f(pY.u.C, C); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pS.p); gl.uniform1f(pS.u.a, sora); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pK.p); gl.uniform4f(pK.u.z, 2 * s / W, (1 - sora) / H, sora, 0); gl.uniform1f(pK.u.C, C); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 5, C * H); }
const masu = (e) => [(e.clientX - W / 2) / s, (e.clientY / innerHeight - sora) / (1 - sora) * H];
cv.addEventListener("pointerdown", (e) => { te = masu(e); });
addEventListener("pointermove", (e) => { if (!te) return; const q = masu(e), dx = q[0] - te[0], dy = q[1] - te[1]; if (Math.hypot(dx, dy) > 30) { let l = Math.hypot(dx, dy), a = dx / l, b = dy / l; if (Math.abs(b) < .3) { a = Math.sign(a); b = 0; } fuku(a, b, 1, te[0] * a + te[1] * b, -te[0] * b + te[1] * a, 115); te = null; tsugi = Math.max(tsugi, T + 7); } }, { passive: true });
for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => { te = null; });
addEventListener("resize", size);
function loop(t) { if (window._stop) return; const d = Math.min(.05, (t - last) / 1000 || 0); last = t; step(d); draw(); requestAnimationFrame(loop); }
fetch("kusa.bin").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { if (!gl) throw 0; pY = prog(`void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`, YURE); pK = prog(KUSA, `in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}`); pS = prog(SORA, SORAF); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); tS = tex(0, 256, N / 128, gl.RGBA32F, gl.RGBA, gl.FLOAT, new Float32Array(b, 0, N * 8)); tJ = tex(1, P, H, gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT, new Uint16Array(b, N * 32, P * H)); gl.useProgram(pY.p); gl.uniform1i(pY.u.S, 0); gl.uniform1i(pY.u.J, 1); gl.useProgram(pK.p); gl.uniform1i(pK.u.U, 2); size(); ready = 1; window._t = { step, draw, fuku, get T() { return T; } }; requestAnimationFrame(loop); }).catch((e) => { console.error(e); ng(); });
