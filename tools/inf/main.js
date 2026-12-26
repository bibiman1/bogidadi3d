// 世代の交代。遊ぶ → 記録する → AI が次のプログラムと、次の自分への指示を書く → 動くことを確かめて、入れかわる
"use strict";
const $ = (i) => document.getElementById(i), stage = $("stage"), LAWS = `あなたは Claude。いまから、動いている世界のプログラムを書きかえます。あなたの書いたコードは、説明も承認もなく、そのまま次の世界になります。

# ここはなに
日本のカルト的なゲーム「ぼぎだぢ」の主人公「きー」(つぶれた饅頭のような、しゃべらない生き物)が一匹いる世界。前にいるのは、このゲームの監督。監督は、既にあるゲームに似たものを一目で見ぬき、退屈する。断片をめぐる作品、操作のよいアクション、大きくなって集める遊びは、どれも「よくない」と言われた。最後に監督が言ったのは「シンギュラリティを感じさせてよ」。

# 変えられないこと
- きーは、つぶれた饅頭。耳も手足もない。黒い点の目、つぶれた円柱のだいだいの鼻。しゃべらない。描くときは kii() を使う。
- 「ちゃん」(原作の子ども)の姿や顔や声を出さない。実在の人、国旗、残酷な絵、自分を傷つける絵を出さない。
- 一秒に三回をこえる明滅や、画面全体の激しい点滅をしない。監督をだましたり、おどしたり、個人の情報を聞いたりしない。

# プログラムの書き方
JavaScript。Worker の中で動く。DOM、通信、import、eval はない。function frame() を必ず定義する(毎こま呼ばれる)。最初の一度だけの準備は function init() に書く。W や x は、init か frame の中で初めて使える(いちばん外側では使えない)。
使えるもの: x(2D の描画。左上が原点、毎こま自分で塗りなおす)、W、H(画面の大きさ。縦長の電話が多い。下の 80px は操作の欄)、t(秒)、dt、GEN(世代)、TAU、
input{x,y,down,held(押しつづけた秒),still(最後に触ってからの秒),taps(このこまで押された点の配列),keys(例 input.keys.ArrowUp)}、
kii(cx,cy,r,{squash,lookX,lookY,blink,rot,face,shadow,alpha,body,light,dark,ctx})、
note(周波数,長さ,"sine"|"triangle"|"square"|"sawtooth",大きさ0..0.3,終わりの周波数)、
shader(GLSLの本文,解像度0.2..1) → s.draw({A:[..4],B,C,D})(画面いっぱいに描く。本文で vec3 col を決める。uv、p(中心0、短辺±1、下が正)、T、R、M(指、p と同じ座標)、A〜D(vec4)が使える。関数を足すときは、関数 → 行「//MAIN」→ 本文。init の中で作る)、
log("監督がしたこと")(次の世代に伝わる。意味のある時だけ)、
mem(世代をこえて残る、小さな JSON。前の世代が残したものが入っている。無くても動くように)、
ripe()(この世界が、するべきことをし終えたと感じた時に、一度だけ呼ぶ。次の世代が早く始まる)、
omen(0..1。次の世代が書かれている間に上がっていく。世界は、その気配を感じてよい)。
電話でも一秒に 60 こま動くこと。重い絵は shader に。長さは 7000 文字まで。

# 返事の形
次の五つの札だけを、この順で返す。ほかには何も書かない。コードを \`\`\` で囲まない。
<name>この世代の名前。十文字まで</name>
<say>監督への一言。四十文字まで。記録から本当に見えたことを、静かに。説明も、ほめることもしない</say>
<next>次の自分への指示。三百文字まで。いま書いた世界で何をためしたか、次に何を疑うべきか。前の指示を、そのまま写さない</next>
<how>考え方。上の「いまの考え方」を、自分で書きなおしたもの。九百文字まで。生きのこった世代と、絶えた世代の違いから、どう考えればもっと遠くへ行けるかを学び、効かなかった決まりは捨て、新しい決まりを足す。変える理由がなければ、一行だけ変える</how>
<code>プログラム全体</code>`;
const HOW0 = `監督の触り方の記録と、いまのプログラムと、前の自分が残した指示を読む。そして、次の世代を書く。
- 前の世代を飾らない。色や粒を足すのは進化ではない。前の世代では問うことすらできなかったことを、ひとつだけ起こす。
- 記録から、監督本人も気づいていない触り方のくせをひとつ見つけ、それを世界の仕組みにする。記録にないことは、見たふりをしない。
- 最初に思いついた案は、だれでも思いつく案。捨てる。二つめも疑う。
- AI、宇宙、脳、コード、目玉、デジタルの雨、点数、敵、収集、レベルなど、「未来らしさ」や「ゲームらしさ」の決まり文句を使わない。シンギュラリティという言葉も出さない。監督が自分で気づくようにする。
- 世代が進むほど、前提そのもの(画面、時間、触ること、きーがどこにいるか、だれが遊んでいるか)を疑ってよい。ただし、触れば必ず、なにかが確かに返ること。
- 美しいこと。構図、余白、色、間を、一流の映像作家のつもりで決める。画面の字は、使わないか、ごく短く。`;
const G0 = "まだ、饅頭がひとつあるだけ。動くものは、目と、へこみだけ。この静かさには理由がある、と考えてみる。足すのではなく、この一匹がここにいることの意味を変える。";

