// 鉄の板(ita.bin は、場所ごとの厚みだけ)に砂をまき、鉄琴をたたく。絵は、どこにも置いていない
// 砂つぶが知っているのは、自分の足もとのゆれの強さだけ。強ければ跳ね、弱ければ止まる。板は tools/evolve/oto/ で作る
"use strict";
const $ = (i) => document.getElementById(i), cv = $("c"), ng = (s) => { $("ng").textContent = s; $("ng").hidden = false; }, G = 12500, B = .68, HZ = [0, 2, 4, 5, 7, 9].map((s) => 261.63 * 2 ** (s / 12));
const mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
// 曲。[音, 長さ(拍)]。ドイツの古いふし(蛙のうた)と、フランスの古いふし(きらきら星)
const P = (s) => s.split(" ").map((q) => ["CDEFGA".indexOf(q[0]), +(q.slice(1) || 1)]);
const KA = P("C D E F E D C2 E F G A G F E2 C2 C2 C2 C2 C.5 C.5 D.5 D.5 E.5 E.5 F.5 F.5 E D C2"), KI = P("C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2");
// 台本。どの組が、何拍めに、どの音をたたくか。カメラは、いつ引くか
const EV = [[], [], [], []], CAM = []; let end = 0;
{ const put = (k, at, s) => { for (const [n, d] of s) { EV[k].push([at * B, n, d * B]); at += d; } return at; }; let t = 2;
  t = put(0, t, [[0, 2], [0, 2]]); t = put(0, t, KA.slice(0, 14)); CAM.push([(t + 6.4) * B, 1]); let e = 0; for (let k = 0; k < 4; k++) e = put(k, t + 8 * k, KA); t = e + 2; CAM.push([(t - 1) * B, 0]); t = put(0, t + 1, KI); end = (t + 2) * B; }
let N = 96, J, gl, T = 0, loopT = 0, W = 1, H = 1, DPR = 1, zoom = 0, mode = 0, au = null, ready = 0, first = true;
const YU = []; // 音ごと: u=足もとの強さ(1 で跳ねはじめる), t=ゆれの絵の具
const SET = [0, 1, 2, 3].map((i) => ({ i, flip: i % 2 ? -1 : 1, x: new Float32Array(G * 2), up: new Float32Array(G), note: -1, at: -9, dur: 1, n: 0, hit: -9, mx: .5, mz: 1, vib: new Float32Array(6) }));
let sd = 7; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
for (const s of SET) for (let i = 0; i < G * 2; i++) s.x[i] = .01 + .98 * rnd();
const cnt = new Uint16Array(128 * 128);
const env = (s) => { const a = T - s.at; return s.note < 0 || a < 0 ? 0 : a < s.dur * .8 ? 1 + 4.5 * Math.exp(-a * 8) : Math.exp(-(a - s.dur * .8) * 7); }; // 打った時は強く、すぐ落ちつく
function suna(s) { // 砂。ひとつぶずつ、足もとのゆれだけを見る
  const e = env(s), Y = YU[s.note], X = s.x; if (!Y || e < .05) { for (let i = 0; i < G; i++) s.up[i] *= .85; return; }
  cnt.fill(0); const cap = 110000 / N / N; for (let i = 0; i < G; i++) cnt[(X[i * 2 + 1] * N | 0) * N + (X[i * 2] * N | 0)]++;
  for (let q = 0; q < 3; q++) for (let i = 0; i < G; i++) { const x = X[i * 2], y = X[i * 2 + 1], c = (y * N | 0) * N + (x * N | 0), a = Math.hypot(Math.min(x, 1 - x) - .07, y) < (T - s.at) * 4.2 ? Y.u[c] * e : 0; let r = a > 1 ? .021 * Math.min(a, 3.6) * (rnd() < .6 ? 1 : 0) : 0; if (!q) s.up[i] += a > 1 ? (1 - s.up[i]) * .5 : -s.up[i] * .12;
    const n = cnt[c]; if (n > cap && r < .014 && rnd() < .5 * (n - cap) / n) { r = .014; if (!q) s.up[i] = Math.max(s.up[i], .5); } // 山になりすぎた砂は、ゆれるとくずれる
    if (!r) continue; const l = Math.sqrt(-2 * Math.log(1 - rnd())) * r, h = rnd() * 6.28318; let u = x + Math.cos(h) * l, v = y + Math.sin(h) * l; u = Math.abs(u); v = Math.abs(v); if (u > 1) u = 2 - u; if (v > 1) v = 2 - v; X[i * 2] = cl(u, 0, .99999); X[i * 2 + 1] = cl(v, 0, .99999); } }
