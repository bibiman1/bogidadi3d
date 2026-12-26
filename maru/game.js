// ぼぎだぢ まるのみ版。小さなきーが、星をまるごとこねて、のみこんで、かえす
"use strict";
const $ = (i) => document.getElementById(i), DBG = /debug/.test(location.search), SAVE = "bogidachi.maru.v1", R0 = 0.3, lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, TAU = Math.PI * 2, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
let C, O = [], t = 0, mode = "title", mt = 0, last = 0, fade = 1, shake = 0;
const P = { x: 300, z: 300, y: 0, vx: 0, vz: 0, vy: 0, r: R0, k: R0, a: 0, air: false, sq: 0, rol: 0, step: 0, hit: 0, face: 0, stomp: 0 };
const cam = { yaw: 0, p: 0.42, d: 11, hold: 0 };
let stuck = [], riders = [], lumps = [], parts = [], got = new Set(), done = 0, count = 0, time = 0, combo = 0, comboT = 0, near = null, seen = new Set(), marble = [], space = [], give = 0, sunK = 1, planet = 1, cleared = 0, talk = 0;
const mc = new Float32Array(24);

// ---- 音楽: のみこんだ目印の数だけ、楽器がふえる
const Mu = (() => {
  let step = 0, next = 0, on = 0; const CH = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]], MEL = [12, null, 16, null, 19, null, 16, 14, 12, null, null, 14, 16, null, null, null, 12, null, 9, null, 12, null, 16, null, 14, null, null, 12, 9, null, null, null, 17, null, 16, null, 12, null, 9, null, 12, null, 14, null, 16, null, null, null, 14, null, 11, null, 14, null, 19, null, 17, null, 16, null, 14, null, null, null];
  const tick = () => {
    const w = Snd.raw(); if (!w || w.c.state !== "running" || !on) return; const { c, out, tone, nz, f, clack } = w, n = mode === "space" || mode === "dark" ? 0 : mode === "give" ? 12 - give : mode === "end" ? 0 : done, dt = 60 / (mode === "space" || mode === "dark" ? 72 : 104 + Math.min(done, 12) * 2) / 4; if (next < c.currentTime) next = c.currentTime + 0.05;
    while (next < c.currentTime + 0.25) {
      const i = step % 64, b = i >> 4, q = i % 16, ch = CH[b], T_ = next, m = MEL[i];
      if (m !== null) { tone(T_, f(60 + m), "sine", 0.004, 1.1, 0.10); tone(T_, f(72 + m), "sine", 0.002, 0.35, 0.025); }
      if (mode !== "space" && mode !== "dark" && q % 8 === 4) clack(T_, 0.05);
      if (n > 0 && (q === 0 || q === 6 || q === 10)) tone(T_, f(ch[0] - 12 + (q === 10 ? 7 : 0)), "triangle", 0.006, 0.34, 0.24);
      if (n > 1 && q % 2 === 1) nz(T_, 7000, 1, 0.04, 0.025, "highpass");
      if (n > 2 && q === 0) for (const k of ch) tone(T_, f(k + 12), "sine", 0.4, dt * 17, 0.035);
      if (n > 3 && q % 2 === 0) tone(T_, f(ch[(q / 2) % 4] + 24), "triangle", 0.003, 0.2, 0.045);
      if (n > 4 && q % 8 === 0) tone(T_, 120, "sine", 0.002, 0.22, 0.4, out, 42);
      if (n > 5 && m !== null) tone(T_ + dt, f(64 + m), "triangle", 0.004, 0.3, 0.03);
      if (n > 6 && q % 8 === 4) nz(T_, 1700, 0.8, 0.13, 0.13);
      if (n > 7 && (q === 3 || q === 6 || q === 11)) for (const k of ch) tone(T_, f(k + 12), "square", 0.004, 0.09, 0.013);
      if (n > 8 && m !== null) tone(T_, f(84 + m), "sine", 0.002, 0.5, 0.03);
      if (n > 9 && q === 0 && b % 2 === 0) for (const k of [1, 2.76]) tone(T_, 1046 * k, "sine", 0.002, 1.6, 0.03);
      if (n > 10) tone(T_, f(ch[(q * 3) % 4] + 36), "sine", 0.002, 0.12, 0.016);
      if (n > 11 && q === 0) for (const k of ch) tone(T_, f(k + 24), "sawtooth", 0.3, dt * 16, 0.008);
      step++; next += dt;
    }
  }; setInterval(tick, 80); return { go: () => { on = 1; } };
})();
const note = (n, g = 0.12, l = 0.18, ty = "sine") => { const w = Snd.raw(); if (w && w.c.state === "running") w.tone(w.c.currentTime, w.f(n), ty, 0.003, l, g, w.out, w.f(n + 5)); };
const SC = [0, 2, 4, 7, 9];
const chomp = (o) => { const k = Math.min(20, combo), n = 60 + SC[k % 5] + 12 * (k / 5 | 0); note(n, 0.10, 0.16); if (o.d > P.r) { Snd.play("pop"); note(n - 24, 0.2, 0.25, "triangle"); } };

// ---- 記録
const save = () => { if (mode !== "play" || !C) return; try { localStorage.setItem(SAVE, JSON.stringify({ r: P.r, x: P.x, z: P.z, e: O.filter((o) => !o.live && !o.tmp).map((o) => o.i), time, count, marble, cleared, see: [...seen] })); } catch (e) { /* 残せなくても遊べる */ } };
const read = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } };
const size = (d) => { const c = d * 58; return c < 100 ? `${Math.round(c)}<small> センチ</small>` : `${(c / 100).toFixed(c < 1000 ? 1 : 0)}<small> メートル</small>`; }, sizeT = (d) => size(d).replace(/<\/?small>/g, "");

