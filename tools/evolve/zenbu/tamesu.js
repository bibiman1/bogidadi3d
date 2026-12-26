// 公開する計算そのもの(now/g006/heya.js)で確かめる。node tamesu.js [5 6 もやりなおすなら all]
const { HEYA } = require("../../../now/g006/heya.js"), A = require("../../../now/g006/heya56.json"), S = [[2, 3], [3, 4], [4, 5]]; if (process.argv[2] === "all") S.push([5, 6]);
for (const [w, h] of S) { const t = Date.now(), r = HEYA.shiraberu(w, h); console.log(w + "x" + h, "いちばん長い", r.kazu.length - 1, "同じ長さの部屋", r.onaji, "ぜんぶの数が合う", r.kazu.reduce((a, b) => a + b) === 3 ** (w * h), r.heya, Date.now() - t, "ミリ秒", w === 5 ? "置いた答えと同じ " + (r.heya === A.heya && r.kazu.join() === A.kazu.join()) : ""); }
const m = HEYA.aruku(5, 6, A.heya), L = m.length; let mx = 0, n = 0; // 一つか二つ変えた部屋は、どれも短いか
for (let i = 0; i < 30; i++) for (let a = 1; a < 3; a++) for (let j = i; j < 30; j++) for (let b = 1; b < 3; b++) { const g = Array.from(A.heya, Number); g[i] = (g[i] + a) % 3; if (j > i) g[j] = (g[j] + b) % 3; mx = Math.max(mx, HEYA.aruku(5, 6, g).length); n++; } console.log("置いた部屋", L, "歩。一つか二つ変えた", n, "のうち、いちばん長いのは", mx);
