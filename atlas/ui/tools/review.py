"""Assemble the private, phone-friendly evidence & download page.

Uses the files that passed through the browser download flow. The generated
review bundle is kept out of the normal dist/ build.
"""

from argparse import ArgumentParser
from html import escape
from pathlib import Path
from shutil import copyfile
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import subprocess

from clips import CLIPS
from media import ROOT, ITEMS, REVISIONS, PILOTS

HEADER = """<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="data:,">
<title>UIパターン図鑑　操作と制作記録 ｜ Fragmenta</title>
<style>
:root{color-scheme:light dark;--paper:#f7f5eb;--ink:#122d25;--muted:#415b51;--accent:#aa301b;--edge:#b2bdb2;--light:#fffef8;--serif:Georgia,"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif}
*{box-sizing:border-box}
body{max-width:1130px;width:92%;margin:auto;background:var(--paper);color:var(--ink);font:1rem/1.8 "Hiragino Sans","Noto Sans CJK JP",sans-serif;overflow-wrap:anywhere}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.3em;touch-action:manipulation}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
p,h1,h2,h3{margin:0}
p{max-width:42em;color:var(--muted)}
h1,h2,.logo{font-family:var(--serif);letter-spacing:.02em;font-weight:800;line-height:1.4}
h1{font-size:clamp(1.94rem,4.8vw,3.62rem);margin:.22em 0 .37em}
h2{font-size:clamp(1.56rem,3vw,2.1rem);margin:.1em 0 .4em}
h3{font-size:1.06rem;line-height:1.55}
header,.row,nav,.line{display:flex;align-items:center;flex-wrap:wrap;gap:4px 1.5em}
header{justify-content:space-between;border-bottom:2px solid;padding-block:1em}
header a,.row a,nav a,.line a{min-height:46px;display:inline-flex;align-items:center;font-size:.94rem;font-weight:600}
.logo{font-size:1.5em;letter-spacing:-.05em;text-decoration:none;gap:.3em}
.logo i{width:.7em;height:.7em;background:var(--accent);display:inline-block;border-radius:50%}
.line{gap:8px 24px;align-items:start}
nav{border-block:1px solid;padding-block:6px;justify-content:space-between}
main>section{padding:2.8em 0;border-bottom:1px solid}
.hero{display:grid;grid-template-columns:1.16fr 1fr;gap:5%;align-items:center;padding:3em 0}
.hero-image{display:block}
.hero-image img,.poster img,.mini img{display:block;width:100%;height:auto}
.hero-image span{display:block;font-size:.91rem;text-align:right;margin-top:.5em}
.kicker,.no{display:block;color:var(--accent);font:700 .85rem/1.5 ui-monospace,monospace;letter-spacing:.09em}
.row{margin:.6em 0}
a.cta{display:flex;color:var(--paper);background:var(--ink);padding:.7em 1em;justify-content:space-between;text-decoration:none;gap:1em;margin-top:1.4em;font-weight:600;max-width:390px}
a.cta strong{font-weight:500;font-size:1.15rem}
a:hover{color:var(--accent)}
a.cta:hover{color:var(--paper);background:var(--accent)}
.collection{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2em;margin-top:1.75em}
.works{grid-template-columns:repeat(3,minmax(0,1fr));gap:2.3em 1.2em}
.item{border-top:1px solid var(--edge);padding-top:1.15em}
.item h3{display:flex;align-items:baseline;gap:10px;margin-bottom:.8em}
.item p{font-size:.935rem;margin-top:.5em}
.item .row{gap:2px 1.1em;margin:0}
.item .row a{font-size:.94rem}
.poster{display:block;aspect-ratio:4/3;background:var(--light)}
.poster img{height:100%;object-fit:contain;border:1px solid var(--edge)}
.steps img{margin:.5em auto 0}
.steps em{font-size:.82rem;color:var(--muted);font-style:normal}
.steps p{font-size:.94rem}
.films{grid-template-columns:repeat(5,minmax(0,1fr));gap:1.8em 1em}
.films article h3{font-size:1rem}
.films .play{display:block;aspect-ratio:9/16;background:var(--ink);border:1px solid var(--edge);position:relative;text-decoration:none}
.films img{width:100%;height:100%;object-fit:cover;display:block}
.films .play span{position:absolute;left:10px;bottom:12px;display:flex;align-items:center;gap:.65em;padding:.48em 1em;font-weight:620;font-size:.85rem;background:#122d25;color:white;border:1px solid #fffeef;border-radius:3em}
.films p{font-size:.86rem;line-height:1.65}
.films .direct {font-size:.875rem;display:inline-flex;align-items:center;min-height:44px}
.browse{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 2em;margin-top:1.8em;align-items:start}
details{border-top:1px solid var(--edge)}
summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:2em minmax(0,1fr) auto;align-items:center;gap:10px;min-height:60px;padding:.7em 0;font-weight:650;line-height:1.45}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";font:500 1.35em monospace}
details[open] summary{color:var(--accent)}
details[open] summary:after{content:"−"}
details[open]{padding-bottom:18px}
details .row{gap:0 1.25em;margin:0}
details .row a{font-size:.925rem}
details .mini{display:block;margin:.3em auto 1em}
details .line{margin-block:.25em;gap:0 1.3em}
footer{display:flex;justify-content:space-between;align-items:start;gap:1.5em;flex-wrap:wrap;padding:2em 0 4em}
footer p{font-size:.9rem}
@media(max-width:950px){.films{grid-template-columns:repeat(3,minmax(0,1fr))}.works{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){
 body{width:90%;font-size:.96rem}
 header{padding:.54em 0;gap:.55em}
 header a{font-size:.855rem}
 .hero{display:block;padding:1.9em 0 1.3em}
 .hero-image{margin-top:1.2em}
 .hero-image span{font-size:.85rem}
 nav{gap:4px 18px}
 nav a{font-size:.88rem}
 main>section{padding:2.25em 0}
 .collection,.browse{grid-template-columns:1fr}
 .films{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5em .8em}
 .films .item h3{font-size:.945rem;min-height:3.1em}
 .films .play span{font-size:.8rem}
 .row{gap:2px 1.25em}
}
@media(prefers-color-scheme:dark){:root{--paper:#142521;--ink:#fff8e9;--muted:#d2ded2;--accent:#f99c7e;--edge:#687770;--light:#20312d}}
</style></head>"""
NOTE = """Fragmenta Next　UIパターン図鑑 07E　確認用

各作品の .standalone.html は一つで開けます。分割版は同名の .html と .css と .js を同じフォルダーに置いてください。
数値は .json、実装指示文は -instructions.txt、適用順序・利用条件は -notes.txt にあります。
入力文・ファイル・操作中の履歴は入りません。通信は不要です。現在のJavaScript対応ブラウザを使ってください。

旧版のMIT許諾は対象の出力実装コードと例文に限られます。新規実装、図版、解説等はレビュー用です。
配布前には適用範囲を権利者に確認してください。各書体の著作権表示とOFLは同梱のHTML末尾にあります。
"""