function step(d) {
  if (!YU[0]) return; T += d; loopT += d; if (loopT > end) { loopT -= end; for (const s of SET) s.n = 0; }
  for (const s of SET) { const E = EV[s.i]; let nx = E[s.n]; if (nx && !YU[nx[1]]) { T -= d; loopT -= d; return; }
    if (nx && loopT >= nx[0]) { s.note = nx[1]; s.at = T; s.dur = nx[2]; s.hit = T; s.vib[nx[1]] = 1; s.n++; naru(nx[1], s); nx = E[s.n]; }
    // ばち。つぎにたたく棒の上へ動き、ふりおろす
    const a = T - s.hit, w = nx ? nx[0] - loopT : 9, tx = nx && w < .27 ? .14 + nx[1] * .144 : s.mx, k = 1 - Math.exp(-d * cl(5 / Math.max(w - .06, .08), 10, 60)); if (a > .2) s.mx = mix(s.mx, tx, k); s.mz = Math.min(a < .3 ? sm(a / .3) : 1, w < .13 ? sm(w / .13) : 1);
    for (let i = 0; i < 6; i++) s.vib[i] *= Math.exp(-d * 2); suna(s); }
  let z = 0; for (const [t, v] of CAM) if (loopT > t) z = v; zoom += (z - zoom) * (1 - Math.exp(-d * 1.8)); }
function naru(n, s) { if (!au || au.state !== "running" || (s.i && zoom < .3)) return; const t = au.currentTime, o = au.createGain(); o.connect(au.out); for (const [m, g, d] of [[1, .22, 1.5], [2.76, .05, .5], [5.4, .02, .16]]) { const q = au.createOscillator(), a = au.createGain(); q.frequency.value = HZ[n] * 2 * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(a).connect(o); q.start(t); q.stop(t + d); } }
// ---- 描く
const VQ = `#version 300 es
precision highp float;uniform vec4 r;uniform float th;uniform vec3 cam;uniform vec2 as;out vec2 p;uniform float pad;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=q*(r.zw+pad);float c=cos(th),s=sin(th);vec2 w=r.xy+mat2(c,s,-s,c)*p;gl_Position=vec4((w-cam.xy)*cam.z*as,0,1);}`;
const FB = `#version 300 es
precision highp float;in vec2 p;uniform vec4 r,col;uniform float rad,soft,k,vb;out vec4 o;
float sd(vec2 q){vec2 d=abs(q)-r.zw+rad;return length(max(d,0.))+min(max(d.x,d.y),0.)-rad;}
void main(){float d=min(sd(p),0.),a=smoothstep(soft,-soft*(k>1.5?1.:.15),sd(p));vec3 c=col.rgb;
 if(k>.5&&k<1.5){float e=.012;vec2 g=vec2(sd(p+vec2(e,0))-sd(p-vec2(e,0)),sd(p+vec2(0,e))-sd(p-vec2(0,e)))/(2.*e)*smoothstep(-rad*.9,0.,sd(p));vec3 n=normalize(vec3(g,1.));float l=dot(n,normalize(vec3(-.5,.7,.9)));c*=.45+.75*l;c+=pow(max(dot(n,normalize(vec3(-.3,.45,1.))),0.),40.)*.28;c+=vb*vec3(.5,.4,.2);}
 o=vec4(c,1)*col.a*a;}`;
