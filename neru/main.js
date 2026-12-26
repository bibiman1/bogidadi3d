// 飛び出す絵本の舞台まわし: 歩く、調べる、演じる、場面をかえる。
"use strict";
const $ = (i) => document.getElementById(i);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)), mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const rnd = (s) => { let a = s | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const DEBUG = /[?&]debug/.test(location.search), SAVE = "bogidachi.neru.v1";
const st = { fx: [], flags: {}, end: 0 };
try { Object.assign(st, JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { /* 保存がなければ、はじめから */ }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { /* その回かぎり */ } };

let D = null, E = null;
const G = { id: "", sc: null, env: null, ents: [], scat: [], places: [], lights: [], t: 0, gen: 0, lock: 0, stage: null, quads: [], extra: null };
const P = { x: 0, y: 0, h: 0, vh: 0, vx: 0, vy: 0, dir: 0, step: 0, air: false, sq: 0, fx: null, sc: 1, big: 1, boost: 0, cool: 0, hide: false, spin: 0, glow: 0, hat: false, al: 1 };
const cam = { x: 0, y: 0, h: 0.9, d: 20, p: 0.56, yaw: 0, fov: 0.62, ty: 0, tp: 0, cine: null, k: 0, from: null };
const post = { warp: 0, fade: 1, fc: [1, 1, 1], inv: 0, gray: 0, pix: 0, sat: 1, dof: 0.8, zoomb: 0 };
let trans = null, near = null, parts = [], shakeA = 0, held = 0, calm = 0, freeze = 0, call = 0, pull = null;
const tall = () => innerHeight > innerWidth * 1.1;
const X3 = (x) => x * U, Z3 = (y) => y * U * ZS;
const FX = ["ic_kori", "ic_poppo", "ic_hasu", "ic_mango", "ic_nouhin", "ic_kaizu", "ic_fuda", "ic_ame", "ic_slice", "ic_ribbon", "ic_kaitou", "ic_ehagaki"];
const FROM = ["lake", "haihei", "kasumi", "banana", "suzuki", "takarabune", "noroi", "padre", "kinsei", "bomber", "keiji", "nagato"];

// ---- 置き場所の計算(端はつながっている) ----
const wd = (a, b, i) => { const L = G.env.L[i]; const d = a - b; return L ? d - L * Math.round(d / L) : d; };
const dx = (a, b) => wd(a.x, b.x, 0), dy = (a, b) => wd(a.y, b.y, 1), dist = (a, b) => Math.hypot(dx(a, b), dy(a, b));
function blocked(x, y) {
  const e = G.env; let inside = false;
  for (const p of G.places) {
    const qx = wd(x, p.x + p.w / 2, 0) + p.w / 2, qy = wd(y, p.y + p.h / 2, 1) + p.h / 2; if (p.rep && (qx < 0 || qx >= p.w) && qy > 0 && qy < p.d.gy + 6) return true; if (qx < 0 || qy < 0 || qx >= p.w || qy >= p.h) continue; inside = true;
    if (p.wall && p.wall.some((f) => qx > f[0] && qy > f[1] && qx < f[2] && qy < f[3])) return true; const o = p.open; if (o && (qx < o || qy < o || qx > p.w - o || qy > p.h - o)) continue;
    if (p.free && p.free.some((f) => qx > f[0] && qy > f[1] && qx < f[2] && qy < f[3])) continue;
    if (p.d.solid[(qy >> 3) * p.d.nx + (qx >> 3)] === "1") return true;
  }
  if (G.sc.room && !inside) return true;
  if (G.sc.bound) { const b = G.sc.bound; if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) return true; }
  for (const s of G.scat) if (s.r && Math.hypot(wd(x, s.x, 0), wd(y, s.y, 1)) < s.r) return true;
  for (const n of G.ents) if (n.r && !n.hide && Math.hypot(wd(x, n.x, 0), wd(y, n.y - 4, 1)) < n.r) return true;
  return false;
}
const spr = (name) => { for (const f of [G.sc && G.sc.sheet, "void"]) if (f && D.sheets[f] && D.sheets[f].p[name]) return [f + ".s", D.sheets[f].p[name]]; return null; };
function ent(o) { const r = spr(o.s); const e = { al: 1, sc: 1, h: 0, flip: 0, em: 0, ...o }; if (r) { e.t = r[0]; e.u = o.cell ? [r[1][0] + o.cell[0], r[1][1] + o.cell[1], o.cell[2], o.cell[3]] : r[1]; } G.ents.push(e); return e; }
const find = (id) => G.ents.find((e) => e.id === id);

// 指が画面の外でなくなっても、歩きっぱなし・戻るの押しっぱなしにしない
const resetStick = () => { for (const k in key) key[k] = 0; tp.id = null; tp.mode = null; P.kn = 0; G.path = null; joy.id = drag.id = null; joy.x = joy.y = 0; $("joy").style.display = "none"; held = 0; };
// ---- 歩けるところ: 入ってきた場所から歩いて行ける升目を塗っておく。はなれ小島に落ちたら、最後に立っていた場所へ戻す ----
let RC = null;
const fits = (x, y) => !(blocked(x - 7, y) || blocked(x + 7, y) || blocked(x, y - 5) || blocked(x, y + 2));
function reachMap() {
  const S = 8, [LX, LY] = G.env.L, b = G.sc.bound, p0 = G.places[0], seen = new Set(), q = [[Math.round(P.x / S), Math.round(P.y / S)]], ents = G.ents; G.ents = [];
  const nx = LX ? Math.round(LX / S) : 0, ny = LY ? Math.round(LY / S) : 0, wrap = (v, n) => (n ? ((v % n) + n) % n : v), K = (i, j) => wrap(i, nx) * 4096 + wrap(j, ny) + 2e6; let k = 0; seen.add(K(...q[0]));
  if (!fits(q[0][0] * S, q[0][1] * S)) { out: for (let r = 1; r < 9; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (fits((q[0][0] + a) * S, (q[0][1] + c) * S)) { q[0] = [q[0][0] + a, q[0][1] + c]; seen.add(K(...q[0])); break out; } }
  while (k < q.length && q.length < 70000) { const [i, j] = q[k++]; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = K(i + a, j + c); if (seen.has(n)) continue; if (!fits((i + a) * S, (j + c) * S)) continue; seen.add(n); q.push([i + a, j + c]); } }
  G.ents = ents; return { n: q.length, has: (x, y) => { const i = Math.floor(x / S), j = Math.floor(y / S); return seen.has(K(i, j)) || seen.has(K(i + 1, j)) || seen.has(K(i, j + 1)) || seen.has(K(i + 1, j + 1)); } };
}
// 粘土の舞台にあわせて、見えない壁をあけ、見えているものはふさぐ(場所の中の px)
const MASK = {
  "nagato.kansen": { free: [[36, 92, 990, 500]], wall: [[56, 176, 344, 396], [504, 196, 744, 384], [908, 280, 1024, 470], [122, 428, 306, 470], [28, 356, 56, 378], [354, 372, 382, 394], [62, 402, 88, 424], [462, 88, 500, 108]] },
  "nagato.hotou": { free: [[36, 104, 476, 306]], wall: [[52, 60, 168, 276], [338, 60, 450, 276], [250, 116, 290, 160]] },
  "banana.church": { free: [[210, 180, 270, 314], [26, 234, 454, 314]] },
  "padre.akichi": { free: [[0, 336, 640, 384]] },
  "kinsei.sancho": { free: [[0, 0, 82, 384], [262, 0, 640, 100], [0, 326, 640, 384], [462, 0, 640, 384]], wall: [[500, 212, 602, 278], [304, 156, 342, 184]] },
  "bomber.kichi": { free: [[470, 496, 710, 544]] },
  "kasumi.shore": { free: [[0, 526, 1024, 640]] },
  "noroi.drivein": { free: [[0, 408, 896, 448]] },
  "lake.lake": { free: [[0, 230, 480, 306]] },
};
async function load(id, at) {
  const sc = SC[id], gen = ++G.gen, want = ["void.s"], v = sc.env; G.loading = true;
  if (sc.sheet) want.push(sc.sheet + ".s"); if (v.base) want.push(v.base); for (const p of sc.places || []) { want.push(p.m + ".g"); if (D.places[p.m].wall) want.push(p.m + ".w"); } for (const b of [].concat(sc.need || [])) want.push(b);
  await Promise.all(want.map((w) => E.load(w, /^b_/.test(w)))); if (CS[id]) await clayLoad(id); if (gen !== G.gen) return; if (CE) CE.trim(["core", "fx", "chars", ...((CS[id] || {}).groups || [])]); E.drop(new Set(want));
  const [az, el] = v.sun; G.from = G.id; G.look = 0; G.id = id; G.sc = sc;
  G.env = { L: [0, 0], fog: [36, 84], curve: 0.0011, gloss: 0, bloom: 0.5, thr: 0.8, shK: 0.75, rays: 0, con: 1.06, wc: [0.2, 0.35, 0.6], sky: [0, 0, 0, 0], grade: [0.62, 0.62, 0.62], dof: 0.85, bk: G.sc.room ? 0.02 : 1, ...v, top: hex(v.top), hor: hex(v.hor), bot: hex(v.bot), sunC: hex(v.sunC).map((c) => c * v.sunK), amb: hex(v.ambC || 0xffffff).map((c) => c * v.amb), sunDir: [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)], skyP: v.sky || [0, 0, 0, 0] };
  G.ents = []; G.scat = []; G.lights = []; parts = []; G.stage = null; G.extra = null; pull = null; freeze = call = 0; cam.cine = null; cam.k = 0; P.hide = false; P.hat = false; P.carry = null; P.up = 0; P.kn = 0; P.lv = null; G.path = null; G.onLand = null; G.tapHook = null; G.gate = null; G.plats = []; G.balls = []; G.wet = 0; G.onWet = null; G.kab = null; G.dough = null; G.gd = null; G.idle = 0; G.next = null; G.upd2 = null; G.hintAt = null; G.shore = null; P.tint = null; G.bomOff = 0; P.al = 1; P.h = P.vh = 0; P.air = false; $("bub").innerHTML = ""; G.lock = 0; G.busy = 0; G.shot = null; viewR = null; { const v = $("view"); v.hidden = true; v.classList.remove("on", "clay"); } P.auto = null; P.slow = 0; P.sink = 0; P.spin = 0; P.boost = 0; G.falling = 0; G.holdFade = 0; post.inv = 0; post.zoomb = 0; RC = null; resetStick();
  G.places = (sc.places || []).map((p) => { const fx_ = MASK[p.m]; if (fx_) p = { ...p, free: [...(p.free || []), ...(fx_.free || [])], wall: fx_.wall }; const d = D.places[p.m]; return { x: -d.w / 2, y: -d.h / 2, w: d.w, h: d.h, d, ...p }; });
  for (const p of G.places) {
    const d = p.d, skip = p.skip || [];
    for (const c of d.cards) if (!skip.includes(c[0])) { const r = spr(c[0]); ent({ id: c[0], s: c[0], x: p.x + c[1], y: p.y + c[2], k: 3, dep: (p.dep ?? 46) * (r[1][2] > 120 ? 1 : 0.35), card: 1 }); }
    for (const q of d.ents) { if (!q.s || (q.id && /^(w_|dazai|wall|lure|chair_lur)/.test(q.id) && !q.s.startsWith("fg")) || skip.includes(q.id) || skip.includes(q.s)) { if (q.id && !skip.includes(q.id)) G.ents.push({ id: q.id, x: p.x + q.x, y: p.y + q.y, ghost: 1 }); continue; } const up = q.sy > 12 ? q.sy : 0; ent({ id: q.id, s: q.s, x: p.x + q.x, y: p.y + q.y + up, h: up * U * 0.8, al: q.op < 0.05 ? 0.62 : 1, sway: /pine|ginkgo|maple|yashi|tree/.test(q.s) ? 0.012 : 0 }); }
  }
  const [mx, my] = G.places[0] ? [G.places[0].x, G.places[0].y] : [0, 0]; G.o = [mx, my];
  if (sc.ents) for (const o of sc.ents()) ent({ ...o, x: mx + o.x, y: my + o.y });
  if (sc.scatter) { const r = rnd(id.length * 977 + id.charCodeAt(1) * 31), [LX, LY] = G.env.L; for (const s of sc.scatter) for (let i = 0, k = 0; i < s.n && k < s.n * 40; k++) { const x = (r() - 0.5) * LX, y = (r() - 0.5) * LY; if (G.places.some((p) => Math.abs(wd(x, p.x + p.w / 2, 0)) < p.w / 2 + (s.gap ?? 14) && Math.abs(wd(y, p.y + p.h / 2, 1)) < p.h / 2 + (s.gap ?? 14))) continue; if (s.road && Math.abs(x) < s.road) continue; if (G.scat.some((q) => Math.hypot(wd(x, q.x, 0), wd(y, q.y, 1)) < (s.sp || 34))) continue; const nm = [].concat(s.s)[(r() * [].concat(s.s).length) | 0], f = spr(nm); if (!f) break; G.scat.push({ s: nm, x, y, t: f[0], u: f[1], sc: lerp(s.sc ? s.sc[0] : 0.9, s.sc ? s.sc[1] : 1.15, r()), r: s.r || 0, sway: s.sway || 0, flip: r() < 0.5, glow: s.glow, h: s.h || 0, al: s.al || 1 }); i++; } }
  for (const l of sc.lights || []) G.lights.push({ ...l, x: mx + l.x, y: my + l.y });
  const pd = G.places[0] && G.places[0].d, s = at || sc.start || "", sp = Array.isArray(s) ? { x: s[0], y: s[1] } : (pd && pd.spawns[s]) || (pd && Object.values(pd.spawns)[0]) || { x: 0, y: 0 };
  P.x = mx + sp.x; P.y = my + sp.y; P.vx = P.vy = 0; P.dir = sc.face ?? 0; cam.yaw = 0; cam.ty = 0; cam.tp = 0; post.pix = sc.pix || 0; post.sat = v.sat || 1.06; post.zoomb = 0;
  if (sc.enter) sc.enter(); G.spawned = { x: P.x, y: P.y }; G.t0 = G.t; camSnap(); P.safe = [P.x, P.y]; keepAt(); Snd.music(sc.music, sc.rev ?? 0.35); near = null; G.loading = false; document.body.classList.toggle("home", id === "yume"); document.body.classList.toggle("movie", G.lock > 0); document.body.classList.toggle("staged", !!G.stage);
}

