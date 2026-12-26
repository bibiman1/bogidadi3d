// ひとつの立体(tama.bin)を、向きを変えて見せるだけ。絵の切りかえはしていない。粒の場所も色も、最初から最後まで同じ
// 立体は tools/evolve/tagen/ で作る。向きの一覧は tama.json
"use strict";
const $ = (i) => document.getElementById(i), cv = $("c"), ng = (s) => { $("ng").textContent = s; $("ng").hidden = false; };
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D T;uniform vec2 res;uniform float half_,N,cap,lg;uniform mat3 B;out vec4 o;
void main(){vec2 p=(gl_FragCoord.xy-res*.5)/half_;vec3 paper=vec3(.965,.945,.90);float r2=1.-dot(p,p);vec3 c=vec3(1.);
 float sh=exp(-dot((p-vec2(0.,-1.13))*vec2(1.5,11.),(p-vec2(0.,-1.13))*vec2(1.5,11.)))*.20;paper*=1.-sh*vec3(.8,.9,1.);
 if(r2>0.){float t=sqrt(r2)*N*.5;int m=int(2.*t);vec3 d=B[2],a=(B[0]*p.x+B[1]*p.y)*N*.5-d*(float(m)*.5-.5)+N*.5;vec3 s=vec3(0.);for(int i=0;i<m;i++)s+=texture(T,(a+d*float(i))/N).rgb;c=pow(clamp(exp(lg-s*cap),0.,1.),vec3(1./2.2));}
 o=vec4(paper*c,1.);}`;
const basis = (az, el) => { const d = [-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)], r = [Math.cos(az), 0, -Math.sin(az)], u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]], s = u[1] > 0 ? 1 : -1; return new Float32Array([...r, u[0] * s, u[1] * s, u[2] * s, ...d]); };
(async () => {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return ng("この きかいでは、うつせません");
  let J, D; try { J = await (await fetch("tama.json")).json(); const r = await fetch("tama.bin"); if (!r.ok) throw 0; D = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); } catch (e) { return ng("玉が とどきません。ひらきなおしてください"); }
  const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P); const U = (n) => gl.getUniformLocation(P, n), N = J.N;
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB8, N, N, N, 0, gl.RGB, gl.UNSIGNED_BYTE, D); D = null; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
  gl.uniform1f(U("N"), N); gl.uniform1f(U("cap"), J.cap); gl.uniform1f(U("lg"), J.lg);
  let q = 1, slow = 16, last = 0, t = 0, i = 0, az = J.dirs[0][0], el = J.dirs[0][1], from = null, hand = 0, x0 = 0, y0 = 0, drag = 0; const HOLD = 1.9, MOVE = 2.5, V = J.dirs, ez = (v) => v * v * v * (v * (v * 6 - 15) + 10);
  const draw = () => { const k = Math.min(2, devicePixelRatio || 1) * q, w = Math.max(1, Math.round(innerWidth * k)), h = Math.max(1, Math.round(innerHeight * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(U("res"), w, h); gl.uniform1f(U("half_"), Math.min(w * 0.46, h * 0.40)); gl.uniformMatrix3fv(U("B"), false, basis(az, el)); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  // とまって、次の向きへまわる。手でまわしたら、手を離して三秒あとに、いちばん近い向きから続ける
  const step = (dt) => { if (drag) return; if (hand > 0) { hand -= dt; if (hand <= 0) { let b = 9; V.forEach((v, k) => { const g = Math.hypot(Math.atan2(Math.sin(v[0] - az), Math.cos(v[0] - az)) * Math.cos(el), v[1] - el); if (g < b) { b = g; i = k; } }); from = [az, el]; t = HOLD; } return; } t += dt; if (t > HOLD) { if (!from) { from = [az, el]; i = (i + 1) % V.length; } const u = Math.min(1, (t - HOLD) / MOVE), e = ez(u); const to = from[0] + Math.atan2(Math.sin(V[i][0] - from[0]), Math.cos(V[i][0] - from[0])); az = from[0] + (to - from[0]) * e; el = from[1] + (V[i][1] - from[1]) * e; if (u === 1) { from = null; t = 0; az = V[i][0]; el = V[i][1]; } } };
  window._t = { set: (a, e) => { window._stop = 1; az = a; el = e; draw(); }, V, draw, get: () => [az, el] };
  cv.addEventListener("pointerdown", (e) => { drag = 1; x0 = e.clientX; y0 = e.clientY; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", (e) => { if (!drag) return; const s = 2.2 / Math.min(innerWidth, innerHeight); az -= (e.clientX - x0) * s; el = Math.max(-1.45, Math.min(1.45, el + (e.clientY - y0) * s)); x0 = e.clientX; y0 = e.clientY; }); for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, () => { drag = 0; hand = 3; from = null; });
  const loop = (n) => { requestAnimationFrame(loop); const ms = n - last; last = n; if (window._stop || document.hidden) return; slow = slow * 0.9 + Math.min(200, ms) * 0.1; if (slow > 34 && q > 0.3) { q *= 0.8; slow = 16; } step(Math.min(0.1, ms / 1000)); draw(); }; requestAnimationFrame((n) => { last = n; loop(n); });
})().catch((e) => ng("うつせませんでした: " + e.message));
