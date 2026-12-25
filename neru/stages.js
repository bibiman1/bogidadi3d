// 見せ場: 遊覧飛行、船殻の上昇、青い光、ドラッグレース、斉射、花火、最後の道。カメラごと演じる。
"use strict";
const SEA = { L: [0, 0], base: "b_void", sea: 1, wet: 1, shR: 30, sky: [0, 0, 0.8, 0.01] };
const T0 = (t, k = 1) => ({ t: "#", u: [64, 0, 64, 64], glow: 1, al: k });
const cellOf = (n, x, y, w, h) => { const [t, p] = spr(n); return [t, [p[0] + x, p[1] + y, w, h]]; };
const kiSide = (Q, x, y, h, sc = 1, d = 2) => { const [t, u] = cellOf("@ki_walk", 8, d * 64 + 18, 48, 30); Q({ t, u, X: x, Y: h, Z: y, w: 2 * sc, h: 1.25 * YS * sc }); };

// ---- 遊覧飛行 ----
SC.kasumi_flight = { sheet: "kasumi", need: ["v/hills"], start: [0, 0], music: M("pad", 52, 60, [0, 7, 12, _, 11, 7, 4, _, 5, 9, 14, _, 12, 7, _, _], 0.35), rev: 0.6, fall: "petal",
  env: { ...SEA, top: 0x9c98dc, hor: 0xffd0be, bot: 0xb09ac8, sun: [0.35, 0.15], sunC: 0xffc09a, sunK: 0.6, amb: 0.82, ambC: 0xffeef0, sky: [0, 0.09, 1, 0.009], fog: [50, 130], wc: [0.44, 0.44, 0.68], bloom: 0.45, thr: 0.84, rays: 0.08, grade: [0.66, 0.6, 0.63] },
  enter() {
    const s = { x: 0, y: 0, h: 2.4, vh: 0, vy: 0, t: 0, end: 0 }, birds = Array.from({ length: 9 }, (_, i) => ({ dx: -130 - ((i + 1) >> 1) * 46, dy: (i % 2 ? 1 : -1) * ((i + 1) >> 1) * 40, p: i }));
    P.hide = true;
    G.stage = { s, birds, dof: 0.3, cam() { const k = s.t, a = k < 7 ? lerp(-0.25, 0.25, ease(k / 7)) : k < 15 ? lerp(0.25, 1.25, ease((k - 7) / 8)) : lerp(1.25, -0.5, ease((k - 15) / 9)); return { x: s.x + 30, y: s.y * 0.7, h: 2.6 + s.h * 0.5, d: (tall() ? 34 : 23) - 4 * Math.sin(k * 0.24), p: lerp(0.10, 0.2, 0.5 + 0.5 * Math.sin(k * 0.3)), yaw: a, fov: 0.66 }; },
      act() { s.vh = 3.4; Snd.play("jump"); },
      upd(dt) {
        s.t += dt; const [ix, iy] = stick(); s.x += (300 + ix * 90) * dt; s.vy = lerp(s.vy, iy * 150, dt * 2.4); s.y = clamp(s.y + s.vy * dt, -260, 260); s.vh -= (s.h - 2.2) * 2.4 * dt; s.vh *= 1 - dt * 0.8; s.h = Math.max(0.7, s.h + s.vh * dt); P.x = s.x; P.y = s.y;
        if (Math.random() < dt * 60) for (const o of [-1, 1]) burst(s.x - 120 + Math.random() * 60, s.y + o * 16, 0.1, { n: 2, v: 1.5, c: [1, 0.95, 0.95], g: 5, life: 0.8, up: 1.6, s: 0.22 }); if ((s.t * 1 | 0) % 7 === 0 && s.t % 1 < dt) Snd.play("engine");
        if (s.t > 23 && !s.end) { s.end = 1; play(async () => { await view(["v_flight", "v_summer"]); setF("flew"); await go("kasumi", "slip", { k: "black", d: 1 }); })(); }
      },
      draw(Q, S, L) {
        const [t, u] = spr("@fl_ekrano"), X = X3(s.x), Z = Z3(s.y), a = Math.cos(cam.yaw), ro = clamp(-s.vy * 0.0007 + s.vh * 0.02, -0.25, 0.25), w = 264 * U * 1.35;
        for (let i = 0; i < 5; i++) Q({ t, u, X: X - Math.sin(cam.yaw) * i * 0.12, Y: s.h, Z: Z - Math.cos(cam.yaw) * i * 0.12, w: w * Math.max(0.42, a), h: 96 * U * 1.35 * YS, ro, c: i ? [0, 0, 0, 0.4] : undefined, em: 0 }); kiSide(Q, X + 3.6 * a, Z + 0.1, s.h + 3.0 + ro * 6, 0.8);
        for (const b of birds) { const [bt, bu] = spr("@sagi_w" + (1 + (b.p % 5))), f = Math.sin(G.t * 7 + b.p); Q({ t: bt, u: bu, X: X3(s.x + b.dx + Math.sin(G.t * 0.6 + b.p) * 12), Y: 4.6 + f * 0.18 + b.p * 0.1, Z: Z3(s.y + b.dy), w: bu[2] * U, h: bu[3] * U * (0.8 + f * 0.2), ro: -0.5, flip: 0 }); }
        const ht = "v/hills", hu = [0, 0, 480, 44]; for (let i = -2; i < 3; i++) Q({ t: ht, u: hu, X: X3(cam.x) * 0.97 + i * 118, Y: -1.4, Z: Z3(cam.y) - 118, w: 118, h: 10, k: 2, em: 0.9, nofog: 1 });
        const [lt, lu] = spr("@i_hasu"); for (let i = 0; i < 46; i++) { const px = Math.floor((s.x - 900) / 90 + i) * 90, r = Math.abs(Math.sin(px * 12.9) * 43758) % 1, z = (r - 0.5) * 1500; if (Math.abs(z - s.y) < 50) continue; Q({ t: lt, u: lu, X: X3(px + r * 60), Y: -0.05, Z: Z3(z), w: 1.5, h: 1.5 }); }
        L.push({ x: s.x, y: s.y, z: 1, r: 10, c: [0.5, 0.35, 0.3] });
      } };
  } };

