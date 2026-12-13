# Last Ferry の原版と印刷

コマンドはリポジトリ直下で実行する。[通常ビルド](../../README.md) は生成済みのWebPと同梱書体を使う。以下は絵の作り直し、一覧の更新、校正画像やPDFが必要なときの手順。動作確認に使ったバージョンと許諾は [資料一覧](../../../docs/phase-07d/licenses.md) に記載した。

## 構造

- [art.mjs](../art.mjs) の `works` にある順番で図版を組む。一枚の座標系は1000 × 800。幾何、文字、単色の面、クリップ、網点、繊維、マスクはSVGで記述している。描画関数はビルド時だけ使用する。
- [effects.mjs](../effects.mjs) の `changes` が、ID、スライダー位置、切り替え状態、ピクセルアートの拡大位置から `data-part` ごとの属性を返す。初期値は [notes.mjs](../notes.mjs)。PNGを書き出すときも同じ属性を使う。
- [pixels.mjs](pixels.mjs) の `dusk` と `paper` はビルドのたびに桟橋の4色・8色・16色・32色版と紙目を生成する。固定の種から作り、インデックスカラーのPNGに直接書き出す。
- 以下の計算量の多い層と立体は事前に作る。自分の作業ツリーで原版を更新するコマンドは対象ファイルを上書きする。画像差分だけ確認する場合は `images` または `--dest` を別のフォルダに向ける。

## 海、光の帯、水墨、反射

Node.js 24 と ImageMagick 7 で生成した。`reflect.webp` の明度は反射の参照座標で、圧縮の誤差が帯状に見えやすい。ここだけ可逆にする。

```sh
e=atlas/styles/editions
images=atlas/styles/images
tmp=$(mktemp -d)

node "$e/ocean.mjs" "$tmp/ocean.png"
magick "$tmp/ocean.png" -resize 900x -quality 78 "$images/ocean.webp"
node "$e/silk.mjs" "$tmp/silk.ppm"
magick "$tmp/silk.ppm" -resize 1600x -quality 91 "$images/silk.webp"
node "$e/estuary.mjs" "$tmp"
for plate in wet dry; do
  magick "$tmp/$plate.ppm" -resize 1600x -quality 86 "$images/estuary-$plate.webp"
done
node "$e/chrome.mjs" "$tmp/chrome.pam"
magick "$tmp/chrome.pam" -define webp:lossless=true "$images/reflect.webp"
```

## クレイモーフィズムの船

Blender 4.3.2 のバックグラウンドモードで [toy.py](toy.py) が模型、直交カメラ、照明を構築する。同じカメラから角の丸い船室と角の立った船室をそれぞれ照明あり・単色でレンダリングする。`finish.py` は照明ありの画像に対して、単色版をアルベドとして参照しながらOpen Image Denoiseでノイズを除く。4枚を幅1920pxのWebPにする。現在の出力先は `atlas/styles/images/`。

```sh
python3 -m pip install Pillow==13.0.0 numpy==2.3.5 oidn==0.2.1
e=atlas/styles/editions
tmp=$(mktemp -d)
for square in 0 1; do
  for unlit in 0 1; do
    OUT="$tmp" WIDTH=1920 SAMPLES=40 SQUARE="$square" UNLIT="$unlit" \
      blender -b -t 2 --factory-startup --python-exit-code 1 -P "$e/toy.py"
  done
done
python3 "$e/finish.py" "$tmp"/clay*.png
```

原版を試すときは `WIDTH=750 SAMPLES=7` などで縮小できる。確認中の原版を掲載用の素材に上書きしないよう注意。Cyclesの結果はバージョンと実行環境で細部が変わる。

## 一覧用WebPと作品のPNG

Python 3.12 の環境で実施。フォントのフォールバックを揃えるため、日本語を表示できる環境を使う。`print.py` が一時ディレクトリに [proof.mjs](proof.mjs) で描いた原稿を置き、ループバックのHTTPでChromiumから撮影する。外部のウェブサイトには接続しない。WebGLは無効にする。

```sh
python3 -m pip install playwright==1.62.0 Pillow==13.0.0 pypdf==6.21.4
python3 -m playwright install chromium
e=atlas/styles/editions
python3 "$e/print.py" --thumbs
python3 "$e/print.py" --variants --dest preview/variants
python3 "$e/print.py" --width 2500 --dest preview/large \
  swiss art-deco claymorphism pixel-art wabi-sabi y2k maximalism retro-futurism
```

- `--thumbs` は掲載用の比較画像1000 × 800と一覧用600 × 480を描き直す。ピクセルアートだけは元の格子を保つため、一覧用に500 × 400を使い、両方を可逆で保存する。IDを末尾に指定するとその分だけ更新する。反映にはサイトを再ビルドする。
- 全24作のPNGをまとめて生成するには、最後のコマンドを `python3 "$e/print.py" --width 2500 --dest preview/large` として作品IDの指定を外す。
- `--variants` は1点につき初期、遠い側の端、切り替え後、中間＋切り替えの4枚を出力。既定の幅は1000px。`--width` は5の倍数。立体や画像の入った層は原版の解像度に依存する。

## 一覧シート、画面例、A4の資料

```sh
node atlas/build.mjs --offline
python3 atlas/styles/editions/collection.py --dest preview/screens
python3 atlas/styles/editions/book.py --output preview/Last-Ferry.pdf
python3 atlas/styles/editions/practice.py
```

`collection.py` は単体HTMLをオフラインで開く。一覧シートはサイトと同じ順序、作品画像、キャプションに印刷用の題字と余白を加える。名称なしのシートも出力する。`Last-Ferry-Studies.jpg` は同じブラウザで8作の操作器を動かし、一つだけ条件を変えた前後を並べた画像。画面例は360、390、430、768、1440 CSS pxのブラウザ表示をそのまま収録する。小さい3幅は端末倍率2で出力する。390・1440pxの `timetable` は同じ時刻表を並べた画面。`main` と `secondary` は「交互に見る」で同じ位置に切り替えた状態。

`book.py` は同じHTMLの印刷用CSSで全作品をA4各1枚に組む。標準では作品部分だけを1500 × 1200pxに固定し、本文と資料リンクを保ったPDFにしおりを付ける。`--native` を指定すると印刷時のSVGをそのままブラウザへ渡す。ブラウザのフィルター処理によって画像化される層もある。個々の画面の「この状態を印刷・PDF保存」では変更中の絵をそのまま印刷に渡す。

`practice.py` は同じフォルダに `Last-Ferry-Practice.html` と `Last-Ferry-Practice.pdf` を生成する。図鑑の掲載順から番号と題名を拾い、24作品の重複と抜けを検査する。`practice.css` の画面用と印刷用で共通の原稿を組み直す。配布する場合は練習帳のHTMLと `Fragmenta-07D-Styles.html` を同じフォルダに置く。図版は個々の作品へ、各課題の比較ボタンは指定の2作へ移動する。書き込み用のA4のPDFにはローカルファイルへのリンクを含めない。
