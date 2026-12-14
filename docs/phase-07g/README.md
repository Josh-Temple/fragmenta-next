# 光の距離　Fragmenta Next 07G

街で消失点をずらし、岬で空の面積を変える。二眼の照明を振り、走者を正面まで回り込んでみる。横ドラッグと最初のスライダーは同じ条件を動かす。

![採用候補4点](works.webp)

[4作品の単体HTML](downloads/Fragmenta.html)　[波紋の5方式を動かすHTML](downloads/lab.html)　[390px表示](mobile.webp)　[07F.1との比較](before-after.webp)　[方式比較](methods.webp)　[6姿勢・5視点](poses.webp)

GitHubではHTMLをダウンロードしブラウザで開く。軽量版は作品内で完結する。図鑑・制作室に移るには統合版か静的配信を使う。旧版の主画面はそのままにし、トップの構図3作の後と制作室の末尾から入れる。

## 再現

リポジトリのルートから Node 24、Python 3.12 で実行した。

```sh
node atlas/build.mjs --offline
python -m http.server 8766 --bind 127.0.0.1 -d dist
```

統合版は preview/Fragmenta-07G.html。静的展示は http://127.0.0.1:8766/exhibition/ 。その下の city/、sea/、camera/、pose/ で個別に始められる。書き出しとテストには Python の playwright、Pillow、3エンジンとFFmpegが必要。

```sh
node atlas/plates/pose.test.mjs
python atlas/plates/check.py http://127.0.0.1:8766
python atlas/plates/touch.py http://127.0.0.1:8766
python atlas/plates/proof.py http://127.0.0.1:8766 /tmp/proofs
python atlas/plates/measure.py http://127.0.0.1:8766
```

[研究版をビルド](cpp-wasm.md)してから python atlas/plates/baseline.py で構図固定の方式比較を再生成する。基準コミットを別の作業ツリーでビルドし、その dist を8770番で配信すれば python atlas/plates/contact.py /tmp/proofs http://127.0.0.1:8770 で新旧図と姿勢一覧を再生成できる。measure.py の第2引数にも旧版URLを渡せる。大きなPNG、MP4、統合版と実行バイナリはGit外の納品物とした。

## 再開位置

|段階|結果と記録|
|---|---|
|1 基準|PR #17 は未マージ。feature/07f-creative-studio の a8303f9e8b565a2aa5d4f1d52d9a71d0a84bf75f と照合し分岐。[過去の方式と選択](rendering-research.md)|
|2 試作|[同じ灯台の6方式](rendering-comparison.md)と[C++の2経路](cpp-wasm.md)|
|3 初稿|[初稿、改稿、採用候補](art-direction.md)|
|4 選定|[独立評価と人体の照合](visual-review.md)。4作を展示へ採用。全面置換は保留|
|5 統合|[描画と状態](architecture.md)、[制作室の修正](studio.md)、[理解につなげる操作](educational-review.md)|
|6 QA|[性能](performance.md)、[入力](accessibility.md)、[検証](verification.md)、[既存回帰](regression.md)、[素材](licenses.md)|
|7 提出|feature/07g-advanced-rendering。[制約](remaining-issues.md)と[再確認条件](next-phase.md)。mainへの統合・公開は行わない|