// ---- 船殻の上昇: 夕方の荒川から、衛星軌道まで ----
SC.suzuki_rise = { sheet: "suzuki", need: ["v/rise_sky"], start: [0, 0], music: M("box", 60, 60, [0, 4, 7, 11, 14, 11, 7, 4, 2, 5, 9, 12, 16, 12, 9, 5], 0.4), rev: 0.8,
  env: { L: [0, 0], base: "b_void", noGround: 1, top: 0x0a0c22, hor: 0xf0a878, bot: 0x0a0c22, sun: [0.4, 0.5], sunC: 0xffffff, sunK: 0.3, amb: 0.85, shK: 0, fog: [900, 999], curve: 0, bloom: 0.6, thr: 0.78, grade: [0.62, 0.61, 0.64] },
  enter() {
    const s = { t: 0, end: 0 }, D_ = 13, cl = Array.from({ length: 11 }, (_, i) => ({ x: (Math.random() - 0.5) * 40, y: 12 + i * 7 + Math.random() * 4, z: i % 3 ? -14 - Math.random() * 14 : 5 })); P.hide = true;
    G.stage = { s, dof: 0.25, cam: () => ({ x: 0, y: 0, h: 0.6 + Math.sin(G.t * 0.7) * 0.15, d: tall() ? 33 : 21, p: lerp(-0.02, 0.06, s.t / D_), yaw: Math.sin(G.t * 0.21) * 0.1, fov: 0.62 }),
      upd(dt) { s.t += dt; if (s.t > D_ && !s.end) { s.end = 1; play(async () => { await view("v_rise3"); await go("orbit", null, { k: "black", d: 1 }); })(); } },
      draw(Q, S, L) {
        const k = clamp(s.t / D_, 0, 1), e = k * k * (3 - 2 * k), y = lerp(1790, 0, e); Q({ t: "v/rise_sky", u: [0, y, 480, 600], X: 0, Y: -46, Z: -34, w: 74, h: 92, k: 2, em: 1, nofog: 1 });
        const by = Math.sin(G.t * 0.9) * 0.25 - 1.2, [t, u] = spr("@rise_tube"), w = tall() ? 13.5 : 17, h = (w * 93) / 448; Q({ t, u, X: 0, Y: by, Z: -0.4, w, h, al: 0.8, em: 0.7 }); kiSide(Q, Math.sin(G.t * 0.4) * 0.8, 0, by + h * 0.2, (w / 17) * 1.05, G.t % 6 < 3 ? 2 : 0); Q({ t, u, X: 0, Y: by, Z: 0.5, w, h, al: 0.36, em: 0.8, c: [0.85, 0.96, 1, 0.3] }); Q({ ...T0(0, 0.5), X: 0, Y: by - h, Z: 0.3, w: w * 1.3, h: h * 3, c: [0.25, 0.4, 0.55] });
        const [ct, cu] = spr("@rise_cloud"); for (const c of cl) { const yy = c.y - s.t * (c.z > 0 ? 9 : 5); if (yy > -24 && yy < 26 && k < 0.72) Q({ t: ct, u: cu, X: c.x, Y: yy, Z: c.z, w: c.z > 0 ? 26 : 18, h: c.z > 0 ? 7.6 : 5.2, al: c.z > 0 ? 0.7 : 0.95, em: 0.85, nofog: 1 }); }
        if (k > 0.7) { const q = ease((k - 0.7) / 0.3), [et, eu] = spr("@rise_earth"); Q({ t: et, u: eu, X: 0, Y: lerp(-34, -15.5, q), Z: -16, w: 66, h: 8, k: 2, em: 1, nofog: 1 }); } if (Math.random() < 0.3) burst((Math.random() - 0.5) * 400, 60, by, { n: 1, v: 0.3, c: [0.6, 0.85, 1], glow: 1, s: 0.3, u: [64, 0, 64, 64], g: 3, life: 1.6 });
      } };
  } };
SC.orbit = { sheet: "suzuki", start: [-150, 0], bound: [-215, -9, 330, 9], face: 2, step: "wood", rev: 0.9, music: M("pad", 32, 41, [0, _, _, 7, _, _, 14, _], 0.6), cam: { p: 0.1, d: 1.1 },
  env: { L: [0, 0], base: "b_void", noGround: 1, top: 0x03040e, hor: 0x080c1e, bot: 0x03040e, sun: [0.5, 0.5], sunC: 0xffffff, sunK: 0.4, amb: 0.8, shK: 0, sky: [1.5, 0.16, 0, 0], fog: [900, 999], curve: 0, bloom: 0.6, thr: 0.75, grade: [0.58, 0.61, 0.68], dof: 0.3 },
  enter() { hot(262, 0, play(async () => { await say("ki", "！", 0.7); P.dir = 2; P.vh = 7; P.air = true; Snd.play("jump"); const x0 = P.x, t0 = G.t; G.falling = 1; while (G.t - t0 < 2.4) { const k = G.t - t0; P.x = x0 + k * 60; P.vh = 0; P.h = 2 * k - k * k * 3; burst(P.x, P.y, P.h + 0.4, { n: 3, v: 0.8, c: [1, 0.7, 0.35], glow: 1, s: 0.9, u: [64, 0, 64, 64], g: -3, life: 0.7 }); await wait(0.01); } setF("shipped"); setF("order", 1); setF("burnt"); setF("night"); G.fell = 1; G.falling = 0; await go("meteor", null, { k: "black", d: 0.4 }); }), { mark: 2, reach: 60 }); },
  draw(Q) { const [t, u] = spr("@rise_tube"), w = 26, h = (w * 93) / 448; Q({ t, u, X: 0, Y: -1.35, Z: -0.9, w, h, al: 0.85, em: 0.6 }); Q({ t, u, X: 0, Y: -1.35, Z: 1, w, h, al: 0.28, em: 0.7, c: [0.8, 0.95, 1, 0.3] }); const [et, eu] = spr("@rise_earth"); Q({ t: et, u: eu, X: X3(cam.x) * 0.8, Y: -16, Z: -34, w: 120, h: 13, k: 2, em: 1, nofog: 1 }); const [jt, ju] = spr("@jup_jupiter"); Q({ t: jt, u: [ju[0], ju[1], 300, 242], X: X3(cam.x) * 0.92 - 26, Y: 9, Z: -80, w: 14, h: 12, k: 2, em: 0.8, nofog: 1 }); } };

