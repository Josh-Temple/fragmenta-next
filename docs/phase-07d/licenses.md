# 07D の制作物、出典と利用条件

## 図版と文章の範囲

「Last Ferry」は架空の港の最終便を題材にした作例。24点と比較用の告知2点・時刻表2点をこのリポジトリで制作した。船、街並み、猫、航路図、装飾、カット文字、紙目は、描画コード、数式、手で決めた座標、独自の立体モデルから生成した。海の図版にも写真素材を使っていない。サイトに外部の画像、展示作品、3D素材、アイコン集を取り込んでいない。

- [設計と描画](../../atlas/styles/) と [原版の作り方](../../atlas/styles/editions/README.md) から図版の由来を追える。掲載サンプル、一覧、画面例、PDFも同じ図版を使う。
- 解説のうち用途、注意点、利用条件などは [既存の正本](../requirements/CONTENT_CATALOG.json) の各項目に由来する。歴史、観察の問い、制作メモ、比較は [この作例のための記述](../../atlas/styles/notes.mjs)。歴史を踏まえてどの要素を取り出すかは制作者の解釈を含む。
- 各サイトに掲載された作品、写真、本文の権利はそれぞれの権利者に帰属する。以下のリンクは背景の参照先。外部ページは訪問者が自ら開いたときに移動する。単体版の操作に外部接続は不要。
- 既存の `rights`、`sources`、`selectionReview` は維持した。作例の追加による検証状態の変更はない。旧版の出力例の許諾や書体の利用条件が、新作の図版やサイト全体の再配布許諾にまで及ぶとは扱っていない。今回の変更でプロジェクト全体の新しいライセンスは設定していない。

## 同梱書体

