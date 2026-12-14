# 07Eの出典、利用条件と依存関係

## 適用範囲

- [正本](../requirements/CONTENT_CATALOG.json)の `section=browse` 30件は `publication=live`、`rights.status=CONFIRMED`、`grantActive=true`。関連先は計60本。正本の表明、掲載区分と出典をそのまま保持した。UIの18件にある実装由来の注記と、出典が空の12件の扱いは[棚卸し](../inventory/RIGHTS.md)のとおり。新しい作例の追加を根拠に検証状態を上げていない。
- 旧版 [pattern-rights.ts](https://github.com/Josh-Temple/Fragmenta/blob/c4b4df3c376ae38802e681c641acd5de38215d7b/data/pattern-rights.ts) と [pattern-license.ts](https://github.com/Josh-Temple/Fragmenta/blob/c4b4df3c376ae38802e681c641acd5de38215d7b/data/pattern-license.ts) を読み取りで確認した。MITの範囲は対象の出力実装コードと例文。該当物の複製・実質的部分の再配布時には `Copyright (c) 2026 Josh Temple` と[許諾全文](../../atlas/ui/NOTICE-MIT.txt)を保持する。
- この表示は図鑑の利用条件、制作メモ、設定JSON、単体HTML、分割版のHTML・CSS・JavaScriptにも出力する。AI指示文には素材選択と許諾範囲の注意を含める。今回の新規実装、絵、解説、指示文、ブランド、本体、画像・動画に対する包括的なMIT許諾は与えていない。レビュー以外への利用・再配布前に権利者へ適用範囲を確認する。
- [作品](../../atlas/ui/works/)と[図版](../../atlas/ui/art.mjs)のイラスト、航路、誌面、架空データはこの作例のために制作した。`drift`、`sound`、`shell`、`wake` は[独自描画](../../atlas/ui/tools/plates.js)を[書き出した](../../atlas/ui/tools/draw.py)画像。[一覧画像](media/overview.webp)・比較・動作動画は今回のサイトを収録した。外部サービスの画面や既存の素材写真は使用していない。運航案内、価格、観測記録、チャットの回答を実際の判断に用いない。

## 配信物に含まれるもの

07Eの30作は標準ブラウザ機能とローカルの書体を使う。追加のランタイムライブラリ、外部CDN、解析サービス、AIのAPI、アカウントを必要としない。通常版は同一サイトのHTML、CSS、JavaScript、画像、書体と利用条件を取得する。参照リンクを利用者が開くときはリンク先への通信が生じる。手元の入力や画像を付けない。

|対象|配信と表示|
|---|---|
|[Inter](../../atlas/styles/fonts/inter-LICENSE.txt)・[Archivo](../../atlas/styles/fonts/archivo-LICENSE.txt)・[Space Mono](../../atlas/styles/fonts/space-mono-LICENSE.txt)|操作部、可変幅の題字、時刻・計器。配信はローカルWOFF2|
|[Bodoni Moda](../../atlas/styles/fonts/bodoni-moda-LICENSE.txt)・[Anton](../../atlas/styles/fonts/anton-LICENSE.txt)・[Orbitron](../../atlas/styles/fonts/orbitron-LICENSE.txt)|誌面、極夜の題字、放送局など。Bodoni Modaは立体と斜体を含む|
|日本語|端末の書体。画面の記録には[Noto Sans CJK JP と Noto Serif CJK JP](https://github.com/notofonts/noto-cjk)を使用。日本語の書体ファイルは配信していない|
|従来の図鑑も含む単体版|07Dの残りの書体と図版、従来の撮影実験と[Three.jsのMIT表示](../../prototypes/integrated/THREE-LICENSE.txt)も維持。30作の操作ではThree.jsを起動しない|

欧文の6ファミリー7ファイルは[07DのFontsource配布物・版の記録](../phase-07d/licenses.md)と同じバイト列。各ファミリーのSIL Open Font License 1.1に従う。再配布時に各著作権表示と許諾文を保持し、書体単独で販売しない。改変時には予約名など個別の条件も確認する。作品の単体HTMLと分割版HTMLには必要な書体と許諾文を合わせて埋め込む。許諾文を取得できない場合は書体も入れず、端末の書体を使う旨を表示する。

## 設計判断の参照先

以下は実演をどう検査するかの参考にした仕様と解説。教材の操作や利点についての利用者調査ではない。

|論点|判断したこと|
|---|---|
|[WAI-ARIA APG　Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)|11のテキスト入力にフォーカスを保ち、候補を `aria-activedescendant` で示す。Escapeは早引き全体を閉じる。IMEの確定と実行を区別する|
|[WAI-ARIA APG　Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)|12で開いたときに選択先に入り、Tabで背景へ出ず、Escapeで閉じて起点へ戻る|
|[WAI-ARIA APG　Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)|26の機能名は一定にし、オン・オフを `aria-checked` に反映する|
|[WCAG 2.2　1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)|通常文字4.5、大きな文字3を判断の基準にした。小数表示へ丸める前の値を使う|
|[WCAG 2.2　2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)|他の情報と並行して自動で動き続ける表現には一時停止を用意。端末の動き低減を優先する|
|[WCAG 2.2　2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)|AAの基本値は24×24 CSS pxで例外もある。23の44px目標は正本の改善例。38pxの問題例だけを根拠にAA違反とは判定しない|

## 作業用ツール

ビルドや検査に用いたツールそのものは配信しない。各ツールの同梱部品にはそれぞれの許諾がある。

|用途|ツールと主な条件|
|---|---|
|静的生成・単体版|[Node.js 24.22.3](https://github.com/nodejs/node/blob/main/LICENSE)（MITほか）、[Python 3.12.14](https://docs.python.org/3/license.html)（PSF License）。静的生成には外部npmパッケージ不要|
|自動操作と収録|[Playwright Python 1.62.0](https://github.com/microsoft/playwright-python)（Apache-2.0）、Chromium、Firefox、WebKit。実行ブラウザの配布条件は各プロジェクトに従う|
|自動検査|[axe-core 4.14.1](https://github.com/dequelabs/axe-core)（MPL-2.0）。検査ページ内に限って読み込んだ|
|画像の検査|[Pillow 13.0.0](https://github.com/python-pillow/Pillow)（MIT-CMU）、[ImageMagick 7.1.1-43](https://imagemagick.org/script/license.php)（ImageMagick License）|
|動画|[FFmpeg と ffprobe 7.1.5](https://ffmpeg.org/legal.html)（構成によりLGPL・GPL）、[x264](https://www.videolan.org/developers/x264.html)（GPL版）。H.264動画のみ収録し、エンコーダーは含めていない|
|整形|[Prettier 3.10.2](https://github.com/prettier/prettier)、[Black 26.12.0](https://github.com/psf/black)（いずれもMIT）|
|確認用サーバー|[aiohttp 3.14.5](https://github.com/aio-libs/aiohttp)（Apache-2.0）。作業環境内のプレビュー専用。静的サイト本体にサーバー側の処理は不要|