// ---- 宝舟の甲板: 青い光漁 ----
SC.takara_deck = { sheet: "takarabune", places: [{ m: "takarabune.deck", water: [0, 0, 640, 320], fe: 40 }], room: 1, start: "stern", face: 2, step: "wood", music: M("pad", 40, 45, [0, _, 7, _, 12, _, _, 10, _, _, 7, _, 5, _, _, _], 0.5), rev: 0.6,
  env: { ...SEA, top: 0x050a22, hor: 0x182e60, bot: 0x060c20, sun: [0.38, 0.5], sunC: 0x86a8ff, sunK: 0.32, amb: 0.9, ambC: 0xdce6ff, sky: [1.2, 0.13, 0.3, 0], fog: [40, 96], wc: [0.05, 0.1, 0.26], bloom: 1, thr: 0.6, grade: [0.58, 0.61, 0.7] }, lights: [{ x: 152, y: 100, z: 1.2, r: 8, c: [1.1, 0.7, 0.3], flick: 1, halo: 2.4 }],
  enter() {
    const seaL = []; G.sc.upd = (dt) => { if (Math.random() < dt * 4) burst(G.o[0] + 100, G.o[1] + 110, 4, { n: 1, v: 0.3, c: [0.5, 0.5, 0.56], s: 0.9, u: [128, 0, 64, 64], g: -1.4, life: 2.4 }); };
    hot(540, 160, play(async () => {
      if (G.done_) return; G.done_ = 1; P.dir = 2; const B = W(540, 160); await camTo({ x: B[0] - 60, y: B[1], h: 1, d: tall() ? 27 : 20, p: 0.34 }, 1.8); G.hold = { s: "@pellet", t: G.t }; await wait(1.4); G.hold = null; P.vh = 6; P.air = true; Snd.play("jump");
      const th = (x, y) => { const e = ent({ s: "@pellet", x: P.x, y: P.y, h: 1.5, em: 1, halo: [0.3, 0.8, 1, 3, 0.4] }), t0 = G.t, x0 = P.x, y0 = P.y; e.upd = () => { const k = (G.t - t0) / 1.1; if (k >= 1) { e.hide = 1; e.upd = null; Snd.play("splash"); burst(x, y, 0.1, { n: 26, v: 4, c: [0.5, 0.9, 1], glow: 1, s: 0.5, u: [64, 0, 64, 64], g: 8, life: 1 }); seaL.push(1); G.lights.push({ x, y, z: 0.4, r: 1, c: [0.12, 0.6, 1.1], grow: 1, halo: 0 }); return; } e.x = lerp(x0, x, k); e.y = lerp(y0, y, k); e.h = 1.5 + Math.sin(k * 3.14) * 5 - k * 1.5; e.ro = k * 9; }; };
      th(B[0] + 120, B[1] - 70); await wait(0.5); th(B[0] + 150, B[1] + 110); await wait(0.5); th(B[0] - 120, B[1] + 200); await wait(1.4); Snd.play("light"); camTo({ x: B[0] - 220, y: B[1] - 10, h: 0, d: tall() ? 58 : 44, p: 0.62 }, 9).catch(() => {});
      const w0 = [...G.env.wc], a0 = [...G.env.amb], t1 = G.t; let n = 0; while (G.t - t1 < 10) { const k = ease((G.t - t1) / 8); G.env.wc = mix3(w0, [0.05, 0.62, 1.0], k * 0.85); G.env.amb = mix3(a0, [0.66, 1.05, 1.35], k); for (const l of G.lights) if (l.grow) { l.r = Math.min(30, l.r + 0.12); l.halo = Math.min(20, l.halo + 0.08); } if (n < 40 && Math.random() < 0.25) { n++; const a = Math.random() * 6.28, d = 220 + Math.random() * 520; burst(B[0] - 200 + Math.cos(a) * d, B[1] + Math.sin(a) * d * 0.7, 0.15, { n: 3, v: 0.4, c: [0.3, 0.85, 1], glow: 1, s: 1.8, u: [64, 0, 64, 64], g: -0.5, life: 3.4 }); } await wait(0.02); }
      await view("v_glow"); await wait(0.4); await say("ki", "……", 2); await give("ic_kaizu"); setF("pellet", 0); await wait(0.6); await go("takarabune", "boat", { k: "black", d: 1 });
    }), { mark: 1.8, reach: 60 }); G.done_ = 0;
  } };