// ---- のみこむ
function grow(d, lm) { const c = lm ? 0.6 : 0.17 + 0.09 * Math.min(1, P.r / 14); P.r = Math.cbrt(P.r ** 3 + c * (d / 2) ** 3); }
function paint(col, w) { if (!col) return; let b = null, s = 0.16; for (const m of marble) { const e = Math.hypot(m[0] - col[0], m[1] - col[1], m[2] - col[2]); if (e < s) { s = e; b = m; } } for (const m of marble) m[3] *= 1 - w * 0.35; if (b) b[3] = Math.min(0.46, b[3] + w); else { if (marble.length > 5) { marble.sort((a, b) => b[3] - a[3]); marble.pop(); } marble.push([...col, Math.min(0.4, 0.16 + w)]); } }
function eat(o, x, z) {
  o.live = 0; count++; comboT = 1.6; combo++; P.sq = Math.max(P.sq, 0.12 + 0.2 * Math.min(1, o.d / P.r / 1.6)); chomp(o);
  if (o.pi || o.ride) { if (riders.length > 15) { const i = riders.findIndex((q) => !q.pi); riders.splice(i < 0 ? 0 : i, 1); } riders.push({ m: o.m, pi: o.pi, t, sc: 1, ja: o.ja }); if (o.pi) { got.add(o.zn); Snd.play("pi"); feed("ぴーが のった", 1); } else { feed(o.ja + "が のった"); Snd.play("voice", 66); } grow(o.d * 0.5); return; }
  const w = cl((o.d / (2 * P.r)) ** 2 * 0.5, 0.01, 0.2); paint(o.col, w);
  const c = Math.cos(-P.a), s = Math.sin(-P.a), dx = x / P.r, dz = z / P.r; let l = Math.hypot(dx, dz) || 1; stuck.push({ m: o.m, s: (o.s / P.r), d: o.d / P.r, u: [(dx * c + dz * s) / l * 0.92, 0.05 + rnd(0.35), (-dx * s + dz * c) / l * 0.92], r: o.r - P.a, t, ro: P.rol }); if (stuck.length > 42) stuck.shift();
  grow(o.d, o.lm); if (!o.tmp && !seen.has(o.ja)) { seen.add(o.ja); feed(o.ja, 1); } else feed(o.ja);
  if (o.lm) landmark(o);
}
function landmark(o) { done++; Snd.play("boom"); setTimeout(() => Snd.play("get"), 260); shake = 1; P.sq = 0.6; big(o.lj || o.ja, `${ZONES[o.lm].ja}を まるのみ ${done} / 12`); for (let i = 0; i < 26; i++) puff(rnd(TAU), rnd(0.4, 2.6), o.col); for (let i = 0; i < 4; i++) paint(ZONES[o.lm].c, 0.05); dots(); save(); if (done >= 12) setMode("swirl"); }
const puff = (a, v, col, y = 0.5, sz = 0.3) => { if (parts.length < 150) parts.push({ x: Math.cos(a) * 0.9, y, z: Math.sin(a) * 0.9, vx: Math.cos(a) * v * 2.4, vz: Math.sin(a) * v * 2.4, vy: rnd(2, 6), s: rnd(0.5, 1) * sz, t: 0, l: rnd(0.5, 1), c: col || [0.9, 0.85, 0.7] }); };

// ---- 画面の文字
let feedL = [], bigT = 0; const feed = (s, n) => { const q = feedL[feedL.length - 1]; if (q && q.s === s && t - q.t < 1.5) { q.n++; q.t = t; q.e.lastChild.textContent = " ×" + q.n; return; } const e = document.createElement("p"); e.append(s, document.createElement("i")); if (n) e.className = "new"; $("feed").append(e); feedL.push({ s, e, t, n: 1 }); while (feedL.length > 4) feedL.shift().e.remove(); };
const big = (a, b, s = 3.4) => { $("bigA").textContent = a; $("bigB").textContent = b || ""; $("big").className = "t on"; bigT = t + s; };
const dots = () => { $("dots").innerHTML = ZONES.slice(1).map((z) => `<i class="${z.o && !z.o.live ? "on" : ""}" style="--c:rgb(${z.c.map((v) => Math.round(255 * v ** 0.45))})"></i>`).join(""); };
const hint = (s) => { if ($("hint").textContent !== s) $("hint").textContent = s; $("hint").hidden = !s; };