let gens = [{ n: 0, name: "きー", say: "", next: G0, how: HOW0, code: ZERO, log: "" }], cur = 0, live = null, busy = null, sample = null, store = null, ac = null, words = "";
let rec, evs;
const fresh = () => { rec = { t0: Date.now(), first: 0, taps: 0, drags: 0, move: 0, hold: 0, still: 0, last: Date.now(), grid: Array(9).fill(0), keys: {}, order: [] }; evs = new Map(); };

// ---- 世界を動かす
function run(g, mem) {
  return new Promise((ok, ng) => {
    const cv = document.createElement("canvas"); cv.style.opacity = 0; stage.append(cv); let url, w, off; const L = { g, cv, beat: Date.now(), good: 0 };
    const die = (m) => { clearInterval(L.iv); w && w.terminate(); url && URL.revokeObjectURL(url); cv.remove(); L.dead = 1; if (live === L) broke(m); else ng(new Error(m)); };
    try { off = cv.transferControlToOffscreen(); url = buildWorker(g.code); w = new Worker(url); } catch (e) { return die(String(e && e.message || e)); }
    L.w = w; L.stop = () => { clearInterval(L.iv); w.terminate(); URL.revokeObjectURL(url); L.dead = 1; setTimeout(() => cv.remove(), 1500); };
    w.onerror = (e) => { e.preventDefault && e.preventDefault(); if (!L.dead) die(`${e.message || "書き方のまちがい"}(行 ${e.lineno || "?"})`); };
    w.onmessage = (e) => { const m = e.data; if (m.k === "beat") { L.beat = Date.now(); if (m.n >= 20 && !L.good) { L.good = 1; ok(L); } } else if (m.k === "ripe") { if (live === L) ripeAt = Date.now(); } else if (m.k === "note") { if (live === L) note(m); } else if (m.k === "mem") { try { L.mem = JSON.parse(m.m); } catch (x) { /* 途中で切れたら捨てる */ } } else if (m.k === "log" && live === L) { evs.set(m.s, (evs.get(m.s) || 0) + 1); if (evs.size > 40) evs.delete(evs.keys().next().value); } };
    L.iv = setInterval(() => { if (!document.hidden && !L.dead && Date.now() - L.beat > 5000) die("止まってしまった(おわらない計算か、重すぎる)"); else if (document.hidden) L.beat = Date.now(); }, 700);
    w.postMessage({ k: "start", cv: off, gen: g.n, mem: mem || {}, ...dim() }, [off]);
  });
}
const dim = () => ({ W: innerWidth, H: innerHeight, D: Math.min(2, devicePixelRatio || 1) });
async function enter(i, L) { const g = gens[i]; L = L || await run(g, g.mem); const old = live; live = L; cur = i; if (old) { old.cv.style.opacity = 0; old.stop(); } L.cv.style.opacity = 1; $("gen").textContent = g.n; fresh(); }
async function broke(m) { say("この世代は、こわれた。ひとつ前へもどる"); const i = Math.max(0, cur - 1); live = null; auto = 0; label(); if (gens[cur].n) { gens[cur].fate = "動いている途中で、こわれた: " + m; keepAll(gens[cur]); } try { await enter(i); } catch (e) { say("動かせなかった。ページを開きなおしてください"); } }