const FP = `#version 300 es
precision highp float;in vec2 p;uniform sampler2D hm,wv;uniform float am,ph,fl,go;out vec4 o;
float h(vec2 u){return texture(hm,u).r;}float z(vec2 u){vec2 w=texture(wv,u).rg;return w.x*cos(ph)-w.y*sin(ph);}
void main(){vec2 u=p*vec2(fl,1.)+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;float e=1./96.;vec2 g=vec2(h(u+vec2(e,0))-h(u-vec2(e,0)),h(u+vec2(0,e))-h(u-vec2(0,e))),q=vec2(z(u+vec2(e,0))-z(u-vec2(e,0)),z(u+vec2(0,e))-z(u-vec2(0,e)))*am;g.x*=fl;q.x*=fl;
 vec3 c=vec3(.085,.115,.175)*(1.+.25*(h(u)-.5));float l=dot(normalize(vec3(-g*.55,1.)),normalize(vec3(-.5,.7,.8)));c*=.4+l;q=q/(1.+length(q));float D=min(distance(u,vec2(.07,.03)),distance(u,vec2(.93,.03))),wf=smoothstep(go,go-.12,D);c+=vec3(.10,.17,.27)*dot(q,vec2(-.5,.7))*.6*wf;c+=vec3(.30,.24,.10)*exp(-pow((D-go)/.05,2.))*max(0.,1.-go*.75);float b=min(min(u.x,u.y),min(1.-u.x,1.-u.y));c*=.6+.4*smoothstep(0.,.012,b);o=vec4(max(c,0.),1);}`;