// ---- 演出の道具 ----
const alive = (g) => { if (g !== G.gen) throw 0; };
const wait = (s) => { const g = G.gen; return new Promise((r, j) => G_wait.push([G.t + s, r, j, g])).then(() => { if (g !== G.gen) throw 0; }); }, G_wait = [];
function say(who, text, s = 1.8) { const e = typeof who === "string" ? (who === "ki" ? P : find(who)) : who; if (!e) return; const b = document.createElement("div"); b.textContent = text; b.className = "b"; b.e = e; b.end = G.t + s; $("bub").append(b); Snd.play("voice", e === P ? 76 : 60 + ((text.length * 5) % 14)); return wait(s); }
let viewR = null;
// 一枚絵: 原作の絵を、うしろに光をにじませて大きく見せる
function view(name, o = {}) {
  if (CE) { const l = [].concat(name), F = typeof FILM !== "undefined" && FILM[l[0]]; if (F || CS[l[0]]) return clayView(F ? [F[0]] : l.filter((n) => CS[n]), F ? { ...o, ms: F[1] * 1000, n: l.length, film: 1 } : o); }
  return new Promise((res) => {
    const v = $("view"), list = [].concat(name); let i = 0; G.lock++; v.hidden = false; void v.offsetWidth; v.classList.add("on");
    const show = () => { const u = `url(../a/v/${list[i]}.webp?v=34)`; $("vb").style.backgroundImage = u; const f = $("vf"); f.style.backgroundImage = u; f.classList.remove("z"); void f.offsetWidth; if (!o.ms) f.classList.add("z"); f.classList.toggle("tallp", !!o.tall); if (o.snd) Snd.play(o.snd); };
    const end = () => { clearInterval(tm); viewR = null; v.classList.remove("on"); setTimeout(() => { if (!viewR) v.hidden = true; }, 500); G.lock = Math.max(0, G.lock - 1); res(); };
    let tm = 0; show(); if (o.ms) tm = setInterval(() => { if (++i >= list.length) end(); else { show(); if (o.each) o.each(i); } }, o.ms);
    viewR = () => { if (o.hold) return; if (o.ms) return end(); Snd.play("page"); if (++i >= list.length) end(); else show(); }; Snd.play("page");
  });
}
// 粘土の一枚。読めていれば、ぱっと切りかえる。さわれば、すぐ次へ
function clayView(list, o) {
  return new Promise((res) => {
    const g = G.gen, v = $("view"); G.lock++; let i = 0, tm = 0, done = 0, k = 0; Promise.all(list.map((n) => clayLoad(n))).catch(() => {}).then(() => {
      if (g !== G.gen) return; v.hidden = false; v.classList.add("clay"); void v.offsetWidth; v.classList.add("on");
      const show = () => { G.shot = { n: list[i], t0: G.t, gen: g, cut: !o.hold || i === 0 }; }, end = () => { if (done) return; done = 1; clearInterval(tm); viewR = null; if (!o.hold) G.shot = null; v.classList.remove("on"); v.classList.remove("clay"); v.hidden = true; G.lock = Math.max(0, G.lock - 1); res(); }; show();
      if (o.film && o.each) tm = setInterval(() => { if (g !== G.gen) return clearInterval(tm); if (++k < o.n) o.each(k); }, o.ms / o.n); if (o.ms) { const t0 = G.t; wait(((list.length - i) * o.ms) / 1000).then(end).catch(() => {}); if (list.length > 1) tm = setInterval(() => { if (done || g !== G.gen) return clearInterval(tm); if (G.t - t0 > ((i + 1) * o.ms) / 1000 && i < list.length - 1) { i++; show(); if (o.each) o.each(i); } }, 60); }
      viewR = () => { if (o.hold) return; if (o.ms) return end(); Snd.play("page"); if (++i >= list.length) end(); else show(); }; Snd.play("page"); if (!o.ms) wait(0).catch(() => {});
    });
  });
}
const camTo = (o, s = 1.6) => { cam.from = cam.cine && cam.k >= 1 ? { ...cam.cine } : camBase(); cam.cine = { ...cam.from, ...o }; cam.k = 0; cam.kv = 1 / s; cam.out = false; return wait(s); };
const camBack = (s = 1.2) => { if (cam.out && cam.cine) return wait(s); cam.out = true; cam.kv = 1 / s; cam.k = 1; return wait(s); };
const lock = (v) => { G.lock = Math.max(0, G.lock + (v ? 1 : -1)); document.body.classList.toggle("movie", G.lock > 0 && !viewR); };
// 出来事: 途中で場面が変わったら、だまって終わる
const play = (fn) => (...a) => { if (G.busy === G.gen) return; const g = (G.busy = G.gen); lock(1); Promise.resolve(fn(...a)).catch((e) => { if (e !== 0) console.error(e && e.stack || e); }).finally(() => { if (g === G.gen) { lock(0); if (cam.cine) camBack(); } if (G.busy === g) G.busy = 0; }); };
const mv = (e, x, y, s, hop = 0) => { const a = { x: e.x, y: e.y, t: G.t }, g = G.gen; if (x !== e.x) e.flip = x < e.x ? !e.left : !!e.left; e.mv = (t) => { const k = clamp((t - a.t) / s, 0, 1); e.x = lerp(a.x, x, k); e.y = lerp(a.y, y, k); e.hop = hop ? Math.abs(Math.sin(k * Math.PI * hop)) * 0.5 : 0; if (k >= 1) e.mv = null; }; return wait(s); };
const flash = (c = [1, 1, 1], v = 1) => { G.flash = v; G.fc = c; }, shake = (a) => (shakeA = Math.max(shakeA, a));
function burst(x, y, h, o = {}) { const n = o.n || 20, p = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.acos(1 - 2 * Math.random()), q = (o.v || 3) * (0.5 + Math.random() * 0.6); p.push([X3(x), h, Z3(y), Math.cos(a) * Math.sin(b) * q, Math.cos(b) * q + (o.up || 0), Math.sin(a) * Math.sin(b) * q * (o.flat ?? 1), Math.random()]); } parts.push({ p, c: o.c || [1, 1, 1], g: o.g ?? 5, t: 0, life: o.life || 1, s: o.s || 0.14, glow: o.glow, u: o.u || [0, 0, 8, 8], drag: o.drag ?? 0.9 }); if (parts.length > 60) parts.shift(); }
async function give(ic, name) { const i = FX.indexOf(ic); if (!st.fx.includes(ic)) st.fx.push(ic); save(); G.hold = { s: ic, t: G.t }; Snd.play("get"); burst(P.x, P.y, 2.2, { n: 40, v: 4, c: [1, 0.88, 0.55], glow: 1, s: 0.5, u: [64, 0, 64, 64], life: 1.4, g: 1 }); await camTo({ x: P.x, y: P.y, h: 1.5, d: tall() ? 12 : 9, p: 0.22 }, 1); await wait(0.7); G.hold = null; setFx(ic); dots(); await wait(0.2); }
G.go = (id, at, o = {}) => { if (trans && !trans.sw) return; Snd.play(o.snd || "go"); if (G.id === "yume" && !o.k && id !== "saigo") { trans = { t: 0, id, at, k: "crt", d: G.crt ? 1.2 : 3.0 }; G.crt = 1; return; } trans = { t: 0, id, at, k: o.k || "warp", d: o.d || 0.9, c: o.c }; };
// まろうど(D493、D494): 見ている画面がブラウン管になり、電源が切れるように一本の線へしぼむ
const crt = (u) => { const f = $("crt"), v = $("c"); if (u < 0) { f.hidden = true; v.style.transform = v.style.borderRadius = ""; document.body.classList.remove("crt"); return; } if (f.hidden) { f.hidden = false; document.body.classList.add("crt"); Snd.play("shutter"); }
  const a = Math.min(1, u / 0.35), b = clamp((u - 0.72) / 0.16, 0, 1), c = clamp((u - 0.88) / 0.1, 0, 1); if (b > 0 && !f.off) { f.off = 1; Snd.play("zip"); } if (b <= 0) f.off = 0; f.style.setProperty("--a", a); f.style.setProperty("--b", 1 - b); f.style.setProperty("--l", b * (c > 0.9 ? 0 : 1)); f.style.setProperty("--w", 1 - c); v.style.borderRadius = a * 9 + "vmin"; v.style.transform = `translateX(${Math.sin(u * 90) * a * 1.4}px) scale(${1 - a * 0.10},${(1 - a * 0.10) * Math.max(0.003, (1 - b) ** 2)})`; post.warp = 0; };
