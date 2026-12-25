// こねる版: 粘土のからだで解く。部屋、凍った湖、金星を作り直した見本
"use strict";
const R0 = (x, y) => ({ x: G.o[0] + x, y: G.o[1] + y }), relX = (x) => (((x - G.o[0]) % 2048) + 2048) % 2048, HOTS = (x, y) => G.ents.find((e) => e.fn && Math.hypot(e.x - G.o[0] - x, e.y - G.o[1] - y) < 5) || R0(x, y);
const ORDER = ["lake", "kinsei", ...FROM.filter((w) => w !== "lake" && w !== "kinsei")], gotOf = (w) => got(FX[FROM.indexOf(w)]) && (w !== "lake" || fl_("chan"));

// ---- 部屋: 台座を、目の前に。まず一つだけ、あかりがついている ----
SC.yume.start = [0, 46]; SC.yume.face = 1;
SC.yume.ents = () => [{ s: "@tatami", x: 0, y: 0, k: 1, h: 0.12, sc: 1.5 }, { s: "@chabudai", x: -44, y: 26, sc: 1 }, { s: "@door", id: "door", x: 0, y: -420, sc: 1.3 },
  ...ORDER.flatMap((w, i) => { const row = i < 5 ? 0 : 1, n = row ? i - 5 : i, x = row ? (n - 3) * 92 : [0, 1, -1, 2, -2][n] * 96, y = (row ? -262 : -140) + Math.abs(x) * 0.12, next = ORDER.find((q) => !gotOf(q)) === w; return [{ s: "@pedestal", id: "p_" + w, x, y, sc: 0.9, reach: 50, mark: 4.2, r: 18, fn: () => { find("f_" + w).vh = 5; G.go(w); } }, { s: "@frag_" + w, id: "f_" + w, x, y: y + 1, h: 1.85, sc: next ? 1.2 : 0.95, bob: next ? 0.14 : 0.05, em: 0.25, halo: next ? [1, 0.8, 0.35, 7, 1.4] : gotOf(w) ? [0.6, 0.85, 1, 2.6, 0.8] : null }]; })];
wrapEnter("yume", () => { G.wt = st.fx.length ? 7 : 2.4; for (const w of ORDER) { const e = find("p_" + w); if (!gotOf(w)) continue; const p = R0(0, 0); ent({ s: "@omi_" + FX[FROM.indexOf(w)].slice(3), x: e.x + 13, y: e.y + 16, h: 0.05, sc: 1.1 }); } });