const VS = `#version 300 es
precision highp float;in vec2 a;in float up;uniform vec3 cam;uniform vec2 as,of;uniform float fl,sz,sh;out float s,b;
float hs(float n){return fract(sin(n*12.9898)*43758.5);}
void main(){s=hs(float(gl_VertexID));b=up;vec2 q=of+vec2((a.x-.5)*fl,a.y-.5);q+=sh>.5?vec2(.0025,-.0035)*(1.+2.*up*s):vec2(0,.006*up*s);gl_Position=vec4((q-cam.xy)*cam.z*as,0,1);gl_PointSize=sz*(.8+.5*s);}`;
const FS = `#version 300 es
precision highp float;in float s,b;uniform float sh;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q),f=1.-.86*b;if(r>1.)discard;if(sh>.5){o=vec4(0,0,0,.45)*f;return;}vec3 c=mix(vec3(.93,.78,.52),vec3(1.,.95,.82),s)*(.78+.3*(-q.x*.5-q.y*.7+.4));o=vec4(c,1)*f;}`;
let pB, pP, pS, tH, vao, bufs;
function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } return { p, u }; }
const tex = (f, w, h, d) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f === 1 ? gl.R16F : gl.RG16F, w, h, 0, f === 1 ? gl.RED : gl.RG, gl.FLOAT, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const CW = 1.13, CH = 1.62; let cam = [0, 0, 1], as = [1, 1], grid = [2, 2];
const cen = (i) => [(i % grid[0]) * CW, -Math.floor(i / grid[0]) * CH];
function size() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; let b = 0; for (const g of [[2, 2], [4, 1], [1, 4]]) { const s = Math.min(W / (g[0] * CW), H / (g[1] * CH)); if (s > b) { b = s; grid = g; } } }
function box(x, y, w, h, c, o = {}) { const u = pB.u; gl.uniform4f(u.r, x, y, w, h); gl.uniform4f(u.col, c[0], c[1], c[2], c[3] ?? 1); gl.uniform1f(u.rad, o.rad ?? .01); gl.uniform1f(u.soft, o.soft ?? .004); gl.uniform1f(u.k, o.k ?? 1); gl.uniform1f(u.vb, o.vb ?? 0); gl.uniform1f(u.th, o.th ?? 0); gl.uniform1f(u.pad, (o.soft ?? .004) * 1.5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
const camU = (p) => { gl.useProgram(p.p); gl.uniform3f(p.u.cam, ...cam); gl.uniform2f(p.u.as, ...as); };
const shd = (x, y, w, h, s, a, o) => box(x + s * .5, y - s * .8, w, h, [.12, .02, .01, a], { soft: s, k: 2, ...o });
function draw() {
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.655, .262, .185, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!YU[0]) return;
  const z = sm(zoom), s1 = Math.min(W / CW, H / CH), s2 = Math.min(W / (grid[0] * CW), H / (grid[1] * CH)), sc = Math.exp(mix(Math.log(s1), Math.log(s2), z)), kk = s1 === s2 ? z : (1 / sc - 1 / s1) / (1 / s2 - 1 / s1), oy = -(CH / 2 - .56);
  cam = [(grid[0] - 1) * CW / 2 * kk, oy - (grid[1] - 1) * CH / 2 * kk, sc]; as = [2 / W, 2 / H]; const px = 1 / sc;
  for (const s of SET) { if (s.i && zoom < .004) continue; const [x, y] = cen(s.i), e = env(s), Y = YU[s.note] || YU[0];
    gl.bindVertexArray(null); camU(pB); const BR = [.74, .52, .20], WD = [.36, .19, .11], IR = [.62, .63, .66], by = y - .80;
    shd(x, y, .52, .52, .05, .5, { rad: .02 }); box(x, y, .515, .515, [.30, .31, .34], { rad: .012, soft: Math.max(.003, px) });
    // 鉄琴の台。ゆれは、台から棒をつたって、板の二つのピンへ
    shd(x, by + .155, .47, .018, .02, .4); shd(x, by - .155, .40, .018, .02, .4);
    const pj = Math.min(e, 1.5) * Math.sin(T * 40) * .0012; for (const q of [-1, 1]) box(x + q * .43 + pj, y - .565, .011, .09, IR, { rad: .01, vb: Math.min(e, 1) * .9 * Math.exp(-(T - s.at) * 3) });
    box(x, by + .155, .47, .018, WD, { rad: .012 }); box(x, by - .155, .40, .018, WD, { rad: .012 });
    for (let i = 0; i < 6; i++) { const bx = x - .36 + i * .144, l = .245 - i * .014, v = s.vib[i], j = v * .005 * Math.sin(T * 55 + i); shd(bx, by, .052, l, .018, .45, { rad: .012 }); if (v > .03) box(bx, by, .052 + .012 * v, l + .012 * v, [1, .82, .45, .5 * v], { rad: .02, soft: .03, k: 2 }); box(bx + j, by, .052, l, BR, { rad: .012, soft: Math.max(.003, px), vb: v * .35 + (s.note === i ? Math.min(e, 1) * .55 : 0) }); for (const q of [-1, 1]) box(bx + j, by + q * .155, .011, .011, [.35, .24, .12], { rad: .011 }); }
    camU(pP); gl.uniform4f(pP.u.r, x, y, .5, .5); gl.uniform1f(pP.u.th, 0); gl.uniform1f(pP.u.pad, 0); gl.uniform1f(pP.u.am, Math.min(e, 1.5) * .32); gl.uniform1f(pP.u.go, s.note < 0 ? 0 : (T - s.at) * 4.2); gl.uniform1f(pP.u.ph, T * 6.283 * 1.1); gl.uniform1f(pP.u.fl, s.flip); gl.uniform1i(pP.u.hm, 0); gl.uniform1i(pP.u.wv, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tH); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Y.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    camU(pS); gl.bindVertexArray(s.vao); gl.bindBuffer(gl.ARRAY_BUFFER, s.b0); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.x); gl.bindBuffer(gl.ARRAY_BUFFER, s.b1); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.up); gl.uniform2f(pS.u.of, x, y); gl.uniform1f(pS.u.fl, s.flip); gl.uniform1f(pS.u.sz, Math.max(1.2, .0066 * sc * DPR)); for (const q of [1, 0]) { gl.uniform1f(pS.u.sh, q); gl.drawArrays(gl.POINTS, 0, G); }
    gl.bindVertexArray(null); camU(pB); for (const q of [-1, 1]) box(x + q * .43 + pj, y - .5 + 3.5 / N, .013, .013, IR, { rad: .013 });
    const mx = x - .5 + s.mx, my = by - .02, u = s.mz * .06; shd(mx + .02 + u * .8, my - .19 - u * .6, .008, .17, .015 + u * .25, .35, { th: .12 }); shd(mx + u * .8, my - u * .6, .04, .04, .015 + u * .3, .4, { rad: .04 }); box(mx + .024, my - .19 + u * .5, .008, .17, [.80, .62, .42], { th: .12, rad: .008 }); const m = .04 + u * .1; box(mx, my + u * .5, m, m, [.93, .90, .83], { rad: m }); } }