// ---- ドラッグレース ----
SC.noroi_race = { sheet: "noroi", start: [0, 0], music: M("pluck", 168, 40, [0, 0, 12, 0, 10, 0, 7, 0, 3, 0, 5, 7, 0, 10, 12, 15], 0), rev: 0.15,
  env: { L: [0, 0], base: "b_sand", road: 170, top: 0x4a9ad6, hor: 0xffe8c4, bot: 0xd8a878, sun: [-0.6, 0.7], sunC: 0xffefcc, sunK: 0.46, amb: 0.7, sky: [0, 0.12, 0.7, 0], fog: [70, 190], curve: 0.0004, bloom: 0.16, thr: 0.95, sat: 1.15, shR: 30, grade: [0.65, 0.62, 0.58] },
  enter() {
    const s = { t: -4.6, y: 0, v: 0, x: 60, ry: 0, rv: 0, end: 0, go: 0, sm: 0, foul: 0 }, LEN = 11000; P.hide = true; Snd.play("rev");
    G.stage = { s, dof: 0.2, cam: () => ({ x: s.x * 0.6 - 10, y: s.y - 10, h: 2.6, d: (tall() ? 24 : 17) + s.v * 0.0022, p: 0.16 - s.v * 0.00003, yaw: 0, fov: 0.66 + s.v * 0.00018 }),
      act() { if (s.t < 0 && s.t > -2.9) { s.foul = 1; Snd.play("bu"); } else if (s.t >= 0 && !s.go) { s.go = s.t; Snd.play("rev"); say(P, s.t < 0.35 ? "！！" : "！", 0.5); } },
      upd(dt) {
        const o = s.t; s.t += dt; for (const k of [-3, -2, -1]) if (o < k && s.t >= k) Snd.play("pop"); if (o < 0 && s.t >= 0) { Snd.play("chime"); if (s.foul) { s.foul = 0; } }
        const [ix] = stick(); if (s.t > 0 && !s.end) { const hold = key.a || !lastTouch && key.u; if (hold && !s.go) { s.go = s.t; Snd.play("rev"); } if (hold && s.go) s.v += (900 - s.v * 0.42) * dt; else s.v *= 1 - dt * 0.3; s.v = Math.min(s.v, 2000); s.x = clamp(s.x + ix * 130 * dt, 28, 140); s.y -= s.v * dt; s.rv += (780 - s.rv * 0.42) * dt * (s.t > 0.45 ? 1 : 0); s.ry -= s.rv * dt; if ((s.t * 5 | 0) !== (o * 5 | 0) && s.v > 100) Snd.play(s.t * 5 % 4 < 1 ? "rev" : "step", "hard"); }
        P.x = s.x; P.y = s.y; post.zoomb = clamp((s.v - 700) / 1100, 0, 1); shakeA = Math.max(shakeA, s.v * 0.00004);
        for (const [x, y, v] of [[s.x, s.y, s.v], [-70, s.ry, s.rv]]) if (v > 40 && Math.random() < dt * 40) burst(x + (Math.random() - 0.5) * 40, y + 12, 0.2, { n: 2, v: 1.2, c: v < 700 ? [0.9, 0.9, 0.9] : [0.86, 0.74, 0.55], s: 1.1, u: [128, 0, 64, 64], g: -0.8, life: 0.9 }); if (s.v > 900) burst(s.x + (Math.random() - 0.5) * 30, s.y + 10, 0.5, { n: 2, v: 1, c: [1, 0.55, 0.15], glow: 1, s: 1.1, u: [64, 0, 64, 64], g: -1, life: 0.35 });
        if (!s.end && (s.y < -LEN || s.ry < -LEN)) { s.end = 1; const win = s.y <= s.ry; post.zoomb = 0; play(async () => { if (win) { s.win = 1; Snd.play("cheer"); flash([1, 1, 1], 0.4); await wait(5.4); await wait(0.8); await view("v_finish"); setF("won"); await go("noroi", [340, 390], { k: "black", d: 0.8 }); } else { Snd.play("bu"); await say(P, "……", 0.7); await go("noroi_race", null, { k: "black", d: 0.4 }); } })(); }
      },
      draw(Q, S, L) {
        const car = (n, x, y, sc, o = {}) => { const [t, u] = spr(n); for (let i = 0; i < 4; i++) Q({ t, u, X: X3(x), Y: (o.h || 0) + Math.abs(Math.sin(G.t * 30 + x)) * 0.02, Z: Z3(y) - i * 0.16, w: u[2] * U * sc, h: u[3] * U * YS * sc, c: i ? [0, 0, 0, 0.55] : undefined }); };
        car("@rc_bogi_back", s.x, s.y, 0.95); { const [t, u] = spr("@rc_ki_back"); const q = clamp(s.v / 1500, 0, 0.45); Q({ t, u, X: X3(s.x), Y: 2.2, Z: Z3(s.y) + 0.05, w: 96 * U * 0.8 * (1 + q * 0.4), h: 68 * U * 0.8 * (1 - q) }); } car("@rc_pon_back", -70, s.ry, 0.8);
        const c0 = Math.floor(-s.y / 330), [st_, su] = spr("@rcs_stands"), [ct, cu] = spr("@rcs_crowd"); for (let i = -1; i < 11; i++) { const y = -(c0 + i) * 330; if (y < -LEN - 700) continue; for (const o of [-1, 1]) { Q({ t: st_, u: [su[0], su[1], 300, 96], X: X3(o * 470), Y: 0, Z: Z3(y), w: 18, h: 5.6, flip: o < 0 }); Q({ t: ct, u: [cu[0] + (i % 2) * 180, cu[1], 300, 96], X: X3(o * 470), Y: 2.4 + Math.abs(Math.sin(G.t * 5 + i)) * 0.35, Z: Z3(y) + 0.06, w: 18, h: 5.6, al: 0.45, em: 0.8, flip: o < 0 }); } const [pt, pu] = spr("@pylon"); for (const o of [-1, 1]) for (let q = 0; q < 2; q++) Q({ t: pt, u: pu, X: X3(o * 186), Y: 0, Z: Z3(y - q * 165), w: 0.8, h: 1.1 }); }
        const [tt, tu] = spr("@rcs_tree"); if (s.y > -900) { Q({ t: tt, u: tu, X: 0.2, Y: 0, Z: Z3(-150), w: 30 * U * 1.7, h: 149 * U * 1.7 }); const n = s.t < -3 ? 0 : s.t < -2 ? 1 : s.t < -1 ? 2 : s.t < 0 ? 3 : 4; for (let k = 0; k < Math.min(3, n); k++) if (n < 4) for (const o of [-0.4, 0.4]) Q({ ...T0(0, 1), X: 0.2 + o, Y: 8.2 - k * 1.05, Z: Z3(-150) + 0.2, w: 2.2, h: 2.2, c: [1, 0.6, 0.1] }); if (n === 4) for (const o of [-0.4, 0.4]) Q({ ...T0(0, 1), X: 0.2 + o, Y: 3.4, Z: Z3(-150) + 0.2, w: 3.4, h: 3.4, c: s.foul ? [1, 0.1, 0.1] : [0.2, 1, 0.3] }); }
        for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) Q({ t: "#", u: [0, 0, 8, 8], X: X3(-165 + i * 15.7), Y: 0.03, Z: Z3(-LEN - j * 14), w: 0.66, h: 0.6, k: 1, c: (i + j) % 2 ? [1, 1, 1, 1] : [0.05, 0.05, 0.06, 1] });
        const [bt, bu] = spr("@rcs_sky"); for (let i = -1; i < 2; i++) Q({ t: bt, u: [bu[0], bu[1] + 92, 480, 62], X: i * 170, Y: -1.5, Z: Z3(cam.y) - 175, w: 170, h: 22, k: 2, em: 0.95, nofog: 1 });
      } };
  } };
const lastTouch = matchMedia("(pointer:coarse)").matches;

