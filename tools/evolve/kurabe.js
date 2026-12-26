// 二つの代を、どちらがどちらか分からないように並べる。node tools/evolve/kurabe.js now/g001 now/g002 [枚数] [間の秒]
// → /tmp/look/X.jpg と Y.jpg。先に判定を書いてから、/tmp/look/kotae.txt を開く
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path"), [a, b, n = 12, g = 6] = process.argv.slice(2), sw = Math.random() < 0.5, L = sw ? [b, a] : [a, b];
L.forEach((d, i) => { const o = execFileSync("node", [path.join(__dirname, "look.js"), d, n, g], { encoding: "utf8", env: process.env }), e = o.split("まちがい ")[1].trim(); if (e !== "[]") console.log("XY"[i], "に まちがいあり", e.length, "字"); fs.renameSync("/tmp/look/sheet.jpg", `/tmp/look/${"XY"[i]}.jpg`); });
fs.writeFileSync("/tmp/look/kotae.txt", `X=${L[0]} Y=${L[1]}\n`); console.log("判定を書いてから、/tmp/look/kotae.txt を開く");