def link(path, text, download=False):
    return (
        f'<a href="{escape(path)}"'
        + (" download" if download else "")
        + ">"
        + escape(text)
        + "</a>"
    )


def picture(path, alt, kind="mini", eager=False):
    attr = 'loading="eager"' if eager else 'loading="lazy"'
    return f'<a href="{path}" class="{kind}"><img {attr} src="{path}" alt="{escape(alt)}"></a>'


def size(path):
    return f"{path.stat().st_size/(1024*1024):.1f} MiB"


def store(archive, name, data):
    # Fixed ZIP metadata makes successive builds with the same inputs comparable.
    info = ZipInfo(name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=ZIP_DEFLATED)


def lift_example(out):
    source = ROOT / "preview/examples/journey/chromium-390"
    if not source.is_dir():
        return ""
    path = out / "lift-5"
    path.mkdir(exist_ok=True)
    stem = "elastic-button"
    settings = json.loads((source / (stem + ".json")).read_text())
    assert settings["changes"] == {"lift": {"from": 4, "to": 5}}
    with ZipFile(out / "lift-5.zip", "w") as archive:
        for suffix in (".standalone.html", ".json", "-instructions.txt", "-notes.txt"):
            name = stem + suffix
            copyfile(source / name, path / name)
            store(archive, name, (path / name).read_bytes())
    return """<h3>例　キーの浮き上がりだけを4pxから5pxへ</h3>
<p>マウスを重ねるか、図鑑の「ホバー」で浮き上がりを確認できます。初期値の4pxを使った作品は下の23番です。</p>
<div class="row"><a href="lift-5/elastic-button.standalone.html">5pxの作例を開く</a><a href="lift-5/elastic-button.json">変更点と設定</a><a href="lift-5/elastic-button-instructions.txt">指示文</a><a href="lift-5/elastic-button-notes.txt">使い方</a><a download href="lift-5.zip">例をまとめて保存</a></div>"""