// ---- スワンボートで、長門へ ----
SC.nagato_swan = { sheet: "nagato", need: ["v/ng_e_ship", "v/fujired"], start: [0, 0], music: M("box", 72, 57, [0, 4, 7, _, 9, 7, 4, _, 5, 9, 12, _, 7, 4, 2, _], 0.3), rev: 0.6,
  env: { ...SEA, top: 0x5a62b4, hor: 0xffb890, bot: 0xa06a90, sun: [0.12, 0.13], sunC: 0xffa878, sunK: 0.62, amb: 0.8, ambC: 0xfff0ea, sky: [0, 0.08, 1, 0.01], fog: [60, 170], wc: [0.36, 0.36, 0.6], bloom: 0.5, thr: 0.82, rays: 0.08, grade: [0.67, 0.6, 0.62] },
  enter() {
    const s = { x: 0, y: 0, v: 0, t: 0, a: 0, end: 0 }, GOAL = -2300; P.hide = true;
    G.stage = { s, dof: 0.3, cam: () => ({ x: s.x, y: s.y - 60, h: 2.6, d: tall() ? 27 : 20, p: 0.15, yaw: s.a * 0.35, fov: 0.7 }), act() { s.v += 60; Snd.play("splash"); },
      upd(dt) { s.t += dt; const [ix, iy] = stick(); s.v = lerp(s.v, 130 - iy * 90, dt * 0.8); s.a = lerp(s.a, -ix * 0.7, dt * 2); s.x = clamp(s.x - Math.sin(s.a) * s.v * dt, -500, 500); s.y -= Math.cos(s.a) * s.v * dt; P.x = s.x; P.y = s.y; if (Math.random() < dt * 26) burst(s.x + (Math.random() - 0.5) * 34, s.y + 22, 0.05, { n: 2, v: 0.9, c: [1, 0.96, 0.96], g: 4, up: 1, life: 0.7, s: 0.18 }); if (s.y < GOAL + 330 && !s.end) { s.end = 1; play(async () => { await camTo({ x: 0, y: GOAL, h: 9, d: 30, p: 0.02 }, 0.1); await say(P, "……", 1.2); await go("nagato_kansen", "ladder", { k: "black", d: 1 }); })(); } },
      draw(Q, S, L) {
        const [t, u] = spr("@ng_swan"), bob = Math.sin(G.t * 1.8) * 0.06, f = Math.abs(s.a) > 0.1 ? s.a > 0 : false; for (let i = 0; i < 4; i++) Q({ t, u, X: X3(s.x), Y: -0.15 + bob, Z: Z3(s.y) - i * 0.12, w: 56 * U * 1.7, h: 48 * U * 1.7 * YS, flip: f, c: i ? [0, 0, 0, 0.35] : undefined });
        const sh = E.tx["v/ng_e_ship"], fr = 0; if (sh && sh.ok) Q({ t: "v/ng_e_ship", u: [(fr % 8) * 240, (fr / 8 | 0) * 288, 240, 288], X: 0, Y: -18, Z: Z3(GOAL), w: 58, h: 70, em: 0.2 });
        ridge(Q, "fujired", X3(cam.x) * 0.95 + 46, -4, Z3(cam.y) - 165, 170, { em: 0.85 });
        for (let i = 0; i < 5; i++) { const x = Math.sin(i * 2.4 + G.t * 0.05) * 420, y = -350 - i * 330; if (Math.hypot(x - s.x, y - s.y) > 60) Q({ t, u, X: X3(x), Y: -0.15 + Math.sin(G.t * 1.4 + i) * 0.06, Z: Z3(y), w: 56 * U * 1.5, h: 48 * U * 1.5 * YS, flip: i % 2 }); } L.push({ x: s.x, y: s.y - 40, z: 2, r: 9, c: [0.4, 0.25, 0.2] });
      } };
  } };

// ---- 斉射 ----
SC.nagato_seiha = { sheet: "nagato", need: ["v/ng_e_ship", "v/fujired"], start: [0, 0], music: M("pad", 40, 38, [0, _, _, 7, _, _, 0, _], 0.7), rev: 0.8,
  env: { ...SEA, top: 0x4a4a98, hor: 0xffa080, bot: 0x8a5a80, sun: [0.55, 0.11], sunC: 0xffa070, sunK: 0.6, amb: 0.78, ambC: 0xfff0ea, sky: [0.15, 0.08, 1, 0.01], fog: [80, 230], wc: [0.34, 0.32, 0.55], bloom: 0.55, thr: 0.8, grade: [0.68, 0.6, 0.62] },
  enter() {
    const s = { t: 0, fr: 0, n: 0, far: 0 }; P.hide = true; const c = { x: 0, y: 0, h: 11, d: 78, p: 0.05, yaw: -0.2, fov: 0.62 };
    G.stage = { s, dof: 0.15, cam: () => ({ ...c, d: c.d * (tall() ? 1.25 : 1), x: c.x + Math.sin(G.t * 0.2) * 10 }), upd(dt) { s.t += dt; },
      draw(Q, S, L) { const f = clamp(s.fr | 0, 0, 75); Q({ t: "v/ng_e_ship", u: [(f % 8) * 240, (f / 8 | 0) * 288, 240, 288], X: 0, Y: -2.2, Z: 0, w: 36, h: 43 }); ridge(Q, "fujired", 62, -5, -190, 190, { em: 0.85 }); if (s.far > 0) { s.far -= 0.016; for (let i = 0; i < 3; i++) Q({ ...T0(0, clamp(s.far, 0, 1)), X: -70 + i * 50 + Math.sin(i * 9) * 14, Y: -14, Z: -200, w: 90, h: 60, c: [1, 0.55, 0.25], nofog: 1 }); L.push({ x: 0, y: -300, z: 10, r: 60, c: [s.far, s.far * 0.5, s.far * 0.2] }); } } };
    play(async () => {
      await wait(1.2); Snd.play("whir"); const t0 = G.t; while (G.t - t0 < 7) { const k = (G.t - t0) / 7; s.fr = ease(k) * 58; c.yaw = lerp(-0.2, 0.12, k); c.d = lerp(78, 56, k); if (Math.random() < 0.02) Snd.play("whir"); await wait(0.01); } Snd.play("bell"); await wait(2);
      const salvo = async () => { s.sv = G.t; flash([1, 0.93, 0.8], 0.42); shake(1.8); Snd.play("salvo"); G.lights.push({ x: 0, y: 90, z: 18, r: 80, c: [2.4, 1.4, 0.6], end: G.t + 0.6 }); await wait(3.4); for (let i = 0; i < 4; i++) { s.far = 1; Snd.play("far"); shake(0.35); await wait(0.75); } };
      await aimSeiha(s); await salvo(); const t1 = G.t; while (G.t - t1 < 2) { s.fr = 58 + ease((G.t - t1) / 2) * 17; await wait(0.01); } await aimSeiha(s); await salvo(); await wait(1.4); await view("ng_far"); setF("fired"); await go("nagato_kansen", "door", { k: "black", d: 1.2 });
    })();
  } };

// ---- 旅館の窓から、花火 ----
SC.nagato_hanabi = { sheet: "nagato", need: ["v/fujired", "v/bg_ryokan_view"], start: [0, 0], music: M("box", 50, 50, [0, _, 7, _, 12, _, 11, _, 7, _, 4, _, 5, _, _, _], 0.4), rev: 0.8,
  env: { ...SEA, top: 0x070a24, hor: 0x2a2850, bot: 0x080a1c, sun: [0.3, 0.5], sunC: 0x8090d0, sunK: 0.3, amb: 0.7, sky: [1.2, 0.1, 0.3, 0], fog: [70, 180], wc: [0.05, 0.07, 0.2], bloom: 1, thr: 0.6, grade: [0.6, 0.6, 0.68] },
  enter() {
    const s = { t: 0, n: 0, nx: 1.5, end: 0 }; P.hide = true; P.x = P.y = 0; const shoot = () => { s.n++; hanabi((Math.random() - 0.5) * 760, -560 - Math.random() * 300, 2.6); };
    G.stage = { s, dof: 0.12, cam: () => ({ x: 0, y: 0, h: 7.4, d: tall() ? 30 : 24, p: -0.02 + Math.sin(G.t * 0.15) * 0.015, yaw: Math.sin(G.t * 0.1) * 0.06, fov: 0.7 }), act: () => s.n < 60 && shoot(),
      upd(dt) { s.t += dt; if (s.t > s.nx) { s.nx = s.t + (s.t > 20 ? 0.32 : 1.5); shoot(); } if (s.t > 27 && !s.end) { s.end = 1; play(async () => { await wait(2.4); await go("nagato", "ryokan", { k: "black", d: 1.4 }); })(); } },
      draw(Q) { ridge(Q, "fujired", 34, -4, -150, 150, { em: 0.2, c: [0.1, 0.1, 0.25, 0.65] }); const z = tall() ? 12 : 10; for (let i = -1; i < 2; i++) Q({ t: "v/bg_ryokan_view", u: [0, 226, 480, 62], X: i * 25.6, Y: 2.2, Z: z, w: 25.6, h: 3.4, k: 2 }); const [t, u] = cellOf("@ki_walk", 8, 82, 48, 30); Q({ t, u, X: -1.2, Y: 5.2, Z: z + 0.1, w: 2, h: 1.45 }); const [pt, pu] = spr("@tetsubin"); Q({ t: pt, u: pu, X: 1.6, Y: 5.2, Z: z + 0.1, w: 1.5, h: 1.6 }); } };
  } };

