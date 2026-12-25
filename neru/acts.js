// 原作の演出を、粘土の舞台に引きつぐ。断片ごとの山場(2026-12-26、原作 版711 と突き合わせて作り直し)
"use strict";
const wrapEnter = (id, fn) => { const e0 = SC[id].enter; SC[id].enter = function () { if (e0) e0.call(this); fn(); }; }, addG = (id, ...g) => { CS[id].groups = [...CS[id].groups, ...g]; }, addMap = (id, m) => { CS[id].map = { ...CS[id].map, ...m }; }, glowP = (x, y, z, w, h, c, a) => ({ d: [x, y, z, 0, w, h, 0, 0, ...c, a, 0, 0, 0, 0] }), steamAt = (x, y, h, n = 14, c = [1, 1, 1]) => burst(x, y, h, { n, v: 2, c, s: 0.6, u: [128, 0, 64, 64], g: -2, life: 1.3 }), during = async (s, fn) => { const t0 = G.t; for (;;) { const k = Math.min(1, (G.t - t0) / s); fn(k); if (k >= 1) return; await wait(0.01); } };
// 部屋に帰れば、よごれも夜も、もとどおり
wrapEnter("yume", () => { for (const k of ["burnt", "night", "cap", "box"]) st.flags[k] = 0; if (st.flags.pizza) st.flags.pizza = 0; save(); });

// ---- 同じ月。欠けて、輪をまとった月が、昼の空にも白く出ている ----
for (const [id, k] of [["haihei", -0.075], ["haihei_roof", -0.085], ["banana", -0.09], ["noroi", -0.085], ["noroi_race", -0.075]]) { const s = [...CS[id].skyX]; s[1] = k; CS[id].skyX = s; }

// ---- 霞ヶ浦: 蓮の花は、降りてから、蓮田でひろう ----
wrapEnter("kasumi", () => {
  if (!fl_("flew") || got("ic_hasu")) return; const L_ = G.places[1], x = L_.x + 192, y = L_.y + 250;
  ent({ s: "@ic_hasu", id: "hasu", x, y, h: 0.1, bob: 0.06, k: 1, halo: [1, 0.6, 0.75, 4, 0.5], reach: 56, fn: play(async (e) => { P.sq = 1; Snd.play("splash"); burst(e.x, e.y, 0.2, { n: 26, v: 2.6, c: [1, 0.75, 0.85] }); e.hide = 1; await give("ic_hasu"); }) });
  play(async () => { await wait(0.9); await say("ki", "……", 1.2); await camTo({ x, y, h: 0.8, d: tall() ? 22 : 16, p: 0.3 }, 2.4); await wait(1.5); })();
});

// ---- 鈴木商店: 印刷屋の荷札 → 流れ星 → まん中に、黒こげのきー → お湯 ----
addG("suzuki", "props"); addMap("suzuki", { "@crater": { m: "crater" } });
CS.suzuki.dyn = () => (st.flags.night ? { sun: NIGHT.sun, sunC: [0.50, 0.62, 1.05], skyT: NIGHT.skyT, skyH: [0.10, 0.12, 0.30], skyX: [1.1, 0.085, 0.3, 0], hU: [0.17, 0.21, 0.42], hD: [0.13, 0.12, 0.22], lt: [0.7, 0.75, 1.05] } : {}); CS.suzuki.skyX = [CS.suzuki.skyX[0], -0.085, ...CS.suzuki.skyX.slice(2)];
wrapEnter("suzuki", () => {
  const [ox, oy] = G.o, R_ = G.places[2], pr = G.ents.find((e) => e.fn && Math.hypot(e.x - ox - 272, e.y - oy - 236) < 4); P.tint = st.flags.burnt ? [0.035, 0.03, 0.035, 0.97] : null;
  if (pr) pr.fn = play(async () => { const at = { x: ox + 272, y: oy + 220, mark: 3 }; Snd.play("clang"); await say(at, "ガチャン　ガチャン", 1.8); if (!fl_("order") || fl_("tag")) return; for (let i = 0; i < 4; i++) { Snd.play("knock"); shake(0.08); await wait(0.28); } await view("v_nifuda"); setF("tag"); await say("ki", "！", 0.7); });
  if (!st.flags.night) return; const cx = R_.x + (st.flags.cx || 250), cy = R_.y + 330; ent({ s: "@crater", id: "crater", x: cx, y: cy });
  if (!G.fell) return; G.fell = 0; P.x = cx; P.y = cy; P.dir = 0; const col = [0.2, 0.18, 0.18];
  play(async () => { await wait(0.01); cam.from = camBase(); cam.cine = { x: cx, y: cy, h: 1.4, d: tall() ? 40 : 30, p: 0.5, yaw: 0, fov: cam.fov }; cam.k = 1; cam.kv = 1; cam.out = false; G.lights.push({ x: cx, y: cy, z: 1, r: 16, c: [2.4, 0.9, 0.25], halo: 10, end: G.t + 2.2 }); for (let i = 0; i < 26; i++) { if (i < 6) { shake(0.7 - i * 0.1); burst(cx, cy, 0.3, { n: 14, v: 7, c: [0.36, 0.25, 0.2], g: 9, life: 1.1 }); } const a = i * 2.4; steamAt(cx + Math.cos(a) * 40, cy + Math.sin(a) * 26, 0.5, 3, col); await wait(0.1); } camTo({ x: cx, y: cy, h: 1, d: tall() ? 19 : 14, p: 0.62 }, 3.4).catch(() => {}); await wait(3); P.vh = 2.4; P.air = true; steamAt(P.x, P.y, 0.6, 12, col); Snd.play("pop"); await wait(0.9); await say("ki", "……", 1.8); })();
});
{ // 店にもどると、鉄瓶がお湯をそそいでくれる。クリーム色にもどって、納品書
  const e0 = SC.suzuki_shop.enter; SC.suzuki_shop.enter = function () { e0.call(this); P.tint = st.flags.burnt ? [0.035, 0.03, 0.035, 0.97] : null; const t = find("tetsubin"), f0 = t.fn; t.fn = (e) => (st.flags.burnt ? wash(e) : f0(e)); };
  const wash = play(async (e) => { await camTo({ x: (e.x + P.x) / 2, y: P.y, h: 1.6, d: tall() ? 15 : 11, p: 0.3 }, 1); e.vh = 3; Snd.play("steam"); await say("tetsubin", "シューッ！", 1.2); e.ro = -0.5; Snd.play("splash"); for (let i = 0; i < 34; i++) { const k = i / 33; if (P.tint) P.tint = [0.035, 0.03, 0.035, 0.97 * (1 - k)]; burst(P.x + (Math.random() - 0.5) * 14, P.y, 2.2, { n: 4, v: 0.5, c: [0.8, 0.9, 1], g: 9, life: 0.6, s: 0.16 }); if (i % 3 === 0) steamAt(P.x, P.y, 0.8, 4); await wait(0.07); } P.tint = null; e.ro = 0; setF("burnt", 0); P.vh = 4; P.air = true; await say("ki", "！", 0.8); if (!got("ic_nouhin")) { await view("v_nouhin"); await give("ic_nouhin"); } else await say("tetsubin", "シュッ", 1); });
}

