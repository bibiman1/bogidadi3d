// 絵を動かすと、まわりの数がうそになる(赤)。その場でさがし直して、ぜんぶ本当になるまで書きかえる。答えは、どこにも持っていない
"use strict";
(() => {
  const cv = document.getElementById("c"), g = cv.getContext("2d", { alpha: false }), { CW, CH } = KAMI, AO = [22, 116, 150];
  let vw, vh, dpr, K, W, H, N, mv, mk, tl, S, usoN, o, img, sm, sg, big, bg, base, pen, iro, tint, dirty = true, t = 0, solved = false, hits = 0;
  const seed = Math.random() * 1e9 | 0, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
  // ---- 紙。ますの数は、画面の形から決める
  function kami() {
    dpr = Math.min(3, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr;
    const C = clamp(Math.round(Math.sqrt(1280 * vw / vh * CH / CW)), 10, 60), R = Math.round(C * CW * vh / vw / CH); K = new Kami(C, R, seed); W = K.W; H = K.H; N = K.N; for (let i = 0; i < N; i++) { K.v[i] = 500; }
    mv = K.v.slice(); mk = K.k.slice(); tl = new Float32Array(N).fill(-9); S = new Int16Array(N); tint = new Float32Array(N); pen = new Uint8Array(W * H); iro = new Uint8Array(W * H); base = K.art.slice(); o = new Uint8Array(W * H);
    sm = document.createElement("canvas"); sm.width = W; sm.height = H; sg = sm.getContext("2d"); img = sg.createImageData(W, H); big = document.createElement("canvas"); big.width = W * 4; big.height = H * 4; bg = big.getContext("2d"); bg.imageSmoothingEnabled = false;
    ki.x = W * .5; ki.y = H * .5; ki.a = Math.min(W * .33, H * .3); yoru.v = 1; solved = false; bamen = null; nochi = 0; mg.length = 0; Object.assign(cam, { x: W / 2, y: H / 2, z: 1 }); mae.f = 1; e(); K.kazoe(); utsu(); }
  // ---- 下地の絵。きー、夜、マンゴー、指で描いた点
  const ki = { x: 0, y: 0, a: 0, sq: 0, me: 1 }, yoru = { v: 1 }, mg = [], cam = { x: 0, y: 0, z: 1 }, mae = { x: 0, y: 0, z: 1, f: 1 };
  // よる・ひくは、動かさずに、とまった絵どうしをとかして変える(細かい字を動かすと、点が速く明滅するため)
  const miru = (x, y, z) => { if (Math.abs(cam.z - z) < 1e-6 && cam.x === x && cam.y === y) return; Object.assign(mae, cam, { f: 0 }); Object.assign(cam, { x, y, z }); };
  function e() { const A = K.art, old = base; old.set(A); iro.fill(0); const hz = H * (1 - yoru.v);
    for (let y = 0; y < H; y++) { const f = y >= hz ? 1 : 0; A.fill(f, y * W, (y + 1) * W); }
    const el = (cx, cy, rx, ry, p, f, c = 0, y1 = 1e9) => { for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(H - 1, cy + ry, y1); y++) { const q = 1 - Math.abs((y - cy) / ry) ** p; if (q < 0) continue; const w = rx * q ** (1 / p); for (let x = Math.max(0, Math.ceil(cx - w)); x <= Math.min(W - 1, cx + w); x++) { A[y * W + x] = f; iro[y * W + x] = c; } } };
    for (const m of mg) { el(m.x, m.y, m.r * 1.22 + 3, m.r + 3, 2.1, 0); el(m.x, m.y, m.r * 1.22, m.r, 2.1, 1, 1); el(m.x + m.r * .1, m.y - m.r * 1.2, 2.5, m.r * .3, 2, 1, 2); }
    const a = ki.a * (1 + ki.sq * .5), b = ki.a * .62 * (1 - ki.sq), x = ki.x, y = ki.y + ki.a * .62 - b; el(x, y, a + 5, b + 5, 2.35, 1); el(x, y, a, b, 2.35, 0, 4);
    const er = ki.a * .085; for (const s of [-1, 1]) el(x + s * a * .4, y - b * .1, er, Math.max(1.6, er * ki.me), 2, 1);
    const nx = a * .17, ny = ki.a * .1, d = ki.a * .07, cy = y + b * .2; el(x, cy + d, nx, ny, 2, 1, 3); for (let yy = Math.ceil(cy); yy <= cy + d; yy++) for (let xx = Math.ceil(x - nx); xx <= x + nx; xx++) { A[yy * W + xx] = 1; iro[yy * W + xx] = 3; } el(x, cy, nx, ny, 2, 1, 1);
    for (let i = 0; i < A.length; i++) if (pen[i]) { A[i] = pen[i] - 1; iro[i] = 0; }
    const L = new Set(); for (let i = 0; i < A.length; i++) if (A[i] !== old[i]) L.add((i / W / CH | 0) * K.C + (i % W >> 4)); if (L.size) { K.kazoe([...L]); solved = false; } dirty = true; }
  // ---- 画面の点を、画面の点から数える
  function utsu() { K.ten(mv, mk).forEach((v, i) => o[i] = v); const I = new Int16Array(N); for (let i = 0; i < N; i++) I[i] = K.ink(i, mv[i], mk[i]); usoN = 0; for (let i = 0; i < N; i++) { let s = 0; for (const j of K.nb[i]) s += I[j]; S[i] = s; if (s !== mv[i]) usoN++; } }
  // ---- 筋書き(絵のほうだけ。数のことは何も書いていない)
  let bamen = null, nochi = 0, ban = 0; const kz = { i: -1, n: 0, a: 0, p: 0 }, wave = { r: -1, x: 0, y: 0 };
  const zoomAt = () => clamp(Math.min(W / 72, H / 60), 1.6, 9);
  function pick() { let b = 2 + 5 * K.C, bs = -1; for (let q = 0; q < 60; q++) { const x = 2 + (Math.random() * (K.C - 4) | 0), y = 4 + (Math.random() * (K.R - 8) | 0), i = x + y * K.C; let n = 0, h = 0; for (const j of K.nb[i]) { const u = K.ab[j] / 144; n += u; h += u > .15 && u < .85 ? 1 : 0; } const u0 = K.ab[i] / 144; if (u0 > .08 && u0 < .92 || mv[i] < 100) continue; const s = (n > 1.5 && n < 7.5 ? 3 : 0) + h * .3 + Math.random(); if (s > bs) { bs = s; b = i; } } return b; }
  const B = {
    kazoeru: () => { const i = pick(), cx = (i % K.C + .5) * CW, cy = ((i / K.C | 0) + .5) * CH, F = mv[i], Z = zoomAt(), q = Math.sqrt(Z), w = (1 - 1 / q) / (1 - 1 / Z); let s = 0, d = 0; kz.i = i; kz.n = 0; kz.a = 0; kz.p = 0; return (dt) => { s += dt; if (d === 0) { d = 1; miru(W / 2 + (cx - W / 2) * w, H / 2 + (cy - H / 2) * w, q); } if (d === 1 && s > 1.1) { d = 2; miru(cx, cy, Z); } kz.a = ease((s - 1.9) / .5); kz.p = clamp((s - 2.5) / 4.5, 0, 1); if (F !== mv[i]) kz.a = 0; return s > 8.8; }; },
    hiku: () => { const x0 = cam.x, y0 = cam.y, Z = cam.z, q = Math.sqrt(Z), w = Z > 1.01 ? (1 - 1 / q) / (1 - 1 / Z) : 0; let s = 0, d = 0; wave.x = x0; wave.y = y0; wave.r = 0; return (dt) => { s += dt; kz.a = Math.max(0, kz.a - dt * 2); if (d === 0 && s > .5) { d = 1; if (Z > 1.01) miru(W / 2 + (x0 - W / 2) * w, H / 2 + (y0 - H / 2) * w, q); } if (d === 1 && s > 1.6) { d = 2; miru(W / 2, H / 2, 1); } wave.r = s < 2.2 ? -1 : (s - 2.2) * Math.hypot(W, H) * .3; if (s > 6) { wave.r = -1; dirty = true; return true; } }; },
    haneru: () => { const x0 = ki.x, y0 = ki.y, far = Math.random(), m = ki.a * 1.12 / W, x1 = W * (m + far * (1 - 2 * m)), y1 = clamp(H * (.25 + Math.random() * .5), ki.a * .8, H - ki.a * .8); let s = 0; return (dt) => { s += dt; const q = ease((s - .5) / 1.8); ki.x = x0 + (x1 - x0) * q; ki.y = y0 + (y1 - y0) * q - Math.sin(Math.PI * q) * H * .05; ki.sq = s < .5 ? .22 * Math.sin(Math.PI * s) : s < 2.3 ? .22 * (1 - q) - .1 * Math.sin(Math.PI * q) : .2 * Math.exp(-(s - 2.3) * 4) * Math.sin((s - 2.3) * 9); if (s > 3.6) { ki.sq = 0; e(); return true; } e(); }; },
    mabataki: () => { let s = 0; return (dt) => { s += dt; ki.me = s < 1.2 ? 1 - ease(s / .4) : ease((s - 1.2) / .4); e(); return s > 1.7; }; },
    ochiru: () => { if (mg.length > 5) mg.shift(); const r = Math.min(W, H) * (.06 + Math.random() * .05), m = { r, x: r * 1.4 + Math.random() * (W - r * 2.8), y: -r * 2 }, y1 = H - r - 4 - Math.random() * H * .14; mg.push(m); let s = 0; return (dt) => { s += dt; m.y = -r * 2 + (y1 + r * 2) * Math.min(1, s / 1.5) ** 2; if (s > 1.5) m.y = y1 - Math.abs(Math.sin((s - 1.5) * 5)) * r * .8 * Math.exp(-(s - 1.5) * 3); if (s > 2.8) { m.y = y1; e(); return true; } e(); }; },
    yoake: () => { const a = yoru.v, b = a > .5 ? 0 : 1; let s = 0; return (dt) => { s += dt; yoru.v = a + (b - a) * ease(s / 6); e(); return s > 6; }; },
    matsu: () => { let s = 0; return (dt) => (s += dt) > 1.4; }
  };
  const JUN = ["matsu", "kazoeru", "hiku", "haneru", "matsu", "ochiru", "mabataki", "matsu", "yoake", "matsu", "kazoeru", "hiku", "ochiru", "haneru", "mabataki", "yoake"];
  // ---- 進める
  function step(dt) { t += dt; dt = Math.min(dt, .05); mae.f = Math.min(1, mae.f + dt / .7);
    if (touch) { if (kz.a > 0) kz.a = Math.max(0, kz.a - dt * 4); wave.r = -1; }
    else if (bamen) { if (bamen(dt)) { bamen = null; nochi = .5; } }
    else if (!usoN && solved && (nochi -= dt) < 0) { bamen = B[JUN[ban++ % JUN.length]](); if (ban % JUN.length === 0) keshi = true; }
    if (keshi && !touch && !bamen) { let n = 0; for (let y = 0; y < H; y++) if (y >= kesY && y < kesY + 200 * dt) for (let x = 0; x < W; x++) if (pen[y * W + x]) { pen[y * W + x] = 0; n++; } kesY += 200 * dt; if (n) e(); if (kesY > H) { keshi = false; kesY = 0; } }
    if (!solved) { hits = K.toku(9); solved = hits === 0; }
    let ch = dirty; for (let i = 0; i < N; i++) if ((mv[i] !== K.v[i] || mk[i] !== K.k[i]) && t - tl[i] > 1.05) { mv[i] = K.v[i]; mk[i] = K.k[i]; tl[i] = t + (i * 7919 % 100) / 400; ch = true; }
    if (ch) { utsu(); dirty = true; }
    for (let i = 0; i < N; i++) { const u = mv[i] !== S[i] ? 1 : 0, a = tint[i]; if (a !== u) { tint[i] = u > a ? Math.min(1, a + dt * 3) : Math.max(0, a - dt * 2); dirty = true; } }
    if (wave.r >= 0) dirty = true; }
  const IRO = [[29, 26, 43], [232, 128, 44], [74, 120, 58], [186, 84, 30]];
  function draw() {
    if (dirty) { dirty = false; const D = img.data; for (let r = 0, p = 0; r < H; r++) { const rr = r / CH | 0; for (let x = 0; x < W; x++, p++) { const i = rr * K.C + (x >> 4), u = tint[i], f = o[p]; let R, G, Bb; if (f) { const c = K.art[p] ? IRO[iro[p]] : IRO[0]; R = c[0] + (206 - c[0]) * u; G = c[1] + (78 - c[1]) * u; Bb = c[2] + (66 - c[2]) * u; } else { const m = K.art[p] ? .86 : 1; if (!K.art[p] && iro[p] !== 4) { R = 206 + 24 * u; G = 222 - 40 * u; Bb = 222 - 60 * u; } else { R = 250 * m; G = (241 - 53 * u) * m; Bb = (218 - 52 * u) * m; } }
        if (wave.r >= 0) { const d = wave.r - Math.hypot((i % K.C + .5) * CW - wave.x, (rr + .5) * CH - wave.y), a = d > 0 && d < 70 && mv[i] === S[i] ? (1 - d / 70) * .8 : 0; if (a && f) { R += (AO[0] - R) * a; G += (AO[1] - G) * a; Bb += (AO[2] - Bb) * a; } }
        const q = p * 4; D[q] = R; D[q + 1] = G; D[q + 2] = Bb; D[q + 3] = 255; } } sg.putImageData(img, 0, 0); bg.drawImage(sm, 0, 0, W * 4, H * 4); }
    const kami1 = (c) => { const s = Math.max(cv.width / W, cv.height / H) * c.z, vx = cv.width / s / 2, vy = cv.height / s / 2, cx = clamp(c.x, vx, W - vx), cy = clamp(c.y, vy, H - vy), X = (x) => (x - cx + vx) * s, Y = (y) => (y - cy + vy) * s; g.imageSmoothingEnabled = s < 8; g.imageSmoothingQuality = "high"; g.drawImage(s < 8 ? big : sm, X(0), Y(0), W * s, H * s); return [s, X, Y]; };
    g.globalAlpha = 1; if (mae.f < 1) { kami1(mae); g.globalAlpha = ease(mae.f); } const [s, X, Y] = kami1(cam); g.globalAlpha = 1;
    if (kz.a > 0 && kz.i >= 0) { const i = kz.i, c = i % K.C, r = i / K.C | 0, x0 = (c - 1) * CW, y0 = (r - 1) * CH, ww = 3 * CW, hh = 3 * CH; g.globalAlpha = kz.a * .3; g.fillStyle = "#1d1a2b"; g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.rect(X(x0), Y(y0), ww * s, hh * s); g.fill("evenodd"); g.globalAlpha = kz.a;
      const m = Math.floor(Math.floor(kz.p * 13.5) / 13.5 * ww * hh + 1e-6) * (kz.p < 1) + (kz.p >= 1) * ww * hh; let n = 0; g.fillStyle = `rgb(${AO})`; for (let q = 0; q < m; q++) { const x = x0 + q % ww, y = y0 + (q / ww | 0); if (o[y * W + x]) { n++; g.fillRect(X(x) + s * .08, Y(y) + s * .08, s * .84, s * .84); } } kz.n = n;
      g.lineWidth = Math.max(3, 3 * dpr); g.strokeStyle = `rgb(${AO})`; g.strokeRect(X(x0), Y(y0), ww * s, hh * s); const fs = 38 * dpr, up = Y(y0) > fs * 1.8, ty = up ? Y(y0) - fs * .85 : Y(y0 + hh) + fs * .85; if (m) { g.font = `600 ${fs}px "Hiragino Sans","Noto Sans JP",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const w = Math.max(g.measureText("000").width, 1) + fs * .6; g.fillRect(X(x0 + ww / 2) - w / 2, ty - fs * .65, w, fs * 1.3); g.fillStyle = "#fff"; g.fillText(n, X(x0 + ww / 2), ty + fs * .05); }
      { const ok = kz.p >= 1 && n === mv[i]; g.strokeStyle = "#e8802c"; g.lineWidth = (ok ? 7 : 3) * dpr; g.strokeRect(X(x0 + CW), Y(y0 + CH), CW * s, CH * s); } g.globalAlpha = 1; } }
  // ---- 指でなぞると、点がふえる(黒い所から始めると、へる)
  let touch = false, pv = 1, lx, ly, keshi = false, kesY = 0; const at = (E) => { const s = Math.max(vw / W, vh / H) * cam.z, vx = vw / s / 2, vy = vh / s / 2; return [E.clientX / s + clamp(cam.x, vx, W - vx) - vx, E.clientY / s + clamp(cam.y, vy, H - vy) - vy]; };
  const nuru = (x, y) => { const r = clamp(W / 40, 6, 12), n = Math.ceil(Math.hypot(x - lx, y - ly) / 3) || 1; for (let q = 1; q <= n; q++) { const cx = lx + (x - lx) * q / n, cy = ly + (y - ly) * q / n; for (let b = Math.max(0, Math.ceil(cy - r)); b <= Math.min(H - 1, cy + r); b++) for (let a = Math.max(0, Math.ceil(cx - r)); a <= Math.min(W - 1, cx + r); a++) if ((a - cx) ** 2 + (b - cy) ** 2 < r * r) pen[b * W + a] = pv; } lx = x; ly = y; e(); };
  cv.addEventListener("pointerdown", (E) => { touch = true; try { cv.setPointerCapture(E.pointerId); } catch (_) { } const [x, y] = at(E); lx = x; ly = y; pv = K.art[clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)] ? 1 : 2; nuru(x, y); }); cv.addEventListener("pointermove", (E) => touch && nuru(...at(E))); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { if (!touch) return; touch = false; if (cam.z > 1.01) { bamen = B.hiku(); } nochi = 2; });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(kami, 250); }); kami();
  window._t = { step, draw, get uso() { return usoN; }, get K() { return K; }, tashikame: () => K.tashikame(o, mv), kz, get t() { return t; }, get ban() { return ban; } };
  let p = performance.now(); (function f(n) { if (window._stop) return; step(Math.min(.05, (n - p) / 1000 || 0)); p = n; draw(); requestAnimationFrame(f); })(p);
})();