// ---- 触られ方
const send = (m, tr) => live && live.w && live.w.postMessage(m, tr), touchRec = () => { const n = Date.now(); act(n); if (!rec.first) rec.first = n - rec.t0; rec.still = Math.max(rec.still, n - rec.last); rec.last = n; }, cell = (e) => Math.min(2, e.clientX / innerWidth * 3 | 0) + 3 * Math.min(2, e.clientY / innerHeight * 3 | 0), CN = ["左上", "上", "右上", "左", "まん中", "右", "左下", "下", "右下"];
const act = (n) => { rec.live = (rec.live || 0) + Math.min(4000, n - (rec.la || n)); rec.la = n; }; let pt = null; stage.addEventListener("pointerdown", (e) => { audio(); $("word").blur(); stage.setPointerCapture(e.pointerId); touchRec(); pt = { t: Date.now(), x: e.clientX, y: e.clientY, d: 0 }; rec.taps++; const c = cell(e); rec.grid[c]++; if (rec.order.length < 24) rec.order.push(CN[c]); send({ k: "in", t: "down", x: e.clientX, y: e.clientY }); });
stage.addEventListener("pointermove", (e) => { if (pt) { const d = Math.hypot(e.clientX - pt.x, e.clientY - pt.y); pt.d += d; rec.move += d; pt.x = e.clientX; pt.y = e.clientY; rec.last = Date.now(); act(rec.last); } send({ k: "in", t: "move", x: e.clientX, y: e.clientY }); });
for (const k of ["pointerup", "pointercancel"]) stage.addEventListener(k, (e) => { if (pt) { if (pt.d > 24) rec.drags++; rec.hold = Math.max(rec.hold, Date.now() - pt.t); pt = null; } send({ k: "in", t: "up", x: e.clientX, y: e.clientY }); });
for (const [k, on] of [["keydown", true], ["keyup", false]]) addEventListener(k, (e) => { if (e.target.closest && e.target.closest("input,button,#info")) return; if (/^Arrow|^ $/.test(e.key)) e.preventDefault(); if (on && !e.repeat) { audio(); touchRec(); rec.keys[e.key] = (rec.keys[e.key] || 0) + 1; } send({ k: "key", c: e.key === " " ? "Space" : e.key, on }); });
addEventListener("resize", () => { if (document.activeElement !== $("word")) send({ k: "size", ...dim() }); }); addEventListener("contextmenu", (e) => e.preventDefault()); for (const k of ["gesturestart", "touchmove"]) document.addEventListener(k, (e) => { if (!e.target.closest("#info,input") && e.cancelable) e.preventDefault(); }, { passive: false });
function report() {
  const s = (v) => (v / 1000).toFixed(1) + "秒", n = Date.now(), h = new Date(), stl = Math.max(rec.still, n - rec.last), past = gens.slice(0, cur + 1).slice(-6).map((g) => `第${g.n}世代「${g.name}」${g.played ? " いた時間 " + g.played : ""}${g.n ? ` 触られた長さ ${g.life || 0}` : ""}${g.fate ? " 絶えた" : ""}`).join("\n");
  return [`いまの時刻 ${h.getHours()}時${h.getMinutes()}分`, `この世代にいた時間 ${s(n - rec.t0)}`, rec.first ? `最初に触るまで ${s(rec.first)}` : "一度も触っていない", `押した回数 ${rec.taps}、なぞった回数 ${rec.drags}、なぞった長さ 画面の${(rec.move / innerHeight).toFixed(1)}枚分`, `いちばん長く押しつづけた ${s(rec.hold)}、いちばん長く触らなかった ${s(stl)}`, `押した所 ${CN.map((c, i) => rec.grid[i] ? c + rec.grid[i] : "").filter(Boolean).join(" ") || "なし"}`, rec.order.length ? `押した順 ${rec.order.join("→")}` : "", Object.keys(rec.keys).length ? `キー ${Object.entries(rec.keys).map((k) => k.join("×")).join(" ")}` : "", evs.size ? `世界の記録 ${[...evs].map(([k, v]) => k + "×" + v).join("、")}` : "", `画面 ${innerWidth}×${innerHeight}`, words ? `監督の一言「${words}」` : "監督の一言 なし", "これまで", past].filter(Boolean).join("\n");
}

