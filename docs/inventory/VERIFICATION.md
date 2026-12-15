# 検査と再現

## 初回調査の条件

2026-12-12 UTC。新 main ee8780ffabbdc4539761a548666d236ec33d52f5 は README のみで作業前差分なし。専用 docs/phase-01-inventory に分岐。旧版は作業ツリー外の一時 clone、detached HEAD c4b4df3c376ae38802e681c641acd5de38215d7b。取得時・再照会時の旧 main は同値。再実行でも main.diff は空。旧版への変更送信なし。

初期環境 Node 24.22.3、npm 11.19.1、Chromium 156.0.8078.79（Debian）、Python 3.12.14（調査ファイル整形補助）。最初の npm ci は Node 版警告あり。ビルドは一時導入した Node 22.24.0。独立再実行では ci も22。旧版の依存は旧 lock と npm ci に限定。追加は Playwright 1.66.0（既存 Chromium 操作）、Cheerio 1.2.0（生成HTML解析）、Prettier 3.6.2（調査JS整形のみ）。新アプリ依存は追加していない。

## 再実行

Linux、git、curl、npm、実行可能な Chromium、空きポート4173、旧リポジトリの読取環境が必要。旧版のスクリプトを実行するため隔離した作業環境で行う。新リポジトリのルートで次を実行。生成JSONと CONTENTS.md を更新するので差分確認用のクリーンな作業ツリーを推奨。

```sh
CHROME_BIN=/usr/bin/chromium bash scripts/inventory/run.sh
git status --short
git diff --stat
```

先頭に出る一時領域に old/、各段階のログ、main.diff が残る。旧リポジトリは過去版を読むため浅い clone にしない。プレビューは終了時に停止。中断後に取得済みの結果を照合する場合は次の手順を使う。

```sh
# work は run.sh が表示した一時領域
export OLD="$work/old" NODE_PATH="$work/node_modules" PATH="$work/node_modules/.bin:$PATH"
node scripts/inventory/extract.cjs
node scripts/inventory/verify.cjs
node scripts/inventory/negative.cjs
curl -fsSL https://fragmenta-6ke.pages.dev/catalog/index/search.json -o "$work/live.json"
node scripts/inventory/public.cjs "$work/live.json" "$work/public-now.json"
diff -u docs/inventory/public.json "$work/public-now.json"
curl -sSI https://fragmenta-6ke.pages.dev/composition/C-015
curl -sSI https://fragmenta-6ke.pages.dev/composition/c-015
```

公開観測と GitHub は可変のため通し実行と分離。GitHub 検索は repo:Josh-Temple/Fragmenta に is:issue と is:pr を別々に指定し全状態を取得。branches.tsv は旧 clone の git for-each-ref --no-merged HEAD から refname:short、objectname、subject をタブ区切りにした。履歴・公開観測は実行時点のスナップショット。

## 結果と証跡

- npm run build は prebuild を含め成功。型、lint 69ファイル、様式、配色256灰色組、組版、動き、図解、知識グラフ・負例・書出し・焦点、静的UIを検査。Atlas 334対、14,338ローカルリンク、15用途、指示文83,280ケース、草稿264件の資料メタデータ。代表ログは baseline.log。
- 初回の browser-smoke.mjs は本体 Stage 1〜5 通過後、fixture 未生成で1570行の JSON 解析に失敗。旧 CI の pattern-artifacts.cjs → pattern-manifest.cjs を追加し、30件・60出力と権利キー、browser-smoke.mjs、glass-tilt-hydrated.mjs の既定・変更例が成功。デプロイは実行せず。通し再実行の終了コード0。
- http.cjs はローカル1,310要求を記録。1,043件は200、転送99件一致、168件は既知差。規則の転送先は別に検査し、ローカルHTTP差は checks.json で報告。終了コード0は全転送成功の意味ではない。
- browser.cjs はヘッドレス Chromium の幅エミュレーション。356文書を360pxで開き、同じ文書を360/390/430/768/1440px、高さ850で検査。1,780組で文書の横超過1px超なし。捕捉したページ例外・HTTPエラー・読込完了済み画像の破損なし。遅延画像の全スクロールや全console警告を保証しない。トップ・C-001・elastic-button・idea-color-01・ビルダーを360/1440で各撮影。旧一時領域の shot*.png 10枚をGit対象外とし、browser.json に見出し・状態・リンクと異常ログを残した。
- actions.cjs は各幅で新規ページを使い14ケース、計70成功。操作群の選択を「詳細」「生成した画像を見比べる」の展開後に修正し、同名の形式群は対象を限定。広幅で全件収容時は送りの無効状態を検査。旧テストは別に320/360/390/768/1280で代表画面を検査。
- verify.cjs は原簿（JSON直接、TSは旧ローダー）、横断索引、分野索引、別系統の知識配布4種、配布ディレクトリを独立に走査した全HTML・個別JSONの集合、HTML一覧と個別alternate、ブラウザ一覧・見出し・状態、要件IDを相互照合。必須9分類＋空枠、重複、漏れ、不正な関連先、無効な転送先、草稿誤分類は0。全JSONを解析、素材ハッシュも照合。出典欠落・孤立・見出し差は checks.json。旧ローダーはTS読み込みで共有するため完全に独立したパーサとは言えない。

追加の negative.cjs では一時コピーで正常入力の成功を確認し、重複・欠落・公開状態・根拠昇格・分類欠落・不正関連・誤転送・正規URL改変の8例をそれぞれ拒否することを確認した。

## 独立検証担当へ

1. 別cloneで通し再実行し、元定義中のIDと dist/catalog/items 配下の個別ファイル、サイトマップと一覧実リンクを別手法で照合する。件数一致だけで打ち切らない。
2. 旧転送84件を配布互換環境で大小両方、クエリ付きでも追跡する。公開検索差25件を同じ配布版と対応付ける。
3. 資料の支持範囲と画像・許諾表示を人手で点検し、独立確認前に草稿を昇格しない。実機の小画面、キーボード、読み上げ、履歴拒否・容量超過、画像上限、出力例を別サイトで検査する。