// ---- 入力
const key = {}, joy = { x: 0, y: 0 }, tp = { id: null }, dg = { id: null }; let dev = "key"; const setDev = (d) => { if (dev !== d) { dev = d; document.body.classList.toggle("touch", d === "touch"); } };
const KM = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", KeyQ: "q", KeyE: "e" };
let mouse = null;
function input() {
  const w = [0, 0, 0]; if (window._stick) { w[0] = _stick[0]; w[1] = _stick[1]; return w; } w[0] = (key.r ? 1 : 0) - (key.l ? 1 : 0) + joy.x; w[1] = (key.d ? 1 : 0) - (key.u ? 1 : 0) + joy.y; w[2] = (key.q ? 1 : 0) - (key.e ? 1 : 0);
  if (mouse) { const x = (mouse[0] - innerWidth / 2) / (innerHeight * 0.3), y = (mouse[1] - innerHeight * 0.56) / (innerHeight * 0.24); w[0] += x; w[1] += y; }
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find((q) => q && q.connected) : null; if (g) { const a = (i) => (Math.abs(g.axes[i] || 0) > 0.18 ? g.axes[i] : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; w[0] += a(0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0); w[1] += a(1) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0); w[2] -= a(2); if (b(0) && !key.pa) jump(); if ((b(2) || b(1) || b(7)) && !key.pb) tear(); key.pa = b(0); key.pb = b(2) || b(1) || b(7); }
  const l = Math.hypot(w[0], w[1]); if (l > 1) { w[0] /= l; w[1] /= l; } return w;
}
function wire() {
  const cv = $("c"), first = () => { Snd.start(); Mu.go(); if (mode === "title") setMode("play"); };
  addEventListener("keydown", (e) => { if (e.repeat) return; const k = KM[e.code]; setDev("key"); if (k) { key[k] = 1; e.preventDefault(); } if (e.code === "Space") { e.preventDefault(); if (mode === "title") return first(); jump(); } else if (/^(KeyX|KeyF|Enter|ShiftLeft|KeyJ)$/.test(e.code)) { if (mode === "title") return first(); tear(); } else if (k && mode === "title") first(); Snd.start(); });
  addEventListener("keyup", (e) => { const k = KM[e.code]; if (k) key[k] = 0; }); addEventListener("blur", () => { for (const k in key) key[k] = 0; joy.x = joy.y = 0; mouse = null; tp.id = null; $("joy").hidden = true; });
  cv.addEventListener("pointerdown", (e) => { first(); cv.setPointerCapture(e.pointerId); if (e.pointerType === "mouse") { setDev("key"); if (e.button === 2) { dg.id = e.pointerId; dg.x = e.clientX; dg.y = e.clientY; } else mouse = [e.clientX, e.clientY]; return; } setDev("touch"); if (tp.id === null) { Object.assign(tp, { id: e.pointerId, x: e.clientX, y: e.clientY }); $("joy").hidden = false; $("joy").style.transform = `translate(${tp.x - 60}px,${tp.y - 60}px)`; $("knob").style.transform = ""; } else { dg.id = e.pointerId; dg.x = e.clientX; dg.y = e.clientY; } });
  cv.addEventListener("pointermove", (e) => { if (e.pointerId === dg.id) { cam.yaw -= (e.clientX - dg.x) * 0.006; cam.p = cl(cam.p + (e.clientY - dg.y) * 0.004, 0.16, 1.1); cam.hold = 2.5; dg.x = e.clientX; dg.y = e.clientY; return; } if (mouse && e.pointerType === "mouse") mouse = [e.clientX, e.clientY]; if (e.pointerId !== tp.id) return; let x = (e.clientX - tp.x) / 46, y = (e.clientY - tp.y) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l > 1.4) { tp.x = e.clientX - x * 60; tp.y = e.clientY - y * 60; $("joy").style.transform = `translate(${tp.x - 60}px,${tp.y - 60}px)`; } joy.x = x; joy.y = y; $("knob").style.transform = `translate(${x * 40}px,${y * 40}px)`; });
  const up = (e) => { if (e.pointerId === dg.id) dg.id = null; if (e.pointerType === "mouse") mouse = null; if (e.pointerId === tp.id) { tp.id = null; joy.x = joy.y = 0; $("joy").hidden = true; } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("wheel", (e) => { cam.d = cl(cam.d * (1 + e.deltaY * 0.001), 7, 17); }, { passive: true });
  for (const [i, f] of [["bJ", jump], ["bT", tear]]) { $(i).addEventListener("pointerdown", (e) => { e.preventDefault(); if (e.pointerType !== "mouse") setDev("touch"); if (mode === "title") first(); else f(); }); $(i).addEventListener("click", (e) => { if (e.detail === 0) f(); }); }
  $("bR").addEventListener("click", () => { if (confirm("はじめから やりなおしますか？")) { localStorage.removeItem(SAVE); location.reload(); } });
  // iPhone の、画面ごとの拡大を止める
  const vv = window.visualViewport, np = { passive: false }, st = (e) => { if (!(vv && vv.scale > 1.03) && e.cancelable) e.preventDefault(); }; let lt = 0; for (const k of ["gesturestart", "gesturechange"]) document.addEventListener(k, st, np); document.addEventListener("touchmove", st, np); document.addEventListener("touchend", (e) => { if (e.timeStamp - lt < 350 && !e.target.closest("#bR")) st(e); lt = e.timeStamp; }, np); document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("visibilitychange", () => { Snd.hush(document.hidden ? 0 : 0.8); if (document.hidden) save(); }); addEventListener("pagehide", save); cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); save(); location.reload(); });
}
function jump() { if (!/play|space|end/.test(mode)) return; if (P.air && !(mode === "space")) return; P.vy = mode === "space" ? 7 : 11.5; P.air = true; P.sq = 0.35; Snd.play("jump"); }
// 体を少しちぎって、前へ投げる。大きすぎる物はくだけ、走る車はひっくりかえる
function tear() {
  if (mode === "dark" || mode === "give") return giveBack(); if (mode !== "play" || t - (P.tt || 0) < 0.28) return; if (P.r < R0 * 0.98) { Snd.play("bu"); return; } P.tt = t;
  let a = P.a, b = null, s = 1e9; for (const o of O) { if (!o.live || o.lm || o.ride || o.d < 1.5 * P.r || o.d > 4.2 * P.r) continue; const x = wrap(o.x + 0 - P.x), z = wrap(o.z - P.z), l = Math.hypot(x, z) / P.r, w = Math.abs(ang(Math.atan2(x, z) - P.a)); if (l > 15 || w > 0.9) continue; const v = l * (1 + w * 2); if (v < s) { s = v; b = o; a = Math.atan2(x, z); } }
  P.r = Math.max(R0 * 0.94, Math.cbrt(P.r ** 3 * 0.955)); P.a = a; P.sq = 0.4; Snd.play("fw"); lumps.push({ x: P.x + Math.sin(a) * P.r, z: P.z + Math.cos(a) * P.r, y: P.r * 0.8 + P.y, vx: Math.sin(a) * 17 * P.r, vz: Math.cos(a) * 17 * P.r, vy: 5.5 * P.r, r: P.r * 0.38, g: 17 * P.r, t: 0, col: marble.length ? marble[Math.random() * marble.length | 0] : null, to: b });
}
function crush(o) {
  o.live = 0; Snd.play("knock"); Snd.play("pop"); shake = Math.max(shake, 0.5); const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + rnd(0.5), v = o.d * rnd(1.1, 2); O.push({ ...o, i: -1, tmp: 1, live: 1, lm: 0, d: o.d * 0.4, s: o.s * 0.4, bx: o.bx * 0.4, bz: o.bz * 0.4, cx: o.cx * 0.4, cz: o.cz * 0.4, h: o.h * 0.4, y0: o.y0 * 0.4, y: o.h * 0.35, r: rnd(TAU), mv: null, fl: { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: o.d * rnd(1.6, 2.6), g: o.d * 5, w: rnd(-7, 7), p: 0 } }); }
  for (let i = 0; i < 12; i++) { const a = rnd(TAU); parts.push({ x: wrap(o.x - P.x) / P.k + Math.cos(a) * o.d / P.k * 0.4, z: wrap(o.z - P.z) / P.k + Math.sin(a) * o.d / P.k * 0.4, y: o.h / P.k * 0.4, vx: Math.cos(a) * 4, vz: Math.sin(a) * 4, vy: rnd(2, 5), s: rnd(0.25, 0.6), t: 0, l: rnd(0.4, 0.9), c: o.col }); }
}
function hurt(o, x, z) { if (P.hit > 0) return; P.hit = 1.3; const l = Math.hypot(x, z) || 1, r0 = P.r; P.vx = (-x / l) * 15; P.vz = (-z / l) * 15; P.vy = 7; P.air = true; P.sq = 0.6; shake = 1; Snd.play("knock"); Snd.play("horn"); if (P.r > R0 * 1.15) { P.r = Math.max(R0, Math.cbrt(P.r ** 3 * 0.88)); for (let i = 0; i < 4; i++) { const a = Math.atan2(-x, -z) + rnd(-1, 1); lumps.push({ x: P.x, z: P.z, y: r0, vx: Math.sin(a) * 6 * r0, vz: Math.cos(a) * 6 * r0, vy: rnd(6, 9) * r0, r: r0 * 0.3, g: 17 * r0, t: 0, col: null, back: 1 }); } } feed(o.ja + "に はねられた"); }

