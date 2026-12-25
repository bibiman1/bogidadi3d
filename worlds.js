// 夢の世界の設計図。scatter = ばらまく景色(端がつながって無限にくり返す)、things = ひとつだけの物・住人
// act は、そばで A を押したとき。言葉は出さない。
"use strict";
const S2 = (m, n, s, o = {}) => ({ m, n, s, ...o });
const DEF = { L: 112, typ: 0, g3: 0x888888, sun: [0.7, 0.75], sunC: 0xfff0d8, sunK: 0.75, sunS: 0.004, sky: [0, 0, 0, 0], amb: 0.62, fog: [22, 52], curve: 0.0022, wl: -99, wc: 0x3a6a9a, gloss: 0, waves: [], flats: [], bloom: 0.55, thr: 0.72, shK: 0.8, sat: 1.05, scatter: [], things: [], step: "soft", rev: 0.35 };
// 12 の変わった姿
const FX = ["koori", "taka", "hasu", "mango", "kesshou", "ao", "honoo", "hyoshi", "kin", "bomb", "obake", "boushi"];
const FROM = ["lake", "haihei", "kasumi", "banana", "suzuki", "takara", "noroi", "padre", "kinsei", "bomber", "keiji", "nagato"];
const DOOR = { lake: ["kuruma", 0.4], haihei: ["bed", 0.75], kasumi: ["ekrano", 0.09], banana: ["yashi", 0.32], suzuki: ["nagaya", 0.34], takara: ["fune", 0.42], noroi: ["bogicar", 0.8], padre: ["terebi", 0.9], kinsei: ["venera", 0.65], bomber: ["bomber", 0.13], keiji: ["ana", 0.5], nagato: ["ship", 0.065] };