// ---- 宝舟: ひとつのペレットで、鋳て、動かして、海へ ----
wrapEnter("takarabune", () => {
  const F = G.ents.filter((e) => e.fn), [ox, oy] = G.o, by = (x, y) => F.find((e) => Math.hypot(e.x - ox - x, e.y - oy - y) < 4), look = async (x, y) => { await say("ki", "……", 1.1); await camTo({ x: ox + x, y: oy + y }, 1.4); await wait(0.8); }, cast = by(178, 212), boat = by(420, 318), sail = boat.fn;
  cast.fn = play(async () => { if (!fl_("pellet")) { Snd.play("knock"); return look(846, 190); } if (fl_("part")) { Snd.play("steam"); return say("ki", "……", 1); } G.hold = { s: "@pellet", t: G.t }; await wait(1); G.hold = null; Snd.play("steam"); G.lights.push({ x: ox + 178, y: oy + 204, z: 1.6, r: 14, c: [0.4, 1.2, 2.2], halo: 8, end: G.t + 9 }); await wait(0.5); await view("v_cast"); Snd.play("clang"); setF("part"); G.hold = { s: "@pellet", t: G.t }; await say("ki", "！", 1); G.hold = null; await look(420, 318); });
  boat.fn = (e) => (!fl_("pellet") ? play(() => look(846, 190))() : !fl_("part") ? play(() => look(178, 200))() : play(async () => { // 機関室: 部品をつけ、火室にペレットを入れると、首をふりはじめる
    Snd.play("clang"); await shotOn("v_engine"); await wait(1.4); Snd.play("light"); const t0 = G.t; let a = 0; while (G.t - t0 < 8.2) { const t = G.t - t0, n = Math.floor(engA(t + 1.4) / Math.PI); if (n > a) { a = n; Snd.play("steam"); if (n < 3) Snd.play("clang"); } await wait(0.02); } Snd.play("horn"); await wait(0.5); shotOff(); G.busy = 0; sail(e); })());
});
wrapEnter("takara_deck", () => { const e = G.ents.find((q) => q.fn); if (e) { const f = e.fn; e.fn = (q) => { setF("part", 0); return f(q); }; } });
const engA = (t) => { const u = Math.max(0, t - 2.4); return u < 5 ? u * u * 0.9 : 22.5 + (u - 5) * 9; };
CS.v_engine = { shot: 1, film: 1, groups: ["engine", "takara", "fx"], ...land("plank"), ...LI.dark, sunC: [0.8, 0.62, 0.48], hU: [0.34, 0.31, 0.34], hD: [0.24, 0.17, 0.14], v: { at: [0.4, 3.0, 0], w: 16, h: 9.6, tw: 9.6, p: 0.14, yaw: -0.2 }, draw({ put, bb, L }, t) {
  const a = -engA(t), pin = [-2 + 0.62 * Math.cos(a), 3 + 0.62 * Math.sin(a)], q = Math.atan2(3 - pin[1], 2.6 - pin[0]), g = q1(1.4, 2.6, t), j = t > 6 ? Math.sin(t * 40) * 0.02 : 0; AT(put, "engbase", 0, j, 0); put("engwheel", { x: -2, y: 3 + j, z: 0, s: 1, ro: a }); put("engcyl", { x: 2.6, y: 3 + j, z: 1.0, s: 1, ro: q }); put("engrod", { x: pin[0], y: pin[1] + j, z: 1.35, s: 1, ro: q });
  AT(put, "boiler", 6.4, 0, -3.2, 1.05); AT(put, "gauge", 4.2, 3.2, -1.6, 0.8); put("gneedle", { x: 4.2, y: 5.2, z: -1.3, s: 0.95, ro: 2.2 - g * 0.6 - q1(3, 8, t) * 3.2 + Math.sin(t * 20) * 0.04 * g }); AT(put, "takaraship" in CE.m ? "bollard" : "bollard", -6.6, 0, -2.6, 1.4);
  AT(put, "ki", -4.9 + q1(0, 1, t) * 0.5, 0.05 + Math.abs(Math.sin(t * 5)) * 0.25 * q1(3, 5, t), 3.4, 1, 1.0 + q1(1, 1.4, t) * 0.6); if (t < 1.9) { const k = q1(0.7, 1.7, t); put("pellet", { x: -4.6 + k * 10.8, y: 1.6 + Math.sin(k * 3.14) * 3.4, z: 3.4 - k * 5.2, s: 0.9 - k * 0.2, r: t * 6 }); }
  bb.push(glowP(6.2, 1.6, -0.9, 3.4, 2.8, [0.3, 0.8, 1.2], g * 0.8)); L.push({ x: 6.0, y: 1.7, z: 0.2, r: 13, c: [0.5 * g, 1.9 * g, 3.2 * g] }, { x: -6, y: 6, z: 4, r: 13, c: [1.8, 1.1, 0.5] }); if (t > 2.6) for (let i = 0; i < 10; i++) { const u = (t * 1.1 + i / 10) % 1, k = q1(2.6, 5, t); put("puff" + (i % 3), { x: 2.6 + (ch1(i, 2) - 0.5) * 1.4 + u * 0.8, y: 3.7 + u * 4.2, z: 0.6, s: (0.2 + u * 0.7) * k * (1 - u * 0.5), r: i, tint: [0.92, 0.92, 0.94, 1], no: 1 }); }
} };

// ---- 野犬: だれもいない客席に、影が満ちて、消える ----
wrapEnter("noroi_race", () => { const s = G.stage.s, u0 = G.stage.upd, d0 = G.stage.cam; s.cheer = 0; G.stage.upd = (dt) => { if (s.end) { s.v *= Math.max(0, 1 - dt * 1.1); s.rv *= Math.max(0, 1 - dt * 1.3); s.y -= s.v * dt; s.ry -= s.rv * dt; P.y = s.y; } if (s.win) { s.wt = (s.wt || 0) + dt; s.cheer = Math.min(1, s.wt / 0.9) * clamp((4.6 - s.wt) / 1.2, 0, 1); } u0(dt); }; G.stage.cam = () => { const c = d0(); if (s.win) { const k = Math.min(1, (s.wt || 0) / 2); c.yaw = k * 0.75; c.d += k * 6; c.h += k * 1.6; c.p = 0.16 + k * 0.04; } return c; }; });