// ---- 毎こま
const cosy = (o) => { const c = Math.cos(o.r), s = Math.sin(o.r); return [o.x + o.cx * c + o.cz * s, o.z - o.cx * s + o.cz * c, c, s]; };
function movers(dt) {
  for (const o of O) {
    if (!o.live) continue;
    if (o.fl) { const f = o.fl; f.vy -= f.g * dt; o.x += f.vx * dt; o.z += f.vz * dt; o.y += f.vy * dt; f.p += f.w * dt; if (o.y < 0) { o.y = 0; if (f.vy < -o.d * 1.2) { f.vy *= -0.4; f.vx *= 0.5; f.vz *= 0.5; f.w *= 0.4; } else o.fl = null; } continue; }
    if (o.sh > 0) o.sh -= dt; if (!o.mv) continue; if (o.down > 0) { o.down -= dt; continue; }
    if (o.mv === "v") { o.ph += (o.sp * 5.5 * o.d ** 0.75 / o.R) * dt; const x = o.ax + Math.cos(o.ph) * o.R, z = o.az + Math.sin(o.ph) * o.R; o.x = x; o.z = z; o.r = -o.ph + (/car|bogicar|toribogi|akabeko|kokeshi|ponpon|swan/.test(o.m) ? HEAD[o.m] ?? 0 : 0) + 0; o.hop = Math.abs(Math.sin(t * 9 + o.i)) * 0.03 * o.h; }
    else { o.ph += dt * 0.35; const q = Math.sin(o.ph * 1.7 + o.i) > -0.2; o.hop = q ? Math.abs(Math.sin(t * 7 + o.i)) * 0.12 * o.h : 0; if (q) { const x = o.ax + Math.cos(o.ph) * o.R, z = o.az + Math.sin(o.ph * 1.3) * o.R; o.r = lerp(o.r, Math.atan2(x - o.x, z - o.z), 0.08); o.x = x; o.z = z; } }
  }
}
// 走る物の、鼻の向き(形ごとにちがう)
const HEAD = { car: 0, bogicar: 0, akabeko: -Math.PI / 2, ponpon: 0, toribogi: -Math.PI / 2, kokeshi: -Math.PI / 2, ntansu: 0, cart: 0, lboat: 0, swan: -Math.PI / 2, tram: 0 };
function touch(dt) {
  near = null; let ns = 1e9; const r = P.r, top = P.y;
  let fl = 0;
  for (const o of O) {
    if (!o.live) continue; const X = wrap(o.x - P.x), Z = wrap(o.z - P.z), rr = Math.max(o.bx, o.bz) * 1.3 + Math.hypot(o.cx, o.cz) + r; if (Math.abs(X) > rr || Math.abs(Z) > rr) { if (o.lm && 0) near = o; continue; }
    const c = Math.cos(o.r), s = Math.sin(o.r), x0 = X + o.cx * c + o.cz * s, z0 = Z - o.cx * s + o.cz * c, lx = -(x0 * c - z0 * s), lz = -(x0 * s + z0 * c), qx = cl(lx, -o.bx, o.bx), qz = cl(lz, -o.bz, o.bz), dx = lx - qx, dz = lz - qz, l = Math.hypot(dx, dz), can = o.d <= 1.6 * r, oh = o.h + o.y;
    if (can) { if (l < r * (P.stomp > 0 ? 1.5 : 0.98) && top < Math.max(oh, 0.8 * r) + 0.4 * r && !(o.fl && o.fl.vy > 0)) { eat(o, X, Z); } continue; }
    if (o.fl) continue; const br = r * 0.86; if (l > br) continue; if (top >= oh * 0.9 && oh < 6 * r) { fl = Math.max(fl, oh); continue; }
    if (o.mv === "v" && !(o.down > 0)) { hurt(o, x0, z0); continue; }
    // 大きすぎる物には、おしもどされる
    let nx, nz, dp; if (l > 1e-5) { nx = dx / l; nz = dz / l; dp = br - l; } else { const ex = o.bx - Math.abs(lx), ez = o.bz - Math.abs(lz); if (ex < ez) { nx = Math.sign(lx) || 1; nz = 0; dp = ex + br; } else { nx = 0; nz = Math.sign(lz) || 1; dp = ez + br; } }
    const wx = nx * c + nz * s, wz = -nx * s + nz * c; const ps = !o.lm && !o.mv && o.d < 3.4 * r ? 0.45 : 0; if (ps) { o.x -= wx * dp * ps; o.z -= wz * dp * ps; } P.x += wx * dp * (1 - ps); P.z += wz * dp * (1 - ps); const vn = P.vx * wx + P.vz * wz; if (vn < 0) { if (vn < -5 && t - (P.bt || 0) > 0.5) { P.bt = t; P.sq = 0.45; Snd.play("knock"); o.sh = 0.35; near = o; talk = t + 2.2; hint(`${o.ja}は まだ おおきい。あと ${sizeT(o.d / 0.8 - 2 * r)}`); } const bo = ps ? 0.75 : 1.35; P.vx -= vn * bo * wx; P.vz -= vn * bo * wz; }
  }
  return fl;
}
function update(dt) {
  t += dt; mt += dt; P.k += (P.r - P.k) * Math.min(1, dt * 3); P.sq *= Math.exp(-dt * 5); P.hit = Math.max(0, P.hit - dt); P.stomp = Math.max(0, P.stomp - dt); shake *= Math.exp(-dt * 6); if ((comboT -= dt) < 0) combo = 0;
  for (const p of parts) { p.t += dt; p.vy -= 12 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y = Math.max(0.05, p.y + p.vy * dt); } parts = parts.filter((p) => p.t < p.l);
  while (feedL.length && t - feedL[0].t > 2.6) feedL.shift().e.remove(); if (bigT && t > bigT) { bigT = 0; $("big").className = "t"; }
  const w = /play|space|dark|give|end|swirl/.test(mode) ? input() : [0, 0, 0]; if (w[2]) { cam.yaw += w[2] * dt * 2.2; cam.hold = 1; } const m = Math.hypot(w[0], w[1]), h = Math.atan2(w[0], w[1]) + cam.yaw, V = P.hit > 0.8 ? 0 : 8.4;
  const tx = Math.sin(h) * m * V, tz = Math.cos(h) * m * V, ac = Math.min(1, dt * (P.air ? 2.2 : m > 0.05 ? 7 : 5)); if (P.hit <= 0.8) { P.vx += (tx - P.vx) * ac; P.vz += (tz - P.vz) * ac; }
  const v = Math.hypot(P.vx, P.vz); if (m > 0.05) P.a += ang(h - P.a) * Math.min(1, dt * 10); P.rol += v * dt * 0.9; P.step += v * dt; if (cam.hold > 0) cam.hold -= dt; else if (m > 0.2 && v > 1) { const d = ang(P.a - Math.PI - cam.yaw); if (Math.abs(d) < 2.3) cam.yaw += d * Math.min(1, dt * 0.9); }
  if (mode === "give") sunK += (Math.min(1, 0.12 + give / 12) - sunK) * Math.min(1, dt * 2.5); else if (mode === "end") sunK += (1 - sunK) * Math.min(1, dt * 2);
  if (mode === "title") { cam.yaw += dt * 0.12; movers(dt); return; }
  P.x += P.vx * P.r * dt; P.z += P.vz * P.r * dt;
  if (mode === "space" || mode === "dark" || mode === "end0") return spaceStep(dt);
  if (mode === "swirl") return swirlStep(dt);
  if (mode === "play" || mode === "end") { time += dt; if (t > talk) hint(tip()); if (Math.floor(time / 6) !== Math.floor((time - dt) / 6)) save(); }
  movers(dt); const fl = mode === "give" ? 0 : touch(dt); P.x = ((P.x % WL) + WL) % WL; P.z = ((P.z % WL) + WL) % WL;
  if (P.air || P.y > fl) { P.vy -= 27 * dt; P.y += P.vy * P.r * dt; P.air = true; if (P.y <= fl) { P.y = fl; P.air = false; if (P.vy < -8) { P.sq = 0.5; P.stomp = 0.12; Snd.play("step"); for (let i = 0; i < 7; i++) puff(i * 0.9, 1, ZONES[zone()].c, 0.1, 0.22); } P.vy = 0; } } else P.y = fl;
  for (const u of lumps) {
    u.t += dt; if (!u.st) { u.vy -= u.g * dt; u.x += u.vx * dt; u.z += u.vz * dt; u.y += u.vy * dt; if (u.y < u.r * 0.6) { u.y = u.r * 0.6; if (u.vy < -4 * u.r) { u.vy *= -0.35; u.vx *= 0.45; u.vz *= 0.45; } else { u.st = 1; } }
      if (!u.back && !u.hit) for (const o of O) { if (!o.live || o.fl || o.ride || o.d < 1.2 * P.r && o !== u.to) continue; const [x, z] = cosy(o), X = wrap(x - u.x), Z = wrap(z - u.z); if (Math.hypot(X, Z) < Math.max(o.bx, o.bz) * 0.95 + u.r && u.y < o.h + o.y0 + u.r) { u.hit = 1; u.vx *= -0.25; u.vz *= -0.25; u.vy = u.g * 0.3; if (o.lm || o.d > 4.2 * P.r) { o.sh = 0.4; Snd.play("knock"); talk = t + 2.2; hint(o.lm ? `${o.ja}は くだけない。${sizeT(o.d / 0.8)}に なったら のみこめる` : `${o.ja}は まだ かたい`); } else if (o.mv === "v" && o.d > 2.6 * P.r) { o.down = 7; Snd.play("clang"); } else crush(o); break; } } }
    if (u.t > 0.7 || u.st) { const X = wrap(P.x - u.x), Z = wrap(P.z - u.z), l = Math.hypot(X, Z); if (l < P.r * 4) { const q = Math.min(1, dt * 7); u.x += X * q; u.z += Z * q; u.st = 1; } if (l < P.r * 1.1) { u.dead = 1; P.r = Math.cbrt(P.r ** 3 + u.r ** 3 * 0.8); P.sq = Math.max(P.sq, 0.15); note(55, 0.12); } } if (u.t > 40) u.dead = 1;
  } lumps = lumps.filter((u) => !u.dead);
}
const zone = (x = P.x, z = P.z) => { let b = 0, s = 1e9; ZONES.forEach((q, i) => { const d = Math.hypot(wrap(q.x - x), wrap(q.z - z)) * (q.w || 1); if (d < s) { s = d; b = i; } }); return b; };
function goal() { let b = null; for (let i = 1; i < 13; i++) { const o = ZONES[i].o; if (o.live && (!b || o.d < b.d)) b = o; } return b; }
function tip() { const T_ = dev === "touch"; if (mode === "end") return ""; if (count < 1) return T_ ? "指をすべらせて うごく。小さい物に ぶつかると のみこむ" : "矢印キーか マウスをおしたまま うごく。小さい物に ぶつかると のみこむ"; if (count < 12) return "自分より 小さい物だけ のみこめる"; if (P.r > 0.42 && !P.tt) return T_ ? "「ちぎる」で、大きい物を くだける" : "X キーで ちぎって投げる。大きい物を くだける"; return ""; }

