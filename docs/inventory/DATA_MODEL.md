# データと生成過程

tree.json に追跡295ファイルのパス・blob・バイト数を列挙。ルートは入口・型・設定、data は原簿、atlas は静的文書生成と操作、pages と components は画面と描画部品、public は配布資源、scripts は検査・書出し、docs は編集・運用資料、.github はCI等。旧 README、package.json、ロック、CI、PRODUCT_DIRECTION、CONTENT_PLAN、DEPLOYMENT_POLICY、権利・作図資料を参照。両リポジトリの対象ツリーに AGENTS.md はなかった。

## 項目辞書

inventory.json の主キーは id。section は種類、category はその内部の分類。categoryLabel は表示名。tools と collections の6件には下位分類がない。titleJa、titleEn、description、tags、aliases は元表記。aliases は原簿に応じて配列または検索語文字列。index.keywords は検索用に展開した文字列。operations は調査時の操作要約。ref.file と line は該当ファイル内の id 定義行（1始まり）。ref.match が literal の場合のみ最初の文字列一致を示す。今回の334件は全て id 一致。ref.registry と key でレコードを特定する。canonical はビルドが宣言するURL。null・省略は未設定または適用外、空配列は対応データなし。

|実体|主な正本|保持する差分|
|---|---|---|
|構図|data/composition-guides.json v2、composition-discovery.json|definition、whyItWorks、example/contrast、changed、失敗、出典、用途別選択、旧ID|
|視点・姿勢|data/camera-angles.json、pose-guides.json v1|比較条件、相互参照、語彙。atlas/references.cjs の背景資料と確認状態を付加|
|様式|data/design-styles.ts と design-style-*|特徴、用途、回避、色と文字等の tokens、layout、motion、stylePrompt と選択助言|
|UI例|data/definitions.tsx、animations、patterns、pattern-*|pattern に状態、比較、検証申告、表示幅、連続動作、形式。choice は代案、guide は注意・導入手順、detail.previewParameters は63パラメータの範囲等|
|道具・組|data/live-tools.ts、planned-tools.ts、collections.ts|稼働パス、未実装案の purpose・acceptance、順序付き patternIds|
|知識|data/content-ideas.json v2|editorial の用途・注意・作例・確認項目・指示、relations、relatedExisting、資料IDと範囲|

detail は個別JSONの追加情報。重複する出典・権利・正規URLは上位へ整理した。図形座標、実装コード、関数、派生 aiBrief 本文を除外。実際の配布物は routes.json の alternate 参照。分類・同義語・推薦・出典は同じ意味ではない。

## 生成経路

1. npm ci で lock を復元。旧版は Node 22.x、React/React DOM ^19.3.1、react-router-dom ^7.18.7。Vite 8.4.1、Tailwind 4.3.5、TypeScript ~7.0.2 と旧コンパイラ ~5.8.2 を併用。
2. prebuild が型、独自 lint、出典・グラフ、図解、既知の不正入力、静的書出しを検査。scripts/load-data.cjs で TS 定義を読み、export-knowledge.cjs が参照用資料を作る。
3. Vite の生成後、atlas/catalog.cjs の add が項目と索引を作り、build.cjs が一覧・個別文書・JSON・画像・転送を生成。details.cjs は一部を事前描画し、widgets.tsx が58文書の操作を有効化。旧 App.tsx の全経路を公開画面とは見なさない。
4. check-atlas.mjs と check-studio.mjs が対応関係と生成規則を確認。転送は配信先にも依存。

## 状態の独立性

publication は配布用 publicationStatus、sourceStatus は元レコードの status、review と evidence は編集・根拠。知識180件は元 proposal、掲載 draft、編集 draft_unreviewed、根拠 not_checked の同時成立。sourceStatus という同名の編集内フィールドは detail.editorial.sourceStatus（partial）を参照。様式の illustrative と selection.status の未レビューも併存する。権利 CONFIRMED は編集済みの意味を持たない。