// ---- ぱーでれとだいにち(D425、D431、D438): 列になって、ひとつずつ空へ。きーの番に、ぴーが横から来る ----
addG("padre", "toys"); addMap("padre", Object.fromEntries(Array.from({ length: 10 }, (_, i) => ["pb_" + (i + 1), { m: "pb_" + (i + 1), k: 0.6, turn: 1 }])));
SC.padre.enter = function () {
  G.lights.push({ x: W(230, 0)[0], y: W(0, 200)[1], z: 3.8, r: 11, c: [1, 0.66, 0.34], halo: 3 });
  const pa = on("padre", { reach: 66 }), B = ["b_denden", "b_kobosi", "b_hato", "b_daruma", "b_tora", "b_inu"], VO = { b_denden: "デン　デン", b_kobosi: "コロン", b_hato: "ポー" }, HM = [[461, 200], [422, 208], [436, 262], [474, 304], [532, 314], [398, 200], [384, 300], [435, 335], [500, 340], [566, 330]], S = (G.pd = { ph: "wait", beam: 0, t: 0 }), head = W(482, 272), seat = (k) => W(438 - (k % 6) * 26, 232 + Math.floor(k / 6) * 28), slot = (k) => [head[0] - k * 23, head[1]];
  for (const b of B) on(b, { come: 1, upd: wander(20, 16), fn: (e) => { e.vh = 3; if (VO[b]) say(b, VO[b], 1.1); Snd.play("voice", 66); } });
  // 巡礼: こわれたぼぎだぢが、西から一列で歩いてきて、ぱーでれをかこむ
  const N = HM.map(([x, y], i) => { const h = W(x, y), p = W(60 - i * 40, 296); return ent({ s: "pb_" + (i + 1), id: "pb_" + (i + 1), x: p[0], y: p[1], reach: 34, fn: (e) => { e.vh = 2; Snd.play("voice", 50 + i); }, upd: (e, dt) => { const go_ = Math.max(0, Math.sin(G.t * 1.1 + i * 1.9)) * 46 + 14, d = Math.hypot(h[0] - e.x, h[1] - e.y); if (d > 3) { e.x += ((h[0] - e.x) / d) * go_ * dt; e.y += ((h[1] - e.y) / d) * go_ * dt; e.hop = Math.abs(Math.sin(G.t * 5 + i)) * 0.12; } else e.hop = 0; e.ro = Math.sin(G.t * 1.3 + i) * 0.05; } }); });
  const all = [...B.map(find), ...N].filter(Boolean), left = () => all.filter((q) => q.up === undefined);
  const film = (d = 18, dt_ = 26, h = 5, p = 0.06, s = 2) => camTo({ x: head[0], y: head[1], h, d: tall() ? dt_ : d, p }, s);
  const showT = play(async () => {
    if (S.ph !== "wait") return; S.ph = "seat"; all.forEach((e) => { e.upd = null; e.fn = null; e.come = 0; e.ro = 0; }); if (pa) pa.fn = null; for (let i = 0; i < 3; i++) { Snd.play("clack"); if (i === 1) say("padre", "カチ　カチ", 1.4); await wait(0.45); }
    all.forEach((e, k) => { const [x, y] = seat(k); mv(e, x, y, 2.6 + (k % 4) * 0.15, 8).catch(() => {}); }); const [kx, ky] = seat(16), x0 = P.x, y0 = P.y; await during(2.6, (k) => { P.x = lerp(x0, kx, k); P.y = lerp(y0, ky, k); P.mov = k < 1; P.step += 0.12; }); P.dir = 2;
    await camTo({ x: W(440, 0)[0], y: W(0, 250)[1], h: 1.8, d: tall() ? 25 : 17, p: 0.3 }, 1.6); await wait(0.6); Snd.play("clack"); for (const k of ["kami1", "kami2", "kami3", "kami4"]) { await view(k); Snd.play("clack"); }
    // 紙芝居が終わると、きーのほかは、みんな列になる
    S.ph = "gather"; const r = spr("@padre_fig_open"); if (r && pa) { pa.t = r[0]; pa.u = r[1]; } film(19, 30, 3, 0.2, 2.6).catch(() => {}); const lame = ["pb_6", "pb_1", "pb_4"].map(find); all.sort((a, b) => lame.includes(a) - lame.includes(b)); all.forEach((e, k) => { if (lame.includes(e)) { padFall(e, S, () => slot(all.filter((q) => !q.lame).length)); return; } const [x, y] = slot(k); mv(e, x, y, 2.4, 7).catch(() => {}); }); await wait(2.8); Snd.play("clack"); say("padre", "カチ　カチ", 1.4); await wait(0.9); S.ph = "push"; S.pt = G.t; });
  const rise0 = play(async () => { S.ph = "up"; S.last = G.t - 1.5; Snd.play("clack"); await film(17, 27, 4.6, 0.02, 2.4); await wait(1.6); });
  if (pa) pa.fn = showT; hot(110, 250, play(async () => { Snd.play("pyu"); await wait(0.5); await say("ki", "……", 1.2); }), { mark: 3, reach: 60 });
  const fin = play(async () => {
    const j = S.joined; while (left().length) { const [x, y] = slot(left().length), d = Math.hypot(x - P.x, y - P.y); if (j && d > 1) { P.x += ((x - P.x) / d) * Math.min(d, 0.9); P.y += ((y - P.y) / d) * Math.min(d, 0.9); P.mov = true; P.step += 0.06; } else P.mov = false; P.dir = 2; await wait(0.016); }
    if (j) { const a = P.x, b = P.y; await during(1, (k) => { P.x = lerp(a, head[0] - 14, k); P.y = lerp(b, head[1], k); P.mov = k < 1; P.step += 0.08; }); } film(15, 24, 1.8, 0.14, 1.8).catch(() => {}); await wait(1.6); await say("ki", "……", 1.4);
    const pi = ent({ ...piEnt(0, 0), id: "pi9", fn: null, upd: null, x: W(120, 0)[0], y: head[1] + 6 }); Snd.play("pi"); const ex = j ? P.x - 22 : head[0]; await mv(pi, ex, head[1] + 1, 1.5, 9);
    if (j) { say("pi9", "どけ", 1.2); Snd.play("knock"); shake(0.35); P.vh = 5; P.air = true; P.spin = 0.5; const a = P.x, b = P.y; await during(0.55, (k) => { P.x = lerp(a, a - 62, k); P.y = lerp(b, b + 46, k); }); P.dir = 2; await wait(0.5); await mv(pi, head[0], head[1], 0.6, 2); }
    pi.up = G.t; Snd.play("ring"); S.rise = [pi]; film(18, 28, 7, -0.06, 3.4).catch(() => {}); await wait(3); Snd.play("clack"); if (pa) { say("padre", "カチ　カチ", 1.3); camTo({ x: pa.x - 24, y: pa.y + 20, h: 6, d: tall() ? 32 : 22, p: -0.02 }, 2).catch(() => {}); await wait(1.2); const h0 = pa.h; await during(3.2, (k) => { pa.h = h0 + k * k * 17; pa.al = clamp(1.7 - k * 1.8, 0.01, 1); }); pa.hide = 1; }
    S.ph = "done"; await wait(1); await camTo({ x: P.x, y: P.y, h: 2, d: tall() ? 34 : 25, p: 0.26 }, 2.6); await wait(1.2); P.dir = 0; await say("ki", "……", 2);
    if (!got("ic_ame")) { const q = ent({ s: "@i_ame", id: "ame", x: head[0], y: head[1] + 4, h: 15, halo: [1, 0.7, 0.3, 3, 0.6] }); await during(1.5, (k) => { q.h = 15 * (1 - k * k) + 0.1; }); Snd.play("pop"); burst(q.x, q.y, 0.2, { n: 10, v: 1.6, c: [0.6, 0.45, 0.35] }); q.bob = 0.06; q.fn = play(async (e) => { e.hide = 1; await give("ic_ame"); }); }
  });
  G.sc.upd = (dt) => {
    S.t += dt; const want = S.ph === "up" ? 1 : 0; S.beam += (want - S.beam) * Math.min(1, dt * (want ? 1.2 : 0.35)); if (S.ph === "push") { all.forEach((q, i) => { if (q.lame || q.mv) return; const [x, y] = slot(i), d = Math.hypot(x - q.x, y - q.y); if (d > 1) { q.x += ((x - q.x) / d) * Math.min(d, 40 * dt); q.y += ((y - q.y) / d) * Math.min(d, 40 * dt); } }); if (!all.some((q) => q.lame) && G.busy !== G.gen) rise0(); return; } if (S.ph !== "up") return;
    for (const q of [...all, ...(S.rise || [])]) if (q.up !== undefined && !q.hide) { const k = (G.t - q.up) / 2.8; q.h = k * k * 16 + (q === (S.rise || [])[0] ? -0.05 : 0); q.ro = Math.sin(k * 5 + q.y) * 0.1 * k; q.al = clamp(2 - k * 2, 0.01, 1); if (k >= 1) q.hide = 1; }
    const L_ = left(); L_.forEach((q, i) => { if (q.mv) return; const [x, y] = slot(i), d = Math.hypot(x - q.x, y - q.y); if (d > 1) { q.x += ((x - q.x) / d) * Math.min(d, 30 * dt); q.y += ((y - q.y) / d) * Math.min(d, 30 * dt); q.hop = Math.abs(Math.sin(G.t * 7 + i)) * 0.1; } else q.hop = 0; });
    if (L_.length && G.t - S.last > 0.85 && !L_[0].mv) { S.last = G.t; L_[0].up = G.t; L_[0].fn = null; if (VO[L_[0].id]) say(L_[0].id, VO[L_[0].id], 1.1); Snd.play("ring"); }
    if (G.lock || S.fin) return; const t = slot(L_.length); if (Math.hypot(P.x - seat(16)[0], P.y - seat(16)[1]) > 10) S.moved = 1; if (L_.length && S.moved && Math.hypot(P.x - t[0], P.y - t[1]) < 22) { S.joined = 1; S.fin = 1; fin(); } else if (!L_.length && G.busy !== G.gen) { S.fin = 1; fin(); }
  };
};
{ const d0 = CS.padre.draw; CS.padre.draw = (o) => { d0(o); const S = G.pd; if (!S || S.beam < 0.02 || G.id !== "padre") return; const [hx, hy] = W(482, 272), x = o.X(hx), z = o.Z(hy); for (const [w, a] of [[1.5, 0.75], [3.6, 0.32]]) o.bb.push(glowP(x, 9, z - 0.2, w, 17, [1, 0.86, 0.6], a * S.beam)); o.L.unshift({ x, y: 2.4, z: z + 0.6, r: 11, c: [2.6 * S.beam, 1.9 * S.beam, 1.1 * S.beam] }); }; }