// ---- 場面のうつりかわり
function setMode(m) {
  mode = m; mt = 0; document.body.dataset.mode = m;
  if (m === "play") { $("ttl").hidden = true; if (!count) big("まるのみ", "ちいさな きーが、ほしを ぜんぶ こねる", 3); }
  if (m === "swirl") { hint(""); big("のこりも、ぜんぶ。", "", 3); }
  if (m === "space") { big("ほしを たべた", "そらに まだ ある", 4); O.forEach((o) => (o.live = 0)); lumps = []; P.x = P.z = 0; P.y = 0; P.vy = 0; const R = rng(7); space = []; const add = (m_, ja, d, x, z, y, em) => space.push({ m: m_, ja, d, s: d / 5.4 * (m_ === "moon" ? 0.9 : m_ === "jupiter" || m_ === "earth" ? 1.05 : 2.5), x, z, y, r: R() * 6, em, live: 1, col: m_ === "sun" ? [1, 0.45, 0.08] : C.m[m_].col, w: R() - 0.5 }); for (let i = 0; i < 44; i++) { const a = R() * 6.28, l = 5 + R() * 34; add("star", "ほし", 0.7 + R() * 0.7, Math.cos(a) * l, Math.sin(a) * l, R() * 0.6 - 0.3, 0.5); } for (let i = 0; i < 9; i++) { const a = R() * 6.28, l = 12 + R() * 26; add(i % 2 ? "rock0" : "rock1", "いんせき", 1.3, Math.cos(a) * l, Math.sin(a) * l, 0); } add("moon", "つき", 2.0, 17, -12, 0); add("jupiter", "わのある ほし", 2.7, -24, -15, 0); add("comet", "ほうきぼし", 1.5, 8, 22, 0, 0.3); add("sun", "たいよう", 3.4, -6, -40, 0, 1); P.r = 1; P.k = 1; marbleSave = P.k; }
  if (m === "dark") { hint(""); Snd.play("light"); }
}
let marbleSave = 1;
function swirlStep(dt) { P.vx *= 0.9; P.vz *= 0.9; P.y = Math.max(0, P.y - dt * P.r); const f = mt / 5.5; let n = 0; for (const o of O) { if (!o.live) continue; const X = wrap(o.x - P.x), Z = wrap(o.z - P.z), l = Math.hypot(X, Z), w = f * 330; if (l < w) { o.sw = (o.sw || 0) + dt; const q = Math.min(1, dt * (1.5 + o.sw * 4)), a = dt * 2.4, c = Math.cos(a), s = Math.sin(a); const nx = (X * c - Z * s) * (1 - q), nz_ = (X * s + Z * c) * (1 - q); o.x = P.x + nx; o.z = P.z + nz_; o.y += dt * P.r * 1.2; if (l < P.r * 1.2) { o.live = 0; count++; if (n++ < 2) { combo = (combo + 1) % 20; chomp(o); } if (Math.random() < 0.2) paint(o.col, 0.03); P.sq = 0.2; if (o.pi) { got.add(o.zn); riders.push({ m: "pi", pi: 1, t }); } else if (Math.random() < 0.3 && stuck.length < 42) { const a2 = rnd(TAU); stuck.push({ m: o.m, s: o.s / P.r, d: o.d / P.r, u: [Math.cos(a2) * 0.9, rnd(0.5), Math.sin(a2) * 0.9], r: o.r, t, ro: P.rol }); } } } }
  P.r += dt * 1.6; cam.p += (0.5 - cam.p) * dt; if (mt > 6.5) { planet = Math.max(0, 1 - (mt - 6.5) / 2.2); if (planet < 0.98 && !P.pl) { P.pl = 1; Snd.play("go"); } P.sq = 0.3 * (1 - planet) + 0.05; } if (mt > 9) { P.pl = 0; Snd.play("boom"); shake = 1; setMode("space"); } }
