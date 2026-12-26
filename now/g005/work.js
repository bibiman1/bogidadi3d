// 上の皿を見て、線を引く者がいる。下の皿は、線の墨だけを見て並べた物。皿の色は国、墨の色は書いた国
"use strict";
(async () => {
  const { C, K, W: PW, H: PH, N, M, hodoku, kaku, sen, sumi, yomu } = KUNI, c = document.getElementById("c"), g = c.getContext("2d"), IRO = [["#b4472f", "#8f321f", "#cf6a4f"], ["#2f6390", "#204a70", "#5488b4"], ["#4b7d48", "#345e33", "#73a26c"]], R = (n) => Math.floor(Math.random() * n);
  let U, img;
  try { const [m, b] = await Promise.all([fetch("kuni.json").then((r) => r.json()), fetch("kuni.bin").then((r) => r.arrayBuffer())]); U = hodoku(m, b); img = new Image(); img.src = "mono.webp"; await img.decode(); } catch (e) { const p = document.getElementById("ng"); p.hidden = false; p.textContent = "ひらけませんでした。もう一度ひらいてください"; return; }
  let W, H, D, B, yama, jimen;
  function haichi() {
    D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; const yoko = W > H * 1.05, w = yoko ? Math.min(W * 0.31, H * 0.9) : Math.min(W * 0.92, H * 0.95 / 1.83), t = w * 0.53, p = w * 0.7, e = w * 0.035;
    if (yoko) { const x = W / 2 - w * 1.5 - e * 1.4, y = H / 2; B = { u: [x, y - t / 2, w, t], p: [W / 2 - w / 2, y - p / 2, w, p], s: [W / 2 + w / 2 + e * 1.4, y - t / 2, w, t] }; } else { const y = (H - t * 2 - p - e * 2) / 2, x = (W - w) / 2; B = { u: [x, y, w, t], p: [x, y + t + e, w, p], s: [x, y + t + p + e * 2, w, t] }; }
    jimen = document.createElement("canvas"); jimen.width = c.width; jimen.height = c.height; const j = jimen.getContext("2d"); j.fillStyle = "#57463a"; j.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 260; i++) { j.fillStyle = `rgba(${R(2) ? "255,225,190" : "20,10,5"},.03)`; const y = Math.random() * c.height; j.fillRect(0, y, c.width, (1 + Math.random() * 5) * D); }
    yama = document.createElement("canvas"); yama.width = c.width; yama.height = c.height;
  }
  addEventListener("resize", haichi); haichi();
  // いまの様子
  let kuni = R(3), yomi = kuni, s = Array(C).fill(0), ue = Array(C).fill(0), shita = Array(C).fill(0), uT = Array(C).fill(9), sT = Array(C).fill(9), nama = Array(C).fill(0), nT = Array(C).fill(0), q = new Float32Array(N * 2), mq = q, hiki = 0, yomeru = 0, kami = 1, sara = 1, te = 0, T = 0, dan = [], di = 0, tsumi = [];
  const atarashii = () => { const o = Array(C).fill(0), n = 3 + R(2); while (o.filter(Boolean).length < n) { const v = 1 + R(K); if (!o.includes(v)) o[R(C)] = v; } return o; };
  const oku = (i, v) => { s[i] = v; ue[i] = v; uT[i] = 0; };
  const kaeru = () => { const on = [...s.keys()].filter((i) => s[i]), i = on[R(on.length)]; let v = s[i]; while (s.includes(v)) v = 1 + R(K); oku(i, v); mq = kaku(U[kuni], s); };
  const suteru = () => { const x = { q: sen(q), k: kuni, a: (Math.random() - 0.5) * 0.5, x: (Math.random() - 0.5) * W * 0.34, y: (Math.random() - 0.5) * H * 0.5 }; const j = yama.getContext("2d"), b = B.p; j.save(); j.scale(D, D); j.globalAlpha = 1; j.translate(b[0] + b[2] / 2 + x.x, b[1] + b[3] / 2 + x.y); j.rotate(x.a); j.scale(0.8, 0.8); kamiE(j, [-b[2] / 2, -b[3] / 2, b[2], b[3]], x.q, M, x.k); j.restore(); };
  // 段取り。どれも [長さ, はじめにすること, 毎こますること]
  function hajime() {
    const n = atarashii(), on = [...n.keys()].filter((i) => n[i]), k2 = (kuni + 1) % 3;
    const kakuD = [[3.4, () => { q = kaku(U[kuni], s); mq = q; hiki = 0.001; }, (u) => { hiki = Math.min(1, u * 1.04); }], [2.8, () => { hiki = 1; yomeru = 1; }]];
    dan = [[0.7, () => { yomi = kuni; yomeru = 0; s = Array(C).fill(0); for (let i = 0; i < C; i++) if (ue[i]) { ue[i] = 0; uT[i] = 0; } kesu(); hiki = 0; kami = 0; }, (u) => { kami = u; sara = 1; }]];
    on.sort(() => Math.random() - 0.5); dan.push([0.8, () => oku(on[0], n[on[0]])], ...kakuD);
    on.slice(1).forEach((i) => dan.push([2.8, () => { oku(i, n[i]); mq = kaku(U[kuni], s); }])); // 物をひとつ足すと、線の一か所だけが曲がる
    dan.push([3, kaeru]);
    dan.push([0.9, () => { suteru(); hiki = 0; yomeru = 0; kesu(); kuni = k2; kami = 0; sara = 0; }, (u) => { kami = u; if (u > 0.4) yomi = kuni; sara = Math.abs(u * 2 - 1); }], ...kakuD);
    dan.push([0.9, () => { yomeru = 0; kesu(); }, (u) => { if (u > 0.5) yomi = (kuni + 1) % 3; sara = Math.abs(u * 2 - 1); }], [3.6, () => { yomeru = 1; sara = 1; }]);
    dan.push([0.9, () => { yomeru = 0; kesu(); }, (u) => { if (u > 0.5) yomi = kuni; sara = Math.abs(u * 2 - 1); }], [2.2, () => { yomeru = 1; sara = 1; }]);
    dan.push([0.5, suteru]); di = 0; T = 0; dan[0][1]();
  }
  const kesu = () => { for (let i = 0; i < C; i++) { if (shita[i]) sT[i] = 0; shita[i] = 0; nama[i] = 0; nT[i] = 0; } };
  function step(dt) {
    for (let i = 0; i < C; i++) { uT[i] += dt; sT[i] += dt; nT[i] += dt; }
    if (te > 0) { te -= dt; } else { T += dt; let d = dan[di]; if (T >= d[0]) { if (d[2]) d[2](1); T = 0; di++; if (di >= dan.length) { kuni = (kuni + 1) % 3; hajime(); } else dan[di][1](); d = dan[di]; } if (d[2]) d[2](T / d[0]); }
    if (mq !== q) { const a = 1 - Math.exp(-dt * 3.2), o = new Float32Array(q); let z = 0; for (let i = 0; i < o.length; i++) { o[i] += (mq[i] - o[i]) * a; z += Math.abs(mq[i] - o[i]); } q = z < 0.05 ? (mq = Float32Array.from(mq)) : o; }
    if (yomeru && hiki >= 1) { const r = yomu(U[yomi], sumi(sen(q))); let jun = 0; for (let i = 0; i < C; i++) { if (r[i] !== nama[i]) { nama[i] = r[i]; nT[i] = 0; } if (nama[i] !== shita[i] && nT[i] > 0.28 + jun * 0.16 && sT[i] > 0.45) { shita[i] = nama[i]; sT[i] = 0; } if (nama[i] !== shita[i]) jun++; } }
  }
  // 絵
  const maru = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  function kamiE(x, b, p, n, k, ugo) { // ugo: 行き先の線。まだ動いている所を、明るくする
    const z = b[2] / PW; x.save(); x.shadowColor = "rgba(20,10,5,.45)"; x.shadowBlur = 10 * D; x.shadowOffsetY = 3 * D; x.fillStyle = "#f1e6d0"; maru(x, ...b, 3); x.fill(); x.restore(); x.strokeStyle = "rgba(120,90,60,.16)"; x.lineWidth = 1; maru(x, b[0] + 5, b[1] + 5, b[2] - 10, b[3] - 10, 2); x.stroke();
    if (n < 1.02) return; const oy = b[1] + (b[3] - PH * z) / 2, X = (i) => b[0] + p[i * 2] * z, Y = (i) => oy + p[i * 2 + 1] * z, m = Math.min(M - 1, Math.floor(n)), f = Math.min(1, n - m); x.beginPath(); x.moveTo(X(0), Y(0)); for (let i = 1; i < m; i++) x.lineTo(X(i), Y(i)); let ex = X(m - 1), ey = Y(m - 1); if (m < M) { ex += (X(m) - ex) * f; ey += (Y(m) - ey) * f; x.lineTo(ex, ey); }
    x.lineCap = x.lineJoin = "round"; x.strokeStyle = IRO[k][1]; x.lineWidth = z * 1.45; x.stroke();
    if (ugo) { x.strokeStyle = IRO[k][2]; for (let i = 0; i < M - 1; i++) { const a = Math.min(1, Math.hypot(ugo[i * 2] - p[i * 2], ugo[i * 2 + 1] - p[i * 2 + 1]) / 1.6 - 0.25); if (a > 0.05) { x.globalAlpha = a; x.beginPath(); x.moveTo(X(i), Y(i)); x.lineTo(X(i + 1), Y(i + 1)); x.stroke(); } } x.globalAlpha = 1; } return [ex, ey, z];
  }
  function saraE(b, k, v, t, op) {
    const [x, y, w, h] = b, z = w / 4.16, my = (h - z * 2) / 2, mx = (w - z * 4) / 2; g.save(); g.globalAlpha = op; g.shadowColor = "rgba(15,8,4,.55)"; g.shadowBlur = 14 * D; g.shadowOffsetY = 4 * D; g.fillStyle = IRO[k][0]; maru(g, x, y, w, h, z * 0.3); g.fill(); g.restore(); g.save(); g.globalAlpha = op; g.lineWidth = 2; g.strokeStyle = IRO[k][2]; maru(g, x + 1.5, y + 1.5, w - 3, h - 3, z * 0.28); g.stroke();
    for (let i = 0; i < C; i++) { const cx = x + mx + (i % 4 + 0.5) * z, cy = y + my + (Math.floor(i / 4) + 0.5) * z; g.fillStyle = IRO[k][1]; g.beginPath(); g.arc(cx, cy, z * 0.45, 0, 7); g.fill(); g.fillStyle = "rgba(255,240,215,.16)"; g.beginPath(); g.arc(cx, cy + z * 0.03, z * 0.42, 0, 7); g.fill(); }
    g.restore(); for (let i = 0; i < C; i++) if (v[i]) { const cx = x + mx + (i % 4 + 0.5) * z, cy = y + my + (Math.floor(i / 4) + 0.5) * z, u = Math.min(1, t[i] / 0.38), e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, r = z * 0.98 * e, n = v[i] - 1; if (r <= 0) continue; g.save(); g.globalAlpha = op; g.fillStyle = "rgba(10,5,2,.28)"; g.beginPath(); g.ellipse(cx, cy + z * 0.34, r * 0.36, r * 0.09, 0, 0, 7); g.fill(); g.drawImage(img, n % 4 * 200, Math.floor(n / 4) * 200, 200, 200, cx - r / 2, cy - r / 2 - (1 - u) * z * 0.25, r, r); g.restore(); }
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(jimen, 0, 0); g.drawImage(yama, 0, 0); g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = "rgba(50,36,27,.3)"; g.fillRect(0, 0, W, H);
    const e = 1 - (1 - kami) ** 3, b = B.p; g.save(); g.translate((1 - e) * W, 0); g.rotate((1 - e) * 0.1); const t = kamiE(g, b, sen(q), hiki * M, kuni, mq !== q && hiki >= 1 ? sen(mq) : null); if (t && hiki > 0 && hiki < 1) { g.fillStyle = IRO[kuni][2]; g.beginPath(); g.arc(t[0], t[1], t[2] * 1.15, 0, 7); g.fill(); } g.restore();
    saraE(B.u, kuni, ue, uT, 1); saraE(B.s, yomi, shita, sT, sara);
  }
  // 指。線は曲がり、上の皿の物はかわる
  let tsu = -1, mae;
  const isogu = () => { te = 7; if (hiki < 1) { q = mq = kaku(U[kuni], s); hiki = 1; } kami = 1; sara = 1; if (!yomeru) { yomeru = 1; } while (di < dan.length - 1 && !(dan[di][0] > 2 && !dan[di][2])) di++; T = Math.min(T, dan[di][0] - 1); };
  c.addEventListener("pointerdown", (ev) => { const x = ev.clientX, y = ev.clientY, inn = (b) => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]; if (inn(B.u)) { const b = B.u, z = b[2] / 4.16, i = Math.min(3, Math.max(0, Math.floor((x - b[0] - (b[2] - 4 * z) / 2) / z))) + 4 * (y > b[1] + b[3] / 2 ? 1 : 0); isogu(); let v = s[i]; do v = (v + 1) % (K + 1); while (v && s.includes(v)); if (!v || s[i] || s.filter(Boolean).length < 4) { oku(i, v); mq = kaku(U[kuni], s); } } else if (inn(B.p) && s.some(Boolean)) { isogu(); mq = q; const b = B.p, z = b[2] / PW, oy = b[1] + (b[3] - PH * z) / 2, px = (x - b[0]) / z, py = (y - oy) / z, p = sen(q); let d = 1e9; for (let m = 0; m < M; m++) { const e = (p[m * 2] - px) ** 2 + (p[m * 2 + 1] - py) ** 2; if (e < d) { d = e; tsu = m; } } mae = [px, py]; c.setPointerCapture(ev.pointerId); } });
  c.addEventListener("pointermove", (ev) => { if (tsu < 0) return; const b = B.p, z = b[2] / PW, oy = b[1] + (b[3] - PH * z) / 2, x = (ev.clientX - b[0]) / z, y = (ev.clientY - oy) / z, u = tsu * (N - 3) / (M - 1) + 1, o = Float32Array.from(q); for (let i = 0; i < N; i++) { const w = Math.exp(-((i - u) ** 2) / 3.4); o[i * 2] = Math.max(1, Math.min(PW - 1, o[i * 2] + (x - mae[0]) * w)); o[i * 2 + 1] = Math.max(1, Math.min(PH - 1, o[i * 2 + 1] + (y - mae[1]) * w)); } q = mq = o; mae = [x, y]; te = 7; });
  for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { tsu = -1; });
  hajime(); window._t = { step, draw, get: () => ({ s: [...s], shita: [...shita], kuni, yomi, di }) };
  let l = performance.now(); (function loop(n) { if (window._stop) return; const dt = Math.min(0.05, (n - l) / 1000); l = n; if (dt > 0) step(dt); draw(); requestAnimationFrame(loop); })(l);
})();