// ---- きこりと金星: 木箱 → ロケ → 飛びこむ → 音のちがう、ちりん → 熱くて入れない → ピール → 三つに切る ----
addG("kinsei", "props"); addG("kinsei_naka", "props"); for (const k of ["kinsei", "kinsei_naka"]) addMap(k, { "@k_crate": { m: "kbox" }, kikikori: { m: "kikikori", k: 0.9, turn: 1 }, goron: { m: "goron", k: 0.9, turn: 1 } });
MASK["kinsei.sancho"].free = [[0, 0, 82, 384], [262, 0, 440, 100], [0, 326, 640, 384], [440, 0, 640, 384]];
const kinCarry = () => { const p = st.flags.pizza; P.carry = p === 3 ? ["peel"] : p === 4 ? ["peel", "pizza"] : st.flags.box && !p ? ["kbox"] : null; P.slow = P.carry && P.carry[0] === "kbox" ? 0.8 : 0; };
wrapEnter("kinsei", () => {
  const ven = find("venera"), ox = G.o[0], pz = () => st.flags.pizza || 0, HX = 432; ven.reach = 0; ven.fn = null; if (pz() === true) st.flags.pizza = 1; kinCarry(); const ch = find("chirin"); if (ch) { const [x, y] = W(396, 262); ch.x = x; ch.y = y; ch.fn = () => { Snd.play(pz() > 1 ? "chiri" : "ring"); say("chirin", pz() > 1 ? "チリ　リ……" : "チリーン", 1.3); ch.vh = 2; }; ch.upd = () => { if (pz() > 1 && G.t > (ch.nt || 0) && !G.lock) { ch.nt = G.t + 5.5; Snd.play("chiri"); say("chirin", "チリ　リ……", 1.6); } }; }
  if (!st.flags.box && !pz()) { // 撮影隊が、木箱を押しつけてくる
    const a = ent({ s: "goron", id: "goron", x: W(262, 0)[0], y: W(0, 250)[1] }), b = ent({ s: "kikikori", id: "kikikori", x: W(300, 0)[0], y: W(0, 262)[1] }), c = ent({ s: "@k_crate", id: "crate", x: a.x - 4, y: a.y + 2, h: 1.9 }); c.upd = () => { if (!c.mv) { c.x = a.x - 4; c.y = a.y + 2; c.h = 1.9 + (a.jh || 0); } };
    const push = play(async () => { say("goron", "！", 0.8); a.vh = 3; await mv(a, P.x + 26, P.y + 2, Math.max(0.4, dist(a, P) / 130), 4); c.upd = null; Snd.play("jump"); const x0 = c.x, y0 = c.y; await during(0.5, (k) => { c.x = lerp(x0, P.x, k); c.y = lerp(y0, P.y, k); c.h = 1.9 + Math.sin(k * 3.14) * 1.4 - k * 0.6; }); c.hide = 1; setF("box"); kinCarry(); P.sq = 1; Snd.play("knock"); await say("ki", "……", 1.2); const [dx_, dy_] = W(171, 134); mv(b, dx_, dy_, 2, 9).then(() => (b.hide = 1)).catch(() => {}); await mv(a, dx_, dy_, 2.3, 8); a.hide = 1; Snd.play("page"); });
    a.fn = b.fn = push; if (!got("ic_slice")) wait(1.4).then(() => push()).catch(() => {});
  }
  if (pz() === 1) play(async () => { // 待ちきれないきこりが、ピザをつかんで、赤い口へ
    const k = ent({ s: "@kikori", id: "kiko", x: W(171, 0)[0], y: W(0, 138)[1] }), z = ent({ s: "@k_pizza_top", x: k.x, y: k.y, k: 1, sc: 0.32, em: 0.2 }); z.upd = () => { z.x = k.x; z.y = k.y + 1; z.h = 2.2 + (k.hop || 0) + (k.jh || 0); z.hide = k.hide; }; const [mx, my] = [ven.x - 14, ven.y - 2]; await wait(0.5); say("kiko", "ピザ", 0.9); Snd.play("pi"); camTo({ x: W(430, 0)[0], y: W(0, 220)[1], h: 1.8, d: tall() ? 34 : 23, p: 0.26 }, 1.6).catch(() => {}); await mv(k, W(400, 0)[0], W(0, 232)[1], 1.7, 9); k.vh = 7; Snd.play("jump"); await mv(k, mx, my, 0.75); k.hide = 1; Snd.play("steam"); setF("pizza", 2);
    const L = { x: ven.x, y: ven.y + 8, z: 1.4, r: 10, c: [1.4, 0.6, 0.15], halo: 5 }; G.lights.push(L); for (let i = 0; i < 24; i++) { L.r += 0.7; L.halo += 0.4; burst(ven.x, ven.y + 8, 1.6, { n: 3, v: 2.2, c: [1, 0.6, 0.2], glow: 1, s: 0.8, u: [64, 0, 64, 64], g: -2.2, life: 1.2 }); shake(0.06 + i * 0.008); await wait(0.06); } Snd.play("boom"); flash([1, 0.85, 0.5], 0.7); L.end = G.t + 0.4;
    // 黒くこげて、陽炎の向こうへ
    z.upd = null; z.hide = 1; k.hide = 0; k.tint = [0.05, 0.04, 0.045, 0.95]; k.x = ven.x + 30; k.y = ven.y - 34; for (let i = 0; i < 3; i++) steamAt(k.x, k.y, 1.4, 10, [0.16, 0.14, 0.14]); mv(k, ven.x + 250, ven.y - 70, 6.5, 14).catch(() => {}); await camTo({ x: ven.x + 60, y: ven.y - 10, h: 2.2, d: tall() ? 34 : 23, p: 0.16 }, 2); await during(4.4, (u) => { k.al = clamp(1.25 - u * 1.3, 0.01, 1); if (Math.random() < 0.12) steamAt(k.x, k.y, 2, 2, [0.2, 0.18, 0.18]); }); k.hide = 1; await wait(0.6); if (ch) { await camTo({ x: ch.x, y: ch.y, h: 1, d: tall() ? 15 : 11, p: 0.24 }, 1.6); ch.vh = 2; Snd.play("chiri"); await say("chirin", "チリ　リ……", 2.2); } await say("ki", "……", 1.2);
  })();
  const [px, py] = [HX - 12, 262]; hot(px, py, play(async () => { // ピールをのばして、焼けたピザをとりだす
    P.dir = 2; const y0 = P.y, y1 = W(0, 258)[1]; await camTo({ x: W(480, 0)[0], y: y1, h: 1.6, d: tall() ? 25 : 17, p: 0.26 }, 1.2); await during(0.5, (k) => { P.y = lerp(y0, y1, k); }); P.carry = null; const Q = (G.peel = { x: P.x, y: P.y, k: 0, z: 0 }), reach_ = Math.max(20, ven.x - 16 - P.x - 34); Snd.play("whir"); await during(1.4, (k) => { Q.k = ease(k) * reach_; }); Snd.play("pop"); steamAt(ven.x - 12, ven.y + 6, 1.6, 16); await wait(0.7); Q.z = 1; await during(1.5, (k) => { Q.k = (1 - ease(k)) * reach_; if (Math.random() < 0.2) steamAt(P.x + Q.k + 40, P.y, 1.6, 2); }); G.peel = null; setF("pizza", 4); kinCarry(); Snd.play("chime"); await say("ki", "！", 0.9);
  }), { mark: 1.8, reach: 40, when: () => pz() === 3 });
  let hot_ = 0; G.peel = null; G.sc.upd = (dt) => { hot_ -= dt; const r = (((P.x - ox) % 2048) + 2048) % 2048, y = P.y - G.o[1]; if (r > HX && r < 900 && y > -260 && y < 700 && !P.auto) { const L_ = r < 666; P.x += L_ ? HX - r : 900 - r; if (Math.abs(P.vx) > 20 && hot_ < 0) { hot_ = 1; Snd.play("steam"); steamAt(P.x, P.y, 0.7, 14); P.vh = 3; P.air = true; P.hotT = G.t; } P.vx = L_ ? -170 : 170; } const k = P.hotT ? clamp(1 - (G.t - P.hotT) / 2.4, 0, 1) : 0; P.tint = k > 0 && G.id === "kinsei" ? [1, 0.18, 0.08, k * 0.6] : null; };
});
{ const d0 = CS.kinsei.draw; CS.kinsei.draw = (o) => { d0(o); const q = G.peel; if (q) { const u = Math.min(1, q.k / 64), x = o.X(q.x) - 1 + q.k / 16, z = o.Z(q.y) + 0.5 - u * 0.9, y = 1.5 + u * 1.2, ro = 0.22 * u; o.put("peel", { x, y, z, s: 1, r: 0, ro, no: 1 }); if (q.z) o.put("pizza", { x: x + 1.9 * Math.cos(ro), y: y + 0.12 + 1.9 * Math.sin(ro), z, s: 0.36, ro, no: 1 }); } }; }
SC.kinsei_naka.enter = function () {
  const pz = () => st.flags.pizza || 0; on("kikori", { h: 1.35, y: find("kikori").y + 26 }); kinCarry(); const k = find("kikori"), T_ = find("table"), g = find("goron"), c = find("kikikori"); if (pz()) k.hide = 1; let box = null, peel = null; const TX = T_.x, TY = T_.y;
  if (pz() === 2) peel = ent({ s: "@k_peel", id: "peel", x: TX + 6, y: TY + 2, h: 2.1 });
  const cook = play(async () => {
    if (pz() === 2) { if (peel) peel.hide = 1; setF("pizza", 3); kinCarry(); Snd.play("chime"); return say("ki", "！", 0.8); }
    if (pz() === 4) return cut(); if (pz() || !st.flags.box) { return say("goron", pz() ? "……" : "カット", 1); }
    P.carry = null; box = ent({ s: "@k_crate", x: TX - 34, y: TY + 2, h: 1.95, sc: 0.8 }); Snd.play("knock"); setF("box", 0); P.slow = 0; await camTo({ x: W(224, 0)[0], y: W(0, 140)[1], h: 1.4, d: tall() ? 16 : 11, p: 0.24 }, 1.4); Snd.play("clack"); await say("goron", "アクション", 1.2); await view("v_title");
    for (let i = 0; i < 5; i++) { k.vh = 4 + i; k.sq = 1; Snd.play("pop"); burst(k.x, k.y, 2.2, { n: 12, v: 3, c: [[1, 0.95, 0.8], [0.85, 0.2, 0.15], [1, 0.8, 0.3]][i % 3] }); await wait(0.42); }
    const z = ent({ s: "@k_pizza_top", x: k.x, y: k.y + 1, h: 3.2, sc: 0.36, em: 0.3, halo: [1, 0.7, 0.3, 4, 0.8] }); k.spin = 0; for (let i = 0; i < 2; i++) { k.vh = 6; Snd.play("whir"); await during(0.8, (u) => { z.h = 3.2 + Math.sin(u * 3.14) * 2.2; }); } Snd.play("chime"); box.hide = 1;
    Snd.play("steam"); await say({ x: W(64, 0)[0], y: W(0, 112)[1], mark: 3.4 }, "……きょうの金星は、無風、92気圧、456℃、雲……", 3.6); say("goron", "！", 0.8); say("kikikori", "！", 0.8); await wait(0.6); await say("kikori", "ピザ", 1); z.k = 1; z.h = 2.6; z.sc = 0.32; Snd.play("pi"); z.upd = () => { z.x = k.x; z.y = k.y + 1; z.h = 2.4 + (k.hop || 0); z.halo = null; }; mv(k, k.x - 60, W(0, 180)[1], 0.5, 3).then(() => mv(k, W(208, 0)[0], W(0, 290)[1], 0.7, 4)).catch(() => {}); await wait(1.3); k.hide = z.hide = 1; Snd.play("page"); setF("pizza", 1); await say("ki", "……", 0.9);
  });
  const cut = async () => { // 三つに切って、撮影隊に二つ。ひと切れだけ残る
    P.carry = null; const z = ent({ s: "@k_pizza_top", x: TX, y: TY + 4, k: 1, h: 2.05, sc: 0.34 }); await camTo({ x: TX, y: TY, h: 1.8, d: tall() ? 13 : 10, p: 0.7 }, 1.2); const m = mini(`<div class="pz"><i style="${pic("@k_pizza_top", 2.2)}"></i><b class="lv"></b></div>`, "pizza"), bx = m.querySelector(".pz"), ln = m.querySelector(".lv"); let x = 30, v = 150, n = 0;
    G.stage = { ki: true, act() { if (n >= 2) return; n++; Snd.play("knock"); const q = document.createElement("b"); q.className = "lv cut"; q.style.left = x + "px"; bx.append(q); }, upd(dt) { x += v * dt; if (x > 232 || x < 34) { v = -v; x = clamp(x, 34, 232); } ln.style.left = x + "px"; }, cam: () => camNow() }; m.onclick = () => G.stage && G.stage.act(); while (n < 2) await wait(0.05); await wait(0.7); m.remove(); G.stage = null; z.hide = 1;
    camTo({ x: W(240, 0)[0], y: W(0, 180)[1], h: 1.2, d: tall() ? 20 : 14, p: 0.34 }, 1).catch(() => {}); for (const q of [g, c]) { const s = ent({ s: "@ic_slice", x: TX, y: TY + 4, h: 2.2, sc: 0.8 }), x0 = s.x, y0 = s.y; Snd.play("jump"); await during(0.6, (u) => { s.x = lerp(x0, q.x, u); s.y = lerp(y0, q.y, u); s.h = 2.2 + Math.sin(u * 3.14) * 1.6; }); s.hide = 1; q.vh = 4; Snd.play("pop"); await wait(0.35); } setF("pizza", 0); await give("ic_slice"); await say("goron", "カット", 1.1); };
  on("table", { fn: cook, reach: 70, mark: 2.4 }); on("goron", { fn: () => (pz() || !st.flags.box ? say("goron", pz() ? "……" : "カット", 1) : cook()), left: 1 }); on("tv", { reach: 60, halo: [0.4, 0.8, 1, 2, 0.8], fn: play(async () => { Snd.play("shutter"); await view("v_title"); }) }); hot(208, 280, () => G.go("kinsei", "door", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 26 });
};
addMap("kinsei_naka", { "@k_peel": { m: "peel", k: 0.8 } });