function spaceStep(dt) {
  P.y += P.vy * dt; if (mode === "space") { P.vy += (-P.y * 9 - P.vy * 1.2) * dt; P.air = Math.abs(P.y) > 0.4; } const L_ = 46, l = Math.hypot(P.x, P.z); if (l > L_) { P.x *= L_ / l; P.z *= L_ / l; } let left = 0;
  for (const o of space) { if (!o.live) continue; o.r += dt * o.w; const X = o.x - P.x, Z = o.z - P.z, d = Math.hypot(X, Z), can = o.m === "sun" ? space.every((q) => !q.live || q === o || q.d < 1.6) : o.d <= 1.7 * P.r * SG(); if (o.m !== "sun") left++; if (o.m === "comet") { const a = Math.atan2(o.z, o.x) + dt * 0.16, q = Math.hypot(o.x, o.z); o.x = Math.cos(a) * q; o.z = Math.sin(a) * q; o.r = -a; } if (d < 1 + o.d * 0.42) { if (can) { o.live = 0; count++; combo++; comboT = 2; chomp({ d: o.d }); paint(o.col, 0.06); P.sq = 0.4; feed(o.ja, 1); SGv += o.d > 1.6 ? 0.25 : 0.022; if (o.d > 1.6) { shake = 0.8; big(o.ja, "", 2); Snd.play("get"); } if (o.m === "sun") { big("たいよう", "", 2); Snd.play("boom"); setMode("dark"); } } else { P.vx = (-X / d) * 7; P.vz = (-Z / d) * 7; P.sq = 0.4; Snd.play("knock"); if (o.m === "sun") { hint("ほかの ほしを さきに"); talk = t + 2; } else { hint(o.ja + "は まだ おおきい"); talk = t + 2; } } } }
  if (mode === "space" && t > talk) hint(mt < 7 && mt > 4 ? "ほしを のみこむ" : ""); if (mode === "dark") { sunK += (0.05 - sunK) * Math.min(1, dt * 1.1); P.vx *= 0.96; P.vz *= 0.96; P.y *= 0.97; if (mt > 4 && mt < 7) big("なにも なくなった", "", 2.5); if (mt > 8) hint(dev === "touch" ? "ちぎる" : "ちぎる(X キー)"); }
}
let SGv = 1; const SG = () => SGv;
// ちぎって、かえす。一回ごとに、場所がひとつ もどる
const rAt = (n) => 45 * (R0 / 45) ** (n / 12);
function giveBack() {
  if (t - (P.tt || 0) < 0.75 || (mode === "dark" && mt < 7.5)) return; P.tt = t; if (mode === "dark") { mode = "give"; document.body.dataset.mode = "give"; give = 0; mt = 0; P.x = ZONES[12].x + 1; P.z = ZONES[12].z + 60; P.y = 0; P.vx = P.vz = P.vy = 0; P.r = 45; P.k = 45; space = []; riders = riders.filter((r) => r.pi); hint(""); }
  if (give >= 12) return; const zi = 12 - give, z = ZONES[zi]; give++; P.r = Math.max(R0, rAt(give)); if (give > 1) P.k = P.r * 1.9; P.x = z.x; P.z = z.z + z.o.bz + P.r * 6 + 1; P.vx = P.vz = 0; P.a = Math.PI; cam.yaw = 0; cam.hold = 3; cam.p = 0.34; fade = give > 1 ? 0.55 : 0; P.sq = 0.7; shake = 0.6; stuck = []; Snd.play("fw"); setTimeout(() => Snd.play("chime"), 300); for (let i = 0; i < 30; i++) puff(rnd(TAU), rnd(1, 3), z.c, 0.6, 0.4); marble.forEach((m) => (m[3] *= 0.86)); O = O.filter((o) => !o.tmp); for (const o of O) if (o.zn === zi || (give === 12 && o.zn === 0)) { o.live = 1; o.sw = 0; o.x = o.ax; o.z = o.az; o.r = o.ar; o.y = o.d * rnd(1.5, 6); o.fl = { vx: 0, vz: 0, vy: 0, g: o.d * 4 + 1, w: 0, p: 0 }; if (o.pi) o.live = 0; }
  big(z.ja, `かえした ${give} / 12`, 1.6); if (give >= 12) { const h = ZONES[0]; setTimeout(() => { P.x = h.x; P.z = h.z; done = 0; cleared++; setMode("end"); big("ぜんぶ、かえした。", "", 5); setTimeout(endCard, 4200); }, 1900); }
}
function endCard() { const s = Math.round(time), n = got.size; $("end").hidden = false; $("endT").innerHTML = `のみこんだ物 <b>${count}</b><br>しゅるい <b>${seen.size}</b><br>いっしょに いる ぴー <b>${n}</b> / 13<br>じかん <b>${s / 60 | 0}分${s % 60}秒</b>`; localStorage.removeItem(SAVE); }

