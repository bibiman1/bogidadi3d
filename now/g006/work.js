// 小さい部屋の答えは書いていない。ひらくたびに、ぜんぶの部屋を調べて見つける。5×6 だけは、調べるのに一分をこえるので、答えを置いてある
"use strict";
(async () => {
  const { DX, DY, aruku, shiraberu } = HEYA, c = document.getElementById("c"), g = c.getContext("2d"), SY = Math.sin(54 * Math.PI / 180), KO = 166, C0 = 128, F = '"Hiragino Sans","Noto Sans JP",sans-serif';
  let img, big; try { img = new Image(); img.src = "e.webp"; [big] = await Promise.all([fetch("heya56.json").then((r) => { if (!r.ok) throw 0; return r.json(); }), img.decode()]); } catch (e) { const p = document.getElementById("ng"); p.hidden = false; p.textContent = "ひらけませんでした。もう一度ひらいてください"; return; }
  const RS = [[2, 3, 2.4], [3, 4, 3.8], [4, 5, 5.2], [5, 6, 6]].map(([w, h, v]) => { const o = w === 5 ? big : shiraberu(w, h), n = []; let s = 0; for (let i = o.kazu.length - 1; i >= 0; i--) { s += o.kazu[i]; n[i] = s; } return { ...o, v, n, L: o.kazu.length - 1, ato: [] }; }); // n[i]: i 歩めに、まだ中にいる部屋の数
  let W, H, D, B, yuka, ato;
  let ri = 0, r, heya, kawari = new Set(), michi, si, u, fase, ft, ang, muki, kazu, kt, jido = 0, sawari = false, now = 0;
  function haichi() {
    D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; const yoko = W > H * 1.05;
    B = yoko ? { z: Math.min(W * 0.52 / 6.9, H * 0.94 / (6 * SY + 1.1)), cx: W * 0.3, cy: H * 0.5, tx: W * 0.6, tw: W * 0.36, ty: H * 0.24, yx: W * 0.6, yw: W * 0.36, yy: H * 0.84, yh: H * 0.36 } : { z: Math.min(W * 0.95 / 6.6, H * 0.62 / (6 * SY + 0.5)), cx: W / 2, cy: H * 0.485, tx: W * 0.05, tw: W * 0.9, ty: H * 0.075, yx: W * 0.05, yw: W * 0.9, yy: H * 0.965, yh: H * 0.15 };
    if (r) yukaE();
  }
  const X = (x) => B.cx + (x - r.w / 2) * B.z * r.k, Y = (y) => B.cy + (y - r.h / 2) * B.z * r.k * SY;
  function yukaE() { // 床と、足あとの紙
    yuka = document.createElement("canvas"); yuka.width = c.width; yuka.height = c.height; ato = document.createElement("canvas"); ato.width = c.width; ato.height = c.height; const j = yuka.getContext("2d"), z = B.z * r.k, m = r.michi, f = m[m.length - 1]; j.scale(D, D);
    const bg = j.createRadialGradient(B.cx, B.cy, 10, B.cx, B.cy, Math.max(W, H) * 0.7); bg.addColorStop(0, "#3c625a"); bg.addColorStop(1, "#223c38"); j.fillStyle = bg; j.fillRect(0, 0, W, H);
    const x0 = X(0), y0 = Y(0), w = r.w * z, h = r.h * z * SY, a = z * 0.13; j.save(); j.shadowColor = "rgba(8,20,18,.6)"; j.shadowBlur = 16 * D; j.shadowOffsetY = 6 * D; j.fillStyle = "#8a6a45"; j.beginPath(); j.roundRect(x0 - a, y0 - a, w + a * 2, h + a * 2.3, a); j.fill(); j.restore(); j.fillStyle = "#b08c5e"; j.beginPath(); j.roundRect(x0 - a, y0 - a, w + a * 2, h + a * 1.7, a); j.fill();
    let s = 7; const rd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { j.fillStyle = (x + y) % 2 ? "#e2cda2" : "#dac293"; j.fillRect(X(x), Y(y), z + 0.5, z * SY + 0.5); for (let i = 0; i < 26; i++) { j.fillStyle = rd() < 0.5 ? "rgba(255,248,225,.16)" : "rgba(120,80,40,.09)"; j.beginPath(); j.ellipse(X(x) + rd() * z, Y(y) + rd() * z * SY, z * 0.05 * rd(), z * 0.03 * rd(), 0, 0, 7); j.fill(); } }
    j.fillStyle = "#e6d3aa"; const mado = (x, y, d) => { if (d % 2) j.fillRect(X(x) + z * 0.14, d === 1 ? Y(y + 1) - 0.5 : Y(y) - a - 1, z * 0.72, a * (d === 1 ? 1.4 : 1) + 1.5); else j.fillRect(d ? X(x) - a - 1 : X(x + 1) - 0.5, Y(y) + z * SY * 0.14, a + 1.5, z * SY * 0.72); }; mado(0, 0, 2); mado(f.x, f.y, f.o); // 入口と出口
  }
  function hajimeru(h, k = new Set()) { heya = h; kawari = k; michi = aruku(r.w, r.h, h); si = -1; u = 0; fase = "iru"; ft = 0; ang = Array.from(h, (v) => v === "1" ? 18 : 6); muki = ang.slice(); kazu = r.n[0]; kt = 9; yukaE(); }
  function heyaE(i) { ri = i; r = RS[i]; r.k = [1.6, 1.35, 1.13, 1][i]; r.michi = aruku(r.w, r.h, r.heya); hajimeru(r.heya); }
  const ima = () => Math.max(0, Math.min(michi.length, si + 1)); // ふんだ床の数
  const nokoru = () => fase === "deta" ? r.n[michi.length + 1] || 0 : r.n[ima()] || 0;
  function tsugi() { // 外へ出たあと
    if (sawari) { sawari = false; hajimeru(r.heya); return; }
    if (ri < 3) return heyaE(ri + 1);
    if (jido < 3) { jido++; for (let t = 0; t < 400; t++) { const i = Math.floor(Math.random() * heya.length), h = r.heya.slice(0, i) + (+r.heya[i] + 1 + (Math.random() < 0.5)) % 3 + r.heya.slice(i + 1), l = aruku(r.w, r.h, h).length; if (l > 14 && l < 100) return hajimeru(h, new Set([i])); } }
    jido = 0; heyaE(0);
  }
  const basho = (m, t) => { // 床の中の道。板があれば、角をまわる
    const x = m.x + 0.5, y = m.y + 0.5, ax = x - DX[m.i] / 2, ay = y - DY[m.i] / 2, bx = x + DX[m.o] / 2, by = y + DY[m.o] / 2; if (!m.ita) return [ax + (bx - ax) * t, ay + (by - ay) * t, m.i, 0];
    const ox = x - DX[m.i] / 2 + DX[m.o] / 2, oy = y - DY[m.i] / 2 + DY[m.o] / 2, a = t * Math.PI / 2; return [ox - DX[m.o] / 2 * Math.cos(a) + DX[m.i] / 2 * Math.sin(a), oy - DY[m.o] / 2 * Math.cos(a) + DY[m.i] / 2 * Math.sin(a), m.i, t]; };
  function step(dt) {
    now += dt; ft += dt; kt += dt; const v = kawari.size || sawari ? 8 : r.v;
    if (fase === "iru") { if (ft > 0.7 + 1 / Math.min(v, 4)) { fase = "aruku"; si = 0; u = 0; } }
    else if (fase === "aruku") { let a = dt * v; while (a > 0 && fase === "aruku") { const m = michi[si], b = Math.min(a, 1 - u), p = u; u += b; a -= b; if (m.ita && p < 0.6 && u >= 0.6) { const yo = m.i % 2 === 0, to = 24 - muki[m.c]; muki[m.c] = to; ita(m.c, yo, to); } if (u >= 1) { ashi(m); u = 0; si++; if (si >= michi.length) { fase = "deta"; ft = 0; kt = 9; if (kawari.size) r.ato.push(michi.length); } } } }
    else if (ft > (sawari ? 4 : kawari.size ? 2.2 : ri === 3 ? 6 : 2.6)) tsugi();
    for (const k in mawari) { const q = mawari[k]; q.t = Math.min(1, q.t + dt * 5.5); ang[k] = q.a + (q.b - q.a) * (1 - (1 - q.t) ** 2); if (q.t >= 1) { ang[k] = (q.b + 48) % 24; delete mawari[k]; } }
    const n = nokoru(); if (kt > 0.75 && n !== kazu) { kazu = n; kt = 0; }
  }
  let mawari = {};
  const ita = (k, yo, to) => { const a = to === 6 ? 18 : 6; mawari[k] = yo ? { a, b: a === 6 ? 24 * 0 - 6 : 30, t: 0 } : { a, b: a === 6 ? 18 : 6, t: 0 }; }; // 入って来たほうへ、板をまわす(出ていく道をふさがない)
  function ashi(m) { const j = ato.getContext("2d"), z = B.z * r.k; j.setTransform(D, 0, 0, D, 0, 0); j.strokeStyle = "rgba(96,52,24,.13)"; j.lineWidth = z * 0.2; j.beginPath(); for (let i = 0; i <= 8; i++) { const p = basho(m, i / 8); i ? j.lineTo(X(p[0]), Y(p[1])) : j.moveTo(X(p[0]), Y(p[1])); } j.stroke(); }
  function koma(n, l, x, y, s) { const w = KO * s; g.drawImage(img, n * KO, l * KO, KO, KO, x - w / 2, y - w * 0.62, w, w); }
  function draw() {
    const z = B.z * r.k, s = z / C0; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(yuka, 0, 0); g.drawImage(ato, 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
    // きーの居場所
    let p, dir, ha = 0; if (fase === "iru") { const t = Math.max(0, (ft - 0.7)) * Math.min(kawari.size || sawari ? 8 : r.v, 4), e = Math.min(1, t); p = [-0.55 + 0.55 * e, 0.5]; dir = 1 - Math.min(1, t * 4); } else if (fase === "aruku") { const q = basho(michi[si], u); p = q; dir = michi[si].i; if (q[3]) { let e = michi[si].o - michi[si].i; if (e > 2) e -= 4; if (e < -2) e += 4; dir += e * q[3]; } } else { const m = michi[michi.length - 1], t = Math.min(1, ft * 4); p = [m.x + 0.5 + DX[m.o] * (0.5 + 0.55 * t), m.y + 0.5 + DY[m.o] * (0.5 + 0.55 * t)]; dir = m.o + (1 - m.o) * Math.max(0, Math.min(1, (ft - 0.35) * 3)); ha = ft > 0.7 && ft < 1.6 ? Math.abs(Math.sin((ft - 0.7) * Math.PI / 0.45)) : 0; }
    const L = []; for (let i = 0; i < heya.length; i++) { const x = i % r.w + 0.5, y = Math.floor(i / r.w) + 0.5, k = kawari.has(i); if (heya[i] !== "0") L.push([y, () => { const a = ((Math.round(ang[i]) % 24) + 24) % 24; koma(a % 12, (a > 11 ? 1 : 0) + (k ? 2 : 0), X(x), Y(y), s); }]); else if (k) { g.strokeStyle = "#386b99"; g.lineWidth = z * 0.05; g.beginPath(); g.ellipse(X(x), Y(y), z * 0.12, z * 0.12 * SY, 0, 0, 7); g.stroke(); } }
    L.push([p[1] - 0.001, () => { const f = ((Math.round(-dir * 3) % 12) + 12) % 12, b = fase === "aruku" ? Math.sin(u * Math.PI) * 0.03 : 0; koma(f, 4, X(p[0]), Y(p[1]) - z * (b + ha * 0.3), s * 1.2); }]); L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    moji(); yama();
  }
  function moji() { g.textAlign = "left"; g.textBaseline = "alphabetic"; const f = Math.min(19, B.tw / 15); g.fillStyle = "#d5dccb"; g.font = `${f}px ${F}`; g.fillText("まだ出られない部屋", B.tx, B.ty); const t = kazu.toLocaleString("en-US"); g.font = `600 100px ${F}`; const w = g.measureText(r.n[0].toLocaleString("en-US")).width / 100, q = Math.min(B.tw / w, 44); g.font = `600 ${q}px ${F}`; g.fillStyle = "#fff4da"; g.fillText(t, B.tx - 1, B.ty + q * 1.12); }
  function yama() { // 部屋を、出るまでの歩数で積んだ山(高さは桁)。出てしまった部屋は、うすい
    const n = r.L, cw = B.yw / (n + 2), y = B.yy, k = B.yh / Math.log10(r.n[0]), at = fase === "deta" ? michi.length + 1 : ima(); g.fillStyle = "rgba(255,244,218,.35)"; g.fillRect(B.yx, y + 1, B.yw, 1);
    for (let i = 1; i <= n; i++) { const v = r.kazu[i]; if (!v) continue; const h = v === 1 ? 0 : Math.max(2, Math.log10(v) * k); g.fillStyle = i < at ? "#4c6e65" : "#d8bd88"; if (h) { const a = Math.round((B.yx + i * cw) * D) / D, b = Math.round((B.yx + (i + 1) * cw) * D) / D; g.fillRect(a, y - h, b - a - (cw > 4 ? 1 : 0), h); } else { g.beginPath(); g.arc(B.yx + (i + 0.5) * cw, y - 3, i === n ? 0 : Math.min(2, cw), 0, 7); g.fill(); } }
    g.fillStyle = "#e4573d"; g.beginPath(); g.arc(B.yx + (n + 0.5) * cw, y - 5, 5, 0, 7); g.fill(); // ひとつだけの部屋
    for (const a of r.ato) { g.fillStyle = "#6fa8d6"; g.beginPath(); g.arc(B.yx + (a + 0.5) * cw, y + 7, 2.6, 0, 7); g.fill(); }
    const x = B.yx + (Math.min(n, fase === "deta" ? michi.length : ima() ? ima() - 1 + u : 0) + 0.5) * cw; koma(9, 4, x, y - (Math.abs(x - (B.yx + (n + 0.5) * cw)) < 9 ? 12 : 3), 0.24);
  }
  c.addEventListener("pointerdown", (e) => { const z = B.z * r.k, x = Math.floor((e.clientX - X(0)) / z), y = Math.floor((e.clientY - Y(0)) / z / SY); if (x < 0 || y < 0 || x >= r.w || y >= r.h) return; const i = y * r.w + x, h = heya.slice(0, i) + (+heya[i] + 1) % 3 + heya.slice(i + 1), k = new Set(); for (let j = 0; j < h.length; j++) if (h[j] !== r.heya[j]) k.add(j); mawari = {}; sawari = true; hajimeru(h, k); });
  addEventListener("resize", () => { haichi(); }); haichi(); heyaE(Math.max(0, Math.min(3, +(new URLSearchParams(location.search).get("h") || 0))));
  window._t = { step, draw, get: () => ({ ri, si, fase, heya, kazu, n: michi.length, muki }), RS };
  let l = performance.now(); (function loop(n) { if (window._stop) return; const dt = Math.min(0.05, (n - l) / 1000); l = n; if (dt > 0) step(dt); draw(); requestAnimationFrame(loop); })(l);
})();