// ---- ぼぎボマー: 帽子を受けとれば、同じ朝。受けとらずに西へ行けば、見送ってくれる ----
addG("bomber", "props"); addMap("bomber", { "@wcap": { m: "wcap", k: 0.6 } });
const crewSal = () => [1, 2, 3].forEach((i) => { const q = find("crew" + i), r = spr(["@salute_hawk", "@salute_wagtail", "@salute_rooster"][i - 1]); if (q && r) { q.t = r[0]; q.u = r[1]; } });
const bomOffer = () => {
  const c = find("crew1"); if (!c) return; G.bomOff = 1; c.come = 0; const cap = ent({ s: "@wcap", id: "wcap", x: c.x, y: c.y + 4, h: 1.7 }); cap.upd = () => { cap.x = c.x + (P.x < c.x ? -13 : 13); cap.y = c.y + 5; cap.h = 1.5 + Math.sin(G.t * 3) * 0.08; }; let t = 0;
  c.upd = (e, dt) => { if (G.lock) return; t += dt; const d = dist(e, P); if (d > 44 && P.x - G.o[0] > 170) { e.x += (dx(P, e) / d) * 66 * dt; e.y += (dy(P, e) / d) * 66 * dt; e.hop = Math.abs(Math.sin(G.t * 9)) * 0.14; } else e.hop = 0; if (t > 9) { t = 0; P.dir = 3; say("ki", "……", 1.2); } };
  c.fn = play(async () => { G.bomOff = 0; c.upd = null; cap.upd = null; cap.hide = 1; Snd.play("chime"); P.hat = 2; P.vh = 3; P.air = true; setF("cap"); crewSal(); await camTo({ x: P.x, y: P.y, h: 1.4, d: tall() ? 16 : 12, p: 0.2 }, 1.4); await wait(1.4); await go("bomber", [384, 566], { k: "black", d: 1.8 }); });
};
wrapEnter("bomber", () => {
  P.hat = st.flags.cap ? 2 : false; const c = find("crew1"), f0 = c.fn, ox = G.o[0]; c.fn = (e) => { if (!st.flags.cap) return f0(e); st.flags.cap = 0; save(); P.hat = false; Snd.play("pop"); say("crew1", "……", 1.4); };
  G.sc.upd = () => { if (!G.bomOff || G.lock || G.busy === G.gen) return; const r = wd(P.x, ox + 576, 0) + 576; if (r > 130) return; G.bomOff = 0; play(async () => { // 去る。クルーは一列にならんで、敬礼
      const q = [1, 2, 3].map((i) => find("crew" + i)), cap = find("wcap"); q.forEach((e, i) => { e.upd = null; e.fn = null; mv(e, W(330 + i * 40, 0)[0], W(0, 478)[1], 1.6, 5).catch(() => {}); }); if (cap) { cap.upd = null; cap.h = 0.05; cap.x = W(292, 0)[0]; cap.y = W(0, 500)[1]; } P.dir = 2; await camTo({ x: W(250, 0)[0], y: W(0, 490)[1], h: 1.2, d: tall() ? 38 : 25, p: 0.42 }, 2); crewSal(); Snd.play("whistle"); await wait(1.8); await say("ki", "……", 1.6); P.dir = 3; await wait(0.8); if (!got("ic_ribbon")) await give("ic_ribbon"); else await wait(0.6); })(); };
});