// ---- 絵
const Z0 = new Float32Array(52), Zk = new Float32Array(39), LT = { d: [[0.55, 0.72, 0.42], [2.75, 2.2, 1.55], [0.07, 0.30, 0.78], [0.40, 0.80, 1.30]], s: [[0.5, 0.6, 0.5], [2.9, 2.5, 2.1], [0.006, 0.008, 0.035], [0.022, 0.016, 0.06]] };
const SKYS = (() => { const R = rng(3), L = []; for (let i = 0; i < 260; i++) { const y = R() * 2 - 1, a = R() * TAU, r = Math.sqrt(1 - y * y), l = 150; L.push([Math.cos(a) * r * l, y * l, Math.sin(a) * r * l, 0.35 + R() ** 4 * 1.5, 1 + R() * 3]); } return L; })();
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function bendP(x, y, z, Rp) { if (Rp > 9e4) return [x, y, z]; const s = Math.hypot(x, z), a = s / Rp; if (s < 1e-4) return [x, y, z]; const q = (Rp + y) * Math.sin(a) / s; return [x * q, (Rp + y) * Math.cos(a) - Rp, z * q]; }
let VPm = null;
function draw() {
  const k = P.k, inst = {}, bb = [], sp = mode === "space" || mode === "dark", put = (m, o) => { (inst[m] ||= []).push([o.x, o.y, o.z, o.s ?? 1, o.r || 0, o.sy || 1, o.sx || 1, o.p || 0, ...(o.tint || [0, 0, 0, 0]), o.em || 0, o.al ?? 1, o.ro || 0, o.no || 0]); };
  const Rp = sp ? 1e5 : (WR / k) * (mode === "swirl" ? Math.max(0.02, planet) : 1), lim = Math.PI * Rp * 0.96, asp = innerWidth / innerHeight, D = cam.d * (asp < 0.8 ? 1.12 : 1) * (mode === "title" ? 0.62 : 1), py = P.y / (sp ? 1 : k), th = sp ? 1 : sm(4, 40, k);
  const cp = cam.p + (sp ? 0.12 : 0) + th * 0.14, sh = shake * 0.16, T3 = [rnd(-sh, sh), 1 + py * 0.75 + rnd(-sh, sh), 0], E3 = [Math.sin(cam.yaw) * D * Math.cos(cp), T3[1] + D * Math.sin(cp), Math.cos(cam.yaw) * D * Math.cos(cp)];
  const vis = (x, z, d) => { const l = Math.hypot(x, z); if (l > lim || l > 105 + d) return 0; const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), u = (x + Math.sin(cam.yaw) * D) * fx + (z + Math.cos(cam.yaw) * D) * fz; if (u < -d * 1.2 - 1 && Rp > 12) return 0; return d / Math.max(2, Math.hypot(x - E3[0], z - E3[2])); };
  let ed = 0; if (!sp) for (const o of O) {
    if (!o.live) continue; const x = wrap(o.x - P.x) / k, z = wrap(o.z - P.z) / k, d = o.d / k; if (d < 0.07 && !o.pi && mode !== "give") { continue; } const q = vis(x, z, d); if (q < 0.010) continue; const s = o.s / k, w = o.sh > 0 ? Math.sin(o.sh * 50) * o.sh * 0.25 : 0; put(q > 0.105 ? o.m : o.m + "_", { x, z, y: (o.y + o.y0 + (o.hop || 0)) / k, s, r: o.r, ro: w + (o.down > 0 ? 1.4 * Math.min(1, (7 - o.down) * 5, o.down * 4) : 0), p: o.fl ? o.fl.p : 0, no: q > 0.2 && d > 1.6 && mode !== "title" ? 0 : 1 });
    if (d <= 1.6 && d > 0.2 && q > 0.03 && Math.hypot(x, z) < 5.5 && mode === "play") bb.push({ d: [x, (o.h / k) * 0.5, z, 0, d * 0.95, d * 0.95, 0, 0, 1, 0.82, 0.45, 0.16 + 0.07 * Math.sin(t * 5 + o.i), 0, 0, 0, 0] });
  }
  for (const o of space) if (o.live) { const x = o.x - P.x, z = o.z - P.z; if (o.m === "sun") { put("bead", { x, y: 1 + o.y, z, s: 3.4, tint: [1, 0.55, 0.12, 1], em: 1, no: 1, r: t * 0.1 }); bb.push({ d: [x, 1, z, 0, 9, 9, 0, 0, 1, 0.55, 0.2, 0.8, 0, 0, 0, 0] }); } else { put(o.m, { x, y: 0.9 + o.y - (o.m === "rock0" ? 0.6 : 0), z, s: o.s, r: o.r, em: o.em || 0, no: 1, ro: o.w }); if (o.em) bb.push({ d: [x, 0.9 + o.y, z, 0, o.d * 1.2, o.d * 1.2, 0, 0, 1, 0.8, 0.4, 0.35, 0, 0, 0, 0] }); } }
  for (const u of lumps) { const x = wrap(u.x - P.x) / k, z = wrap(u.z - P.z) / k; put("dough", { x, y: u.y / k, z, s: u.r / k, r: u.t * 6, p: u.t * 9 * (u.st ? 0 : 1), no: 1, tint: u.col ? [u.col[0], u.col[1], u.col[2], 0.35] : [0, 0, 0, 0] }); }
  // きー。顔はいつも前。体の粘土だけが、まわってこねられる
  const v = Math.hypot(P.vx, P.vz), hp = !P.air && v > 1 ? Math.abs(Math.sin(P.step * 0.62)) : 0, sq = P.sq, sy = (v > 1 ? 0.92 + 0.14 * hp : 1 + Math.sin(t * 2.1) * 0.015) * (1 - Math.sin(sq * 4.7) * 0.3 * Math.min(1, sq * 2) + (P.air ? cl(P.vy * 0.014, -0.1, 0.16) : 0)), sx = 1 / Math.sqrt(Math.max(0.35, sy)), y0 = py + hp * 0.26, blink = P.hit > 0 && Math.sin(t * 40) > 0.3;
  const ks = mode === "space" ? 1 : 1; if (!blink) put("ki", { x: 0, y: y0, z: 0, s: ks, r: P.a, sy, sx, no: 3 });
  for (let i = 0; i < 6; i++) { const m = marble[i]; mc.set(m ? m : [0, 0, 0, 0], i * 4); }
  stuck = stuck.filter((s) => t - s.t < 5.5); for (const s of stuck) { const a = (t - s.t) / 5.5, w = (P.rol - s.ro) * 0.55, c = Math.cos(w), n = Math.sin(w), u = s.u, Y = u[1] * c + u[2] * n * -1, Z = u[2] * c + u[1] * n, q = 1 - a * a * 0.62, sc = s.s * (P.kEat ? 1 : 1) * (1 - a * 0.45), ca = Math.cos(P.a), sa = Math.sin(P.a), lx = u[0] * q * sx, lz = Z * q * sx, yy = y0 + (0.6 + Y * 0.62 * q) * sy; if (yy < 0.05) continue; put(s.d > 0.55 ? s.m : s.m + "_", { x: lx * ca + lz * sa, y: yy - s.d * 0.2, z: -lx * sa + lz * ca, s: sc, r: s.r + P.a, p: -w, no: 5 }); }
  riders.forEach((r, i) => { const n = riders.length, big_ = 0.30, a = (i / Math.max(1, Math.min(n, 9))) * TAU + (i > 8 ? 0.3 : 0), l = n === 1 ? 0 : i > 8 ? 0.28 : 0.6, j = Math.max(0, 1 - (t - r.t) * 2), M = C.m[r.m]; if (!M) return; const s = big_ * (r.pi ? 0.85 : 1.4) / Math.max(M.hi[1] - M.lo[1], (M.hi[0] - M.lo[0]) * 0.8) * 1.2, x = Math.cos(a) * l, z = Math.sin(a) * l, ca = Math.cos(P.a), sa = Math.sin(P.a); put(r.m, { x: x * ca + z * sa, z: -x * sa + z * ca, y: y0 + (1.24 - l * l * 0.36) * sy + j * 2 + Math.abs(Math.sin(t * 6 + i)) * 0.05, s, r: P.a + Math.sin(t + i) * 0.4, no: 5 }); });
  for (const p of parts) put("bead_", { x: p.x, y: p.y, z: p.z, s: p.s * 0.5 * (1 - p.t / p.l), tint: [p.c[0], p.c[1], p.c[2], 1], no: 1 });
  if (th > 0.05) for (const q of SKYS) bb.push({ d: [E3[0] * 0.2 + q[0], E3[1] * 0.2 + q[1], E3[2] * 0.2 + q[2], 0, q[3], q[3], 0, 0, 1, 0.92, 0.8, th * (mode === "dark" ? sunK : 1) * (0.7 + 0.3 * Math.sin(t * q[4] + q[0])), 1, 0, 0, 0] });
  // つぎの目印に、光の柱
  const g = mode === "play" ? goal() : null; let lab = null; if (g) { const x = wrap(g.x - P.x) / k, z = wrap(g.z - P.z) / k, l = Math.hypot(x, z), ok = g.d <= 1.6 * P.r; const pt = bendP(x, g.h / k + 1.2, z, Rp); lab = { p: pt, l, ok, g, x, z }; }
  const sl = Math.hypot(...LT.d[0]), L = LT.d, S = LT.s, sk = sunK, sunC = mix3(L[1], S[1], th).map((v) => v * sk), lx = [], pc = []; lx.push(E3[0] * 0.3, 3.4 + py, E3[2] * 0.3, sp ? 9 : 0.01); pc.push(...[1.3, 1.15, 0.9].map((v) => v * (mode === "dark" ? 0.8 : 0.4))); while (lx.length < 32) { lx.push(0, 0, 0, 0); pc.push(0, 0, 0); }
  C.render({ inst, bb, e: E3, t: T3, fy: asp < 0.8 ? 0.98 : 0.78, focus: [E3[0] * -0.35, 0, E3[2] * -0.35], cen: [0, 0.9 + py, 0], occ: mode === "title" || sp ? 0 : 0.94, sun: L[0].map((v) => v / sl), sunC, skyT: mix3(L[2], S[2], th).map((v) => v * (0.1 + 0.9 * sk)), skyH: mix3(L[3], S[3], th).map((v) => v * (0.05 + 0.95 * sk)), skyX: [th * sk * 1.3, 0, 0.5 * (1 - th), 0.5 * sk], hU: mix3([0.50, 0.62, 0.88], [0.34, 0.36, 0.52], th).map((v) => v * (0.25 + 0.75 * sk)), hD: mix3([0.46, 0.36, 0.26], [0.26, 0.2, 0.24], th).map((v) => v * (0.3 + 0.7 * sk)), hz: [30, 0.009, 0.8 * (1 - th)], shR: 24, noShadow: [], pl: lx, pc, ft: ftZ, kp: [0, 0, 0], time: t, fz: Math.hypot(E3[0], E3[1] - T3[1], E3[2]), ap: 0.62, lt: [1.3, 1.2, 1.1], Rp, mc, rol: P.rol * 0.55, ground: sp ? null : { org: [P.x, P.z], ks: k, WL, zc: Z0, zk: Zk, gR: Math.min(Math.PI * Rp, 210), kp: [0, 0, cl(py * 0.5)], gA: 1, gb: [0, 0, 0] }, post: { fade, fc: /title|play|give|end/.test(mode) ? [0.95, 0.93, 0.88] : [0, 0, 0] } });
  // 文字の札
  const el = $("goal"); if (lab) { const V = M4.look(E3, T3), fy = asp < 0.8 ? 0.98 : 0.78, d = lab.p.map((v, i) => v - E3[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], zz = dot(d, V.f), f = 1 / Math.tan(fy / 2); let X = dot(d, V.r) * f / asp, Y = dot(d, V.u) * f; const hid = lab.l > Math.PI * Rp * 0.42 && Rp < 40; if (zz <= 0.1 || Math.abs(X) > zz * 0.86 || Math.abs(Y) > zz * 0.8 || hid) { const a = Math.atan2(lab.x, lab.z) - cam.yaw, q = [Math.sin(a), Math.cos(a)]; const m = Math.max(Math.abs(q[0]) / 0.80, Math.abs(q[1]) / 0.58); X = q[0] / m; Y = -q[1] / m; el.className = "t edge" + (lab.ok ? " ok" : ""); el.style.setProperty("--r", Math.atan2(q[0], -q[1]) + "rad"); } else { X /= zz; Y /= zz; el.className = lab.ok ? "t ok" : "t"; } const hw = el.offsetWidth / 2 + 8, px = cl((X * 0.5 + 0.5) * innerWidth, hw, innerWidth - hw), py_ = cl((0.5 - Y * 0.5) * innerHeight, 130, innerHeight - (dev === 'touch' ? 150 : 110)); el.style.transform = `translate(${px}px,${py_}px) translate(-50%,-100%)`; const s = lab.ok ? "のみこめる" : `あと ${sizeT(lab.g.d / 0.8 - 2 * P.r)}`; const h = `${lab.g.ja} ${s}`; if ($("gT").textContent !== h) $("gT").textContent = h; el.hidden = count < 12; } else el.hidden = true;
  const sz = size(P.r * 2 * (mode === "space" || mode === "dark" ? 90 * SG() ** 3 : 1)); if (draw.s !== sz) { draw.s = sz; $("size").innerHTML = sz; }
}
const ftZ = new Float32Array(96);