// ---- 最後の道 ----
const MEM = ["v_window", "v_stage", "v_flight", "v_final", "v_inside", "v_glow", "v_finish", "v_padre", "v_title", "v_fly1", "v_board", "ng_far"];
SC.saigo = { sheet: "lake", need: MEM.map((m) => "v/c_" + m), start: [0, 0], bound: [-150, -2700, 150, 40], face: 1, step: "wood", rev: 0.9, music: M("box", 46, 62, [0, _, 7, _, 9, _, 4, _, 2, _, 7, _, 0, _, _, _], 0.35), cam: { p: 0.24, d: 1.05 },
  env: { L: [0, 0], base: "b_void", top: 0xe4e8f4, hor: 0xffffff, bot: 0xe8eaf2, sun: [0.7, 0.7], sunC: 0xfff0dc, sunK: 0.34, amb: 0.74, fog: [30, 70], gloss: 0.55, bloom: 0.2, thr: 0.96, grade: [0.63, 0.625, 0.62] },
  enter() { setFx(null); const seen = (G.seen = MEM.map(() => 0)); G.stageDone = 0;
    G.sc.draw = (Q, S, L) => MEM.forEach((m, i) => { const x = i % 2 ? 190 : -190, y = -190 - i * 195, on_ = seen[i], T = E.tx["v/c_" + m]; if (!T || !T.ok) return; const w = 9, h = (w * T.h) / T.w; Q({ t: "#", u: [0, 0, 8, 8], X: X3(x), Y: 0.75, Z: Z3(y) - 0.1, w: w + 0.7, h: h + 0.7, k: 2, c: [0.34, 0.2, 0.12, 1] }); Q({ t: "v/c_" + m, X: X3(x), Y: 1.1, Z: Z3(y), w, h, k: 2, em: on_ ? 1.05 : 0.1, c: on_ ? undefined : [0.8, 0.8, 0.84, 0.55] }); for (const o of [-3, 3]) Q({ t: "#", u: [0, 0, 8, 8], X: X3(x) + o, Y: 0, Z: Z3(y) - 0.12, w: 0.25, h: 1, c: [0.3, 0.18, 0.1, 1] }); if (on_) { L.push({ x, y: y + 20, z: 3, r: 10, c: [0.7, 0.5, 0.26] }); Q({ ...T0(0, 0.4), X: X3(x), Y: -1.4, Z: Z3(y) - 0.3, w: 17, h: 12, c: [1, 0.8, 0.45] }); } });
    G.sc.upd = () => { MEM.forEach((m, i) => { if (!seen[i] && P.y < -190 - i * 195 + 90) { seen[i] = 1; Snd.play("ring"); burst(i % 2 ? 190 : -190, -190 - i * 195 + 4, 3, { n: 26, v: 3, c: [1, 0.85, 0.5], glow: 1, s: 0.5, u: [64, 0, 64, 64], g: 0.4, life: 1.8 }); } }); if (P.y < -2620 && !G.stageDone) { G.stageDone = 1; play(async () => { await say("ki", "ださい　おさむん", 2.6); Snd.play("light"); flash([1, 1, 1], 1); await view("v_pull1", { ms: 2400, hold: 1 }); await view("v_pull1c", { ms: 2600, hold: 1 }); await view("v_pull2", { ms: 3000, hold: 1 }); await view("v_pull3", { ms: 5200, hold: 1 }); await go("owari", null, { k: "black", d: 1.6 }); })(); } };
  } };
SC.owari = { sheet: "lake", need: ["v/fuji"], cam: { p: 0.24 }, places: [{ m: "lake.lake", water: [0, 40, 350, 290], fe: 0 }], start: [150, 566], fall: "snow", rev: 0.9, music: M("box", 42, 57, [0, _, 7, _, 12, _, 11, _, 7, _, 4, _, 9, _, 7, _], 0.4),
  env: { L: [2048, 1536], base: "b_snow", top: 0x0a1238, hor: 0x4a5c98, bot: 0x2a3664, sun: [0.38, 0.5], sunC: 0xa8bcff, sunK: 0.4, amb: 0.52, ambC: 0xbccaff, sky: [1.4, 0.17, 0.2, 0], fog: [34, 80], gloss: 0.4, bloom: 0.8, thr: 0.62, shK: 0.9, grade: [0.57, 0.61, 0.72] }, scatter: [{ s: ["@s_pine", "@s_pine2"], n: 300, r: 9, sp: 46, gap: 110 }],
  draw(Q) { ridge(Q, "fuji", X3(cam.x) + 10, -8, Z3(cam.y) - 62, 66, { em: 0.42, c: [0.1, 0.14, 0.4, 0.45] }); },
  enter() { lowPines(); const c = on("car", { light: [1.3, 0.85, 0.45, 9, 1], halo: [1, 0.7, 0.35, 5, 1.2] }); G.lights.push({ x: W(395, 0)[0], y: W(0, 545)[1], z: 1.4, r: 9, c: [1.1, 0.55, 0.2], halo: 4 });
    play(async () => { await wait(1); const x1 = W(118, 0)[0], y1 = W(0, 548)[1], x0 = P.x, y0 = P.y, t0 = G.t; P.dir = 3; while (G.t - t0 < 2.4) { const k = (G.t - t0) / 2.4; P.x = lerp(x0, x1, k); P.y = lerp(y0, y1, k); P.mov = true; P.step += 0.1; await wait(0.01); } P.mov = false; P.dir = 1; await wait(1.4); await say("ki", "……", 2); await camTo({ x: W(150, 0)[0], y: W(0, 470)[1], h: 7, d: tall() ? 36 : 28, p: -0.06 }, 12); Snd.play("light"); await wait(5); st.end++; save(); await go("yume", null, { k: "warp", d: 3, c: [1, 1, 1] }); })(); } };

