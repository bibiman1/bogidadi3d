// 眠る、歩く、変わる、起きる。
"use strict";
{
  const $ = (i) => document.getElementById(i);
  const SAVE = "bogidachi.nemuri.v1", DEBUG = /[?&]debug/.test(location.search);
  const st = { fx: [], end: 0 };
  try { Object.assign(st, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { /* 保存がなければ、はじめから */ }
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { /* その回かぎり */ } };
  let E;
  try { E = new Engine($("c")); } catch (e) { console.error(e.message); $("ng").hidden = false; throw e; }
  for (const k in MODELS) if (k !== "taka2") { const g = new Geo(); MODELS[k](g); E.add(k, g); }
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  const G = { id: "", w: null, env: null, ents: [], stat: [], sol: [], glows: [], t: 0, mode: "play" };
  const P = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, ry: 0, air: false, wob: 0, sc: 1, fx: null, boost: 0, cool: 0, lie: 0 };
  const cam = { yaw: 0, pitch: 0.46, d: 9.5, e: [0, 8, 9], t: [0, 0, 0] };
  const post = { warp: 0, fade: 1, fc: [1, 1, 1], inv: 0, gray: 0, pix: 0, sat: 1 };
  const far = { v: 0 }, freeze = { v: 0 }, call = { v: 0 };
  let cx = 1e9, cz = 0, cr = 0;
  let trans = null, parts = [], fall = null, near = null, ev = null, piE = null, held = 0, ending = null, idle = 0;
  const wd = (a, b) => { const L = G.env.L, d = a - b; return d - L * Math.round(d / L); };
  const dist = (a, b) => Math.hypot(wd(a.x, b.x), wd(a.z, b.z));
  const F12 = (x, y, z, ry, sx, sy, sz, sw = 0, rx = 0, rz = 0, em = 0, al = 1) => new Float32Array([x, y, z, ry, sx, sy, sz, sw, rx, rz, em, al]);

  // ---- 地面の高さ(engine.js の hgt と同じ式) ----
  function raw(x, z) {
    const e = G.env; let h = 0;
    for (const v of e.waves) h += v[0] * Math.sin(6.28318 * (v[1] * x + v[2] * z) / e.L + v[3]);
    for (const f of e.flats) { const d = Math.hypot(wd(x, f[0]), wd(z, f[1])), k = clamp((d - f[2]) / (f[2] * 0.7 + 2), 0, 1); h = lerp(f[3], h, k * k * (3 - 2 * k)); }
    return h;
  }
  const ground = (x, z) => Math.max(raw(x, z), G.env.wl);

  function load(id, at) {
    const w = WORLD[id]; G.id = id; G.w = w;
    const [az, el] = w.sun, sd = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)], fl = new Float32Array(24), wv = new Float32Array(16);
    w.flats.forEach((f, i) => fl.set(f, i * 4)); w.waves.forEach((f, i) => wv.set(f, i * 4));
    G.env = { ...w, g1: hex(w.g1), g2: hex(w.g2), g3: hex(w.g3), top: hex(w.top), hor: hex(w.hor), bot: hex(w.bot), wc: hex(w.wc), sunC: hex(w.sunC).map((v) => v * w.sunK), sunDir: sd, amb: [w.amb, w.amb, w.amb], skyP: w.sky, fl, wv, nfl: w.flats.length, water: w.water ? 1 : 0, waves: w.waves, flats: w.flats };
    for (const s of G.stat) E.gl.deleteBuffer(s.buf);
    G.stat = []; G.sol = []; G.glows = []; G.ents = []; parts = []; ev = null; piE = null; far.v = freeze.v = call.v = 0; ending = null;
    const L = w.L, r = rnd(id.length * 977 + id.charCodeAt(0) * 31 + id.charCodeAt(1)), th = w.things.map((t) => ({ s: 1, r: 0, al: 1, ry: 0, ph: r() * 6, hop: 0, sq: 0, ...t }));
    G.ents = th;
    for (const t of th) {
      if (t.m === "tobira") t.hide = !(st.fx.length >= 12);
      if (t.fx && st.fx.includes(t.fx)) t.done = true;
      t.hx = t.x; t.hz = t.z;
      if (t.door) { const [m, s] = DOOR[t.door]; t.top = { m, s }; }
    }
    for (const s of w.scatter) {
      const d = [], put = [];
      for (let i = 0, k = 0; i < s.n && k < s.n * 30; k++) {
        let x = (r() - 0.5) * L, z = (r() - 0.5) * L;
        if (s.grid) { x = Math.round(x / 5) * 5; z = Math.round(z / 6) * 6; }
        const D = (a, b, c, e) => { const p = a - c, q = b - e; return Math.hypot(p - L * Math.round(p / L), q - L * Math.round(q / L)); };
        const c = s.clear || 3;
        if (D(x, z, w.start[0], w.start[1]) < c + 2 || th.some((t) => !t.b && D(x, z, t.x, t.z) < c + (t.r || 0) + (t.long || 0))) continue;
        if (s.road && Math.abs(x - L * Math.round(x / L)) < s.road + (s.r || 0)) continue;
        if (s.road2 && Math.abs(z) < s.road2) continue;
        if (put.some((q) => D(x, z, q[0], q[1]) < ((s.r || 0.2) * 2 + 0.4))) continue;
        if ((s.r || 0) > 0.5 && G.sol.some((q) => D(x, z, q.x, q.z) < q.r + s.r + 0.6)) continue;
        put.push([x, z]);
        const sc = lerp(s.s[0], s.s[1], r()), h = s.flo ? Math.max(raw(x, z), w.wl) : raw(x, z), ry = s.grid ? (r() < 0.5 ? 0 : Math.PI) : s.face ? Math.atan2(wd(s.face[0], x), wd(s.face[1], z)) : s.m === "nagaya" || s.m === "kanban" || s.m === "neon" ? (x > 0 ? -1.57 : 1.57) : r() * 6.28;
        d.push(x, (s.y || 0) + h + (s.y ? r() * 3 * (s.y > 1) : 0), z, ry, sc, sc, sc, s.sway || 0, s.tilt ? (r() - 0.5) * s.tilt : 0, s.tilt ? (r() - 0.5) * s.tilt : 0, 0, s.al || 1);
        if (s.r) G.sol.push({ x, z, r: s.r * sc, y: h });
        if (s.glow) G.glows.push({ x, z, y: h + s.glow[4] * sc, g: s.glow });
        i++;
      }
      G.stat.push({ m: s.m, src: new Float32Array(d), buf: E.vbo(new Float32Array(12), E.gl.DYNAMIC_DRAW), n: 0, mat: s.mat });
    }
    if (w.fall) { fall = { m: w.fall, d: [], buf: E.vbo(new Float32Array(12), E.gl.DYNAMIC_DRAW) }; for (let i = 0; i < (w.fall === "ha" ? 90 : 220); i++) fall.d.push([Math.random() * 40, Math.random() * 18, Math.random() * 40, Math.random() * 6]); } else fall = null;
    // 線路
    if (id === "suzuki") { const d = []; for (let z = 0; z < L; z += 4) d.push(0, 0.02 + 0, z, 0, 1, 1, 1, 0, 0, 0, 0, 1); for (let i = 0; i < d.length; i += 12) d[i + 1] = ground(0, d[i + 2]); G.stat.push({ m: "rail", src: new Float32Array(d), buf: E.vbo(new Float32Array(12), E.gl.DYNAMIC_DRAW), n: 0 }); }
    // 部屋の本棚には、持ち帰った物が並ぶ
    if (id === "heya") st.fx.forEach((f) => { const i = FX.indexOf(f), [m, s] = DOOR[FROM[i]]; th.push({ m, s: s * 0.24, x: -1.45 + (i % 3) * 0.85, z: -2.42, y: 0.15 + (i / 3 | 0) * 0.74, r: 0, al: 1, ry: 0.3, ph: 0, hop: 0, sq: 0 }); });
    const [x, z, ry] = at || w.start; Object.assign(P, { x, z, vx: 0, vz: 0, vy: 0, y: ground(x, z), ry: ry || 0, air: false, lie: 0 });
    if (id === "heya") P.fx = null;
    cam.yaw = id === "saigo" || id === "nagato" ? 0 : cam.yaw; if (id === "heya") cam.yaw = 0.5; if (id === "saigo") cam.yaw = 0;
    if (w.pi && Math.random() < w.pi) { const a = Math.random() * 6.28; piE = { m: "pi", x: x + Math.cos(a) * 32, z: z + Math.sin(a) * 32, s: 1, r: 0, al: 1, ry: 0, ph: 0, hop: 0, sq: 0, b: "pi" }; th.push(piE); }
    if (FROM.includes(id) || id === "yume") if (Math.random() < 0.4) ev = { at: 12 + Math.random() * 40, k: ["ookii", "isu", "terebi", "inv", "gyoretsu", "mango"][Math.random() * 6 | 0] };
    post.pix = w.pix || 0; post.sat = w.sat; cx = 1e9; camSnap(); Snd.music(w.music, w.rev); near = null;
  }
  G.go = (id, at) => { if (trans) return; Snd.play("go"); trans = { t: 0, id, at, k: "warp" }; };
  G.sleep = () => { if (trans) return; P.x = -1.85; P.z = 0.7; P.ry = 0; P.lie = 1; Snd.play("ring"); trans = { t: 0, id: "yume", k: "sleep" }; };
  const wake = () => { if (trans || G.id === "heya" || ending) return; Snd.play("wake"); trans = { t: 0, id: "heya", k: "wake" }; };
  G.tram = () => { const o = FROM.filter((w) => w !== "suzuki"); G.go(o[Math.random() * o.length | 0]); };
  function get(t) { t.done = true; if (!st.fx.includes(t.fx)) st.fx.push(t.fx); save(); setFx(t.fx); Snd.play("get"); burst(P.x, P.y + 1, P.z, [1, 0.9, 0.6], 40, 4); P.sq = 1; dots(); }
  function setFx(f) { if (P.fx === f) return; P.fx = f; Snd.play("change"); burst(P.x, P.y + 0.6, P.z, [1, 1, 1], 14, 2.4); P.sq = 1; if (P.sc > 1.5) P.sc = 1; big = 1; }
  let big = 1;
  function burst(x, y, z, c, n, v, g = 5, life = 1) { const p = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.acos(1 - 2 * Math.random()), q = v * (0.5 + Math.random() * 0.6); p.push([x, y, z, Math.cos(a) * Math.sin(b) * q, Math.cos(b) * q, Math.sin(a) * Math.sin(b) * q]); } parts.push({ p, c, g, t: 0, life, buf: E.vbo(new Float32Array(n * 12), E.gl.DYNAMIC_DRAW), s: 0.16 }); if (parts.length > 9) E.gl.deleteBuffer(parts.shift().buf); }

  // ---- 変わった姿の力 ----
  function power() {
    if (P.cool > 0 || !P.fx) { P.vy = Math.max(P.vy, 0); if (!P.air) { P.sq = 1; Snd.play("voice", 72); } return; }
    P.cool = 0.9; const f = P.fx;
    if (f === "koori") { P.boost = 1.1; Snd.play("ring"); burst(P.x, P.y + 0.4, P.z, [0.8, 0.95, 1], 24, 3); }
    else if (f === "taka") { call.v = 7; Snd.play("whistle"); }
    else if (f === "hasu") { if (!P.air || P.y - ground(P.x, P.z) < 7) { P.vy = 9.5; P.air = true; P.cool = 0.35; Snd.play("jump"); } }
    else if (f === "mango") { big = big === 1 ? 3.6 : 1; Snd.play("jump"); }
    else if (f === "kesshou") { Snd.play("ring"); far.v = 5; burst(P.x, P.y + 1, P.z, [0.8, 0.9, 1], 40, 7, 0, 1.4); }
    else if (f === "ao") { P.glow = 1; Snd.play("ring"); }
    else if (f === "honoo") { P.boost = 1.6; Snd.play("zip"); }
    else if (f === "hyoshi") { Snd.play("clack"); freeze.v = freeze.v > 0 ? 0 : 8; }
    else if (f === "kin") { P.spin = 1; far.v = 7; Snd.play("zip"); for (const e of G.ents) if (e.b && dist(e, P) < 9) { e.kx = wd(e.x, P.x) * 2; e.kz = wd(e.z, P.z) * 2; e.kt = 0.7; } }
    else if (f === "bomb") { P.cool = 3; Snd.play("boom"); post.inv = 1; P.vy = 19; P.air = true; burst(P.x, P.y + 0.6, P.z, [1, 0.6, 0.2], 90, 15, 8, 1.8); for (const e of G.ents) if (e.b) { e.vy = 6 + Math.random() * 6; } }
    else if (f === "obake") { Snd.play("pyu"); if (G.id !== "yume") { trans = { t: 0, id: "yume", k: "sink" }; } }
    else if (f === "boushi") { P.cool = 0.5; Snd.play("pyu"); const a = Math.random() * 6.28, d = 8 + Math.random() * 12, x = P.x + Math.sin(cam.yaw + Math.PI) * -d + Math.cos(a) * 9, z = P.z - Math.cos(cam.yaw) * d + Math.sin(a) * 9; setTimeout(() => { if (!G.env) return; const c = [[1, 0.5, 0.4], [0.5, 0.8, 1], [1, 0.85, 0.4], [0.8, 0.6, 1], [0.6, 1, 0.7]][Math.random() * 5 | 0]; burst(x, P.y + 13 + Math.random() * 5, z, c, 110, 8, 2.4, 2.4); Snd.play("boom"); }, 850); }
  }
  function act() {
    if (G.mode === "menu") return menu(false);
    if (G.mode !== "play" || trans || ending) return;
    if (near) {
      const t = near; t.sq = 1; t.hop = 1; if (t.v) Snd.play("voice", t.v);
      if (t.fx) return t.done ? setFx(t.fx) : get(t);
      if (t.act) return t.act(G);
      return;
    }
    power();
  }

  // ---- 操作 ----
  const key = {}, joy = { x: 0, y: 0, id: null }, drag = { id: null };
  const mv = () => { let x = (key.r ? 1 : 0) - (key.l ? 1 : 0) + joy.x, y = (key.u ? 1 : 0) - (key.d ? 1 : 0) + joy.y; const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };
  const K = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = K[e.code]; Snd.start(); document.body.classList.add("kb");
    if (k) { e.preventDefault(); if (G.mode === "menu" && !e.repeat) return pick(k === "r" || k === "d" ? 1 : -1); key[k] = 1; }
    else if (["Space", "Enter", "KeyZ"].includes(e.code)) { e.preventDefault(); if (!e.repeat) act(); }
    else if (["KeyE", "KeyC", "KeyX", "Escape"].includes(e.code) && !e.repeat) menu(G.mode !== "menu");
    else if (e.code === "KeyQ") key.q = 1;
  });
  addEventListener("keyup", (e) => { const k = K[e.code]; if (k) key[k] = 0; if (e.code === "KeyQ") key.q = 0; });
  addEventListener("blur", () => { for (const k in key) key[k] = 0; });
  const cv = $("c"), jb = $("joy"), jk = $("knob");
  cv.addEventListener("pointerdown", (e) => {
    Snd.start(); cv.setPointerCapture(e.pointerId);
    if (G.mode === "menu") { drag.id = e.pointerId; drag.x = drag.sx = e.clientX; return; }
    if (e.pointerType !== "mouse" && e.clientX < innerWidth * 0.55 && joy.id === null) { joy.id = e.pointerId; joy.cx = e.clientX; joy.cy = e.clientY; jb.style.cssText = `left:${e.clientX - 60}px;top:${e.clientY - 60}px;display:block`; jk.style.transform = ""; }
    else { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.m = 0; }
  });
  cv.addEventListener("pointermove", (e) => {
    if (e.pointerId === joy.id) { let x = (e.clientX - joy.cx) / 48, y = (joy.cy - e.clientY) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; jk.style.transform = `translate(${x * 42}px,${-y * 42}px)`; }
    else if (e.pointerId === drag.id && G.mode === "play") { cam.yaw -= (e.clientX - drag.x) * 0.006; cam.pitch = clamp(cam.pitch + (e.clientY - drag.y) * 0.004, 0.12, 1.1); drag.m += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; }
  });
  const up = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; jb.style.display = "none"; } if (e.pointerId === drag.id) { if (G.mode === "menu") { const d = e.clientX - drag.sx; d > 30 ? pick(-1) : d < -30 ? pick(1) : pick(1); } else if (e.type === "pointerup" && drag.m < 6 && e.pointerType === "mouse") act(); drag.id = null; } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", (e) => e.preventDefault());
  const press = (id, on, off) => { const b = $(id); b.addEventListener("pointerdown", (e) => { e.preventDefault(); Snd.start(); on(); }); if (off) for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, off); b.addEventListener("click", (e) => { if (e.detail === 0) { on(); if (off) setTimeout(off, 1100); } }); };
  press("bA", act); press("bM", () => menu(G.mode !== "menu")); press("bQ", () => (key.q = 1), () => (key.q = 0));

  // ---- 着がえ: きーの前へ回りこんで、左右でえらぶ ----
  function dots() { $("dots").innerHTML = [null, ...FX].map((f) => `<i class="${f && !st.fx.includes(f) ? "" : "have"} ${P.fx === f ? "on" : ""}"></i>`).join(""); }
  function menu(on) { if (on && (G.mode !== "play" || trans || ending || G.id === "heya")) return; if (!on && G.mode !== "menu") return; G.mode = on ? "menu" : "play"; document.body.classList.toggle("menu", on); dots(); }
  function pick(d) { const o = [null, ...FX.filter((f) => st.fx.includes(f))]; setFx(o[(o.indexOf(P.fx) + d + o.length) % o.length]); dots(); }

  // ---- 住人のふるまい ----
  function behave(t, dt) {
    const L = G.env.L, d = dist(t, P); t.sq = Math.max(0, t.sq - dt * 2.4); t.hop = Math.max(0, t.hop - dt * 1.6);
    if (t.spin) t.ry += dt * t.spin;
    if (t.vy !== undefined) { t.jy = (t.jy || 0) + t.vy * dt; t.vy -= 14 * dt; if (t.jy <= 0) { t.jy = 0; t.vy = undefined; } }
    if (t.kt > 0) { t.kt -= dt; t.x += t.kx * dt; t.z += t.kz * dt; t.ry += dt * 9; return; }
    if (freeze.v > 0 && t.b) return;
    const T = (t.tt = (t.tt || t.ph * 3) + dt), to = (x, z, v) => { const a = Math.atan2(wd(x, t.x), wd(z, t.z)); t.ry = turn(t.ry, a, Math.min(1, dt * 6)); t.x += Math.sin(t.ry) * v * dt; t.z += Math.cos(t.ry) * v * dt; t.walk = (t.walk || 0) + v * dt; };
    if (call.v > 0 && ["idle", "flee", "film", "march", "nest"].includes(t.b) && d < 40 && d > 2.6) { to(P.x, P.z, 4); return; }
    switch (t.b) {
      case "idle": case "nest": if (d < 7) t.ry = turn(t.ry, Math.atan2(wd(P.x, t.x), wd(P.z, t.z)), dt * 3); if (Math.random() < dt * 0.12) t.hop = 1; break;
      case "film": if (d > 9 && d < 34) to(P.x, P.z, 2.6); else t.ry = turn(t.ry, Math.atan2(wd(P.x, t.x), wd(P.z, t.z)), dt * 4); break;
      case "flee": if (d < 8 && P.fx !== "kesshou") to(t.x + wd(t.x, P.x) * 3 + Math.sin(T * 5) * 6, t.z + wd(t.z, P.z) * 3 + Math.cos(T * 4) * 6, 8.4); else if (d < 26) { t.ry += Math.sin(T * 2) * dt * 3; if (Math.random() < dt) t.hop = 1; } else to(P.x, P.z, 5); break;
      case "roll": { const v = 2 + t.k * 0.5; if (t.k % 2) { t.x = 10 + t.k * 12 + Math.sin(T * 0.2) * 3; t.z = (T * v) % L; t.ry = 0; } else { t.z = -8 + t.k * 14; t.x = (T * v) % L; t.ry = Math.PI / 2; } break; }
      case "tram": t.z = (T * 5.4) % L; t.ry = 0; break;
      case "race": { const v = 15 + t.k * 2.4; t.z = (-T * v) % L; t.x = -2.4 + t.k * 2.4 + Math.sin(T * 0.7 + t.k) * 0.5; t.ry = Math.PI; if (d < 1.7 && !P.air && P.fx !== "obake") { P.vy = 8; P.air = true; Snd.play("jump"); } break; }
      case "march": t.x = ((T * 0) + G.t * 1.7 - t.k * 1.9) % L; t.z = 5.2; t.ry = Math.PI / 2; t.walk = G.t * 1.7 + t.k; break;
      case "lift": t.y = 1.2 + (Math.sin(T * 0.35 + t.k * 1.7) * 0.5 + 0.5) * 11; break;
      case "swan": { const a = T * 0.16 + t.k * 1.26, R = 15 + t.k * 4; t.x = Math.cos(a) * R - 6; t.z = -30 + Math.sin(a) * R; t.ry = -a; if (d < 2.2 && P.fx !== "obake") { P.x += wd(P.x, t.x) * dt * 3; P.z += wd(P.z, t.z) * dt * 3; } break; }
      case "float": t.x = t.hx + Math.sin(T * 0.5) * 5; t.z = t.hz + Math.cos(T * 0.37) * 5; t.y = 0.6 + Math.sin(T) * 0.4; t.ry = Math.sin(T * 0.5) * 2; break;
      case "padre": { if (d < 15 && P.fx !== "kesshou" && P.fx !== "obake" && !trans) { to(P.x, P.z, 3.1); if (d < 1.9) { Snd.play("clack"); P.fx = null; G.go("hako"); } } else { t.ry += dt * 0.12; t.x += Math.sin(t.ry) * 1.9 * dt; t.z += Math.cos(t.ry) * 1.9 * dt; } t.cl = (t.cl || 0) - dt; if (t.cl < 0 && d < 40) { t.cl = 3.6; Snd.play("clack"); } break; }
      case "pi": if (P.fx === "kesshou" || trans) { t.ry += dt; break; } if (d < 17) { if (!t.saw) { t.saw = 1; Snd.play("pi"); t.hop = 1; } to(P.x, P.z, P.boost > 0 ? 4 : 4.7); if (d < 1.2 && P.y - ground(P.x, P.z) < 1.4) { Snd.play("pi"); P.fx = null; const o = FROM.filter((w) => w !== G.id); G.go(o[Math.random() * 12 % o.length | 0]); } } else { t.saw = 0; to(t.x + Math.sin(T * 0.3) * 9, t.z + Math.cos(T * 0.23) * 9, 1.8); } break;
      case "giant": t.x += dt * 2.2; t.walk = (t.walk || 0) + dt * 0.8; break;
      case "parade": t.x = P0.x + G.t * 2.2 - t.t0 * 2.2 - t.k * (1.9 - t.k * 0.08) - 26; t.z = P0.z - 9; t.ry = Math.PI / 2; t.walk = G.t * 2 + t.k; break;
    }
  }
  const P0 = { x: 0, z: 0 };
  function event(k) {
    const mk = (o) => G.ents.push({ s: 1, r: 0, al: 1, ry: 0, ph: 0, hop: 0, sq: 0, ...o }); P0.x = P.x; P0.z = P.z;
    if (k === "ookii") mk({ m: "pi", s: 15, x: P.x - 30, z: P.z - 36, ry: Math.PI / 2, b: "giant" });
    else if (k === "isu") { mk({ m: "isu", x: P.x - 20, z: P.z - 5, ry: Math.PI / 2, b: "giant" }); }
    else if (k === "terebi") mk({ m: "terebi", s: 1.6, r: 1, x: P.x + 13, z: P.z - 9, act: () => G.go("x199"), mark: 3.1, glow: [0.6, 0.9, 1, 9, 1.3] });
    else if (k === "inv") post.inv = 2.2;
    else if (k === "gyoretsu") for (let i = 0; i < 9; i++) mk({ m: "matryo", s: 1.9 - i * 0.19, x: 0, z: 0, k: i, t0: G.t, b: "parade" });
    else if (k === "mango") for (let i = 0; i < 5; i++) setTimeout(() => burst(P.x + Math.random() * 8 - 4, P.y + 15, P.z + Math.random() * 8 - 4, [1, 0.65, 0.2], 26, 3, 6, 2.2), i * 700);
  }

  function camSnap() { const a = camAim(); cam.e = a.e; cam.t = a.t; }
  function camAim() {
    if (G.mode === "menu") { const s = P.sc; return { e: [P.x + Math.sin(P.ry) * 4.4 * s, P.y + 1.5 * s, P.z + Math.cos(P.ry) * 4.4 * s], t: [P.x, P.y + 0.55 * s, P.z] }; }
    if (ending) return { e: [P.x + 5, 3 + ending.t * 0.55, P.z + 11 + ending.t * 0.35], t: [P.x - 1 - ending.t * 0.55, 1.4 + ending.t * 1.1, P.z - 4 - ending.t * 0.5] };
    const d = (G.id === "heya" ? (innerHeight > innerWidth ? 11.5 : 8.6) : cam.d * (innerHeight > innerWidth ? 1.12 : 1)) * lerp(1, P.sc, 0.75) + (P.boost > 0 ? 1.5 : 0), c = Math.cos(cam.pitch), t = [P.x, P.y + 1.1 * P.sc, P.z];
    // 大きな物の中にカメラが入るときは、きーのほうへ寄る
    let e, k = 1;
    for (; k > 0.3; k -= 0.07) {
      e = [t[0] + Math.sin(cam.yaw) * c * d * k, t[1] + Math.sin(cam.pitch) * d * k, t[2] + Math.cos(cam.yaw) * c * d * k];
      const q = { x: e[0], z: e[2] }; if (G.sol.some((o) => o.r > 1.1 && dist(o, q) < o.r + 0.5)) continue;
      if (G.ents.some((o) => { if (o.hide || !(o.r > 1.8) || o.b) return false; if (!o.long) return dist(o, q) < o.r + 0.6; const a = wd(q.x, o.x), b = wd(q.z, o.z), l = a * Math.sin(o.ry) + b * Math.cos(o.ry), w = Math.abs(a * Math.cos(o.ry) - b * Math.sin(o.ry)); return Math.abs(l) < o.long && w < o.r + 0.4; })) continue;
      break;
    }
    e[1] = Math.max(e[1], ground(e[0], e[2]) + 0.7); return { e, t };
  }

  let stepD = 0;
  function update(dt) {
    G.t += dt; for (const o of [far, freeze, call]) o.v = Math.max(0, o.v - dt);
    post.inv = Math.max(0, post.inv - dt * 1.1); post.gray = lerp(post.gray, freeze.v > 0 ? 0.9 : 0, dt * 6); P.cool -= dt; P.boost -= dt; P.sq = Math.max(0, (P.sq || 0) - dt * 2.2); P.glow = Math.max(0, (P.glow || 0) - dt * 0.35); P.spin = Math.max(0, (P.spin || 0) - dt * 0.8);
    P.sc = lerp(P.sc, P.fx === "mango" ? 0.42 * big : 1, Math.min(1, dt * 5));
    const free = G.mode === "play" && !trans && !ending, [ix, iy] = free ? mv() : [0, 0], m = Math.hypot(ix, iy), e = G.env;
    const wet = e.wl > raw(P.x, P.z) + 0.12 && !e.ice;
    let v = 5.2 * (P.fx === "honoo" ? 2.1 : P.fx === "koori" && (e.ice || wet || G.w.step === "snow") ? 1.55 : 1) * (P.boost > 0 ? 1.9 : 1) * lerp(1, P.sc, 0.45) * (wet && P.fx !== "koori" ? 0.78 : 1);
    if (G.id === "heya") v = 3.6;
    const slide = P.fx === "honoo" ? 3 : P.fx === "koori" ? 2.2 : 11, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    const tx = (ix * c - iy * s) * v, tz = (-ix * s - iy * c) * v; P.vx = lerp(P.vx, tx, Math.min(1, dt * slide)); P.vz = lerp(P.vz, tz, Math.min(1, dt * slide));
    if (P.boost > 0 && m < 0.1) { P.vx = Math.sin(P.ry) * v; P.vz = Math.cos(P.ry) * v; }
    P.x += P.vx * dt; P.z += P.vz * dt; const sp = Math.hypot(P.vx, P.vz); if (sp > 0.4) P.ry = turn(P.ry, Math.atan2(P.vx, P.vz), Math.min(1, dt * 10));
    idle = sp > 0.3 ? 0 : idle + dt; if (m > 0.1 && Math.abs(ix) > 0.25 && drag.id === null && G.id !== "heya") cam.yaw -= ix * dt * 0.55;
    // ぶつかる
    if (P.fx !== "obake") {
      const hit = (x, z, r, y = 0) => { const dx = wd(P.x, x), dz = wd(P.z, z), l = Math.hypot(dx, dz), q = r + 0.55 * P.sc; if (l < q && l > 0.001 && P.y < y + 3.2) { P.x += dx / l * (q - l); P.z += dz / l * (q - l); } };
      for (const o of G.sol) if (Math.abs(wd(P.x, o.x)) < 9) hit(o.x, o.z, o.r, o.y);
      for (const t of G.ents) if (t.r && !t.hide) { if (t.long) for (let q = -t.long; q <= t.long; q += 3) hit(t.x + Math.sin(t.ry) * q, t.z + Math.cos(t.ry) * q, t.r, 1); else if ((t.y || 0) < 3) hit(t.x, t.z, t.r * (t.fx || t.door ? 1 : t.s), 1); }
    }
    if (G.w.box) { P.x = clamp(P.x, -G.w.box, G.w.box); P.z = clamp(P.z, -G.w.box, G.w.box); }
    if (G.id === "heya" && G.mode === "play") { const l = Math.hypot(P.x, P.z), q = st.fx.length >= 12 ? 13 : 11; if (l > q) { P.x *= q / l; P.z *= q / l; } }
    const gy = G.id === "heya" && Math.max(Math.abs(P.x), Math.abs(P.z)) < 3 ? 0.06 : ground(P.x, P.z) - (wet ? 0.12 : 0);
    if (P.air) { P.vy -= (P.fx === "hasu" ? (P.vy < 0 ? 4.4 : 15) : P.vy < -1 ? 13 : 16) * dt; if (P.fx === "hasu") P.vy = Math.max(P.vy, -2.4); P.y += P.vy * dt; if (P.y <= gy) { P.y = gy; P.air = false; P.sq = 1; Snd.play("step", G.w.step); } } else P.y = lerp(P.y, gy + (P.fx === "obake" ? 0.35 + Math.sin(G.t * 2) * 0.12 : 0), Math.min(1, dt * 14));
    P.wob += sp * dt; stepD += sp * dt; if (stepD > 1.55 && !P.air) { stepD = 0; if (P.fx !== "obake" && P.fx !== "honoo") Snd.play("step", wet ? "water" : e.ice && raw(P.x, P.z) < e.wl ? "hard" : G.w.step); if (wet) burst(P.x, e.wl, P.z, [0.95, 0.97, 1], 5, 1.3, 5, 0.5); }
    if (P.fx === "honoo" && sp > 6 && Math.random() < dt * 24) burst(P.x - Math.sin(P.ry), P.y + 0.3, P.z - Math.cos(P.ry), [1, 0.5, 0.15], 4, 1.5, -2, 0.5);
    // 住人
    near = null; let nd = 1e9;
    for (const t of G.ents) { behave(t, dt); if (t.hide || t === piE) continue; const d = dist(t, P); if (t.act || t.fx || t.v) { const r = (t.near || 1.9 + t.r * (t.fx || t.door ? 1 : t.s)) + 0.35; if (d < r && d - r < nd) { nd = d - r; near = t; } } }
    if (ev) { ev.at -= dt; if (ev.at < 0 && free) { event(ev.k); ev = null; } }
    if (key.q && free && G.id !== "heya") { held += dt; if (held > 0.9) { held = 0; key.q = 0; wake(); } } else held = 0;
    if (G.id === "saigo") saigo(dt);
    for (const b of parts) { b.t += dt; for (const p of b.p) { p[0] += p[3] * dt; p[1] += p[4] * dt; p[2] += p[5] * dt; p[4] -= b.g * dt; const k = 1 - dt * 0.9; p[3] *= k; p[4] *= k; p[5] *= k; } }
    parts = parts.filter((b) => b.t < b.life || (E.gl.deleteBuffer(b.buf), false));
    if (fall) for (const f of fall.d) { f[1] -= dt * (fall.m === "ha" ? 1.1 : 1.9); if (f[1] < 0) f[1] += 18; }
    // 移り変わり
    if (trans) {
      trans.t += dt; const D = trans.k === "sleep" ? 1.6 : trans.k === "sink" ? 1 : 0.95, u = trans.t / D;
      if (!trans.sw) {
        post.fade = clamp(u * 1.25 - 0.2, 0, 1); post.warp = trans.k === "warp" ? u * u * 1.1 : 0; post.fc = trans.k === "sleep" ? [0.04, 0.05, 0.12] : trans.k === "warp" ? G.env.hor : [1, 1, 1]; if (trans.k === "sink") P.y -= dt * 2.4;
        if (u >= 1) { const q = trans; load(q.id, q.at); if (q.k === "warp") post.fc = G.env.hor; trans = { ...q, sw: 1, t: 0 }; }
      } else { post.fade = clamp(1 - u, 0, 1); post.warp = trans.k === "warp" ? (1 - u) ** 2 * 0.9 : 0; if (u >= 1) { post.fade = post.warp = 0; trans = null; } }
    } else if (!ending) post.fade = Math.max(0, post.fade - dt * 0.8);
    const a = camAim(), k = 1 - Math.exp(-dt * (ending ? 1.1 : 7)); cam.e = mix3(cam.e, a.e, k); cam.t = mix3(cam.t, a.t, k);
  }

  // ---- 最後の道: 白い場所から、少しずつ夜へ ----
  function saigo(dt) {
    const k = clamp(-P.z / 150, 0, 1), a = WORLD.saigo, b = WORLD.lake, e = G.env, s = k * k * (3 - 2 * k);
    for (const c of ["top", "hor", "bot"]) e[c] = mix3(hex(a[c]), hex(b[c]), s); e.sunC = mix3(hex(a.sunC).map((v) => v * 0.5), hex(b.sunC).map((v) => v * 0.6), s); e.skyP = [s * 1.1, 0.21 * clamp(k * 1.6 - 0.4, 0, 1), s > 0.05 ? 1.05 * s : 0, 0]; e.g1 = mix3(hex(a.g1), hex(b.g1), s); e.gloss = 0.4 * (1 - s) + 0.1;
    P.x = clamp(P.x, -9, 9); P.z = Math.min(P.z, 6);
    for (const t of G.ents) if (t.way !== undefined && !t.lit && P.z < t.z + 5) { t.lit = 1; Snd.play("ring"); burst(t.x, 2.4, t.z, [1, 0.85, 0.5], 26, 2.6, 0.5, 1.6); }
    if (!ending && P.z < -167) { ending = { t: 0 }; menu(false); }
    if (ending) { ending.t += dt; P.vx *= 0.9; P.vz *= 0.9; P.ry = turn(P.ry, Math.PI, dt * 2); post.fc = [1, 1, 1]; post.fade = clamp((ending.t - 17) / 5, 0, 1); if (ending.t > 23) { st.end++; save(); ending = null; load("heya"); post.fade = 1; } }
  }

  // ---- 描く ----
  function kiDraw(dyn) {
    const t = G.t, s = P.sc, sp = Math.hypot(P.vx, P.vz), q = P.sq || 0, w = sp > 0.3 && !P.air ? Math.abs(Math.sin(P.wob * 2.1)) : 0, br = Math.sin(t * 1.9) * 0.015, f = P.fx;
    const pinch = held > 0 ? 0.25 + Math.sin(t * 34) * 0.05 : 0, sy = (1 + br - Math.sin(q * 3.14 * 1.5) * q * 0.32 + (P.air ? clamp(P.vy * 0.025, -0.12, 0.2) : 0) - pinch) * (P.lie ? 0.86 : 1), sx = 1 / Math.sqrt(Math.max(0.3, sy));
    const car = f === "honoo", y = P.y + (w * 0.13 + (car ? 0.75 : 0) + (P.lie ? 0.34 : 0)) * s, ry = P.ry + (f === "kin" ? -t * (1.6 + (P.spin || 0) * 18) : 0), rz = car ? 0 : Math.sin(P.wob * 2.1) * 0.07 * (w > 0 ? 1 : 0);
    let mat = 0, tint = [0, 0, 0, 0], em = 0, al = 1;
    if (f === "koori") { mat = 1; tint = [0.75, 0.93, 1, 0.45]; } if (f === "kesshou") { mat = 1; tint = [0.9, 0.96, 1, 0.75]; al = 0.72; } if (f === "ao") { tint = [0.2, 0.7, 1, 0.75]; em = 0.7 + Math.sin(t * 2) * 0.15; } if (f === "mango") tint = [1, 0.62, 0.16, 0.6]; if (f === "kin") tint = [1, 0.72, 0.2, 0.5]; if (f === "obake") { tint = [1, 1, 1, 0.5]; al = 0.55; em = 0.35; }
    const put = (m, o = {}) => dyn.push({ m, nf: 1, d: F12(P.x, o.y ?? y, P.z, o.ry ?? ry, s * (o.sx ?? sx), s * (o.sy ?? sy), s * (o.sx ?? sx), 0, 0, rz, o.em || 0, o.al ?? 1), mat: o.mat || 0, tint: o.tint });
    put("ki", { mat, tint, em, al });
    if (f === "koori") put("f_koori", { mat: 1 }); if (f === "taka") put("f_taka"); if (f === "hasu") put("f_hasu"); if (f === "mango") put("f_mango"); if (f === "hyoshi") put("f_hyoshi"); if (f === "kin") put("f_kin", { ry: t * 1.5 }); if (f === "bomb") put("f_bomb"); if (f === "boushi") put("f_boushi"); if (car) put("bogicar", { y: P.y + 0.02, sx: 1, sy: 1 });
  }
  // 霧の向こうの物は、はじめから送らない
  function cull(R) {
    if (Math.hypot(P.x - cx, P.z - cz) < 5 && R === cr) return; cx = P.x; cz = P.z; cr = R; const gl = E.gl;
    for (const s of G.stat) { const o = new Float32Array(s.src.length); let n = 0; for (let i = 0; i < s.src.length; i += 12) { const a = wd(s.src[i], P.x), b = wd(s.src[i + 2], P.z); if (a * a + b * b < R * R) o.set(s.src.subarray(i, i + 12), 12 * n++); } s.n = n; gl.bindBuffer(gl.ARRAY_BUFFER, s.buf); gl.bufferData(gl.ARRAY_BUFFER, o.subarray(0, Math.max(12, n * 12)), gl.DYNAMIC_DRAW); }
  }
  function draw() {
    cull(G.env.fog[1] * (far.v > 0 ? 1.6 : 1) + 13); const dyn = [], stat = [...G.stat], lights = [], e = G.env, fg = [e.fog[0] * (far.v > 0 ? 1.9 : 1), e.fog[1] * (far.v > 0 ? 1.6 : 1)];
    for (const t of G.ents) {
      if (t.hide) continue; const d = dist(t, P), R = fg[1] + 12 + (t.long || 0) + (t.m === "chikyu" ? 80 : t.s * 2); if (d > R) continue;
      const h = t.y !== undefined ? t.y + (t.flo ? Math.sin(G.t * 1.1 + t.ph) * 0.12 : 0) : ground(t.x, t.z) + (t.flo ? Math.sin(G.t * 1.1 + t.ph) * 0.1 : 0) + (t.y0 || 0);
      const w = t.walk ? Math.abs(Math.sin(t.walk * (t.b === "giant" ? 1.4 : 2.4))) * 0.16 * (t.m === "isu" ? 0 : t.s) : 0, sy = 1 - Math.sin(t.sq * 4.7) * t.sq * 0.25, y = h + Math.sin(Math.min(1, t.hop) * 3.14) * 0.6 + w + (t.jy || 0);
      const sw = t.b === "nest" ? 1 + Math.sin(G.t * 0.6) * 0.25 : 1;
      dyn.push({ m: t.m, d: F12(t.x, y, t.z, t.ry, t.s * sw / Math.sqrt(sy), t.s * sy * sw, t.s * sw / Math.sqrt(sy), 0, 0, t.m === "densha" ? Math.sin(G.t * 3) * 0.008 : 0, 0, t.al), mat: t.mat || 0 });
      if (t.top) dyn.push({ m: t.top.m, d: F12(t.x, y + 1.36 + Math.sin(G.t + t.ph) * 0.05 + 0.05, t.z, G.t * 0.25 + t.ph, t.top.s, t.top.s, t.top.s, 0, 0, 0, t.way !== undefined ? (t.lit ? 0.3 : 0) : 0, 1), mat: 0 });
      if (t.rider) dyn.push({ m: t.rider, d: F12(t.x, y + (t.m === "gondora" ? 0.5 : 0.72), t.z, t.ry, 0.8, 0.8, 0.8) });
      if (t.hat) dyn.push({ m: "f_boushi", d: F12(t.x, y + 0.98 * t.s, t.z, t.ry, 0.72, 0.72, 0.72) });
      if (t.glow && !(t.fx && t.done && t.m === "hana")) { const g = t.glow, p = t.fx && !t.done ? 1 + Math.sin(G.t * 2) * 0.25 : 0.8; lights.push({ x: P.x + wd(t.x, P.x), y: h + g[4], z: P.z + wd(t.z, P.z), r: g[3], c: [g[0] * p, g[1] * p, g[2] * p], d }); }
      if (t.door && G.id === "yume" && st.fx.includes(FX[FROM.indexOf(t.door)])) lights.push({ x: P.x + wd(t.x, P.x), y: 2.6, z: P.z + wd(t.z, P.z), r: 6, c: [0.7, 0.45, 0.15], d });
      if (t.lit) lights.push({ x: t.x, y: 2.6, z: t.z, r: 9, c: [1, 0.7, 0.3], d });
      if (t.steam && Math.random() < 0.12) burst(t.x + Math.random() * 3 - 1.5, 3.5, t.z + Math.random() * 3 - 1.5, [1, 1, 1], 2, 0.6, -1.6, 1.6);
      if (t.fx && !t.done && d < 60 && Math.random() < 0.05) burst(t.x, h + 1.5, t.z, [t.glow[0], t.glow[1], t.glow[2]], 2, 1.2, -1.2, 1.8);
    }
    for (const g of G.glows) { const d = dist(g, P); if (d < 26) lights.push({ x: P.x + wd(g.x, P.x), y: g.y, z: P.z + wd(g.z, P.z), r: g.g[3], c: g.g.slice(0, 3), d: d + 2 }); }
    if (P.fx === "ao") lights.push({ x: P.x, y: P.y + 1, z: P.z, r: 12 + P.glow * 26, c: [0.25, 0.7 + P.glow, 1.2 + P.glow], d: 0 });
    if (P.fx === "honoo") lights.push({ x: P.x, y: P.y + 0.6, z: P.z, r: 5, c: [0.9, 0.45, 0.1], d: 0 });
    lights.sort((a, b) => a.d - b.d); kiDraw(dyn);
    const mk = near || (G.id === "heya" && G.ents.find((t) => t.m === "futon")); // 部屋では、ふとんの印がいつも見える
    if (mk && G.mode === "play" && !trans && !ending) dyn.push({ m: "shirushi", nf: 1, tint: G.env.typ === 7 ? [0.94, 0.5, 0.2, 1] : undefined, d: F12(mk.x, (mk.y || (mk.y === 0 ? 0 : ground(mk.x, mk.z))) + (mk.mark || 2.4 * mk.s) + 0.25 + Math.sin(G.t * 4) * 0.12, mk.z, G.t * 2, 1, 1, 1, 0, 0, 0, 1) });
    for (const b of parts) { const d = new Float32Array(b.p.length * 12), k = (1 - b.t / b.life) * b.s; b.p.forEach((p, i) => d.set([p[0], p[1], p[2], 0, k, k, k, 0, 0, 0, 1, 1], i * 12)); const gl = E.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); stat.push({ m: "tsubu", buf: b.buf, n: b.p.length, air: 1, tint: [...b.c, 1] }); }
    if (fall) { const n = fall.d.length, d = new Float32Array(n * 12), m = fall.m; fall.d.forEach((f, i) => { const x = P.x - 20 + ((f[0] - P.x + Math.sin(G.t * 0.7 + f[3]) * 0.8) % 40 + 40) % 40, z = P.z - 20 + ((f[2] - P.z + G.t * 0.6) % 40 + 40) % 40, s = m === "ha" ? 1 : 0.07 + (i % 5) * 0.022; d.set([x, P.y - 2 + f[1], z, G.t + f[3], s, s, s, 0, m === "ha" ? G.t * 2 + f[3] : 0, m === "ha" ? G.t + f[3] : 0, 0, 1], i * 12); }); const gl = E.gl; gl.bindBuffer(gl.ARRAY_BUFFER, fall.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); stat.push({ m, buf: fall.buf, n, air: 1 }); }
    const heat = G.w.heat ? 0.006 + 0.004 * Math.sin(G.t * 1.3) : 0;
    E.render({ env: e, stat, dyn, cam, cen: [P.x, P.y, P.z], lights, fog: fg, time: G.t, post: { warp: post.warp + heat, fade: post.fade, fc: post.fc, inv: clamp(post.inv, 0, 1), gray: post.gray, pix: post.pix, sat: post.sat } });
  }

  // ---- 回す ----
  let last = 0, slow = 0, n = 0;
  function frame(ms) {
    if (!DEBUG || !G.stop) requestAnimationFrame(frame);
    const raw = ms - last, dt = clamp(raw / 1000, 0, 0.05); last = ms;
    try { update(dt); draw(); } catch (e) { console.error(e.message, e.stack); G.stop = 1; }
    if (!DEBUG && ++n > 90 && document.visibilityState === "visible") { slow = Math.max(0, slow + (raw > 26 && raw < 200 ? 1 : -0.5)); if (slow > 70 && E.scale > 0.45) { E.scale *= 0.8; slow = 0; } }
    $("ring").style.strokeDashoffset = 126 * (1 - Math.min(1, held / 0.9)); document.body.classList.toggle("awake", G.id === "heya");
  }
  document.addEventListener("visibilitychange", () => Snd.hush(document.visibilityState === "hidden" ? 0 : 0.8));
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); location.reload(); });
  load("heya"); dots();
  if (DEBUG) window.NE = { G, P, cam, st, post, load, step: (d) => update(d), draw, setFx, act, menu, key, E, event, get near() { return near; }, get trans() { return trans; }, get ending() { return ending; } };
  requestAnimationFrame(frame);
}