// ---- 凍った湖: 氷のからだを拾う → かぼちゃを、すべらせて鍋へ → 雪だるまがとけて、戸があく ----
addG("lake", "neru"); addMap("lake", { "@kabocha": { m: "none" }, "@hole": { m: "icehole", lift: -0.28 }, "@wall": { m: "snowwall" }, "@bits": { m: "snowbits" }, "@hoto": { m: "hoto" } });
const LAKE_GOAL = [246, 500], LAKE_HOLE = [150, 404], LAKE_K0 = [118, 336], iceAt = (x, y) => lkIce((x - G.o[0] - 240) / 16, ((y - G.o[1] - 352) / 16) * 1.3) < 0;
SC.lake.slip = () => iceAt(P.x, P.y);
SC.lake.enter = function () {
  lowPines(); const C = (t, o) => ent({ s: t, ...o }), shard = find("shard"), s0 = R0(82, 560); shard.x = s0.x; shard.y = s0.y; Object.assign(shard, { h: 0.1, bob: 0.06, halo: [0.4, 0.8, 1, 4.4, 0.4], hide: got("ic_kori") }); const grab = play(async (e) => { if (shard.hide) return; Snd.play("ring"); burst(shard.x, shard.y, 0.3, { n: 24, v: 3, c: [0.7, 0.95, 1], glow: 1, s: 0.4, u: [64, 0, 64, 64] }); shard.hide = 1; await give("ic_kori"); power(); }); shard.fn = grab; shard.touch = grab; shard.tr = 26;
  if (got("ic_kori") && !P.fx) P.fx = "ic_kori"; on("car", { fn: play(async (e) => { face(e); await say("ki", "ちゃん", 1.1); await view("v_window"); setF("window"); }), r: 0, light: [1, 0.8, 0.5, 5, 0.8] });
  const door = hot(419, 536, () => { Snd.play("knock"); G.go("lake_shop", "door", { k: "black", d: 0.4, snd: "page" }); }, { mark: 3, when: () => !!fl_("lkOpen") }); G.lights.push({ x: W(395, 545)[0], y: W(395, 545)[1], z: 1.4, r: 8, c: [1, 0.55, 0.2] });
  const g = R0(...LAKE_GOAL), pot = C("@hoto", { id: "pot", x: g.x, y: g.y, r: 26 }), h0 = R0(...LAKE_HOLE); C("@hole", { id: "hole", x: h0.x, y: h0.y }); const cook = fl_("lkPot"); if (cook) { G.lights.push({ x: g.x, y: g.y + 14, z: 0.8, r: 12, c: [1.5, 0.7, 0.2], halo: 4, flick: 1 }); }
  let wall = null, hits = 0; if (!fl_("lkOpen")) { const w = R0(410, 554); wall = C("@wall", { id: "wall", x: w.x, y: w.y, r: 38, fn: null }); }
  const crumble = () => { if (!wall || wall.hide) return; wall.hide = 1; wall.r = 0; Snd.play("boom"); shake(0.5); burst(wall.x, wall.y, 1.6, { n: 70, v: 6, c: [1, 1, 1], g: 9 }); C("@bits", { x: wall.x, y: wall.y + 4 }); setF("lkOpen"); G.beat = (G.beat || 0) + 1; }, hit = (n) => { if (!wall || wall.hide || G.t - (wall.ht || -9) < 0.45) return; wall.ht = G.t; hits += n; wall.sq = 1; Snd.play("knock"); shake(0.2); burst(wall.x, wall.y + 20, 1.6, { n: 22, v: 4, c: [1, 1, 1], g: 9 }); wall.sc = 1 - hits * 0.07; if (hits >= 4) crumble(); };
  // かぼちゃ。押せばころがり、氷の上では、よくすべる
  const K = (G.kab = { x: 0, y: 0, vx: 0, vy: 0, h: 9, vh: 0, a: 0, ax: [1, 0], on: 0 }), drop = () => { const p = R0(...LAKE_K0); Object.assign(K, { x: p.x, y: p.y, vx: 0, vy: 0, h: 11, vh: 0, on: 1, out: 0 }); }; if (!cook) drop();
  const boil = play(async () => { K.on = 2; const x0 = K.x, y0 = K.y; Snd.play("jump"); await camTo({ x: g.x, y: g.y, h: 1.4, d: tall() ? 21 : 15, p: 0.3 }, 0.5); await during(0.6, (k) => { K.x = lerp(x0, g.x, k); K.y = lerp(y0, g.y, k); K.h = Math.sin(k * 3.14) * 3.4 + k * 1.7; K.a += 0.2; }); K.on = 0; Snd.play("splash"); burst(g.x, g.y, 2.4, { n: 40, v: 4, c: [0.9, 0.62, 0.25], g: 9 }); shake(0.3); G.lights.push({ x: g.x, y: g.y + 14, z: 0.8, r: 12, c: [1.5, 0.7, 0.2], halo: 4, flick: 1 }); setF("lkPot"); await wait(0.5); Snd.play("chime"); await say("ki", "ほうとう", 1); if (wall && !wall.hide) { await camTo({ x: wall.x, y: wall.y, h: 1.6, d: tall() ? 24 : 17, p: 0.26 }, 0.8); await during(0.9, (k) => { wall.sc = 1 - k * 0.5; wall.ro = Math.sin(k * 30) * 0.05; if (Math.random() < 0.4) steamAt(wall.x, wall.y + 10, 1, 2); }); crumble(); await wait(0.6); } });
  let wet = 0, dunk = 0; const splash = (x, y) => { Snd.play("splash"); burst(x, y, 0.1, { n: 34, v: 5, c: [0.6, 0.85, 1], g: 10 }); };
  G.onLand = (c) => { if (wall && !wall.hide && dist(wall, P) < 78 && c > 0.3) hit(c > 0.8 ? 2 : 1); if (K.on === 1 && Math.hypot(K.x - P.x, K.y - P.y) < 40 && c > 0.3) { const a = K.x - P.x, b = K.y - P.y, l = Math.hypot(a, b) || 1; K.vx += (a / l) * 160 * c; K.vy += (b / l) * 160 * c; K.vh = 4; } };
  G.sc.upd = (dt) => {
    if (cook || fl_("lkPot")) { if (Math.random() < dt * 5) steamAt(g.x, g.y, 2.8, 1); }
    if (P.tint && wet > 0) { wet -= dt; P.tint = wet > 0 ? [0.4, 0.7, 1, Math.min(0.5, wet * 0.3)] : null; }
    if (wall && !wall.hide && Math.hypot(P.vx, P.vy) > 185 && dist(wall, P) < 60 && dx(wall, P) * P.vx + dy(wall, P) * P.vy > 0) { hit(2); P.vx *= -0.7; P.vy *= -0.7; P.boost = 0; P.vh = 3; P.air = true; }
    if (dunk <= 0 && !G.lock && !P.air && Math.hypot(P.x - h0.x, P.y - h0.y) < 22) { dunk = 0.7; P.hide = true; G.path = null; splash(P.x, P.y); P.vx = P.vy = 0; } if (dunk > 0) { dunk -= dt; P.x = h0.x; P.y = h0.y; if (dunk <= 0) { P.hide = false; splash(P.x, P.y); P.h = 0.01; P.vh = 8; P.air = true; P.pw = 0; P.lv = [60, 62]; wet = 4; P.tint = [0.4, 0.7, 1, 0.5]; say("ki", "……！", 0.9); dunk = -1; } }
    if (K.out > 0) { K.out -= dt; if (K.out <= 0) drop(); return; } if (K.on !== 1) return;
    if (K.h > 0 || K.vh > 0) { K.vh -= 20 * dt; K.h += K.vh * dt; if (K.h <= 0) { K.h = 0; if (K.vh < -5) { Snd.play("knock"); burst(K.x, K.y, 0.1, { n: 12, v: 2, c: [1, 1, 1] }); } K.vh = K.vh < -5 ? -K.vh * 0.3 : 0; } }
    const a = K.x - P.x, b = K.y - P.y, d = Math.hypot(a, b) || 1, R = 27 * Math.max(0.8, P.sc); if (d < R && P.h < 1 && K.h < 1 && dunk <= 0) { const nx = a / d, ny = b / d, rv = P.vx * nx + P.vy * ny - (K.vx * nx + K.vy * ny); K.x = P.x + nx * R; K.y = P.y + ny * R; if (rv > 0) { const p = rv * (1.25 + 0.5 * (P.sc - 1)); K.vx += nx * p; K.vy += ny * p; if (rv > 30) Snd.play("knock"); if (rv > 90) { P.vx *= 0.35; P.vy *= 0.35; P.boost = 0; burst(K.x - nx * 13, K.y - ny * 13, 0.8, { n: 8, v: 2, c: [1, 1, 1] }); } } }
    // 行き先のほうへ、ほんのすこし曲がる
    const ice = iceAt(K.x, K.y), v = Math.hypot(K.vx, K.vy), tx = g.x - K.x, ty = g.y - K.y, td = Math.hypot(tx, ty) || 1; if (v > 20 && td < 210 && (K.vx * tx + K.vy * ty) / (v * td) > 0.6) { K.vx = lerp(K.vx, (tx / td) * v, dt * 1.6); K.vy = lerp(K.vy, (ty / td) * v, dt * 1.6); }
    const f = Math.exp(-dt * (ice ? 0.42 : 1.9)); K.vx *= f; K.vy *= f; const nx = K.x + K.vx * dt, ny = K.y + K.vy * dt, bad = (x, y) => { const q = x - G.o[0], w = y - G.o[1]; return q < 8 || q > 470 || w < 296 || w > 566 || (blocked(x, y) && Math.hypot(x - g.x, y - g.y) > 40); }; if (bad(nx, K.y)) { K.vx *= -0.6; if (v > 40) Snd.play("knock"); } else K.x = nx; if (bad(K.x, ny)) { K.vy *= -0.6; if (v > 40) Snd.play("knock"); } else K.y = ny; if (v > 3) { K.a += (v * dt) / 14; K.ax = [K.vx / v, K.vy / v]; }
    if (Math.hypot(K.x - h0.x, K.y - h0.y) < 21 && K.h < 0.2) { splash(K.x, K.y); K.on = 0; K.out = 1.2; return; } if (td < 46 && !G.lock) boil();
  };
  const tire = play(async () => {}); void tire;
};
{ const d0 = CS.lake.draw; CS.lake.draw = (o) => { if (d0) d0(o); const K = G.kab; if (!K || !K.on || G.id !== "lake") return; const x = o.X(K.x), z = o.Z(K.y), y = Math.max(o.GH(x, z), -0.36) + 0.8 + K.h * 1.5, r = Math.atan2(K.ax[0], K.ax[1] * 1.3); o.put("kabocha", { x, y, z, s: 1.05, r, p: K.a }); if (K.h > 1) o.bb.push(glowP(x, 0.2, z, 1.4, 0.7, [0.05, 0.08, 0.2], 0.2)); }; }
wrapEnter("lake_shop", () => { const c = find("chair"), f0 = c && c.fn; if (c) c.fn = (e) => f0(e); });

