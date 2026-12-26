// 星の上に、なにを、どこに置くか。数は種(たね)で決まるので、いつ開いても同じ星になる
"use strict";
const WL = 600, WR = WL / (Math.PI * 2);
const wrap = (v) => v - Math.round(v / WL) * WL;
// 場所: 名前、目印の物、その大きさ、地面の種類(0 土 1 水 2 石だたみ 3 たたみ)、地面の色
const ZONES = [
  { ja: "たたみ", k: 3, c: [0.50, 0.50, 0.24], w: 1.9 },
  { ja: "南の林", lm: "hut2", lj: "きこりの小屋", d: 7, k: 0, c: [0.20, 0.42, 0.16] },
  { ja: "金星", lm: "venera", lj: "探査機", d: 10, k: 0, c: [0.80, 0.40, 0.12] },
  { ja: "霞ヶ浦", lm: "ekrano", lj: "空とぶ船", d: 13, k: 1, c: [0.10, 0.36, 0.44] },
  { ja: "凍った湖", lm: "house", lj: "なべの店", d: 17, k: 0, c: [0.80, 0.86, 0.96] },
  { ja: "荒野", lm: "diner", lj: "ドライブイン", d: 21, k: 0, c: [0.70, 0.36, 0.17] },
  { ja: "宝の海", lm: "takaraship", lj: "宝船", d: 26, k: 1, c: [0.06, 0.22, 0.46] },
  { ja: "飛行場", lm: "bomber", lj: "三角の飛行機", d: 31, k: 2, c: [0.42, 0.50, 0.40] },
  { ja: "クイズの間", lm: "kjsign", lj: "クイズの看板", d: 36, k: 3, c: [0.46, 0.10, 0.20] },
  { ja: "いちょうの丘", lm: "facade", lj: "大きな校舎", d: 42, k: 0, c: [0.80, 0.56, 0.12] },
  { ja: "商店街", lm: "h2", lj: "看板だらけのビル", d: 48, k: 2, c: [0.30, 0.28, 0.40] },
  { ja: "温泉の港", lm: "ship", lj: "いちばん大きな船", d: 52, k: 1, c: [0.24, 0.20, 0.46] },
  { ja: "工場のあと", lm: "old0", lj: "とまった工場", d: 57, k: 2, c: [0.34, 0.33, 0.31] },
];
// 形 : 名前 : 大きさ : 数 : 動き(v 走る、w 歩く)
const T = {
  0: "coin:五円玉:.16:26 star:こんぺいとう:.17:30 pellet:ペレット:.2:12 b_kobosi:起きあがりこぼし:.24:12 kabocha:豆かぼちゃ:.22:16 b_daruma:だるま:.27:10 ic_mango:マンゴー:.26:14 b_hato:はと笛:.3:8 b_inu:犬の張り子:.33:8 b_tora:虎の張り子:.35:8 matryo:入れ子の人形:.36:8 ic_slice:ピザひときれ:.36:8 b_denden:でんでん太鼓:.42:6 tetsubin:鉄びん:.46:5 crate:木箱:.45:6 kbox:紙の箱:.5:6 radio:ラジオ:.55:5 zabuton:ざぶとん:.6:8 stool:丸いす:.62:5 pizza:ピザ:.75:4 pb_1:ねんどのおもちゃ:.4:5 pb_2:ねんどのおもちゃ:.42:5 pb_3:ねんどのおもちゃ:.44:5 pb_8:ねんどのおもちゃ:.5:4 u1:木のおもちゃ:.5:4 u5:木のおもちゃ:.5:4 daikon:大根:.6:6 chabudai:ちゃぶ台:.95:4 bento:お弁当:.85:4 cake:ケーキ:1:3 bogicar:きーの車:.8:3:v tansu:たんす:1.3:3 table:こたつ:1.5:2 tv:テレビ:1.3:2",
  1: "ic_mango:マンゴー:.4:26 matsutake:まつたけ:.45:14 redfl:赤い花:.55:14 weed:草:.5:16 kikikori:きこり:1.5:3:w stump:切り株:1:10 log:丸太:1.2:12 bush0:しげみ:1.2:14 bush1:しげみ:1.1:14 goron:寝ている人:1.4:2 penguin:ペンギン:1.1:7:w rig:やぐら:1.9:3 palm1:やしの木:2.6:12 palm0:やしの木:3:12 tree0:森の木:3.8:12 tree1:森の木:4.2:10 mango:マンゴーの木:5:5",
  2: "ic_slice:ピザひときれ:.7:12 stone:石:.7:20 ic_pizza:ピザ:.8:10 pizza:大きなピザ:1.3:8 grassd:枯れ草:1:16 thermo:温度計:1.7:6 radio2:無線機:1.9:4 rock1:岩:2.2:14 rock0:岩:2.6:14 ktable:観測の机:2.2:4 anemop:風向計:3:5 mato:まと:1.1:6 u3:木のおもちゃ:1.2:5 sancho:山の気象台:5.6:2",
  3: "ic_hasu:はすの花:.6:18 lotus:はす:1.1:26 reed:あし:.9:22 heron0:さぎ:1.4:7:w heron1:さぎ:1.4:7:w drumrow:ドラム缶:1.8:8 scarecrow:かかし:2.4:5 bench:ベンチ:2:5 pillar0:くい:1.9:8 crew_hawk:とびの飛行士:1.7:2:w crew_rooster:おんどりの飛行士:1.7:2:w windsock:ふきながし:3.2:4 jetpart:ジェットの部品:4.4:4 hut:小屋:5:3 trailer:トレーラー:4.6:3 tower:見はり台:6.4:3 drytree:枯れ木:4:7 hangar:格納庫:11.5:1",
  4: "tire:タイヤ:.8:10 shard:氷のかけら:.9:18 fd_imo:いも:.8:8 fd_ika:いか:.8:8 fd_wa:わかさぎ:.8:8 kabocha:かぼちゃ:1.2:12 hoto:ほうとう:2.2:4 nabe:なべ:3:3 bare:はだかの木:2.6:14 pine0:雪の松:4:22 pine1:雪の松:3.6:22 car:車:2.6:4:v irori:いろり:4.4:2 stove:まきストーブ:3.2:3 eater:食べている人:3.2:2 wood0:たきぎ:1.6:8 yakicook:焼く人:2.6:2:w",
  5: "pylon:三角コーン:.9:18 tires:タイヤの山:1.9:9 sage:やぶ:1.4:16 cactus0:サボテン:2:14 cactus1:サボテン:2.1:14 kokeshi:こけしの車:2.6:3:v akabeko:赤べこの車:3.4:3:v ponpon:ぽんぽんの車:4.6:2:v toribogi:鳥の車:3.4:2:v miton:給油の人:2.2:3:w fueler:給油機:2.1:6 firedrum:たき火の缶:2.6:5 ntansu:走るたんす:4.4:2:v starsign:星の看板:5.6:3 arrow:矢の看板:5:3 gas:給油所:7.4:2 stands:観客席:9:3 mesa0:岩山:15:4 mesa1:岩山:18:3 xtree:信号の木:4:3",
  6: "rope:ロープ:1:14 bollard:くい:1.1:14 anchor:いかり:1.6:12 crucible:るつぼ:2:8 float:うき:1.8:14 crate:荷の箱:1.6:14 prow:船の頭:5:3 boiler:ボイラー:5.4:4 canteen:食堂:9.4:3 foundry:鋳物工場:13:3 raiho0:来た人:3.4:3:w ondori:おんどり:3:4:w lboat:小舟:5.4:6:v",
  7: "chock:車輪どめ:1:14 sal_hawk:とびの整備士:2:3:w sal_wagtail:せきれいの整備士:2:3:w sal_rooster:おんどりの整備士:2:3:w kusa:草むら:1.7:18 daikon:大きな大根:2.6:10 kabocha:大きなかぼちゃ:2.8:10 cart:台車:2.8:5:v oflag:旗:2.6:6 cedar0:杉:6.4:18 cedar1:杉:5.6:18 oak0:樫:6.6:12 oak1:樫:7.6:10 btower:管制塔:9.5:2 tunnel:格納のほら穴:17:2 rose:花だん:3.4:5",
  8: "flamp:足もとの灯り:1:14 star:大きな星:1.6:16 kseat:客席のいす:2:26 slab0:答えの台:2:10 coin:金貨:1.5:20 kjdesk:解答席:3:6 gondola:ゴンドラ:3.2:5 seat:操縦席:4.4:3 b_daruma:大だるま:4:5 matryo:大きな人形:5:4 b_denden:大太鼓:6.4:3 ic_ribbon:リボン:2:8 ic_kaizu:星図:2.4:6 cloud0:つくりものの雲:7:6 toysol:おもちゃの兵隊:2.6:6:w",
  9: "ic_ame:あめ:1:18 mato:まと:2:8 noticeboard:掲示板:3.8:4 telescope:望遠鏡:2.6:4 bonsai1:盆栽:4:5 yakisoba:やきそばの屋台:6:3 wataame:わたあめの屋台:6:3 shateki:射的の屋台:6.6:3 arch:お祭りの門:6.6:3 ginkgo0:いちょう:7:24 ginkgobig:大いちょう:13:7 momiji0:もみじ:8:12 momiji1:もみじ:9:12 station:ばしょの札:9:2 wusagi:うさぎ:2.8:4:w",
  10: "ic_poppo:はと:1.2:16 stopsign:止まれ:2:10 lamp:街灯:3.2:14 desk:事務机:5:4 books:本だな:5:5 sofa:ソファ:4:5 safe:金庫:4:5 cabinet:書類だな:5:5 heater:ストーブ:3.4:4 chair:いす:2.2:9 arm:ひじかけいす:3.2:4 boxes:箱の山:4.6:6 shelter:停留所:4.4:4 tram:都電:13:2:v h3:商店:20:4 h0:商店:23:4 h1:商店:25:4 h6:商店:28:3",
  11: "kinoko:きのこ:2.6:10 bitt:つなぎ石:2:12 shell:砲弾:3.6:14 vendw:自販機:3.6:6 vendr:自販機:3.6:6 dials:計器:3:6 matsu:松:9:10 booth:切符売り場:6:3 swan:白鳥の舟:6:6:v gturret:砲塔:17:3 m_okami:おかみ:2.6:2:w m_mid1:なかい:2.2:3:w m_small1:小さい人:1.7:3:w mise:みやげ屋:26:3 omiyage:みやげ屋:29:3 gamecen:ゲームセンター:33:2 ryokan:温泉旅館:40:2",
  12: "pipes:配管:7:12 pole:鉄塔:10:9 weed:草:2.2:20 padre:工場の門:12:4 crate:コンテナ:6:14 firedrum:ドラム缶:4:12 tires:タイヤの山:6:10 old0:工場:34:3 foundry:工場:28:3 hangar:倉庫:30:2",
};
const RIDE = /^(kikikori|penguin|heron|crew|sal_|yakicook|miton|raiho|ondori|toysol|wusagi|m_)/;
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeWorld(M) {
  // 目印の小さい順に、はじまりの場所から近い順
  const home = [300, 300], slots = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) slots.push([75 + 150 * i, (100 + 200 * j + (i % 2) * 100) % WL]);
  slots.sort((a, b) => Math.hypot(wrap(a[0] - 300), wrap(a[1] - 300)) - Math.hypot(wrap(b[0] - 300), wrap(b[1] - 300)));
  ZONES.forEach((z, i) => { [z.x, z.z] = i ? slots[i - 1] : home; });
  const O = [], R = rng(1987), size = (m, d) => { const e = [0, 1, 2].map((i) => m.hi[i] - m.lo[i]), x = Math.max(...e); return d / Math.cbrt(e.map((v) => Math.max(v, x * 0.35)).reduce((a, b) => a * b, 1)); };
  const add = (m, ja, d, x, z, r, zn, mv) => { const q = M[m], s = size(q, d), o = { i: O.length, m, ja, d, s, x: ((x % WL) + WL) % WL, z: ((z % WL) + WL) % WL, y: 0, r, zn, bx: ((q.hi[0] - q.lo[0]) / 2) * s, bz: ((q.hi[2] - q.lo[2]) / 2) * s, cx: ((q.hi[0] + q.lo[0]) / 2) * s, cz: ((q.hi[2] + q.lo[2]) / 2) * s, h: q.hi[1] * s, y0: q.lo[1] < -0.45 ? -q.lo[1] * s * (/ship|ekrano/.test(m) ? 0.75 : 0.96) : 0, col: q.col, ride: RIDE.test(m), live: 1 }; o.ax = o.x; o.az = o.z; o.ar = r; if (mv) { o.mv = mv; o.ph = R() * 6.28; o.R = mv === "v" ? 0 : d * 2.4; } O.push(o); return o; };
  const cell = new Map(), CK = 12, key = (a, b) => ((a % 50) + 50) % 50 * 50 + ((b % 50) + 50) % 50, free = (x, z, r) => { const n = Math.ceil((r + 34) / CK), a = Math.floor(x / CK), b = Math.floor(z / CK); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const o of cell.get(key(a + i, b + j)) || []) if (Math.hypot(wrap(o.x - x), wrap(o.z - z)) < r + o.rr) return false; return true; }, mark = (o, r) => { o.rr = r; const k = key(Math.floor(o.x / CK), Math.floor(o.z / CK)); (cell.get(k) || cell.set(k, []).get(k)).push(o); };
  ZONES.forEach((z, i) => { if (!i) return; const o = add(z.lm, z.lj, z.d, z.x, z.z, [0.5, 0.3, 0.7, 0.2, -0.2, 0.6, 0.8, -0.1, 0, 0.15, 0.9, -0.25][i - 1], i); o.lm = i; z.o = o; mark(o, Math.hypot(o.bx, o.bz) * 0.82); });
  const L = []; for (const i in T) for (const e of T[i].split(" ")) { const [m, ja, d, n, mv] = e.split(":"); L.push([+i, m, ja, +d, Math.round(+n * (mv ? 1.3 : +d < 6 ? 1.75 : +d < 12 ? 1.3 : 1)), mv]); } L.sort((a, b) => b[3] - a[3]);
  for (const [i, m, ja, d, n, mv] of L) {
    const z = ZONES[i], rad = i ? 74 : 17; let left = n, tries = 0;
    while (left > 0 && tries++ < 90) {
      const big = d > 5, a = R() * 6.28, q = i ? (big ? 0.35 + 0.65 * Math.sqrt(R()) : 0.12 + 0.88 * R() ** 0.8) : 0.14 + 0.86 * Math.sqrt(R()), cx = z.x + Math.cos(a) * rad * q, cz = z.z + Math.sin(a) * rad * q;
      if (mv) { const o = add(m, ja, d, cx, cz, R() * 6.28, i, mv); if (mv === "v") { o.R = d * (4 + R() * 3); o.sp = 0.8 + R() * 0.5; } left--; continue; }
      const g = big ? 1 : Math.min(left, 3 + (R() * 7 | 0)), pat = R() * 4 | 0, st = d * 1.55, a0 = R() * 6.28, w = Math.ceil(Math.sqrt(g)); let put = 0;
      for (let k = 0; k < g; k++) { let u = 0, v = 0, r = R() * 6.28; if (g > 1) { if (pat === 0) { const t = (k / g) * 6.283, rr = Math.max(st, (st * g) / 6.283); u = Math.cos(t) * rr; v = Math.sin(t) * rr; r = -t + 1.57; } else if (pat === 1) { u = (k - g / 2) * st; r = a0; } else if (pat === 2) { u = (k % w) * st; v = (k / w | 0) * st; r = a0; } else { u = (R() - 0.5) * st * g * 0.7; v = (R() - 0.5) * st * g * 0.7; } } const X = cx + u * Math.cos(a0) - v * Math.sin(a0), Z = cz + u * Math.sin(a0) + v * Math.cos(a0), fr = d * (big ? 0.72 : 0.56); if (!free(X, Z, fr)) continue; mark(add(m, ja, d, X, Z, pat === 1 || pat === 2 ? -a0 : r, i), fr); put++; }
      left -= put;
    }
  }
  // はじめの一歩で、すぐのみこめるように
  for (let i = 0; i < 9; i++) if (free(300 + Math.sin(i * 0.5) * 0.3, 298.9 - i * 0.55, 0.1)) mark(add("star", "こんぺいとう", 0.17, 300 + Math.sin(i * 0.5) * 0.3, 298.9 - i * 0.55, i, 0), 0.1); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, x = 300 + Math.cos(a) * 2, z = 300 + Math.sin(a) * 2; if (free(x, z, 0.1)) mark(add("coin", "五円玉", 0.16, x, z, -a, 0), 0.1); }
  // かくれたぴーを、一つの場所に一匹
  ZONES.forEach((z, i) => { for (let t = 0; t < 80; t++) { const a = R() * 6.28, q = i ? 30 + R() * 40 : 13; const x = z.x + Math.cos(a) * q, w = z.z + Math.sin(a) * q; if (free(x, w, 1) || t === 79) { const o = add("pi", "ぴー", [0.3, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2][i], x, w, a, i, "w"); o.ride = o.pi = true; break; } } });
  return O;
}
if (typeof module !== "undefined") module.exports = { makeWorld, ZONES, WL, wrap };