// ---- はじまり
let slow = 0, fr = 0; function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); if (!window._stop) { fr = lerp(fr, (now - last) / 1000, 0.05); if (t > 5 && fr > 0.03 && C.o.scale > 0.5 && now - slow > 3000 && !DBG) { slow = now; C.o.scale *= 0.85; } update(dt); fade = Math.max(0, fade - dt * 1.4); draw(); } last = now;
}
async function boot() {
  if (matchMedia("(pointer:coarse)").matches) setDev("touch");
  const cv = $("c"), gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); try { if (!gl) throw 0; C = new Clay({ cv, gl, scale: Math.min(1, 1.6 / Math.min(2, devicePixelRatio || 1) + 0.0), tx: {} }); } catch (e) { console.error(e && e.message); $("ng").hidden = false; return; }
  await C.group("w"); if (!C.m.ki) { $("ng").textContent = "読みこめませんでした。電波のよいところで、開きなおしてください"; $("ng").hidden = false; return; }
  O = makeWorld(C.m); ZONES.forEach((z, i) => { Z0.set([z.x, z.z, z.k, z.w || 1], i * 4); Zk.set(z.c, i * 3); }); const s = read(); if (s && s.r > R0) { P.r = P.k = s.r; P.x = s.x; P.z = s.z; time = s.time; count = s.count; marble = s.marble || []; cleared = s.cleared || 0; seen = new Set(s.see || []); const e = new Set(s.e); for (const o of O) if (e.has(o.i)) { o.live = 0; if (o.lm) done++; if (o.pi) { got.add(o.zn); riders.push({ m: "pi", pi: 1, t: -9 }); } } $("st").textContent = `つづき ${sizeT(P.r * 2)}`; P.tt = 1; }
  dots(); wire(); document.body.dataset.mode = "title"; $("ld").hidden = true; requestAnimationFrame((n) => { last = n; frame(n); }); if (done >= 12) setMode("swirl");
}
if (DBG) window.M = { P, cam, get O() { return O; }, get mode() { return mode; }, setMode, update, draw, tear, jump, get done() { return done; }, get count() { return count; }, get give() { return give; }, get space() { return space; }, goal, get C() { return C; }, set sun(v) { sunK = v; }, set fade(v) { fade = v; }, ZONES, eat, landmark, get riders() { return riders; }, get draws() { let a = 0, b = 0; for (const n in C.m) { a += C.m[n].c || 0; b += (C.m[n].c || 0) * C.m[n].n / 3; } return [a, b | 0]; }, get lumps() { return lumps; }, get t() { return t; }, get time() { return time; }, wrap };
boot();