// ---- 金星: 生地を、ふんでのばす → きこりが飛びこむ → 熱い地面を、飛び石でわたって、ピザを取りもどす ----
addG("kinsei", "neru"); MASK["kinsei.sancho"].wall = [[304, 156, 342, 184]]; const DOUGH = [236, 292], TABLE = [262, 214], SLABS = [[478, 262], [536, 236], [594, 266], [652, 240], [708, 262]], VEN = [770, 250];
addMap("kinsei", { "@slab": { m: (n) => "slab" + (n.i % 2), k: 1.22, lift: -0.02 }, "@board": { m: "board", k: 0.95 }, "@table": { m: "ktable" }, "@dough": { m: "none" } });
SC.kinsei.start = [96, 262]; SC.kinsei.lights = [{ x: VEN[0], y: 240, z: 1.4, r: 18, c: [1, 0.55, 0.12] }]; CS.kinsei.lights = [[(VEN[0] - 320) / 16 + 1, 3, ((VEN[1] - 192) / 16) * 1.3 + 2, 15, 5.4, 1.9, 0.35, 1], [-9.3, 2.6, -5, 9, 1.4, 1.0, 0.5, 0]];
SC.kinsei.enter = function () {
  const kz = () => st.flags.kz || 0, set = (v) => { setF("kz", v); G.beat = (G.beat || 0) + 1; }; if (got("ic_slice") && !kz()) set(0); P.carry = kz() === 3 ? ["pz"] : null; G.peel = null; const ven = find("venera"), V = R0(...VEN); Object.assign(ven, { x: V.x, y: V.y, r: 40, fn: null, halo: [1, 0.5, 0.15, 6, 1.6] }); const ch = find("chirin"); if (ch) ch.hide = 1;
  hot(320, 186, play(() => view("v_thermo")), { mark: 3, reach: 44 }); on("anemo", { upd: (e) => { e.ro = Math.sin(G.t * 1.6) * 0.02; } }); const T_ = R0(...TABLE), B = R0(...DOUGH), slabs = SLABS.map(([x, y], i) => ent({ s: "@slab", i, ...R0(x, y) })); ent({ s: "@table", id: "ktab", ...T_, r: 20 }); ent({ s: "@board", ...B });
  const go_ = ent({ s: "goron", id: "goron", ...R0(176, 232), fn: () => say("goron", kz() ? "！" : "アクション", 1) }), ck = ent({ s: "kikikori", id: "kikikori", ...R0(316, 300), fn: () => say("kikikori", "ジー……", 1) }), k = ent({ s: "@kikori", id: "kiko", ...R0(278, 268), hide: kz() >= 2 ? 1 : 0, fn: () => { k.vh = 4; say("kiko", "ピザ", 0.9); } });
  const D_ = (G.dough = { x: B.x, y: B.y, f: kz() ? 1 : 0, w: 0, hide: kz() ? 1 : 0 });
  // 生地ができた。きこりが、待ちきれない
  const bake = play(async () => {
    const z = ent({ s: "@k_pizza_top", x: B.x, y: B.y, k: 1, h: 0.42, sc: 0.36, em: 0.2 }); D_.hide = 1; Snd.play("chime"); for (let i = 0; i < 4; i++) { k.vh = 5; Snd.play("pop"); burst(B.x, B.y, 1.8, { n: 12, v: 2.6, c: [[0.85, 0.2, 0.15], [1, 0.95, 0.8], [0.3, 0.6, 0.2]][i % 3] }); await wait(0.24); } await say("kiko", "ピザ", 0.8);
    z.upd = () => { z.x = k.x; z.y = k.y + 1; z.h = 2.2 + (k.hop || 0) + (k.jh || 0); z.hide = k.hide; }; Snd.play("pi"); go_.vh = ck.vh = 4; camTo({ x: V.x - 90, y: V.y, h: 1.8, d: tall() ? 32 : 22, p: 0.26 }, 1.5).catch(() => {}); await mv(k, V.x - 70, V.y - 6, 1.7, 11); k.vh = 7; Snd.play("jump"); await mv(k, V.x - 12, V.y - 2, 0.55); k.hide = 1; set(2); Snd.play("boom"); flash([1, 0.85, 0.5], 0.6); shake(0.5); burst(V.x - 14, V.y + 6, 2, { n: 40, v: 5, c: [1, 0.6, 0.2], glow: 1, s: 0.8, u: [64, 0, 64, 64], g: -2, life: 1.2 }); z.upd = null; z.hide = 1; await wait(0.5);
    k.hide = 0; k.tint = [0.05, 0.04, 0.045, 0.95]; k.x = V.x + 34; k.y = V.y - 30; for (let i = 0; i < 3; i++) steamAt(k.x, k.y, 1.4, 8, [0.16, 0.14, 0.14]); mv(k, V.x + 190, V.y - 66, 2.6, 8).catch(() => {}); await during(2.4, (u) => { k.al = clamp(1.4 - u * 1.4, 0.01, 1); }); k.hide = 1; await say("ki", "……", 0.8);
  });
  if (kz() === 1) set(0); let heat = 0, hurt = 0, steam = 0; const safe0 = R0(424, 262); let safe = safe0; const onSlab = (x, y, r = 27) => { let b = null, m = r; for (const s of slabs) { const d = Math.hypot(wd(s.x, x, 0), (s.y - y) * 1.15); if (d < m) { m = d; b = s; } } return b; };
  G.onLand = (c) => { if (hurt) { hurt = 0; if (Math.hypot(P.x - safe.x, P.y - safe.y) < 40) { P.x = safe.x; P.y = safe.y; } heat = 0; P.vx = P.vy = 0; return; } const q = onSlab(P.x, P.y, 40); if (q) { P.x = q.x; P.y = q.y; P.vx = P.vy = 0; q.sq = 1; }
    if (!kz() && !D_.hide && Math.hypot(P.x - B.x, P.y - B.y) < 42) { D_.f = Math.min(1, D_.f + 0.1 + c * 0.34); D_.w = 1; Snd.play("splash"); burst(B.x, B.y, 0.5, { n: 16, v: 3, c: [1, 0.95, 0.82], g: 9 }); say("kiko", D_.f >= 1 ? "！！" : "ピザ", 0.6); k.vh = 3 + D_.f * 3; if (D_.f >= 1) wait(0.35).then(() => bake()).catch(() => {}); } };
  // 飛び石をさわると、ぴったり跳ぶ
  G.tapHook = (x, y) => { const q = slabs.find((s) => Math.hypot(s.x - x, s.y - y) < 34), t = q || (relX(P.x) > 440 && Math.hypot(safe0.x - x, safe0.y - y) < 60 ? safe0 : null); if (!t) return false; const d = Math.hypot(t.x - P.x, t.y - P.y); if (d > 128 || d < 12) return !!onSlab(P.x, P.y); hop(t, clamp(d / 128, 0.35, 0.9)); return true; };
  const hop = (t, c) => { P.vh = 4.4 + c * 5.6; P.h = 0.01; P.air = true; P.pw = c; const T = (2 * P.vh) / (P.fx === "ic_hasu" ? 7 : 16); P.lv = [((t.x - P.x) / T) * 1.04, ((t.y - P.y) / T) * 1.04]; P.vx = P.lv[0]; P.vy = P.lv[1]; Snd.play("jump"); };
  hot(VEN[0] - 46, VEN[1] + 10, play(async () => { P.dir = 2; Snd.play("whir"); await camTo({ x: V.x - 30, y: V.y, h: 1.6, d: tall() ? 21 : 15, p: 0.24 }, 0.5); const z = ent({ s: "@k_pizza_top", x: V.x - 14, y: V.y + 6, k: 1, h: 2.6, sc: 0.34, em: 0.3 }), x0 = z.x, y0 = z.y; Snd.play("pop"); steamAt(x0, y0, 2.4, 16); await during(0.6, (u) => { z.x = lerp(x0, P.x, u); z.y = lerp(y0, P.y, u); z.h = lerp(2.6, 1.4, u) + Math.sin(u * 3.14) * 1.8; }); z.hide = 1; P.carry = ["pz"]; P.sq = 1; Snd.play("chime"); set(3); await say("ki", "！", 0.6); }), { mark: 3.4, reach: 62, when: () => kz() === 2 });
  hot(TABLE[0], TABLE[1] + 16, play(async () => { P.carry = null; await cutPizza(T_, [go_, ck]); set(0); if (!got("ic_slice")) await give("ic_slice"); k.tint = null; D_.hide = 0; D_.f = 0; k.al = 1; k.x = B.x + 42; k.y = B.y - 24; k.hide = 0; k.vh = 5; Snd.play("pi"); await say("kiko", "ピザ", 0.9); }), { mark: 3.2, reach: 60, when: () => kz() === 3 });
  G.sc.upd = (dt) => {
    { const d = Math.hypot(P.x - B.x, P.y - B.y), u = D_.hide ? (d < 40 ? 0.36 : 0) : d < 34 ? 0.36 + 1.36 * 1.15 * Math.max(0.12, 1.15 - D_.f) : d < 42 ? 0.36 : 0; P.up = lerp(P.up || 0, u, Math.min(1, dt * 14)); }
    D_.w = Math.max(0, D_.w - dt * 2.2); steam -= dt; if (G.lock) { return; } const r = relX(P.x), hotG = r > 436 && r < 900, q = onSlab(P.x, P.y), ice = P.fx === "ic_kori";
    if (P.air && !hurt && P.vh < 0 && hotG && P.h < 1.6) { const t = onSlab(P.x, P.y, 44); if (t && t !== safe) { P.x += (t.x - P.x) * dt * 5; P.y += (t.y - P.y) * dt * 5; } }
    if (!P.air && q) { safe = q; heat = Math.max(0, heat - dt * 2.5); } else if (!P.air && !hotG) { safe = r > 900 ? { x: G.o[0] + 912, y: P.y } : { x: G.o[0] + 420, y: clamp(P.y, G.o[1] + 200, G.o[1] + 330) }; heat = Math.max(0, heat - dt * 1.5); }
    else if (!P.air && hotG) { heat += dt / (ice ? 4.5 : 0.42); if (steam < 0) { steam = ice ? 0.25 : 0.1; steamAt(P.x, P.y, 0.3, ice ? 2 : 4); Snd.play("steam"); } if (heat >= 1) { G.path = null; hurt = 1; heat = 0.9; Snd.play("pyu"); say("ki", "！！", 0.6); P.spin = 0.7; const T = 1; P.vh = 8; P.h = 0.01; P.air = true; P.pw = 0; P.lv = [wd(safe.x, P.x, 0) / T * 1.05, (safe.y - P.y) / T * 1.05]; P.vx = P.lv[0]; P.vy = P.lv[1]; steamAt(P.x, P.y, 0.6, 14); } }
    P.tint = heat > 0.02 ? [1, 0.16, 0.06, Math.min(0.75, heat * 0.8)] : null;
  };
};
{ const d0 = CS.kinsei.draw; CS.kinsei.draw = (o) => { d0(o); const q = G.dough; if (!q || q.hide || G.id !== "kinsei") return; const x = o.X(q.x), z = o.Z(q.y), w = Math.sin(q.w * 12) * q.w * 0.2; o.put("dough", { x, y: o.GH(x, z) + 0.36, z, s: 1.15, sy: Math.max(0.12, 1.15 - q.f * 1.0 + w), sx: 1 + q.f * 0.85 - w * 0.4, r: 0.4 }); }; }
async function cutPizza(T_, crew) {
  const z = ent({ s: "@k_pizza_top", x: T_.x, y: T_.y + 4, k: 1, h: 2.05, sc: 0.34 }); await camTo({ x: T_.x, y: T_.y, h: 1.8, d: tall() ? 13 : 10, p: 0.6 }, 0.6); const m = mini(`<div class="pz"><i style="${pic("@k_pizza_top", 2.2)}"></i><b class="lv"></b></div>`, "pizza"), bx = m.querySelector(".pz"), ln = m.querySelector(".lv"); let x = 30, v = 170, n = 0; const cut = []; m.style.pointerEvents = "none";
  G.stage = { ki: true, act() { if (n >= 2) return; n++; cut.push(x); Snd.play("knock"); const q = document.createElement("b"); q.className = "lv cut"; q.style.left = x + "px"; bx.append(q); }, upd(dt) { x += v * dt; if (x > 232 || x < 34) { v = -v; x = clamp(x, 34, 232); } ln.style.left = x + "px"; }, cam: () => camNow() }; while (n < 2) await wait(0.05); await wait(0.5); m.remove(); G.stage = null; z.hide = 1; cut.sort((a, b) => a - b); const big = Math.max(cut[0], cut[1] - cut[0], 270 - cut[1]) > 150;
  camTo({ x: T_.x, y: T_.y + 30, h: 1.4, d: tall() ? 21 : 15, p: 0.3 }, 0.6).catch(() => {}); for (const q of crew) { const s = ent({ s: "@ic_slice", x: T_.x, y: T_.y + 4, h: 2.2, sc: 0.8 }), x0 = s.x, y0 = s.y; Snd.play("jump"); await during(0.45, (u) => { s.x = lerp(x0, q.x, u); s.y = lerp(y0, q.y, u); s.h = 2.2 + Math.sin(u * 3.14) * 1.6; }); s.hide = 1; q.vh = 4; Snd.play("pop"); } say(crew[0], big ? "……" : "！", 0.8);
}

