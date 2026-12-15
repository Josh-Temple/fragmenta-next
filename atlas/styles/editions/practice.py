"""Build the optional four-session exercise booklet alongside the offline atlas."""

import argparse
from base64 import b64encode
from html import escape
from io import BytesIO
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).resolve().parent
# Each exercise uses two catalogue entries. The brief moves the observation
# to a different subject; the final question leaves room for a written response.
SESSIONS = [
    (
        "読む順番をつくる",
        "最初に目に入るものと、探しやすいものは同じだろうか。",
        [
            (
                "swiss",
                "neo-brutalism",
                "一行だけを見つける",
                "図鑑でこの2作を比べ、「時刻表」に切り替える。最終便の乗り場を探し、三つの出発時刻を順に読む。",
                "映画の上映表を三行で組む。列の揃え方を保ち、残席のある回だけを枠で目立たせる。",
                "最初に見つけた数字",
            ),
            (
                "editorial",
                "brutalism",
                "見出しの強さを決める",
                "海をまたぐ見出しを縮める。次に黒い掲示の大文字を細くし、時刻を先に読む境目を探す。",
                "朗読会の題名、出演者、開演時刻を一枚に組む。題名の大きさだけで読む順番を変えてみる。",
                "二番目に読ませたい言葉",
            ),
            (
                "minimalism",
                "maximalism",
                "静かな場所を一つ残す",
                "文字を帆に寄せる。魚と花の絵では、装飾を減らさずに文字の後ろの額を外してみる。",
                "花店の値札を二案描く。白い紙と総柄の紙で、同じ大きさの値段を読ませる余白を決める。",
                "何も置かずに残す場所",
            ),
        ],
    ),
    (
        "形に役割を持たせる",
        "何を省いても意味が残り、どこから伝わらなくなるだろう。",
        [
            (
                "pixel-art",
                "flat",
                "色が減っても道を示す",
                "猫の目元を拡大し、色を四つまで減らす。次に航路図の三つの港を同じ紺色にする。",
                "モノクロの案内図で、乗れる港、目的地、閉鎖中の港を描き分ける。文字を隠して確かめる。",
                "色に代わる目印",
            ),
            (
                "bauhaus",
                "memphis",
                "三角形の仕事を変える",
                "船を分解して帆の三角形を追う。時計の周囲では、模様を消してから針を探す。",
                "同じ三角形を三つ使い、会場の入口を指す矢印と、余白を飾る模様を一枚に収める。",
                "方向を伝えるための工夫",
            ),
            (
                "scandinavian",
                "organic",
                "繰り返しに変化をつける",
                "島の間に地色を戻し、家の並びを追う。もう一枚では葉を落とし、茎の曲がり方を変える。",
                "一枚の葉を六回写して包装紙の縁を描く。次に並べる間隔を保ったまま、葉の向きだけを変える。",
                "柄に動きが生まれた位置",
            ),
        ],
    ),
    (
        "光と素材を描き分ける",
        "輪郭と光のどちらが、指先に届くような質感をつくっているか。",
        [
            (
                "claymorphism",
                "neumorphism",
                "凹凸を光で伝える",
                "青い屋根の陰影を弱め、船室の角を立てる。白い時計では、影の向きを入れ替えてBの窓を見る。",
                "白い紙に丸を二つ置く。明るい縁と暗い縁だけで、一つを押し込み、もう一つを浮かせる。",
                "光が来る方向",
            ),
            (
                "skeuomorphism",
                "glass",
                "数字の背後を設計する",
                "時刻計の艶と蝶番を順に消す。透明な乗船証では、背景のぼかしを弱めて濃い下地を敷く。",
                "音楽プレーヤーの再生時間を、機械の窓と半透明の帯に載せる。両方に同じ数字を使う。",
                "読めるように残した境界",
            ),
            (
                "art-deco",
                "wabi-sabi",
                "縁の精度で時間を語る",
                "正面の客船から金色を抜き、細線の重なりを減らす。夕日の縁では顔料のかすれを増減してみる。",
                "同じ丸い印を、新装開店の招待状と十年使った包装紙に押す。輪郭の扱いだけを変える。",
                "古さや新しさを感じた部分",
            ),
        ],
    ),
    (
        "静止画に時間を込める",
        "線や文字が向かう先と、画面が思い出させる時代を観察する。",
        [
            (
                "constructivism",
                "postmodern",
                "視線の行き先を変える",
                "大文字の帯を水平に戻し、矢印の先を見る。切り抜き文字の傾きも戻し、時刻まで目でたどる。",
                "音楽祭の題名、日付、場所を紙片に書く。一直線に読ませる案と、日付へ飛ばす案を並べる。",
                "目の動きを変えた一片",
            ),
            (
                "retro-futurism",
                "cyberpunk",
                "二つの未来を描く",
                "船の航跡を短くして、空の広さを見る。雨の街では灯りのにじみと遠くの看板を減らす。",
                "未来の駅を、開けた昼と混み合う夜で描く。同じ案内板に目が届くよう、背景の線を調整する。",
                "遠近感をつくった手掛かり",
            ),
            (
                "vaporwave",
                "y2k",
                "文字に時代の手触りを足す",
                "古い映像の色ずれと走査線を消す。銀色の文字では白い筋を動かし、最後に映り込みを外す。",
                "好きな曲名を一つ選ぶ。古い録画の画面と光るディスクの盤面に、同じ文字を描いてみる。",
                "時代を連想させた一つの効果",
            ),
        ],
    ),
]


