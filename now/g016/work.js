// 固い玉(tama.bin)を回して、横から見るだけ。猫の絵も、魚の絵も、こまも、ここにはない。粒の場所も濃さも、一度も変わらない
// 玉は tools/evolve/ugoki/ で作る。中の二つの数は、だいだいのインクと、青いインクの濃さ
"use strict";
const $ = (i) => document.getElementById(i), cv = $("c"), ng = (s) => { $("ng").textContent = s; $("ng").hidden = false; };
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D T;uniform vec2 res;uniform float half_,N,cap,lo,gn,el,psi,px;uniform mat3 B;out vec4 o;
const float TY=-1.03,TR=1.24,TH=.13;
float cv(float d){return clamp(.5-d/px,0.,1.);}
float ell(vec2 p,float r,float s){float b=max(r*s,.004);vec2 q=p/vec2(r,b);float l=length(q);return (l-1.)*l/max(length(q/vec2(r,b)),1e-4);}
void main(){vec2 p=(gl_FragCoord.xy-res*.5)/half_-vec2(0.,.10);float s=sin(el),c=cos(el);vec3 col=vec3(.953,.925,.862);
 vec2 w=p-vec2(0.,(TY-TH)*c);col*=1.-.26*exp(-dot(w*vec2(.78,1./(s*.8+.09)),w*vec2(.78,1./(s*.8+.09)))*1.1)*vec3(.8,.95,1.1);
 // 台
 float d0=ell(w,TR,s),d1=max(abs(p.x)-TR,max(p.y-TY*c,(TY-TH)*c-p.y));vec3 side=mix(vec3(.50,.33,.20),vec3(.27,.17,.11),pow(abs(p.x)/TR,2.));float bx=cv(abs(p.x)-TR);col=mix(col,side,bx*cv(min(d0,d1)));
 vec2 t=p-vec2(0.,TY*c);vec3 top=vec3(.72,.52,.34);float zz=s>.02?-t.y/s:0.;float an=atan(t.x,zz)+psi;top*=1.-.05*sin(length(vec2(t.x,zz))*70.)-.10*smoothstep(.96,1.,cos(an*6.));col=mix(col,top,bx*cv(ell(t,TR,s)));
 // 杭。うしろの物は、玉より先にかく
 for(int f=0;f<2;f++){for(int i=0;i<12;i++){float a=float(i)*.5235988-psi,z=cos(a);if((z>0.)!=(f==1))continue;vec2 q=p-vec2(sin(a)*TR*.93,TY*c-z*TR*.93*s);float h=.11*c;q.y-=clamp(q.y,0.,h);float d=length(q)-.034;vec3 k=i==0?vec3(.80,.20,.13):vec3(.93,.86,.72);col=mix(col,k*(.72+.28*clamp(z*.5+.5,0.,1.))*(1.-.35*smoothstep(-.01,.034,q.x)),cv(d));}
  if(f==0){float r2=1.-dot(p,p);if(r2>0.){float t=sqrt(r2)*N*.5;int m=2*int(t);vec3 d=B[2],a=(B[0]*p.x+B[1]*p.y)*N*.5-d*(float(m)*.5-.5)+N*.5;vec2 s=vec2(0.);for(int i=0;i<m;i++)s+=texture(T,(a+d*float(i))/N).rg;s*=cap;
   vec2 e=max(s-lo,0.)*gn;e=e*e/(e+.45)*smoothstep(0.,.05,r2);vec3 ink=exp(-e.x*vec3(.16,.92,2.1)-e.y*vec3(2.0,.95,.34)-.035);float rim=1.-smoothstep(0.,.16,sqrt(r2));col=mix(col,col*ink,cv(-(1.-length(p))));col*=1.-.30*rim*rim*vec3(1.,.85,.7)*cv(length(p)-1.);
   col+=.30*exp(-pow(length((p-vec2(-.46,.62))*mat2(.8,.6,-.6,.8)*vec2(1.,2.4)),2.)*60.);}}}
 o=vec4(col,1.);}`;
const mul = (a, k) => a.map((v) => v * k), add = (a, b) => a.map((v, i) => v + b[i]), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = (a) => mul(a, 1 / Math.hypot(...a)), dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// 玉から見た、見る人の右と上。m=0 は立てた玉、1 はねかせた玉。a は台の角度
const waku = (m, a) => { const c = Math.cos(a), s = Math.sin(a); return m ? [[0, -c, -s], [1, 0, 0]] : [[c, 0, -s], [0, 1, 0]]; };
// 二つの置き方のあいだを、一本の軸でたおす
const taosu = (A, B, k) => { const F = [...A, cr(...A)], G = [...B, cr(...B)], R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => G[0][i] * F[0][j] + G[1][i] * F[1][j] + G[2][i] * F[2][j])), co = (R[0][0] + R[1][1] + R[2][2] - 1) / 2, th = Math.acos(Math.max(-1, Math.min(1, co))); if (th < 1e-5) return A; const n = nm([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]), q = th * k, ro = (v) => add(add(mul(v, Math.cos(q)), mul(cr(n, v), Math.sin(q))), mul(n, dt3(n, v) * (1 - Math.cos(q)))); return [ro(A[0]), ro(A[1])]; };
// することの順。[秒, 台の速さ(1 で、半回転に九秒), 見おろす角, 置き方(0 立てる、1 ねかせる、01 たおす、10 おこす)]
const JUN = [[1.8, 1, .85, 0], [1.7, 1, 0, 0], [2.6, 1, 0, 0], [1.2, 0, 0, 0], [1.8, -1, 0, 0], [.4, 0, 0, 0], [1.7, 0, 0, 2], [11, 1, 0, 1], [1, 0, 0, 1], [1.2, -1, 0, 1], [1.8, 1, .85, 1], [.4, 1, .85, 1], [1.8, 1, 0, 1], [1.2, 1, 0, 1], [.4, 0, 0, 1], [1.7, 0, 0, 3], [14.85, 1, 0, 0], [1.8, 1, .85, 0]], HALF = 9, U = [.15, .2, .3];
(async () => {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return ng("この きかいでは、うつせません");
  let J, D; try { J = await (await fetch("tama.json")).json(); const r = await fetch("tama.bin"); if (!r.ok) throw 0; D = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); } catch (e) { return ng("玉が とどきません。ひらきなおしてください"); }
  const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); const L = {}, u = (n) => L[n] ||= gl.getUniformLocation(P, n), N = J.N;
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, N, N, N, 0, gl.RG, gl.UNSIGNED_BYTE, D); D = null; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v); gl.uniform1f(u("N"), N); for (const n of ["cap", "lo", "gn"]) gl.uniform1f(u(n), J[n]);
  let k = 0, t = 0, a = U[0] * Math.PI, psi = 0, el = JUN[0][2], v = 1, q = 1, slow = 16, last = 0, drag = 0, hand = 0, x0 = 0, y0 = 0, he = 0, A0 = 0; const ez = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  const frame = () => { const m = JUN[k][3]; if (m < 2) return waku(m, a); const x = ez(Math.min(1, t / JUN[k][0])); return m === 2 ? taosu(waku(0, a), waku(1, U[1] * Math.PI), x) : taosu(waku(1, a), waku(0, U[2] * Math.PI), x); };
  const draw = () => { const z = Math.min(2, devicePixelRatio || 1) * q, w = Math.max(1, Math.round(innerWidth * z)), h = Math.max(1, Math.round(innerHeight * z)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); const H = Math.min(w * .385, h * .36), [r, y] = frame(), f = cr(r, y), E = el + he, c = Math.cos(E), s = Math.sin(E), up = add(mul(y, c), mul(f, -s)), to = add(mul(f, c), mul(y, s));
    gl.uniform2f(u("res"), w, h); gl.uniform1f(u("half_"), H); gl.uniform1f(u("px"), 1.5 / H); gl.uniform1f(u("el"), E); gl.uniform1f(u("psi"), psi); gl.uniformMatrix3fv(u("B"), false, new Float32Array([...r, ...up, -to[0], -to[1], -to[2]])); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const step = (dt) => { if (drag) return; if (hand > 0) { hand -= dt; return; } he *= Math.exp(-dt * 2); for (let n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; n--;) { t += d; if (t >= JUN[k][0]) { t -= JUN[k][0]; const m = JUN[k][3]; k = (k + 1) % JUN.length; if (m === 2) a = U[1] * Math.PI; if (m === 3) a = U[2] * Math.PI; } const g = JUN[k]; v += (g[1] - v) * Math.min(1, d * 7); const da = v * d * Math.PI / HALF; if (g[3] < 2) a += da; psi += da; const e0 = JUN[(k + JUN.length - 1) % JUN.length][2]; el = e0 + (g[2] - e0) * ez(Math.min(1, t / Math.min(2.2, g[0]))); } };
  window._t = { step, draw, get: () => ({ k, t, u: a / Math.PI, el }) };
  cv.addEventListener("pointerdown", (e) => { drag = 1; x0 = e.clientX; y0 = e.clientY; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", (e) => { if (!drag) return; const s = 2.6 / Math.min(innerWidth, innerHeight), g = (e.clientX - x0) * s; if (JUN[k][3] < 2) a -= g; psi -= g; he = Math.max(-el, Math.min(1.45 - el, he + (e.clientY - y0) * s)); x0 = e.clientX; y0 = e.clientY; }); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { drag = 0; hand = 1.5; });
  const loop = (n) => { requestAnimationFrame(loop); const ms = n - last; last = n; if (window._stop || document.hidden) return; slow = slow * .9 + Math.min(200, ms) * .1; if (slow > 34 && q > .3) { q *= .8; slow = 16; } step(Math.min(.1, ms / 1000)); draw(); }; requestAnimationFrame((n) => { last = n; loop(n); });
})().catch((e) => ng("うつせませんでした: " + e.message));
