// 時計を、ページに置く。node dasu.js tokei.txt
const fs = require("fs"); fs.writeFileSync(__dirname + "/../../../now/g027/tokei.js", `const TOKEI=${JSON.stringify(fs.readFileSync(process.argv[2], "utf8").trim().split(/\s+/).map((v) => +(+v).toFixed(3)))};\n`);
