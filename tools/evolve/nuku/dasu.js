// 育てた決まりを、ページに置く。node dasu.js 決まり.txt
const fs = require("fs"); fs.writeFileSync(__dirname + "/../../../now/g028/kimari.js", `const KIMARI=${JSON.stringify(fs.readFileSync(process.argv[2], "utf8").trim().split(/\s+/).map((v) => +(+v).toFixed(4)))};\n`);