// ---- 長門: 帽子を返す → 店で絵葉書 → 夜、旅館の二階から、自分の撃った斉射を花火として眺める ----
wrapEnter("nagato_kansen", () => { const c = find("crew"), f0 = c.fn; c.fn = (e) => (st.flags.fired ? play(async () => { await say("crew", "ビシッ", 1.2); P.hat = false; setF("hat", 0); setF("fired", 0); setF("hatBack"); Snd.play("chime"); c.vh = 3; burst(P.x, P.y, 1.4, { n: 14, v: 1.6, glow: 1, s: 0.4, u: [64, 0, 64, 64] }); await wait(0.6); await say("ki", "……", 1.2); })() : f0(e)); });
wrapEnter("nagato", () => {
  const F = G.ents.filter((e) => e.fn), by = (x, y) => F.find((e) => Math.hypot(e.x - G.o[0] - x, e.y - G.o[1] - y) < 4), shop = by(656, 366), ryo = by(1185, 366), f1 = ryo.fn; shop.fn = play(async () => { Snd.play("bell"); const m = ent({ s: "@matryo", id: "tenban", x: W(656, 0)[0], y: W(0, 372)[1], sc: 0.9 }); m.vh = 3; await say(m, "いらっしゃい", 1.3); if (st.flags.hatBack && !got("ic_ehagaki")) { await wait(0.3); m.vh = 4; Snd.play("page"); await give("ic_ehagaki"); } else await wait(0.4); m.hide = 1; });
  ryo.fn = (e) => (got("ic_ehagaki") ? f1(e) : play(async () => { Snd.play("knock"); await wait(0.5); await say("ki", "……", 1.2); })());
}); addMap("nagato", { "@matryo": { m: "matryo" } });
SC.nagato_hanabi.music = M("pad", 30, 45, [0, _, _, _, _, _, _, _], 0.9);
SC.nagato_hanabi.enter = function () {
  // 静かな夜 → 砲口が光り、おくれて低いドン → 尾が四本のぼる → 一秒の間 → 音のない火球 → 三秒おくれて地鳴り。これを二度(D541、D592、D603、D711〜D713)
  const F = [2], s = { t: 0, end: 0, F, d: {} }; P.hide = true; P.x = P.y = 0; const once = (k, at, fn) => { if (!s.d[k] && s.t >= at) { s.d[k] = 1; fn(); } };
  const up = () => q1(2.4, 5, s.t) * (1 - q1(12.5, 16, s.t)); G.stage = { s, dof: 0.12, cam: () => { const u = up(), d = tall() ? 30 : 24, p = lerp(-0.02, -0.40, u); return { x: 0, y: 0, h: 7.4 + u * d * 0.36, d, p, yaw: Math.sin(G.t * 0.1) * 0.03, fov: 0.7 }; },
    upd(dt) { s.t += dt; F.forEach((f, i) => { once("f" + i, f, () => flash([1, 0.8, 0.55], 0.12)); once("d" + i, f + 0.9, () => Snd.play("salvo")); for (let q = 0; q < 4; q++) once("b" + i + q, f + 7 + q * 0.45, () => { Snd.play(q % 2 ? "boom" : "far"); shake(0.3); }); }); if (s.t > 17 && !s.end) { s.end = 1; play(async () => { await go("nagato", "ryokan", { k: "black", d: 3.2 }); })(); } }, draw() {} };
};
CS.nagato_hanabi.groups = ["nagato", "fx"]; CS.nagato_hanabi.draw = ({ put, L, bb }) => {
  const s = G.stage && G.stage.s; if (!s) return; const z = tall() ? 18 : 15, t = s.t, SZ = -96, gl = []; put("inrail", { x: 0, y: 7.75, z, no: 1 }); put("ki", { x: -1.8, y: 7.75 + Math.abs(Math.sin(G.t * 1.2)) * 0.04, z, s: 0.95, r: Math.PI - 0.3, no: 1 }); put("tetsubin", { x: 2.2, y: 7.75, z, s: 0.8, r: 0.5, no: 1 }); L.push({ x: 0, y: 11, z: z + 4, r: 10, c: [1.0, 0.62, 0.32] }); shipAt((m, o) => put(m, { ...o, tint: [0.30, 0.31, 0.42, 0.7] }), -5, 0, SZ - 6, 4.4, 0.4, 1.0, 0); for (let i = 0; i < 7; i++) bb.push(glowP(-9.5 + i * 1.5, 5 + (i % 3) * 3.4, SZ + 24, 0.45, 0.45, [1.2, 0.8, 0.4], 0.8)); L.push({ x: -5, y: 16, z: SZ + 16, r: 40, c: [0.5, 0.55, 0.9] });
  s.F.forEach((f, k) => { const a = t - f; if (a < 0) return; if (a < 0.5) { L.push({ x: -5, y: 14, z: SZ + 14, r: 60, c: [5, 3, 1.4] }); bb.push(glowP(-5, 12, SZ + 12, 40, 26, [1.4, 0.8, 0.35], 1 - a * 2)); }
    for (let i = 0; i < 4; i++) { const tx = [[-3, -8, 3, 8], [1, -6, 6, -2]][k][i] * (1.9 - 1.3 * (st.flags.aim ?? 0.5)), ty_ = [62, 67, 59, 65][i] + k * 2, u = Math.min(1, a / 3), e = 1 - (1 - u) ** 2, X_ = (q) => -9 + i * 2.6 + (tx + 9 - i * 2.6) * q - Math.sin(q * 3.14) * 5, Y_ = (q) => 15 + (ty_ - 15) * q; if (u < 1) for (let q = 0; q < 14; q++) { const w = Math.max(0, e - q * 0.018); bb.push(glowP(X_(w), Y_(w), SZ + 4, 1.5 * (1 - q / 15), 1.9 * (1 - q / 15), [1.5, 1.0, 0.5], 0.9 * (1 - q / 14))); }
      const b = a - 4 - i * 0.05; if (b > 0) { const r = (11 + 7 * (st.flags.aim ?? 0.5)) * (1 - Math.exp(-b * 1.1)), al = clamp(1 - (b - 2) / (k ? 7 : 4.5), 0, 1); if (al <= 0) continue; const h = Math.min(1, b / 2.4), col = [1.7 - h * 0.5, 1.3 - h * 0.75, 0.9 - h * 0.75]; bb.push(glowP(tx, ty_, SZ, r * 2.3, r * 2.1, col, 0.62 * al)); for (let q = 0; q < 9; q++) { const g = q * 2.4 + i, rr = r * 0.52 * Math.sqrt((q + 0.5) / 9); put(b < 1.7 + (q % 3) * 0.35 ? "fire" + (q % 2) : "puff" + (q % 3), { x: tx + Math.cos(g) * rr, y: ty_ + Math.sin(g) * rr, z: SZ - 3 + (q % 3), s: r * 0.33 * (0.85 + 0.3 * ch1(q, i)), r: q + Math.floor(t * 8) * 0.1, al: clamp(al * 1.6, 0, 1), tint: b < 1.7 + (q % 3) * 0.35 ? 0 : [0.42 * al + 0.05, 0.2 * al + 0.04, 0.14 * al + 0.05, 1], no: 1 }); }
        for (let q = 0; q < 16; q++) { const g = q * 2.4, v = 0.6 + 0.5 * ch1(q, i + 3), w = 1 - Math.exp(-b * 0.9), life = clamp(1 - b / (k ? 8.5 : 5), 0, 1); bb.push(glowP(tx + Math.cos(g) * 26 * v * w, ty_ + Math.sin(g) * 22 * v * w - b * b * 0.7 * v, SZ + 6, 1.3, 1.6, [1.6, 0.85, 0.3], life)); } gl.push([al, tx]); } } });
  if (gl.length) { const a = Math.max(...gl.map((q) => q[0])); for (let i = 0; i < 12; i++) bb.push(glowP(4 + Math.sin(i * 3 + t * 1.3) * 5, -0.6, -20 - i * 10, 7 + i, 0.8, [1.3, 0.6, 0.25], 0.4 * a)); L.push({ x: 0, y: 12, z: z - 12, r: 26, c: [1.8 * a, 0.9 * a, 0.45 * a] }); }
};

