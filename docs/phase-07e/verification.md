# 07E　受入条件と検査記録

[作品と状態の対応表](coverage.md)　[ブラウザ別の結果](results.json)　[性能測定](performance.md)　[自己批評](critique.md)　[レビューの引き継ぎ](handoff.md)

実施日は2026年12月13日・14日（UTC）。Linux x86-64上のPlaywright Python 1.62.0で、Chromium 151.0.7922.34、Firefox 153.0、WebKit 26.5を使用した。本文の画面幅はCSS px。すべて実ブラウザを自動操作した結果で、狭幅とタッチはエミュレーション。WebKitをiPhone実機、ChromiumをAndroid実機としては扱っていない。

**保留している確認**　Android端末での入力と発熱、実際の日本語IME候補窓、TalkBackや他の支援技術での読み順と割り込み、OSの文字拡大、配信環境の速度、第三者が最初に何をするか。以下の「確認」は記載した条件での判定であり、WCAG 2.2 AAの適合宣言や実機での合格判定は行っていない。

[受入19項目](#19項目の判定)のブラウザ検査を、同条件の再実行を1件としてまとめると**2,473件**。判定は改稿後の再検査を含む。[各検査の計測記録（gzip圧縮JSON）](browser-runs.json.gz)に、ブラウザごとの操作結果、表示寸法、比較で変化した条件、個別の色の検査を収録した。生成中に用いたローカル配信のURLはパスだけを記録。`seconds` は検査の実行時間で、作品単体の性能は[別に測定した](performance.md)。

## 19項目の判定

|番号|受け入れる内容|確認結果と判断に使ったもの|
|---|---|---|
|1|UIパターン30項目|確認。`section=browse` を正本順に抽出し、一覧の30件、見出し、個別作品、目的別の集合、一覧へ戻る操作を照合。初回に動くのは1作品|
|2|正本の120状態|確認。ID・順序・ラベルを一致させ、状態ごとに実際の入力値、表示、位置、役割、フォーカス等の個別条件を検査。全30件を一巡すると120状態になる|
|3|全30項目の改善例と問題例|確認。同一位置で改善→問題→改善を3エンジン、390・1440pxで180件。各作の変化と戻りを検査。[比較の記録](media.md)も参照|
|4|実際の操作|確認。作品内の入力、並べ替え、開閉、選択、ドラッグ、停止などを実行。状態ボタンを押すテストとは独立して実施した|
|5|初期化と再操作|確認。幅、明暗、動き、比較、境界表示、設定と取得内容を戻してからキーで変更。23は作例で再度押せることも確認|
|6|状態表示と実装の一致|確認。作品内部の結果、現在状態名、選択中の状態ボタンを一緒に検査。拡大した階層を省略中と表示していた08などを修正した|
|7|設定から出力への反映|確認。正本63値と追加の実験22値を1段階ずつ変更し、幅360、暗色、動き低減、問題例も指定。JSONの差分、指示文の値と単位、HTMLとJSの設定、起動後のCSS変数を照合|
|8|コードとAI指示文|確認。30件×7形式をブラウザから保存し、表示全文、ファイル名、保存内容を照合。コピーの拒否・成功を模擬し、全文選択と変更後の取り直し案内も検査|
|9|単独での動作|確認。単体HTML、HTML＋CSS＋JSの分割版を図鑑から離れたローカルファイルとして開き、元の操作を実行。変更後の単体版は起動時の条件、図鑑単体版は30件の操作を3エンジンで確認|
|10|指定の5画面幅|確認。360・390・430・768・1440pxで全作品の操作と状態、図鑑一覧を3エンジンで検査。320pxと横向きは追加検査。ページ全体と作品外枠に意図しない横あふれがないかを判定|
|11|キーボード操作|確認。比較から作品、仕組みをTabで通り、フォーカス位置と輪郭を検査。検索候補、ダイアログ、展開ボタンで矢印、実行、Escape、起点への復帰を個別確認。IMEは下記の範囲|
|12|動き低減|確認。OS相当の設定を優先し、初期化後も維持。実行中の設定解除、連続アニメーション、静止したCanvas、押し込みを省いたボタンの実行を検査。非表示中の測定は[性能記録](performance.md)に分離|
|13|明暗表示|確認。明暗それぞれの初期状態、作例単独の切り替え、暗色での取得、動き低減との組み合わせを検査。強制色と一部の画像上の文字は別検査|
|14|エラー時の回復|確認。01の誤入力、09の0件と取得失敗、14の停止と再試行、22の破損画像と容量超過、24の読込失敗、書体取得失敗、描画不能を扱った。実サービスの障害は対象外|
|15|既存機能|確認。構図、カメラ、ポーズ、デザイン様式、検索・保存・比較・制作指示、単体版の既存検査を実行。下記の回帰範囲を参照|
|16|334項目と1,148関連|確認。Phase 03の検証、生成時の件数・参照、既存のページ検査を実行。旧ID 84件、除外関係2組も維持|
|17|公開区分と権利情報|確認。PR #15の `d4156aa` から `docs/requirements`、`docs/phase-03`、`docs/inventory` に差分なし。各作のJSONでも正本の権利データを照合。未確認情報の昇格なし|
|18|外部通信|検査した操作中の外部リクエストと送信は0件。静的版では同一オリジンのGETを許可し、ファイル版ではHTTP(S)リクエストも検出対象にした。メール、質問、画像名の識別文字列が出力に入らないことも確認|
|19|依存関係とライセンス|確認。[ツールと利用条件](licenses.md)に適用範囲を記載。新たな実行時ライブラリなし。対象の旧コード・例文のMIT表示と同梱書体のOFL表示を確認。新規作例や図版の再配布について包括的な許諾判断はしていない|

## 作品の内側で何を確かめたか

[操作](../../atlas/ui/tools/actions.py)は各作品の実際の部品を使う。[状態](../../atlas/ui/tools/states.py)は正本の状態を作った後で、作品に固有の結果と外の表示を突き合わせる。[比較](../../atlas/ui/tools/comparisons.py)は、説明や色が変わっただけで通らないよう、項目ごとの違いと戻りを検査する。

- 10は「安い順」でF-03、空席ありに絞るとF-05。横移動と縦移動の後も先頭列と見出しの位置を測った。遠浅島で表と一便表示に同額が出ること、0件から7件へ戻れることも検査した。初回のずれを減らす改稿後はスクリプトを切って7行、時刻、行き先、運賃も再確認した。
- 11は候補を絞り、該当なしから戻り、選択後に起点で続けられるかを確認した。14は長い返答を生成中に上へ戻り、自動追従を止めた。応答はブラウザ内の架空の航路案内である。
- 23の[一連の操作](../../atlas/ui/tools/exports.py)は受入例R06・R07を続けて実行した。3エンジンとも `lift` を4→5pxに変更し、保存、押下、無効、比較を経て初期化すると4px、保存物は5pxのまま。390px幅で押せる高さは改善側76px、問題側38pxだった。44pxはこの作例の設計目標で、WCAG 2.2 AAの達成基準2.5.8は24×24 CSS pxを基本に例外もある。
- 24は同じ遅延で仮表示を入れ替え、停止中の経過、再開、後続行の移動を確認した。方式の好みや体感速度に関する統計は取っていない。19は描画機能をテスト中だけ無効にし、代替背景・未測定・停止の表示と、復旧後の初期化を確認した。

## 検査の範囲と数え方

1件は原則として「検査の種類 × 作品 × ブラウザ × 画面サイズ」。`states` は1件の中でその作品の全状態を通る。入口、JavaScriptなしの確認、タッチの連続操作などは作品ごとに分けていない。修正前に失敗した行を無視して合計したり、重複した再実行を水増ししたりしないよう、種類ごとに記録した。


|検査と条件|件数|観察した結果|
|---|---:|---|
|`actions,states`　3エンジン、5幅|900|操作450件、状態450件。後者で計1,800の状態を再現|
|`gallery,gallery-offline,faq-static,table-static`　3エンジン、5幅|60|一覧の実演、絞り込み、検索の0件と解除、履歴、保存、画像の復号。スクリプトを切ったFAQの開閉と時刻表の閲覧|
|`activation`　Chromium、390・1440|60|モジュールを遅らせ、初期HTMLと起動後の高さ、月報、階層、時刻表、件数を比較|
|`comparisons`　3エンジン、2幅|180|比較を切り替えたときの作品幅と条件、固有の挙動。例として19は同じ位相を止め、輝度差を確認|
|`actions,states`　Chromium、320×844と844×390|120|小画面と横向き。03は別に740×320と844×390を含む4幅を3エンジンで再点検|
|`keyboard,preferences,settings,forced,enlarged`　Chromium、320・390・1440|450|Tabとフォーカス、端末設定と操作部、数値の左右、強制色、ルート文字サイズ200%での取得と横あふれ|
|`keyboard,preferences,settings`　FirefoxとWebKit、390|180|キーボードと設定を別エンジンで実行。広い実験枠のキー処理を直した後に`settings` を両エンジン全30作で再点検|
|`axe,axe-dark,axe-gallery`　Chromium、390・1440|122|個別120画面、入口2幅はそれぞれ明暗を点検。自動判定できなかった項目の扱いは後述|
|`touch`　Chromium、320・360・390・430・768|5|7作品を通る操作列を各幅で実施。矢印や単純なclickだけでは分からない縦移動・中断を含む|
|`export`　Chromium、390|30|初期版210ファイル、変更版の設定、同梱表示、個人入力に見立てた識別子の除外|
|`standalone,split,changed,offline`　3エンジン、390|360|90件ずつ。初期単体、分割、設定変更後、図鑑単体をファイルで起動|
|`journey,canvas-fallback`　3エンジン、390|6|押下と書き出しの一連の実演、書体許諾ファイルの取得失敗と再取得、Canvas代替と復帰|

### 操作性と読みやすさ

- [タッチ](../../atlas/ui/tools/touch.py)はChromiumのモバイル設定と画素比2、CDPのタッチ入力。23で保持・連打・調整・縦送り、26・17・25でドラッグとキャンセル、10で横移動、28で開閉の反転、11で検索を行った。11では `imeSetComposition` で「もじ」を未確定にし、Enterで決定されないことと、「文字」で絞ってから候補を選べることを確認した。14では合成イベントとEnterを使った。
- [キーボードと表示設定](../../atlas/ui/tools/access.py)は作品のキー操作に加え、フォーカスが画面と交わり2px以上の輪郭があるかを検査。文字の200%はルート要素へのスタイル指定で、固定pxを含む端末全体の拡大ではない。強制色はChromiumでエミュレートした。フォーカスが覆われる可能性、読み上げの聞き取りやすさ、文字の細さは目と耳による追加確認が要る。
- axe-core 4.14.1の `wcag2a`、`wcag2aa`、`wcag21a`、`wcag21aa`、`wcag22aa` を対象に、改善例の初期画面と入口を検査。124回の実行で自動検出した違反は0件。人の判断を要する出力は、`aria-prohibited-attr` 2回、`color-contrast` 88回、`form-field-multiple-labels` 2回。22と23は390pxのアクセシビリティツリーでも「表紙の画像を選択」「無効にする」「押す」の名称と役割を確認した。　意図的に情報を減らす問題例や全アニメーションフレームへの適合保証はしていない。
- [背景の実測](../../atlas/ui/tools/contrast.py)では390・1440pxの明暗で12作品、延べ224か所を検査した。白と黒で文字の位置を特定し、文字を消して同じ位置の背景画素を読み、指定文字色と比較した。小さい文字4.5、大きい文字3の基準に対し、25・26・28の手直し後は抽出箇所で下回るものが0件。画素位置、テーマ、状態の標本で、どの角度でも成立するという推論には使わない。

### 取得物を別のページで操作する

[表示の一致](../../atlas/ui/tools/fidelity.py)はChromium 390×844、明色、動き低減で図鑑内と取得した単体HTMLを別ページに開き、書体と画像の読込後に比較した。22は見本の選択後、24は最短待ち時間で実際に完了してから計測。全30件で状態、可視HTML要素の順序と指定スタイルが一致した。1,229要素の位置と寸法は差の最大値が0.0000611 CSS px未満だった。診断用の切り抜きではRGB各成分の絶対差を画素間で平均し、その最大値が10.38/255だった。　画像のアンチエイリアスや実際の完了秒数などで差が残るため、PNGの全画素の一致は合否基準にしていない。

ブラウザのクリップボードは書き込み拒否・成功をテスト用の関数で再現した。ファイル保存は実際のダウンロードを使い、取得した文字列と内容を照合した。書体のライセンスファイルだけを取得不能にして、端末書体への切り替え、警告、再試行時の表示復旧を検査した。

図鑑本体の設定JSONに含む範囲は明示した操作条件。利用者のテキスト、実際のファイル、操作中の選択と再生位置は記録しない。検査では特有の文字列を使い、メール入力、送信・停止した質問、選択した画像名がどの出力にも含まれないことを確認した。質問に入力したタグ文字列も文字として表示される。通信の検査は操作中のページリクエストに対するもので、端末の全通信の監査は行っていない。

### 受け渡し

確認ページでは同一オリジンの273個の異なる参照先の成功応答と、10本のMP4の先頭128バイトへのRange応答（206）を確認した。ローカルの確認サーバーで320・360・390・430・768・1440pxから操作。Chromium 390pxで図鑑のHTML、30作まとめたZIP、01のHTML、23の5pxの例のZIPとMP4をダウンロードし原本とのハッシュ一致を確認した。単体版を開き、キーをタップして001を確認。5pxの例も別ページでタップし、全10本で動画の再生位置が進むことを検査。33個のZIPを開いて元のダウンロードファイルと照合した。携帯回線、利用者のアカウントでの認証、端末のダウンロード管理は未検査。

|収録物|バイト|SHA-256|
|---|---:|---|
|[図鑑単体版のZIP](downloads/Fragmenta-07E-UI.zip)|8,909,419|`f7f4e24670e29328630a4d31486cd98c67e84bca8c38e31a05866c043f5c1683`|
|展開した `Fragmenta-07E-UI.html`|16,499,937|`314b98345507555c6dad71d167afcfdb4513a8a146c078d2e19263f7f82dd54a`|
|[5pxのボタン・設定・指示・メモ](downloads/lift-5.zip)|178,084|`cbfd3406e3f8bbf6c6fdbf094cca9652017855d89685c4b28071b14fa1f345bb`|

### 回帰範囲

- Phase 03の検証で334項目、54機能、15要求、1,148関連、旧ID 84件、除外2組、ローカルリンク。正本と棚卸しの差分なし。
- 既存のNode検査で指示文83,280条件、カメラ101位置と264の表示差、デザイン様式24作品・4,670設定と初期SVGの再現性を確認した。
- 既存のChromium検査では静的版、単体版のファイルとローカルHTTPの3形態で5幅、レビュー手順と3つの撮影教材を操作。カメラ・ポーズ各24作で幅と切り替えを確認した。様式24作は静的版と単体版の2形態×5幅。これらは提供済みの回帰検査で、既存334項目のすべての操作を全機器で再評価したものではない。


## 再実行

### 1　データと本体

クリーンな作業ツリーでリポジトリ直下から実行する。通常のビルドはNode.js 24、単体HTML生成にはPython 3も使用。検査は別の端末から続ける。

```sh
python3 docs/phase-03/verify.py
git diff --exit-code d4156aa07ad0919adb555a20cf3966ef3ecea8d5 -- docs/requirements docs/phase-03 docs/inventory
node atlas/ui/tools/coverage.mjs
node atlas/build.mjs --offline
node atlas/test-prompts.mjs
node atlas/test-camera.mjs
node atlas/test-style-effects.mjs
python3 -m http.server 3100 --bind 127.0.0.1 --directory dist
```

### 2　ブラウザと依存関係

例はLinux、Python 3.12。Playwright用ブラウザのOS依存パッケージも必要。ホストの権限で用意できる場合は `python3 -m playwright install --with-deps chromium firefox webkit` を使える。日本語の図版にはNoto Sans CJK JPとNoto Serif CJK JPを使用した。使用した[版と条件](licenses.md)も参照。

```sh
python3 -m venv preview/testenv
. preview/testenv/bin/activate
python3 -m pip install playwright==1.62.0 Pillow==13.0.0
python3 -m playwright install chromium firefox webkit
npm install --prefix preview/testenv --no-save --no-package-lock axe-core@4.14.1
export AXE="$PWD/preview/testenv/node_modules/axe-core/axe.min.js"
mkdir -p preview/results
engines=chromium,webkit,firefox
widths=360,390,430,768,1440
```

### 3　作品、比較と設定

[テストの入口](../../atlas/test-ui.py)は既定でポート3100、Chromium、390px。`--ids` で作品IDをカンマ区切りで渡せる。`--report` を指定すると検査ごとにJSONを更新し、失敗時には同じ場所にスクリーンショットを残す。パフォーマンス測定は負荷を競合させないため別に単独で行う。

```sh
python3 atlas/test-ui.py --suite actions,states --widths "$widths" --browsers "$engines" --report preview/results/matrix.json
python3 atlas/test-ui.py --suite gallery,gallery-offline,faq-static,table-static --widths "$widths" --browsers "$engines" --report preview/results/gallery.json
python3 atlas/test-ui.py --suite activation --widths 390,1440 --report preview/results/activation.json
python3 atlas/test-ui.py --suite comparisons --widths 390,1440 --browsers "$engines" --report preview/results/comparisons.json
python3 atlas/test-ui.py --suite actions,states --widths 320,844x390 --report preview/results/extras.json
python3 atlas/test-ui.py --suite keyboard,preferences,settings,forced,enlarged --widths 320,390,1440 --report preview/results/access.json
python3 atlas/test-ui.py --suite keyboard,preferences,settings --browsers firefox,webkit --report preview/results/keyports.json
python3 atlas/test-ui.py --suite touch --widths 320,360,390,430,768 --report preview/results/touch.json
python3 atlas/test-ui.py --suite axe,axe-dark,axe-gallery --widths 390,1440 --report preview/results/axe.json
python3 atlas/test-ui.py --suite canvas-fallback --browsers "$engines" --report preview/results/canvas.json
python3 atlas/ui/tools/contrast.py --report preview/results/contrast.json
```

### 4　取得と再現

`export` が作る `preview/examples/` が後続の入力になる。`journey` は `lift` だけを5pxにした例を別の場所に書き出す。`--captures` は各作品の検査用PNGも残す。

```sh
python3 atlas/test-ui.py --suite export --report preview/results/export.json
python3 atlas/test-ui.py --suite standalone,split,changed,offline --browsers "$engines" --report preview/results/portable.json
python3 atlas/test-ui.py --suite journey --browsers "$engines" --report preview/results/journey.json
python3 atlas/ui/tools/fidelity.py --captures preview/equivalence --report preview/results/fidelity.json
python3 atlas/ui/tools/performance.py --report preview/results/performance.json
```

### 5　既存の回帰検査

```sh
OFFLINE=preview/Fragmenta-07E.html python3 atlas/test.py
OFFLINE=preview/Fragmenta-07E.html python3 atlas/test-gallery.py
OFFLINE=preview/Fragmenta-07E.html python3 atlas/test-poses.py
python3 atlas/test-styles.py --file preview/Fragmenta-07D-Styles.html
```

### 6　確認ページを手元で組み立てる

通常のサイト生成と分離している。4までの取得物に加えてImageMagick、FFmpeg（libx264）、ffprobeを用意する。画像・動画を撮り直す場合は時刻やポインターの位置などが異なる。改稿前の画面は同じ版から再生成できないため、収録済みの6組をコピーする。初稿 `38979bf` の実画面を `05-390.png` の命名で持っている場合は `media.py --before <ディレクトリ>` で並べ直せる。

```sh
python3 atlas/ui/tools/media.py
cp -R docs/phase-07e/media/changes preview/review/media/
python3 atlas/ui/tools/clips.py
python3 atlas/ui/tools/review.py
mkdir -p preview/share
cp -R dist/. preview/share/
cp -R preview/review preview/share/
python3 -m http.server 3200 --bind 127.0.0.1 --directory preview/share
```

別の端末で同じPython環境と `AXE` を指定し、`python3 atlas/ui/tools/check_review.py --report preview/results/review.json` を実行する。`http://127.0.0.1:3200/review/` のリンク、保存、再生、図鑑への移動を点検する。Range対応サーバーで部分取得も検査する場合は `--ranges` を付ける。今回の部分取得検査にはaiohttpのFileResponseを使用した。