const go = (id, at, o) => { G.go(id, at, o); return new Promise(() => {}); };
// いまいる場面をおぼえておく。電話が重くて読みなおしになっても、部屋ではなく、そこから続ける
const PARENT = { kasumi_flight: ["kasumi", "slip"], suzuki_rise: ["suzuki", "south"], noroi_race: ["noroi", null], nagato_swan: ["nagato", "pier"], nagato_seiha: ["nagato_kansen", "door"], nagato_hanabi: ["nagato", "ryokan"], saigo: ["yume", null] };
function keepAt() { try { const q = PARENT[G.id], fx = P.fx; sessionStorage.setItem(SAVE + "_at", JSON.stringify(q ? { id: q[0], at: q[1], fx, t: Date.now() } : { id: G.id, at: [Math.round(P.safe[0] - G.o[0]), Math.round(P.safe[1] - G.o[1])], fx, t: Date.now() })); } catch (e) { /* その回かぎり */ } }
const resume = () => { try { const q = JSON.parse(sessionStorage.getItem(SAVE + "_at") || "null"); return q && SC[q.id] && Date.now() - q.t < 6e5 ? q : null; } catch (e) { return null; } };
const home = () => { if (G.loading || G.id === "saigo" || (G.id === "yume" && !trans)) return; if (trans && !trans.sw) { trans.id = "yume"; trans.at = null; return; } closeView(); Snd.play("wake"); trans = { t: 0, id: "yume", k: "wake", d: 0.8 }; };
const closeView = () => { G.shot = null; if (viewR) { const v = $("view"); viewR = null; v.classList.remove("on"); v.hidden = true; } };

// ---- 変わった姿 ----
function setFx(f) { if (P.fx === f) return; P.fx = f; P.big = 1; Snd.play("change"); burst(P.x, P.y, 0.8, { n: 16, v: 2.6, glow: 1, s: 0.4, u: [64, 0, 64, 64] }); P.sq = 1; }
function power() {
  const f = P.fx; if (P.cool > 0) return; P.cool = 0.8;
  if (!f) { if (!P.air) { P.vh = 5; P.air = true; Snd.play("jump"); } return; }
  if (f === "ic_kori") { P.boost = 1.2; Snd.play("ring"); burst(P.x, P.y, 0.4, { n: 26, v: 3, c: [0.75, 0.95, 1], glow: 1, s: 0.3, u: [64, 0, 64, 64] }); }
  else if (f === "ic_poppo") { call = 7; Snd.play("whistle"); say("ki", "ぽっぽー", 1); }
  else if (f === "ic_hasu") { if (P.h < 7) { P.vh = 8.5; P.air = true; P.cool = 0.3; Snd.play("jump"); } }
  else if (f === "ic_mango") { P.big = P.big === 1 ? 7 : 1; Snd.play("jump"); }
  else if (f === "ic_nouhin") { P.al = P.al === 1 ? 0.3 : 1; Snd.play("ring"); }
  else if (f === "ic_kaizu") { P.glow = 1; Snd.play("ring"); burst(P.x, P.y, 0.5, { n: 40, v: 6, c: [0.2, 0.7, 1], glow: 1, s: 0.7, u: [64, 0, 64, 64], g: 0, life: 2 }); }
  else if (f === "ic_fuda") { P.boost = 1.7; Snd.play("rev"); }
  else if (f === "ic_ame") { Snd.play("clack"); freeze = freeze > 0 ? 0 : 8; }
  else if (f === "ic_slice") { P.spin = 1.2; Snd.play("zip"); for (const e of G.ents) if (!e.card && !e.ghost && dist(e, P) < 130) { e.kv = [dx(e, P) * 3, dy(e, P) * 3, 0.5]; } }
  else if (f === "ic_ribbon") { P.cool = 2.4; Snd.play("boom"); shake(0.5); flash([1, 0.9, 0.7]); P.vh = 15; P.air = true; burst(P.x, P.y, 0.5, { n: 60, v: 9, c: [1, 0.5, 0.15], glow: 1, s: 1.4, u: [64, 0, 64, 64], life: 1.3 }); burst(P.x, P.y, 0.5, { n: 26, v: 4, c: [0.2, 0.18, 0.18], s: 1.5, u: [128, 0, 64, 64], g: -2, life: 2 }); for (const e of G.ents) if (!e.card && !e.r) e.vh = 4 + Math.random() * 5; }
  else if (f === "ic_kaitou") { Snd.play("pyu"); P.spin = 0.8; P.al = P.al === 1 ? 0.35 : 1; }
  else if (f === "ic_ehagaki") hanabi(P.x + (Math.random() - 0.5) * 340, P.y - 160 - Math.random() * 160);
}
function hanabi(x, y, big = 1) { Snd.play("pyu"); const c = [[1, 0.45, 0.3], [0.4, 0.75, 1], [1, 0.82, 0.35], [0.8, 0.5, 1], [0.5, 1, 0.65], [1, 0.6, 0.8]][(Math.random() * 6) | 0], h = 8 * big ** 0.6 + Math.random() * 6 * big ** 0.6, g = G.gen; G.rise = G.rise || []; G.rise.push({ x, y, h, t: G.t }); wait(0.9).then(() => { if (g !== G.gen) return; burst(x, y, h, { n: 150, v: 6.5 * big, c, glow: 1, s: 0.6 * big, u: [64, 0, 64, 64], g: 1.4, life: 2.6, drag: 1.1 }); burst(x, y, h, { n: 40, v: 2.8 * big, c: [1, 1, 0.9], glow: 1, s: 0.6, u: [64, 0, 64, 64], g: 1.2, life: 2, drag: 1 }); G.lights.push({ x, y, z: h, r: 34, c: c.map((v) => v * 1.6), end: G.t + 1.4 }); Snd.play("fw"); }).catch(() => {}); }

function act() {
  if (viewR) return viewR(); if (menuOn) return menu(false); if (trans || G.loading) return;
  if (G.stage) { if (G.stage.act) G.stage.act(); return; } if (G.lock) { G.tap = G.t; return; }
  if (near) { const t = near; t.sq = 1; if (t.fn) { t.fn(t); return; } }
  power();
}

// ---- 操作 ----
const tp = { id: null, mode: null }, key = {}, joy = { x: 0, y: 0, id: null }, drag = { id: null }; let menuOn = false;
const KM = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
const stick = () => { if (DEBUG && window._stick) return window._stick; const mw = mouseWalk(); let x = (key.r ? 1 : 0) - (key.l ? 1 : 0) + joy.x + gp.x + mw[0], y = (key.d ? 1 : 0) - (key.u ? 1 : 0) + joy.y + gp.y + mw[1]; const l = Math.hypot(x, y); if (l > 0.12) G.path = null; else if (G.path) return follow(); return l > 1 ? [x / l, y / l] : [x, y]; };
function dots() { $("dots").innerHTML = [null, ...FX].map((f) => (f ? `<i class="${st.fx.includes(f) ? "have" : ""} ${P.fx === f ? "on" : ""}" ${st.fx.includes(f) ? `style="${icon(f)}"` : ""}></i>` : `<i class="have ${P.fx ? "" : "on"}">・</i>`)).join(""); }
const ICO = "ic_kori ic_poppo ic_hasu ic_mango ic_nouhin ic_kaizu ic_fuda ic_ame ic_slice ic_pizza ic_ribbon ic_kaitou ic_ehagaki u1 u2 u3 u4 u5 u6 k_pizza_top".split(" "), icoAt = (n) => { const i = ICO.indexOf(n.replace("@", "")); return i < 0 ? null : [i % 5, (i / 5) | 0]; };
const icon = (f) => { const q = icoAt(f); if (q) return `background:url(../a/icons.webp?v=34) -${q[0] * 30}px -${q[1] * 30}px/150px 120px`; const p = D.sheets.void.p["@" + f], S = D.sheets.void, k = 1.25; return `background:url(../a/void.s.webp?v=34) -${p[0] * k}px -${p[1] * k}px/${S.w * k}px ${S.h * k}px;image-rendering:pixelated`; };
function menu(on) { if (on && (trans || G.lock || G.stage)) return; menuOn = on; document.body.classList.toggle("menu", on); if (on) { dots(); camTo({ x: P.x, y: P.y, h: 0.7, d: tall() ? 10 : 7, p: 0.16 }, 0.6).catch(() => {}); P.dir = 0; } else if (cam.cine) camBack(0.6).catch(() => {}); }
function pick(d) { const o = [null, ...FX.filter((f) => st.fx.includes(f))]; setFx(o[(o.indexOf(P.fx) + d + o.length) % o.length]); dots(); }
function bind() {
  const JUMP = ["Space"], LOOK = ["KeyE", "KeyF", "Enter", "KeyZ", "NumpadEnter"], FORM = ["KeyC", "Tab"];
  addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = KM[e.code]; Snd.start(); dev("key"); if ($("alb") && !$("alb").hidden) { if (!["Tab"].includes(e.code)) { e.preventDefault(); album(0); } return; } if (e.code === "KeyP" && !e.repeat) { G.ph ? photo(0) : photo(1); return; } if (G.ph) { if (k) { key[k] = 1; e.preventDefault(); } else if ([...JUMP, ...LOOK].includes(e.code)) { e.preventDefault(); if (!e.repeat) shoot(); } else if (e.code === "Escape") photo(0); return; }
    if (menuOn) { if (k) { e.preventDefault(); if (!e.repeat) pick(k === "r" || k === "d" ? 1 : -1); } else if ([...JUMP, ...LOOK, ...FORM, "Escape"].includes(e.code)) { e.preventDefault(); if (!e.repeat) menu(false); } return; }
    if (k) { e.preventDefault(); key[k] = 1; } else if (JUMP.includes(e.code)) { e.preventDefault(); if (!e.repeat) { if (isFree()) jumpDown(); else { key.a = 1; act(); } } } else if (LOOK.includes(e.code)) { e.preventDefault(); if (!e.repeat) { key.a = isFree() ? 0 : 1; if (!isFree() || (near && near.fn)) act(); else if (P.fx) power(); } }
    else if (FORM.includes(e.code)) { e.preventDefault(); if (!e.repeat) menu(true); } else if (e.code === "KeyX" && !e.repeat) ffToggle(); else if (e.code === "KeyV" || e.code === "KeyR") cam.reset = true; else if (e.code === "KeyQ") key.q = 1; });
  addEventListener("keyup", (e) => { const k = KM[e.code]; if (k) key[k] = 0; if (e.code === "KeyQ") key.q = 0; if (JUMP.includes(e.code)) aUp(); else if (LOOK.includes(e.code)) key.a = 0; });
  addEventListener("blur", resetStick); addEventListener("pagehide", keepAt);
  const cv = $("c"), jb = $("joy"), jk = $("knob");
  // 指ひとつ: 引けば歩く、さわればそこへ行く、押しこめば、こねる。二本めの指とマウスのドラッグは、視点
  cv.addEventListener("wheel", (e) => { e.preventDefault(); cam.zm = clamp((cam.zm || 1) * Math.exp(e.deltaY * 0.0012), G.ph ? 0.35 : 0.6, G.ph ? 2.6 : 1.7); }, { passive: false });
  cv.addEventListener("pointerdown", (e) => { Snd.start(); dev(e.pointerType === "mouse" ? "key" : "touch"); cv.setPointerCapture(e.pointerId); if (e.pointerType === "mouse" && e.button === 2) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.r = 1; return; } if (G.ph) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; return; } if (menuOn) { drag.id = e.pointerId; drag.sx = e.clientX; return; } if (tp.id !== null) { if (tp.mode !== "joy") tp.mode = "cam"; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.m = 9; return; } Object.assign(tp, { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, t: performance.now(), mode: null, mouse: e.pointerType === "mouse" }); if (G.stage || viewR || G.lock) { key.a = 1; act(); } });
  cv.addEventListener("pointermove", (e) => { if (e.pointerId === drag.id && !menuOn && (G.ph || !(e.pointerType === "mouse" && !(e.buttons & 2)))) { camTurn((e.clientX - drag.x) * 0.004, (e.clientY - drag.y) * 0.003); drag.x = e.clientX; drag.y = e.clientY; return; } if (e.pointerId !== tp.id) return; tp.cx = e.clientX; tp.cy = e.clientY; const m = Math.hypot(tp.cx - tp.x, tp.cy - tp.y);
    if (!tp.mode && m > 7 && !(tp.mouse && !G.stage)) { tp.mode = "joy"; jb.style.cssText = `left:${tp.x - 60}px;top:${tp.y - 60}px;display:block`; }
    if (tp.mode === "joy") { let x = (tp.cx - tp.x) / 40, y = (tp.cy - tp.y) / 40; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l > 1.25) { tp.x = tp.cx - x * 50; tp.y = tp.cy - y * 50; jb.style.left = tp.x - 60 + "px"; jb.style.top = tp.y - 60 + "px"; } joy.x = x; joy.y = y; jk.style.transform = `translate(${x * 40}px,${y * 40}px)`; } });
  const up = (e) => { if (menuOn && e.pointerId === drag.id) { const d = e.clientX - drag.sx; pick(d > 30 ? -1 : 1); drag.id = null; return; } if (e.pointerId === drag.id) { drag.id = null; if (drag.r) { drag.r = 0; return; } } if (e.pointerId !== tp.id) return; const md = tp.mode; tp.id = null; tp.mode = null; key.a = 0; joy.x = joy.y = 0; jb.style.display = "none"; if (e.type === "pointercancel") { P.kn = 0; return; } if (!md && performance.now() - tp.t < 450 && !G.stage && !viewR && !G.lock) tapAt(tp.cx, tp.cy); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", (e) => e.preventDefault()); $("view").addEventListener("click", () => { Snd.start(); if (viewR) viewR(); });
  const press = (id, on, off) => { const b = $(id); b.addEventListener("pointerdown", (e) => { e.preventDefault(); Snd.start(); on(); }); if (off) for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, off); b.addEventListener("click", (e) => { if (e.detail === 0) { on(); if (off) setTimeout(off, 1000); } }); };
  press("bA", aDown, aUp); $("bA").addEventListener("contextmenu", (e) => e.preventDefault()); press("bM", () => menu(!menuOn)); press("bP", () => photo(1)); press("bL", () => album(1)); press("phS", () => shoot()); press("phX", () => photo(0)); press("phA", () => album(1)); press("alX", () => album(0)); press("bV", () => { cam.reset = true; Snd.play("pop"); }); press("bQ", () => (key.q = 1), () => (key.q = 0));
  // 画面ごとの拡大を止める。iPhone は viewport の指定を聞かないので、指の動きのほうで止め、もう拡大していたら元へ戻す
  { const vv = window.visualViewport, np = { passive: false }, big = () => vv && vv.scale > 1.03, stop = (e) => { if (!big() && e.cancelable) e.preventDefault(); }, mt = document.querySelector("meta[name=viewport]"), mc = mt.content; let lt = 0, zm = null;
    for (const k of ["gesturestart", "gesturechange"]) document.addEventListener(k, stop, np);
    document.addEventListener("touchstart", (e) => { if (e.touches.length > 1) stop(e); }, np);
    document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 || !e.target.closest("#alb")) stop(e); }, np);
    document.addEventListener("touchend", (e) => { const t = e.timeStamp; if (t - lt < 350 && e.target.closest(".b,#c")) stop(e); lt = t; }, np);
    document.addEventListener("dblclick", (e) => e.preventDefault());
    const fix = () => { const b = big(); document.documentElement.classList.toggle("zoomed", b); if (b && !zm) { zm = document.createElement("div"); zm.id = "zm"; zm.textContent = "画面が大きくなっています。二本の指でつまむと、もどります"; document.body.append(zm); mt.content = mc + ",minimum-scale=1"; setTimeout(() => (mt.content = mc), 60); } if (zm) { zm.hidden = !b; if (b) zm.style.cssText = `left:${vv.pageLeft + 12 / vv.scale}px;top:${vv.pageTop + 12 / vv.scale}px;width:${vv.width * vv.scale - 24}px;transform:scale(${1 / vv.scale})`; } };
    if (vv) { vv.addEventListener("resize", fix); vv.addEventListener("scroll", fix); fix(); } }
  document.addEventListener("visibilitychange", () => { resetStick(); if (document.visibilityState === "hidden" && G.sc && !G.loading) keepAt(); Snd.hush(document.visibilityState === "hidden" ? 0 : 0.8); }); cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); location.reload(); });
}

