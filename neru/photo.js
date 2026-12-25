// 写真とアルバム、それから、各断片にかくれているぴー
"use strict";
const PNAME = { lake: "凍った湖", haihei: "廃兵院", kasumi: "霞ヶ浦", banana: "南極", suzuki: "鈴木商店", takarabune: "宝舟", noroi: "野犬", padre: "ぱーでれ", kinsei: "金星", bomber: "ボマー", keiji: "形而", nagato: "長門" };
const SUBOF = { haihei_hall: "haihei", haihei_roof: "haihei", kasumi_hangar: "kasumi", nagato_kansen: "nagato", suzuki_shop: "suzuki" };
const sE = (id, h = 1.2) => () => { const e = find(id); return e && !e.hide ? [e.x, e.y, e.h + h] : null; }, sP = (x, y, h, i = 0) => () => { const p = G.places[i]; return p ? [p.x + x, p.y + y, h] : null; }, sN = (re, h) => () => { const l = G.ents.filter((e) => re.test(e.s || "") && !e.hide && dist(e, P) < 420).sort((a, b) => dist(a, P) - dist(b, P)); return l[0] ? [l[0].x, l[0].y, l[0].h + h] : null; }, sFar = (yaw, pit) => () => "far" + yaw + "," + pit;
// 撮りたくなる三枚(名前、どこにあるか)
const SUB = {
  lake: [["ふじさん", sFar(0, 0.12)], ["ほうとうの鍋", sE("pot", 1.4)], ["古い車", sE("car", 0.8)]],
  haihei: [["入り口の門", sP(288, 520, 3)], ["ひとりで走る車椅子", sE("racer1", 1)], ["歩く松葉杖", sE("crutches", 1.4)]],
  kasumi: [["とぶ船", sP(560, 122, 2)], ["さぎ", sN(/^@sagi/, 1.4)], ["かかし", sP(70, 170, 1.6, 1)]],
  banana: [["きこり", sE("kikori", 1.4)], ["カメラのききこり", sE("kikikori", 1.4)], ["ペンギン", sN(/fg_shore2/, 1)]],
  suzuki: [["大きな看板", sP(640, 215, 4)], ["都電", sE("tram", 2)], ["すきとおる筒", sE("tube", 1.6)]],
  takarabune: [["宝の帆", sP(182, 340, 4)], ["輪のある月", sFar(-0.15, 0.3)], ["火の小屋", sP(178, 196, 2)]],
  noroi: [["ぽんぽんカー", sE("ponpon", 1.4)], ["みとん", sE("miton", 1.6)], ["車箪笥", sE("tansu", 1.4)]],
  padre: [["ぱーでれ", sE("padre", 3)], ["だるま", sE("b_daruma", 0.7)], ["こわれた機関車", sE("pb_10", 0.7)]],
  kinsei: [["空から来た窯", sE("venera", 1.8)], ["きこり", sE("kiko", 1.4)], ["山の気象台", sP(171, 100, 3)]],
  bomber: [["銀の機体", sE("bomber", 1.4)], ["旗", sE("flag", 2)], ["帽子の三人", sE("crew2", 1.2)]],
  keiji: [["大きな看板", sP(384, 226, 5.4)], ["鉄瓶", sE("g_t", 1.6)], ["ごろん", sE("goron", 1.6)]],
  nagato: [["スワンボート", sE("swan", 1.6)], ["旅館", sP(1185, 340, 5)], ["みやげ屋", sP(656, 340, 4)]],
};
let PH = []; try { PH = JSON.parse(localStorage.getItem(SAVE + "_ph") || "[]"); } catch (e) { /* その回かぎり */ }
const phSave = () => { for (;;) { try { localStorage.setItem(SAVE + "_ph", JSON.stringify(PH)); return; } catch (e) { const i = PH.findIndex((p) => !p.g.length); if (i >= 0) PH.splice(i, 1); else if (PH.length) PH.shift(); else return; } } };
const sceneOf = () => SUBOF[G.id] || G.id;
function inFrame(q) { // 枠の中に、ちゃんと入っているか
  if (!q) return false; if (typeof q === "string") { const [y, p] = q.slice(3).split(",").map(Number), a = Math.atan2(Math.sin(cam.yaw - y), Math.cos(cam.yaw - y)); return Math.abs(a) < (tall() ? 0.3 : 0.5) && cam.p < p + 0.12; }
  const s = E.project(X3(P.x + wd(q[0], P.x, 0)), q[2], Z3(P.y + wd(q[1], P.y, 1)), [X3(cam.x), 0, Z3(cam.y)], 0); if (!s) return false; const u = s[0] / innerWidth, v = s[1] / innerHeight; return u > 0.12 && u < 0.88 && v > 0.12 && v < 0.8 && Math.hypot(wd(q[0], cam.x, 0), wd(q[1], cam.y, 1)) < 560;
}
const framed = () => (G.id === sceneOf() ? (SUB[G.id] || []).map((s, i) => (inFrame(s[1]()) ? i : -1)).filter((i) => i >= 0) : []);
function photo(on) { if (on) { if (!isFree() || P.air || !G.sc || /saigo|owari/.test(G.id)) return; G.path = null; G.ph = 1; G.phz = cam.zm || 1; P.vx = P.vy = 0; P.dir = 0; Snd.play("clack"); } else { if (!G.ph) return; G.ph = 0; cam.zm = G.phz; cam.reset = true; if (Math.abs(cam.ty) > 0.6) cam.ty = Math.atan2(Math.sin(cam.ty), Math.cos(cam.ty)); for (const k in key) key[k] = 0; } document.body.classList.toggle("ph", !!G.ph); $("ph").hidden = !G.ph; }
function phTick(dt) { if (!G.ph) return; const x = (key.r ? 1 : 0) - (key.l ? 1 : 0) + gp.x, y = (key.d ? 1 : 0) - (key.u ? 1 : 0) + gp.y; if (x || y) camTurn(x * dt * 1.6, y * dt * 0.9); const got_ = new Set(PH.filter((p) => p.s === sceneOf()).flatMap((p) => p.g)), f = framed(), n = f.filter((i) => !got_.has(i)), t = n.length ? "★ " + n.map((i) => SUB[G.id][i][0]).join("・") : f.length ? f.map((i) => SUB[G.id][i][0]).join("・") : ""; if ($("phT").textContent !== t) $("phT").textContent = t; }
function shoot() {
  if (!G.ph || G.t < (G.sht || 0)) return; G.sht = G.t + 0.5; const sc = sceneOf(), old = new Set(PH.filter((p) => p.s === sc).flatMap((p) => p.g)), g = framed(), hp = G.hpE && !G.hpE.hide && dist(G.hpE, P) < 190 && inFrame([G.hpE.x, G.hpE.y, G.hpE.h + 0.6]); draw(); const cv = $("c"), W_ = cv.width, H_ = cv.height, x = W_ * 0.06, y = H_ * 0.08, w = W_ * 0.88, h = H_ * 0.75, o = document.createElement("canvas"), k = Math.min(1, 480 / Math.max(w, h)); o.width = Math.round(w * k); o.height = Math.round(h * k); o.getContext("2d").drawImage(cv, x, y, w, h, 0, 0, o.width, o.height);
  PH.push({ s: sc, d: o.toDataURL("image/jpeg", 0.8), g }); while (PH.length > 60) { const i = PH.findIndex((p) => !p.g.length); PH.splice(i < 0 ? 0 : i, 1); } phSave(); Snd.play("shutter"); flash([1, 1, 1], 0.8); const nw = g.filter((i) => !old.has(i)); if (nw.length) { Snd.play("chime"); if (old.size + nw.length === 3) { Snd.play("clap"); setF("ph_" + sc); } } if (hp) hpFound();
}
function album(on) {
  const A = $("alb"); if (!on) { A.hidden = true; return; } const L = $("albL"); L.innerHTML = ""; for (const s of ORDER) { const ps = PH.filter((p) => p.s === s), sec = document.createElement("section"), hp = !!st.flags["hp_" + s], seen = ps.length || gotOf(s) || hp; sec.innerHTML = `<h2><span>${seen ? PNAME[s] : "？？？"}</span><span>${hp ? "ぴー みつけた" : ""}</span></h2>`; const r = document.createElement("div"); r.className = "pr"; SUB[s].forEach(([n], i) => { const p = [...ps].reverse().find((q) => q.g.includes(i)), f = document.createElement("figure"), d = document.createElement("div"); if (p) d.style.backgroundImage = `url(${p.d})`; else d.textContent = "？"; const c = document.createElement("figcaption"); c.textContent = p || seen ? n : "？"; f.append(d, c); r.append(f); }); sec.append(r); L.append(sec); }
  if (PH.length) { const sec = document.createElement("section"); sec.innerHTML = "<h2><span>とった写真</span><span>さわると保存</span></h2>"; const r = document.createElement("div"); r.className = "fr2"; [...PH].reverse().forEach((p, i) => { const a = document.createElement("a"); a.href = p.d; a.download = `bogidachi-${PH.length - i}.jpg`; a.style.backgroundImage = `url(${p.d})`; a.setAttribute("aria-label", PNAME[p.s] || "写真"); r.append(a); }); sec.append(r); L.append(sec); } A.hidden = false; A.scrollTop = 0;
}