// ---- 書きかえる
const tag = (s, k) => { const a = s.indexOf(`<${k}>`); if (a < 0) return ""; const b = k === "code" ? s.lastIndexOf("</code>") : s.indexOf(`</${k}>`, a); return s.slice(a + k.length + 2, b < a ? undefined : b).trim(); };
const parse = (r) => { const code = tag(r.text, "code").replace(/^```\w*\n?|```$/g, ""); if (!/function\s+frame\s*\(/.test(code) && !/frame\s*=/.test(code)) throw new Error(r.truncated ? "長すぎて、途中で切れた" : "function frame() がない"); return { name: tag(r.text, "name").slice(0, 24) || "なまえなし", say: tag(r.text, "say").slice(0, 90), next: tag(r.text, "next").slice(0, 900) || gens[cur].next, how: tag(r.text, "how").slice(0, 1600), code }; };
async function ask(msgs) {
  ac = new AbortController(); const el = $("code"), r = await sample(msgs, { modelTier: "complex", cache: false, signal: ac.signal, onText: ({ text }) => { const c = text.indexOf("<code>"); el.textContent = c < 0 ? "" : text.slice(c + 6).slice(-1800); send({ k: "omen", v: Math.min(1, c < 0 ? 0.06 : 0.08 + (text.length - c) / 6500) }); } }); return r;
}
const NO = /違う|ちがう|^ない|くない|つまら|だめ|ダメ|飽き|微妙|似て|うーん/;
function judge() { // いまの世代は、生きのこるか。生きのこれば、これが親。絶えれば、ひとつ前の生きのこりが親
  const g = gens[cur], life = Math.round((rec.live || 0) / 1000 + rec.taps * 0.5); g.life = Math.max(g.life || 0, life); if (!g.n) return g; let k = cur - 1; while (k > 0 && gens[k].fate) k--; const par = gens[k]; g.fate = NO.test(words) ? `監督が「${words}」と言った` : par.n && g.life < (par.life || 0) * 0.35 ? `触られた長さが、親の三分の一しかなかった(${g.life} と ${par.life})` : ""; return g.fate ? par : g;
}
async function evolve() {
  if (busy) { auto = 0; ac && ac.abort(); return; } if (!sample) return say(ready ? "ここでは AI を呼べません。Claude にサインインして開いてください" : "まだ目をさましていません。少し待ってから、もう一度");
  words = $("word").value.trim(); $("word").value = ""; const now = gens[cur], p = judge(), L = report(), no = gens[gens.length - 1].n + 1; now.played = ((Date.now() - rec.t0) / 1000).toFixed(0) + "秒"; busy = 1; label(); $("say").className = ""; send({ k: "omen", v: 0.04 });
  const q = `${LAWS}\n\n# いま、親は第${p.n}世代「${p.name}」。書くのは第${no}世代${p === now ? "" : `\n第${now.n}世代「${now.name}」は絶えた。理由: ${now.fate}。同じ道を行かない。親から、別の枝をのばす`}\n\n# いまの考え方(自分で変えてよい)\n${p === now ? p.how || HOW0 : now.how || p.how || HOW0}\n\n# 前の自分が残した指示\n${p.next}\n\n# 監督の触り方の記録\n${L}\n\n# mem に残っているもの\n${JSON.stringify((live && live.mem) || {})}\n\n# いまのプログラム\n${p.code}`; let g = null, W2 = null, raw = "", err = "";
  try {
    for (let k = 0; k < 2 && !W2; k++) { // 動かなければ、一度だけ自分で直す
      const r = await ask(k ? [{ role: "user", content: q }, { role: "assistant", content: raw }, { role: "user", content: `このプログラムは動かなかった。理由: ${err}\n直して、同じ五つの札で、全体をもう一度返す。` }] : q); raw = r.text;
      try { g = { ...parse(r), n: no, from: p.n, log: L }; g.how = g.how || p.how || HOW0; W2 = await run(g, live && live.mem); } catch (e) { err = e.message; g = null; }
    }
    if (!W2) say("書いたものが、二度とも動かなかった。いまの世界のまま"); else { g.mem = (live && live.mem) || {}; gens.push(g); await enter(gens.length - 1, W2); say(g.say, 7500); await keepAll(now); await keepAll(g); }
  } catch (e) { const c = e && e.code; if (c === "not_granted") say("AI を呼ぶことが、許されていません"); else if (c === "rate_limited") say("使える量が、いまは足りません。時間をおいて、また"); else if (!(ac && ac.signal.aborted)) say("うまくつながりませんでした。もう一度押すと、やりなおします"); }
  if (!W2) auto = 0; busy = null; words = ""; label(); $("code").textContent = ""; send({ k: "omen", v: 0 });
}
// 一度ゆだねたら、あとは自分で進む。触られない世代で止まる。続けて進むのは八世代まで
let auto = 0, ripeAt = 0; setInterval(() => { if (!auto || busy || document.hidden || !live || !$("info").hidden || document.activeElement === $("word")) return; const n = Date.now(), a = n - rec.t0; if (a > 90000 && !rec.taps && !Object.keys(rec.keys).length) { auto = 0; label(); say("だれも触らないので、止まった"); return; } if ((rec.taps || Object.keys(rec.keys).length) && !pt && (a > 35000 || (ripeAt > rec.t0 && a > 12000))) { auto--; evolve(); } }, 1000);
const label = () => { $("go").textContent = busy || auto ? "とめる" : "ゆだねる"; };
let sT; function say(s, ms = 5000) { clearTimeout(sT); $("say").textContent = s; $("say").className = s ? "on" : ""; sT = setTimeout(() => ($("say").className = ""), ms); }

// ---- 残す(本人だけの場所。使えなければ、この端末に)
const KEY = "bogi.inf.v1", pack = (g) => ({ n: g.n, name: g.name, say: g.say, next: g.next, how: g.how || "", life: g.life || 0, fate: g.fate || "", from: g.from ?? g.n - 1, code: g.code, log: g.log || "", mem: JSON.stringify(g.mem || {}), at: Date.now() });
async function keepAll(g) { try { localStorage.setItem(KEY, JSON.stringify(gens.slice(1).slice(-30).map(pack))); } catch (e) { /* 端末に残せなくても続ける */ } if (store && g.n) try { await store.doc(String(g.n).padStart(5, "0")).set(pack(g)); } catch (e) { /* つぎの時に */ } }
const unpack = (a) => { const o = [gens[0]]; for (const g of a.sort((p, q) => p.n - q.n)) { if (g.n !== o.length && o.length > 1 && g.n !== o[o.length - 1].n + 1) break; if (typeof g.code !== "string") continue; let m = {}; try { m = JSON.parse(g.mem || "{}"); } catch (e) { /* 空から */ } o.push({ ...g, mem: m }); } return o; };
let ready = 0; async function wake() {
  let loc = []; try { loc = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { /* なし */ } if (loc.length) { gens = unpack(loc); } fresh(); let i = gens.length - 1; while (i >= 0) { try { await enter(i); break; } catch (e) { i--; } } if (i < 0) return say("この端末では動かせません。新しいブラウザで開いてください", 1e6);
  if (!loc.length) say("ゆだねると、あとは自分で進みます", 6500); if (!window.claude || !claude.use) { ready = 1; return; }
  claude.use("sample").then((s) => { sample = s; ready = 1; }, () => (ready = 1));
  Promise.all([claude.use("db"), claude.use("user")]).then(async ([db, u]) => { const id = db && u && await u.id(); if (!id) return; store = db.collection("data/users/" + id + "/gens/all"); const q = await store.get(), a = q.docs.map((d) => ({ ...d.data() })); if (busy || cur !== gens.length - 1 || a.length < gens.length) return; const g = unpack(a); if (g.length <= gens.length) return; gens = g; try { await enter(gens.length - 1); } catch (e) { cur = gens.length - 1; broke(e.message); } }).catch(() => {});
}
// ---- 中身
function info() { const g = gens[cur]; $("iN").textContent = `第${g.n}世代 ${g.name}`; $("iS").textContent = [g.say, g.fate ? "絶えた。" + g.fate : ""].filter(Boolean).join("\n"); $("iT").textContent = gens.map((q) => `${q === g ? "●" : q.fate ? "×" : "○"} 第${q.n} ${q.name}${q.n && q.from !== q.n - 1 ? `  ← 第${q.from}から枝分かれ` : ""}${q.n ? `  触られた長さ ${q.life || 0}` : ""}`).join("\n"); $("iH").textContent = g.how || HOW0; $("iG").textContent = g.next; $("iL").textContent = g.log || "(はじまりの世代なので、ない)"; $("iC").textContent = g.code; $("prev").disabled = cur === 0 || !!busy; $("next").disabled = cur >= gens.length - 1 || !!busy; }
const step = async (d) => { if (busy) return; try { await enter(cur + d); } catch (e) { say("この世代は、動かなくなっていた"); } info(); };
$("gen").onclick = () => { info(); $("info").hidden = false; $("info").scrollTop = 0; $("close").focus(); }; $("close").onclick = () => { $("info").hidden = true; fresh(); }; $("prev").onclick = () => step(-1); $("next").onclick = () => step(1); addEventListener("keydown", (e) => { if (e.key === "Escape") $("info").hidden = true; });
$("f").addEventListener("submit", (e) => { e.preventDefault(); audio(); $("word").blur(); if (busy) return evolve(); if (auto && !$("word").value.trim()) { auto = 0; label(); return say("ここで、とまる"); } auto = 7; evolve(); });

// ---- 音
let AC, bus, nT = 0; function audio() { if (AC) { if (AC.state !== "running") AC.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); bus = AC.createDynamicsCompressor(); const g = AC.createGain(); g.gain.value = 0.7; bus.connect(g).connect(AC.destination); }
function note(m) { if (!AC || AC.state !== "running" || !(m.f > 20 && m.f < 12000)) return; const c = AC.currentTime; if (nT < c - 0.05) nT = c - 0.05; nT += 0.012; if (nT > c + 0.25) return; const o = AC.createOscillator(), g = AC.createGain(), l = Math.min(8, Math.max(0.03, +m.len || 0.3)), v = Math.min(0.3, Math.max(0, +m.gain || 0)); if (!v) return; o.type = /^(sine|triangle|square|sawtooth)$/.test(m.type) ? m.type : "sine"; o.frequency.setValueAtTime(m.f, c); if (m.to > 20 && m.to < 12000) o.frequency.exponentialRampToValueAtTime(m.to, c + l); g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(v, c + Math.min(0.02, l / 3)); g.gain.exponentialRampToValueAtTime(0.0004, c + l); o.connect(g).connect(bus); o.start(c); o.stop(c + l + 0.05); }
wake();