// ---- 足場: 上に乗れる物(中心、半分の幅と奥行き、高さ) ----
G.plats = []; const inP = (p, x, y, m) => Math.abs(wd(x, p.x, 0)) < p.w + m && Math.abs(wd(y, p.y, 1)) < p.d + m;
const floorAt = (x, y, h) => { let f = 0; for (const p of G.plats) if (!p.off && p.h <= h + 0.3 && p.h > f && inP(p, x, y, 5)) f = p.h; return f; }, wallAt = (x, y, h) => { for (const p of G.plats) if (!p.off && p.h > h + 0.3 && (p.lo || 0) < h + 0.9 && inP(p, x, y, 5)) return p; return null; };
let vT = 0; function vault(dt, a, b, hit) { const l = Math.hypot(a, b); if (!hit || l < 0.4 || P.air || !isFree()) { vT = 0; return; } const p = wallAt(P.x + (a / l) * 12, P.y + (b / l) * 12, P.h); if (!p || p.h - P.h > 1.2) { vT = 0; return; } if ((vT += dt) > 0.09) { vT = 0; const q = G.path, e = G.pe; leap(0.22 + (p.h - P.h) * 0.2, 0, 0); P.lv = [(a / l) * 105, (b / l) * 105]; G.path = q; G.pe = e; } }
const plat = (m, x, y, w, d, h, o = {}) => { const p = { m, x: G.o[0] + x, y: G.o[1] + y, w, d, h, ...o }; G.plats.push(p); return p; };
// ---- ころがる物: 押せば動き、行き先に入ると出来事が起きる ----
function mkBall(o) {
  const b = { a: 0, ax: [1, 0], vx: 0, vy: 0, h: 0, vh: 0, on: 1, out: 0, R: 25, fr: 1.4, k: 1.3, ...o, x: G.o[0] + o.x, y: G.o[1] + o.y }; b.hx = b.x; b.hy = b.y; const g = o.goal && { x: G.o[0] + o.goal[0], y: G.o[1] + o.goal[1] }; b.g = g;
  b.home = () => { b.x = b.hx; b.y = b.hy; b.vx = b.vy = 0; b.h = 9; b.vh = 0; b.on = 1; };
  b.upd = (dt) => {
    if (b.out > 0) { b.out -= dt; if (b.out <= 0) b.home(); return; } if (!b.on) return; if (b.h > 0 || b.vh > 0) { b.vh -= 20 * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; if (b.vh < -5) Snd.play("knock"); b.vh = b.vh < -5 ? -b.vh * 0.3 : 0; } }
    const a = b.x - P.x, c = b.y - P.y, d = Math.hypot(a, c) || 1, R = b.R * Math.max(0.8, P.sc); if (d < R && Math.abs(P.h - b.h) < 1 && !P.hide) { const nx = a / d, ny = c / d, rv = P.vx * nx + P.vy * ny - b.vx * nx - b.vy * ny; b.x = P.x + nx * R; b.y = P.y + ny * R; if (rv > 0) { const pv = Math.hypot(P.vx, P.vy) || 1; let ux = nx * 0.35 + (P.vx / pv) * 0.65, uy = ny * 0.35 + (P.vy / pv) * 0.65; if (g) { const gx = g.x - b.x, gy = g.y - b.y, gl = Math.hypot(gx, gy) || 1; if ((ux * gx + uy * gy) / gl > 0.5) { ux = ux * 0.4 + (gx / gl) * 0.6; uy = uy * 0.4 + (gy / gl) * 0.6; } } const l = Math.hypot(ux, uy) || 1; b.vx += (ux / l) * rv * b.k; b.vy += (uy / l) * rv * b.k; if (rv > 40) Snd.play("knock"); } }
    const f = Math.exp(-dt * b.fr); b.vx *= f; b.vy *= f; const v = Math.hypot(b.vx, b.vy), nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, bad = (x, y) => (b.box && (x - G.o[0] < b.box[0] || y - G.o[1] < b.box[1] || x - G.o[0] > b.box[2] || y - G.o[1] > b.box[3])) || (blocked(x, y) && !(g && Math.hypot(x - g.x, y - g.y) < (b.gr || 40))) || wallAt(x, y, 0); if (bad(nx, b.y)) b.vx *= -0.55; else b.x = nx; if (bad(b.x, ny)) b.vy *= -0.55; else b.y = ny; if (v > 3) { b.a += (v * dt) / (b.rr || 14); b.ax = [b.vx / v, b.vy / v]; }
    if (g && v < 4) { const q = behind(b); b.st = fits(q.x, q.y) ? 0 : (b.st || 0) + dt; if (b.st > 3.5) { b.st = 0; b.home(); } } if (g && Math.hypot(g.x - b.x, g.y - b.y) < (b.gr || 40) && !G.lock) { b.on = 0; b.vx = b.vy = 0; b.done(b); }
  }; (G.balls ||= []).push(b); return b;
}
// ぴったり跳びうつる(足場どうし)
function hopTo(x, y, h, c) { const a = P.h, up = Math.max(0, h - a); P.vh = Math.sqrt(2 * 16 * (up + 0.75 + (c || 0))); const T = P.vh / 16 + Math.sqrt((2 * (up + 0.75 + (c || 0) - (h - a))) / 16) || 0.8; P.air = true; P.pw = 0.2; P.kn = 0; P.lv = [(wd(x, P.x, 0) / T) * 1.36, (wd(y, P.y, 1) / T) * 1.36]; P.vx = P.lv[0] * 0.75; P.vy = P.lv[1] * 0.75; G.path = null; G.lk = { x, y, h, t: G.t + T + 0.25 }; Snd.play("jump"); }
function tapPlat(px, py, at) { let b = null, m = 44; for (const p of G.plats) { if (p.off || !p.link && p.h - P.h < 0.3) continue; const d = Math.hypot(wd(p.x, P.x, 0), wd(p.y, P.y, 1)); if (d > 150 || d < 14 || p.h - P.h > 2.4) continue; const q = at(P.x + wd(p.x, P.x, 0), P.y + wd(p.y, P.y, 1), p.h); if (!q) continue; const k = Math.hypot(q[0] - px, q[1] - py); if (k < m) { m = k; b = p; } } if (!b) return false; hopTo(b.x, b.y, b.h); return true; }
// 足場(link)や岸(G.shore)のほうへ倒すと、跳びうつる
let lT = 0; function linkHop(dt) { if (G.lk && P.air && G.t < G.lk.t && P.vh < 0) { P.x += wd(G.lk.x, P.x, 0) * dt * 4; P.y += wd(G.lk.y, P.y, 1) * dt * 4; } if (P.air || !isFree() || P.kn) { lT = 0; return; } const here = G.plats.find((p) => p.link && inP(p, P.x, P.y, 4) && Math.abs(p.h - P.h) < 0.35), sh = (G.shore || []).find((q) => Math.hypot(wd(q[0], P.x, 0), wd(q[1], P.y, 1)) < (q[2] || 34)); if (!here && !sh) { lT = 0; return; } const [a, b] = stick(), l = Math.hypot(a, b); if (l < 0.4) { lT = 0; return; } let t = null, m = 0.66; for (const p of [...G.plats.filter((q) => q.link && !q.off && q !== here), ...(here ? (G.shore || []).map((q) => ({ x: q[0], y: q[1], h: 0 })) : [])]) { const u = wd(p.x, P.x, 0), v = wd(p.y, P.y, 1), d = Math.hypot(u, v); if (d < 24 || d > 140 || p.h - P.h > 1.6) continue; const c = (u * a + v * b) / (d * l) - d * 0.001; if (c > m) { m = c; t = p; } } if (!t) { lT = 0; return; } if ((lT += dt) > 0.11) { lT = 0; hopTo(t.x, t.y, t.h); } }
const behind = (b) => { if (!b.g) return b; const a = b.g.x - b.x, c = b.g.y - b.y, l = Math.hypot(a, c) || 1; return { x: b.x - (a / l) * 38, y: b.y - (c / l) * 38, b }; };