// ---- かくれているぴー。みつけると、部屋に来る ----
const HP = { lake: [446, 520, 0], haihei: [60, 240, 0], kasumi: () => { const a = EK(-17.5, -0.3); return [a[0], a[1], 2.35]; }, banana: () => [G.places[1].x - G.o[0] + 60, G.places[1].y - G.o[1] + 438, 0], suzuki: [30, 500, 0], takarabune: [882, 120, 0], noroi: [884, 200, 0], padre: [30, 300, 0], kinsei: [16, 60, 0], bomber: [1140, 240, 0], keiji: [600, 196, 0], nagato: [44, 440, 0] };
function hpFound() { const e = G.hpE; if (!e || e.hide || e.done) return; e.done = 1; setF("hp_" + G.id); Snd.play("pi"); say(e, "どけ", 1); e.vh = 6; burst(e.x, e.y, 0.6, { n: 20, v: 3, c: [1, 0.7, 0.8] }); const t0 = G.t; e.upd = (q, dt) => { if (G.t - t0 > 0.8) { q.x += 190 * dt * (q.x > P.x ? 1 : -1); q.hop = Math.abs(Math.sin(G.t * 14)) * 0.3; } if (G.t - t0 > 3.4) { q.hide = 1; q.upd = null; } }; Snd.play("chime"); }
for (const id of FROM) wrapEnter(id, () => { G.hpE = null; if (st.flags["hp_" + id]) return; let q = HP[id]; if (typeof q === "function") q = q(); const p = R0(q[0], q[1]); G.hpE = ent({ s: "@pi_walk", id: "hpi", cell: [8, 18, 48, 30], x: p.x, y: p.y, h: q[2], reach: 40, mark: q[2] + 1.6, sc: 1, fn: () => hpFound(), upd: (e) => { e.ro = Math.sin(G.t * 1.6) * 0.05; if (Math.random() < 0.004) { e.vh = 2; if (dist(e, P) < 260) Snd.play("voice", 64); } } }); });
addMap("nagato", { "@pi_walk": { m: "pi", turn: 1 } });
wrapEnter("yume", () => { FROM.filter((w) => st.flags["hp_" + w]).forEach((w, i) => { const a = i * 0.52 + 2.6; ent({ s: "@pi_walk", cell: [8, 18, 48, 30], x: Math.cos(a) * 128, y: 30 + Math.sin(a) * 74, sc: 0.62, upd: wander(16, 14), come: 1, touch: (e) => { e.vh = 3; Snd.play("voice", 66); } }); }); });
