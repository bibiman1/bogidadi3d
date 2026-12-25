// 場面と出来事。筋は原作のとおり、演じ方だけを立体の舞台に合わせて作りなおした。座標は、その絵の中のドット。
"use strict";
const got = (f) => st.fx.includes(f), fl_ = (k) => !!st.flags[k], setF = (k, v = 1) => { st.flags[k] = v; save(); };
const on = (id, o) => { const e = find(id); if (e) Object.assign(e, o); return e; };
const hot = (x, y, fn, o = {}) => { const e = { x: G.o[0] + x, y: G.o[1] + y, fn, reach: 44, ...o }; G.ents.push(e); return e; };
const W = (x, y) => [G.o[0] + x, G.o[1] + y];
const face = (e) => { P.dir = Math.abs(dx(e, P)) > Math.abs(dy(e, P)) ? (dx(e, P) > 0 ? 2 : 3) : dy(e, P) > 0 ? 0 : 1; };
const shot = (e, o = {}, s = 1.4) => camTo({ x: e.x, y: e.y, h: 1.2, d: tall() ? 15 : 11, p: 0.3, yaw: 0, ...o }, s);
const wander = (R = 60, v = 26) => (e, dt) => { e.o ??= [e.x, e.y]; e.wt = (e.wt || 0) - dt; if (e.wt < 0) { e.wt = 1 + Math.random() * 3; e.wv = Math.random() < 0.4 ? [0, 0] : [(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.4]; if (Math.hypot(e.x - e.o[0], e.y - e.o[1]) > R) e.wv = [(e.o[0] - e.x) / R, (e.o[1] - e.y) / R]; if (e.wv[0]) e.flip = e.left ? e.wv[0] > 0 : e.wv[0] < 0; } const m = Math.hypot(...(e.wv || [0, 0])); if (m && !e.mv) { e.x += e.wv[0] * v * dt; e.y += e.wv[1] * v * dt; e.hop = Math.abs(Math.sin(G.t * 8)) * 0.14; } else if (!e.mv) e.hop = 0; };
// 見えたら走ってくる、ぴー(きーの邪魔をすることに執着する)
const piEnt = (x, y) => ({ s: "@pi_walk", id: "pi", cell: [8, 18, 48, 30], x, y, h: -0.05, come: 0, fn: () => say("pi", "どけ", 1), upd(e, dt) { const d = dist(e, P); e.pt = (e.pt || 0) + dt; const see = d < 200 && !(P.fx === "ic_nouhin" && P.al < 1) && !G.lock; let a = 0, b = 0; if (see) { a = dx(P, e) / d; b = dy(P, e) / d; if (!e.saw) { e.saw = 1; e.vh = 4; Snd.play("pi"); } } else { e.saw = 0; a = Math.sin(e.pt * 0.4) * 0.4; b = Math.cos(e.pt * 0.31) * 0.4; } const v = see ? 118 : 60; e.x += a * v * dt; e.y += b * v * dt; const r = Math.abs(a) > Math.abs(b) ? (a > 0 ? 2 : 3) : b > 0 ? 0 : 1, f = 1 + ((e.pt * 9) | 0) % 6, p = spr("@pi_walk")[1]; e.u = [p[0] + f * 64 + 8, p[1] + r * 64 + 18, 48, 30]; }, touch: (e) => { P.vx += dx(P, e) * 14; P.vy += dy(P, e) * 14; P.sq = 1; Snd.play("knock"); say("pi", "どけ", 0.9); burst(P.x, P.y, 0.4, { n: 8, v: 2, c: [1, 1, 1] }); } });
const door = (id, to, at) => ({ fn: () => { Snd.play("knock"); G.go(to, at, { k: "black", d: 0.5, snd: "page" }); } });
const M = (k, bpm, root, n, d = 0.25) => ({ k, bpm, root, n, d }), _ = null;
// 遠くの山なみ。まんなかに一枚、両わきは、裾の林を裏返して続ける
const ridge = (Q, n, X, Y, Z, w, o = {}) => { const T = E.tx['v/' + n]; if (!T || !T.ok) return; const h = (w * T.h) / T.w, y0 = Math.round(T.h * 0.62), b = { t: 'v/' + n, Z, k: 2, em: 1, nofog: 1, ...o }; Q({ ...b, u: [0, 0, T.w, T.h], X, Y, w, h }); for (let i = 1; i < 3; i++) for (const s of [-1, 1]) Q({ ...b, u: [0, y0, T.w, T.h - y0], X: X + s * i * w, Y, w, h: h * 0.38, flip: i % 2 }); };
const FAR = (t, sc, dist_, o = {}) => (Q) => { const T = E.tx[t]; if (!T || !T.ok) return; const u = o.u || [0, 0, T.w, T.h]; Q({ t, u, X: X3(cam.x) * 1 + (o.x || 0) - X3(cam.x - G.o[0]) * (o.par ?? 0.12), Y: o.y ?? -0.4, Z: Z3(cam.y) - dist_, w: u[2] * sc, h: u[3] * sc, k: 2, em: o.em ?? 1, nofog: 1, c: o.c }); };

// 道の手前の松は、少しうしろへ(車ときーが、かくれないように)
const lowPines = () => { for (const e of G.ents) if (/^s_pine/.test(e.s || '') && e.y > G.o[1] + 660) e.hide = 1; };

const SC = {
  // ---- きーの部屋と、白い場所 ----
  yume: { sheet: "void", step: "wood", cam: { p: 0.42 }, music: M("organ", 40, 50, [0, _, 3, _, 7, _, 2, _], 0.35), rev: 0.7, start: [34, 40],
    env: { L: [2048, 1536], base: "b_void", top: 0xdfe4f0, hor: 0xf7f8fc, bot: 0xe2e5ee, sun: [0.75, 0.8], sunC: 0xfff0dc, sunK: 0.34, amb: 0.72, fog: [22, 46], gloss: 0.42, bloom: 0.12, thr: 0.99, shK: 0.95, grade: [0.625, 0.625, 0.63], dof: 0.7 },
    ents: () => [{ s: "@tatami", x: 0, y: 0, k: 1, h: 0.12, sc: 1.5 }, { s: "@chabudai", x: -36, y: 14, sc: 1.1 }, { s: "@door", id: "door", x: -250, y: -210, sc: 1.3 },
      ...FROM.flatMap((w, i) => { const a = i * 2.4 - 1.25, d = 215 + i * 44, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8; return [{ s: "@pedestal", id: "p_" + w, x, y, sc: 1.15, reach: 52, mark: 5.2, r: 20, fn: () => { find("f_" + w).vh = 5; G.go(w); } }, { s: "@frag_" + w, id: "f_" + w, x, y: y + 1, h: 2.35, sc: 1.25, bob: 0.07, em: 0.25, halo: got(FX[i]) ? [1, 0.75, 0.3, 5, 1.2] : null }]; })],
    enter() {
      const p = D.sheets.void.p; if (Math.random() < 0.5) ent(piEnt(420, 260)); G.extra = 1;
      on("door", st.fx.length >= 12 ? { fn: play(async (e) => { Snd.play("light"); await shot(e, { d: tall() ? 16 : 12 }); const r = spr("@door_open"); e.u = r[1]; e.open = G.t; flash([1, 1, 1]); await wait(1.6); await go("saigo"); }), reach: 56, halo: [1, 0.95, 0.8, 7, 1.8] } : { hide: true });
      st.fx.forEach((f) => { const i = FX.indexOf(f), n = "@omi_" + f.slice(3), r = p[n] ? n : "@" + f; ent({ s: r, x: (i % 6 - 2.5) * 22, y: -52 - (i / 6 | 0) * 22, sc: 1.1, em: 0.2 }); });
    } },

  // ---- 1 凍った湖と富士山 ----
  lake: { sheet: "lake", places: [{ m: "lake.lake", water: [0, 40, 350, 290], open: 26, skip: ["crack"], fe: 0 }], need: ["v/fuji", "v/v_road"], start: "west", face: 2, step: "snow", fall: "snow", music: M("box", 66, 62, [0, _, 7, 9, _, 12, _, 7, _, 4, _, _, 2, _, _, _]),
    cam: { p: 0.24 }, env: { L: [2048, 1536], base: "b_snow", top: 0x5f8ed0, hor: 0xe8f1fa, bot: 0xc8d8ea, sun: [-0.7, 0.5], sunC: 0xfff0d6, sunK: 0.42, amb: 0.7, ambC: 0xe8f0ff, sky: [0, 0, 0.5, 0], fog: [34, 78], gloss: 0.34, ice: 0, bloom: 0.12, thr: 0.98, shK: 0.9, grade: [0.6, 0.625, 0.66] },
    scatter: [{ s: ["@s_pine", "@s_pine", "@s_pine", "@s_pine2"], n: 300, r: 9, sway: 0.006, sp: 46, gap: 110 }],
    draw(Q) { ridge(Q, "fuji", X3(cam.x) - X3(cam.x - G.o[0] - 200) * 0.12, -8, Z3(cam.y) - 62, 66); },
    enter() {
      lowPines(); on("car", { fn: play(async (e) => { face(e); await say("ki", "ちゃん", 1.3); await shot(e, { d: tall() ? 11 : 8, p: 0.16 }); await wait(0.5); await view("v_window"); setF("window"); }), r: 0, light: [1, 0.8, 0.5, 5, 0.8] });
      on("shard", { fn: play(async (e) => { Snd.play("ring"); burst(e.x, e.y, 0.3, { n: 24, v: 3, c: [0.7, 0.95, 1], glow: 1, s: 0.4, u: [64, 0, 64, 64] }); e.hide = 1; await give("ic_kori"); }), hide: got("ic_kori"), halo: [0.4, 0.8, 1, 3.4, 0.4], bob: 0.05, h: 0.1 });
      hot(419, 536, (e) => { say("ki", "ほうとう", 1); Snd.play("knock"); G.go("lake_shop", "door", { k: "black", d: 0.6, snd: "page" }); }, { mark: 3 }); G.lights.push({ x: W(395, 545)[0], y: W(395, 545)[1], z: 1.4, r: 8, c: [1, 0.55, 0.2] });
      // ぴーが、古タイヤで道をすべっていく
      if (Math.random() < 0.75) { const [t0] = [G.t + 5]; const tire = ent({ s: "@pi_tire", x: 0, y: 0, hide: 1 }), pi = ent({ ...piEnt(0, 0), fn: null, id: "pi2", hide: 1, upd: null }); tire.upd = () => { const k = (G.t - t0) % 26; const on_ = k > 0 && k < 9; tire.hide = pi.hide = !on_; if (!on_) return; if (k < 0.1) Snd.play("pi"); tire.x = pi.x = W(-420 + k * 170, 0)[0]; tire.y = W(0, 566 + Math.sin(k * 2) * 18)[1]; pi.y = tire.y - 1; pi.h = 0.35 + Math.abs(Math.sin(k * 9)) * 0.06; const p = spr("@pi_walk")[1]; pi.u = [p[0] + 8, p[1] + 128 + 18, 48, 30]; if (Math.random() < 0.5) burst(tire.x - 14, tire.y, 0.1, { n: 2, v: 1.4, c: [1, 1, 1] }); }; tire.touch = pi.touch; tire.tr = 30; }
    }, slip: () => { const x = P.x - G.o[0], y = P.y - G.o[1]; return x < 340 && x > 40 && y > 306 && y < 466; } },
  lake_shop: { room: 1, sheet: "lake", places: [{ m: "lake.shop" }], start: "door", face: 1, step: "wood", fall: "dust", cam: { d: 0.92, p: 0.6 }, music: M("box", 54, 57, [0, _, 7, _, 12, _, _, 4, _, 7, _, _, _, 11, _, _], 0.15),
    env: { base: "b_void", top: 0x0a0608, hor: 0x120a0a, bot: 0x0a0608, sun: [-0.5, 1.0], sunC: 0xffc890, sunK: 0.22, amb: 0.62, ambC: 0xffe6cc, fog: [26, 34], gloss: 0.14, bloom: 0.9, thr: 0.7, grade: [0.66, 0.61, 0.56] },
    lights: [{ x: 95, y: 126, z: 1.2, r: 11, c: [1.1, 0.5, 0.16], flick: 1, halo: 5 }, { x: 365, y: 190, z: 0.8, r: 10, c: [1.1, 0.45, 0.12], flick: 1, halo: 5 }],
    enter() {
      on("pot", { fn: play(async (e) => { await shot(e, { d: tall() ? 12 : 9 }); await view("v_pot"); await say("ki", "……", 1); await go("kinsei"); }), reach: 74, mark: 2.6 });
      on("poster", { fn: play(async () => { await view("v_poster"); }), reach: 60 });
      on("radio", { fn: play(async () => { Snd.play("steam"); await say("radio", "……あすの金星は、晴れ……", 3.4); }), reach: 60 });
      on("chair", { fn: play(async (e) => {
        P.vx = P.vy = 0; await say("ki", "……", 1.4); await shot(e, { d: tall() ? 13 : 9, p: 0.36 }, 2); G.lights.push({ x: e.x, y: e.y + 6, z: 2, r: 13, c: [1.2, 0.85, 0.5], halo: 8 }); Snd.play("light"); await wait(1.6); await say("ki", "ちゃん", 1.8);
        await view(["v_table", "v_road"]); setF("chan"); await wait(0.6);
      }), reach: 56, halo: [1, 0.7, 0.4, 2.6, 0.3] });
      hot(112, 300, () => G.go("lake", "door", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 26 });
    } },

  // ---- 2 廃兵院 ----
  haihei: { sheet: "haihei", places: [{ m: "haihei.yard", open: 20, skip: ["facade"] }], start: "gate", face: 1, step: "soft", fall: "leaf", music: M("organ", 58, 53, [0, 4, 7, _, 5, 9, 12, _, 4, 7, 11, _, 2, 5, 9, _], 0.3),
    cam: { p: 0.33 }, env: { L: [2048, 1536], base: "b_yard", top: 0xd06a48, hor: 0xffcf94, bot: 0xa8764a, sun: [-1.15, 0.42], sunC: 0xffb678, sunK: 0.5, amb: 0.68, ambC: 0xffeadc, sky: [0, 0, 0.8, 0.006], fog: [32, 74], bloom: 0.45, thr: 0.84, shK: 0.92, rays: 0.08, grade: [0.655, 0.615, 0.59] },
    scatter: [{ s: ["@ginkgo", "@ginkgo", "@ginkgo_big"], n: 70, r: 12, sway: 0.004, sp: 110, sc: [0.95, 1.35] }],
    enter() {
      const r = spr("facade"); if (r) { const [x, y] = W(304, 166); ent({ s: "facade", id: "facade", x, y, k: 3, dep: 90, card: 1 }); }
      const stamps = () => ["stall", "exhibit", "stage"].reduce((m, k, i) => m | (fl_("s_" + k) ? 1 << i : 0), 0); G.card = () => "v_card_" + stamps();
      if (!fl_("heard")) { setF("heard"); wait(1).then(() => say("ki", "はい　へい　うぃん", 2.6)).catch(() => {}); }
      on("uketsuke", { fn: play(async (e) => { face(e); if (!fl_("card")) { await view("v_uketsuke"); setF("card"); await view("v_card_0"); } else if (stamps() === 7 && !got("ic_poppo")) { await view("v_card_7"); await say("uketsuke", "Hi Hey Win！", 1.8); await give("ic_poppo"); } else { await view("v_uketsuke"); await view(G.card()); } }), reach: 70 });
      on("yakisoba", { fn: play(() => view("v_yakisoba")) }); on("visitors", { fn: play(() => view("v_wataame")) }); on("guestbook", { fn: null }); on("board_gate", { fn: play(() => view("v_board")), reach: 50 });
      on("shateki", { fn: play(async () => { Snd.play("pop"); await view("v_stall"); if (!fl_("card")) return; const n = fl_("s_stall"); setF("s_stall"); if (!n) { Snd.play("knock"); await view(G.card()); } }), reach: 70 });
      on("racer1", { upd(e) { const k = (G.t * 40) % 704; e.x = W(112 + (k < 352 ? k : 704 - k), 0)[0]; e.flip = k > 352; e.y = W(0, 452)[1]; e.ro = Math.sin(G.t * 12) * 0.02; } });
      on("crutches", { upd(e) { const k = (G.t * 12) % 290; e.x = W(256 + (k < 145 ? k : 290 - k), 0)[0]; e.ro = Math.sin(G.t * 2.4) * 0.22; } });
      hot(304, 178, () => { Snd.play("knock"); G.go("haihei_hall", "south", { k: "black", d: 0.6, snd: "page" }); }, { mark: 3 });
      for (const [x, y] of [[120, 330], [440, 330], [120, 460], [370, 540], [240, 330]]) G.lights.push({ x: W(x, y)[0], y: W(x, y)[1], z: 2.6, r: 7, c: [0.9, 0.5, 0.2], halo: 1.6 });
    },
    draw(Q) { // 三角の旗を、立体の空中に渡す
      const [ox, oy] = G.o; for (const [x0, y0, x1, y1] of [[70, 250, 510, 250], [70, 400, 510, 400], [100, 200, 110, 560], [480, 200, 470, 560]]) for (let i = 0; i < 26; i++) { const k = i / 25, c = [[0.8, 0.45, 0.4], [0.86, 0.7, 0.4], [0.5, 0.66, 0.74], [0.6, 0.7, 0.48]][i % 4]; Q({ t: "#", u: [0, 0, 8, 8], X: X3(ox + lerp(x0, x1, k)), Y: 5.2 - Math.sin(k * Math.PI) * 1.1 + Math.sin(G.t * 2 + i) * 0.05, Z: Z3(oy + lerp(y0, y1, k)), w: 0.32, h: 0.4, c: [...c, 1], em: 0.2 }); }
    } },
  haihei_hall: { room: 1, sheet: "haihei", places: [{ m: "haihei.hall" }], start: "south", face: 1, step: "wood", fall: "dust", music: M("organ", 72, 55, [0, _, 4, 7, 9, _, 7, _, 5, _, 9, 12, 7, _, 4, _], 0.25), cam: { d: 0.95 },
    env: { base: "b_void", top: 0x1c100a, hor: 0x24140c, bot: 0x120a06, sun: [-0.9, 0.6], sunC: 0xffb870, sunK: 0.4, amb: 0.62, ambC: 0xffe0c4, fog: [28, 38], gloss: 0.2, bloom: 0.7, thr: 0.74, rays: 0.16, grade: [0.67, 0.61, 0.55] },
    enter() {
      const band = [1, 2, 3, 4, 5].map((i) => "band" + i); for (const b of band) on(b, { h: 0.55, y: find(b).y + 14 });
      const go_ = play(async () => {
        await camTo({ x: W(256, 0)[0], y: W(0, 130)[1], h: 2, d: tall() ? 21 : 13, p: 0.24 }, 1.8); Snd.play("clack"); await wait(0.6); G.lights.push({ x: W(256, 0)[0], y: W(0, 160)[1], z: 3.4, r: 13, c: [1.3, 0.8, 0.45], halo: 11 }); Snd.play("clap");
        for (let k = 0; k < 2; k++) { band.forEach((b, i) => setTimeout(() => { const e = find(b); if (e) { e.vh = 4; e.sq = 1; say(b, "Hi Hey Win！", 1.5); } }, i * 170)); await wait(2.1); } P.vh = 6; P.air = true; await say("ki", "はい　へい　うぃん", 1.8);
        await view("v_stage"); if (fl_("card") && !fl_("s_stage")) { setF("s_stage"); Snd.play("knock"); await view("v_card_" + ["stall", "exhibit", "stage"].reduce((m, k, i) => m | (fl_("s_" + k) ? 1 << i : 0), 0)); }
      }); hot(256, 176, go_, { mark: 1.2, reach: 60 });
      on("exhibit2", { fn: play(async () => { await view("v_carver"); if (fl_("card") && !fl_("s_exhibit")) { setF("s_exhibit"); Snd.play("knock"); await view("v_card_" + ["stall", "exhibit", "stage"].reduce((m, k, i) => m | (fl_("s_" + k) ? 1 << i : 0), 0)); } }), reach: 62 });
      on("board_hall", { fn: play(() => view("v_board")), reach: 56 }); on("tv", { fn: play(async () => { Snd.play("shutter"); await view("v_tv"); await go("banana"); }), reach: 56, halo: [0.5, 0.8, 1, 2, 0.8] });
      hot(256, 372, () => G.go("haihei", "door", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 30 }); hot(476, 256, () => G.go("haihei_roof", "up", { k: "black", d: 0.5, snd: "page" }), { mark: 1.4, reach: 34 });
    } },
  haihei_roof: { room: 1, sheet: "haihei", places: [{ m: "haihei.roof" }], start: "up", step: "wood", music: M("pad", 48, 50, [0, _, 7, _, 11, _, 9, _, 4, _, _, _], 0.4), fall: "leaf", cam: { p: 0.4 },
    env: { base: "b_void", top: 0x7a2c48, hor: 0xff9a5a, bot: 0x4a1c2c, sun: [0, 0.3], sunC: 0xff8a48, sunK: 0.7, amb: 0.6, ambC: 0xffd0b4, sky: [0, 0, 0.9, 0.012], fog: [16, 40], bloom: 0.6, thr: 0.76, rays: 0.12, grade: [0.7, 0.6, 0.56], bk: 0.62 },
    enter() {
      G.places[0].d = { ...G.places[0].d, wall: 0 }; on("fumidai", { r: 12 });
      on("telescope", { fn: play(async (e) => { await shot(e, { d: tall() ? 12 : 9, p: 0.1 }); Snd.play("whir"); await wait(0.8); await view("v_moon"); await say("ki", "……", 1.4); if (Math.random() < 0.35) await go("orbit"); }), reach: 54, r: 8 });
      hot(224, 118, play(async () => { await camTo({ x: W(224, 0)[0], y: W(0, 100)[1], h: 3, d: 11, p: 0.02 }, 2.4); await wait(0.8); await view("v_view"); await say("ki", "はい　へい　うぃん", 2); }), { mark: 1.4, reach: 50 });
      hot(48, 226, () => G.go("haihei_hall", "east", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 28 });
    }, draw(Q) { const [t, u] = spr("@sunset") || []; if (t) Q({ t, u, X: X3(cam.x) * 0.9, Y: -1, Z: Z3(G.o[1] + 96) - 34, w: 92, h: 24, k: 2, em: 1, nofog: 1 }); } },

  // ---- 3 霞ヶ浦のエクラノプラン ----
  kasumi: { sheet: "kasumi", need: ["v/hills"], places: [{ m: "kasumi.shore", water: [0, 20, 1024, 275], open: 24, dep: 120, free: [[500, 180, 560, 330]] }, { m: "kasumi.lotus", x: -192, y: 320, water: [0, 0, 384, 448], open: 30 }], start: "gate", face: 1, step: "soft", fall: "petal", music: M("pad", 44, 55, [0, _, _, 7, _, _, 11, _, 9, _, _, 4, _, _, _, _], 0.4),
    cam: { p: 0.32 }, env: { L: [2560, 2048], base: "b_mud", top: 0x9a94d8, hor: 0xffd2c6, bot: 0xb89ac0, sun: [0.55, 0.36], sunC: 0xffb8a0, sunK: 0.46, amb: 0.8, ambC: 0xfff0f0, sky: [0, 0.1, 0.9, 0.006], fog: [34, 82], wet: 1, wc: [0.52, 0.5, 0.72], bloom: 0.3, thr: 0.88, rays: 0.1, grade: [0.64, 0.61, 0.64] },
    scatter: [{ s: ["@sagi_w1", "@sagi_w2", "@sagi_w4", "@sagi_w5"], n: 34, sp: 90 }],
    draw(Q) { const T = E.tx["v/hills"]; if (T && T.ok) for (let i = -1; i < 2; i++) Q({ t: "v/hills", u: [0, 0, 480, 44], X: X3(cam.x) * 0.9 + i * 100, Y: -1.5, Z: Z3(cam.y) - 72, w: 100, h: 9, k: 2, em: 0.95, nofog: 1 }); },
    enter() {
      if (fl_('flew') && !got('ic_hasu')) play(async () => { await wait(1); await say('ki', '……', 1.2); await give('ic_hasu'); })();
      for (let i = 0; i < 6; i++) { const [x, y] = W(200 + i * 120, 60 + (i * 47) % 150); ent({ s: "@sagi_w" + (1 + (i % 5)), x, y, upd: (e, dt) => { if (dist(e, P) < 70 && !e.fly) { e.fly = 1; e.vv = [Math.random() * 120 - 30, -60]; Snd.play("whistle"); } if (e.fly) { e.h += dt * 3.2; e.x += e.vv[0] * dt; e.y += e.vv[1] * dt; e.ro = Math.sin(G.t * 16) * 0.12; if (e.h > 24) e.hide = 1; } } }); }
      hot(288, 520, () => { Snd.play("knock"); G.go("kasumi_hangar", "door", { k: "black", d: 0.6, snd: "page" }); }, { mark: 2.6, reach: 60 });
      hot(528, 296, play(async () => { if (!fl_("jump")) { await say("ki", "とどかない", 1.6); return; } P.dir = 1; await camTo({ x: W(560, 0)[0], y: W(0, 200)[1], h: 1, d: tall() ? 30 : 24, p: 0.34 }, 1.4); P.vh = 11; P.air = true; Snd.play("jump"); const [, y1] = W(0, 176), y0 = P.y, t0 = G.t; P.auto = [0, 0]; while (G.t - t0 < 1.25) { P.y = lerp(y0, y1, (G.t - t0) / 1.25); await wait(0.01); } P.auto = null; Snd.play("clang"); burst(P.x, P.y, 0.1, { n: 14, v: 2, c: [1, 0.8, 0.86] }); await wait(0.7); await go("kasumi_cockpit", "door", { k: "black", d: 0.8 }); }), { mark: 1, reach: 50 });
    } },
  kasumi_hangar: { room: 1, sheet: "kasumi", places: [{ m: "kasumi.hangar" }], start: "door", face: 1, step: "hard", fall: "dust", music: M("pluck", 84, 52, [0, _, 4, 7, _, 9, 7, _, 4, _, 2, _], 0.15),
    env: { base: "b_void", top: 0x18181a, hor: 0x1e1e20, bot: 0x121214, sun: [0.5, 0.95], sunC: 0xffd8a0, sunK: 0.36, amb: 0.7, fog: [30, 40], gloss: 0.12, bloom: 0.6, thr: 0.78, rays: 0.24, grade: [0.65, 0.62, 0.58] }, lights: [{ x: 356, y: 130, z: 2.4, r: 9, c: [1, 0.7, 0.35], halo: 6 }],
    enter() {
      for (const c of ["crew1", "crew2", "crew3"]) on(c, { come: 1, upd: (e) => { if (!e.mv && Math.random() < 0.004) { e.vh = 2.5; } }, fn: play(async () => { if (fl_("jump")) return say(c, "カン　カン", 1.2); await camTo({ x: W(205, 0)[0], y: W(0, 190)[1], h: 1, d: tall() ? 16 : 11, p: 0.3 }, 1.2); for (let i = 0; i < 3; i++) for (const k of ["crew1", "crew2", "crew3"]) { find(k).vh = 5.4; Snd.play("jump"); await wait(0.28); } await say("ki", "！", 0.8); P.vh = 3; P.air = true; await wait(0.7); P.vh = 7.5; P.air = true; Snd.play("jump"); await wait(1.1); Snd.play("chime"); setF("jump"); for (const k of ["crew1", "crew2", "crew3"]) find(k).vh = 4; await say("ki", "とべた", 1.8); }) });
      on("photo", { fn: play(() => view("v_summer")), reach: 165 }); hot(224, 306, () => G.go("kasumi", "hangar", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 30 });
    } },
  kasumi_cockpit: { room: 1, sheet: "kasumi", places: [{ m: "kasumi.cockpit" }], start: "door", face: 1, step: "hard", music: M("pad", 36, 48, [0, _, _, 7, _, _, 10, _], 0.5), cam: { d: 0.72, p: 0.36 },
    env: { base: "b_void", top: 0x0c0e12, hor: 0x0e1014, bot: 0x08090c, sun: [0, 0.7], sunC: 0xffb0a0, sunK: 0.3, amb: 0.78, fog: [24, 34], bloom: 0.8, thr: 0.7, grade: [0.64, 0.61, 0.62] }, lights: [{ x: 160, y: 92, z: 1.6, r: 8, c: [0.5, 0.36, 0.34] }],
    enter() { const f = (t, s) => { const e = { x: W(90, 0)[0], y: W(0, 150)[1], mark: 2.6 }; return say(e, t, s); };
      hot(100, 184, play(async () => { P.dir = 1; await camTo({ x: W(120, 0)[0], y: W(0, 150)[1], h: 1.6, d: tall() ? 12 : 9, p: 0.2 }, 1.4); await shotOn("v_miira"); await wait(0.9); G.shot.talk = G.t + 2.1; await f("Здравствуй, маленький друг!", 2.6); G.shot.talk = G.t + 2.3; await f("Хочешь совершить прогулку?", 2.8); shotOff(); await say("ki", "！", 0.8); P.vh = 5; P.air = true; Snd.play("engine"); shake(0.25); await wait(1.4); await go("kasumi_flight", null, { k: "black", d: 1 }); }), { mark: 2.2, reach: 60 }); hot(160, 206, () => G.go("kasumi", "slip", { k: "black", d: 0.5, snd: "page" }), { mark: 0.5, reach: 24 }); } },

  // ---- 4 南極のバナナ農園 ----
  banana: { sheet: "banana", places: [{ m: "banana.steps", open: 18, y: -760, water: 0 }, { m: "banana.farm", y: -110, x: -330, open: 18 }], start: null, step: "snow", fall: "snow", face: 1, music: M("pluck", 96, 60, [0, 4, 7, 4, _, 9, 7, _, 5, 9, 12, _, 7, _, 4, _], 0.12),
    cam: { p: 0.33 }, env: { L: [2048, 2048], base: "b_jungle", top: 0x86b4da, hor: 0xe4f0f6, bot: 0xb8cad8, sun: [-0.6, 0.7], sunC: 0xfff4de, sunK: 0.4, amb: 0.72, sky: [0, 0.16, 0.6, 0], fog: [30, 66], bloom: 0.1, thr: 0.98, shK: 0.95, sat: 1.12 },
    scatter: [{ s: ["@s_pine", "bananatree"], n: 0 }],
    enter() {
      const F = G.places[1], S = G.places[0]; P.x = F.x + 272; P.y = F.y + 428; const fx = (x, y) => [F.x + x, F.y + y], sx = (x, y) => [S.x + x, S.y + y];
      const all = G.ents.filter((e) => ["kikori", "chirin"].includes(e.id)); all.forEach((e, i) => { if (i > 1) e.hide = 1; }); G.ents = G.ents.filter((e) => !(all.includes(e)));
      const k = ent({ s: "@kikori", id: "kikori", x: fx(291, 330)[0], y: fx(0, 330)[1] }), c = ent({ s: "@chirin", id: "chirin", x: fx(235, 420)[0], y: fx(0, 420)[1], bob: 0.08, h: 0.3 });
      const way = [fx(300, 230), fx(160, 120), fx(120, 10), sx(296, 560), sx(290, 430), sx(290, 300), sx(268, 150)]; let i = 0;
      const film = ["kikikori", "goron"].map((n) => { const e = find(n); if (e) { e.come = 1; e.fn = () => say(n, n === "goron" ? "カット" : "ジー……", 1.2); e.upd = (q, dt) => { const d = dist(q, P); if (d > 150 && d < 900) { q.x += dx(P, q) / d * 74 * dt; q.y += dy(P, q) / d * 74 * dt; q.hop = Math.abs(Math.sin(G.t * 9 + q.x)) * 0.2; q.flip = dx(P, q) > 0; } else q.hop = 0; }; } return e; });
      c.upd = (q, dt) => { const d = dist(q, k); if (d > 40) { const v = Math.min(120, d * 0.8); q.x += dx(k, q) / d * v * dt; q.y += dy(k, q) / d * v * dt; } if (Math.random() < 0.003) { say(q, "ちりん", 1.2); Snd.play("ring"); } };
      k.upd = () => { if (!k.mv && i < way.length && dist(k, P) < 78 && !G.lock) { const w = way[i++], d = Math.hypot(w[0] - k.x, w[1] - k.y); say(k, "！", 0.7); k.vh = 4; Snd.play("pi"); mv(k, w[0], w[1], d / 210, d / 26).catch(() => {}); burst(k.x, k.y, 0.2, { n: 10, v: 2.4 }); } };
      const [mx, my] = sx(268, 118);
      hot(mx - G.o[0], my - G.o[1], play(async () => {
        const e = { x: mx, y: my }; face(e); await camTo({ x: mx, y: my, h: 2.6, d: tall() ? 20 : 15, p: 0.22 }, 1.8); if (!got("ic_mango")) { for (const v of [5, 6.5]) { P.vh = v; P.air = true; Snd.play("jump"); await wait(1.1); } k.x = mx + 40; k.y = my + 20; i = 99; await say(k, "ピョン", 0.8); k.vh = 9; Snd.play("jump"); await wait(1.2); await say("ki", "！", 0.7); P.vh = 11; P.air = true; Snd.play("jump"); await wait(0.6); burst(mx, my, 4, { n: 30, v: 4, c: [1, 1, 1], g: 6 }); Snd.play("pop"); await wait(1); await give("ic_mango"); }
        for (const f of film) if (f) { f.x = mx + (f.id === "goron" ? 80 : 60); f.y = my + 60; } Snd.play("shutter"); flash([1, 1, 1], 0.7); await view("v_final"); for (let q = 0; q < 5; q++) { k.vh = 4; c.vh = 3; await wait(0.35); }
      }), { mark: 4.4, reach: 135 });
      // 教会への小道
      const [cx, cy] = fx(392, 72); hot(cx - G.o[0], cy - G.o[1], () => { Snd.play("bell"); G.go("banana_church", "door", { k: "black", d: 0.8, snd: "page" }); }, { mark: 2.6, reach: 80 });
      const pg = spr("@fg_shore2"); if (pg) for (let q = 0; q < 16; q++) { const v = [[0, 27], [27, 27], [54, 27], [101, 28], [130, 26], [176, 28], [204, 28]][q % 7]; ent({ s: "@fg_shore2", cell: [v[0], 0, v[1], 42], x: fx(560 + (q % 5) * 44 + (q * 13) % 20, 0)[0], y: fx(0, 300 + (q / 5 | 0) * 34)[1], come: 1, upd: (e) => { if (Math.random() < 0.002) e.vh = 2.4; }, touch: (e) => { e.sq = 1; e.vh = 3; Snd.play("voice", 62); } }); }
    } },
  banana_church: { room: 1, sheet: "banana", places: [{ m: "banana.church" }], start: "door", face: 1, step: "wood", fall: "dust", music: M("pad", 40, 45, [0, 7, _, 12, _, 11, _, 7, 5, _, 9, _, 4, _, _, _], 0.6), rev: 0.7, cam: { p: 0.42 },
    env: { base: "b_void", top: 0x080402, hor: 0x0c0603, bot: 0x050302, sun: [0, 0.8], sunC: 0xffc060, sunK: 0.26, amb: 0.72, ambC: 0xffe8c8, fog: [26, 36], gloss: 0.16, bloom: 1.1, thr: 0.62, rays: 0.12, grade: [0.69, 0.61, 0.5] }, lights: [{ x: 48, y: 150, z: 3, r: 11, c: [1.1, 0.7, 0.25], halo: 5, flick: 1 }, { x: 432, y: 150, z: 3, r: 11, c: [1.1, 0.7, 0.25], halo: 5, flick: 1 }],
    enter() { for (let r = 0; r < 4; r++) for (let q = 0; q < 9; q++) { const [x, y] = W(116 + q * 31 + (r % 2) * 14, 146 + r * 20); if (Math.abs(x - W(240, 0)[0]) < 16) continue; ent({ s: "@fg_shore2", cell: [27 * ((q + r) % 3), 0, 27, 42], x, y, sc: 1.05, r: 0, touch: (e) => { e.sq = 1; Snd.play("voice", 50); }, upd: (e) => { e.ro = Math.sin(G.t * 0.7 + e.x) * 0.02; } }); }
      hot(240, 196, play(async () => { await camTo({ x: W(240, 0)[0], y: W(0, 128)[1], h: 3, d: tall() ? 20 : 14, p: 0.08 }, 2.6); Snd.play("light"); await wait(1.4); await view("v_icon"); }), { mark: 6, reach: 110 }); hot(240, 242, () => G.go("banana", null, { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 13 }); } },

  // ---- 5 荒川の鈴木商店 ----
  suzuki: { sheet: "suzuki", places: [{ m: "suzuki.alley", open: 20, dep: 70 }, { m: "suzuki.stop", y: 270, x: -448, water: 0 }, { m: "suzuki.river", x: -448, y: -720, water: [0, 0, 896, 62], open: 18 }], start: "south", face: 1, step: "hard", music: M("organ", 72, 48, [0, _, 7, 10, _, 12, 10, _, 5, _, 8, 12, _, 7, _, 3], 0.3),
    cam: { p: 0.36 }, env: { L: [2560, 2048], base: "b_alley", top: 0x4a3c78, hor: 0xf4a47a, bot: 0x584468, sun: [-1.1, 0.34], sunC: 0xff9a5c, sunK: 0.44, amb: 0.86, ambC: 0xfff0ec, sky: [0.25, 0.1, 0.9, 0.004], fog: [32, 74], gloss: 0.3, wet: 1, bloom: 0.8, thr: 0.72, rays: 0.12, grade: [0.67, 0.6, 0.62] },
    scatter: [{ s: ["alley_c0", "alley_c4", "alley_c5", "alley_c7"], n: 46, sp: 210, gap: 60, r: 0 }],
    draw(Q) { const [t, u] = spr("@car_town") || []; if (t) for (let i = -1; i < 2; i++) Q({ t, u: [0, 0, 627, 158], X: X3(cam.x) * 0.92 + i * 74, Y: -1, Z: Z3(cam.y) - 66, w: 74, h: 19, k: 2, em: 0.9, nofog: 1 }); },
    enter() {
      const T_ = G.places[1], R_ = G.places[2], [ox, oy] = G.o; for (const [x, y, c] of [[575, 215, [1, 0.45, 0.14]], [570, 420, [1.3, 0.4, 0.1]], [440, 330, [0.8, 0.5, 0.26]], [150, 226, [0.8, 0.5, 0.25]]]) G.lights.push({ x: ox + x, y: oy + y, z: 1.4, r: 9, c, flick: 1, halo: 2.6 });
      hot(616, 236, () => { Snd.play("knock"); G.go("suzuki_shop", "door", { k: "black", d: 0.6, snd: "page" }); }, { mark: 2.4 }); hot(272, 236, play(async () => { await say({ x: ox + 272, y: oy + 220, mark: 3 }, "ガチャン　ガチャン", 1.8); }), { mark: 2.4 });
      // 都電
      const tr = ent({ s: "@tram_side", id: "tram", x: T_.x + 352, y: T_.y + 246, light: [1, 0.8, 0.5, 9, 1.6], upd: (e) => { const k = (G.t * 0.5) % 22, L = 1300; e.x = T_.x + 440 + (k < 5 ? -L * (1 - k / 5) ** 2 : k < 12 ? 0 : L * ((k - 12) / 7) ** 2); e.stop = k >= 5 && k < 12; e.hide = k > 19; e.ro = e.stop ? 0 : Math.sin(G.t * 14) * 0.003; if (e.stop && !e.bl) { e.bl = 1; Snd.play("bell"); } if (!e.stop) e.bl = 0; }, reach: 90, when: () => find("tram").stop, fn: play(async (e) => { Snd.play("bell"); P.hide = 1; await camTo({ x: e.x, y: e.y, h: 1.6, d: tall() ? 24 : 18, p: 0.2 }, 0.9); const o = FROM.filter((w) => w !== "suzuki"); await go(o[(Math.random() * o.length) | 0]); }) });
      // 河川敷の単結晶
      const tu = spr("@rise_tube"); const cr = ent({ s: "@rise_tube", id: "tube", x: R_.x + 448, y: R_.y + 262, sc: 1.62, al: 0.72, em: 0.15, light: [0.6, 0.8, 1, 16, 2.4] }); for (let i = 0; i < 3; i++) ent({ s: "@rise_tube", x: cr.x, y: cr.y - 14 - i * 14, sc: 1.62, al: 0.34, c: [0.8, 0.94, 1, 0.2] });
      hot(R_.x + 448 - ox, R_.y + 280 - oy, play(async () => {
        if (!fl_("order")) { await say("ki", "……", 1.2); return; } if (!fl_("tag")) { Snd.play("pop"); setF("tag"); await view("v_nifuda"); } P.dir = 1; await camTo({ x: cr.x, y: cr.y, h: 3, d: tall() ? 34 : 24, p: 0.14 }, 2.4); P.hide = 1; Snd.play("light"); burst(cr.x, cr.y, 2, { n: 80, v: 7, c: [0.7, 0.9, 1], glow: 1, s: 0.6, u: [64, 0, 64, 64], g: -0.6, life: 3 }); await wait(1); await view("v_inside"); await go("suzuki_rise", null, { d: 1.2, c: [1, 0.85, 0.7] });
      }), { mark: 5.4, reach: 120 });
      G.lights.push({ x: cr.x, y: cr.y - 20, z: 3, r: 20, c: [0.5, 0.7, 0.9] });
    } },
  suzuki_shop: { room: 1, sheet: "suzuki", places: [{ m: "suzuki.shop" }], start: "door", face: 1, step: "wood", fall: "dust", music: M("organ", 60, 45, [0, _, _, 7, _, 3, _, _, 5, _, _, 8, _, 7, _, _], 0.3),
    env: { base: "b_void", top: 0x120a08, hor: 0x160c0a, bot: 0x0a0605, sun: [0.4, 0.8], sunC: 0xffc890, sunK: 0.2, amb: 0.72, ambC: 0xffeedd, fog: [28, 38], gloss: 0.14, bloom: 0.9, thr: 0.7, grade: [0.67, 0.61, 0.56] }, lights: [{ x: 460, y: 200, z: 1.5, r: 10, c: [1.2, 0.6, 0.2], flick: 1, halo: 5 }, { x: 256, y: 124, z: 5, r: 14, c: [0.5, 0.4, 0.3] }],
    enter() { on("tetsubin", { h: 2.55, y: W(0, 254)[1], x: W(262, 0)[0], reach: 60, fn: play(async (e) => { e.vh = 2.4; Snd.play("steam"); burst(e.x, e.y, 3.8, { n: 18, v: 1.6, c: [1, 1, 1], s: 0.6, u: [128, 0, 64, 64], g: -1.6, life: 1.4 }); await say("tetsubin", "シューッ！", 1.4); if (!fl_("order")) { await wait(0.3); await view("v_denpyo"); setF("order"); await say("tetsubin", "シュッ", 1); } else if (fl_("shipped") && !got("ic_nouhin")) { await view("v_nouhin"); await give("ic_nouhin"); } }) }); on("tv", { reach: 70, halo: [0.4, 0.7, 1, 1.6, 0.4], fn: play(async () => { Snd.play("shutter"); await go("keiji"); }) }); on("counter", { fn: null }); hot(256, 366, () => G.go("suzuki", "shop", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 28 }); } },

  // ---- 6 宝舟と首振りエンジン ----
  takarabune: { sheet: "takarabune", places: [{ rep: 1, m: "takarabune.port", water: [0, 330, 896, 448], open: 20, dep: 60, free: [[270, 300, 730, 330]] }], start: [262, 262], face: 2, step: "hard", lamp: [0.30, 0.34, 0.5], music: M("pad", 38, 45, [0, _, 7, _, 1, _, _, 8, _, _, 5, _, _, _, _, _], 0.5),
    cam: { p: 0.34 }, env: { L: [2048, 1536], base: "b_port", top: 0x070c26, hor: 0x20386c, bot: 0x0a1428, sun: [0.38, 0.55], sunC: 0x86a8ff, sunK: 0.34, amb: 1.1, ambC: 0xdfe8ff, sky: [1, 0.12, 0.35, 0], fog: [32, 74], gloss: 0.16, wet: 1, wc: [0.05, 0.13, 0.34], bloom: 1, thr: 0.56, grade: [0.58, 0.61, 0.7] },
    enter() {
      for (const [x, y, c, h] of [[178, 204, [1, 0.36, 0.12], 5], [680, 170, [1, 0.65, 0.25], 4], [132, 236, [1, 0.3, 0.08], 2.4]]) G.lights.push({ x: W(x, 0)[0], y: W(0, y)[1], z: 1.4, r: 9, c, flick: 1, halo: h });
      for (const [s, x, y, v] of [["@bogi", 250, 250, 72], ["@m_mid1", 600, 240, 58], ["@m_small1", 632, 244, 66], ["@m_mid2", 420, 270, 56]]) ent({ s, id: s, x: W(x, 0)[0], y: W(0, y)[1], come: 1, upd: wander(50), fn: (e) => { e.vh = 3; Snd.play("voice", v); } });
      hot(178, 212, play(async () => { Snd.play("steam"); await view("v_cast"); Snd.play("clang"); setF("cast"); await say("ki", "……", 1); }), { mark: 2.4 });
      hot(846, 190, () => { Snd.play("whir"); G.go("takara_core", "south", { k: "black", d: 0.8, snd: "page" }); }, { mark: 1.8, reach: 60 });
      hot(420, 318, play(async () => { if (!fl_("pellet")) { await say("ki", "……", 1.2); await camTo({ x: W(846, 0)[0], y: W(0, 190)[1] }, 1.4); await wait(0.7); return; } P.hide = 1; Snd.play("splash"); await camTo({ x: W(520, 0)[0], y: W(0, 440)[1], h: 3, d: tall() ? 34 : 24, p: 0.2 }, 1.8); const b = find("port_c3"); if (b) mv(b, b.x + 260, b.y + 20, 3).catch(() => {}); Snd.play("steam"); await wait(1.8); await go("takara_deck", "stern", { k: "black", d: 1 }); }), { mark: 1.6, reach: 80 }); const b = find("port_c3"); if (b) { b.k = 0; b.bob = 0.06; }
    } },
  takara_core: { room: 1, sheet: "takarabune", places: [{ m: "takarabune.core", water: [90, 40, 425, 340] }], start: "south", face: 1, step: "hard", fall: "dust", music: M("pad", 30, 40, [0, _, _, _, 6, _, _, _], 0.7), rev: 0.7, cam: { p: 0.62, d: 1.06 },
    env: { base: "b_void", top: 0x020a18, hor: 0x04122a, bot: 0x020814, sun: [0, 1.1], sunC: 0x60c8ff, sunK: 0.24, amb: 0.92, fog: [28, 40], gloss: 0.4, wet: 1, wc: [0.05, 0.5, 0.8], bloom: 1, thr: 0.58, grade: [0.52, 0.62, 0.7] }, lights: [{ x: 256, y: 240, z: 1.2, r: 17, c: [0.1, 0.6, 1], halo: 13 }],
    enter() { hot(256, 352, play(async () => {
      if (fl_("pellet") && got("ic_kaizu")) { await say("ki", "……", 1); return; } P.dir = 1; await camTo({ x: W(256, 0)[0], y: W(0, 250)[1], h: 0.6, d: tall() ? 24 : 16, p: 0.66 }, 1.4); P.vh = 9; P.air = true; Snd.play("jump"); const [, y1] = W(0, 226), y0 = P.y, t0 = G.t; while (G.t - t0 < 1.1) { P.y = lerp(y0, y1, (G.t - t0) / 1.1); await wait(0.01); } P.hide = 1; Snd.play("splash"); burst(P.x, P.y, 0.1, { n: 50, v: 6, c: [0.5, 0.9, 1], glow: 1, s: 0.5, u: [64, 0, 64, 64], g: 9 }); flash([0.4, 0.85, 1], 0.6); G.lights.push({ x: P.x, y: P.y, z: 0.5, r: 30, c: [0.3, 1.2, 2], halo: 22, end: G.t + 3 }); await wait(2.4); P.hide = false; P.vh = 10; P.air = true; const y2 = W(0, 372)[1], t1 = G.t, ya = P.y; Snd.play("splash"); while (G.t - t1 < 1.2) { P.y = lerp(ya, y2, (G.t - t1) / 1.2); await wait(0.01); }
      setF("pellet"); G.hold = { s: "@pellet", t: G.t }; Snd.play("chime"); await wait(2); G.hold = null; await go("takarabune", "boat", { k: "black", d: 0.9 }); }), { mark: 1.4, reach: 54 }); hot(256, 420, () => G.go("takarabune", "east", { k: "black", d: 0.5, snd: "page" }), { mark: 0.5, reach: 24 }); } },

  // ---- 7 呪いの野犬 ----
  noroi: { sheet: "noroi", places: [{ m: "noroi.drivein", open: 18, dep: 80 }], start: [300, 330], face: 2, step: "hard", music: M("pluck", 132, 40, [0, 0, 12, 0, 3, 0, 5, 7, 0, 0, 10, 0, 7, 5, 3, 0], 0.05),
    cam: { p: 0.28 }, env: { L: [2560, 1536], base: "b_sand", top: 0x4a9ad6, hor: 0xffe8c4, bot: 0xd8a878, sun: [-0.5, 0.85], sunC: 0xffefcc, sunK: 0.46, amb: 0.68, sky: [0, 0.12, 0.7, 0], fog: [40, 92], bloom: 0.16, thr: 0.95, shK: 0.95, sat: 1.14, grade: [0.65, 0.62, 0.58] },
    draw(Q) { const [t, u] = spr("@rcs_sky") || []; if (t) for (let i = -1; i < 2; i++) Q({ t, u: [0, 92, 480, 62], X: X3(cam.x) * 0.92 + i * 88, Y: -1.2, Z: Z3(cam.y) - 78, w: 88, h: 13, k: 2, em: 0.95, nofog: 1 }); },
    scatter: [{ s: ["@pylon"], n: 12, sp: 200 }],
    enter() {
      if (fl_('won') && !got('ic_fuda')) play(async () => { await wait(1.2); find('ponpon').vh = 3; await say('ponpon', 'ポン　ポン', 1.4); await view('v_plaque'); await give('ic_fuda'); })();
      const V = { toribogi: "シュッ", akabeko: "ドルルン", kokeshi: "キュッ", tansu: "ドッドッドッ" }; for (const k in V) on(k, { fn: play(async (e) => { e.vh = 3; Snd.play("rev"); burst(e.x - 20, e.y, 0.5, { n: 10, v: 1.4, c: [0.4, 0.38, 0.36], s: 0.6, u: [128, 0, 64, 64], g: -1.4, life: 1.2 }); await say(k, V[k], 1.2); }), reach: 54, upd: (q) => { q.h = Math.abs(Math.sin(G.t * 26 + q.x)) * 0.02; } });
      on("miton", { reach: 54, fn: play(async (e) => { if (!fl_("flame")) { await say("miton", "……", 1); await shot(e, { d: tall() ? 14 : 10 }); await view("v_custom"); setF("flame"); Snd.play("chime"); } await say("miton", "ブイ", 1.1); }) });
      on("ponpon", { reach: 62, upd: (q) => { q.h = Math.abs(Math.sin(G.t * 26)) * 0.03; if (Math.random() < 0.04) burst(q.x + (Math.random() < 0.5 ? -34 : 34), q.y - 4, 1.6, { n: 2, v: 0.7, c: [0.3, 0.3, 0.3], s: 0.5, u: [128, 0, 64, 64], g: -1.6, life: 1 }); }, fn: play(async (e) => { await shot(e); Snd.play("rev"); await say("ponpon", "ポン　ポン　ポン", 1.6); if (!fl_("flame")) return; for (let i = 0; i < 2; i++) { Snd.play("horn"); await wait(0.45); } await say("ki", "！", 0.7); await go("noroi_race", null, { k: "black", d: 0.8 }); }) });
      const f = ent({ s: "@fueler", id: "fueler", x: W(120, 0)[0], y: W(0, 330)[1], upd: (e) => { const k = (G.t * 34) % 420; e.x = W(110 + (k < 210 ? k : 420 - k), 0)[0]; e.flip = k > 210; e.hop = Math.abs(Math.sin(G.t * 8)) * 0.18; }, fn: () => say("fueler", "もってきた　ぽんぽんカー　もってきた", 2.6) }); ent({ s: "@drum", x: W(276, 0)[0], y: W(0, 352)[1], light: [1.2, 0.5, 0.12, 8, 2], halo: [1, 0.45, 0.12, 4, 2.4], r: 14 });
    } },

  // ---- 8 ぱーでれとだいにち ----
  padre: { sheet: "padre", places: [{ rep: 1, m: "padre.akichi", open: 20, skip: ["pb_1", "pb_2", "pb_3", "pb_4", "pb_5", "pb_6", "pb_7", "pb_8", "pb_9", "pb_10", "t_zori", "fg_akichi_pole", "fg_akichi_pipes"] }], start: [230, 268], face: 2, step: "soft", music: M("wood", 60, 47, [0, _, _, _, 0, _, _, _, 0, _, 0, _, 0, 0, _, _], 0.45),
    cam: { p: 0.3 }, env: { L: [2048, 1536], base: "b_akichi", top: 0x8a7482, hor: 0xc79c8e, bot: 0x7e6a68, sun: [-0.9, 0.5], sunC: 0xffb488, sunK: 0.32, amb: 0.86, ambC: 0xffefe8, sky: [0, 0, 0.8, 0], fog: [20, 46], gloss: 0.1, bloom: 0.5, thr: 0.78, rays: 0.18, sat: 0.94, grade: [0.65, 0.6, 0.6] },
    scatter: [{ s: ["s_akichi"], n: 0, sp: 190, r: 8, glow: [0.8, 0.5, 0.25, 7, 3.6] }, { s: ["@fg_akichi_pipes"], n: 12, sp: 200, r: 50 }],
    enter() {
      G.lights.push({ x: W(230, 0)[0], y: W(0, 200)[1], z: 3.8, r: 11, c: [1, 0.66, 0.34], halo: 3 }); const pa = on("padre", { reach: 62 }), B = ["b_denden", "b_kobosi", "b_hato", "b_daruma", "b_tora", "b_inu"], seats = B.map((b, i) => W(300 + (i % 3) * 34, 262 + (i / 3 | 0) * 26));
      for (const b of B) on(b, { come: 1, upd: wander(26, 20), fn: (e) => { e.vh = 3; Snd.play("voice", 66); } });
      const showT = play(async () => {
        for (let i = 0; i < 3; i++) { Snd.play("clack"); if (i === 1) say("padre", "カチ　カチ", 1.6); await wait(0.6); } B.forEach((b, i) => { const e = find(b); if (e) { e.upd = null; mv(e, seats[i][0], seats[i][1], 1.6, 6).catch(() => {}); } }); const [kx, ky] = W(385, 292), x0 = P.x, y0 = P.y, t0 = G.t; while (G.t - t0 < 1.6) { const k = (G.t - t0) / 1.6; P.x = lerp(x0, kx, k); P.y = lerp(y0, ky, k); P.mov = true; P.step += 0.12; await wait(0.01); } P.mov = false; P.dir = 1;
        await camTo({ x: W(420, 0)[0], y: W(0, 236)[1], h: 1.6, d: tall() ? 21 : 14, p: 0.22 }, 1.8); Snd.play("clack"); for (const k of ["kami1", "kami2", "kami3", "kami4"]) { await view(k); Snd.play("clack"); }
        // 引き出しがあき、ひとり入っていく
        const r = spr("@padre_fig_open") || spr("@padre_open"); if (r && pa) { pa.t = r[0]; pa.u = r[1]; } Snd.play("whir"); G.lights.push({ x: pa.x - 40, y: pa.y + 6, z: 1.4, r: 10, c: [1.4, 1.1, 0.6], halo: 6, id: "dr", end: G.t + 13 }); await wait(0.8); const v = find("b_daruma"); if (v) { await mv(v, pa.x - 34, pa.y + 4, 3, 7); v.vh = 4; await wait(0.5); burst(v.x, v.y, 1, { n: 26, v: 2.4, c: [1, 0.92, 0.7], glow: 1, s: 0.5, u: [64, 0, 64, 64], g: -1.4, life: 2 }); v.hide = 1; Snd.play("ring"); } await wait(1.4); await say("ki", "……", 1.2);
        pull = { x: pa.x - 30, y: pa.y + 10, v: 66 }; G.pullT = G.t; G.pa = pa; camBack().catch(() => {});
      }); if (pa) { pa.fn = showT; } hot(385, 270, () => showT(), { mark: 0.8, reach: 40, when: () => !pull && !G.gone });
      hot(110, 250, () => { Snd.play("pyu"); G.go("bomber"); }, { mark: 3, reach: 60 });
    },
    upd() { // 引き寄せから、自分の足で歩いて離れる
      if (!pull) return; if (Math.random() < 0.5) { const a = Math.random() * 6.28, r = 90 + Math.random() * 90; burst(pull.x + Math.cos(a) * r, pull.y + Math.sin(a) * r * 0.6, 0.5 + Math.random(), { n: 1, v: 0.1, c: [1, 0.9, 0.6], glow: 1, s: 0.35, u: [64, 0, 64, 64], g: 0, life: 0.8 }); } const d = Math.hypot(P.x - pull.x, P.y - pull.y);
      if (d < 22) { pull = null; Snd.play("light"); flash([1, 0.97, 0.88], 1); G.go("padre_shiro", null, { d: 1.2, c: [1, 0.98, 0.92] }); } else if (d > 215 && G.t - G.pullT > 1) { pull = null; play(async () => { const pa = G.pa; await say("ki", "……", 1); const o = spr("@padre_fig"); if (o) { pa.t = o[0]; pa.u = o[1]; } await camTo({ x: pa.x + 40, y: pa.y, h: 1.6, d: tall() ? 24 : 17, p: 0.18 }, 1.4); Snd.play("clack"); mv(pa, pa.x + 420, pa.y + 10, 7).catch(() => {}); pa.flip = 0; const t0 = G.t; while (G.t - t0 < 5) { pa.al = clamp(1 - (G.t - t0 - 2) / 3, 0, 1); await wait(0.03); } pa.hide = 1; G.gone = 1; await view("v_padre"); await camBack(); if (!got("ic_ame")) { const [x, y] = W(500, 226); burst(x, y, 0.4, { n: 14, v: 2, glow: 1, s: 0.4, u: [64, 0, 64, 64], c: [1, 0.8, 0.4] }); const q = ent({ s: "@i_ame", id: "ame", x, y, bob: 0.08, h: 0.1, halo: [1, 0.7, 0.3, 3, 0.6], fn: play(async (e) => { e.hide = 1; await give("ic_ame"); }) }); } })(); } } },
  padre_shiro: { sheet: "void", start: [0, 0], step: "soft", music: M("pad", 30, 57, [0, _, _, 7, _, _, 12, _], 0.6), rev: 0.9,
    env: { L: [512, 512], base: "b_void", top: 0xffffff, hor: 0xfffdf6, bot: 0xfff8ea, sun: [0, 1.2], sunC: 0xffffff, sunK: 0.4, amb: 0.8, fog: [8, 20], gloss: 0.5, bloom: 0.3, thr: 0.9 },
    enter() { play(async () => { await wait(2.4); await view(["v_window", "v_stage", "v_flight", "v_final", "v_inside", "v_glow", "v_finish"], { ms: 1500 }); await say("ki", "ちゃん？", 2); await wait(1); await say("ki", "……", 1.6); await go("yume", null, { d: 2, c: [1, 1, 1] }); })(); } },

  // ---- 9 きこりと金星 ----
  kinsei: { sheet: "kinsei", places: [{ m: "kinsei.sancho", open: 16, fe: 26 }], start: [215, 205], face: 2, step: "hard", fall: "rain", music: M("organ", 112, 43, [0, _, 1, _, 0, _, 6, _, 0, _, 1, _, 7, 6, 1, _], 0.4),
    cam: { p: 0.33 }, env: { L: [2048, 1536], base: "b_rock", top: 0x4a3c66, hor: 0x9a7a72, bot: 0x3a3048, sun: [0.9, 0.5], sunC: 0xffb858, sunK: 0.44, amb: 0.88, ambC: 0xf4ecff, sky: [0, 0, 1, 0], fog: [30, 68], gloss: 0.2, bloom: 0.6, thr: 0.76, rays: 0.14, grade: [0.66, 0.61, 0.6] },
    draw(Q, S, L) { const x = G.o[0] + 700, k = clamp((P.x - x + 400) / 500, 0, 1); G.env.hor = mix3(hex(0x8a7280), hex(0xffc850), k); G.env.top = mix3(hex(0x4a3c66), hex(0xc88a20), k); fl && (G.sc.fall = k > 0.55 ? "ash" : "rain"); },
    lights: [{ x: 560, y: 240, z: 1.4, r: 18, c: [1, 0.55, 0.12] }],
    enter() {
      if (Math.random() < 0.6) { const t = setInterval(() => { if (G.id !== "kinsei") return clearInterval(t); if (Math.random() < 0.3 && !viewR) { flash([0.85, 0.85, 1], 0.45); setTimeout(() => Snd.play("far"), 500); } }, 3000); }
      hot(171, 124, () => { Snd.play("knock"); G.go("kinsei_naka", "door", { k: "black", d: 0.6, snd: "page" }); }, { mark: 2 }); hot(320, 186, play(() => view("v_thermo")), { mark: 3, reach: 50 });
      on("venera", { reach: 100, r: 24, halo: [1, 0.5, 0.15, 6, 1.6], fn: play(async (e) => {
        if (fl_("pizza") !== true && !st.flags.pizza) { await say("ki", "……", 1); P.vx = -400; Snd.play("steam"); burst(P.x, P.y, 0.6, { n: 16, v: 2, c: [1, 1, 1], s: 0.6, u: [128, 0, 64, 64], g: -2 }); return; } await pizzaShow(e); }) }); on("anemo", { upd: (e) => { e.ro = Math.sin(G.t * 1.6) * 0.02; } });
    } },
  kinsei_naka: { room: 1, sheet: "kinsei", places: [{ m: "kinsei.naka" }], start: "door", face: 1, step: "hard", fall: "dust", music: M("pluck", 120, 60, [0, _, 4, 7, 12, _, 7, 4, 5, _, 9, 12, 7, _, 2, _], 0.08),
    env: { base: "b_void", top: 0x100a12, hor: 0x140c16, bot: 0x0a060c, sun: [1.2, 0.7], sunC: 0xffd070, sunK: 0.34, amb: 0.8, fog: [28, 38], gloss: 0.22, bloom: 0.7, thr: 0.74, rays: 0.14, grade: [0.66, 0.62, 0.56] }, lights: [{ x: 400, y: 150, z: 2, r: 11, c: [1, 0.75, 0.3] }, { x: 323, y: 112, z: 1, r: 7, c: [0.4, 0.6, 0.8] }],
    enter() { on("kikori", { h: 1.35, y: find("kikori").y + 26 }); const cook = play(async () => { if (st.flags.pizza) { await say("goron", "カット", 1); return; } await camTo({ x: W(224, 0)[0], y: W(0, 140)[1], h: 1.4, d: tall() ? 16 : 11, p: 0.24 }, 1.4); Snd.play("clack"); await say("goron", "アクション", 1.2); await view("v_title"); const k = find("kikori"); for (let i = 0; i < 5; i++) { k.vh = 4 + i; k.sq = 1; Snd.play("pop"); burst(k.x, k.y, 2.2, { n: 12, v: 3, c: [[1, 0.95, 0.8], [0.85, 0.2, 0.15], [1, 0.8, 0.3]][i % 3] }); await wait(0.42); } Snd.play("chime"); const z = ent({ s: "@k_pizza_top", x: k.x, y: k.y + 1, h: 3.2, sc: 0.36, em: 0.3, halo: [1, 0.7, 0.3, 4, 0.8] }); await say("kikori", "ピザ", 1.4); k.vh = 6; await wait(0.7); z.hide = 1; Snd.play("pi"); mv(k, k.x - 20, W(0, 290)[1], 1.1, 5).catch(() => {}); say("kikikori", "！", 0.8); say("goron", "！", 0.8); await wait(1.2); k.hide = 1; setF("pizza"); await say("ki", "……", 0.9); }); on("table", { fn: cook, reach: 70, mark: 2.4 }); on("goron", { fn: cook, left: 1 }); on("tv", { reach: 60, halo: [0.4, 0.8, 1, 2, 0.8], fn: play(async () => { Snd.play("shutter"); await view("v_title"); await go("suzuki"); }) }); hot(208, 280, () => G.go("kinsei", "door", { k: "black", d: 0.5, snd: "page" }), { mark: 0.6, reach: 26 }); } },

  // ---- 10 ぼぎボマー ----
  bomber: { sheet: "bomber", places: [{ rep: 1, m: "bomber.kichi", open: 20 }], start: [300, 520], face: 2, step: "hard", music: M("pluck", 104, 55, [0, _, 0, 4, 7, _, 4, _, 5, _, 5, 9, 7, _, _, _], 0.15),
    cam: { p: 0.28 }, env: { L: [2560, 1536], base: "b_rwy", top: 0x78aede, hor: 0xeaf4ec, bot: 0xa8bc98, sun: [-0.75, 0.62], sunC: 0xfff0d0, sunK: 0.44, amb: 0.7, sky: [0, 0.12, 0.8, 0], fog: [40, 92], bloom: 0.12, thr: 0.97, shK: 0.95, grade: [0.625, 0.63, 0.61] },
    enter() {
      const b = on("bomber", { k: 1, x: W(551, 0)[0], y: W(0, 452)[1], h: 0.5, sc: 1.15 }), step = () => st.flags.bom || 0; const sh = ent({ s: "@bomber_shadow", x: b.x, y: b.y, k: 1, h: 0.3, al: 0.45, sc: 1.15, hide: 1 }); G.bomber = b; for (const c of ["crew1", "crew2", "crew3"]) on(c, { come: 1, fn: () => { find(c).vh = 3; say(c, step() < 3 ? "カン　カン" : "……", 1.1); } });
      G.ents.filter((e) => /^porter/.test(e.id || "")).forEach((e, i) => { const x0 = e.x, y0 = e.y; e.upd = () => { const k = (G.t * 0.35 + i * 0.05) % 1; e.hop = Math.abs(Math.sin(G.t * 7 + i)) * 0.14; e.x = x0 - k * 26; e.y = y0 + k * 6; }; });
      if (got("ic_ribbon")) { b.u = (spr("@bomber_dmg") || [0, b.u])[1]; }
      const mk = (x, y, n, fn) => hot(x, y, fn, { mark: 1.4, reach: 52, when: () => step() === n && !got("ic_ribbon") });
      mk(531, 540, 0, play(async () => { Snd.play("pop"); setF("bom", 1); burst(P.x, P.y, 1, { n: 10, v: 2, c: [0.9, 0.2, 0.2] }); await say("crew1", "カン", 0.9); const i = spr("@i_ribbon"); G.hold = { s: "@i_ribbon", t: G.t }; await wait(1.4); G.hold = null; }));
      mk(600, 540, 1, play(async () => { Snd.play("knock"); setF("bom", 2); shake(0.15); await say("crew2", "カン　カン", 1); Snd.play("engine"); await wait(0.6); }));
      const fly = play(async () => {
        const c = [1, 2, 3].map((i) => find("crew" + i)); Snd.play("whistle"); setF("bom", 3); const sp = spr("@bomber_spin"); b.u = sp[1]; b.t = sp[0]; Snd.play("engine"); await camTo({ x: b.x + 60, y: b.y, h: 1, d: tall() ? 38 : 30, p: 0.46 }, 1.4);
        const x0 = b.x, t0 = G.t; sh.hide = false; let last_ = 0; c.forEach((q, i) => { const r = spr(["@salute_hawk", "@salute_wagtail", "@salute_rooster"][i]); if (q && r) { q.t = r[0]; q.u = r[1]; } });
        while (G.t - t0 < 7.5) { const k = G.t - t0, v = k * k * 26; b.x = x0 + v; const h = Math.max(0, k - 3.4) ** 2 * 1.05; b.h = 0.5 + h; b.ro = 0; sh.x = b.x + h * 14; sh.y = b.y + h * 20; sh.al = clamp(0.45 - h * 0.018, 0.08, 1); if (cam.cine) { cam.cine.x = Math.min(b.x + 30, x0 + 1500); cam.cine.h = 1 + h * 0.7; cam.cine.p = clamp(0.46 - h * 0.012, 0.12, 1); } shake(k < 4 ? 0.12 : 0.03); if (k - last_ > 0.12) { last_ = k; burst(b.x - 170, b.y + (Math.random() - 0.5) * 160, 0.4 + h, { n: 3, v: 2, c: [0.86, 0.84, 0.78], s: 1, u: [128, 0, 64, 64], g: -0.6, life: 1.3 }); } if (Math.abs(k - 2.6) < 0.03) Snd.play("engine"); await wait(0.01); } b.hide = sh.hide = 1;
        await view(["v_fly1", "v_fly2", "v_fly3", "v_fly4", "v_fly5"], { ms: 700 }); await wait(0.4); await camTo({ x: P.x, y: P.y - 60, h: 3, d: tall() ? 24 : 18, p: 0.1 }, 1.4); await say("ki", "……", 1.8); flash([1, 0.98, 0.9], 1); await wait(0.5); Snd.play("salvo"); shake(0.6);
        await view(Array.from({ length: 16 }, (_, i) => "v_rain" + String(i + 1).padStart(2, "0")), { ms: 420, each: (i) => { if (i % 3 === 0) Snd.play(i % 2 ? "far" : "boom"); } }); await wait(1.2); await say("crew1", "ブン……", 1.6); // 帰ってくる
        const dm = spr("@bomber_dmg_spin"); b.t = dm[0]; b.u = dm[1]; b.hide = false; sh.hide = false; const t1 = G.t, xa = x0 - 900; while (G.t - t1 < 6) { const k = (G.t - t1) / 6, e = 1 - (1 - k) ** 2, h = Math.max(0, 1 - k * 1.5) * 13; b.x = lerp(xa, x0, e); b.h = 0.5 + h; b.ro = Math.sin(k * 14) * 0.06 * (1 - k); sh.x = b.x + h * 14; sh.y = b.y + h * 20; sh.al = clamp(0.45 - h * 0.018, 0.08, 1); if (cam.cine) { cam.cine.x = b.x; cam.cine.y = b.y; cam.cine.p = 0.42; cam.cine.d = tall() ? 38 : 30; } if (Math.random() < 0.5) burst(b.x - 60, b.y + (Math.random() - 0.5) * 120, b.h, { n: 2, v: 0.8, c: [0.16, 0.15, 0.16], s: 1.4, u: [128, 0, 64, 64], g: -1.8, life: 1.8 }); await wait(0.01); }
        Snd.play("clang"); shake(0.4); sh.hide = 1; const d2 = spr("@bomber_dmg"); b.u = d2[1]; await wait(0.8); c.forEach((q) => { if (q) q.vh = 4; }); await say("crew1", "カン　カン", 1.4); Snd.play("shutter"); flash([1, 1, 1], 0.8); await wait(0.6); setF("bom", 0); await give("ic_ribbon");
      }); mk(774, 566, 2, fly); on("flag", { ro: 0, upd: (e) => { e.ro = Math.sin(G.t * 3) * 0.06; } });
    } },

  // ---- 11 形而アップダウンクイズ ----
  keiji: { sheet: "keiji", places: [{ m: "keiji.studio", open: 0 }], room: 1, start: "start", face: 2, step: "soft", fall: "dust", rev: 0.5, need: ["v/kj_show"], music: M("box", 120, 58, [0, 6, _, 3, _, 9, 6, _, 1, 7, _, 4, _, 10, 7, _], 0.3), cam: { p: 0.46 },
    env: { base: "b_void", top: 0x05030c, hor: 0x14081c, bot: 0x05030c, sun: [0, 1.0], sunC: 0xffc0b0, sunK: 0.34, amb: 0.74, fog: [34, 48], gloss: 0.24, bloom: 0.8, thr: 0.76, rays: 0.12, grade: [0.67, 0.59, 0.62] }, lights: [{ x: 384, y: 230, z: 5, r: 15, c: [0.8, 0.55, 0.45] }],
    enter() { for (const g of ["g_m", "g_k", "g_p", "g_t"]) on(g, { h: 0.3 }); for (let r = 0; r < 4; r++) for (let q = 0; q < 24; q++) { const x = 20 + q * 32 + (r % 2) * 8; if (Math.abs(x - 384) < 70) continue; } hot(384, 292, play(() => quiz()), { mark: 1, reach: 50 }); on("kikikori", { fn: play(() => quiz()), reach: 50 }); on("goron", { fn: () => say("goron", "でばん", 1) }); hot(125, 226, () => { Snd.play("knock"); G.go(FROM[(Math.random() * 12) | 0]); }, { mark: 3, reach: 34 }); } },

  // ---- 12 本栖湖の長門 ----
  nagato: { sheet: "nagato", places: [{ rep: 1, skip: ["swan"], m: "nagato.kohan", water: [0, 480, 1600, 576], open: 0, free: [[1380, 470, 1560, 576]] }], bound: [-800, 100, 800, 288], start: [560, 420], face: 2, step: "hard", music: M("pad", 50, 50, [0, 7, _, 12, _, 11, _, 7, 5, _, 9, _, 4, _, _, _], 0.3),
    cam: { p: 0.33 }, env: { L: [0, 0], sea: 1, base: "b_town", top: 0x6a86c8, hor: 0xffd8b8, bot: 0x7a88a8, sun: [-0.9, 0.42], sunC: 0xffc890, sunK: 0.44, amb: 0.74, sky: [0, 0.1, 0.8, 0], fog: [40, 92], wet: 1, wc: [0.27, 0.42, 0.62], bloom: 0.3, thr: 0.88, rays: 0.1, grade: [0.65, 0.62, 0.6] },
    enter() {
      const sw = ent({ s: "@ng_swan", id: "swan", x: W(1418, 0)[0], y: W(0, 548)[1], sc: 1.25, bob: 0.06, reach: 96, fn: play(async (e) => { Snd.play("splash"); P.hide = 1; await camTo({ x: e.x, y: e.y, h: 1, d: tall() ? 20 : 15, p: 0.24 }, 1); await go("nagato_swan", null, { k: "black", d: 0.8 }); }) }); find("swan").mark = 2.8;
      hot(1185, 366, play(async () => { Snd.play("knock"); await go("nagato_hanabi", null, { k: "black", d: 0.9 }); }), { mark: 2.6 }); hot(656, 366, play(async () => { Snd.play("bell"); await say({ x: W(656, 0)[0], y: W(0, 350)[1], mark: 3 }, "いらっしゃい", 1.4); }), { mark: 2.6 }); hot(855, 366, play(async () => { Snd.play("pinpon"); await go("keiji"); }), { mark: 2.6 });
      hot(1536, 398, () => G.go("nagato_trip", null, { k: "black", d: 0.7, snd: "page" }), { mark: 1.6, reach: 40 });
      for (const x of [700, 860, 1185]) G.lights.push({ x: W(x, 0)[0], y: W(0, 372)[1], z: 1.8, r: 8, c: [0.8, 0.5, 0.25] });
    } },
  nagato_kansen: { room: 1, sheet: "nagato", places: [{ m: "nagato.kansen", water: [0, 0, 1024, 90], fe: 0 }], start: "ladder", face: 0, step: "wood", music: M("organ", 66, 48, [0, _, 7, _, 5, _, 4, _, 0, _, 9, _, 7, _, _, _], 0.3),
    env: { base: "b_void", top: 0x6a86c8, hor: 0x9ab8dc, bot: 0x3a5a8a, sun: [-0.9, 0.5], sunC: 0xffd8a8, sunK: 0.44, amb: 0.72, sky: [0, 0, 0.8, 0], fog: [44, 90], wet: 1, wc: [0.25, 0.42, 0.65], bloom: 0.2, thr: 0.93, grade: [0.64, 0.62, 0.61], sea: 1 },
    enter() { const b = spr("@ng_kojo2_bridge"); if (b) ent({ s: "@ng_kojo2_bridge", x: W(190, 0)[0], y: W(0, 300)[1], sc: 1.15, card: 1 });
      const hatOn = () => st.flags.hat; P.hat = !!hatOn(); const cw = on("crew", { reach: 60, fn: play(async (e) => { if (!hatOn() && !st.flags.fired) { await say("crew", "ビシッ", 1); setF("hat"); P.hat = true; Snd.play("chime"); burst(P.x, P.y, 1.4, { n: 20, v: 2, glow: 1, s: 0.4, u: [64, 0, 64, 64] }); await say("ki", "！", 0.8); } else if (st.flags.fired && !got("ic_ehagaki")) { P.hat = false; setF("hat", 0); setF("fired", 0); await say("crew", "ビシッ", 1.2); e.vh = 3; await give("ic_ehagaki"); } else await say("crew", "……", 1); }) }); on("crewN", { fn: () => say("crewN", "ビシッ", 1) });
      hot(496, 316, play(async () => { if (!hatOn()) { Snd.play("clang"); await say("ki", "……", 1); return; } Snd.play("clang"); await go("nagato_hotou", "start", { k: "black", d: 0.6, snd: "page" }); }), { mark: 2, reach: 56 }); hot(556, 104, () => G.go("nagato", "pier", { k: "black", d: 0.6, snd: "page" }), { mark: 1.4, reach: 32 }); } },
  nagato_hotou: { room: 1, sheet: "nagato", places: [{ m: "nagato.hotou" }], start: "start", step: "hard", music: M("wood", 90, 40, [0, _, 0, _, 0, _, 0, 0], 0.5), cam: { d: 0.95 },
    env: { base: "b_void", top: 0x14141a, hor: 0x18181e, bot: 0x0c0c10, sun: [0.3, 1.0], sunC: 0xfff0d0, sunK: 0.3, amb: 0.74, fog: [28, 38], gloss: 0.12, bloom: 0.3, thr: 0.9, grade: [0.63, 0.62, 0.6] }, lights: [{ x: 120, y: 20, z: 3, r: 10, c: [0.7, 0.5, 0.25] }, { x: 390, y: 20, z: 3, r: 10, c: [0.7, 0.5, 0.25] }],
    enter() { P.hat = true; on('crewD', { x: W(302, 0)[0], y: W(0, 132)[1] }); const n = { L: 0, R: 0 }; const gun = (k, x) => hot(x, 246, play(async () => { if (n[k]) return Snd.play("clang"); await camTo({ x: W(x, 0)[0], y: W(0, 240)[1], h: 1, d: tall() ? 14 : 10, p: 0.4 }, 0.9); const s = ent({ s: "@ng_shell", x: W(x, 0)[0], y: W(0, 330)[1], h: 0.8, ro: 1.57, sc: 1.4 }); Snd.play("whir"); await mv(s, s.x, W(0, 210)[1], 1.5); s.hide = 1; Snd.play("clang"); shake(0.3); burst(s.x, s.y, 1, { n: 16, v: 3, c: [1, 0.8, 0.4], glow: 1, s: 0.3, u: [64, 0, 64, 64] }); n[k] = 1; await wait(0.5); }), { mark: 1.6, reach: 62 }); gun("L", 175); gun("R", 340);
      hot(256, 190, play(async () => { if (!n.L || !n.R) { Snd.play("clang"); await say("ki", "……", 0.9); return; } Snd.play("bell"); await say("crewD", "ビシッ", 1); shake(0.2); Snd.play("whir"); await wait(1.4); await go("nagato_seiha", null, { k: "black", d: 0.9 }); }), { mark: 1.8, reach: 44 }); hot(224, 98, () => G.go("nagato_kansen", "door", { k: "black", d: 0.5, snd: "page" }), { mark: 1.6, reach: 26 }); } },
};
