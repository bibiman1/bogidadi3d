#!/bin/sh
# 使い方: sh dasu.sh 道すじの紙 "[建った番号,…]" → now/g025/hako.js(決まり)と furi.json(始めの置き方と、ふり方だけ)
cd "$(dirname "$0")"; O=../../../now/g025; T=$(mktemp -d)
clang --target=wasm32 -O2 -ffp-contract=off -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export-dynamic -Wl,-z,stack-size=65536 -o $T/h.wasm miseru.c || exit 1
[ -n "$1" ] && cp "$1" michi.txt; [ -n "$2" ] && echo "$2" > yasumi.txt
gcc -O2 -ffp-contract=off -o $T/kaku kaku.c -lm && $T/kaku > $T/kata.json && python3 - "$T" "$O" <<'P'
import sys,base64,json
T,O=sys.argv[1:]
open(O+'/hako.js','w').write('// 箱と積み木の決まり(tools/evolve/furu/hako.h)を機械の言葉にしたもの。さがした時と、最後の桁まで同じに動く\nconst HAKO="'+base64.b64encode(open(T+'/h.wasm','rb').read()).decode()+'";\n')
L=[[float(x) for x in l.split()] for l in open('michi.txt') if l.strip()]
k=json.load(open(T+'/kata.json'));n=len(k)
json.dump({"mono":[k[i]+L[i] for i in range(n)],"furi":L[n:],"yasumi":json.load(open("yasumi.txt"))},open(O+'/furi.json','w'),separators=(',',':'))
P