const WORLD = {
  // きーの部屋(起きているとき)
  heya: { ...DEF, L: 1000, typ: 7, g1: 0xf3f4f7, g2: 0xe6e8ee, top: 0xffffff, hor: 0xf4f5f8, bot: 0xe8eaf0, sunC: 0xfff4e4, sunK: 0.5, amb: 0.78, fog: [16, 40], curve: 0, gloss: 0.35, bloom: 0.12, thr: 0.99, sat: 1.05, start: [1.2, 1.6, 2.6], step: "wood", rev: 0.5,
    things: [{ m: "tatami", x: 0, z: 0, y: 0 }, { m: "chabudai", x: 0.7, z: -0.2, r: 1.1 }, { m: "hondana", id: "hondana", x: -0.6, z: -2.5, r: 1.3 }, { m: "futon", x: -1.85, z: 1.1, act: (G) => G.sleep(), mark: 1.2 }, { m: "tobira", id: "tobira", x: 4, z: -12, r: 1, hide: true, act: (G) => G.go("saigo") }],
    music: { k: "box", bpm: 52, root: 57, n: [0, null, 7, null, 12, null, null, 4, null, 7, null, null, null, 11, null, null], d: 0.12 } },

  // 眠りの入り口。白い平らな場所に、十二の台
  yume: { ...DEF, L: 120, typ: 7, g1: 0xeceef4, g2: 0xd6dae6, top: 0xdfe4f0, hor: 0xf6f7fb, bot: 0xe2e5ee, sunC: 0xfff2e2, sunK: 0.5, amb: 0.74, fog: [18, 46], gloss: 0.5, bloom: 0.15, thr: 0.98, start: [0, 0, 0], step: "wood", rev: 0.7,
    scatter: [S2("waku", 7, [0.7, 1.7], { flat: 1, clear: 6 })],
    things: [{ m: "tatami", x: 0, z: 0, y: -0.06, s: 0.7 }, ...FROM.map((w, i) => { const a = i * 2.4 + 0.5, d = 13 + i * 3.35; return { m: "dai", door: w, x: Math.cos(a) * d, z: Math.sin(a) * d, r: 1.4, act: (G) => G.go(w), mark: 3.6 }; })],
    pi: 0.35, music: { k: "organ", bpm: 40, root: 50, n: [0, null, 3, null, 7, null, 2, null], d: 0.35 } },

  lake: { ...DEF, L: 128, g1: 0xeaf0fa, g2: 0xd4dff0, top: 0x1d2c5c, hor: 0x8fa2cf, bot: 0x5a6a96, sun: [2.4, 0.42], sunC: 0xb4c8ff, sunK: 0.62, sky: [0.9, 0.17, 1, 0], amb: 0.7, fog: [24, 58], waves: [[0.7, 1, 2, 0], [0.4, 3, -1, 1]], flats: [[0, -34, 17, -1.5], [22, 18, 6, 0.2]], wl: -0.7, wc: 0x9fd2ee, ice: true, start: [0, 10, 0], fall: "yuki", step: "snow",
    scatter: [S2("matsu", 170, [0.75, 1.5], { r: 0.4 }), S2("kareki", 16, [0.8, 1.4], { r: 0.25 })],
    things: [{ m: "kuruma", x: 22, z: 18, ry: 0.7, r: 2.2, fx: "koori", mark: 2.8, glow: [1, 0.72, 0.38, 13, 1.6] }, { m: "nabe", x: 0, z: -34, r: 4.1, act: (G) => G.go("kinsei"), mark: 4.2, glow: [1, 0.62, 0.28, 22, 3.5], steam: 1 }, { m: "chirin", x: 9, z: -20, b: "idle", v: 84 }, { m: "matryo", x: -14, z: 34, s: 1.2, b: "nest", v: 58 }],
    pi: 0.3, music: { k: "box", bpm: 66, root: 62, n: [0, null, 7, 9, null, 12, null, 7, null, 4, null, null, 2, null, null, null], d: 0.25 } },

  haihei: { ...DEF, L: 120, typ: 1, g1: 0xb4713a, g2: 0x9c5c2e, top: 0xc8643a, hor: 0xffc47a, bot: 0x9a5a34, sun: [1.2, 0.3], sunC: 0xffb060, sunK: 0.95, sunS: 0.006, sky: [0, 0, 0, 0.6], amb: 0.52, fog: [22, 56], gloss: 0.16, start: [0, 0, 0], fall: "ha", step: "wood", bloom: 0.5, thr: 0.85,
    scatter: [S2("bed", 52, [1, 1], { r: 1.1, grid: 1 }), S2("hosu", 12, [1, 1], { r: 0.2, clear: 7 }), S2("chochin", 22, [0.9, 1.2], { r: 0.15, glow: [1, 0.5, 0.2, 7, 2.6] }), S2("ichou", 9, [0.9, 1.4], { r: 0.7, clear: 8 }), S2("kage", 30, [1, 1.1], { al: 0.55, y: 0.05 })],
    things: [{ m: "tana", x: 26, z: -18, r: 1, fx: "taka", mark: 2.6, glow: [1, 0.8, 0.5, 9, 2] }, { m: "bouen", x: -34, z: 28, r: 0.8, act: (G) => G.go("orbit"), mark: 3 }, ...[0, 1, 2, 3].map((i) => ({ m: "isu", x: 0, z: 0, b: "roll", k: i }))],
    music: { k: "organ", bpm: 58, root: 53, n: [0, 4, 7, null, 5, 9, 12, null, 4, 7, 11, null, 2, 5, 9, null], d: 0.3 } },

  kasumi: { ...DEF, L: 132, g1: 0x9a8a72, g2: 0x7c8a5a, top: 0x8f8fd0, hor: 0xffcfc4, bot: 0xb89ac0, sun: [0.3, 0.2], sunC: 0xffb8a0, sunK: 0.75, sunS: 0.007, sky: [0, 0.12, 0, 0.9], amb: 0.7, fog: [20, 60], waves: [[0.5, 2, 1, 0], [0.45, -1, 3, 2], [0.3, 4, 2, 1]], flats: [[0, -38, 16, -0.9]], wl: 0.05, wc: 0x8a86c8, water: true, start: [0, 8, 0], step: "water", bloom: 0.35, thr: 0.86,
    scatter: [S2("hasu", 54, [0.6, 1.5], { r: 0.18, sway: 0.012 }), S2("kare", 80, [0.7, 1.4], { sway: 0.02 }), S2("hana", 9, [0.7, 1], { sway: 0.01 }), S2("kakashi", 5, [1.1, 1.3], { r: 0.3 })],
    things: [{ m: "ekrano", x: 0, z: -40, y: -0.6, ry: 0.5, r: 3.4, long: 15 }, { m: "miira", x: 12, z: -14, ry: -0.4, r: 1, act: (G) => G.go("orbit"), mark: 2.7, v: 41 }, { m: "hana", x: -28, z: 26, s: 1.9, fx: "hasu", mark: 3.6, glow: [1, 0.6, 0.75, 12, 2.5] }, { m: "taka", x: 6, z: 20, b: "idle", v: 70 }, { m: "taka", x: 8, z: 21, b: "idle", v: 73 }],
    pi: 0.25, music: { k: "pad", bpm: 44, root: 55, n: [0, null, null, 7, null, null, 11, null, 9, null, null, 4, null, null, null, null], d: 0.4 } },

  banana: { ...DEF, L: 116, g1: 0xf2f6fc, g2: 0xdae6f2, top: 0x9cc0de, hor: 0xe8f2f6, bot: 0xb8cad8, sun: [0.9, 0.8], sunC: 0xfff6e4, sunK: 0.55, sky: [0, 0.2, 0, 0.5], amb: 0.62, fog: [18, 50], waves: [[1, 1, 1, 0], [0.6, 2, -2, 1]], flats: [[30, -26, 8, 0.4], [0, 4, 5, 0.3]], start: [0, 4, 0], fall: "yuki", step: "snow", bloom: 0.12, thr: 0.97, sat: 1.12,
    scatter: [S2("yashi", 74, [0.75, 1.35], { r: 0.3, sway: 0.0012 }), S2("mangoki", 7, [0.8, 1], { r: 0.7 }), S2("penguin", 60, [0.8, 1.05], { r: 0.35, face: [30, -26] })],
    things: [{ m: "kyokai", x: 30, z: -26, r: 3, ry: -0.8, act: (G) => G.go("keiji"), mark: 5.6, glow: [1, 0.72, 0.3, 14, 2] }, { m: "mangoki", x: -36, z: 22, s: 1.25, r: 0.9, fx: "mango", mark: 3, glow: [1, 0.66, 0.2, 12, 3] }, { m: "kikori", x: 8, z: -8, b: "flee", v: 76 }, { m: "kikikori", x: 14, z: 10, b: "film", v: 60 }, { m: "goron", x: 16, z: 12, b: "idle", v: 52 }],
    music: { k: "pluck", bpm: 96, root: 60, n: [0, 4, 7, 4, null, 9, 7, null, 5, 9, 12, null, 7, null, 4, null], d: 0.12 } },

  suzuki: { ...DEF, L: 120, g1: 0x6e5c74, g2: 0x5a4c66, top: 0x3e3468, hor: 0xf29a6c, bot: 0x584468, sun: [1.35, 0.26], sunC: 0xff9a5c, sunK: 0.8, sky: [0.3, 0.15, 0, 0.8], amb: 0.78, fog: [18, 52], waves: [[0.3, 1, 1, 0]], flats: [[-32, 0, 13, -0.6], [0, 0, 6, 0]], wl: -0.42, wc: 0x5a5a92, water: true, start: [7, 0, 0], step: "hard", bloom: 0.8, thr: 0.66,
    scatter: [S2("nagaya", 34, [0.9, 1.2], { r: 2.7, clear: 8, road: 5 }), S2("denchu", 24, [0.9, 1.1], { r: 0.25, road: 3, glow: [1, 0.66, 0.34, 8, 4] }), S2("kanban", 7, [0.9, 1.2], { r: 0.5, road: 4 })],
    things: [{ m: "densha", b: "tram", x: 0, z: 0, r: 0, act: (G) => G.tram(), mark: 4, near: 4.2, glow: [1, 0.75, 0.45, 9, 2.2] }, { m: "kesshou", x: -32, z: 0, y: -1.2, ry: 1.2, mat: 1, fx: "kesshou", near: 6, mark: 5.4, glow: [0.6, 0.8, 1, 16, 3] }, { m: "tetsubin", x: 20, z: 24, s: 1.3, b: "idle", v: 45, r: 0.8 }, { m: "matryo", x: 24, z: -30, b: "idle", v: 62, r: 0.6 }],
    pi: 0.35, music: { k: "organ", bpm: 72, root: 48, n: [0, null, 7, 10, null, 12, 10, null, 5, null, 8, 12, null, 7, null, 3], d: 0.3 } },

  takara: { ...DEF, L: 124, g1: 0x2c3a5a, g2: 0x24304c, top: 0x060a20, hor: 0x1c3464, bot: 0x0a1428, sun: [2.2, 0.6], sunC: 0x6a90e8, sunK: 0.4, sky: [1, 0.19, 0, 0.3], amb: 1.25, fog: [18, 54], waves: [[0.7, 1, 0, 0], [0.7, 0, 1, 1], [0.4, 3, 2, 0]], flats: [[26, 26, 9, 0.35], [0, 0, 5, 0.3], [-30, 10, 6, -1.4]], wl: 0, wc: 0x0c2450, water: true, start: [0, 0, 0], step: "water", bloom: 1.05, thr: 0.5,
    scatter: [S2("saku", 34, [1, 1.2], { r: 0.4 }), S2("shima", 18, [1, 1], { r: 0.4 }), S2("pellet", 90, [0.8, 1.6], { glow: [0.1, 0.5, 1, 5, 0.4] }), S2("bui", 22, [0.8, 1.3], { flo: 1 })],
    things: [{ m: "ro", x: 26, z: 26, r: 4.7, fx: "ao", near: 7, mark: 4, glow: [0.15, 0.6, 1, 26, 3.5] }, { m: "fune", x: -30, z: 10, y: 0.25, s: 1.35, flo: 1, r: 1.8, act: (G) => G.go("nagato"), mark: 5.6, glow: [1, 0.66, 0.3, 12, 3] }, { m: "matryo", x: 8, z: -14, b: "idle", v: 55 }, { m: "chirin", x: -14, z: -26, b: "idle", v: 88 }],
    pi: 0.45, music: { k: "pad", bpm: 38, root: 45, n: [0, null, 7, null, 1, null, null, 8, null, null, 5, null, null, null, null, null], d: 0.5 } },

  noroi: { ...DEF, L: 120, typ: 3, g1: 0xe0b078, g2: 0xcc9660, g3: 0x5c5658, top: 0x4a9ad0, hor: 0xffe2b4, bot: 0xd8a878, sun: [0.5, 0.95], sunC: 0xfff0cc, sunK: 0.8, sky: [0, 0.16, 0, 0.35], amb: 0.58, fog: [30, 66], waves: [[0.8, 0, 2, 0], [0.5, 1, 3, 1]], flats: [[0, 0, 4, 0]], start: [3, 6, 3.14], step: "hard", bloom: 0.2, thr: 0.95, sat: 1.12,
    scatter: [S2("saboten", 40, [0.7, 1.5], { r: 0.4, road: 7 }), S2("taiya", 22, [0.8, 1.2], { r: 0.8, road: 6 }), S2("v8", 9, [1, 1.7], { r: 1.5, road: 9 }), S2("neon", 6, [1, 1.3], { r: 0.4, road: 7 }), S2("iwa", 5, [0.8, 1.3], { r: 6.4, road: 16, clear: 14 })],
    things: [{ m: "bogicar", x: -24, z: -30, ry: 0.6, s: 1.2, r: 1.2, fx: "honoo", mark: 2.6, glow: [1, 0.6, 0.2, 10, 1.5] }, ...[0, 1, 2].map((i) => ({ m: "bogicar", rider: ["taka", "matryo", "kikori"][i], b: "race", k: i, x: 0, z: 0 })), { m: "terebi", x: 30, z: 26, s: 1.8, r: 1, act: (G) => G.go("x199"), mark: 3.4, glow: [0.6, 0.9, 1, 9, 1.4] }],
    music: { k: "pluck", bpm: 132, root: 40, n: [0, 0, 12, 0, 3, 0, 5, 7, 0, 0, 10, 0, 7, 5, 3, 0], d: 0.05 } },

  padre: { ...DEF, L: 108, g1: 0x8f6e58, g2: 0x7a5e50, top: 0x8a7a86, hor: 0xc8a89c, bot: 0x7e6a68, sun: [1.1, 0.4], sunC: 0xffc8a0, sunK: 0.4, sky: [0, 0, 0, 0.7], amb: 0.7, fog: [7, 34], waves: [[0.35, 2, 1, 0]], start: [0, 0, 0], step: "soft", bloom: 0.4, thr: 0.8, sat: 0.86,
    scatter: [S2("dokan", 14, [0.9, 1.1], { r: 1.9 }), S2("denchu", 22, [0.9, 1.1], { r: 0.25, glow: [1, 0.75, 0.45, 8, 4] }), S2("itabei", 60, [1, 1.1], { r: 0.8 }), S2("kareki", 14, [0.6, 1], { r: 0.2 })],
    things: [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ m: "zaseki", x: 26 + (i % 3) * 1.6, z: 24 + (i / 3 | 0) * 1.6, r: 0.3 })), ...["matryo", "chirin", "goron", "taka", "penguin", "tetsubin"].map((m, i) => ({ m, s: 0.72, x: 26 + ([0, 2, 1, 0, 2, 1][i]) * 1.6, z: 24 + ([0, 0, 1, 2, 2, 2][i]) * 1.6, y0: 0.58, ry: 3.14 })), { m: "terebi", x: 27.6, z: 18.6, s: 1.7, r: 1, fx: "hyoshi", near: 3.4, mark: 3.4, glow: [1, 0.76, 0.4, 11, 1.6] }, { m: "padre", x: 0, z: -20, s: 1.15, b: "padre", r: 0.7 }],
    music: { k: "wood", bpm: 60, root: 47, n: [0, null, null, null, 0, null, null, null, 0, null, 0, null, 0, 0, null, null], d: 0.45 } },

  kinsei: { ...DEF, L: 116, typ: 5, g1: 0xc2762c, g2: 0xa85c20, top: 0xc88a20, hor: 0xffd060, bot: 0x9a4a18, sun: [0.2, 0.55], sunC: 0xffb040, sunK: 0.85, sunS: 0.02, sky: [0, 0, 0, 1], amb: 0.62, fog: [16, 48], waves: [[1.1, 1, 2, 0], [0.7, 3, 1, 1]], flats: [[-24, 28, 7, 0.8], [26, -20, 8, 0.4], [0, 0, 4, 0.2]], start: [0, 0, 0], step: "hard", bloom: 0.55, thr: 0.8, heat: 1,
    scatter: [S2("toge", 74, [0.8, 2.3], { r: 1.2 }), S2("venera", 9, [0.7, 1.1], { r: 1.1, tilt: 1 }), S2("hyakuyou", 14, [1, 1.3], { r: 0.8 }), S2("piza", 6, [0.6, 1], { r: 0 })],
    things: [{ m: "venera", x: -24, z: 28, s: 2.1, r: 2.3, fx: "kin", near: 4.4, mark: 6.4, glow: [1, 0.7, 0.2, 16, 2.5] }, { m: "terebi", x: 26, z: -20, s: 2.2, r: 1.4, act: (G) => G.go("banana"), mark: 4, glow: [0.6, 0.9, 1, 10, 1.6] }, { m: "kikori", x: -18, z: 24, b: "flee", v: 80 }],
    music: { k: "organ", bpm: 112, root: 43, n: [0, null, 1, null, 0, null, 6, null, 0, null, 1, null, 7, 6, 1, null], d: 0.4 } },

  bomber: { ...DEF, L: 132, typ: 4, g1: 0x7ea458, g2: 0x6a944c, g3: 0xb4b0a4, top: 0x7ab0d8, hor: 0xeef4e8, bot: 0xa8bc98, sun: [0.6, 0.55], sunC: 0xfff0d0, sunK: 0.75, sky: [0, 0.14, 0, 0.8], amb: 0.6, fog: [20, 60], waves: [[1.2, 0, 1, -1.57], [0.6, 2, 2, 0]], flats: [[0, 0, 9, 0], [28, 0, 9, 0], [-28, 0, 9, 0], [56, 0, 9, 0], [-56, 0, 9, 0]], start: [0, 0, 1.5], step: "hard", bloom: 0.15, thr: 0.96,
    scatter: [S2("tonneru", 9, [0.9, 1.2], { r: 6.4, road2: 22, clear: 12 }), S2("suisen", 420, [0.8, 1.5], { road2: 10, sway: 0.05 }), S2("bakudan", 16, [1, 1.3], { r: 0.6, road2: 10 })],
    things: [{ m: "bomber", x: 30, z: 0, ry: 1.57, s: 0.95, r: 2.4, act: (G) => G.go("nagato"), near: 5, mark: 4.6 }, { m: "bakudan", x: -36, z: 13.5, s: 2.4, r: 1.3, fx: "bomb", near: 3.6, mark: 3.6, glow: [1, 0.8, 0.3, 11, 1.6] }, ...Array.from({ length: 9 }, (_, i) => ({ m: "taka", b: "march", k: i, x: 0, z: 0, v: 68 + (i % 3) * 2 }))],
    music: { k: "pluck", bpm: 104, root: 55, n: [0, null, 0, 4, 7, null, 4, null, 5, null, 5, 9, 7, null, null, null], d: 0.15 } },

  keiji: { ...DEF, L: 120, typ: 8, g1: 0x5a1226, g2: 0xd8a040, top: 0x05030c, hor: 0x3a1030, bot: 0x0c0410, sun: [0.8, 1.1], sunC: 0xffb0a0, sunK: 0.5, sky: [0.35, 0, 0, 0], amb: 1.15, fog: [16, 46], gloss: 0.3, start: [0, 0, 0], step: "soft", bloom: 0.9, thr: 0.62, rev: 0.6,
    scatter: [S2("hashira", 26, [1, 1.3], { r: 0.5 }), S2("maku", 14, [0.9, 1.3], { r: 2.6, clear: 8 }), S2("kyakuseki", 38, [1, 1], { r: 1.7, face: [0, 0] }), S2("denkyu", 60, [0.8, 1.2], { r: 0.1, glow: [1, 0.7, 0.4, 5, 1.9] })],
    things: [...[0, 1, 2, 3, 4, 5].map((i) => ({ m: "gondora", rider: ["matryo", "tetsubin", "pi", "goron", "chirin", "penguin"][i], b: "lift", k: i, x: Math.cos(i * 1.05) * (12 + i * 3), z: Math.sin(i * 1.05) * (12 + i * 3) })), { m: "ana", x: 34, z: -28, r: 0.8, fx: "obake", near: 3.4, mark: 5, glow: [0.9, 0.9, 1, 15, 2] }, { m: "obake", x: 30, z: -24, b: "float", al: 0.75, v: 90 }, { m: "terebi", x: -34, z: 30, s: 1.5, r: 1, act: (G) => G.go("padre"), mark: 3, glow: [0.6, 0.9, 1, 8, 1.2] }],
    pi: 0.3, music: { k: "box", bpm: 120, root: 58, n: [0, 6, null, 3, null, 9, 6, null, 1, 7, null, 4, null, 10, 7, null], d: 0.3 } },

  nagato: { ...DEF, L: 140, g1: 0xb09a7c, g2: 0x8c7a66, top: 0x5a5aa8, hor: 0xffa888, bot: 0xa06a90, sun: [0.15, 0.2], sunC: 0xffa070, sunK: 0.85, sunS: 0.009, sky: [0.15, 0.13, 1, 0.9], amb: 0.66, fog: [30, 76], waves: [[0.45, 1, 1, 0], [0.35, 3, -2, 1]], flats: [[0, -44, 34, -1.6], [30, 34, 5, 0.3], [0, 10, 6, 0.25]], wl: 0, wc: 0x5a5a9a, water: true, start: [0, 10, 3.14], step: "water", bloom: 0.55, thr: 0.8,
    scatter: [S2("ark", 15, [1, 1.2], { r: 0.7, glow: [0.4, 1, 0.8, 6, 1.5] }), S2("bui", 20, [0.8, 1.4], { flo: 1 }), S2("kare", 40, [0.6, 1], { sway: 0.02 })],
    things: [{ m: "ship", x: 0, z: -46, y: -0.9, ry: 0.9, r: 4, long: 22 }, ...[0, 1, 2, 3, 4].map((i) => ({ m: "swan", b: "swan", k: i, x: 0, z: 0, flo: 1 })), { m: "taka", x: 30, z: 34, s: 1.3, r: 0.6, fx: "boushi", mark: 3, glow: [1, 0.8, 0.5, 10, 2], hat: 1 }, { m: "denchu", x: -30, z: 20, r: 0.3, act: (G) => G.go("suzuki"), mark: 5.4, near: 2.2, glow: [1, 0.76, 0.45, 10, 4] }],
    music: { k: "pad", bpm: 50, root: 50, n: [0, 7, null, 12, null, 11, null, 7, 5, null, 9, null, 4, null, null, null], d: 0.3 } },

  // ---- 扉のない場所 ----
  orbit: { ...DEF, L: 160, typ: 8, g1: 0x141a2e, g2: 0x38507a, top: 0x02030a, hor: 0x060a18, bot: 0x02030a, sun: [0.4, 0.4], sunC: 0xfff6e8, sunK: 0.9, sky: [1.6, 0.24, 0, 0], amb: 2.2, fog: [50, 88], curve: 0.004, gloss: 0.3, start: [0, 0, 0], step: "wood", bloom: 0.5, thr: 0.8, rev: 0.8,
    scatter: [S2("kesshou", 5, [0.5, 1], { mat: 1, y: 3, clear: 12, spin: 1 }), S2("isu", 14, [1, 1], { y: 2.5, tilt: 3 }), S2("venera", 6, [0.6, 1], { y: 5, tilt: 3 })],
    things: [{ m: "chikyu", x: 20, z: -58, y: -6, s: 24, spin: 0.03 }, { m: "miira", x: 0, z: -22, r: 1, ry: 0, act: (G) => G.go("kasumi"), mark: 2.7, v: 41 }, { m: "kuruma", x: 40, z: 40, y: 1.2, ry: 1, r: 2, act: (G) => G.go("lake"), mark: 2.6, near: 4 }],
    music: { k: "pad", bpm: 32, root: 41, n: [0, null, null, 7, null, null, 14, null], d: 0.6 } },
  hako: { ...DEF, L: 1000, typ: 1, g1: 0x7a4a28, g2: 0x68401f, top: 0x1a0e08, hor: 0x2a160c, bot: 0x120a06, sun: [0, 1.3], sunC: 0xffd090, sunK: 0.35, amb: 2.6, fog: [60, 120], curve: 0, start: [0, 0, 0], step: "wood", bloom: 0.5, box: 8, rev: 0.2,
    things: [{ m: "hikidashi", x: 0, z: 0 }, { m: "matryo", x: -4, z: -4, b: "idle", v: 50, al: 0.6 }, { m: "chirin", x: 5, z: -2, b: "idle", v: 84, al: 0.6 }, { m: "goron", x: 2, z: 5, b: "idle", v: 47, al: 0.6 }],
    music: { k: "wood", bpm: 60, root: 40, n: [0, null, null, null, null, null, null, null], d: 0.5 } },
  x199: { ...DEF, L: 90, typ: 2, g1: 0xdfe7c0, g2: 0xc4d29a, top: 0x88a060, hor: 0xe6eec8, bot: 0x9ab070, sunC: 0xffffff, sunK: 0.5, amb: 0.66, fog: [16, 40], start: [0, 0, 0], step: "hard", pix: 100, bloom: 0, rev: 0.05, sat: 0.35,
    scatter: [S2("matsu", 26, [0.8, 1.2], { r: 0.4 }), S2("kareki", 14, [0.8, 1.2], { r: 0.2 }), S2("dai", 8, [1, 1], { r: 1.3 }), S2("ki", 12, [1, 1.6], { r: 0.7, y: 0 })],
    things: [{ m: "bogicar", x: 24, z: -20, s: 1.4, r: 1.2, act: (G) => G.go("noroi"), mark: 2.8 }, { m: "terebi", x: -22, z: 18, s: 1.8, r: 1, act: (G) => G.go(FROM[Math.random() * 12 | 0]), mark: 3.4 }],
    pi: 0.8, music: { k: "chip", bpm: 126, root: 64, n: [0, null, 4, 7, null, 12, null, 7, 5, null, 9, null, 7, 4, 2, null], d: 0 } },
  saigo: { ...DEF, L: 1000, typ: 7, g1: 0xf0f2f8, g2: 0xe2e6f0, top: 0xf4f5fa, hor: 0xfafbfd, bot: 0xe8eaf0, sun: [2.4, 0.5], sunC: 0xfff2e2, sunK: 0.5, sky: [0, 0.2, 0, 0], amb: 0.78, fog: [24, 70], curve: 0.0016, gloss: 0.4, start: [0, 0, 3.14], step: "snow", bloom: 0.3, thr: 0.9, fall: "yuki", rev: 0.8,
    things: [...FROM.map((w, i) => ({ m: "dai", door: w, way: i, x: i % 2 ? 6 : -6, z: -14 - i * 11, r: 1.4 })), { m: "kuruma", x: 0, z: -172, ry: 0.5, r: 2.2, glow: [1, 0.72, 0.38, 16, 1.6] }, ...[-14, -9, 10, 15, -20, 21].map((x, i) => ({ m: "matsu", x, z: -176 - (i % 3) * 4, s: 1.1 + (i % 2) * 0.3 }))],
    music: { k: "box", bpm: 46, root: 62, n: [0, null, 7, null, 9, null, 4, null, 2, null, 7, null, 0, null, null, null], d: 0.3 } },
};

// 夢は広い: 十二の世界は、書いた図面を引きのばして使う(ばらまく物もふやす)
for (const id of FROM) {
  const w = WORLD[id], k = 1.45, L = Math.round((w.L * k) / 24) * 24;
  w.things = w.things.map((t) => (id === "padre" && t.x > 20 ? { ...t, x: t.x + 14, z: t.z + 10 } : { ...t, x: t.x * k, z: t.z * k }));
  w.flats = w.flats.map(([x, z, r, h]) => [x * k, z * k, r * 1.25, h]);
  w.scatter = w.scatter.map((s) => ({ ...s, n: Math.round(s.n * 1.8), face: s.face && s.face.map((v) => v * k) }));
  w.L = L;
}