// ---- ピザを、三つに切る ----
function mini(html, cls) { const m = document.createElement("div"); m.id = "mini"; m.className = cls; m.innerHTML = html; document.body.append(m); return m; }
const pic = (n, k) => { const q = icoAt(n); if (q) { const w = (D.sheets.void.p[n] || [0, 0, 24])[2] * k * (n === "@k_pizza_top" ? 0 : 1) || (n === "@k_pizza_top" ? 250 : 24 * k); return `width:${w}px;height:${w}px;background:url(../a/icons.webp?v=34) -${q[0] * w}px -${q[1] * w}px/${w * 5}px ${w * 4}px`; } for (const f of Object.keys(D.sheets)) { const p = D.sheets[f].p[n]; if (p) { const S = D.sheets[f]; return `width:${p[2] * k}px;height:${p[3] * k}px;background:url(../a/${f}.s.webp?v=34) -${p[0] * k}px -${p[1] * k}px/${S.w * k}px ${S.h * k}px;image-rendering:pixelated`; } } return ""; };
async function pizzaShow(ven) {
  const k = ent({ s: "@kikori", id: "kiko", x: ven.x - 150, y: ven.y + 16 }); Snd.play("pi"); await say(k, "ピザ", 0.9); await shot(ven, { d: tall() ? 19 : 14, p: 0.24 }, 1); await mv(k, ven.x - 34, ven.y + 10, 1.1, 5); k.vh = 5; await wait(0.7); Snd.play("steam"); const z = ent({ s: "@k_pizza_top", x: ven.x - 60, y: ven.y + 22, k: 1, h: 0.06, sc: 0.5, em: 0.2 }); burst(z.x, z.y, 0.4, { n: 20, v: 2, c: [1, 1, 1], s: 0.6, u: [128, 0, 64, 64], g: -2, life: 1.4 }); await say("ki", "！", 0.8);
  const m = mini(`<div class="pz"><i style="${pic("@k_pizza_top", 2.2)}"></i><b class="ln"></b></div>`, "pizza"), box = m.querySelector(".pz"), ln = m.querySelector(".ln"); let a = 0, n = 0; const t0 = G.t; G.stage = { ki: true, act() { if (n >= 3) return; n++; Snd.play("knock"); const c = document.createElement("b"); c.className = "ln cut"; c.style.transform = `rotate(${a}deg)`; box.append(c); }, upd(dt) { a += dt * (110 + n * 40); ln.style.transform = `rotate(${a}deg)`; }, cam: () => camNow() }; m.onclick = () => G.stage && G.stage.act();
  while (n < 3) await wait(0.05); await wait(0.6); m.remove(); G.stage = null; z.hide = 1; await say(k, "ピザ", 1); k.vh = 8; Snd.play("jump"); await mv(k, ven.x + 4, ven.y - 2, 0.7); k.hide = 1; Snd.play("steam"); const L = { x: ven.x, y: ven.y + 8, z: 1.4, r: 10, c: [1.4, 0.6, 0.15], halo: 6 }; G.lights.push(L); for (let i = 0; i < 40; i++) { L.r += 0.7; L.halo += 0.5; burst(ven.x, ven.y + 6, 1.6, { n: 3, v: 2.4, c: [1, 0.6, 0.2], glow: 1, s: 0.8, u: [64, 0, 64, 64], g: -2.4, life: 1.4 }); shake(0.08 + i * 0.008); await wait(0.06); }
  Snd.play("boom"); flash([1, 0.85, 0.5], 1); L.end = G.t + 0.3; await wait(1.4); await say("ki", "……", 1.4); P.spin = 3; Snd.play("zip"); await wait(1.4); setF("pizza", 0); await give("ic_slice");
}
// ---- クイズ: 影を見て、絵をえらぶ ----
async function quiz() {
  const pool = ["@ic_kori", "@ic_poppo", "@ic_hasu", "@ic_mango", "@ic_nouhin", "@ic_kaizu", "@ic_fuda", "@ic_ame", "@ic_ribbon", "@ic_pizza"], odd = ["@u1", "@u2", "@u3", "@u4", "@u5", "@u6"], me = find("g_k"), S = [find("g_m"), find("g_p"), find("g_t")], c0 = { x: G.o[0] + 384, y: G.o[1] + 200, h: 3.4, d: tall() ? 30 : 20, p: 0.16 }; Snd.play("clack"); await say("goron", "アクション", 1); await camTo(c0, 1.4); Snd.play("clap"); const x0 = P.x, y0 = P.y; P.x = me.x; P.y = me.y + 1; P.dir = 0; let lv = 0, bad = 0;
  G.qz = me; const rise = async (e, h) => { if (e === me) { P.x = me.x; P.y = me.y + 1; G.qz = null; } const a = e.h, t = G.t; while (G.t - t < 0.8) { e.h = lerp(a, h, ease((G.t - t) / 0.8)); if (e === me) P.h = e.h + 1.05; await wait(0.01); } }; P.h = 1.35; P.air = false; const lvY = (n) => (n >= 0 ? 3 + n * 0.8 : 3 + n * 0.45); Snd.play("whir"); S.forEach((e) => rise(e, 3).catch(() => {})); await rise(me, 3);
  for (let q = 0; q < 6; q++) {
    const strange = q % 2 === 1 && q > 1, src = strange ? odd : pool, ans = src[(Math.random() * src.length) | 0], op = new Set([ans]); while (op.size < 3) op.add([...pool, ...odd][(Math.random() * 16) | 0]); const list = [...op].sort(() => Math.random() - 0.5);
    const m = mini(`<div class="qz"><div class="sh"><i style="${pic(ans, 5)}"></i></div><div class="op">${list.map((n, i) => `<button data-i="${i}"><i style="${pic(n, 2)}"></i></button>`).join("")}</div></div>`, "quiz"), bs = [...m.querySelectorAll("button")]; let cur = 1, done = -1, lx = 0; const sel = () => bs.forEach((b, i) => b.classList.toggle("on", i === cur)); sel(); bs.forEach((b, i) => (b.onclick = () => { cur = i; sel(); done = i; }));
    P.air = false; G.stage = { ki: true, cam: () => camNow(), act: () => (done = cur), upd(dt) { qzHop(me, cur, dt); const [ix] = stick(); if (ix > 0.5 && lx <= 0.5) { cur = (cur + 1) % 3; sel(); Snd.play("pop"); } if (ix < -0.5 && lx >= -0.5) { cur = (cur + 2) % 3; sel(); Snd.play("pop"); } lx = ix; } }; const t = G.t; Snd.play("whir"); while (done < 0 && G.t - t < 12) await wait(0.03); const ok = done >= 0 && list[done] === ans; P.sq = 1; Snd.play("knock"); m.classList.add("ans"); bs[list.indexOf(ans)].classList.add("ok"); Snd.play(ok ? "pinpon" : "bu"); if (ok) Snd.play("clap"); await wait(0.9); m.remove(); G.stage = null; if (!ok) { lv--; bad++; } else { const m2 = mini(`<div class="qz"><div class="st">${["▼", "●", "▲"].map((c) => `<button>${c}</button>`).join("")}</div></div>`, "quiz"), b2 = [...m2.querySelectorAll("button")]; let c2 = 1, d2 = -1, l2 = 0; const s2 = () => b2.forEach((b, i) => b.classList.toggle("on", i === c2)); s2(); b2.forEach((b, i) => (b.onclick = () => { c2 = i; s2(); d2 = i; })); G.stage = { ki: true, cam: () => camNow(), act: () => (d2 = c2), upd(dt) { qzHop(me, c2, dt); const [ix] = stick(); if (ix > 0.5 && l2 <= 0.5) { c2 = Math.min(2, c2 + 1); s2(); Snd.play("pop"); } if (ix < -0.5 && l2 >= -0.5) { c2 = Math.max(0, c2 - 1); s2(); Snd.play("pop"); } l2 = ix; } }; const t2 = G.t; while (d2 < 0 && G.t - t2 < 9) await wait(0.03); if (d2 < 0) d2 = 1; m2.remove(); G.stage = null; lv += d2 - 1; } G.stage0 = lv === 0; cam.cine && (cam.cine.h = 3.6 + lv * 0.5); await rise(me, lvY(lv)); for (const e of S) if (Math.random() < 0.5) rise(e, Math.max(0.3, e.h + (Math.random() < 0.6 ? 0.9 : -0.9))).catch(() => {});
  }
  G.stage0 = 0; G.qz = null; P.x = me.x; P.y = me.y + 1; if (bad > 3) { Snd.play("pi"); post.inv = 1; shake(0.8); await wait(0.5); for (let i = 0; i < 6; i++) { post.inv = i % 2; await wait(0.12); } post.inv = 0; await say("goron", "カット", 1); }
  else if (lv !== 0) { // 上は、名誉。下は、かたちと重さのあるお金
    Snd.play("clap"); const top = lv > 0; await camTo({ x: me.x, y: me.y, h: Math.max(0.6, me.h + 1), d: tall() ? 20 : 14, p: 0.1 }, 1.4);
    if (top) { for (let i = 0; i < 26; i++) { burst(P.x + (Math.random() - 0.5) * 120, P.y, P.h + 4, { n: 5, v: 2, c: [[1, 0.8, 0.3], [0.9, 0.3, 0.4], [0.4, 0.7, 1]][i % 3], g: 2.4, life: 2.4 }); if (i === 4) say("ki", "ゆうしょう", 2); await wait(0.1); } }
    else { say("ki", "しょうきん", 2); const y0 = P.y + 2; for (let i = 0; i < 26; i++) { const e = ent({ s: i % 3 ? "@coin" : "@satsu", x: P.x + (Math.random() - 0.5) * 46, y: y0 + (Math.random() - 0.5) * 20, h: 13, ro: Math.random() - 0.5 }), h1 = me.h + 0.6 + i * 0.09; e.upd = (q, dt) => { q.v = (q.v || 0) + 26 * dt; q.h -= q.v * dt; if (q.h < h1) { q.h = h1; q.upd = null; Snd.play("knock"); if (i % 3 === 0) shake(0.2); } }; await wait(0.09); } await wait(1.2); const a0 = me.h, b0 = P.h; Snd.play("whir"); const t3 = G.t; while (G.t - t3 < 1.6) { const k = (G.t - t3) / 1.6; me.h = a0 - k * k * 5; P.h = b0 - k * k * 5; for (const e of G.ents) if (e.s === "@coin" || e.s === "@satsu") e.h -= k * 0.12; await wait(0.01); } for (const e of G.ents) if (e.s === "@coin" || e.s === "@satsu") e.hide = 1; }
    await wait(1); await say("goron", "カット", 1); }
  else { // はじまりの高さ。絵がはがれて、物自体がのぞく
    // ほかのゴンドラも、同じ高さまで寄ってくる。音が止み、看板がはがれて落ちると、白い空間が、おばけの形にぬけている
    S.forEach((e) => rise(e, 3).catch(() => {})); Snd.music(M("pad", 30, 45, [_, _, _, _]), 0.5); await camTo({ ...c0, h: 5.2, d: tall() ? 30 : 20, p: 0.05 }, 2); await wait(0.6); G.hole = 0.001; G.ht = G.t; Snd.play("knock"); await wait(1.5); Snd.play("boom"); shake(0.4); await wait(0.6); Snd.play("light");
    const H = { x: G.o[0] + 384, y: G.o[1] + 226 }, gh = Array.from({ length: 6 }, (_, i) => ent({ s: ["@matryo_s", "@matryo", "@matryo_xs"][i % 3], x: H.x, y: H.y + 10, h: 3, sc: 1.2, hide: 1, upd: (e) => { const a = G.t * 0.9 + i * 1.05, r = Math.min(76, Math.max(0, G.t - G.ht - 4) * 34); e.hide = G.t - G.ht < 4; e.x = H.x + Math.cos(a) * r; e.y = H.y + 8 + Math.sin(a) * 16; e.h = 2.6 + Math.abs(Math.sin(a * 2.5)) * 1.1; } })); await wait(2.4); await say("ki", "？", 1.2); for (let i = 0; i < 5; i++) { Snd.play(i % 2 ? "voice" : "ring", 74); if (i === 2) { me.vh = 3; P.vh = 3; } const T9 = find("g_t"); if (T9) burst(T9.x, T9.y, T9.h + 3, { n: 5, v: 0.7, c: [1, 1, 1], s: 0.7, u: [128, 0, 64, 64], g: -1.6, life: 1.6 }); await wait(1.5); }
    G.hc = G.t; Snd.play("page"); await wait(1.2); gh.forEach((e) => { e.upd = null; e.hide = 1; }); G.hole = 0; flash([1, 1, 1], 0.6); Snd.music(SC.keiji.music, 0.5); }
  P.h = 0; P.x = x0; P.y = y0; me.h = 0.3; S.forEach((e) => (e.h = 0.3)); if (bad <= 3 && !got("ic_kaitou")) await give("ic_kaitou");
}