def bundle(out):
    file = "Fragmenta-07E-UI.html"
    copyfile(ROOT / "preview" / file, out / file)
    with ZipFile(out / "Fragmenta-07E-UI.zip", "w", ZIP_DEFLATED) as archive:
        store(archive, file, (out / file).read_bytes())
    source = ROOT / "preview/examples"
    target = out / "examples"
    target.mkdir(exist_ok=True)
    with ZipFile(out / "Fragmenta-30.zip", "w", ZIP_DEFLATED) as archive:
        store(archive, "README.txt", NOTE)
        for item in ITEMS:
            id = item["id"]
            with ZipFile(target / f"{id}.zip", "w", ZIP_DEFLATED) as pack:
                store(pack, "README.txt", NOTE)
                for suffix in [
                    ".standalone.html",
                    ".html",
                    ".css",
                    ".js",
                    ".json",
                    "-instructions.txt",
                    "-notes.txt",
                ]:
                    name = id + suffix
                    path = target / name
                    copyfile(source / name, path)
                    if suffix == ".json":
                        data = json.loads(path.read_text())
                        assert data["id"] == id and not data["changes"]
                    data = path.read_bytes()
                    store(pack, name, data)
                    store(archive, id + "/" + name, data)
    with ZipFile(out / "Fragmenta-30.zip") as archive:
        assert len(archive.namelist()) == 211 and archive.testzip() is None


def videos(out):
    for slug, (title, description) in CLIPS.items():
        path = out / "motion" / (slug + ".mp4")
        seconds = float(
            subprocess.check_output(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "csv=p=0",
                    str(path),
                ]
            )
        )
        assert (path.with_suffix(".png")).is_file()
        yield f"""<article class="item"><h3>{title}</h3>
        <a class="play" href="motion/{slug}.mp4" aria-label="{title}の動画を再生、約{round(seconds)}秒"><img src="motion/{slug}.png" width="486" height="864" alt="" loading="lazy"><span>▶　{round(seconds)}秒</span></a>
        <p>{escape(description)}</p>
        <a class="direct" href="motion/{slug}.mp4" download>MP4を保存　{size(path)}</a></article>"""


def prints():
    for i in PILOTS:
        slug = ITEMS[i - 1]["id"]
        name = escape(ITEMS[i - 1]["titleJa"])
        large = "media/large/" + slug + ".webp"
        page = "media/screens/" + slug
        yield f"""<article class="item"><h3><span class="no">{i:02d}</span>{name}</h3>
         {picture(large,name+"の高解像度画像","poster")}
         <div class="row">{link(page+"-390.webp","スマホ画面")}{link(page+"-1440.webp","PC画面")}{link("media/originals/"+slug+".png","原寸PNG",True)}</div></article>"""


def samples():
    for i, item in enumerate(ITEMS, 1):
        slug = item["id"]
        title = escape(item["titleJa"])
        path = f"examples/{slug}"
        image = f"media/compare/{slug}.webp"
        yield f"""<details><summary><span class="no">{i:02d}</span><span>{title}</span></summary>
         {picture(image,title+"　左が改善例、右が問題例")}
         <div class="line">{link('/entry/'+slug+'/','図鑑で操作')}{link(image,'比較を拡大')}{link(path+'.standalone.html','単独で開く')}</div>
         <div class="row">{link(path+'.standalone.html','HTML保存',True)}{link(path+'.zip','コード一式',True)}{link(path+'-instructions.txt','AI指示文')}{link(path+'.json','設定')}{link(path+'-notes.txt','制作メモ')}</div>
        </details>"""