// ---- 粘土のからだ: 押しこんで、ためて、放す ----
const isFree = () => !G.ph && !trans && !G.loading && !G.lock && !menuOn && !G.stage && !viewR;
function leap(c, ax = 0, ay = 0) { P.kn = 0; if (!isFree() || P.air) return; const l = Math.hypot(ax, ay); if (l < 0.2) { const v = Math.hypot(P.vx, P.vy); if (v > 40) { ax = P.vx / v; ay = P.vy / v; } else ax = ay = 0; } else { ax /= l; ay /= l; } P.vh = (P.fx === "ic_hasu" ? 5.5 : 4.4) + c * 5.6; P.h += 0.01; P.air = true; P.pw = c; const s = 78 + c * 52; const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw); P.lv = ax || ay ? [(ax * cy + ay * sy) * s, (-ax * sy + ay * cy) * s] : null; G.path = null; Snd.play("jump"); if (c > 0.6) Snd.play("pyu"); burst(P.x, P.y, 0.1, { n: 6 + c * 12, v: 1.4 + c * 2, c: [1, 0.96, 0.84] }); }
function landed() { const c = P.pw || 0; P.lv = null; P.pw = 0; G.lk = null; P.vx *= 0.35; P.vy *= 0.35; if (c > 0.35) { P.flat = 0.25 + c * 0.35; Snd.play("knock"); burst(P.x, P.y, 0.1, { n: 8 + c * 16, v: 2 + c * 2.5, c: [1, 0.96, 0.84], flat: 1, g: 9 }); shake(c * 0.12); } if (G.onLand) G.onLand(c); }
function thumb(dt) { if (P.flat > 0) P.flat -= dt; pad(); if (!isFree()) { P.kn = 0; key.ah = 0; return; } { const b = $("bA"), n = !!(near && near.fn); if (b.n !== n) { b.n = n; b.firstChild.textContent = n ? "しらべる" : "とぶ"; b.classList.toggle("look", n); } b.style.setProperty("--k", P.kn || 0); } if (key.a && key.ah) { if (!P.air) { const o = P.kn || 0; P.kn = Math.min(1, o + dt * 1.5); if (o === 0) Snd.play("pop"); if (P.kn >= 1 && o < 1) Snd.play("change"); G.path = null; const [x, y] = stick(); if (Math.hypot(x, y) > 0.2) P.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 2 : 3) : y > 0 ? 0 : 1; } } }
function jumpDown() { key.a = key.ah = 1; }
function aDown() { dev("touch"); key.a = 1; if (!isFree()) return act(); if (near && near.fn) return act(); jumpDown(); }
// ---- いま使っている道具(タッチ、キーボードとマウス、ゲームパッド) ----
let DEV = ""; function dev(d) { if (d === DEV) return; DEV = d; for (const k of ["touch", "key", "pad"]) document.body.classList.toggle("dev-" + k, k === d); $("keys").innerHTML = d === "pad" ? "<b>左スティック</b>歩く <b>A</b>とぶ・長押しで高く <b>X</b>しらべる <b>Y</b>すがた <b>B</b>長押しでもどる <b>RB</b>写真" : "<b>WASD</b><b>矢印</b>歩く <b>Space</b>とぶ・長押しで高く <b>E</b>しらべる <b>C</b>すがた <b>Q</b>長押しでもどる <b>P</b>写真<br><b>左クリック</b>そこへ歩く <b>右ドラッグ</b>視点 <b>ホイール</b>寄り引き"; }
const KEYN = { touch: ["とぶ", "しらべる"], key: ["Space", "E"], pad: ["A", "X"] };
function tip(h) { const n = isFree() && near && near.fn, t = h ? `<b>${KEYN[DEV][0]}</b>長く押して、はなす` : n && DEV !== "touch" ? `<b>${KEYN[DEV][1]}</b>しらべる` : ""; const e = $("tip"); if (e.v !== t) { e.v = t; e.innerHTML = t; e.hidden = !t; } const u = isFree() && DEV !== "touch" && !t && (G.id === "yume" ? st.fx.length < 2 : G.t - (G.t0 || 0) < 7); $("keys").hidden = !u; }
const gp = { x: 0, y: 0, b: [] };
function pad() {
  const g = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((q) => q && q.connected && q.mapping === "standard"); if (!g) { gp.x = gp.y = 0; return; } const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v), b = g.buttons.map((q) => q.pressed), hit = (i) => b[i] && !gp.b[i], off = (i) => !b[i] && gp.b[i]; gp.x = dz(g.axes[0]) + (b[15] ? 1 : 0) - (b[14] ? 1 : 0); gp.y = dz(g.axes[1]) + (b[13] ? 1 : 0) - (b[12] ? 1 : 0); if (Math.abs(gp.x) + Math.abs(gp.y) > 0.3 || b.some(Boolean)) { dev("pad"); Snd.start(); }
  const rx = dz(g.axes[2]), ry = dz(g.axes[3]); if (rx || ry) camTurn(rx * 0.03, ry * 0.02); if (hit(5)) G.ph ? shoot() : photo(1); if (G.ph) { if (hit(0) || hit(2)) shoot(); if (hit(1)) photo(0); gp.b = b; return; }
  if (menuOn) { if (hit(15) || (gp.x > 0.6 && !gp.m)) pick(1); if (hit(14) || (gp.x < -0.6 && !gp.m)) pick(-1); gp.m = Math.abs(gp.x) > 0.6; if (hit(0) || hit(1) || hit(3)) menu(false); gp.b = b; return; }
  if (hit(0)) { if (isFree()) jumpDown(); else { key.a = 1; act(); } } if (off(0)) aUp(); if (hit(2)) { if (!isFree() || (near && near.fn)) act(); else if (P.fx) power(); } if (hit(3)) menu(true); if (hit(1)) key.q = 1; if (off(1)) key.q = 0; if (hit(9)) ffToggle(); if (hit(11)) cam.reset = true; gp.b = b;
}
const camTurn = (a, b) => { const m = G.ph ? 9 : 0.6; cam.ty = clamp(cam.ty - a, -m, m); cam.tp = clamp(cam.tp + b, G.ph ? -0.75 : -0.32, G.ph ? 0.9 : 0.4); };
function ffToggle() { if (!G.ff && $("bS").hidden) return; G.ff = G.ff ? 0 : 1; Snd.hush(G.ff ? 0 : 0.8); }
// マウスの左を押しつづけているあいだは、カーソルのほうへ歩く
function mouseWalk() { if (tp.id === null || !tp.mouse || !isFree() || performance.now() - tp.t < 200) return [0, 0]; tp.mode = "mouse"; G.path = null; const q = E.project(X3(P.x), P.h + 0.5, Z3(P.y), [X3(cam.x), 0, Z3(cam.y)], 0); if (!q) return [0, 0]; const a = tp.cx - q[0], b = (tp.cy - q[1]) * 1.5, l = Math.hypot(a, b); return l < 26 ? [0, 0] : [(a / l) * Math.min(1, l / 90), (b / l) * Math.min(1, l / 90)]; }
function aUp() { key.a = 0; if (!key.ah) return; key.ah = 0; const [x, y] = stick(); leap(P.kn || 0, x, y); }
// ---- さわった所へ歩く ----
function tapAt(px, py) {
  if (!isFree()) return; const cen = [X3(cam.x), 0, Z3(cam.y)], at = (x, y, h) => E.project(X3(x), h, Z3(y), cen, 0); G.idle = Math.min(G.idle, 4);
  { const q = at(P.x, P.y, P.h + 0.6 * P.sc); if (q && Math.hypot(q[0] - px, q[1] - py) < 34) { G.path = null; if (near && near.fn && dist(near, P) < 30) return act(); return P.fx ? power() : leap(0.2); } }
  let x = cam.x, y = cam.y; for (let i = 0; i < 9; i++) { const q = at(x, y, 0.1), a = at(x + 4, y, 0.1), b = at(x, y + 4, 0.1); if (!q || !a || !b) break; const A = (a[0] - q[0]) / 4, B = (b[0] - q[0]) / 4, C = (a[1] - q[1]) / 4, F = (b[1] - q[1]) / 4, D_ = A * F - B * C || 1e-6, u = px - q[0], w = py - q[1]; x += clamp((F * u - B * w) / D_, -160, 160); y += clamp((A * w - C * u) / D_, -160, 160); } if (G.tapHook && G.tapHook(x, y)) return; if (tapPlat(px, py, at)) return;
  let best = null, bd = 32; for (const e of G.ents) { if (!e.fn || e.hide || (e.when && !e.when())) continue; const a = [P.x + wd(e.x, P.x, 0), P.y + wd(e.y, P.y, 1)], top = Math.min(4, typeof e.mark === "number" ? e.mark : 1.8); for (const h of [0.3, top * 0.6, top]) { const q = at(a[0], a[1], h); if (q) { const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = e; } } } }
  if (best && best === near) return act(); if (best) return walkTo(best.x, best.y, best);
  if (Math.hypot(x - P.x, y - P.y) > 1100) return; walkTo(x, y, null);
}
function walkTo(tx, ty, e) {
  const S = 8, N = 90, sx = Math.round(P.x / S), sy = Math.round(P.y / S), gx = P.x + wd(tx, P.x, 0), gy = P.y + wd(ty, P.y, 1), ex = Math.round(gx / S), ey = Math.round(gy / S), W_ = N * 2 + 1, prev = new Int32Array(W_ * W_).fill(-1), id = (i, j) => (j - sy + N) * W_ + (i - sx + N), R = e ? (e.reach || 46) * 0.8 : 6, q = [[sx, sy]]; prev[id(sx, sy)] = -2; let k = 0, bi = [sx, sy], bd = 1e9;
  while (k < q.length) { const [i, j] = q[k++], d = Math.hypot(i * S - gx, j * S - gy); if (d < bd - 0.01) { bd = d; bi = [i, j]; } if (d < R) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + a, y = j + b; if (Math.abs(x - sx) > N || Math.abs(y - sy) > N) continue; const n = id(x, y); if (prev[n] !== -1 || !fits(x * S, y * S) || (wallAt(x * S, y * S, P.h) && wallAt(x * S, y * S, P.h + 1.2))) continue; if (a && b && (!fits(i * S + a * S, j * S) || !fits(i * S, j * S + b * S))) continue; prev[n] = id(i, j); q.push([x, y]); } }
  const pts = []; let n = id(...bi); while (n >= 0) { pts.push([((n % W_) - N + sx) * S, (((n / W_) | 0) - N + sy) * S]); n = prev[n]; } pts.reverse(); const out = [], clear = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l / 5); for (let i = 1; i <= m; i++) if (!fits(lerp(a[0], b[0], i / m), lerp(a[1], b[1], i / m))) return false; return true; }; let c = [P.x, P.y], i = 0; while (i < pts.length) { let j = Math.min(pts.length - 1, i + 40); while (j > i && !clear(c, pts[j])) j--; out.push((c = pts[j])); i = j + 1; }
  if (!e && bd < 9 && clear(out[Math.max(0, out.length - 2)] || c, [gx, gy])) out[out.length - 1] = [gx, gy]; G.path = out; G.pe = e; G.pt = G.t; G.pp = [P.x, P.y]; G.tapM = { x: e ? P.x + wd(e.x, P.x, 0) : gx, y: e ? P.y + wd(e.y, P.y, 1) : gy, t: G.t }; Snd.play("pop");
}
const clearTo = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l / 4); for (let i = 1; i <= m; i++) if (!fits(lerp(a[0], b[0], i / m), lerp(a[1], b[1], i / m))) return false; return true; };
function follow() {
  const p = G.path, e = G.pe; if (e && near === e && dist(e, P) < (e.reach || 46) * 0.86) { G.path = null; P.vx *= 0.3; P.vy *= 0.3; act(); return [0, 0]; } if (G.t - G.pt > 0.8) { if (Math.hypot(P.x - G.pp[0], P.y - G.pp[1]) < 5) { G.path = null; return [0, 0]; } G.pt = G.t; G.pp = [P.x, P.y]; }
  while (p.length) { const a = p[0][0] - P.x, b = p[0][1] - P.y, l = Math.hypot(a, b), last = p.length === 1; if (l < (last ? 7 : 2.5) || (!last && l < 14 && clearTo([P.x, P.y], p[1]))) { p.shift(); continue; } const s = last ? clamp(l / 26, 0.35, 1) / l : clamp(l / 14, 0.45, 1) / l, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), X = a * s, Y = b * s; return [X * cy - Y * sy, X * sy + Y * cy]; } G.path = null; return [0, 0];
}
// ---- 演出を早送り ----
const FF = { kasumi_flight: 1, suzuki_rise: 1, nagato_swan: 1, nagato_hanabi: 1, nagato_seiha: 1 }; let ffT = 0;
const canFF = () => !G.ph && !!G.sc && !G.loading && !/saigo|owari/.test(G.id) && !G.hold && (FF[G.id] || (G.lock > 0 && !G.stage && !$("mini")));
function ffCheck() { if (!canFF() && !trans && !G.loading) { G.ff = 0; Snd.hush(0.8); post.fade = Math.max(post.fade, 0.6); } }
function bindThumb() { const b = $("bS"); b.addEventListener("pointerdown", (e) => { e.preventDefault(); ffToggle(); }); dev(matchMedia("(pointer:coarse)").matches ? "touch" : "key"); $("dots").addEventListener("pointerdown", (e) => { const i = [...$("dots").children].indexOf(e.target.closest("i")); if (i < 0) return; const f = [null, ...FX][i]; if (!f || st.fx.includes(f)) { setFx(f); dots(); setTimeout(() => menu(false), 260); } }); }
// ---- 道しるべ: 迷ったら、ちりんが鳴って、次の方へ ----
function guide(dt) {
  { const w = (G.hintAt && G.hintAt()) || G.id === "kinsei" && G.dough && !G.dough.hide && G.dough.f < 1 && Math.hypot(P.x - G.dough.x, P.y - G.dough.y) < 46 || G.id === "lake" && !!find("wall") && !find("wall").hide && dist(find("wall"), P) < 80; G.ht_ = w && isFree() && !P.kn && !P.air ? (G.ht_ || 0) + dt : P.air ? 0 : Math.min(G.ht_ || 0, w ? 1 : 0); $("bA").classList.toggle("glow", G.ht_ > 0.9); if (DEV) tip(G.ht_ > 0.9 || (P.kn > 0 && w)); }
  const f = canFF(); ffT = f ? ffT + dt : 0; $("bS").hidden = !(ffT > 1.6 || G.ff); if (!G.sc || G.loading) return; const sig = G.id + st.fx.length + JSON.stringify(st.flags) + (G.beat || 0); if (sig !== G.sig) { G.sig = sig; G.idle = 0; G.gd = null; } if (!isFree() || typeof NEXT === "undefined") return; G.idle = (G.idle || 0) + dt; if (G.idle < (G.wt ?? 9)) return; const n = NEXT(); $("bQ").classList.toggle("glow", n === "home"); if (!n || n === "home") { G.gd = null; return; }
  const tx = P.x + wd(n.x, P.x, 0), ty = P.y + wd(n.y, P.y, 1), d = Math.hypot(tx - P.x, ty - P.y), g = (G.gd ||= { x: P.x - 20, y: P.y + 10, nt: 0 }), r = Math.max(0, Math.min(62, d - 26)), gx = P.x + ((tx - P.x) / (d || 1)) * r, gy = P.y + ((ty - P.y) / (d || 1)) * r, k = Math.min(1, dt * 3), ox = g.x, oy = g.y; g.x += (gx - g.x) * k; g.y += (gy - g.y) * k; g.v = Math.hypot(g.x - ox, g.y - oy) / dt; g.a = Math.atan2(tx - g.x, (ty - g.y) * 1.3); if (G.t > g.nt) { g.nt = G.t + 2.6; g.j = G.t; Snd.play("ring"); }
}

