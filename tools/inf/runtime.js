// 世代のプログラムは、画面とは切りはなした Worker の中で動く。止まったら、まるごと捨てられる
"use strict";
function RUNTIME() {
  let cv, x, W = 1, H = 1, D = 1, t = 0, dt = 0.016, omen = 0, GEN = 0, mem = {}, frameN = 0;
  const input = { x: 0, y: 0, down: false, held: 0, still: 0, taps: [], keys: {} };
  const post = (m) => self.postMessage(m), TAU = Math.PI * 2;
  const note = (f, len = 0.3, type = "sine", gain = 0.1, to = 0) => post({ k: "note", f, len, type, gain, to });
  const log = (s) => post({ k: "log", s: String(s).slice(0, 120) });
  let rp = 0; const ripe = () => { if (!rp++) post({ k: "ripe" }); };
  const keep = () => { try { post({ k: "mem", m: JSON.stringify(mem).slice(0, 6000) }); } catch (e) { /* 残せない形なら残さない */ } };
  // きー。つぶれた饅頭。耳も手足もない。黒い点の目、つぶれた円柱のだいだい色の鼻
  const kii = (cx, cy, r, o = {}) => {
    const s = o.squash || 0, a = r * (1 + s * 0.35), b = r * 0.68 * (1 - s * 0.5), lx = o.lookX || 0, ly = o.lookY || 0, C = o.ctx || x; C.save(); C.translate(cx, cy); C.rotate(o.rot || 0); C.globalAlpha *= o.alpha ?? 1;
    if (o.shadow !== false) { C.fillStyle = "rgba(40,20,5,.18)"; C.beginPath(); C.ellipse(0, b * 0.92, a * 0.95, b * 0.2, 0, 0, TAU); C.fill(); }
    const g = C.createRadialGradient(-a * 0.35, -b * 0.55, r * 0.05, 0, 0, a * 1.15); g.addColorStop(0, o.light || "#fffaf0"); g.addColorStop(0.6, o.body || "#f4e6c6"); g.addColorStop(1, o.dark || "#cfae7c"); C.fillStyle = g; C.beginPath(); C.moveTo(-a, b * 0.25); C.bezierCurveTo(-a, -b * 1.1, a, -b * 1.1, a, b * 0.25); C.bezierCurveTo(a, b * 1.12, -a, b * 1.12, -a, b * 0.25); C.fill();
    if (o.face !== false) { const X = lx * a * 0.32, Y = ly * b * 0.3, e = r * 0.065, q = o.blink ? 0.12 : 1; C.fillStyle = "#17110c"; for (const k of [-1, 1]) { C.beginPath(); C.ellipse(X + k * a * 0.36, Y - b * 0.02, e, e * q, 0, 0, TAU); C.fill(); } C.fillStyle = "#c65f16"; C.beginPath(); C.ellipse(X * 1.15, Y + b * 0.24, a * 0.16, b * 0.15, 0, 0, TAU); C.fill(); C.fillStyle = "#f08c34"; C.beginPath(); C.ellipse(X * 1.15 - a * 0.012, Y + b * 0.19, a * 0.15, b * 0.125, 0, 0, TAU); C.fill(); } C.restore();
  };
  // 画面いっぱいの計算の絵。body は vec3 col を決める GLSL。uv(0..1)、p(中心0・短辺1)、T、R、M(指)、A..D が使える
  const shader = (body, scale = 0.5) => {
    const c = new OffscreenCanvas(8, 8), gl = c.getContext("webgl2", { premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) return { draw() {}, ok: false };
    const mk = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error("GLSL: " + gl.getShaderInfoLog(q)); return q; }, P = gl.createProgram(), parts = body.split("//MAIN"), fn = parts.length > 1 ? parts[0] : "", mn = parts.length > 1 ? parts.slice(1).join("") : body;
    gl.attachShader(P, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 q;void main(){gl_Position=vec4(q,0,1);}")); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;out vec4 outC;uniform vec2 R,M;uniform float T;uniform vec4 A,B,C,D;\n" + fn + "\nvoid main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)*2.;p.y=-p.y;uv.y=1.-uv.y;vec3 col=vec3(0);\n" + mn + "\noutC=vec4(col,1);}")); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("GLSL: " + gl.getProgramInfoLog(P)); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, "q"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); const U = {}; for (const k of ["R", "M", "T", "A", "B", "C", "D"]) U[k] = gl.getUniformLocation(P, k);
    return { ok: true, draw(u = {}) { const w = Math.max(2, W * scale | 0), h = Math.max(2, H * scale | 0); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); const m = Math.min(W, H); gl.uniform2f(U.R, w, h); gl.uniform2f(U.M, (input.x - W / 2) / m * 2, (input.y - H / 2) / m * 2); gl.uniform1f(U.T, t); for (const k of ["A", "B", "C", "D"]) { const v = u[k] || []; gl.uniform4f(U[k], v[0] || 0, v[1] || 0, v[2] || 0, v[3] || 0); } gl.drawArrays(gl.TRIANGLES, 0, 3); x.drawImage(c, 0, 0, W, H); } };
  };
  //CODE
  let last = 0; const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
  const loop = (n) => { dt = Math.min(0.05, Math.max(0.001, (n - last) / 1000)); last = n; t += dt; frameN++; if (input.down) input.held += dt; input.still += dt; x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; frame(); input.taps.length = 0; if (frameN % 10 === 0 || frameN < 3) post({ k: "beat", n: frameN }); if (frameN % 120 === 0) keep(); raf(loop); };
  const size = (m) => { W = m.W; H = m.H; D = m.D; cv.width = Math.round(W * D); cv.height = Math.round(H * D); };
  self.onmessage = (e) => { const m = e.data; if (m.k === "start") { cv = m.cv; GEN = m.gen; mem = m.mem || {}; input.x = m.W / 2; input.y = m.H / 2; size(m); x = cv.getContext("2d"); if (typeof init === "function") init(); last = performance.now(); raf(loop); } else if (m.k === "size") size(m); else if (m.k === "omen") omen = m.v; else if (m.k === "in") { input.still = 0; input.x = m.x; input.y = m.y; if (m.t === "down") { input.down = true; input.held = 0; input.taps.push({ x: m.x, y: m.y }); } else if (m.t === "up") input.down = false; } else if (m.k === "key") { input.still = 0; input.keys[m.c] = m.on; } };
}
const buildWorker = (code) => { const s = RUNTIME.toString(), a = s.indexOf("{") + 1, b = s.lastIndexOf("}"); return URL.createObjectURL(new Blob(['"use strict";', s.slice(a, b).replace("//CODE", () => "\n// ---- 世代のプログラム\n" + code + "\n// ----\n")], { type: "text/javascript" })); };

// 第 0 世代。人間の世界の側が書いた、最後のプログラム
const ZERO = `let sq = 0, lx = 0, ly = 0;
function frame() {
  const k = omen;
  x.fillStyle = "#f3ecdc"; x.fillRect(0, 0, W, H);
  const r = Math.min(W, H) * 0.17, cx = W / 2, cy = H * 0.46;
  for (const p of input.taps)
    if (Math.hypot(p.x - cx, p.y - cy) < r * 1.1) { sq = 1; note(150, 0.25, "sine", 0.2, 70); log("きーを押した"); }
    else log("なにもない所を押した");
  sq *= 0.9;
  lx += ((input.x - cx) / W * 2 - lx) * 0.06;
  ly += ((input.y - cy) / H * 2 - ly) * 0.06;
  const tr = k * k * 3;
  kii(cx + Math.sin(t * 61) * tr, cy + Math.sin(t * 2) * r * 0.012, r,
      { squash: sq * 0.5, lookX: lx * (1 - k), lookY: ly * (1 - k), blink: k < 0.1 && t % 4.3 < 0.12 });
  if (k > 0) { x.fillStyle = "rgba(10,6,4," + k * 0.75 + ")"; x.fillRect(0, 0, W, H); }
}`;