def revisions():
    for i, reason in REVISIONS.items():
        slug = ITEMS[i - 1]["id"]
        title = escape(ITEMS[i - 1]["titleJa"])
        yield f"""<article class="item"><h3><span class="no">{i:02d}</span>{title}</h3>
          {picture("media/changes/"+slug+".webp",title+"　左が初稿、右が改稿")}
          <p>{reason}。</p></article>"""


def index(out):
    bundle(out)
    full = "Fragmenta-07E-UI.html"
    archive = "Fragmenta-07E-UI.zip"
    examples = "Fragmenta-30.zip"
    page = HEADER + f"""
<body id="start">
<header><a class="logo" href="/"><i></i>Fragmenta</a><a href="/ui/">図鑑へ　↗</a></header>
<main>
<div class="hero">
<div><b class="kicker">07E　/　制作記録</b>
<h1>UIパターン図鑑</h1>
<p>押すと沈むボタンから、光に透ける入場券まで。30の画面を動かして、使いやすさの違いを確かめます。</p>
<a href="/ui/" class="cta">30作品を操作する <strong>→</strong></a>
<div class="row">{link(full,"一覧から開く単体版")}{link(full,"HTMLを保存　"+size(out/full),True)}</div>
<p>スマートフォンでは「30作品を操作する」から始められます。保存したHTMLはJavaScriptが動くブラウザで開いてください。</p></div>
<a class="hero-image" href="media/overview.webp"><img width="2260" height="2420" src="media/overview.webp" alt="全30作品の実画面を正本順に並べた一覧"><span>一覧画像を拡大　↗</span></a>
</div>
<nav aria-label="制作記録"><a href="#motion">操作動画</a><a href="#prints">代表6作</a><a href="#take">比較とコード</a><a href="#changes">初稿と改稿</a></nav>
<section id="motion"><b class="kicker">01　/　動き</b><h2>指を離す瞬間を見る</h2>
<p>Chromiumで実際に操作した無音の短い動画です。輪はポインターの位置を、赤は押している間を示します。</p>
<div class="collection films">{''.join(videos(out))}</div></section>
<section id="prints"><b class="kicker">02　/　表示</b><h2>代表6作の画面</h2>
<p>画面幅390pxと1440pxをブラウザで再現し、2倍の解像度で記録しました。端末実機の画面写真ではありません。</p>
<div class="row">{link("media/screens/index-390.webp","一覧のスマホ画面")}{link("media/screens/index-1440.webp","一覧のPC画面")}</div>
<div class="collection works">{''.join(prints())}</div></section>
<section id="take"><b class="kicker">03　/　比較と再利用</b><h2>同じ場面で比べる</h2>
<p>作品名を開くと、左に改善例、右に問題例が並びます。例の幅と数値は左右で同じです。単独で開けるHTMLとコード一式には、図鑑の初期設定を使いました。</p>
<div class="row">{link(examples,"30作のコードをまとめて保存　"+size(out/examples),True)}{link(archive,"単体版のZIP　"+size(out/archive),True)}</div>
<p>コード一式には、分割したHTML・CSS・JavaScript、設定、指示文、制作メモが入っています。自分の調整値を使うには図鑑で「コード・AI指示文を取得」を選びます。</p>
<div class="browse">{''.join(samples())}</div>
<div style="margin-top:2em">{lift_example(out)}</div></section>
<section id="changes"><b class="kicker">04　/　再制作</b><h2>初稿と改稿</h2><p>左が初稿、右が改稿です。どちらも390px幅で開き、作例の部分を切り出しました。</p>
<div class="collection steps">{''.join(revisions())}</div></section>
</main>
<footer><p>レビュー用の資料です。旧版でMIT許諾された範囲は、対象の実装コードと例文です。新しい図版・実装・指示文などは再配布前に権利者へ適用範囲を確認してください。書体の表示とOFLは各HTMLに含まれます。</p><a href="#start">ページ先頭へ ↑</a></footer>
</body></html>"""
    (out / "index.html").write_text(page)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "preview/review")
    args = parser.parse_args()
    index(args.out)
