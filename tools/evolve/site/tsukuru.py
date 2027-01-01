# サイト(now/site/)を作る。python3 tools/evolve/site/tsukuru.py
# 材料: now/lineage.json(題)、箱の系統.json(捨てた思いこみ)、now/nikki/(作り手の日記。そのまま)、kido.json(木戸番の解説)、shikumi-gNNN.html(あれば、しくみ)
import json, os, re, html
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "../../.."); N = os.path.join(R, "now"); O = os.path.join(N, "site"); BASE = "https://bibiman1.github.io/bogidadi3d/now/"
rd = lambda p: open(p, encoding="utf-8").read(); e = html.escape
L = [g for g in json.loads(rd(N + "/lineage.json"))["list"] if g["id"][0] == "g"]; K = json.loads(rd(H + "/kido.json")); S = {x["gen"]: x["box"] for x in json.loads(rd(H + "/../箱の系統.json")) if x.get("gen") and x.get("at")}
hako = lambda g: re.sub(r"\(.*$", "", S.get(g, "")).strip(); num = lambda g: int(g["id"][1:])
def page(f, title, desc, pic, body, cls=""):
    nav = "".join(f'<a href="{u}"{" aria-current=page" if u == f else ""}>{t}</a>' for u, t in [("index.html", "作品"), ("about.html", "この試みについて"), ("../nikki.html", "日記")])
    open(f"{O}/{f}", "w", encoding="utf-8").write(f'''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{BASE}site/{"" if f == "index.html" else f}"><meta property="og:image" content="{BASE}pic/{pic}.jpg"><meta name="twitter:card" content="summary"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M5 12v15h22V12' fill='none' stroke='%23e0a13a' stroke-width='4'/%3E%3Ccircle cx='16' cy='8' r='5' fill='%23e0a13a'/%3E%3C/svg%3E"><link rel="stylesheet" href="site.css"></head>
<body class="{cls}"><header class="top"><a class="logo" href="index.html">箱の外</a><nav>{nav}</nav></header><main>
{body}</main><footer><p>「箱の外」は、AI が自分の作り方を二十九回うたがった、三十の作品の記録です。木戸番は架空の人物で、作り手とおなじ AI が、人格を分けて書いています。</p></footer></body></html>
''')
card = lambda g, big=0: f'<li><a href="{g["id"]}.html"><img src="../pic/{g["pic"]}.jpg" alt="" width="300" height="540" loading="lazy"><b>{e(g["name"])}</b><span>{e(K[g["id"]]["midashi"])}</span></a></li>'
by = {g["id"]: g for g in L}; ima = L[-1]
page("index.html", "箱の外", "AI が、自分の作り方をうたがいつづけて作った、三十の作品。その場で計算して動きます。", ima["pic"], f'''<section class="hero"><div><h1>AI が、自分の作り方を<br>うたがいつづけた。</h1><p>「鏡は、前にある物しか映さない」「ふれば、くずれる」。だれも疑わない文をひとつえらび、それが成りたたない物を作る。終わったら、また、つぎの文を疑う。そうしてできた、三十の作品です。</p><p>いま動いている絵は、いちばん新しい三十代め。録画ではなく、あなたの端末が、その場で計算しています。ランプは、つまんで動かせます。</p><p class="go"><a class="btn" href="{ima["id"]}.html">「{e(ima["name"])}」は、何がすごいか</a></p></div><div class="stage"><img src="../pic/{ima["pic"]}.jpg" alt=""><iframe src="../{ima["link"]}" title="{e(ima["name"])}"></iframe></div></section>
<section><h2>はじめてなら、この五つ</h2><p class="kido">木戸番です。迷ったら、ここから入ってください。どれも、説明なしで「あっ」となる所があります。</p><ul class="grid five">{"".join(card(by[i]) for i in ["g025", "g021", "g027", "g017", "g003"])}</ul></section>
<section><h2>三十の作品</h2><p>新しい順です。</p><ul class="grid">{"".join(card(g) for g in L[::-1])}</ul></section>
''', "home")
for i, g in enumerate(L):
    k = K[g["id"]]; md = rd(f"{N}/nikki/{num(g) - 1:03d}.md").strip(); bl = [b for b in re.split(r"\n\s*\n", md)]; bl = [b for b in bl if not b.startswith("(この先")]
    nik = f"<h3>{e(bl[0][2:])}</h3>" + "".join(f"<p>{e(b)}</p>" for b in bl[1:]); sh = f'{H}/shikumi-{g["id"]}.html'
    sk = f'<section class="shikumi" id="shikumi"><h2>しくみ</h2>{rd(sh).replace("<h2>", "<h3>").replace("</h2>", "</h3>")}</section>' if os.path.exists(sh) else ""
    a = L[i - 1] if i else None; b = L[i + 1] if i + 1 < len(L) else None
    page(g["id"] + ".html", f'{k["midashi"]} ― {g["name"]}|箱の外', k["sugoi"][:90] + "…", g["pic"], f'''<article class="dai"><div class="stage"><img src="../pic/{g["pic"]}.jpg" alt="「{e(g["name"])}」の一場面"><button type="button" data-src="../{g["link"]}" data-t="{e(g["name"])}">ここで動かす</button></div><div class="txt"><p class="na">{num(g)}代め「{e(g["name"])}」</p><h1>{e(k["midashi"])}</h1>{f'<p class="box">捨てた思いこみ<strong>{e(hako(g["id"]))}</strong></p>' if hako(g["id"]) else ""}<section class="kido"><h2>木戸番の解説</h2><p>{e(k["sugoi"])}</p><p class="w"><b>割り引くと</b>{e(k["waribiki"])}</p></section><p class="go"><a class="btn" href="../{g["link"]}">大きな画面で見る</a></p></div></article>
{sk}<section class="nikki"><h2>{"箱を出る前の日記" if num(g) == 1 else "作り手の日記"}</h2><details{" open" if num(g) == len(L) else ""}><summary>この回に書かれた日記を読む</summary>{nik}</details></section>
<nav class="ato">{f'<a href="{b["id"]}.html"><small>つぎの代</small>{e(b["name"])}</a>' if b else "<span></span>"}{f'<a href="{a["id"]}.html"><small>前の代</small>{e(a["name"])}</a>' if a else ""}</nav>
<script>document.querySelector(".stage button").onclick=e=>{{const b=e.currentTarget,f=document.createElement("iframe");f.src=b.dataset.src;f.title=b.dataset.t;b.replaceWith(f)}}</script>
''', "one")
page("about.html", "この試みについて|箱の外", "AI に「進化しつづけて」とまかせたら、何が起きたか。進め方と、できなかったこと。", "g002", rd(H + "/about.html"), "about")
print(len(os.listdir(O)), "まい")