const blur = (a) => { const s = .011 * N, r = 4, k = []; let q = 0; for (let i = -r; i <= r; i++) { k.push(Math.exp(-i * i / 2 / s / s)); q += k[i + r]; } const f = (i) => i < 0 ? -1 - i : i >= N ? 2 * N - 1 - i : i; for (const v of [0, 1]) { const o = new Float64Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let i = -r; i <= r; i++) t += k[i + r] * a[v ? f(y + i) * N + x : y * N + f(x + i)]; o[y * N + x] = t / q; } a = o; } return a; };
function yure({ i, x, y }) { const n = N * N, a = blur(Float64Array.from(x, (v, k) => v * v + y[k] * y[k])); let m = 0; for (const v of a) m += v / n; const c = Math.exp(J.c[i]), u = new Float32Array(n); for (let k = 0; k < n; k++) u[k] = Math.sqrt((a[k] / m + .003) / c); const s = 1 / Math.sqrt(m * c), d = new Float32Array(n * 2); for (let k = 0; k < n; k++) { d[k * 2] = x[k] * s; d[k * 2 + 1] = y[k] * s; } YU[i] = { u, t: tex(2, N, N, d) }; }
async function go() {
  gl = cv.getContext("webgl2", { antialias: true, preserveDrawingBuffer: !!window._stop }); if (!gl) return ng("この機械では、映せませんでした"); gl.getExtension("OES_texture_float_linear");
  const [j, b] = await Promise.all([fetch("ita.json").then((r) => r.json()), fetch("ita.bin").then((r) => r.arrayBuffer())]); J = j; N = j.N; const h = Float64Array.from(new Uint16Array(b), (v) => v / 65535);
  pB = prog(VQ, FB); pP = prog(VQ, FP); pS = prog(VS, FS); tH = tex(1, N, N, Float32Array.from(h)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const s of SET) { s.vao = gl.createVertexArray(); gl.bindVertexArray(s.vao); for (const [k, n, d] of [["b0", 2, s.x], ["b1", 1, s.up]]) { s[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, s[k]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); const l = gl.getAttribLocation(pS.p, n > 1 ? "a" : "up"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); } }
  size(); addEventListener("resize", size); const w = new Worker("yure.js"); w.onerror = () => ng("板のゆれを、とけませんでした"); await new Promise((r) => { w.onmessage = (e) => { yure(e.data); if (e.data.i === (window._stop ? 5 : 0)) r(); }; w.postMessage({ H: h, N, om: j.om, eta: j.eta, pin: j.pin }); });
  window._t = { step, draw, SET, EV, CAM, end, YU, get t() { return loopT; } }; let l = performance.now(), ac = 0; const f = (n) => { if (window._stop) return; ac += Math.min(.1, (n - l) / 1000); l = n; while (ac >= 1 / 60) { step(1 / 60); ac -= 1 / 60; } draw(); requestAnimationFrame(f); }; if (!window._stop) requestAnimationFrame(f); }
// さわると、音が出る。もう一度で、やむ
cv.addEventListener("pointerup", () => { if (!au) { au = new (window.AudioContext || window.webkitAudioContext)(); const c = au.createDynamicsCompressor(); au.out = au.createGain(); au.out.gain.value = .5; au.out.connect(c).connect(au.destination); au.resume(); } else au.state === "running" ? au.suspend() : au.resume(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && au) au.suspend(); });
go().catch((e) => ng("ひらけませんでした。" + e.message));