// ---- カメラ ----
function camBase() { const t = tall(), c = G.sc.cam || {}, lk = ease(Math.min(1, G.look || 0)); return { x: P.x, y: P.y, h: 0.9 + lk * 5 + P.h * 0.5 + (CE && CS[G.id] && CS[G.id].up || 0), d: (c.d || 1) * (CE && CS[G.id] ? CS[G.id].d : 1) * (t ? 24 : 20) * lerp(1, P.sc, 0.5) * (cam.zm || 1) + (P.boost > 0 ? 2 : 0), p: Math.max(G.sc.room || G.stage ? 0 : 0.36, (CE && CS[G.id] && CS[G.id].p) || c.p || (G.sc.room ? 0.5 : 0.4)) + cam.tp - lk * 0.36, yaw: cam.ty, fov: c.fov || 0.62 }; }
function camNow() { let c = camBase(); if (cam.cine) { const k = ease(cam.k); c = Object.fromEntries(Object.keys(c).map((q) => [q, lerp(cam.out ? c[q] : cam.from[q], cam.cine[q], k)])); } return c; }
function camSnap() { Object.assign(cam, camNow()); }

// ---- 動かす ----
function update(dt) {
  thumb(dt); guide(dt); if (typeof phTick !== "undefined") phTick(dt);
  G.t += dt; if (G.look > 0 && !(trans && trans.t < 0.3)) G.look -= dt / 2.8; for (let i = G_wait.length - 1; i >= 0; i--) { const w = G_wait[i]; if (w[3] !== G.gen) { G_wait.splice(i, 1); w[2](0); } else if (G.t >= w[0]) { G_wait.splice(i, 1); w[1](); } }
  // 視点を戻す: ボタンは、視点を動かしたときだけ出る
  if (cam.reset) { const k = Math.exp(-dt * 7); cam.ty *= k; cam.tp *= k; if (drag.id !== null || Math.abs(cam.ty) + Math.abs(cam.tp) < 0.004) { if (drag.id === null) cam.ty = cam.tp = 0; cam.reset = false; } }
  { const m = !cam.reset && Math.abs(cam.ty) + Math.abs(cam.tp) > 0.05; if (m !== cam.moved) { cam.moved = m; $("bV").hidden = !m; } }
  if (cam.cine) { cam.k = clamp(cam.k + (cam.out ? -1 : 1) * cam.kv * dt, 0, 1); if (cam.out && cam.k <= 0) { cam.cine = null; cam.out = false; } }
  if (G.sc && !G.loading) {
    P.cool -= dt; P.boost -= dt; P.sq = Math.max(0, P.sq - dt * 2.4); P.spin = Math.max(0, P.spin - dt); P.glow = Math.max(0, P.glow - dt * 0.3); freeze = Math.max(0, freeze - dt); call = Math.max(0, call - dt); shakeA = Math.max(0, shakeA - dt * 0.9); post.gray = lerp(post.gray, freeze > 0 ? 0.85 : 0, dt * 6); G.flash = Math.max(0, (G.flash || 0) - dt * 1.3);
    P.sc = lerp(P.sc, P.fx === "ic_mango" ? 0.5 * P.big : 1, Math.min(1, dt * 5));
    const free = !G.ph && !trans && !G.lock && !menuOn && !G.stage && !viewR; let [ix, iy] = free ? stick() : [0, 0]; if (P.auto) [ix, iy] = P.auto;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), car = P.fx === "ic_fuda", v = 150 * (car ? 1.7 : P.fx === "ic_kori" && G.sc.slip && G.sc.slip() ? 1.35 : 1) * (P.boost > 0 ? 1.9 : 1) * lerp(1, P.sc, 0.4) * (P.slow || 1), onI = !!(G.sc.slip && G.sc.slip()), sl = car ? 4.5 : onI ? (Math.hypot(ix, iy) > 0.1 ? 6 : 3.2) : 16;
    let tx = (ix * cy + iy * sy) * v, ty = (-ix * sy + iy * cy) * v; if (P.boost > 0 && Math.hypot(ix, iy) < 0.1) { const q = [[0, 1], [0, -1], [1, 0], [-1, 0]][P.dir]; tx = q[0] * v; ty = q[1] * v; }
    if (P.kn > 0) { tx *= 0.25; ty *= 0.25; } if (P.air && P.lv) { tx = P.lv[0] * 0.75 + tx * 0.5; ty = P.lv[1] * 0.75 + ty * 0.5; }
    if (pull && free) { const a = Math.hypot(pull.x - P.x, pull.y - P.y) || 1; tx += (pull.x - P.x) / a * pull.v; ty += (pull.y - P.y) / a * pull.v; }
    if (!G.stage) {
      P.vx = lerp(P.vx, tx, Math.min(1, dt * sl)); P.vy = lerp(P.vy, ty, Math.min(1, dt * sl)); const gh = P.fx === "ic_kaitou" && G.sc.room !== 1, r = 7, stuck = !fits(P.x, P.y) && floorAt(P.x, P.y, P.h) < 0.2, ok = (x, y) => (gh && !G.sc.room || stuck || P.h > 2.2 && !G.sc.room || floorAt(x, y, P.h) > 0.2 || fits(x, y)) && !wallAt(x, y, P.h) && !(G.gate && G.gate(x, y));
      const nx = P.x + P.vx * dt, ny = P.y + P.vy * dt; const hx = ok(nx, P.y), wx = !hx; if (hx) P.x = nx; else P.vx = 0; const hy = ok(P.x, ny); if (hy) P.y = ny; else P.vy = 0; vault(dt, ix * cy + iy * sy, -ix * sy + iy * cy, wx || !hy);
      const sp = Math.hypot(P.vx, P.vy); P.mov = sp > 14; if (P.mov) { P.dir = Math.abs(P.vx) > Math.abs(P.vy) * 0.9 ? (P.vx > 0 ? 2 : 3) : P.vy > 0 ? 0 : 1; const o = P.step; P.step += sp * dt / 15; if ((o / 3 | 0) !== (P.step / 3 | 0) && !P.air && !car) Snd.play("step", G.sc.step); }
      const fl_0 = floorAt(P.x, P.y, P.h); if (!P.air) { if (P.h > fl_0 + 0.06) { P.air = true; P.vh = 0; P.pw = P.pw || 0; } else if (G.plats.length) P.h = fl_0; }
      if (P.air) { P.vh -= (P.fx === "ic_hasu" ? (P.vh < 0 ? 4 : 14) : 16) * dt; if (P.fx === "ic_hasu") P.vh = Math.max(P.vh, -2.2); P.h += P.vh * dt; if (P.h <= fl_0 && P.vh <= 0) { P.h = fl_0; P.vh = 0; P.air = false; P.sq = 1; Snd.play("step", G.sc.step); landed(); } }
      // はなれ小島や壁の中に入りこんだら、最後に立っていた場所へ、ぴょんと戻す
      if (!G.lock && !P.auto && !P.air && P.h > 0.1) { P.safe = [P.x, P.y, P.h]; P.off = 0; } if (!G.lock && !P.auto && P.h < 0.1) { if (!RC) { RC = reachMap(); if (!RC.has(P.x, P.y)) RC = { n: 0, has: () => true }; } if (!stuck && RC.has(P.x, P.y)) { P.safe = [P.x, P.y]; P.off = 0; } else if (!gh || G.sc.room) { P.off = (P.off || 0) + dt; if (P.off > (G.wet ? 0.05 : 0.7)) { P.off = 0; if (G.wet) { Snd.play("splash"); burst(P.x, P.y, 0.1, { n: 30, v: 5, c: [0.6, 0.85, 1], g: 10 }); if (G.onWet) G.onWet(); } burst(P.x, P.y, 0.4, { n: 10, v: 2, c: [1, 1, 1] }); P.x = P.safe[0]; P.y = P.safe[1]; P.vx = P.vy = 0; P.vh = 4; P.h = (P.safe[2] || 0) + 0.2; P.air = true; Snd.play("pop"); } } }
      if ((G.kt = (G.kt || 0) + dt) > 2) { G.kt = 0; keepAt(); }
      if (car && sp > 180 && Math.random() < dt * 30) burst(P.x - P.vx * 0.06, P.y - P.vy * 0.06, 0.3, { n: 2, v: 1, c: [1, 0.5, 0.15], glow: 1, s: 0.8, u: [64, 0, 64, 64], g: -2, life: 0.4 });
    }
    near = null; let nd = 1e9;
    for (const e of G.ents) { e.sq = Math.max(0, (e.sq || 0) - dt * 2.4); if (e.mv) e.mv(G.t); if (e.kv) { e.x += e.kv[0] * dt; e.y += e.kv[1] * dt; e.ro = (e.ro || 0) + dt * 14; if ((e.kv[2] -= dt) < 0) { e.kv = null; e.ro = 0; } } if (e.vh !== undefined) { e.jh = (e.jh || 0) + e.vh * dt; e.vh -= 14 * dt; if (e.jh <= 0) { e.jh = 0; e.vh = undefined; } } if (e.upd && !(freeze > 0)) try { e.upd(e, dt); } catch (x) { console.error(G.id, e.id, x.message); e.upd = null; } if (call > 0 && e.come && dist(e, P) > 40 && dist(e, P) < 700) { const a = dist(e, P); e.x += dx(P, e) / a * 90 * dt; e.y += dy(P, e) / a * 90 * dt; e.hop = Math.abs(Math.sin(G.t * 9)) * 0.3; } else if (e.come && call <= 0 && !e.mv) e.hop = 0; if (e.fn && !e.hide && (!e.when || e.when())) { const d = dist(e, P), r = e.reach || 46, d2 = d / r - (typeof e.mark === 'number' ? 1 : 0); if (d < r && d2 < nd && free) { nd = d2; near = e; } } if (e.touch && !e.hide && free && dist(e, P) < (e.tr || 24)) { const f = e.touch; if (!e.tk || G.t - e.tk > 1.2) { e.tk = G.t; f(e); } } }
    if (key.q && G.id !== "yume" && !trans) { held += dt; if (held > 0.8) { held = 0; key.q = 0; home(); } } else held = 0;
    if (!viewR) { linkHop(dt); for (const p of G.plats) if (p.upd) p.upd(p, dt); } for (const b of G.balls || []) if (!viewR) b.upd(dt); if (G.sc.upd && !viewR) G.sc.upd(dt); if (G.upd2 && !viewR) G.upd2(dt); if (G.stage && G.stage.upd && !viewR) G.stage.upd(dt);
  }
  for (const b of parts) { b.t += dt; const k = 1 - dt * b.drag; for (const p of b.p) { p[0] += p[3] * dt; p[1] += p[4] * dt; p[2] += p[5] * dt; p[4] -= b.g * dt; p[3] *= k; p[4] *= k; p[5] *= k; if (p[1] < 0.03 && b.g > 0 && !b.glow) { p[1] = 0.03; p[3] = p[5] = 0; } } } parts = parts.filter((b) => b.t < b.life);
  G.lights = G.lights.filter((l) => !l.end || l.end > G.t);
  if (trans && !G.loading) { trans.t += dt; const u = trans.t / trans.d; if (trans.k === "crt" && !trans.sw) { crt(u); if (u >= 1) { trans.sw = 1; post.fade = 1; post.fc = [0, 0, 0]; const q = trans; load(q.id, q.at).then(() => { q.t = 0; q.d = 0.9; q.k = "black"; post.fc = [0, 0, 0]; crt(-1); }); } } else if (!trans.sw) { post.fade = clamp(u * 1.3 - 0.25, 0, 1); post.warp = trans.k === "warp" ? u * u : 0; post.fc = trans.c || (trans.k === "black" ? [0.02, 0.02, 0.04] : trans.k === "warp" ? G.env.hor : [1, 1, 1]); if (u >= 1) { trans.sw = 1; const q = trans; load(q.id, q.at).then(() => { q.t = 0; if (q.k === "warp" && !q.c) post.fc = G.env.hor; }); } } else { post.fade = clamp(1 - u, 0, 1); post.warp = trans.k === "warp" ? (1 - u) ** 2 * 0.8 : 0; if (u >= 1) { post.fade = post.warp = 0; trans = null; } } } else if (!trans && !G.loading && !G.holdFade) post.fade = Math.max(0, post.fade - dt);
  if (G.sc && !G.loading) { const c = camNow(), k = cam.cine ? 1 : 1 - Math.exp(-dt * 6); if (G.stage && G.stage.cam) Object.assign(cam, { x: 0, y: 0, h: 1, d: 20, p: 0.2, fov: 0.62, yaw: 0 }, G.stage.cam()); else for (const q of ["x", "y", "h", "d", "p", "yaw", "fov"]) cam[q] = lerp(cam[q], c[q], k); }
}