def embedded(path, mime):
    return f"data:{mime};base64," + b64encode(path.read_bytes()).decode()


def exercise_sheet(plates, filename):
    by_id = {p["id"]: (i + 1, p) for i, p in enumerate(plates)}
    keys = [key for _, _, rows in SESSIONS for a, b, *_ in rows for key in (a, b)]
    assert len(keys) == len(set(keys)) == len(by_id) == 24 and set(keys) == set(by_id)

    def study(key):
        number, info = by_id[key]
        pic = embedded(HERE.parent / "thumbs" / (key + ".webp"), "image/webp")
        title = escape(info["name"]).replace("・", "・<wbr>")
        return f"""<a class="example" href="{filename}#/entry/{key}/">
          <img width="600" height="480" src="{pic}" alt="{escape(info["scene"])}">
          <span><i>{number:02d}</i><b>{title}</b></span></a>"""

    def pair(n, a, b, task, observe, practice, question):
        route = f"{filename}#/styles/compare/?a={a}&amp;b={b}"
        label = "この2作を比べる"
        if n == 1:
            route += "&amp;view=2"
            label = "時刻表で比べる"
        return f"""<article>
          <h2><i>{n:02d}</i>{escape(task)}</h2>
          <div class="examples">{study(a)}{study(b)}</div>
          <div class="brief">
            <p><strong>試す</strong><span>{escape(observe)}</span></p>
            <p><strong>描く</strong><span>{escape(practice)}</span></p>
          </div>
          <a class="compare" href="{route}" aria-label="{label}　課題{n}・{escape(task)}">{label} ↗</a>
          <div class="write"><span>{escape(question)}<span class="ask">は？</span></span></div>
        </article>"""

    css = (HERE / "practice.css").read_text()
    licenses = []
    for face in ["fraunces", "bodoni-moda", "space-mono"]:
        fonts = HERE.parent / "fonts"
        fontfile = face + ("-italic" if face == "bodoni-moda" else "") + ".woff2"
        css = css.replace(fontfile, embedded(fonts / fontfile, "font/woff2"))
        licenses.append((fonts / (face + "-LICENSE.txt")).read_text())
    pages = []
    for i, (theme, prompt, tasks) in enumerate(SESSIONS):
        rows = "".join(pair(3 * i + j + 1, *data) for j, data in enumerate(tasks))
        pages.append(f"""<section aria-labelledby="subject-{i}">
          <header><b>Fragmenta</b><span>デザインスタイル図鑑</span>
            <span>練習帳　<i>{i+1:02d} / 04</i></span></header>
          <div class="lead"><h1 id="subject-{i}">{escape(theme)}</h1>
            <em lang="en">Last Ferry</em><p>{escape(prompt)}</p></div>
          {rows}
          <footer>図版の番号は図鑑の掲載順です。各様式の詳しい背景と出典は同じ番号の作品を参照してください。<i>07D</i></footer>
        </section>""")
    return f"""<!doctype html><html lang="ja"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>最終便の練習帳　12の課題 ｜ Fragmenta</title>
    <style>{css}</style><body><main>
    <p class="preface">図版を選んで操作し、紙に描いてみましょう。比較画面では「交互に見る」も使えます。
    <a href="{filename}#/styles/">24作の一覧へ ↗</a></p>
    {"".join(pages)}</main></body></html><!-- {" ".join(licenses)} -->"""


def render(browser, source):
    page = browser.new_page(offline=True, reduced_motion="reduce")
    page.set_default_timeout(60_000)
    page.goto(source.as_uri() + "#/styles/")
    page.wait_for_selector("#unlabel")
    plates = page.locator(".edition").evaluate_all("""nodes=>nodes.map(el=>({
      id:el.dataset.key, scene:el.dataset.scene, name:el.querySelector("b").textContent
    }))""")
    stem = source.with_name("Last-Ferry-Practice")
    html = stem.with_suffix(".html")
    assert source != html
    html.write_text(exercise_sheet(plates, quote(source.name)), encoding="utf-8")
    page.goto(html.as_uri())
    page.evaluate("""async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(i=>i.decode()));
    }""")
    for width in [360, 390, 430, 768, 1440]:
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
    # Avoid writing a local filesystem path into a PDF annotation.
    page.evaluate("document.querySelectorAll('a').forEach(a=>a.removeAttribute('href'))")
    page.emulate_media(media="print")
    page.evaluate("document.fonts.ready")
    assert page.locator("section").evaluate_all("""els=>els.every(s=>
      [s,...s.querySelectorAll("article")].every(el=>el.scrollHeight<=el.clientHeight+1 &&
      el.scrollWidth<=el.clientWidth+1))"""), "Print layout exceeds its margins"
    sheets = PdfReader(BytesIO(page.pdf(prefer_css_page_size=True, print_background=True)))
    assert len(sheets.pages) == len(SESSIONS)
    writer = PdfWriter()
    writer.add_metadata({"/Author": "Fragmenta", "/Title": "最終便の練習帳　12の課題"})
    for i, (title, _, _) in enumerate(SESSIONS):
        sheet = sheets.pages[i]
        assert not sheet.get("/Annots")
        writer.add_page(sheet)
        writer.add_outline_item(f"{i+1:02d}   {title}", i)
    writer.compress_identical_objects()
    writer.write(stem.with_suffix(".pdf"))
    page.close()
    print("4 sessions, 12 exercises, 24 catalogue works")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, default=Path("preview/Fragmenta-07D-Styles.html"))
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--disable-webgl"])
        render(browser, args.file.resolve())
        browser.close()