[Fontsource](https://fontsource.org/) の下記 npm パッケージの `files/` に収録されている Latin WOFF2 を使用。ファイル名を短くした。バイト列と各パッケージの `LICENSE` は照合済み。[CSS](../../atlas/styles/fonts.css) の `FInter` などはローカルのファミリー名。表示のための変形や太さの選択はCSSまたはSVGで行う。

全8ファミリーとも SIL Open Font License 1.1。書体の同梱・埋め込み・利用が可能。フォント単体の販売は不可。再配布時は著作権表示と許諾文を維持し、フォント自体の改変と再配布には予約書体名や同じ許諾での配布など、本文の条件がある。各原文は静的版の `/styles/fonts/`、単体版末尾のHTMLコメントにも含めた。

|ファミリーと著作権表示|入手元|元ファイルから `.woff2` を除いた名前|配信名|
|---|---|---|---|
|[Anton](../../atlas/styles/fonts/anton-LICENSE.txt)|[@fontsource/anton 5.3.1](https://www.npmjs.com/package/@fontsource/anton/v/5.3.1)|anton-latin-400-normal|anton|
|[Archivo](../../atlas/styles/fonts/archivo-LICENSE.txt)|[@fontsource-variable/archivo 5.3.1](https://www.npmjs.com/package/@fontsource-variable/archivo/v/5.3.1)|archivo-latin-standard-normal|archivo|
|[Bodoni Moda](../../atlas/styles/fonts/bodoni-moda-LICENSE.txt)|[@fontsource-variable/bodoni-moda 5.3.1](https://www.npmjs.com/package/@fontsource-variable/bodoni-moda/v/5.3.1)|bodoni-moda-latin-wght-normal、bodoni-moda-latin-wght-italic|bodoni-moda、bodoni-moda-italic|
|[Fraunces](../../atlas/styles/fonts/fraunces-LICENSE.txt)|[@fontsource-variable/fraunces 5.3.2](https://www.npmjs.com/package/@fontsource-variable/fraunces/v/5.3.2)|fraunces-latin-wght-normal|fraunces|
|[Inter](../../atlas/styles/fonts/inter-LICENSE.txt)|[@fontsource-variable/inter 5.3.2](https://www.npmjs.com/package/@fontsource-variable/inter/v/5.3.2)|inter-latin-wght-normal|inter|
|[Nunito](../../atlas/styles/fonts/nunito-LICENSE.txt)|[@fontsource-variable/nunito 5.3.1](https://www.npmjs.com/package/@fontsource-variable/nunito/v/5.3.1)|nunito-latin-wght-normal|nunito|
|[Orbitron](../../atlas/styles/fonts/orbitron-LICENSE.txt)|[@fontsource-variable/orbitron 5.3.1](https://www.npmjs.com/package/@fontsource-variable/orbitron/v/5.3.1)|orbitron-latin-wght-normal|orbitron|
|[Space Mono](../../atlas/styles/fonts/space-mono-LICENSE.txt)|[@fontsource/space-mono 5.3.1](https://www.npmjs.com/package/@fontsource/space-mono/v/5.3.1)|space-mono-latin-400-normal|space-mono|

別冊の練習帳HTMLには同じ Fraunces、Bodoni Moda の斜体、Space Mono と3件の許諾文を含めた。図版はすべて図鑑の一覧用画像を使っている。

日本語には端末のフォントを使う。今回の画像・PDFの出力環境では [Noto Sans CJK JP と Noto Serif CJK JP](https://github.com/notofonts/noto-cjk) を使用した。Debian `fonts-noto-cjk` の著作権情報にある Google Corporation、SIL OFL 1.1 を確認。PDFにはブラウザが必要な字形を埋め込む。CJKフォントファイルはサイトに同梱していない。

## ライブラリと制作環境

24作の操作に追加のランタイムライブラリはない。従来の撮影実験は引き続き [three.js](../../prototypes/integrated/THREE-LICENSE.txt) を利用する。MITの著作権表示と許諾文は `dist/study/THREE-LICENSE.txt` と単体版内の撮影実験で保持する。

以下はこの作業で使った主な開発用ツール。実行ファイル、Pythonパッケージ、ブラウザ自体を配信物に組み込まない。各プロジェクトには同梱コンポーネントの個別の許諾もある。

|使用箇所|ツール|主な許諾・条件|
|---|---|---|
|静的生成、画像の原版|[Node.js](https://github.com/nodejs/node/blob/main/LICENSE) 24.22.3、[Python](https://docs.python.org/3/license.html) 3|MIT、PSF License。Node.js の圧縮処理は標準の node:zlib を使用|
|模型、光源、レンダリング|[Blender](https://www.blender.org/about/license/) 4.3.2 / Cycles|Blender は GNU GPL。独自モデルのレンダー画像を利用。Blender のバイナリ配布はない|
|レンダー後処理|[oidn](https://pypi.org/project/oidn/) 0.2.1、[Open Image Denoise](https://github.com/RenderKit/oidn)、[NumPy](https://numpy.org/doc/stable/license.html) 2.3.5|Apache-2.0、Apache-2.0、BSD-3-Clause|
|画像変換・校正|[ImageMagick](https://imagemagick.org/script/license.php) 7.1.1-43、[Pillow](https://github.com/python-pillow/Pillow/blob/main/LICENSE) 13.0.0|ImageMagick License、MIT-CMU|
|ブラウザ検証、画面収録、印刷|[Playwright Python](https://github.com/microsoft/playwright-python) 1.62.0、[pypdf](https://pypi.org/project/pypdf/) 6.21.4|Apache-2.0、BSD-3-Clause。ブラウザは各プロジェクトの許諾に従い検証環境で使用|
|アクセシビリティ検査|[axe-core](https://github.com/dequelabs/axe-core) 4.14.1|MPL-2.0。検査時のみページに注入|
|整形、静的検査|[Prettier](https://github.com/prettier/prettier) 3.10.2、[Black](https://github.com/psf/black) 26.12.0、[ESLint](https://github.com/eslint/eslint) 10.17.0|いずれも MIT|

## 24作の背景資料

歴史的な運動、デザインの手法、近年のUIの通称は成立の経緯が異なる。それぞれについて公開資料から確認できた範囲だけを短く記し、絵の操作が正解を示すものとは位置付けていない。下表は [リンクの対応表](../../atlas/styles/sources.json) と各作品ページに対応する。

|作例|参照先と参照した内容|
|---|---|
|01 スイス・スタイル|[スイス国立図書館｜戦後のタイポグラフィとグリッド](https://www.nb.admin.ch/en/the-international-style-1950-1970)|
|02 アール・デコ|[V&A｜装飾の多様な源流と機械時代の意匠](https://www.vam.ac.uk/articles/an-introduction-to-art-deco)|
|03 クレイモーフィズム|[Smashing Magazine｜2022年の UI 作例と陰影の解説](https://www.smashingmagazine.com/2022/03/claymorphism-css-ui-design-trend/)|
|04 ピクセルアート|[渋谷員子氏インタビュー英訳｜当時の容量制約とシルエット](https://shmuplations.com/kazukoshibuya/)|
|05 エディトリアル|[The Jewish Museum｜写真と1930〜50年代の米国雑誌](https://thejewishmuseum.org/exhibitions/modern-look-photography-and-the-american-magazine/)|
|06 メンフィス|[Design Museum｜ミラノのグループの結成と家具](https://designmuseum.org/memphis)|
|07 サイバーパンク|[Academy Museum｜映画におけるサイバーパンクの展開](https://www.academymuseum.org/exhibitions/cyberpunk)|
|08 北欧モダン|[スウェーデン国立美術館｜北欧デザインの呼称と国際交流](https://www.nationalmuseum.se/en/scandinavian-design-och-usa-1890-1980)|
|09 構成主義|[Smarthistory｜構成主義と社会、写真とグラフィック](https://smarthistory.org/constructivism-part-ii/)|
|10 グラスモーフィズム|[Nielsen Norman Group｜半透明の層とアクセシビリティ](https://www.nngroup.com/articles/glassmorphism/)|
|11 侘び寂び|[ミシガン大学ケルシー考古学博物館｜茶の湯と不完全さの美](https://exhibitions.kelsey.lsa.umich.edu/less-than-perfect/wabi.php)|
|12 ネオ・ブルータリズム|[Nielsen Norman Group｜ネオ・ブルータリズムの視覚表現と使いやすさ](https://www.nngroup.com/articles/neobrutalism/)|
|13 オーガニック・バイオフィリック|[デンバー美術館｜自然に学ぶ曲線と構造](https://www.denverartmuseum.org/en/biophilia-exhibition-guide-gallery-3)|
|14 ブルータリズム|[Smashing Magazine｜ウェブにおける二つの解釈](https://www.smashingmagazine.com/2020/01/split-personality-brutalist-web-development/)|
|15 レトロフューチャー|[ニューヨーク市立博物館｜1939年の万博と未来像](https://mappingnyc.mcny.org/o/mcny/s/e8551ccd-b024-4aa3-bcf7-406dbd93a06e)|
|16 ニューモーフィズム|[SquareBlack｜ニューモーフィズムの表現と課題](https://squareblack.com/neumorphism)|
|17 バウハウス|[メトロポリタン美術館｜バウハウスの教育と工房](https://www.metmuseum.org/essays/the-bauhaus-1919-1933)|
|18 ヴェイパーウェイヴ|[AIGA Eye on Design｜音楽とネット上の視覚表現](https://eyeondesign.aiga.org/vaporwave-is-dead-long-live-vaporwave/)|
|19 マキシマリズム|[ICAボストン｜美術とデザインのマキシマリズム](https://www.icaboston.org/exhibitions/less-bore-maximalist-art-design/)|
|20 ミニマリズム|[MoMA｜ミニマル・アートと空間](https://www.moma.org/calendar/galleries/5738)|
|21 スキューモーフィズム|[Nielsen Norman Group｜身近な物に基づく画面の比喩](https://www.nngroup.com/articles/skeuomorphism/)|
|22 フラットデザイン|[Nielsen Norman Group｜フラットデザインの特徴と使いやすさ](https://www.nngroup.com/articles/flat-design/)|
|23 ポストモダン|[V&A｜ポストモダンの多様性と引用](https://www.vam.ac.uk/articles/what-is-postmodernism)|
|24 Y2K|[Web Design Museum｜2000年前後のウェブ表現](https://www.webdesignmuseum.org/exhibitions/y2k-aesthetic-in-web-design)|