// ---- 描く ----
const PX = { spr(name) { return spr(name); } };
function quad(o) { G.quads.push(o); }
// 絵を、世界の (x, y) に立てる。h は浮かぶ高さ(立体の長さ)
function stand(t, u, x, y, o = {}) { const w = u[2] * U * (o.sc || 1), h = u[3] * U * YS * (o.sc || 1); quad({ t, u, X: X3(x), Y: o.h || 0, Z: Z3(y), w: o.w || w, h: o.hh || h, k: o.k || 0, dep: o.dep, sway: o.sway, flip: o.flip, em: o.em, al: o.al, ro: o.ro, c: o.c, nofog: o.nofog, glow: o.glow }); }
function kiDraw() {
  if (P.hide) return; const f = P.fx, hat = f === "ic_ehagaki" || P.hat, [t, p] = spr(hat ? "@ki_hat" : "@ki_walk") || spr("@ki_walk"), t0 = G.t, spin = f === "ic_slice" && (P.spin > 0 || Math.floor(t0 * 0.35) % 3 === 0), d = spin ? [0, 3, 1, 2][(t0 * (P.spin > 0 ? 16 : 7) | 0) % 4] : P.dir, fr = P.mov && !P.air ? 1 + (P.step | 0) % 6 : 0, car = f === "ic_fuda";
  const s = P.sc, q = P.sq, sy = (1 + Math.sin(t0 * 2) * 0.012 - Math.sin(q * 4.7) * q * 0.28 + (P.air ? clamp(P.vh * 0.02, -0.1, 0.18) : 0)) * (held > 0 ? 0.75 + Math.sin(t0 * 40) * 0.04 : 1), sx = 1 / Math.sqrt(Math.max(0.35, sy)), y0 = P.h + (P.sink ? -Math.max(0, (trans ? trans.t : 0)) * 1.4 : 0);
  let c, em = 0, al = P.al * (f === "ic_kaitou" ? 0.55 : 1); if (f === "ic_kori") c = [0.7, 0.93, 1, 0.42]; if (f === "ic_mango") c = [1, 0.62, 0.18, 0.4]; if (f === "ic_kaizu") { c = [0.25, 0.7, 1, 0.6]; em = 0.55 + Math.sin(t0 * 2) * 0.12; } if (f === "ic_slice") c = [1, 0.72, 0.25, 0.35]; if (f === "ic_kaitou") c = [1, 1, 1, 0.55]; if (f === "ic_nouhin" && P.al < 1) c = [0.8, 0.92, 1, 0.6];
  if (car) { const b = spr("@bogicar_e_ki"); if (b) { const L = P.dir === 3; stand(b[0], b[1], P.x, P.y, { h: y0 + Math.abs(Math.sin(P.step * 2)) * 0.05, flip: L, sc: s }); stand(b[0], b[1], P.x, P.y - 0.9, { h: y0, flip: L, sc: s, c: [0, 0, 0, 0.6] }); return; } }
  const cell = [p[0] + fr * 64 + 8, p[1] + d * 64 + 18, 48, 30], w = 48 * U * s * sx, h = 30 * U * YS * s * sy, base = -1.2 * U * s;
  for (let i = 0; i < 3; i++) quad({ t, u: cell, X: X3(P.x), Y: y0 + base, Z: Z3(P.y) - i * 0.05 * s, w, h, k: 0, em, al, c: i ? [0.25, 0.2, 0.12, 0.45] : c });
  if (f && !hat && f !== "ic_mango") { const i = spr("@" + f); if (i) { const bob = Math.sin(t0 * 2.4) * 0.04; for (let k = 0; k < 2; k++) quad({ t: i[0], u: i[1], X: X3(P.x), Y: y0 + (f === "ic_hasu" ? 1.0 : 0.95) * s * sy + bob, Z: Z3(P.y) - k * 0.05, w: 26 * U * s, h: 26 * U * YS * s, em: f === "ic_kaizu" ? 0.6 : 0, al, c: k ? [0, 0, 0, 0.5] : undefined }); } }
  if (G.hold) { const i = spr("@" + G.hold.s) || spr(G.hold.s), a = G.t - G.hold.t; if (i) { const Y = y0 + 1.5 + ease(a * 2) * 0.5 + Math.sin(a * 3) * 0.06; quad({ t: i[0], u: i[1], X: X3(P.x), Y, Z: Z3(P.y) + 0.1, w: 1.7, h: 1.7 * YS, em: 1 }); quad({ t: "#", u: [64, 0, 64, 64], X: X3(P.x), Y: Y - 1.2, Z: Z3(P.y) - 0.2, w: 5, h: 5, glow: 1, c: [1, 0.85, 0.5], al: 0.8 }); } }
}
function draw() {
  if (!G.sc || !G.env) return; G.quads = []; const e = G.env, lights = [], sc = G.sc, R = e.fog[1] / U + 120, vis = (o, m = 0) => { const a = wd(o.x, P.x, 0), b = wd(o.y, P.y, 1); return Math.abs(a) < R + m && Math.abs(b) < R + m ? [P.x + a, P.y + b] : null; };
  const cx = cam.x, cy = cam.y;
  for (const p of G.places) if (p.d.wall) { const a = vis({ x: p.x + p.w / 2, y: p.y + p.d.gy }, p.rep ? 2600 : 900); if (a) for (const i of p.rep ? [0, -1, 1] : [0]) stand(p.m + ".w", [0, 0, p.d.gw, p.d.wall], a[0] - (p.w - p.d.gw) / 2 + i * p.d.gw, a[1], { k: 2, flip: !!i }); }
  for (const s of G.scat) { const a = vis(s); if (!a) continue; stand(s.t, s.u, a[0], a[1], { sc: s.sc, sway: s.sway, flip: s.flip, h: s.h, al: s.al }); const n = Math.hypot(a[0] - cx, a[1] - cy) < 420; if (n) stand(s.t, s.u, a[0], a[1] - 0.9, { sc: s.sc, sway: s.sway, flip: s.flip, h: s.h, al: s.al, c: [0, 0, 0, 0.6] }); if (s.glow && n) lights.push({ x: a[0], y: a[1], z: s.glow[4], r: s.glow[3], c: s.glow }); }
  for (const n of G.ents) {
    if (n.hide || !n.t) { if (n.light && !n.hide) lights.push({ x: n.x, y: n.y, z: n.light[4], r: n.light[3], c: n.light }); continue; } const a = vis(n, 300); if (!a) continue;
    const sy = 1 - Math.sin(n.sq * 4.7) * n.sq * 0.22, u = n.frames ? [n.u[0] + ((G.t * (n.fps || 6) | 0) % n.frames) * n.u[2], n.u[1], n.u[2], n.u[3]] : n.u, h = n.h + (n.hop || 0) + (n.jh || 0) + (n.bob ? Math.sin(G.t * 1.4 + n.x) * n.bob : 0), w = u[2] * U * n.sc / Math.sqrt(sy), hh = u[3] * U * YS * n.sc * sy;
    const o = { t: n.t, u, X: X3(a[0]), Y: h, Z: Z3(a[1]), w, h: hh, k: n.k || 0, dep: (n.dep || 0) * U, sway: n.sway, flip: n.flip, em: n.em, al: n.al, ro: n.ro, c: n.c }; quad(o);
    if (!n.k && n.al >= 1 && Math.hypot(a[0] - cx, a[1] - cy) < 430) for (let i = 1; i < 3; i++) quad({ ...o, Z: o.Z - i * 0.045, c: [0, 0, 0, 0.62], em: 0 });
    if (n.light) lights.push({ x: a[0], y: a[1], z: n.light[4], r: n.light[3], c: n.light }); if (n.halo) quad({ t: "#", u: [64, 0, 64, 64], X: X3(a[0]), Y: h + (n.halo[4] || 0) - n.halo[3] / 2, Z: Z3(a[1]) + 0.1, w: n.halo[3], h: n.halo[3], glow: 1, c: n.halo, al: 0.75 + Math.sin(G.t * 2.4 + n.x) * 0.2 });
  }
  for (const l of G.lights) { const a = vis(l); if (!a) continue; const f = l.flick ? 0.85 + 0.15 * Math.sin(G.t * 9 + l.x) * Math.sin(G.t * 5.3) : 1; lights.push({ x: a[0], y: a[1], z: l.z, r: l.r, c: l.c.map((v) => v * f) }); if (l.halo) quad({ t: "#", u: [64, 0, 64, 64], X: X3(a[0]), Y: l.z - l.halo / 2, Z: Z3(a[1]) + 0.05, w: l.halo, h: l.halo, glow: 1, c: l.c.map((v) => v * 0.55 * f) }); }
  if (P.fx === "ic_kaizu") lights.push({ x: P.x, y: P.y, z: 1, r: 8 + P.glow * 26, c: [0.15, 0.6 + P.glow, 1.1 + P.glow] }); if (sc.lamp) lights.push({ x: P.x, y: P.y + 6, z: 1.6, r: 9, c: sc.lamp });
  if (!G.stage || G.stage.ki) kiDraw(); if (near && !G.lock && !trans) { const h = near.t ? (near.mark ?? near.u[3] * U * YS * near.sc + near.h) : near.mark ?? 1.6; quad({ t: "void.s", u: markU(), X: X3(near.x), Y: h + 0.25 + Math.abs(Math.sin(G.t * 4)) * 0.18, Z: Z3(near.y) + 0.15, w: 0.75, h: 0.6, em: 1 }); }
  for (const b of parts) { const k = (1 - b.t / b.life); for (const p of b.p) quad({ t: "#", u: b.u, X: p[0], Y: p[1] - b.s / 2, Z: p[2], w: b.s * (b.glow ? 0.5 + k * 0.5 : 0.4 + k * 0.6), h: b.s * (b.glow ? 0.5 + k * 0.5 : 0.4 + k * 0.6), glow: b.glow, em: b.glow ? 0 : 0.35, al: b.glow ? k : Math.min(1, k * 2), c: b.glow ? b.c : [...b.c, 1], nofog: 1 }); }
  if (G.rise) { G.rise = G.rise.filter((r) => G.t - r.t < 0.95); for (const r of G.rise) { const k = (G.t - r.t) / 0.9; quad({ t: "#", u: [64, 0, 64, 64], X: X3(r.x) + Math.sin(k * 14) * 0.08, Y: r.h * (1 - (1 - k) ** 2), Z: Z3(r.y), w: 0.8, h: 1.8, glow: 1, c: [1, 0.85, 0.6] }); } }
  if (CE && CS[G.id]) lights.length = 0; else fall(sc.fall); if (sc.draw && !(CE && CS[G.id])) sc.draw(quad, stand, lights); if (G.stage && G.stage.draw && !(CE && CS[G.id])) G.stage.draw(quad, stand, lights);
  const sx = (Math.random() - 0.5) * shakeA, sz = (Math.random() - 0.5) * shakeA, t = [X3(cam.x) + sx, cam.h + sz, Z3(cam.y)], cp = Math.cos(cam.p), ey = [t[0] + Math.sin(cam.yaw) * cp * cam.d, t[1] + Math.sin(cam.p) * cam.d, t[2] + Math.cos(cam.yaw) * cp * cam.d]; ey[1] = Math.max(0.35, ey[1]);
  if (CE && G.shot && G.shot.gen === G.gen) { shotDraw(); bubbles([t[0], 0, t[2]], 0); return; }
  if (CE && CS[G.id]) { clayDraw(ey, t); bubbles([t[0], 0, t[2]], 0); return; }
  const L = lights.map((l) => ({ x: X3(l.x), y: l.z, z: Z3(l.y), r: l.r, c: [l.c[0], l.c[1], l.c[2]], d: Math.hypot(l.x - cx, l.y - cy) })).sort((a, b) => a.d - b.d), cen = [t[0], G.stage ? 0 : P.h, t[2]];
  const fl = G.flash || 0; E.render({ env: e, q: G.quads, cam: { e: ey, t, yaw: cam.yaw, fov: cam.fov }, cen, occ: cam.cine ? 0.7 : 0.93, lights: L, time: G.t, places: G.places.map((p) => ({ t: p.m + ".g", x: p.x, y: p.y + p.d.gy, w: p.d.gw, h: p.d.gh, fe: p.fe ?? (sc.room ? 0 : 30), water: p.water })), post: { warp: post.warp + (sc.heat ? 0.004 + 0.003 * Math.sin(G.t * 1.4) : 0), fade: Math.max(post.fade, Math.min(1, fl)), fc: fl > post.fade ? G.fc : post.fc, inv: clamp(post.inv, 0, 1), gray: post.gray, pix: post.pix, sat: post.sat, dof: (cam.cine ? 0.6 : 1) * e.dof * (G.stage ? G.stage.dof ?? 0.4 : 1), zoomb: post.zoomb } });
  bubbles(cen, e.curve);
}
function bubbles(cen, curve) {
  for (const b of [...$("bub").children]) { if (G.t > b.end) { b.remove(); continue; } if (G.shot) { b.style.transform = `translate(${innerWidth / 2}px,${innerHeight * 0.86}px) translate(-50%,-100%)`; continue; } const n = b.e, top = n === P ? P.h + 1.5 * P.sc : n.t ? n.h + n.u[3] * U * YS * n.sc + 0.2 : n.mark ?? 1.8, q = E.project(X3(P.x + (n === P ? 0 : wd(n.x, P.x, 0))), top, Z3(P.y + (n === P ? 0 : wd(n.y, P.y, 1))), cen, curve); if (q) { const w = b.offsetWidth / 2 + 8; b.style.transform = `translate(${clamp(q[0], w, innerWidth - w)}px,${clamp(q[1], 60, innerHeight - 40)}px) translate(-50%,-100%)`; } }
}
let mU = null; const markU = () => mU || (mU = D.sheets.void.p.mark);
// 降るもの: 雪、葉、花びら、雨、光る塵
let fl = null; function fall(k) {
  if (!k) return; const N = { snow: 150, leaf: 46, petal: 46, rain: 170, dust: 46, ash: 60 }[k]; if (!fl || fl.k !== k) fl = { k, d: Array.from({ length: N }, () => [Math.random() * 44, Math.random() * 18, Math.random() * 44, Math.random() * 6.3]) };
  const x0 = X3(cam.x), z0 = Z3(cam.y), v = { snow: 1.5, leaf: 1.3, petal: 1, rain: 17, dust: -0.12, ash: 0.5 }[k], t = G.t;
  for (const f of fl.d) { const y = (((f[1] - t * v) % 18) + 18) % 18, w = k === "rain" ? 0 : Math.sin(t * 0.8 + f[3]) * 0.7, x = x0 - 22 + ((((f[0] - x0 + w + t * (k === "rain" ? 2 : 0.5)) % 44) + 44) % 44), z = z0 - 26 + ((((f[2] - z0) % 44) + 44) % 44), s = k === "snow" ? 0.09 + (f[3] % 1) * 0.1 : 0.42; if (k === "dust") quad({ t: "#", u: [64, 0, 64, 64], X: x, Y: y * 0.5, Z: z, w: 0.16, h: 0.16, glow: 1, c: G.env.sunC.map((c) => c * 1.6), al: 0.5 + 0.5 * Math.sin(t * 2 + f[3] * 5) }); else quad({ t: "#", u: k === "leaf" ? [0, 16, 10, 14] : k === "petal" ? [14, 16, 9, 9] : k === "rain" ? [32, 0, 2, 30] : [0, 0, 8, 8], X: x, Y: y, Z: z, w: k === "rain" ? 0.025 : s, h: k === "rain" ? 1.1 : s, ro: k === "leaf" || k === "petal" ? t * 1.6 + f[3] : 0, em: k === "snow" ? 0.5 : 0.2, al: k === "rain" ? 0.4 : 1, c: k === "leaf" ? [0.95, 0.66 + (f[3] % 1) * 0.16, 0.16, 1] : k === "petal" ? [0.98, 0.72, 0.82, 1] : k === "rain" ? [0.8, 0.86, 1, 1] : k === "ash" ? [0.35, 0.3, 0.3, 1] : [1, 1, 1, 1], nofog: 1 }); }
}