// ---- 次の行き先。ちりんが、そちらへ歩く ----
const NX = {
  yume: () => { const w = ORDER.find((q) => !gotOf(q)); return w ? find("p_" + w) : find("door"); },
  lake: () => { if (!got("ic_kori")) return find("shard"); if (!fl_("lkOpen")) { const K = G.kab, g = R0(...LAKE_GOAL); if (K && K.on === 1 && !fl_("lkPot")) { const a = g.x - K.x, b = g.y - K.y, l = Math.hypot(a, b) || 1; return { x: K.x - (a / l) * 40, y: K.y - (b / l) * 40 }; } return find("wall"); } return fl_("chan") ? "home" : HOTS(419, 536); },
  lake_shop: () => (fl_("chan") ? HOTS(112, 300) : find("chair")),
  kinsei: () => { const z = st.flags.kz || 0; if (z === 3) return HOTS(TABLE[0], TABLE[1] + 16); if (z === 2) { const r = relX(P.x), s = SLABS.find((q) => q[0] > r + 20); return s ? R0(...s) : HOTS(VEN[0] - 46, VEN[1] + 10); } return got("ic_slice") ? "home" : R0(...DOUGH); },
  haihei: () => (!fl_("card") ? find("uketsuke") : !fl_("s_stall") ? find("shateki") : !fl_("s_stage") || !fl_("s_exhibit") ? HOTS(304, 178) : got("ic_poppo") ? "home" : find("uketsuke")),
  haihei_hall: () => (!fl_("s_stage") ? HOTS(256, 176) : !fl_("s_exhibit") ? find("exhibit2") : HOTS(256, 372)), haihei_roof: () => HOTS(48, 226),
  kasumi: () => (!fl_("jump") ? HOTS(288, 520) : !fl_("flew") ? HOTS(528, 296) : got("ic_hasu") ? "home" : find("hasu")), kasumi_hangar: () => (fl_("jump") ? HOTS(224, 306) : find("crew1")), kasumi_cockpit: () => HOTS(100, 184),
  banana: () => (got("ic_mango") ? "home" : { x: G.places[0].x + 268, y: G.places[0].y + 118 }), banana_church: () => HOTS(240, 242),
  suzuki: () => (got("ic_nouhin") ? "home" : !fl_("order") || st.flags.burnt ? HOTS(616, 236) : !fl_("tag") ? HOTS(272, 236) : { x: G.places[2].x + 448, y: G.places[2].y + 280 }), suzuki_shop: () => (!fl_("order") || st.flags.burnt ? find("tetsubin") : HOTS(256, 366)), orbit: () => G.ents.find((e) => e.fn),
  takarabune: () => (got("ic_kaizu") ? "home" : !fl_("pellet") ? HOTS(846, 190) : !fl_("part") ? HOTS(178, 212) : HOTS(420, 318)), takara_core: () => (fl_("pellet") ? HOTS(256, 420) : HOTS(256, 352)), takara_deck: () => G.ents.find((e) => e.fn),
  noroi: () => (got("ic_fuda") ? "home" : fl_("flame") ? find("ponpon") : find("miton")),
  padre: () => { const S = G.pd || {}; if (S.ph === "wait") return got("ic_ame") ? "home" : find("padre"); return find("ame") && !find("ame").hide ? find("ame") : S.ph === "done" ? "home" : null; },
  bomber: () => (G.bomOff ? R0(60, 520) : got("ic_ribbon") ? "home" : HOTS(...[[531, 540], [600, 540], [774, 566]][Math.min(2, st.flags.bom || 0)])),
  keiji: () => (got("ic_kaitou") ? "home" : HOTS(384, 292)),
  nagato: () => (!st.flags.hatBack ? find("swan") : !got("ic_ehagaki") ? HOTS(656, 366) : "home"), nagato_kansen: () => (st.flags.fired || (!st.flags.hat && !st.flags.hatBack) ? find("crew") : st.flags.hat ? HOTS(496, 316) : HOTS(556, 104)), nagato_hotou: () => { const n = G.gunN || {}; return !n.L ? HOTS(175, 246) : !n.R ? HOTS(340, 246) : HOTS(256, 190); },
};
const NEXT = () => { const f = NX[G.id]; const n = f ? f() : null; if (n && n !== "home" && near === n) return null; if (G.id !== "yume") G.wt = 8; return n; };
// つぎに行く台座の上で、しるしが、はねている
{ const d0 = CS.yume.draw; CS.yume.draw = (o) => { if (d0) d0(o); if (G.id !== "yume" || near) return; const w = ORDER.find((q) => !gotOf(q)), e = w ? find("p_" + w) : find("door"); if (!e) return; const x = o.X(e.x), z = o.Z(e.y); o.put("mark", { x, y: 5.6 + Math.abs(Math.sin(G.t * 3.4)) * 0.7, z, s: 1.3, r: G.t * 1.5, no: 1 }); }; }
// 飛び石のまわりには、岩を置かない
{ const d0 = CS.kinsei.draw; CS.kinsei.draw = (o) => { if (G.id !== "kinsei") return d0(o); const a = o.X(G.o[0] + 420), b = o.X(G.o[0] + 860), z = o.Z(G.o[1] + 250), p0 = o.put; d0({ ...o, put: (m, q) => (/^(rock|grassd)/.test(m) && q.x > a && q.x < b && q.z > z - 5 && q.z < z + 9 ? 0 : p0(m, q)) }); }; }
