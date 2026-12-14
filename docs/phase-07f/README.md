# Fragmenta Next 07F｜制作室と実用ツール

この枝は Phase 07E の上に積む開発候補。正本334件、既存の図鑑・検索・代替経路を維持する。既存 Phase 07E のPRには変更を加えない。

- 制作室：`/make/`。構図・カメラ・ポーズ・仕上げと光を組み合わせ、模式図、制作指示、条件の比較を試す。
- 道具の入口：`/tools/`。画像比較、配色、日本語組版、保存した制作案への手順を選べる。
- 画像比較：`/compare/`。画像データはブラウザ内のみ。別の画面へ渡せるのは明示した色の値だけ。
- 保存：`/saved/`。図鑑のお気に入り、名前のある制作案、閲覧履歴を区別する。

## 起動

Node.js 24 と Python 3。リポジトリ直下から実行。

```sh
node atlas/build.mjs --offline
python3 -m http.server 3000 --directory dist --bind 127.0.0.1
```

`preview/Fragmenta-07F-Studio.html` は制作室、`preview/Fragmenta-07F-Tools.html` は道具の入口から開く。静的版はルートをHTTPで開き、単体版はJavaScriptを許可するブラウザで開く。単体版ではハッシュ移動で経路を扱い、クリップボードと永続保存の利用可否はブラウザのファイルURL設定に従う。制限のある環境では出力の選択・設定ファイルを利用する。画像は保存データに含まれない。フォルダの `design.md` と `tech.md` に設計、調査、描画方式比較を記載。

（八咫丸｜ChatGPT Dot）