let last = 0, slow = 0, nf = 0;
function frame(ms) {
  if (!(DEBUG && G.stop)) requestAnimationFrame(frame); const raw = ms - last, dt = clamp(raw / 1000, 0, 0.05); last = ms;
  try { if (G.ff) { for (let i = 0; i < 7 && G.ff; i++) { update(1 / 24); if (viewR && !G.ffv) { G.ffv = 1; viewR(); G.ffv = 0; } ffCheck(); } } else update(dt); if (!G.loading) draw(); } catch (e) { console.error(e.message, e.stack); G.stop = 1; }
  if (!DEBUG && ++nf > 100 && document.visibilityState === "visible" && !G.loading) { slow = Math.max(0, slow + (raw > 25 && raw < 200 ? 1 : -0.6)); if (slow > 60 && E.scale > 0.42) { E.scale *= 0.82; slow = 0; } }
  $("ring").style.strokeDashoffset = 126 * (1 - Math.min(1, held / 0.8));
}
(async () => {
  if (document.readyState === "loading") await new Promise((r) => addEventListener("DOMContentLoaded", r));
  try { E = new Engine($("c")); } catch (e) { console.error(e.message); $("ng").hidden = false; return; } try { CE = new Clay(E); } catch (e) { console.error(e.message); CE = null; }
  D = await (await fetch("../data.json?v=34")).json(); bind(); bindThumb(); const back = DEBUG && !/resume/.test(location.search) ? null : resume(); await load(back ? back.id : "yume", back ? back.at : null); if (back && back.fx && st.fx.includes(back.fx)) P.fx = back.fx; dots(); $("ld").remove();
  addEventListener('unhandledrejection', (e) => { if (e.reason === 0) e.preventDefault(); }); if (DEBUG) window.N = { hopTo, photo, shoot, album, PH: () => PH, framed,  gp, isFree, hintAt: () => G.hintAt && G.hintAt(), stick: () => stick(), tapAt, walkTo, leap, tp, aDown, aUp, guideTo: () => NEXT(),  shot: (n, s) => clayLoad(n).then(() => { G.shot = { n, t0: G.t - s, gen: G.gen, talk: 1e9 }; }), G, P, cam, st, post, load, update, draw, setFx, act, menu, key, E, find, D, blocked, viewOn: () => !!viewR, get near() { return near; }, get trans() { return trans; }, get view() { return viewR; }, SC, run(s) { for (let i = 0; i < s * 30; i++) update(1 / 30); } };
  requestAnimationFrame(frame);
})();
