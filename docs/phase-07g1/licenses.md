# 素材と配布物

|対象|出所と扱い|
|---|---|
|都市、峡谷、鳥、旅人、船、紙目、空、反射|今回の C++ で描画した。写真、取得画像、外部テクスチャを含まない|
|成人競技者の身体と顔、手、靴、競技服|自作の断面と面、Blender 細分化。人体メッシュと衣装は別々に自作し一つのモデルに収録|
|リグ、ウェイト、動作|rest.py、body.py、motion.py の自作。第三者のリグ、モーションキャプチャ、写真トレースなし|
|マテリアルとテクスチャ|自作5材質。画像テクスチャなし。版画の粒と縁は body.js の GLSL|
|比較の左列、旧軽量版|同リポジトリの07G成果物。[前回の記録](../phase-07g/licenses.md)|
|Three.js 0.172.0 と GLTFLoader|MIT。[ライセンス全文](../../atlas/07g1/THREE-LICENSE.txt)を配布。esbuild 0.25.0（MIT）で必要部分を束ねる|
|Wasm ランタイム部分|Zig 0.15.2、libc++、libc++abi、wasi-libc、musl 等。[同梱通知](../../atlas/07g1/WASM-NOTICES.txt)を単体版にも収録|
|映像と図版|自作の上記素材から書き出した。音声なし。操作画面はシステムフォントで表示。フォント本体の追加なし|

[Blender 4.3.2](https://www.blender.org/about/license/) は GPL の制作ツール。生成した独自メッシュや画像に Blender 本体の GPL を一律に適用していない。Blender Python は bpy を用いる制作ソースとして公開対象に含めた。Blender、FFmpeg（libx264 有効の GPL ビルド）、ImageMagick、Python、NumPy、Pillow、Playwright、Chromium、GCC、Node は制作用で本体を再配布しない。動画のコーデック特許の地域別判断は行っていない。

[MakeHuman](https://www.makehumancommunity.org/) と [MPFB](https://static.makehumancommunity.org/mpfb/) は選定候補。ツール本体の権利から個別の追加モデル、衣装、肌画像、リグ、モーション、派生物の再配布許諾を推定できない。具体的な第三者パックの全条件を確認していないため、どちらからも取得物・生成物を採用していない。参考資料は動作の観察と用語の確認に限る。新作全体に新たな利用許諾は設定していない。