// ---- 形而アップダウンクイズ: 賞金の形 ----
addG("keiji", "props"); addMap("keiji", { "@coin": { m: "coin", k: 0.8, solid: 1 }, "@satsu": { m: "satsu", k: 0.9, solid: 1 } });

// 断片に着いたら、まず空を見あげて、同じ月を見る。それから、足もとへ
for (const id of ["haihei", "banana", "suzuki", "takarabune", "noroi"]) wrapEnter(id, () => { if (G.from === "yume") G.look = 1.35; });
{ // はじまりの高さにいるあいだ、まん中にうすいおばけがちらつく(D514)。物自体は、看板がはがれたあとの、白い穴
  const d0 = CS.keiji.draw, st0 = CS.keiji.still, sg = st0.find((q) => q[0] === "kjsign"), li = CS.keiji.lights; wrapEnter("keiji", () => { G.hole = 0; G.hc = 0; });
  CS.keiji.dyn = () => { if (!G.hole) return {}; const k = q1(1.6, 3, G.t - G.ht); return { still: st0.filter((q) => q !== sg), lights: li.map((l) => l.map((v, i) => (i > 3 && i < 7 ? v * (1 - k * 0.86) : v))), sunC: CS.keiji.sunC.map((v) => v * (1 - k * 0.8)), hU: CS.keiji.hU.map((v) => v * (1 - k * 0.55)), hD: CS.keiji.hD.map((v) => v * (1 - k * 0.55)) }; };
  CS.keiji.draw = (o) => { d0(o); const { put, bb, L } = o, f = Math.floor(G.t * 12) / 12; if (G.hole) { const t = G.t - G.ht, u = Math.min(1, t / 1.5), y = sg[2] - 11 * u * u; if (y > -6) put("kjsign", { x: sg[1] + 0.4 * u, y, z: sg[3] + 0.6 + u * 1.6, s: sg[4], ro: -0.5 * u, p: 0.5 * u, no: 1 }); const k = q1(1.9, 2.6, t) * (G.hc ? 1 - q1(0, 1, G.t - G.hc) : 1); if (k > 0) { put("obake", { x: Math.sin(f * 1.3) * 0.35, y: 3.6 + Math.sin(f * 2.1) * 0.22, z: 1.4, s: 1.25 * k, ro: Math.sin(f * 0.9) * 0.05, no: 1 }); bb.push(glowP(0, 7.4, 1.0, 9 * k, 9 * k, [1, 1, 1.05], 0.16 * k)); L.unshift({ x: 0, y: 7, z: 4, r: 22, c: [2.6 * k, 2.6 * k, 2.8 * k] }); } }
    else if (G.stage0 && Math.sin(G.t * 1.7) > 0.2) put("obake", { x: 0, y: 3.4 + Math.sin(f * 2) * 0.2, z: 1.7, s: 1.1, no: 1, al: 0.10 + 0.06 * Math.sin(G.t * 9) }); };
}
